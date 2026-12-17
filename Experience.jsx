import React, { useRef, useEffect } from "react";
import gsap from "gsap";
import { ArrowDown } from "lucide-react";
import "./experience.css";

// Project a cone of droplets from the photographed atomizer into screen space.
// Near droplets catch the light as large defocused circles. Distant ones become dust.
function atomize(canvas, anchor, reduced) {
  const ctx = canvas.getContext("2d");
  const glow = document.createElement("canvas");
  glow.width = glow.height = 80;
  const g = glow.getContext("2d"),
    gradient = g.createRadialGradient(40, 40, 0, 40, 40, 40);
  gradient.addColorStop(0, "#fff6cf");
  gradient.addColorStop(0.23, "#ffc270a0");
  gradient.addColorStop(1, "#e98a3500");
  g.fillStyle = gradient;
  g.fillRect(0, 0, 80, 80);
  const drops = Array.from(
    { length: innerWidth < 700 ? 870 : 1600 },
    (_, i) => {
      const theta = Math.random() * Math.PI * 2,
        r = Math.sqrt(Math.random());
      return {
        start: Math.random() * 0.74,
        speed: 0.56 + Math.random() * 0.68,
        y: r * Math.sin(theta),
        z: r * Math.cos(theta),
        phase: Math.random() * 6.28,
        size: i % 9 === 0 ? 40 + Math.random() * 88 : 1 + Math.random() * 4,
        haze: i % 9 === 0,
      };
    },
  );
  let raf,
    epoch = 0,
    visible = false,
    prev = 0;
  function draw(now) {
    if (!visible) return;
    if (!reduced) raf = requestAnimationFrame(draw);
    if (now - prev < 24 && !reduced) return;
    prev = now;
    const b = canvas.getBoundingClientRect(),
      a = anchor.getBoundingClientRect(),
      dpr = Math.min(devicePixelRatio, 1.45);
    if (
      canvas.width !== Math.round(b.width * dpr) ||
      canvas.height !== Math.round(b.height * dpr)
    ) {
      canvas.width = Math.round(b.width * dpr);
      canvas.height = Math.round(b.height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, b.width, b.height);
    ctx.globalCompositeOperation = "lighter";
    const t = reduced ? 1.02 : ((now - epoch) / 1000) % 4.6,
      ox = a.left - b.left,
      oy = a.top - b.top,
      L = Math.min(b.width * 0.73, b.height * 1.35);
    for (const p of drops) {
      const age = t - p.start;
      if (age < 0 || age > 3.78) continue;
      const path = p.speed * (1 - Math.exp(-age * 0.77)),
        radius = path * L * 0.36;
      const z = p.z * radius + Math.sin(age + p.phase) * radius * 0.15,
        scale = L / (L - z);
      const x = ox + path * L * scale * 0.86,
        y =
          oy +
          scale *
            (p.y * radius -
              path * L * 0.16 +
              radius * 0.15 * Math.sin(age * 2 + p.phase) +
              age * age * L * 0.008);
      const size =
        p.size *
        scale *
        (p.haze ? 0.1 + path * 1.45 : 0.5 + age * 0.4) *
        (b.width < 650 ? 0.65 : 1);
      ctx.globalAlpha =
        Math.min(1, age * 18) *
        Math.pow(1 - age / 3.78, 1.7) *
        (p.haze ? 0.11 : 0.98);
      ctx.drawImage(glow, x - size / 2, y - size / 2, size, size);
    }
  }
  // Start the glass reflection and nozzle glint on the same clock as the mist.
  const bottle = anchor.parentElement;
  function burst() {
    if (!reduced) bottle.classList.add("catchLight");
    epoch = performance.now();
    prev = 0;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(draw);
  }
  const ob = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) burst();
      else {
        bottle.classList.remove("catchLight");
        cancelAnimationFrame(raf);
      }
    },
    { threshold: 0.25 },
  );
  ob.observe(canvas);
  return {
    burst,
    dispose() {
      bottle.classList.remove("catchLight");
      ob.disconnect();
      cancelAnimationFrame(raf);
    },
  };
}
export function House({ reduced }) {
  const canvas = useRef(),
    source = useRef(),
    effect = useRef();
  useEffect(() => {
    effect.current = atomize(canvas.current, source.current, reduced);
    const context = gsap.context(() => {
      if (reduced) return;
      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".houseRun",
            start: "top bottom",
            end: "top top",
            scrub: 0.45,
          },
        })
        .from(
          ".atomizer",
          {
            yPercent: 32,
            xPercent: -12,
            rotation: -12,
            scale: 1.35,
            opacity: 0,
            duration: 0.8,
          },
          0,
        )
        .from(
          ".manifesto > *",
          { y: 42, opacity: 0, stagger: 0.07, duration: 0.42 },
          0.28,
        );
      gsap.to(".vapour", {
        scale: 1.32,
        yPercent: -8,
        scrollTrigger: {
          trigger: ".houseRun",
          start: "top 75%",
          end: "bottom top",
          scrub: 0.6,
        },
      });
    });
    return () => {
      context.revert();
      effect.current.dispose();
    };
  }, []);
  return (
    <section id="house">
      <div className="vapour" />
      <div className="atomizer">
        <img
          src="/nozzle.webp"
          alt="Oud Absolu golden atomizer"
          loading="lazy"
        />
        <span className="glassReflection" aria-hidden="true" />
        <i ref={source} aria-hidden="true" />
      </div>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="manifesto">
        <small>The house of Velora</small>
        <h2>
          Light held
          <br />
          <em>in glass.</em>
        </h2>
        <p>
          We bottled the last light of dusk. One spray releases the brightness
          of bergamot, the softness of rose and the warmth of wood after sunset.
        </p>
        <div className="actions">
          <a href="#notes">
            Follow the scent <ArrowDown size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
