import React, { useLayoutEffect, useRef } from "react";
import { ShoppingBag } from "lucide-react";
import { products } from "./catalog.js";
import "./editions.css";

const editions = [
  ["Floral amber", "Damask rose", "Pink pepper", "Vanilla"],
  ["Green citrus", "Citron peel", "Neroli", "Vetiver"],
];

// Rotate eight lobes at different radii to unfurl the second scene.
function aperture(t, w, h) {
  const r = Math.hypot(w, h) * t * 0.95;
  const points = [];
  for (let i = 0; i < 192; i++) {
    const angle = (i * Math.PI) / 96;
    const phase = 8 * angle - 11 * t;
    const radius =
      r * (0.87 + 0.11 * Math.sin(phase) + 0.05 * Math.sin(2 * phase));
    points.push(
      (w * 0.5 + Math.cos(angle) * radius).toFixed(1) +
        "," +
        (h * 0.5 + Math.sin(angle) * radius).toFixed(1),
    );
  }
  return points;
}

export default function Editions({ add, scroll, reduced }) {
  const run = useRef(),
    controls = useRef();
  useLayoutEffect(() => {
    if (reduced) return;
    const root = run.current,
      stage = root.firstElementChild;
    const [rose, green, outline] = stage.children;
    let last = -1;
    function paint() {
      const { top, height } = root.getBoundingClientRect();
      const t = Math.min(
        1,
        Math.max(0, (-top / (height - stage.offsetHeight) - 0.22) / 0.56),
      );
      if (t === last) return;
      last = t;
      if (t > 0 && t < 1) {
        const points = aperture(t, stage.clientWidth, stage.clientHeight);
        green.style.clipPath =
          "polygon(" +
          points.map((pair) => pair.replace(",", "px ") + "px").join(",") +
          ")";
        outline.firstElementChild.setAttribute("points", points.join(" "));
      } else green.style.clipPath = t ? "none" : "inset(100%)";
      outline.style.opacity = Math.sin(t * Math.PI);
      for (const [i, layer] of [rose, green].entries()) {
        const active = Number(t >= 0.5) === i;
        layer.inert = !active;
        const distance = i ? 1 - t : t;
        layer.style.setProperty("--drift", distance);
        controls.current.children[i].setAttribute(
          "aria-pressed",
          String(active),
        );
      }
    }
    const resize = () => {
      last = -1;
      paint();
    };
    paint();
    window.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("scroll", paint);
      window.removeEventListener("resize", resize);
    };
  }, [reduced]);
  function choose(i) {
    const root = run.current;
    const y =
      scrollY +
      root.getBoundingClientRect().top +
      i * (root.offsetHeight - root.firstElementChild.offsetHeight);
    if (scroll.current)
      scroll.current.scrollTo(y, { duration: 1.55, lerp: undefined });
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
              <img
                loading="lazy"
                decoding="async"
                src={product.image}
                alt={product.name + " eau de parfum"}
              />
              <div className="editionCopy">
                <small>
                  Edition 0{i + 1}　/　{family}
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
            <svg aria-hidden="true">
              <polygon fill="none" stroke="#ffe0a9" strokeWidth="1" />
            </svg>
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
