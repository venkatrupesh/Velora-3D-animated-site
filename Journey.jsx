import React, { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./journey.css";
import { makeGlass } from "./fracture.js";
import "./cinema.css";
const notes = [
  [
    "Top",
    "Bergamot",
    "A bright twist of citrus. The first spray releases the green, bittersweet scent of freshly broken peel.",
  ],
  [
    "Heart",
    "Damask rose",
    "A velvety bloom opens in the warmth of the skin. Its honeyed petals soften the sharpness of bergamot.",
  ],
  [
    "Base",
    "Oud",
    "Dark, resinous wood emerges beneath the rose, leaving a quiet thread of smoke.",
  ],
  [
    "Base",
    "Amber",
    "The last trace is a golden warmth. A soft amber accord lingers long after the first spray.",
  ],
];
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => {
  const v = clamp(x);
  return v * v * (3 - 2 * v);
};
const spread = 1.34;
const length = spread + 3.18;
export function Journey({ reduced, scroll }) {
  const root = useRef(),
    motion = useRef(reduced ? 0 : -spread);
  const [active, set] = useState(reduced ? 0 : -1);
  useEffect(() => {
    if (reduced) return;
    const el = root.current,
      pin = el.querySelector(".pin");
    const canvas = el.querySelector(".break"),
      ctx = canvas.getContext("2d");
    const bottle = new Image();
    bottle.src = "/flacon.webp";
    let glass,
      disposed = false;
    const strips = [];
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || disposed) return;
        near.disconnect();
        for (let n = 0; n < 15; n++) {
          const img = new Image();
          img.decoding = "async";
          img.fetchPriority = n < 3 ? "high" : "low";
          img.src = "/glass/" + n + ".webp";
          strips.push(img);
          if (n < 3) img.decode().catch(() => {});
        }
      },
      { rootMargin: "110% 0px" },
    );
    near.observe(el);
    let lastSheet = -1;
    function drawGlass(t) {
      if (!bottle.naturalWidth || t >= 1) return;
      const frame = Math.round(t * 119),
        index = frame >> 3;
      if (frame === 0) {
        ctx.drawImage(
          bottle,
          cx - (h * 240) / 650,
          cy - h / 2,
          (h * 480) / 650,
          h,
        );
        return;
      }
      if (lastSheet !== index) {
        const direction = index > lastSheet ? 1 : -1;
        for (let i = 1; i <= 2; i++)
          strips[index + direction * i]?.decode().catch(() => {});
        lastSheet = index;
      }
      const strip = strips[index];
      if (strip?.complete && strip.naturalWidth) {
        const side = h / 0.62;
        ctx.drawImage(
          strip,
          (frame % 4) * 720,
          Math.floor((frame % 8) / 4) * 720,
          720,
          720,
          cx - side / 2,
          cy - side / 2,
          side,
          side,
        );
      } else {
        glass ||= makeGlass(bottle);
        glass(ctx, cx, cy, h, t);
      }
    }
    const noteImages = [...el.querySelectorAll(".release img")];
    const placement = [
      [-0.38, -0.24],
      [0.36, -0.33],
      [-0.32, 0.32],
      [0.4, 0.26],
    ];
    let cx,
      cy,
      h,
      dpr,
      width,
      height,
      ox,
      oy,
      sideLength,
      rendered = -1,
      chapter = -1;
    function measure() {
      const box = el.querySelector(".botany").getBoundingClientRect(),
        rect = pin.getBoundingClientRect();
      cx = box.left - rect.left + box.width / 2;
      cy = box.top - rect.top + box.height / 2;
      h = Math.min(box.height * 0.94, box.width * 0.96);
      width = rect.width;
      height = rect.height;
      sideLength = Math.ceil(h / 0.62);
      ox = cx - sideLength / 2;
      oy = cy - sideLength / 2;
      dpr = Math.min(devicePixelRatio, 1.4, 720 / sideLength);
      canvas.width = canvas.height = Math.round(sideLength * dpr);
      Object.assign(canvas.style, {
        width: sideLength + "px",
        height: sideLength + "px",
        left: ox + "px",
        top: oy + "px",
      });
      for (const img of noteImages) img.style.width = h * 0.43 + "px";
      rendered = -1;
      paint();
    }
    function paint() {
      const t = clamp((motion.current + spread) / spread);
      if (t !== rendered && width) {
        rendered = t;
        ctx.setTransform(dpr, 0, 0, dpr, -ox * dpr, -oy * dpr);
        ctx.clearRect(ox, oy, sideLength + 1, sideLength + 1);
        drawGlass(t);
        for (const [i, img] of noteImages.entries()) {
          const [x, y] = placement[i];
          const p = clamp((t - 0.218 - i * 0.018) / 0.4),
            exit = ease((t - 0.65) / 0.35);
          const emerge = 1 - (1 - p) ** 2.4;
          const flight = i === 0 ? emerge * (1 - exit) : emerge + exit * 0.64;
          const size = 0.09 + 0.91 * emerge + (i === 0 ? exit * 0.97 : 0);
          const spin =
            (i % 2 ? -1 : 1) * (1 - emerge) * 44 + (1 - exit) * (i - 1) * 10;
          const arc = Math.sin(Math.PI * emerge);
          img.style.opacity =
            ease(p / 0.39) *
            (1 - ease((exit - (i === 0 ? 0.69 : 0)) / (i === 0 ? 0.31 : 0.86)));
          img.style.transform =
            "translate3d(" +
            (cx + h * (x * flight + y * 0.24 * arc)) +
            "px," +
            (cy + h * (y * flight + 0.072 * (1 - emerge) - 0.085 * arc)) +
            "px,0) translate(-50%,-50%) rotate(" +
            spin +
            "deg) scale(" +
            size +
            ")";
        }

        pin.dataset.breaking = t > 0 && t < 1 ? "yes" : "no";
        pin.querySelector(".botany").style.opacity = ease((t - 0.861) / 0.139);
      }
      pin
        .querySelector(".track")
        .style.setProperty("--progress", clamp(motion.current / 3));
      const current =
        motion.current < -0.22 ? -1 : Math.min(3, Math.round(motion.current));
      if (current !== chapter) {
        chapter = current;
        set(current);
      }
    }
    bottle.decode().then(() => {
      if (!disposed) {
        measure();
      }
    });
    const resize = new ResizeObserver(measure);
    resize.observe(pin);
    // Limit the distance one wheel tick can jump through the impact.
    // Direct jumps to other scenes should finish immediately off screen.
    const driver = { current: -spread };
    let frame = 0,
      prevTime = 0;
    function tick(now) {
      const dt = Math.min(0.059, (now - prevTime) / 1000 || 0.016);
      prevTime = now;
      const delta = driver.current - motion.current;
      const animating = motion.current < 0 || driver.current < 0;
      const limit =
        animating && driver.current < 0.34 ? dt * spread * 0.69 : Infinity;
      motion.current += Math.sign(delta) * Math.min(limit, Math.abs(delta));
      paint();
      if (Math.abs(driver.current - motion.current) > 0.0001)
        frame = requestAnimationFrame(tick);
      else frame = 0;
    }
    const tween = gsap.to(driver, {
      current: length - spread,
      ease: "none",
      scrollTrigger: {
        trigger: el,
        start: "top top",
        endTrigger: "#ritual",
        end: "top bottom",
        scrub: 0.46,
        invalidateOnRefresh: true,
      },
      onUpdate: () => {
        if (!frame) frame = requestAnimationFrame(tick);
      },
    });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      near.disconnect();
      resize.disconnect();
      tween.scrollTrigger.kill();
      tween.kill();
    };
  }, []);
  function jump(i) {
    if (reduced) {
      set(i);
      return;
    }
    const el = root.current;
    const y =
      scrollY +
      el.getBoundingClientRect().top +
      (document.querySelector("#ritual").getBoundingClientRect().top -
        el.getBoundingClientRect().top -
        innerHeight) *
        (i < 0 ? 0 : (i + spread) / length);
    if (scroll.current)
      scroll.current.scrollTo(y, {
        duration: active < 0 || i < 0 ? 3.75 : 1.05,
        easing: active < 0 || i < 0 ? (t) => 0.82 * t + 0.18 * ease(t) : ease,
      });
    else window.scrollTo(0, y);
  }
  const [kind, name, text] = notes[Math.max(active, 0)];
  return (
    <section id="notes" ref={root} className={"journey tone" + active}>
      <div className="pin">
        {notes.map((_, i) => (
          <div
            key={i}
            className={"aura a" + i}
            style={{
              opacity: i === Math.max(0, active) ? 1 : 0,
              backgroundImage: "url(/macro" + i + ".webp)",
            }}
          />
        ))}
        <div className="botany">
          {active >= 0 ? (
            <Ingredient index={active} motion={motion} reduced={reduced} />
          ) : (
            <div className="specimen measure" />
          )}
        </div>
        <div className="release" aria-hidden="true">
          {!reduced &&
            notes.map((_, i) => (
              <img key={i} alt="" src={"/ingredient" + i + ".webp"} />
            ))}
        </div>
        <canvas className="break" aria-hidden="true" />
        <div className="chapter">
          {active < 0 ? (
            <div className="story opening">
              <small>Inside Oud Absolu</small>
              <h2>
                Beyond
                <br />
                <em>the glass.</em>
              </h2>
              <p>Four notes, held in amber.</p>
              <button className="line" onClick={() => jump(0)}>
                Release the notes <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            <div className="story" key={active}>
              <small>
                0{active + 1} / 04 &nbsp; · &nbsp; {kind} note
              </small>
              <h2>{name}</h2>
              <p>{text}</p>
              <a href="#fragrance" className="line">
                Shop Oud Absolu <ArrowRight size={16} />
              </a>
            </div>
          )}
        </div>
        <div className="track">
          {notes.map(([type, title], i) => (
            <button key={i} onClick={() => jump(i)} aria-pressed={active === i}>
              <span>
                0{i + 1} · {type}
              </span>
              {title}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
// Build a colored 3D surface from the alpha silhouette and relief of the macro photograph.
// A software depth buffer keeps the same rotating view on devices without WebGL.
function surface(img, index, n) {
  const temp = document.createElement("canvas");
  temp.width = temp.height = n;
  const g = temp.getContext("2d");
  g.drawImage(img, 0, 0, n, n);
  const pixels = g.getImageData(0, 0, n, n).data,
    rgba = new Uint32Array(pixels.buffer);
  const depth = new Float32Array(n * n).fill(n);
  for (let k = 0; k < depth.length; k++)
    if (pixels[4 * k + 3] < 95) depth[k] = 0;
  for (const step of [1, -1]) {
    for (
      let k = step > 0 ? n + 1 : n * n - n - 2;
      k >= n + 1 && k < n * n - n - 1;
      k += step
    )
      depth[k] = Math.min(
        depth[k],
        depth[k - step] + 1,
        depth[k - n * step] + 1,
        depth[k - (n + 1) * step] + 1.414,
        depth[k - (n - 1) * step] + 1.414,
      );
  }
  const points = new Float32Array(n * n * 3),
    colors = new Uint32Array(n * n);
  let count = 0;
  for (let k = 0; k < depth.length; k++) {
    if (!depth[k]) continue;
    const x = (k % n) - n / 2,
      y = Math.floor(k / n) - n / 2;
    const z =
      Math.sqrt(depth[k] * n) * [0.24, 0.49, 0.21, 0.34][index] +
      (pixels[4 * k] + pixels[4 * k + 1]) * 0.00013 * n;
    points.set([x, y, z - n * 0.13], 3 * count);
    colors[count++] = rgba[k] | 0xff000000;
  }
  return { points, colors, count };
}
function Ingredient({ index, motion, reduced }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current,
      canvas = el.querySelector("canvas"),
      g = canvas.getContext("2d");
    const n = innerWidth < 720 ? 400 : 610,
      size = (canvas.width = canvas.height = n * 1.3);
    const output = g.createImageData(size, size),
      color = new Uint32Array(output.data.buffer),
      zbuf = new Float32Array(size * size);
    let view,
      frame,
      visible = false,
      disposed = false,
      prev = -100,
      px = 0,
      py = 0,
      yaw = 0,
      pitch = 0;
    const img = el.querySelector("img");
    function draw(time) {
      if (!visible || disposed || !view) return;
      if (!reduced) frame = requestAnimationFrame(draw);
      if (time - prev < 32) return;
      prev = time;
      const t = reduced ? 0 : time / 1000,
        phase = reduced ? 0 : motion.current - index;
      yaw +=
        (px * 0.26 + Math.sin(t * 0.75) * 0.135 + phase * 0.67 - yaw) * 0.12;
      pitch += (py * 0.18 + Math.cos(t * 0.58) * 0.07 - pitch) * 0.12;
      const c = Math.cos(yaw),
        s = Math.sin(yaw),
        u = Math.cos(pitch),
        v = Math.sin(pitch);
      const { points: p, colors, count } = view;
      zbuf.fill(-Infinity);
      color.fill(0);
      for (let i = 0; i < count; i++) {
        const x = p[3 * i],
          y = p[3 * i + 1],
          z = p[3 * i + 2],
          a = z * c - x * s,
          d = a * u + y * v;
        const scale = 1.03 / (1 - d / (n * 2.6));
        const k =
          Math.floor((y * u - a * v) * scale + size / 2) * size +
          Math.floor((x * c + z * s) * scale + size / 2);
        for (let j = 0; j < 4; j++) {
          const m = k + (j & 1) + (j >> 1) * size;
          if (d > zbuf[m]) {
            zbuf[m] = d;
            color[m] = colors[i];
          }
        }
      }
      g.putImageData(output, 0, 0);
      el.classList.add("rendered");
    }
    function start() {
      cancelAnimationFrame(frame);
      prev = -100;
      frame = requestAnimationFrame(draw);
    }
    const ob = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    ob.observe(el);
    img
      .decode()
      .then(() => {
        if (!disposed) {
          view = surface(img, index, n);
          start();
        }
      })
      .catch(() => {});
    el.onpointermove = (e) => {
      const b = el.getBoundingClientRect();
      px = ((e.clientX - b.left) / b.width) * 2 - 1;
      py = ((e.clientY - b.top) / b.height) * 2 - 1;
    };
    el.onpointerleave = () => {
      px = py = 0;
    };
    return () => {
      disposed = true;
      ob.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [index]);
  return (
    <div key={index} ref={ref} className="specimen">
      <img alt={notes[index][1]} src={"/ingredient" + index + ".webp"} />
      <canvas aria-hidden="true" />
      {Array.from({ length: 26 }, (_, i) => (
        <i
          key={i}
          style={{
            "--angle": i * 137 + "deg",
            "--radius": 34 + (i % 10) + "%",
            "--delay": -i * 0.76 + "s",
          }}
        />
      ))}
    </div>
  );
}
export function Spray({ reduced }) {
  const ref = useRef();
  useEffect(() => {
    if (reduced) return;
    const el = ref.current,
      stage = el.parentElement;
    const tween = gsap
      .timeline({ repeat: -1, repeatDelay: 5, delay: 1.3 })
      .to(stage, { "--lift": 1, duration: 0.95, ease: "power2.inOut" })
      .to(el, { opacity: 0.75, duration: 0.38 })
      .to(el, { opacity: 0, duration: 1.3, delay: 0.45 })
      .to(stage, { "--lift": 0, duration: 1.1, ease: "power2.inOut" });
    return () => tween.kill();
  }, []);
  if (reduced) return null;
  return (
    <div className="spray" ref={ref} aria-hidden="true">
      {Array.from({ length: 95 }, (_, i) => (
        <i
          key={i}
          style={{
            "--x": 13 + ((i * 37) % 34) + "cqw",
            "--y": -3 - ((i * 43) % 24) + "cqh",
            "--delay": -i * 0.047 + "s",
          }}
        />
      ))}
    </div>
  );
}
