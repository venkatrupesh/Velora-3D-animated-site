// Run from the Vite project directory. Each sheet is a group of eight RGBA
// exposures. The same source renderer is available as a fallback in the browser.
import { createCanvas, Path2D, loadImage } from "@napi-rs/canvas";
import { writeFileSync, mkdirSync } from "node:fs";
import { makeGlass } from "../fracture.js";
globalThis.document = { createElement: () => createCanvas(1, 1) };
globalThis.Path2D = Path2D;
const size = 720,
  frames = 120,
  steps = 3;
const render = makeGlass(await loadImage("public/flacon.webp"));
const page = createCanvas(size * 4, size * 2),
  out = page.getContext("2d");
const sample = createCanvas(size, size),
  ctx = sample.getContext("2d");
const accum = createCanvas(size, size),
  g = accum.getContext("2d");
mkdirSync("public/glass", { recursive: true });
const fade = g.createRadialGradient(
  size / 2,
  size / 2,
  size * 0.396,
  size / 2,
  size / 2,
  size * 0.499,
);
fade.addColorStop(0, "black");
fade.addColorStop(1, "transparent");
for (let i = 0; i < frames; i++) {
  const p = i / (frames - 1);
  const blur = p > 0.17 && p < 0.8 ? 0.49 : 0.16;
  g.clearRect(0, 0, size, size);
  g.globalCompositeOperation = "lighter";
  g.globalAlpha = 1 / steps;
  for (let n = 0; n < steps; n++) {
    const time = Math.max(0, Math.min(1, p + (blur * (n - 1)) / frames));
    ctx.clearRect(0, 0, size, size);
    render(ctx, size / 2, size / 2, size * 0.62, time);
    g.drawImage(sample, 0, 0);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = "destination-in";
  g.fillStyle = fade;
  g.fillRect(0, 0, size, size);
  out.drawImage(accum, (i % 4) * size, Math.floor((i % 8) / 4) * size);
  if (i % 8 === 7) {
    const file = "public/glass/" + Math.floor(i / 8) + ".webp";
    const data = await page.encode("webp", 84);
    writeFileSync(file, data);
    console.log(file, data.length);
    out.clearRect(0, 0, page.width, page.height);
  }
}
