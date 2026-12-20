import Stripe from "stripe";
import { products, limit } from "../catalog.js";

export function settings(env = process.env) {
  const {
    CHECKOUT_MODE: mode,
    STRIPE_SECRET_KEY: key,
    STORE_URL: url,
    STRIPE_WEBHOOK_SECRET: secret,
  } = env;
  if (
    !["test", "live"].includes(mode) ||
    !key?.startsWith("sk_" + mode + "_") ||
    !secret?.startsWith("whsec_")
  )
    return null;
  try {
    const base = new URL(url);
    if (
      base.origin !== url ||
      (base.protocol !== "https:" &&
        !(
          mode === "test" &&
          base.hostname === "localhost" &&
          base.protocol === "http:"
        ))
    )
      return null;
    return { stripe: new Stripe(key), mode, url, secret };
  } catch {
    return null;
  }
}

export function order(cart) {
  if (
    !Array.isArray(cart) ||
    cart.length !== products.length ||
    !cart.some(Boolean) ||
    !cart.every((n) => Number.isInteger(n) && n >= 0 && n <= limit)
  )
    return null;
  const line_items = [],
    items = [];
  products.forEach(({ sku, name, ml, price }, i) => {
    if (!cart[i]) return;
    items.push(sku + "x" + cart[i]);
    line_items.push({
      quantity: cart[i],
      price_data: {
        currency: "usd",
        unit_amount: price * 100,
        product_data: { name: name + " · " + ml + " ml", metadata: { sku } },
      },
    });
  });
  const metadata = {
    store: "velora",
    items: items.join(","),
    cart: cart.join(","),
  };
  return {
    mode: "payment",
    payment_method_types: ["card"],
    line_items,
    metadata,
    shipping_address_collection: { allowed_countries: ["US"] },
    payment_intent_data: {
      metadata,
      description: "VELORA · " + metadata.items,
    },
  };
}

export function paid(session, mode) {
  return (
    session.metadata?.store === "velora" &&
    session.livemode === (mode === "live") &&
    session.mode === "payment" &&
    session.payment_status === "paid" &&
    session.status === "complete" &&
    session.currency === "usd"
  );
}

export async function recordPayment(event, { stripe, mode }) {
  if (event.type !== "checkout.session.completed") return;
  const session = event.data.object;
  if (!paid(session, mode)) return;
  // Repeated notifications write only the same reference. Shipping stays manual.
  await stripe.paymentIntents.update(
    session.payment_intent,
    {
      metadata: { velora_paid_session: session.id },
    },
    { idempotencyKey: "velora-" + session.id },
  );
}
