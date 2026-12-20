import { settings, order, paid } from "../server/store.js";

export default async function checkout(req, res) {
  const config = settings();
  res.setHeader("Cache-Control", "private, no-store");
  if (req.method === "GET" && !req.query.status)
    return res.json({ mode: config?.mode || "off" });
  if (!config) return res.status(503).json({ error: "Checkout unavailable" });
  const { stripe, mode, url } = config;
  try {
    if (req.method === "GET") {
      const id = req.headers.cookie?.match(
        /(?:^|;\s*)velora_session=(cs_[a-zA-Z0-9_]+)/,
      )?.[1];
      if (!id) return res.status(400).json({ paid: false });
      const session = await stripe.checkout.sessions.retrieve(id);
      if (!paid(session, mode)) return res.json({ paid: false });
      res.setHeader(
        "Set-Cookie",
        "velora_session=; Path=/api; HttpOnly; SameSite=Lax; Max-Age=0",
      );
      return res.json({
        paid: true,
        orderId: "VL-" + session.payment_intent.slice(-12),
        cart: session.metadata.cart,
        mode,
      });
    }
    if (req.method !== "POST") return res.status(405).end();
    if (
      req.headers.origin !== url ||
      !req.headers["content-type"]?.startsWith("application/json")
    )
      return res.status(403).end();
    const { cart, attempt } = req.body ?? {};
    const payload = order(cart);
    if (
      !payload ||
      typeof attempt !== "string" ||
      !/^[a-f0-9-]{36}$/.test(attempt)
    )
      return res.status(400).end();
    const session = await stripe.checkout.sessions.create(
      {
        ...payload,
        success_url: url + "/?checkout=success",
        cancel_url: url + "/?checkout=cancel",
      },
      { idempotencyKey: "velora-" + attempt },
    );
    res.setHeader(
      "Set-Cookie",
      "velora_session=" +
        session.id +
        "; Path=/api; HttpOnly; SameSite=Lax; Max-Age=90000" +
        (url.startsWith("https:") ? "; Secure" : ""),
    );
    return res.json({ url: session.url });
  } catch {
    return res.status(502).json({ error: "Unable to contact checkout" });
  }
}
