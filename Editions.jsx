import React, { useLayoutEffect, useRef } from "react";
import { ShoppingBag } from "lucide-react";
import { products, variants } from "./catalog.js";
import "./editions.css";
import { perfumeFlow } from "./perfumeFlow.js";

const editions = [
  ["Floral amber", "Damask rose", "Pink pepper", "Vanilla"],
  ["Green citrus", "Citron peel", "Neroli", "Vetiver"],
];

export default function Editions({ add, scroll, reduced, selection, select }) {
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
      i * root.querySelector("#cedrat").offsetTop;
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
          const index = selection[i+1], product = products[index],
            [first, last] = product.name.split(" ");
          return (
            <article id={reduced && i===1?"cedrat":undefined} className="edition" key={product.name}>
              <div className="essenceAura" aria-hidden="true" />
              <div className="bottlePortrait" data-volume={product.ml}>
                {variants[i+1].map(n=>(
                  <img key={n} loading="lazy" decoding="async"
                    className={index===n?"chosen":""}
                    src={products[n].image}
                    alt={index===n?product.name+" · "+product.ml+" ml":""}/>
                ))}
              </div>
              <div className="editionCopy">
                <small>
                  N° 0{i + 2}　/　{family}
                </small>
                <h2>
                  {first} <em>{last}</em>
                </h2>
                <p>{notes.join("  ·  ")}</p>
                <div role="group" aria-label={product.name+" size"} className="editionSizes">
                  {variants[i+1].map(n=>(
                    <button key={n} aria-pressed={index===n} onClick={()=>select(i+1,n)}>
                      {products[n].ml} ml
                    </button>
                  ))}
                </div>
                <button
                  className="cta"
                  onClick={() => add(index)}
                  aria-label={
                    "Add " + product.name + " "+product.ml+" ml to cart for $" + product.price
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
              {products.slice(3,5).map((p, i) => (
                <button key={p.sku} onClick={() => choose(i)}>
                  {p.name}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      {!reduced && <div id="cedrat" aria-hidden="true" />}
    </div>
  );
}
