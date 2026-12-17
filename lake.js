import { makeGlass } from "./closingGlass.js";
// Wind-driven petals move in depth with curled, two-sided, light-catching faces.
function petal(g, x, y, size, phase) {
  g.save();
  g.translate(x, y);
  g.rotate(0.85 * Math.sin(phase) + phase * 0.33);
  g.scale(size, size * Math.cos(phase * 1.35));
  const surface = g.createLinearGradient(-1, -0.7, 0.75, 0.6);
  surface.addColorStop(0, "#ffbe8b");
  surface.addColorStop(0.14, "#d23a3a");
  surface.addColorStop(0.49, "#940e27");
  surface.addColorStop(0.81, "#490617");
  surface.addColorStop(1, "#e33842");
  g.fillStyle = surface;
  g.beginPath();
  g.moveTo(-1, -0.38);
  g.bezierCurveTo(-0.48, -1.12, 0.26, -0.52, 0.87, 0.26);
  g.bezierCurveTo(0.95, 0.85, -0.56, 1, -1, -0.38);
  g.fill();
  g.beginPath();
  g.moveTo(-1, -0.38);
  g.quadraticCurveTo(-0.24, 0.48, 0.87, 0.26);
  g.quadraticCurveTo(-0.4, 0.73, -1, -0.38);
  g.fillStyle = "#ff9e7988";
  g.fill();
  g.restore();
}
export function createLake(root, paused) {
  const water = root.querySelector(".lake"),
    sky = root.querySelector(".specks");
  const bottle = root.querySelector(".iconBottle img"),
    base = root.querySelector(".vista");
  const ctx = water.getContext("2d"),
    air = sky.getContext("2d");
  const light = document.createElement("canvas"),
    g = light.getContext("2d");
  light.width = light.height = 48;
  const grad = g.createRadialGradient(24, 24, 0, 24, 24, 24);
  grad.addColorStop(0, "#fffbd3");
  grad.addColorStop(0.21, "#ffc47088");
  grad.addColorStop(1, "#e6932200");
  g.fillStyle = grad;
  g.fillRect(0, 0, 48, 48);
  const dust = Array.from({ length: 180 }, () => [
    Math.random(),
    Math.random(),
    Math.random(),
    Math.random() * 7,
  ]);
  let w,
    h,
    t = 0,
    prev = 0,
    raf,
    visible = false,
    aim = 0,
    move = 0,
    glass,
    fracture = paused ? 0 : 1,
    dead = false;
  const rings = [];
  function size() {
    const scale = Math.min(1.55, devicePixelRatio, 1800 / root.clientWidth);
    w = water.width = sky.width = Math.round(root.clientWidth * scale);
    h = water.height = sky.height = Math.round(root.clientHeight * scale);
    paint();
  }
  function paint() {
    if (!w || !h) return;
    const scale = w / root.clientWidth,
      box = bottle.parentElement;
    const bh = box.clientHeight * scale,
      cy = h * 0.731 - bh / 2;
    move += (aim - move) * 0.055;
    air.clearRect(0, 0, w, h);
    ctx.clearRect(0, 0, w, h);
    if (base.naturalWidth) {
      // Reflections move only in the lake, leaving the product and the wet rock still.
      const ratio = h / base.naturalHeight;
      const ww = Math.max(w, base.naturalWidth * ratio),
        hh = base.naturalHeight * ratio;
      const top = (h - hh) * 0.5,
        left = (w - ww) * 0.5;
      for (let y = Math.round(top + hh * 0.593); y < h; y += 2) {
        const f = (y - top) / hh;
        const phase = 1 / (f - 0.55);
        const dx =
          (Math.sin(phase * 5 + t * 1.55) +
            0.53 * Math.sin(phase * 13 + t * 1.2) +
            Math.sin(phase * 31 - t * 1.9) * 0.24) *
          w *
          0.005;
        const dy = 1.5 * Math.sin(y * 0.4 + t);
        ctx.globalAlpha = Math.min(1, Math.max(0, (f - 0.593) * 65));
        if (f > 0.69 && f < 0.847) continue;
        ctx.drawImage(
          base,
          0,
          (y - top + dy) / ratio,
          base.naturalWidth,
          2.2 / ratio,
          left + dx,
          y,
          ww,
          2.1,
        );
      }
    }
    ctx.globalAlpha = 1;
    for (const r of rings) {
      const age = t - r.t;
      if (age > 3) continue;
      for (let i = 0; i < 4; i++) {
        const rad = (age - i * 0.09) * w * 0.14;
        if (rad < 0) continue;
        ctx.beginPath();
        ctx.ellipse(r.x * w, r.y * h, rad, rad * 0.19, 0, 0, Math.PI * 2);
        ctx.strokeStyle =
          "rgba(255,208,127," + 0.55 * Math.exp(-age - i * 0.43) + ")";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    air.globalCompositeOperation = "lighter";
    for (const [x, y, z, p] of dust) {
      const s = 2 + z ** 4 * 17;
      air.globalAlpha = 0.37 + 0.29 * Math.sin(p + t * 1.2);
      air.drawImage(
        light,
        w * (x + Math.sin(t * 0.42 + p) * 0.02 + move * z * 0.07),
        h * ((y + 2 - ((t * 0.024) % 1)) % 1) * 0.8,
        s,
        s,
      );
    }
    air.globalCompositeOperation = "source-over";
    air.globalAlpha = 1;
    if (glass && fracture > 0.001) glass(air, w / 2, cy, bh, fracture);
    box.style.opacity = fracture > 0.001 && glass ? "0" : "1";
    for (let i = 0; i < 16; i++) {
      const f = (i * 0.618 + t * (0.054 + (i % 4) * 0.012)) % 1,
        z = 0.35 + (i % 7) * 0.13;
      const x =
        (i * 0.427 +
          Math.sin(t * 0.64 + i) * 0.061 +
          f * 0.33 +
          move * 0.1 +
          1) %
        1;
      air.globalAlpha = Math.sin(Math.PI * f) * 0.85;
      petal(
        air,
        x * w,
        (f * 0.87 - 0.03) * h,
        Math.max(7, w * 0.014) * z,
        t * (1.2 + z) + i,
      );
    }
    air.globalAlpha = 1;
  }
  function tick(now) {
    if (paused || !visible) return;
    raf = requestAnimationFrame(tick);
    if (now - prev < 30) return;
    t += Math.min(0.06, (now - prev) / 1000);
    prev = now;
    paint();
  }
  function start() {
    cancelAnimationFrame(raf);
    if (visible && !paused) raf = requestAnimationFrame(tick);
  }
  function tap(e) {
    if (paused || e.target.closest("button,dialog,a")) return;
    const b = root.getBoundingClientRect();
    rings.push({
      x: (e.clientX - b.left) / b.width,
      y: Math.max(0.63, (e.clientY - b.top) / b.height),
      t,
    });
    if (rings.length > 4) rings.shift();
  }
  function pointer(e) {
    aim = e.clientX / innerWidth - 0.5;
  }
  const ob = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    start();
  });
  ob.observe(root);
  const ro = new ResizeObserver(size);
  ro.observe(root);
  bottle
    .decode()
    .then(() => {
      if (!dead) {
        glass = makeGlass(bottle);
        size();
      }
    })
    .catch(() => {});
  base.addEventListener("load", size);
  root.addEventListener("pointerdown", tap);
  root.addEventListener("pointermove", pointer);
  return {
    assemble(v) {
      fracture = v;
      if (paused) paint();
    },
    pause(v) {
      paused = v;
      start();
    },
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      ob.disconnect();
      ro.disconnect();
      base.removeEventListener("load", size);
      root.removeEventListener("pointerdown", tap);
      root.removeEventListener("pointermove", pointer);
    },
  };
}
