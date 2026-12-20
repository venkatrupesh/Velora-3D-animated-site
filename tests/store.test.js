import test from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import { order, settings, recordPayment, paid } from "../server/store.js";
import { restoreCart, products, variants } from "../catalog.js";
import webhook from "../api/webhook.js";
import checkout from "../api/checkout.js";

test("existing bags retain their quantities", () => {
  assert.deepEqual(restoreCart([1, 2, 3]), [1, 2, 3, 0, 0, 0, 0, 0, 0]);
});
test("invalid orders never reach checkout", () => {
  for (const bad of [
    null,
    {},
    [],
    [0, 0, 0, 0, 0],
    [1, 2, 3],
    [1, -1, 0, 0, 0, 0, 0, 0, 0],
    [1, 2, 0, 0, 0, 0, 0, 0, 11],
    [1, 0, 0, 0, 1.5],
    [1, 0, 0, 0, "1"],
  ])
    assert.equal(order(bad), null);
});
test("mixed orders use catalog prices in USD", () => {
  const data = order(restoreCart([1, 1, 1, 2, 1]));
  assert.equal(
    data.line_items.reduce(
      (s, l) => s + l.quantity * l.price_data.unit_amount,
      0,
    ),
    97400,
  );
  assert.equal(
    data.metadata.items,
    "oud10x1,oud50x1,oud100x1,rose50x2,cedrat50x1",
  );
});
const env = {
  CHECKOUT_MODE: "test",
  STORE_URL: "https://example.com",
  STRIPE_SECRET_KEY: "sk_test_placeholder",
  STRIPE_WEBHOOK_SECRET: "whsec_placeholder",
};
test("live mode cannot use test key or plain HTTP", () => {
  assert.equal(settings({}), null);
  assert.equal(settings({ ...env, CHECKOUT_MODE: "live" }), null);
  assert.equal(settings({ ...env, STORE_URL: "http://example.com" }), null);
});
const session = {
  id: "cs_test_example",
  payment_intent: "pi_example",
  metadata: { store: "velora" },
  payment_status: "paid",
  status: "complete",
  mode: "payment",
  currency: "usd",
  livemode: false,
};
test("only verified paid events record an idempotent payment reference", async () => {
  const calls = [],
    store = {
      mode: "test",
      stripe: { paymentIntents: { update: (...args) => calls.push(args) } },
    };
  assert.equal(paid(session, "live"), false);
  for (const payment_status of ["unpaid", "paid", "paid"]) {
    await recordPayment(
      {
        type: "checkout.session.completed",
        data: { object: { ...session, payment_status } },
      },
      store,
    );
  }
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[0], calls[1]);
  assert.equal(calls[0][1].metadata.velora_paid_session, session.id);
});
test("webhook checks the raw signature and rejects a tampered body", async () => {
  Object.assign(process.env, env);
  const body = JSON.stringify({ type: "unrelated" });
  const signature = settings().stripe.webhooks.generateTestHeaderString({
    payload: body,
    secret: env.STRIPE_WEBHOOK_SECRET,
  });
  for (const data of [body, body + " "]) {
    const req = Readable.from([Buffer.from(data)]);
    req.method = "POST";
    req.headers = { "stripe-signature": signature };
    await webhook(req, {
      status: (n) => ({
        end: () => assert.equal(n, data === body ? 200 : 400),
      }),
    });
  }
});
test("return URL alone cannot prove payment", async () => {
  Object.assign(process.env, env);
  await checkout(
    { method: "GET", headers: {}, query: { status: "1" } },
    {
      setHeader() {},
      status(n) {
        assert.equal(n, 400);
        return this;
      },
      json(data) {
        assert.equal(data.paid, false);
      },
    },
  );
});

import { receipt, reorder, totalOf } from "../orders.js";
test("demo order snapshots quantities, includes shipping and can be reordered", () => {
  const cart = [0, 1, 0, 2, 1, 0, 0, 0, 0];
  const saved = receipt(cart, "demo", "VL-123", 12);
  cart.fill(0);
  assert.equal(saved.total, 688);
  assert.deepEqual(reorder(saved.lines), [0, 1, 0, 2, 1, 0, 0, 0, 0]);
  assert.equal(totalOf(reorder(saved.lines)), 676);
});
test("buy again uses current catalog, skips missing items and caps quantities", () => {
  assert.deepEqual(
    reorder([
      { sku: "rose50", qty: 80 },
      { sku: "retired", qty: 1 },
    ]),
    [0, 0, 0, 10, 0, 0, 0, 0, 0],
  );
});

test("all nine variants have distinct images, SKUs and matching checkout lines",()=>{
  assert.equal(new Set(products.map(p=>p.image)).size,9);
  assert.equal(new Set(products.map(p=>p.sku)).size,9);
  for(const group of variants) {
    assert.deepEqual(group.map(n=>products[n].ml),[10,50,100]);
    assert.deepEqual(group.map(n=>products[n].price),[49,169,249]);
    for(const n of group){
      const cart=restoreCart();
      cart[n]=2;
      const data=order(cart);
      assert.equal(data.line_items[0].price_data.product_data.metadata.sku,products[n].sku);
      assert.equal(data.line_items[0].price_data.unit_amount,products[n].price*100);
      assert.deepEqual(reorder(receipt(cart,"demo","VL-TEST").lines),cart);
    }
  }
});
test("previous five-slot carts keep both original 50 ml selections",()=>{
  assert.deepEqual(restoreCart([0,0,0,1,2]),[0,0,0,1,2,0,0,0,0]);
});
