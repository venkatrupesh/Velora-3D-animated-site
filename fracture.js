// The animation is sampled by progress so reversing the wheel retraces the break.
// Atlas cells keep their original glass texture and a separately lit bevel.
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, t) => {
  let u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const TAU = Math.PI * 2;
function sheet(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d", {});
}

// Intersect a convex shard with one half-plane of the bisector between seeds.
function trim(poly, a, b, c) {
  const out = [];
  let p = poly[poly.length - 1],
    d = a * p[0] + b * p[1] - c;
  for (const q of poly) {
    const e = a * q[0] + b * q[1] - c;
    if (d > 0 !== e > 0) {
      const k = d / (d - e);
      out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]);
    }
    if (e <= 0) out.push(q);
    p = q;
    d = e;
  }
  return out;
}
function outline(poly) {
  const path = new Path2D();
  for (const pt of poly) path.lineTo(...pt);
  path.closePath();
  return path;
}
function prepare(image) {
  let seed = 1907;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const sx = 222,
    sy = 375;
  const atlas = sheet(2048, 2048),
    cracks = sheet(720, 975),
    gloss = sheet(2048, 2048);
  const cells = [],
    seeds = [],
    spray = [];
  // The glass is more finely divided near the impact point. Larger pieces
  // separate with lower angular velocities around the heavy base.
  for (let i = 0; i < 213; i++) seeds.push([rand() * 480, 170 + rand() * 480]);
  for (let i = 0; i < 115; i++) {
    const angle = rand() * TAU,
      radius = 145 * rand() ** 1.55;
    seeds.push([sx + Math.cos(angle) * radius, sy + Math.sin(angle) * radius]);
  }
  // Long, branching stress paths travel outwards from the initial impact.
  cracks.scale(1.5, 1.5);
  function vein(x, y, angle, steps, weight) {
    cracks.beginPath();
    cracks.moveTo(x, y);
    for (let i = 0; i < steps; i++) {
      const a = angle + (rand() - 0.5) * 0.74,
        len = 3 + rand() * 11;
      x += Math.cos(a) * len;
      y += Math.sin(a) * len;
      if (y < 171 || y > 642 || x < 20 || x > 472) break;
      cracks.lineTo(x, y);
    }
    cracks.lineWidth = weight * 2.4;
    cracks.strokeStyle = "#200d06bc";
    cracks.stroke();
    cracks.lineWidth = weight;
    cracks.strokeStyle = "#ffebbd";
    cracks.stroke();
    return [x, y];
  }
  for (let i = 0; i < 16; i++) {
    const angle = ((i + rand() * 0.72) * TAU) / 16;
    let x = sx,
      y = sy;
    for (let j = 0; j < 5; j++) {
      [x, y] = vein(x, y, angle, 6, 0.95 - j * 0.135);
      vein(
        x,
        y,
        angle + (rand() > 0.5 ? 1 : -1) * (0.42 + rand() * 0.5),
        3 + rand() * 6,
        0.49,
      );
    }
  }
  cracks.globalCompositeOperation = "destination-in";
  cracks.drawImage(image, 0, 0, 480, 650);
  for (const [x, y] of seeds) {
    let poly = [
      [0, 168],
      [480, 168],
      [480, 650],
      [0, 650],
    ];
    for (const [u, v] of seeds) {
      const a = u - x,
        b = v - y;
      if (a * a + b * b > 180 * 180 || (!a && !b)) continue;
      poly = trim(poly, a, b, (a * (u + x) + b * (v + y)) * 0.5);
      if (!poly.length) break;
    }
    if (poly.length) cells.push({ poly, x, y });
  }
  // The metal closure lifts as a single piece.
  cells.push({
    poly: [
      [0, 0],
      [480, 0],
      [480, 168],
      [0, 168],
    ],
    x: 240,
    y: 84,
    cap: true,
  });
  for (const f of cells) {
    const xx = f.poly.map((p) => p[0]),
      yy = f.poly.map((p) => p[1]);
    f.l = Math.floor(Math.min(...xx)) - 2;
    f.t = Math.floor(Math.min(...yy)) - 2;
    f.w = Math.ceil(Math.max(...xx)) - f.l + 2;
    f.h = Math.ceil(Math.max(...yy)) - f.t + 2;
  }
  cells.sort((a, b) => b.h - a.h);
  let left = 0,
    top = 0,
    row = 0;
  const res = 1.5;
  for (const f of cells) {
    const { x, y, cap, poly, l, t, w, h } = f;
    const sw = Math.ceil(w * res),
      sh = Math.ceil(h * res);
    if (left + sw > 2048) {
      left = 0;
      top += row + 3;
      row = 0;
    }
    if (top + sh > 2048) throw Error("Shard atlas capacity exceeded");
    f.u = left;
    f.v = top;
    f.sw = sw;
    f.sh = sh;
    const path = outline(poly);
    for (const g of [atlas, gloss]) {
      g.save();
      g.translate(left - l * res, top - t * res);
      g.scale(res, res);
      g.clip(path);
      if (g === atlas) {
        g.drawImage(image, 0, 0, 480, 650);
        if (!cap) {
          g.globalCompositeOperation = "source-atop";
          g.lineWidth = 3;
          g.strokeStyle = "#32160588";
          g.stroke(path);
          g.lineWidth = 1.35;
          g.strokeStyle = "#ffedc9b0";
          g.stroke(path);
        }
      } else {
        const flash = g.createLinearGradient(l, t, l + w, t + h * 0.55);
        flash.addColorStop(0, "#fff4d586");
        flash.addColorStop(0.41, "#ffc66a22");
        flash.addColorStop(0.5, "#ffffecfe");
        flash.addColorStop(0.58, "#ffcc783b");
        flash.addColorStop(1, "#ffc47abb");
        g.fillStyle = flash;
        g.fill(path);
        g.lineWidth = 3.1;
        g.strokeStyle = "#fff6da";
        g.stroke(path);
        g.globalCompositeOperation = "destination-in";
        g.drawImage(image, 0, 0, 480, 650);
      }
      g.restore();
    }
    left += sw + 3;
    row = Math.max(row, sh);
    const dist = Math.hypot(x - sx, y - sy),
      angle = Math.atan2(y - sy, x - sx) + (rand() - 0.5) * 0.68;
    const speed = (265 + rand() * 445) * (dist < 86 ? 1.2 : 1);
    f.vx = cap ? -186 : Math.cos(angle) * speed;
    f.vy = cap ? -365 : Math.sin(angle) * speed - 127;
    f.g = cap ? 195 : 250 + rand() * 220;
    f.z = cap ? -0.11 : rand() * 1.14 - 0.49;
    f.roll = cap ? -0.76 : (rand() - 0.5) * (w < 28 ? 10 : 5.8);
    f.yaw = cap ? 0.48 : (rand() - 0.5) * 10;
    f.pitch = cap ? -0.86 : (rand() - 0.5) * 7;
    f.start = cap ? 0.245 : 0.166 + (0.118 * dist) / 370 + rand() * 0.03;
    f.end = cap ? 0.67 : 0.68 + rand() * 0.31;
    f.phi = rand() * TAU;
  }
  cells.sort((a, b) => a.z - b.z);
  const bead = sheet(40, 40),
    spark = sheet(80, 80),
    bloom = sheet(600, 600);
  const shine = bead.createRadialGradient(14, 10, 1, 20, 20, 18);
  [
    [0, "#fffde6"],
    [0.23, "#ffba55"],
    [0.52, "#7030038f"],
    [0.82, "#e8912fbb"],
    [0.95, "#fff8cc"],
    [1, "#fff0"],
  ].forEach(([k, c]) => shine.addColorStop(k, c));
  bead.fillStyle = shine;
  bead.fillRect(0, 0, 40, 40);
  for (const g of [spark, bloom]) {
    const s = g.canvas.width / 2,
      rad = g.createRadialGradient(s, s, 0, s, s, s);
    rad.addColorStop(0, "#fff9e4");
    rad.addColorStop(0.1, "#ffdb89cf");
    rad.addColorStop(0.43, "#fb8a274d");
    rad.addColorStop(1, "#ff912000");
    g.fillStyle = rad;
    g.fillRect(0, 0, s * 2, s * 2);
  }
  for (let i = 0; i < 335; i++) {
    const a = TAU * rand(),
      v = 170 + rand() * 460;
    spray.push({
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 96,
      x: (rand() - 0.5) * 110,
      y: (rand() - 0.5) * 98,
      r: 1.25 + rand() ** 4 * 8,
      start: 0.22 + rand() * 0.14,
      end: 0.64 + rand() * 0.34,
      g: rand() * 335 + 180,
    });
  }
  return {
    cells,
    atlas: atlas.canvas,
    gloss: gloss.canvas,
    cracks: cracks.canvas,
    bead: bead.canvas,
    bloom: bloom.canvas,
    spark: spark.canvas,
    spray,
  };
}

export function makeGlass(image) {
  const { cells, atlas, gloss, cracks, bead, bloom, spark, spray } =
    prepare(image);
  return function render(ctx, cx, cy, height, t) {
    if (t >= 1 || height < 1) return;
    ctx.save();
    ctx.translate(cx, cy);
    const scale =
      (height / 650) *
      (1 + 0.042 * smooth(0, 0.23, t) - 0.042 * smooth(0.23, 0.58, t));
    ctx.scale(scale, scale);
    const m = ctx.getTransform();
    const x0 = m.e,
      y0 = m.f,
      k = m.a;
    if (t < 0.233) {
      ctx.globalAlpha = 1 - smooth(0.162, 0.233, t);
      ctx.drawImage(image, -240, -325, 480, 650);
    }
    if (t > 0.004 && t < 0.32) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(-18, 50, 382 * smooth(0.004, 0.185, t), 0, TAU);
      ctx.clip();
      ctx.globalAlpha = smooth(0.004, 0.046, t) * (1 - smooth(0.158, 0.225, t));
      ctx.drawImage(cracks, -240, -325, 480, 650);
      ctx.restore();
    }
    if (t > 0.148) {
      for (const f of cells) {
        if (t >= f.end) continue;
        const age = clamp((t - f.start) / (1 - f.start));
        // Short impulse followed by drag, then a slower ballistic fall.
        const path = (1 - Math.exp(-age * 2.14)) * 1.13;
        const z = 1 / (1 - f.z * path);
        const x = (f.x - 240 + f.vx * path) * z,
          y = (f.y - 325 + f.vy * path + age * age * f.g) * z;
        const px = x0 + x * k,
          py = y0 + y * k;
        if (
          px < -145 ||
          px > ctx.canvas.width + 145 ||
          py < -240 ||
          py > ctx.canvas.height + 240
        )
          continue;
        const spin = age * (1.55 - 0.55 * age),
          roll = spin * f.roll;
        const c = Math.cos(roll),
          s = Math.sin(roll),
          u = Math.cos(f.yaw * spin),
          v = Math.cos(f.pitch * spin);
        const cross = Math.sin(f.pitch * spin) * Math.sin(f.yaw * spin);
        const depth = k * z;
        const a = c * u * depth,
          b = s * u * depth,
          d = (c * v + s * cross) * depth,
          cc = (c * cross - s * v) * depth;
        const opacity =
          smooth(0.148, 0.191, t) *
          (1 - smooth(f.end - (f.cap ? 0.15 : 0.29), f.end, t));
        const flash = Math.max(0, Math.sin(f.phi + spin * 12)) ** 8;
        const edge = smooth(0, 0.06, age);

        ctx.setTransform(a, b, cc, d, px, py);
        ctx.globalAlpha = opacity * (1 - edge * (f.cap ? 0 : 0.33));
        ctx.drawImage(
          atlas,
          f.u,
          f.v,
          f.sw,
          f.sh,
          f.l - f.x,
          f.t - f.y,
          f.w,
          f.h,
        );
        if (edge > 0 && !f.cap) {
          ctx.globalAlpha = opacity * edge * (0.25 + 0.7 * flash);
          ctx.drawImage(
            gloss,
            f.u,
            f.v,
            f.sw,
            f.sh,
            f.l - f.x,
            f.t - f.y,
            f.w,
            f.h,
          );
          if (flash > 0.67) {
            ctx.setTransform(k, 0, 0, k, px, py);
            ctx.globalAlpha = opacity * edge * flash * 0.88;
            ctx.drawImage(spark, -19 * z, -19 * z, 38 * z, 38 * z);
          }
        }
      }
      ctx.setTransform(m);
    }
    const pulse = Math.exp(-(((t - 0.249) / 0.059) ** 2));
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.45 * pulse + 0.22 * Math.sin(Math.PI * t);
    ctx.drawImage(bloom, -371, -303, 706, 706);
    ctx.globalAlpha = 0.47 * pulse;
    ctx.drawImage(bloom, -420, 20, 804, 60);
    ctx.globalCompositeOperation = "source-over";
    for (const p of spray) {
      if (t < p.start || t > p.end) continue;
      const age = (t - p.start) / (1 - p.start),
        f = 1 - Math.exp(-age * 2.85);
      const x = -18 + p.x + p.vx * f,
        y = 50 + p.y + p.vy * f + p.g * age * age;
      ctx.globalAlpha =
        0.94 * smooth(0, 0.044, age) * (1 - smooth(p.end - 0.24, p.end, t));
      ctx.drawImage(bead, x, y, p.r, p.r * (1 + age * 0.28));
    }
    ctx.restore();
  };
}
