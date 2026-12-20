import React, { useLayoutEffect, useRef } from "react";
import { ShoppingBag } from "lucide-react";
import { products } from "./catalog.js";
import "./editions.css";
import { perfumeFlow } from "./perfumeFlow.js";

const editions = [
  ["Floral amber", "Damask rose", "Pink pepper", "Vanilla"],
  ["Green citrus", "Citron peel", "Neroli", "Vetiver"],
];

export default function Editions({ add, scroll, reduced }) {
  const run = useRef(),
    controls = useRef();
  useLayoutEffect(() => {
    if (!reduced) return perfumeFlow(run.current, controls.current);
  }, [reduced]);
  function choose(i) {
    const root = run.current;
    const y =
      scrollY +
      root.getBoundingClientRect().top +
      i * (root.offsetHeight - root.firstElementChild.offsetHeight);
    if (scroll.current)
      scroll.current.scrollTo(y, {
        duration: 2.35,
        easing: (t) => t * t * (3 - 2 * t),
      });
    else window.scrollTo(0, y);
  }
  return (
    <div id="editions" ref={run} className={reduced ? "stacked" : ""}>
      <div className="folio">
        {editions.map(([family, ...notes], i) => {
          const product = products[i + 3],
            [first, last] = product.name.split(" ");
          return (
            <article className="edition" key={product.sku}>
              <div className="essenceAura" aria-hidden="true" />
              <div className="bottlePortrait">
                <img
                  loading="lazy"
                  decoding="async"
                  src={product.image}
                  alt={product.name + " eau de parfum"}
                />
              </div>
              <div className="editionCopy">
                <small>
                  <span className="editionLine" /> N° 0{i + 1}　/　{family}
                </small>
                <h2>
                  {first} <em>{last}</em>
                </h2>
                <p>{notes.join("  ·  ")}</p>
                <small>Eau de parfum　/　{product.ml} ml</small>
                <button
                  className="cta"
                  onClick={() => add(i + 3)}
                  aria-label={
                    "Add " + product.name + " to cart for $" + product.price
                  }
                >
                  <ShoppingBag size={17} /> Add to cart — ${product.price}
                </button>
              </div>
            </article>
          );
        })}
        {!reduced && (
          <>
            <canvas className="perfumeFlow" aria-hidden="true" />
            <div
              ref={controls}
              className="editionSwitch"
              role="group"
              aria-label="Select edition"
            >
              {products.slice(3).map((p, i) => (
                <button key={p.sku} onClick={() => choose(i)}>
                  {p.name}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
