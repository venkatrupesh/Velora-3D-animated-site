import React, { useEffect, useRef } from "react";
import { ArrowRight, X } from "lucide-react";
import gsap from "gsap";
import { createLake } from "./lake.js";
import "./dusk.css";

export function Ritual({ reduced }) {
  const root = useRef(),
    guide = useRef(),
    scene = useRef();
  useEffect(() => {
    const el = root.current;
    scene.current = createLake(el, reduced);
    const context = gsap.context(() => {
      if (reduced) return;
      const pieces = { spread: 1 };
      gsap
        .timeline({
          scrollTrigger: {
            trigger: el,
            start: "top 97%",
            end: "top 4%",
            scrub: 0.46,
          },
        })
        .to(
          pieces,
          {
            spread: 0,
            duration: 0.68,
            ease: "power1.inOut",
            onUpdate: () => scene.current.assemble(pieces.spread),
          },
          0.26,
        )
        .from(
          ".closingTitle span",
          {
            opacity: 0,
            y: 55,
            filter: "blur(15px)",
            stagger: 0.08,
            duration: 0.48,
          },
          0.32,
        )
        .from(
          ".finalActions,.chapterLabel",
          { opacity: 0, y: 25, stagger: 0.05, duration: 0.3 },
          0.63,
        );
    }, el);
    return () => {
      context.revert();
      scene.current.destroy();
    };
  }, []);
  useEffect(() => scene.current.pause(reduced), [reduced]);
  return (
    <section
      id="ritual"
      ref={root}
      className={reduced ? "frozen" : ""}
      aria-label="Oud Absolu by Velora"
    >
      <img className="vista" src="/fjord.webp" alt="" loading="lazy" />
      <canvas className="lake" aria-hidden="true" />
      <canvas className="specks" aria-hidden="true" />
      <div className="iconBottle">
        <img
          src="/flacon.webp"
          alt="Velora Oud Absolu in the last light of day"
        />
        <div />
      </div>

      <small className="chapterLabel">Velora · Eau de parfum</small>
      <h2 className="closingTitle">
        <span>Oud</span>{" "}
        <span>
          <em>Absolu</em>
        </span>
      </h2>
      <div className="finalActions">
        <a href="#fragrance">
          Shop Oud Absolu <ArrowRight size={18} />
        </a>
        <button onClick={() => guide.current.showModal()}>How to wear</button>
      </div>
      <dialog
        className="guide"
        ref={guide}
        aria-labelledby="guideTitle"
        data-lenis-prevent
        onClick={(e) => {
          if (e.target === guide.current) guide.current.close();
        }}
      >
        <article>
          <button
            className="close"
            aria-label="Close guide"
            onClick={() => guide.current.close()}
          >
            <X />
          </button>
          <small>Oud Absolu</small>
          <h3 id="guideTitle">
            How to <em>wear</em>
          </h3>
          <ol>
            <li>
              <strong>Apply</strong>Start with a light spray on your wrist or
              the side of your neck.
            </li>
            <li>
              <strong>Let it settle</strong>Let the fragrance dry on its own.
              Notice how the bright citrus gives way to rose.
            </li>
            <li>
              <strong>Refresh</strong>Later, check how much amber still lingers.
              Add a single spray for a stronger trail.
            </li>
          </ol>
        </article>
      </dialog>
    </section>
  );
}
