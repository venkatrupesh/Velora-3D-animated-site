import React, { useEffect, useRef, useState } from "react";
const smooth = (a, b, t) => {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const copy = [
  ["Bergamot", "Fresh citrus catches the first light."],
  ["Damask rose", "Velvet petals soften the heart."],
  ["Oud", "Dark wood unfolds in a ribbon of smoke."],
  ["Amber", "Golden warmth lingers on the skin."],
];
// Coordinates use the optical edges of the crystal, independent of screen density.
function pour(canvas, image) {
  const c = canvas.getContext("2d"),
    k = canvas.width / 521;
  const inner = new Path2D(
    "M83 231 Q264 243 463 231 C440 300 454 539 437 566 Q432 584 397 584 L138 584 Q100 584 99 551 Q98 298 83 231Z",
  );
  const grad = (x, y, w, h, colors) => {
    const g = c.createLinearGradient(x, y, w, h);
    colors.forEach((color, i) =>
      g.addColorStop(i / (colors.length - 1), color),
    );
    return g;
  };
  const glass = grad(82, 0, 459, 0, [
    "#fef3cd99",
    "#4c2e1855",
    "#fff5d31c",
    "#2e17094d",
    "#fff4d652",
    "#fff8d9a8",
  ]);
  const stream = grad(250, 0, 271, 0, [
    "#b3450300",
    "#ffae2b",
    "#fffac6",
    "#a73600",
    "#ffd785",
    "#d7720000",
  ]);
  const shine = grad(80, 0, 450, 0, [
    "#ffd58133",
    "#fff6b9",
    "#ffbe3e",
    "#fffbd6",
    "#ffc05755",
  ]);
  // Draw taper and moving highlights along a slightly wavering liquid thread.
  function thread(start, end, time) {
    if (end <= start) return;
    const path = new Path2D();
    for (const sign of [1, -1]) {
      for (let n = 0; n <= 48; n++) {
        const u = sign === 1 ? n / 48 : 1 - n / 48,
          y = start + u * (end - start);
        const center =
          260 +
          1.9 * Math.sin(y * 0.056 - time * 10) +
          0.76 * Math.sin(y * 0.147 - time * 14);
        const radius =
          7.7 -
          4.8 * u +
          1.2 * Math.sin(y * 0.073 - time * 13) +
          2 * Math.pow(u, 14);
        path.lineTo(center + radius * sign, y);
      }
    }
    path.closePath();
    c.fillStyle = stream;
    c.fill(path);
    c.save();
    c.clip(path);
    for (let n = 0; n < 6; n++) {
      const y = start + ((time * 1.56 + n / 6) % 1) * (end - start);
      c.fillStyle = grad(0, y - 18, 0, y + 18, [
        "#fff7ba00",
        "#ffea9e9a",
        "#ffc54d00",
      ]);
      c.fillRect(248, y - 18, 24, 36);
    }
    c.restore();
  }
  const body = () => c.drawImage(image, 0, 0, 521, 706);
  return (time) => {
    c.setTransform(k, 0, 0, k, 0, 0);
    c.clearRect(0, 0, 521, 706);
    if (time >= 6.6) {
      body();
      return;
    }
    const fill = smooth(1.62, 5.65, time),
      cap = smooth(5.23, 6.25, time);
    const level = 586 - 356 * fill;
    c.save();
    c.globalAlpha = smooth(0.12, 1.18, time);
    c.translate(0, 22 * (1 - smooth(0.12, 1.5, time)));
    c.save();
    c.beginPath();
    c.rect(0, 139, 521, 570);
    c.clip();
    body();
    c.restore();
    if (fill < 1) {
      c.save();
      c.clip(inner);
      // Clear the chamber and retain the specular highlights in the empty crystal.
      c.clearRect(70, 219, 410, 390);
      c.fillStyle = glass;
      c.fillRect(70, 219, 410, 390);
      c.globalCompositeOperation = "screen";
      c.globalAlpha = 0.36 * smooth(0.12, 1.18, time);
      body();
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";
      const energy = Math.sin(fill * Math.PI) ** 0.55;
      const wave = (x) =>
        level +
        energy *
          (6 * Math.sin(0.037 * x - time * 5) +
            3 * Math.sin(0.071 * x + time * 7) +
            6 * Math.exp(-(((x - 260) / 22) ** 2)));
      const surface = new Path2D();
      surface.moveTo(72, wave(72));
      for (let x = 74; x <= 470; x += 2) surface.lineTo(x, wave(x));
      const liquid = new Path2D(surface);
      liquid.lineTo(470, 600);
      liquid.lineTo(72, 600);
      liquid.closePath();
      c.save();
      c.clip(liquid);
      body();
      c.globalAlpha = energy;
      c.fillStyle = grad(0, level - 3, 0, level + 62, [
        "#ffa614c9",
        "#cb480650",
        "#c1580000",
      ]);
      c.fillRect(72, level - 12, 410, 85);
      for (let i = 0; i < 42; i++) {
        const age = (time * (0.32 + (i % 6) * 0.07) + i * 0.431) % 1;
        const x = 260 + Math.sin(i * 62.8 + i * 4.2) * age * 155;
        c.beginPath();
        c.arc(
          x,
          level + age * (586 - level),
          0.5 + (i % 4) * 0.45,
          0,
          Math.PI * 2,
        );
        c.fillStyle = "rgba(255,210,119," + 0.7 * (1 - age) + ")";
        c.fill();
      }
      c.restore();
      c.globalAlpha = energy;
      c.strokeStyle = shine;
      c.lineWidth = 2.4;
      c.stroke(surface);
      c.translate(0, 4);
      c.lineWidth = 0.8;
      c.stroke(surface);
      c.translate(0, -4);
      const strength = smooth(1.17, 1.5, time) * (1 - smooth(4.98, 5.47, time));
      c.globalAlpha = strength * 0.9;
      const end = Math.min(level + 5, 222 + smooth(1.22, 1.69, time) * 373);
      thread(221, end, time);
      if (time > 1.65)
        for (let i = 0; i < 3; i++) {
          const age = (time * 1.9 + i / 3) % 1;
          c.beginPath();
          c.ellipse(260, level + 4, age * 113, age * 9, 0, 0, Math.PI * 2);
          c.strokeStyle = "rgba(255,239,176," + (1 - age) + ")";
          c.stroke();
        }
      c.restore();
    }
    if (cap < 1) {
      c.save();
      c.globalAlpha = smooth(0.12, 1.18, time) * (1 - cap);
      c.beginPath();
      c.ellipse(270, 139, 95, 6, 0, 0, Math.PI * 2);
      c.fillStyle = "#361606";
      c.fill();
      c.strokeStyle = shine;
      c.lineWidth = 2;
      c.stroke();
      c.globalAlpha = smooth(0.84, 1.24, time) * (1 - smooth(4.78, 5.13, time));

      c.beginPath();
      c.rect(0, 0, 521, 141);
      c.clip();
      thread(0, 139 * smooth(0.82, 1.23, time), time);
      c.globalCompositeOperation = "destination-out";
      c.fillStyle = grad(0, 0, 0, 64, ["#000", "#0000"]);
      c.globalAlpha = 1;
      c.fillRect(0, 0, 521, 64);
      c.restore();
    }
    c.save();
    c.globalAlpha = cap;
    c.translate(0, -116 * (1 - cap));
    c.beginPath();
    c.rect(0, 0, 521, 139);
    c.clip();
    body();
    c.restore();
    if (time > 5.4) {
      const x = (time - 5.4) * 650 - 130;
      c.globalCompositeOperation = "source-atop";
      c.fillStyle = grad(x, 0, x + 133, 40, [
        "#fff4d000",
        "#fff6d044",
        "#fff4d000",
      ]);
      c.fillRect(0, 0, 521, 706);
    }
    c.restore();
  };
}
export function Opening({ reduced }) {
  const canvas = useRef();
  const [index, change] = useState(0);
  useEffect(() => {
    const el = canvas.current,
      img = new Image(),
      state = { elapsed: -0.95 };
    let raf,
      disposed = false,
      visible = true,
      prev = 0,
      draw,
      finished = false;
    const tick = (now) => {
      if (!prev) prev = now;
      state.elapsed += Math.min(350, now - prev) / 1000;
      prev = now;
      const t = state.elapsed;
      if (!finished || t < 6.6) draw(t);
      finished = t >= 6.6;
      const next = Math.floor(Math.max(0, t) / 4.3) % copy.length;
      if (next !== state.note) {
        state.note = next;
        change(next);
      }
      if (visible) raf = requestAnimationFrame(tick);
    };
    const resume = () => {
      cancelAnimationFrame(raf);
      prev = 0;
      if (visible && draw && !disposed) raf = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    img.onload = () => {
      if (disposed) return;
      el.width = innerWidth < 650 ? 600 : 880;
      el.height = Math.round((el.width * 706) / 521);
      draw = pour(el, img);
      if (reduced) {
        draw(7);
        return;
      }
      observer.observe(el);
      resume();
    };
    img.src = "/flacon.webp";
    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [reduced]);
  return (
    <>
      <div className="vessel">
        <canvas
          ref={canvas}
          role="img"
          aria-label="Oud Absolu in glass with a gold cap"
        />
      </div>
      <div className="changing" aria-live="off">
        <div key={index}>
          <strong>{copy[index][0]}</strong>
          <p>{copy[index][1]}</p>
        </div>
      </div>
    </>
  );
}
