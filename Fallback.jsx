import React, { useRef, useEffect } from "react";
// Layered glass cross sections retain depth in browsers without a WebGL context.
export default function Fallback({ reduced, selected }) {
  const root = useRef(),
    angle = useRef(0),
    last = useRef(null);
  useEffect(() => {
    const el = root.current;
    function update() {
      const box = el.getBoundingClientRect(),
        p = reduced
          ? 0
          : (box.top + box.height / 2 - innerHeight / 2) / innerHeight;
      el.firstChild.style.transform =
        "rotateY(" +
        (angle.current + p * 100) +
        "deg) scale(" +
        (1 - Math.min(0.24, Math.abs(p) * 0.28)) +
        ")";
    }
    el.onpointerdown = (e) => {
      last.current = e.clientX;
      el.setPointerCapture(e.pointerId);
    };
    el.onlostpointercapture = () => (last.current = null);
    el.onpointermove = (e) => {
      if (last.current !== null) {
        angle.current += e.clientX - last.current;
        last.current = e.clientX;
        update();
      }
    };
    el.onkeydown = (e) => {
      if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
        angle.current += e.key === "ArrowRight" ? 25 : -25;
        update();
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <div
      className="viewer alternate"
      role="group"
      aria-label="Rotate bottle with drag or arrow keys"
      tabIndex={0}
      ref={root}
    >
      <div className="flacon">
        {Array.from({ length: 51 }, (_, i) => (
          <div
            key={i}
            className="slice"
            style={{
              transform:
                "translateZ(" +
                (i - 25) * (selected === 0 ? 0.013 : 0.02) +
                "em) scaleX(" +
                (1 -
                  (selected !== 1
                    ? 1 - Math.sqrt(1 - Math.pow((i - 25) / 25, 2))
                    : 0.09 * Math.pow((i - 25) / 25, 12))) +
                ")",
            }}
          />
        ))}
        {Array.from({ length: 40 }, (_, i) => (
          <div
            key={i}
            className="cap"
            style={{
              transform:
                "rotateY(" +
                9 * i +
                "deg) translateZ(" +
                (selected === 0 ? ".32em" : selected === 2 ? ".86em" : ".62em") +
                ")",
            }}
          />
        ))}
        <div className="stamp">
          VELORA<span>OUD ABSOLU</span>
          <span>EAU DE PARFUM</span>
        </div>
      </div>
    </div>
  );
}
