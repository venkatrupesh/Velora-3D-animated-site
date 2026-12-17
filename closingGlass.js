// Triangulate a jittered lattice in the bottle's texture coordinates. Every
// fragment keeps its UVs while its own velocity, spin and depth evolve.
export function makeGlass(image) {
  let seed = 4973;
  const rnd = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  const grid = document.createElement("canvas");
  grid.width = 480;
  grid.height = 650;
  const g = grid.getContext("2d");
  g.drawImage(image, 0, 0, 480, 650);
  const pixels = g.getImageData(0, 0, 480, 650).data;
  const rows = 27,
    cols = 19,
    points = [],
    bits = [];
  for (let y = 0; y <= rows; y++) {
    const line = [];
    for (let x = 0; x <= cols; x++)
      line.push([
        ((x + (x && x < cols ? (rnd() - 0.5) * 0.81 : 0)) / cols) * 480,
        ((y + (y && y < rows ? (rnd() - 0.5) * 0.81 : 0)) / rows) * 650,
      ]);
    points.push(line);
  }
  function chip(a, b, c) {
    const x = (a[0] + b[0] + c[0]) / 3,
      y = (a[1] + b[1] + c[1]) / 3;
    const pos = (Math.floor(y) * 480 + Math.floor(x)) * 4;
    if (pixels[pos + 3] < 60) return;
    const dir = Math.atan2(y - 342, x - 240) + (rnd() - 0.5) * 0.89;
    const speed = 280 + 790 * rnd(),
      depth = rnd() * 1.48 - 0.76;
    const path = new Path2D();
    path.moveTo(...a);
    path.lineTo(...b);
    path.lineTo(...c);
    path.closePath();
    bits.push({
      x,
      y,
      path,
      vx: speed * Math.cos(dir),
      vy: speed * Math.sin(dir) - 105,
      depth,
      turn: (rnd() - 0.5) * 13,
      roll: 2 + rnd() * 9,
      lag: rnd() * 0.07 + Math.hypot(x - 240, y - 342) * 0.00023,
      shine: rnd(),
    });
  }
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const a = points[y][x],
        b = points[y][x + 1],
        c = points[y + 1][x + 1],
        d = points[y + 1][x];
      if (rnd() > 0.5) {
        chip(a, b, c);
        chip(a, c, d);
      } else {
        chip(a, b, d);
        chip(b, c, d);
      }
    }
  bits.sort((a, b) => a.depth - b.depth);
  const clamp = (x) => Math.min(1, Math.max(0, x));
  return function draw(ctx, cx, cy, height, t) {
    if (t >= 1) return;
    if (t <= 0.001) {
      ctx.drawImage(
        image,
        cx - (height * 240) / 650,
        cy - height / 2,
        (height * 480) / 650,
        height,
      );
      return;
    }
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(height / 650, height / 650);
    const light = ctx.createRadialGradient(0, 10, 0, 0, 10, 520);
    light.addColorStop(0, "#fff3cc");
    light.addColorStop(0.22, "#ffb03fbb");
    light.addColorStop(1, "#eb6b1500");
    ctx.globalAlpha = Math.sin(Math.PI * Math.pow(t, 0.56)) * 0.52;
    ctx.fillStyle = light;
    ctx.fillRect(-520, -510, 1040, 1040);
    for (const f of bits) {
      const age = clamp((t - f.lag) / (1 - f.lag));
      const travel = 1 - (1 - age) ** 1.65;
      const zoom = 1 / (1 - f.depth * travel);
      const x = (f.x - 240 + f.vx * travel) * zoom,
        y = (f.y - 325 + f.vy * travel + age * age * 320) * zoom;
      const face = Math.cos(age * f.roll);
      const alpha = 1 - clamp((age - 0.39 - f.shine * 0.23) / 0.38);
      if (alpha <= 0) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(age * f.turn);
      ctx.scale(zoom * face, zoom * (1 - 0.37 * age));
      ctx.translate(-f.x, -f.y);
      ctx.globalAlpha = alpha;
      ctx.save();
      ctx.clip(f.path);
      ctx.drawImage(
        grid,
        f.x - 60,
        f.y - 60,
        120,
        120,
        f.x - 60,
        f.y - 60,
        120,
        120,
      );
      ctx.restore();
      const flash = Math.pow(Math.abs(Math.sin(f.turn + age * 11)), 12);
      ctx.globalAlpha = alpha * clamp(t * 10) * (0.11 + 0.77 * flash);
      const shade = ctx.createLinearGradient(
        f.x - 12,
        f.y - 14,
        f.x + 14,
        f.y + 12,
      );
      shade.addColorStop(0, "#ffa55e");
      shade.addColorStop(0.32, "#fff4d6");
      shade.addColorStop(0.38, "#472417");
      shade.addColorStop(0.73, "#ffbe72");
      shade.addColorStop(1, "#733109");
      ctx.fillStyle = shade;
      ctx.fill(f.path);
      ctx.globalAlpha = alpha * clamp(t * 18) * (0.48 + 0.52 * flash);
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = "#fff3d1";
      ctx.stroke(f.path);
      ctx.restore();
    }
    ctx.restore();
  };
}
