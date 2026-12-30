"use client";
import { useEffect, useRef } from "react";

// Perspective projection of a suspension bridge. Distances along the span
// are measured in world space, so nearby trusses and lights spread apart.
type Point = [number, number];
const violet = "125,75,255",
  blue = "62,131,255",
  cyan = "43,224,255",
  ice = "186,232,255";
const W = 960,
  H = 770;
function project(t: number, w = 0, h = 0): Point {
  const s = 1 / (1 + t * 1.67),
    d = t * s;
  const taper = Math.max(0.035, Math.min(1, (1.14 - t) * 2.6));
  return [
    27 + 2130 * d + w * s * 0.78 * taper,
    627 -
      993 * d +
      w * s * 0.42 * taper -
      h * s * taper +
      105 * Math.exp(-t * 10),
  ];
}
const towers = [0.245, 0.592];
function cable(t: number) {
  const [a, b] = towers;
  const q =
    t < a
      ? (t - 0.029) / (a - 0.029)
      : t > b
        ? (t - 1.08) / (b - 1.08)
        : (2 * (t - a)) / (b - a) - 1;
  return 33 + 334 * q * q;
}
function draw(c: CanvasRenderingContext2D, r: number, low: boolean) {
  let seed = 388;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const color = (col: string, a: number) => "rgba(" + col + "," + a + ")";
  function line(
    ps: Point[],
    col: string | CanvasGradient,
    a: number,
    size = 1,
  ) {
    c.globalAlpha = a;
    c.lineWidth = size;
    c.strokeStyle = typeof col === "string" ? color(col, 1) : col;
    c.beginPath();
    for (const p of ps) c.lineTo(...p);
    c.stroke();
  }
  function dot([x, y]: Point, col: string, r: number, a: number) {
    c.globalAlpha = a;
    c.fillStyle = color(col, 1);
    c.fillRect(x - r / 2, y - r / 2, r, r);
  }
  function glow([x, y]: Point, col: string, r: number, a: number, scale = 1) {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, color(col, 1));
    g.addColorStop(0.25, color(col, 0.48));
    g.addColorStop(1, color(col, 0));
    c.save();
    c.translate(x, y);
    c.scale(1, scale);
    c.fillStyle = g;
    c.globalAlpha = a;
    c.fillRect(-r, -r, 2 * r, 2 * r);
    c.restore();
  }
  function flare(p: Point, col: string, r: number) {
    glow(p, col, r, 0.48);
    glow(p, col, r * 0.37, 0.91);
    glow(p, ice, r * 0.14, 1);
    glow(p, col, r * 1.85, 0.6, 0.018);
    dot(p, "255,255,255", 3, 1);
  }
  function path(f: (t: number) => Point, from = 0, to = 1.14, n = 110) {
    return Array.from({ length: n + 1 }, (_, i) =>
      f(from + ((to - from) * i) / n),
    );
  }
  c.setTransform(r, 0, 0, r, 0, 0);
  c.clearRect(0, 0, W, H);
  c.globalCompositeOperation = "lighter";
  const grad = c.createLinearGradient(175, 550, 761, 270);
  [
    [0, violet],
    [0.25, "151,102,255"],
    [0.5, blue],
    [0.8, cyan],
    [1, ice],
  ].forEach(([at, col]) => grad.addColorStop(+at, color(String(col), 1)));
  glow([410, 404], violet, 338, 0.23);
  glow([730, 304], blue, 308, 0.22);
  glow([298, 585], violet, 220, 0.17);
  // distant stars and tenuous constellations
  for (let i = 0; i < 2000; i++) {
    const p: Point = [rand() * W, rand() * H],
      size = rand() ** 5 * 1.6 + 0.35;
    const col = rand() > 0.48 ? blue : ice;
    dot(p, col, size, rand() * 0.8);
    if (i % 43 === 0) glow(p, col, rand() * 6 + 2, 0.55);
  }
  for (let i = 0; i < 90; i++) {
    const x = 110 + rand() * 850,
      y = 100 + rand() * 574;
    const ps: Point[] = [
      [x, y],
      [x + rand() * 95 - 40, y - rand() * 100],
      [x + rand() * 140, y + rand() * 32],
      [x, y],
    ];
    line(ps, grad, 0.095, 0.75);
    dot(ps[1], ice, 2.3, 0.65);
  }
  // A point field receding below the deck
  for (let k = 0; k < 100; k++) {
    const z = k / 100;
    const wave = (t: number): Point => [
      t * 980,
      472 +
        265 * z +
        Math.sin(t * 10 + z * 4) * 33 +
        Math.cos(t * 15 - z * 5) * 18 -
        120 * t +
        30 * Math.sin(z * 6),
    ];
    if (k % 6 === 0) line(path(wave), grad, 0.11, 0.56);
    for (let i = 0; i < (low ? 66 : 154); i++) {
      const p = wave(rand());
      dot(p, p[0] > 570 ? blue : violet, rand() * 1.65 + 0.23, rand() * 0.75);
    }
  }
  // Tapered towers, bracing and illuminated edges
  function tower(t: number, w: number) {
    const col = t < 0.4 ? violet : cyan;
    const pt = (dx: number, h: number) => project(t, w + dx, h);
    for (let j = 0; j < 15; j++) {
      const dx = (j - 7) * 1.12;
      line([pt(dx * 2, -420), pt(dx, 370)], col, 0.16 + rand() * 0.36, 0.7);
    }
    for (let side of [-1, 1]) {
      const beam = [pt(side * 17, -416), pt(side * 8, 370)];
      line(beam, col, 0.14, 14);
      line(beam, col, 0.35, 4);
      line(beam, ice, 0.78, 1.3);
    }
    for (let j = -300; j < 360; j += 17) {
      const a = 13 - j / 70;
      line([pt(-a, j), pt(a, j + 17), pt(-a, j + 17)], ice, 0.38, 0.65);
    }
    for (let i = 0; i < 620; i++) {
      const h = rand() * 715 - 344;
      dot(pt((rand() - 0.5) * 28, h), ice, rand() * 1.7, rand() * 0.83);
    }
    flare(pt(0, 368), col, 40);
  }
  for (let t of [...towers].reverse()) {
    for (let h of [314, 339, 46, -60, -198]) {
      const edge = [project(t, -91, h), project(t, 91, h)];
      line(edge, t < 0.4 ? violet : cyan, 0.28, 8);
      line(edge, ice, 0.68, 1);
    }
    for (let i = -90; i <= 90; i += 18)
      line(
        [project(t, i, 314), project(t, i + 9, 338), project(t, i + 18, 314)],
        ice,
        0.5,
        0.7,
      );
    tower(t, -91);
  }
  function suspend(w: number) {
    for (let dx = -3; dx <= 3; dx++) {
      const chain = path(
        (t) => project(t, w + dx * 1.25, cable(t) + dx * 2),
        0.036,
        1.08,
        340,
      );
      line(chain, grad, 0.23, 1);
      if (!dx) {
        line(chain, grad, 0.25, 8);
        line(chain, ice, 0.86, 1.6);
      }
    }
    for (let i = 0; i < 86; i++) {
      const t = 0.042 + i * 0.012;
      const p = project(t, w, cable(t)),
        foot = project(t, w, 10);
      line([p, foot], grad, 0.6, 1);
      line([p, foot], grad, 0.11, 4);
      dot(p, ice, 2.3, 0.9);
      for (let j = 0; j < 15; j++)
        dot(project(t, w, rand() * cable(t)), ice, rand() * 1.4, 0.7);
    }
  }
  suspend(-91);
  // Deck and lattice
  const deck = [
    ...path((t) => project(t, -93)),
    ...path((t) => project(t, 93)).reverse(),
  ];
  c.globalCompositeOperation = "source-over";
  c.beginPath();
  deck.forEach((p) => c.lineTo(...p));
  c.fillStyle = "#121434";
  c.globalAlpha = 0.88;
  c.fill();
  c.globalCompositeOperation = "lighter";
  for (let j = 0; j < 105; j++) {
    const t = j / 93;
    line([project(t, -91), project(t, 91)], grad, 0.33, 0.88);
    for (let w of [-90, 90])
      line(
        [
          project(t, w, -23),
          project(t + 0.0054, w, 0),
          project(t + 0.0108, w, -23),
        ],
        grad,
        0.8,
        1.15,
      );
  }
  for (let w of [-92, 92]) {
    for (let h of [-23, -6, 0, 12]) {
      const rail = path((t) => project(t, w, h));
      line(rail, grad, 0.17, 13);
      line(rail, grad, 0.85, 2.6);
      line(rail, ice, 0.85, 1);
    }
  }
  for (let j = 0; j < 68; j++) {
    const w = rand() * 175 - 87;
    const strip = path((t) => project(t, w, rand() * 2));
    line(strip, grad, rand() * 0.46, 0.91);
    const t = rand() ** 2 * 0.8;
    line(
      path((t) => project(t, w, 2), t, t + rand() * 0.23, 40),
      ice,
      rand() * 0.85,
      rand() * 2,
    );
  }
  for (let i = 0; i < 6500; i++) {
    const t = rand() ** 1.5 * 1.16;
    dot(
      project(t, rand() * 184 - 92, rand() * 9),
      ice,
      rand() * 1.54,
      rand() * 0.8,
    );
  }
  suspend(91);
  for (let t of [...towers].reverse()) tower(t, 91);
  for (let j = 0; j < 46; j++) {
    const t = 0.06 + j * 0.022;
    for (let w of [-93, 93]) {
      const p = project(t, w, 12);
      glow(p, t < 0.4 ? violet : cyan, 10, 0.72);
      dot(p, ice, 2, 0.92);
    }
  }
  for (let j = 0; j < 1650; j++) {
    const t = rand() ** 2 * 1.2;
    const p = project(t, (rand() - 0.5) * 360, rand() ** 3 * 130);
    dot(p, t < 0.35 ? "191,144,255" : cyan, rand() * 2 + 0.4, rand() * 0.86);
  }
  flare(project(1.14), cyan, 98);
  c.globalCompositeOperation = "source-over";
  c.globalAlpha = 1;
}
export default function Bridge() {
  const ref = useRef<HTMLCanvasElement>(null),
    lights = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      overlay = lights.current!,
      ctx = canvas.getContext("2d"),
      fx = overlay.getContext("2d");
    if (!ctx || !fx) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const small = innerWidth < 720,
      r = Math.min(devicePixelRatio, small ? 1.1 : 1.6);
    for (const item of [canvas, overlay]) {
      item.width = W * r;
      item.height = H * r;
    }
    draw(ctx, r, small);
    fx.scale(r, r);
    let active = false,
      frame = 0,
      last = 0;
    function tick(time: number) {
      if (!fx) return;
      if (time - last > 1000 / (small ? 24 : 40)) {
        last = time;
        fx.clearRect(0, 0, W, H);
        for (let n = 0; n < 32; n++) {
          const t = ((time * 0.000065 + n * 0.173) % 1) ** 2;
          const w = Math.sin(n * 15) * 79;
          const p = project(t, w, 7),
            q = project(Math.max(0, t - 0.026), w, 7);
          const g = fx.createLinearGradient(...q, ...p);
          g.addColorStop(0, "transparent");
          g.addColorStop(1, "white");
          fx.beginPath();
          fx.moveTo(...q);
          fx.lineTo(...p);
          fx.strokeStyle = g;
          fx.lineWidth = 1.75;
          fx.stroke();
          fx.fillStyle = "white";
          fx.fillRect(...p, 2.4, 2.4);
        }
        for (let n = 0; n < 90; n++) {
          const t = (time * 0.000085 + n * 0.31) % 1;
          const p = project(
            (n * 0.071) % 1.08,
            Math.sin(n * 10) * 242,
            t * 290,
          );
          fx.fillStyle =
            "rgba(171,206,255," + Math.sin(t * Math.PI) * 0.78 + ")";
          fx.fillRect(...p, 1.7, 1.7);
        }
      }
      frame = requestAnimationFrame(tick);
    }
    function start() {
      cancelAnimationFrame(frame);
      if (active && !media.matches && !document.hidden)
        frame = requestAnimationFrame(tick);
    }
    const io = new IntersectionObserver(([e]) => {
      active = e.isIntersecting;
      start();
    });
    io.observe(canvas);
    media.addEventListener("change", start);
    document.addEventListener("visibilitychange", start);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      media.removeEventListener("change", start);
      document.removeEventListener("visibilitychange", start);
    };
  }, []);
  return (
    <>
      <canvas aria-hidden ref={ref} />
      <canvas aria-hidden ref={lights} />
    </>
  );
}
