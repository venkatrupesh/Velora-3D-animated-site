// The surface and the reveal share the same sampled contour. Time drives
// small capillary waves while scroll controls the volume and the breaking crest.
const clamp = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const { sin, cos, PI } = Math;
const bell = (x) => Math.exp(-x * x);
const gold = ["#825016", "#ffdf84", "#fffce4", "#de8d29", "#fff9ca", "#a4742b"];
const ruby = ["#360311", "#a91336", "#ff9482", "#99162a", "#f45245", "#500619"];
const lime = ["#14200a", "#819016", "#fff29b", "#606604", "#d4b729", "#314516"];

const amber = ["#692007", "#d65b0a", "#ffd584", "#a33a06", "#ffac31", "#4b1905"];

export function perfumeFlow(root, controls, oudCanvas = null) {
  const stage = oudCanvas ? oudCanvas.parentElement : root.firstElementChild;
  const [rose, green, waveCanvas] = stage.children;
  const canvas = oudCanvas || waveCanvas;
  const ctx = canvas.getContext("2d");
  let width,
    height,
    travel,
    frame,
    last = 0,
    time = 0,
    target = 0,
    progress = 0,
    seen = false,
    previous = -1;
  const phone = matchMedia("(pointer:coarse)").matches;
  function measure() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    travel = Math.max(1, root.offsetHeight - 2 * height);
    const scale = Math.min(
      devicePixelRatio,
      phone ? 1.25 : 1.5,
      1800 / Math.max(width, height),
    );
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx?.setTransform(scale, 0, 0, scale, 0, 0);
    previous = -1;
    read();
  }
  function read() {
    const top = root.getBoundingClientRect().top;
    if (oudCanvas) {
      target = clamp((-top / height - .32) / .68);
      const visible = target > 0 && -top < height * 2.2;
      if (visible !== seen) start();
      return;
    }
    const arrival = smooth(1 - Math.max(0, top) / height);
    target = clamp((-top / travel - 0.18) / 0.64);
    if (!seen) progress = target;
    if (arrival < 1 || previous !== 1)
      stage.style.setProperty("--arrival", arrival);
    previous = arrival;
    if (!ctx) green.style.clipPath = "inset(" + (100 - target * 100) + "% 0 0)";
  }
  function pigment(colors, drift) {
    const g = ctx.createLinearGradient(0, 0, width, 0);
    colors.forEach((color, i) =>
      g.addColorStop(
        i / (colors.length - 1) +
          (i && i < colors.length - 1 ? 0.062 * sin(drift + i) : 0),
        color,
      ),
    );
    return g;
  }
  // Build two flowing edges of a translucent sheet with varying thickness.
  function sheet(a, b, fill, opacity) {
    ctx.beginPath();
    for (let i = 0; i < a.length; i++)
      ctx.lineTo((i * width) / (a.length - 1), a[i]);
    for (let i = b.length - 1; i >= 0; i--)
      ctx.lineTo((i * width) / (b.length - 1), b[i]);
    ctx.closePath();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function bead(x, y, r, alpha) {
    if (y < -r || y > height + r) return;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * PI);
    if (r > 2) {
      const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, 0, x, y, r);
      g.addColorStop(0, "#fff9d4");
      g.addColorStop(0.29, "#fff4cd45");
      g.addColorStop(0.6, "#38140833");
      g.addColorStop(0.91, "#ffc36f99");
      g.addColorStop(1, "#fffade");
      ctx.fillStyle = g;
    } else ctx.fillStyle = "#fff1bd";
    ctx.fill();
  }
  const samples = Array.from(
    { length: phone ? 111 : 171 },
    (_, i, a) => i / (phone ? 110 : 170),
  );
  function draw() {
    const p = oudCanvas
      ? .08 + .42 * smooth(progress) + .065 * sin(time * .93)
      : smooth(progress);
    const size = Math.min(height, width);
    const body = !oudCanvas && width > height ? 0.287 : 0.5;
    const mobile = oudCanvas ? matchMedia("(max-width:760px) and (min-height:611px),(max-aspect-ratio:9/10)").matches : width <= height;
    const rim = ctx && pigment(gold, time * 0.9);
    if (ctx) {
      ctx.clearRect(0, 0, width, height);
      // Iridescent reflected light travels along the pool, even between scrolls.
      const pool = mobile ? height * 0.49 : height * 0.854;
      const tint = pigment(oudCanvas ? amber : p > 0.5 ? lime : ruby, time * 0.64);
      ctx.globalCompositeOperation = "screen";
      for (let j = 0; j < 5; j++) {
        const a = samples.map(
          (u) =>
            pool +
            size *
              (0.024 * j +
                0.038 * sin(6 * u + time * 0.6 + j * 0.31) +
                0.018 * sin(12 * u - time * 0.82 + j * 0.8) +
                0.09 * (body - u)),
        );
        const b = a.map(
          (v, i) => v + size * (0.014 + 0.024 * cos(samples[i] * 9 + time + j)),
        );
        sheet(a, b, tint, 0.09);
        sheet(
          a,
          a.map((v, i) => v + 1.3 * sin(14 * samples[i] + time + j)),
          rim,
          0.3,
        );
      }
      for (let i = 0; i < (phone ? 30 : 65); i++) {
        const life = (i * 0.618 + time * (0.05 + 0.008 * (i % 7))) % 1;
        const side = i % 2 ? 1 : -1;
        const x =
          body * width +
          side *
            size *
            (0.16 +
              0.42 * ((i * 0.71) % 1) +
              0.05 * sin(i + time * 0.7) +
              life * 0.055);
        const y = height * (mobile ? 0.47 : 0.86) - size * life * 0.79;
        bead(x, y, 0.5 + 2.1 * ((i * 7.38) % 1), sin(life * PI) * 0.72);
      }
      ctx.globalCompositeOperation = "source-over";
    }
    if (p > 0 && p < 1 && ctx) {
      const pulse = sin(p * PI);
      const base = 1.16 - 1.36 * p;
      const peak = body - 0.16 + 0.43 * p;
      function surface(u) {
        const crest = bell((u - peak) / 0.155);
        return (
          height *
          (base +
            pulse *
              (0.27 * (u - 0.52) -
                0.235 * crest +
                0.077 * sin(u * 8.4 - p * 7 + time * 0.68) +
                0.034 * sin(17 * u + time * 0.94 + p * 9) +
                0.012 * cos(36 * u - time * 1.4) -
                0.095 * bell((u - peak + 0.095) / 0.032)))
        );
      }
      // The amber sheet flows behind the bottle without covering the size controls.
      const crestY = (u) => oudCanvas
        ? surface(u) * (mobile ? .46 : .72) + height * (mobile ? .087 : .17)
        : surface(u);
      const a = samples.map(crestY);
      if (!oudCanvas) green.style.clipPath =
        "polygon(0 100%," +
        a
          .map(
            (y, i) =>
              (100 * samples[i]).toFixed(2) + "% " + y.toFixed(2) + "px",
          )
          .join(",") +
        ",100% 100%)";
      const band = a.map(
        (y, i) =>
          size *
          pulse *
          (0.09 +
            0.032 * cos(samples[i] * 12 + time) +
            0.028 * sin(samples[i] * 22 - time * 1.3) +
            0.085 * bell((samples[i] - peak) / 0.15)),
      );
      const line = (d, wrinkle = 0) =>
        a.map(
          (v, i) =>
            v + band[i] * (d + wrinkle * sin(samples[i] * 17 + time + d * 11)),
        );
      const red = pigment(oudCanvas ? amber : ruby, time + p * 10),
        greenGold = pigment(oudCanvas ? gold : lime, time - 8 * p);
      sheet(line(-0.44), a, red, 0.34);
      sheet(line(-0.22, 0.085), line(0.04), red, 0.74);
      sheet(a, line(0.95, 0.14), greenGold, 0.45);
      sheet(line(0.02), line(0.28, 0.12), greenGold, 0.9);
      sheet(line(0.13, 0.12), line(0.21, 0.08), rim, 0.84);
      sheet(line(-0.035), line(0.04), rim, 0.98);
      for (let k = 1; k < 15; k++) {
        const d = k * 0.07 - 0.36;
        sheet(
          line(d, 0.08),
          line(d + 0.015, 0.088),
          k % 3 ? rim : "#230606",
          0.23 + 0.22 * cos(k + time),
        );
      }
      // A spray travels outwards then falls under gravity as the crest breaks.
      for (let i = 0; i < (phone ? 44 : 86); i++) {
        const phase = (p * 2.8 + i * 0.618 + time * 0.17) % 1;
        const u =
          peak +
          (i % 2 ? 1 : -1) * (0.04 + phase * (0.07 + 0.28 * ((i * 0.397) % 1)));
        const lift =
          phase * (1 - phase) * size * (0.3 + 0.88 * ((i * 0.537) % 1));
        bead(
          u * width,
          crestY(u) - lift * pulse * (oudCanvas ? .65 : 1),
          1 + size * 0.009 * ((i * 0.71) % 1) ** 3,
          sin(phase * PI) * pulse,
        );
      }
    } else if (ctx && !oudCanvas) green.style.clipPath = p === 0 ? "inset(100%)" : "none";
    if (oudCanvas) return;
    const active = Number(p > 0.53);
    if (stage.dataset.active !== String(active)) {
      stage.dataset.active = String(active);
      [rose, green].forEach((el, i) => {
        el.inert = i !== active;
        controls.children[i].setAttribute("aria-pressed", String(i === active));
      });
    }
    rose.style.setProperty("--veil", smooth((p - 0.12) / 0.36));
    green.style.setProperty("--veil", 1 - smooth((p - 0.55) / 0.32));
    stage.style.setProperty("--level", p);
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    const moving = Math.abs(target - progress) > 0.0001;
    if (!moving && now - last < (phone ? 40 : 31)) return;
    const dt = Math.min(0.06, (now - last) / 1000);
    time += dt;
    last = now;
    progress = moving
      ? progress + (target - progress) * (1 - Math.exp(-dt * 14))
      : target;
    draw();
  }
  function start() {
    cancelAnimationFrame(frame);
    seen = oudCanvas
      ? target > 0 && -root.getBoundingClientRect().top < height * 2.2
      : root.getBoundingClientRect().top < innerHeight &&
      root.getBoundingClientRect().bottom > 0;
    if (seen && !document.hidden) {
      last = performance.now();
      tick(last + 1);
    }
  }
  const observer = new IntersectionObserver(start);
  measure();
  draw();
  observer.observe(root);
  window.addEventListener("resize", measure);
  window.addEventListener("scroll", read, { passive: true });
  document.addEventListener("visibilitychange", start);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener("resize", measure);
    window.removeEventListener("scroll", read);
    document.removeEventListener("visibilitychange", start);
  };
}
