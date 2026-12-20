import React, { useState } from "react";
import {
  Heart,
  Search,
  ShoppingCart,
  ArrowRight,
  Minus,
  Plus,
  CheckCircle,
  Package,
  Truck,
  ChevronLeft,
} from "lucide-react";
import Checkout from "./Checkout.jsx";
import { products, limit, restoreCart } from "./catalog.js";
import { totalOf, receipt, reorder, readList, saveList } from "./orders.js";
import "./store.css";
const demo = import.meta.env.VITE_STORE_DEMO === "true";
const scents = [
  {
    index: 1,
    family: "Woody amber",
    notes: "Bergamot, Damask rose, oud and amber",
    sizes: [0, 1, 2],
  },
  {
    index: 3,
    family: "Floral",
    notes: "Damask rose, pink pepper and vanilla",
    sizes: [3],
  },
  {
    index: 4,
    family: "Citrus",
    notes: "Citron peel, neroli and vetiver",
    sizes: [4],
  },
];
export function StoreNav({ panel, open, count }) {
  return (
    <div className="storeNav">
      {["Shop", "Orders", "Cart"].map((name) => (
        <button
          key={name}
          aria-pressed={name === panel}
          onClick={() => open(name)}
        >
          {name === "Cart" ? (
            <ShoppingCart size={18} />
          ) : name === "Orders" ? (
            <Package size={17} />
          ) : null}
          {name}
          {name === "Cart" && <span>{count}</span>}
        </button>
      ))}
    </div>
  );
}
export default function Store({
  panel,
  open,
  cart,
  setCart,
  adjust,
  add,
  notice,
  selected,
  select,
  orders,
  updateOrders,
  storageError,
}) {
  const [query, Q] = useState(""),
    [sort, Sort] = useState("featured"),
    [savedOnly, Only] = useState(false);
  const [saved, Fav] = useState(() => readList("velora.favorites"));
  const [direct, Direct] = useState(null),
    [shipping, Ship] = useState(0),
    [cancel, Cancel] = useState("");
  const [recent, Recent] = useState("");
  const count = cart.reduce((a, b) => a + b, 0);
  const basket = panel === "Checkout" && direct ? direct : cart;
  const fee = demo && panel === "Checkout" ? shipping : 0;
  function checkout(items = null) {
    Direct(items);
    Ship(0);
    open("Checkout");
  }
  function place() {
    if (!demo || !basket.some(Boolean)) return;
    const id = "VL-" + crypto.randomUUID().slice(0, 8).toUpperCase();
    updateOrders([receipt(basket, "demo", id, fee), ...orders]);
    if (!direct) setCart(restoreCart());
    Recent(id);
    open("Order confirmed");
  }
  function favorite(name) {
    const next = saved.includes(name)
      ? saved.filter((n) => n !== name)
      : [...saved, name];
    Fav(next);
    saveList("velora.favorites", next);
  }
  const results = scents
    .map((s) => ({ ...s, i: s.index === 1 ? selected : s.index }))
    .filter((s) => {
      const p = products[s.i];
      return (
        (!savedOnly || saved.includes(p.name)) &&
        (p.name + " " + s.family + " " + s.notes)
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .includes(
            query
              .trim()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .toLowerCase(),
          )
      );
    })
    .sort((a, b) =>
      sort === "featured"
        ? 0
        : (products[a.i].price - products[b.i].price) *
          (sort === "low" ? 1 : -1),
    );
  return (
    <>
      <StoreNav {...{ panel, open, count }} />
      <h3>
        {panel === "Shop"
          ? "Shop fragrances"
          : panel === "Cart"
            ? "Your cart (" + count + ")"
            : panel === "Orders"
              ? "Your orders"
              : panel}
      </h3>
      {storageError && (
        <p role="alert">
          This browser could not save your order history. Keep a copy of the
          order number.
        </p>
      )}
      {panel === "Shop" && (
        <>
          <div className="tools">
            <label>
              <Search size={18} />
              <input
                type="search"
                placeholder="Search fragrances or notes"
                aria-label="Search fragrances or notes"
                value={query}
                onChange={(e) => Q(e.target.value)}
              />
            </label>
            <button aria-pressed={savedOnly} onClick={() => Only(!savedOnly)}>
              <Heart size={16} fill={savedOnly ? "currentColor" : "none"} />
              Wishlist ({saved.length})
            </button>
            <select
              aria-label="Sort fragrances"
              value={sort}
              onChange={(e) => Sort(e.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="low">Price ↑</option>
              <option value="high">Price ↓</option>
            </select>
          </div>
          {!results.length && (
            <>
              <p>
                {savedOnly && !saved.length
                  ? "Select a heart to save a fragrance."
                  : "No matching fragrances."}
              </p>
              <button
                className="minor"
                onClick={() => {
                  Only(false);
                  Q("");
                }}
              >
                View all fragrances
              </button>
            </>
          )}
          <div className="shelves">
            {results.map(({ family, notes, i, sizes }) => {
              const p = products[i],
                liked = saved.includes(p.name);
              return (
                <article key={p.name}>
                  <div className="productArt">
                    <img src={p.image} alt={p.name + " " + p.ml + " ml"} />
                    <button
                      aria-pressed={liked}
                      aria-label={"Save " + p.name}
                      onClick={() => favorite(p.name)}
                    >
                      <Heart size={19} fill={liked ? "currentColor" : "none"} />
                    </button>
                  </div>
                  <small>{family}</small>
                  <div className="titlePrice">
                    <h4>{p.name}</h4>
                    <strong>${p.price}</strong>
                  </div>
                  <p>{notes}</p>
                  <div className="variants">
                    {sizes.map((n) =>
                      sizes.length > 1 ? (
                        <button
                          key={n}
                          aria-pressed={i === n}
                          onClick={() => select(n)}
                        >
                          {products[n].ml} ml
                        </button>
                      ) : (
                        <span key={n}>50 ml · Eau de parfum</span>
                      ),
                    )}
                  </div>
                  <div className="cardActions">
                    <button disabled={cart[i] >= limit} onClick={() => add(i)}>
                      {cart[i] >= limit ? "Cart limit" : "Add to cart"}
                    </button>
                    <button
                      onClick={() =>
                        checkout(products.map((_, n) => +(n === i)))
                      }
                    >
                      Buy now
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
      {(panel === "Checkout" || panel === "Cart") && (
        <>
          {panel === "Cart" && notice && <p role="status">{notice}</p>}
          {panel === "Checkout" && (
            <button
              className="minor"
              onClick={() => open(direct ? "Shop" : "Cart")}
            >
              <ChevronLeft size={16} />
              Back to {direct ? "shop" : "cart"}
            </button>
          )}
          {!basket.some(Boolean) ? (
            <p>
              Your cart is empty. Explore the collection to add a fragrance.
            </p>
          ) : (
            <>
              {basket.map((n, i) => {
                const p = products[i];
                return (
                  n > 0 && (
                    <div className="row" key={p.sku}>
                      <img src={p.image} alt="" />
                      <div>
                        {p.name} · {p.ml} ml
                        {panel === "Cart" ? (
                          <>
                            <div className="qty">
                              <button
                                aria-label={
                                  "Decrease " + p.name + " " + p.ml + " ml"
                                }
                                onClick={() => adjust(i, -1)}
                              >
                                <Minus />
                              </button>
                              {n}
                              <button
                                aria-label={
                                  "Increase " + p.name + " " + p.ml + " ml"
                                }
                                disabled={n >= limit}
                                onClick={() => adjust(i, 1)}
                              >
                                <Plus />
                              </button>
                            </div>
                            <button
                              className="minor"
                              onClick={() => adjust(i, -n)}
                            >
                              Remove
                            </button>
                          </>
                        ) : (
                          <div>Qty {n}</div>
                        )}
                      </div>
                      <strong>${n * p.price}</strong>
                    </div>
                  )
                );
              })}
              {panel === "Checkout" && demo && (
                <fieldset className="delivery">
                  <legend>Demo delivery</legend>
                  <p>Sample destination · New York, NY 10001</p>
                  {[
                    [0, "Standard · 5–7 days · Free"],
                    [12, "Express · 2–3 days · $12"],
                  ].map(([cost, text]) => (
                    <label key={cost}>
                      <input
                        type="radio"
                        name="shipping"
                        checked={shipping === cost}
                        onChange={() => Ship(cost)}
                      />
                      {text}
                    </label>
                  ))}
                </fieldset>
              )}
              <h4 className="subtotal" aria-live="polite">
                {panel === "Cart" ? "Subtotal" : "Order total"}
                <span>USD ${totalOf(basket) + fee}</span>
              </h4>
              {panel === "Cart" ? (
                <button className="primaryShop" onClick={() => checkout()}>
                  Proceed to checkout <ArrowRight size={17} />
                </button>
              ) : demo ? (
                <>
                  <p className="demoNote">
                    Demo only. No charge or shipment. Your order is saved in
                    this browser.
                  </p>
                  <button className="primaryShop" onClick={place}>
                    Place demo order · ${totalOf(basket) + fee}
                  </button>
                </>
              ) : (
                <Checkout cart={basket} />
              )}
            </>
          )}
          {panel === "Cart" && (
            <button
              className="secondaryShop"
              onClick={() => {
                Only(false);
                Q("");
                open("Shop");
              }}
            >
              Continue shopping
            </button>
          )}
        </>
      )}
      {panel === "Order confirmed" && (
        <>
          <CheckCircle size={38} />
          <p role="status">
            Demo order <strong>{recent}</strong> placed. No payment was taken.
            No items will be shipped.
          </p>
          <button className="primaryShop" onClick={() => open("Orders")}>
            View my orders
          </button>
          <button className="secondaryShop" onClick={() => open("Shop")}>
            Continue shopping
          </button>
        </>
      )}
      {panel === "Orders" && (
        <>
          <p className="demoNote">
            Orders saved in this browser{demo ? " · Demo store" : ""}
          </p>
          {!orders.length && (
            <>
              <p>No orders yet.</p>
              <button className="primaryShop" onClick={() => open("Shop")}>
                Shop fragrances
              </button>
            </>
          )}
          {orders.map((o) => (
            <article className="receipt" key={o.id}>
              <div className="titlePrice">
                <strong>{o.id}</strong>
                <span>{new Date(o.date).toLocaleDateString("en-US")}</span>
              </div>
              <small>
                <Truck size={16} />
                {o.mode === "demo"
                  ? "Demo · " + (o.cancelled ? "Cancelled" : "Placed")
                  : o.mode === "test"
                    ? "Test payment"
                    : "Payment confirmed"}
              </small>
              {o.lines.map((l) => (
                <div className="row" key={l.sku}>
                  <img alt="" src={l.image} />
                  <span>
                    {l.name} · {l.ml} ml × {l.qty}
                  </span>
                  <span>${l.qty * l.price}</span>
                </div>
              ))}
              {o.shipping > 0 && <p>Express delivery · ${o.shipping}</p>}
              <div className="titlePrice">
                Order total <strong>USD ${o.total}</strong>
              </div>
              <button
                className="secondaryShop"
                onClick={() => checkout(reorder(o.lines))}
              >
                Buy again
              </button>
              {o.mode === "demo" &&
                !o.cancelled &&
                (cancel === o.id ? (
                  <div className="cardActions">
                    <button onClick={() => Cancel("")}>Keep order</button>
                    <button
                      onClick={() => {
                        updateOrders(
                          orders.map((item) =>
                            item.id === o.id
                              ? { ...item, cancelled: true }
                              : item,
                          ),
                        );
                        Cancel("");
                      }}
                    >
                      Confirm cancel
                    </button>
                  </div>
                ) : (
                  <button className="minor" onClick={() => Cancel(o.id)}>
                    Cancel demo order
                  </button>
                ))}
            </article>
          ))}
        </>
      )}
    </>
  );
}
