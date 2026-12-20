import { settings, recordPayment } from "../server/store.js";
export const config = { api: { bodyParser: false } };
export default async function webhook(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const store = settings();
  if (!store) return res.status(503).end();
  let event;
  try {
    const parts = [];
    for await (const part of req) parts.push(Buffer.from(part));
    event = store.stripe.webhooks.constructEvent(
      Buffer.concat(parts),
      req.headers["stripe-signature"],
      store.secret,
    );
  } catch {
    return res.status(400).end();
  }
  try {
    await recordPayment(event, store);
    return res.status(200).end();
  } catch {
    return res.status(500).end();
  }
}
