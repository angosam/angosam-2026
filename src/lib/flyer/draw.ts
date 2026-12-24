/* Canvas drawing helpers shared by every flyer. All coordinates are in a
 * 1080 x 1080 design space; the caller scales the context for output size. */

import { F } from "@/lib/fonts";

export const S = 1080;
export type Ctx = CanvasRenderingContext2D;

// ---------------------------------------------------------------- assets

const imageCache = new Map<string, Promise<HTMLImageElement>>();

export function loadImage(src: string): Promise<HTMLImageElement> {
  const hit = imageCache.get(src);
  if (hit) return hit;
  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
  imageCache.set(src, p);
  p.catch(() => imageCache.delete(src));
  return p;
}

let fontsReady: Promise<void> | null = null;

export function ensureFonts(): Promise<void> {
  if (fontsReady) return fontsReady;
  const specs = [
    `700 40px ${F.cinzel}`,
    `800 40px ${F.cinzel}`,
    `400 40px ${F.vibes}`,
    `900 40px ${F.playfair}`,
    `700 40px ${F.playfair}`,
    `italic 400 40px ${F.playfair}`,
    `italic 700 40px ${F.playfair}`,
    `500 40px ${F.mont}`,
    `600 40px ${F.mont}`,
    `700 40px ${F.mont}`,
    `800 40px ${F.mont}`,
    `italic 500 40px ${F.mont}`,
    `900 40px ${F.mont}`,
    `400 40px ${F.display}`,
    `italic 600 40px ${F.mont}`,
    `400 40px ${F.brush}`,
  ];
  fontsReady = Promise.all(specs.map((s) => document.fonts.load(s, "AaZz09")))
    .then(() => document.fonts.ready)
    .then(() => undefined)
    .catch(() => undefined);
  return fontsReady;
}

export const font = (
  weight: number | string,
  size: number,
  family: string,
  italic = false,
) => `${italic ? "italic " : ""}${weight} ${size}px ${family}`;

// ---------------------------------------------------------------- basics

/** Draw an image so it covers the rect, like CSS object-fit: cover. */
export function drawCover(
  ctx: Ctx,
  img: CanvasImageSource & { width: number; height: number },
  x: number,
  y: number,
  w: number,
  h: number,
  fx = 0.5,
  fy = 0.5,
  zoom = 1,
) {
  const s = Math.max(w / img.width, h / img.height) * zoom;
  const sw = w / s;
  const sh = h / s;
  const sx = (img.width - sw) * fx;
  const sy = (img.height - sh) * fy;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/** Seeded PRNG so every render of a flyer is identical. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function withState(ctx: Ctx, fn: () => void) {
  ctx.save();
  try {
    fn();
  } finally {
    ctx.restore();
  }
}

export function goldGradient(
  ctx: Ctx,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#9a7428");
  g.addColorStop(0.22, "#f3dc8e");
  g.addColorStop(0.45, "#c9a04a");
  g.addColorStop(0.62, "#fff0bd");
  g.addColorStop(0.82, "#b88a33");
  g.addColorStop(1, "#e7c873");
  return g;
}

/** A brighter, more luminous gold for script headline words. */
export function brightGold(ctx: Ctx, x0: number, y0: number, x1: number, y1: number) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#ffd35c");
  g.addColorStop(0.25, "#fff4c2");
  g.addColorStop(0.5, "#ffcf4d");
  g.addColorStop(0.72, "#fff0b0");
  g.addColorStop(1, "#ffc93d");
  return g;
}

/** Text with manual letter-spacing (canvas letterSpacing is not everywhere). */
export function spacedText(
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  spacing: number,
  align: "left" | "center" | "right" = "left",
  mode: "fill" | "stroke" = "fill",
) {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let cx = align === "left" ? x : align === "center" ? x - total / 2 : x - total;
  const prev = ctx.textAlign;
  ctx.textAlign = "left";
  chars.forEach((c, i) => {
    if (mode === "fill") ctx.fillText(c, cx, y);
    else ctx.strokeText(c, cx, y);
    cx += widths[i] + spacing;
  });
  ctx.textAlign = prev;
  return total;
}

export function spacedWidth(ctx: Ctx, text: string, spacing: number) {
  const chars = [...text];
  return (
    chars.reduce((a, c) => a + ctx.measureText(c).width, 0) +
    spacing * (chars.length - 1)
  );
}

/** Shrink font size until text fits maxW. Sets ctx.font and returns the size. */
export function fitText(
  ctx: Ctx,
  text: string,
  maxW: number,
  size: number,
  make: (s: number) => string,
  min = 10,
  spacing = 0,
) {
  let s = size;
  for (; s > min; s -= 1) {
    ctx.font = make(s);
    const w = spacing ? spacedWidth(ctx, text, spacing * (s / size)) : ctx.measureText(text).width;
    if (w <= maxW) break;
  }
  ctx.font = make(s);
  return s;
}

// ---------------------------------------------------------------- effects

export function bokeh(
  ctx: Ctx,
  opts: {
    seed: number;
    count: number;
    area: [number, number, number, number];
    rMin: number;
    rMax: number;
    colors: string[];
    alpha: number;
  },
) {
  const r = rng(opts.seed);
  const [ax, ay, aw, ah] = opts.area;
  withState(ctx, () => {
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < opts.count; i++) {
      const x = ax + r() * aw;
      const y = ay + r() * ah;
      const rad = opts.rMin + Math.pow(r(), 1.8) * (opts.rMax - opts.rMin);
      const col = opts.colors[Math.floor(r() * opts.colors.length)];
      const a = opts.alpha * (0.35 + r() * 0.65);
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, rgba(col, a * 0.55));
      g.addColorStop(0.78, rgba(col, a * 0.75));
      g.addColorStop(0.92, rgba(col, a));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/** Little four-point sparkles. */
export function sparkles(
  ctx: Ctx,
  seed: number,
  count: number,
  area: [number, number, number, number],
  color: string,
  maxSize = 14,
) {
  const r = rng(seed);
  withState(ctx, () => {
    ctx.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const x = area[0] + r() * area[2];
      const y = area[1] + r() * area[3];
      const s = 3 + r() * maxSize;
      ctx.globalAlpha = 0.4 + r() * 0.6;
      star4(ctx, x, y, s);
    }
  });
}

export function star4(ctx: Ctx, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x, y, x + s, y);
  ctx.quadraticCurveTo(x, y, x, y + s);
  ctx.quadraticCurveTo(x, y, x - s, y);
  ctx.quadraticCurveTo(x, y, x, y - s);
  ctx.fill();
}

let noiseCanvas: HTMLCanvasElement | null = null;

/** Film grain overlay for a printed, photographic feel. */
export function grain(ctx: Ctx, alpha = 0.06) {
  if (!noiseCanvas) {
    noiseCanvas = document.createElement("canvas");
    noiseCanvas.width = noiseCanvas.height = 256;
    const nctx = noiseCanvas.getContext("2d")!;
    const data = nctx.createImageData(256, 256);
    const r = rng(7);
    for (let i = 0; i < data.data.length; i += 4) {
      const v = Math.floor(r() * 255);
      data.data[i] = data.data[i + 1] = data.data[i + 2] = v;
      data.data[i + 3] = 255;
    }
    nctx.putImageData(data, 0, 0);
  }
  withState(ctx, () => {
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = "overlay";
    ctx.fillStyle = ctx.createPattern(noiseCanvas!, "repeat")!;
    ctx.fillRect(0, 0, S, S);
  });
}

export function vignette(ctx: Ctx, strength = 0.6, color = "0,0,0") {
  const g = ctx.createRadialGradient(S / 2, S / 2, S * 0.3, S / 2, S / 2, S * 0.78);
  g.addColorStop(0, `rgba(${color},0)`);
  g.addColorStop(1, `rgba(${color},${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
}

// ---------------------------------------------------------------- patterns

export function ginghamPattern(
  ctx: Ctx,
  cell: number,
  color: string,
  bg: string,
  alpha = 0.5,
) {
  const c = document.createElement("canvas");
  const px = Math.max(2, Math.round(cell * 2 * 2));
  c.width = c.height = px;
  const p = c.getContext("2d")!;
  const h = px / 2;
  p.fillStyle = bg;
  p.fillRect(0, 0, px, px);
  p.globalAlpha = alpha;
  p.fillStyle = color;
  p.fillRect(0, 0, px, h);
  p.fillRect(0, 0, h, px);
  // thin woven lines inside the light squares
  p.globalAlpha = 0.12;
  for (let i = 0; i < px; i += 3) p.fillRect(i, h, 1, h);
  const pat = ctx.createPattern(c, "repeat")!;
  // pattern canvas is at 2x so it stays crisp at output scale
  pat.setTransform(new DOMMatrix().scale(0.5));
  return pat;
}

// ---------------------------------------------------------------- shapes

export function laurel(
  ctx: Ctx,
  cx: number,
  cy: number,
  r: number,
  from: number,
  to: number,
  leaf: number,
  fill: string | CanvasGradient,
  count = 11,
) {
  withState(ctx, () => {
    ctx.fillStyle = fill;
    ctx.strokeStyle = fill;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.min(from, to), Math.max(from, to));
    ctx.stroke();
    const dir = Math.sign(to - from);
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const a = from + (to - from) * t;
      const size = leaf * (1 - t * 0.45);
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      const tangent = a + (dir * Math.PI) / 2;
      for (const side of [-1, 1]) {
        withState(ctx, () => {
          ctx.translate(px, py);
          ctx.rotate(tangent + side * 0.55);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(size * 0.5, -size * 0.34, size, 0);
          ctx.quadraticCurveTo(size * 0.5, size * 0.34, 0, 0);
          ctx.fill();
        });
      }
    }
    // a berry-like tip leaf at the end
    const ea = to;
    withState(ctx, () => {
      ctx.translate(cx + Math.cos(ea) * r, cy + Math.sin(ea) * r);
      ctx.rotate(ea + (dir * Math.PI) / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(leaf * 0.3, -leaf * 0.2, leaf * 0.6, 0);
      ctx.quadraticCurveTo(leaf * 0.3, leaf * 0.2, 0, 0);
      ctx.fill();
    });
  });
}

/** A banner ribbon with folded, notched tails. Returns nothing; draws band. */
export function ribbon(
  ctx: Ctx,
  cx: number,
  cy: number,
  w: number,
  h: number,
  band: string | CanvasGradient,
  tail: string,
  fold: string,
) {
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const drop = h * 0.32;
  const tw = h * 1.1;
  const top = cy - h / 2;
  withState(ctx, () => {
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    // tails
    ctx.fillStyle = tail;
    for (const side of [-1, 1]) {
      const inner = side < 0 ? x0 + h * 0.5 : x1 - h * 0.5;
      const outer = side < 0 ? x0 - tw : x1 + tw;
      ctx.beginPath();
      ctx.moveTo(inner, top + drop);
      ctx.lineTo(outer, top + drop);
      ctx.lineTo(outer + side * -h * 0.35, top + drop + h / 2);
      ctx.lineTo(outer, top + drop + h);
      ctx.lineTo(inner, top + drop + h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.shadowColor = "transparent";
    // folds
    ctx.fillStyle = fold;
    for (const side of [-1, 1]) {
      const edge = side < 0 ? x0 : x1;
      const inner = side < 0 ? x0 + h * 0.5 : x1 - h * 0.5;
      ctx.beginPath();
      ctx.moveTo(edge, top + h);
      ctx.lineTo(inner, top + drop + h);
      ctx.lineTo(inner, top + h);
      ctx.closePath();
      ctx.fill();
    }
    // band
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = band;
    ctx.fillRect(x0, top, w, h);
  });
}

/** Text set along a circle, centred on angle `at` (radians, 0 = 3 o'clock). */
export function circleText(
  ctx: Ctx,
  text: string,
  cx: number,
  cy: number,
  r: number,
  at: number,
  spacing = 0,
  inward = false,
) {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width + spacing);
  const total = widths.reduce((a, b) => a + b, 0);
  const sign = inward ? -1 : 1;
  let a = at - (sign * total) / r / 2;
  withState(ctx, () => {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    chars.forEach((c, i) => {
      const half = widths[i] / 2 / r;
      a += sign * half;
      withState(ctx, () => {
        ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.rotate(a + (sign * Math.PI) / 2);
        ctx.fillText(c, 0, 0);
      });
      a += sign * half;
    });
  });
}

export function bunting(
  ctx: Ctx,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  sag: number,
  flags: number,
  fills: (string | CanvasPattern | CanvasGradient)[],
  fw = 56,
  fh = 70,
) {
  const at = (t: number) => {
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2 + sag * 2;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1;
    return [x, y] as const;
  };
  withState(ctx, () => {
    ctx.strokeStyle = "rgba(60,30,20,0.7)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const [x, y] = at(i / 40);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let i = 0; i < flags; i++) {
      const t0 = (i + 0.15) / flags;
      const t1 = (i + 0.85) / flags;
      const [ax, ay] = at(t0);
      const [bx, by] = at(t1);
      const [mx, my] = at((t0 + t1) / 2);
      const ang = Math.atan2(by - ay, bx - ax);
      withState(ctx, () => {
        ctx.shadowColor = "rgba(0,0,0,0.25)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = fills[i % fills.length];
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.lineTo(
          mx + Math.cos(ang + Math.PI / 2) * fh,
          my + Math.sin(ang + Math.PI / 2) * fh,
        );
        ctx.closePath();
        ctx.fill();
      });
      void fw;
    }
  });
}

/** Scalloped (wavy) top edge band, like a tablecloth hem. */
export function scallopBand(
  ctx: Ctx,
  y: number,
  h: number,
  r: number,
  fill: string | CanvasPattern,
) {
  ctx.beginPath();
  ctx.moveTo(0, S);
  ctx.lineTo(0, y + r);
  for (let x = 0; x < S + 2 * r; x += 2 * r) {
    ctx.arc(x + r, y + r, r, Math.PI, 0);
  }
  ctx.lineTo(S, y + h);
  ctx.lineTo(S, S);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

// ---------------------------------------------------------------- icons

export function iconPin(ctx: Ctx, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.arc(x, y - s * 0.15, s * 0.38, Math.PI * 0.85, Math.PI * 0.15);
  ctx.lineTo(x, y + s * 0.5);
  ctx.closePath();
  ctx.fill();
  withState(ctx, () => {
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y - s * 0.15, s * 0.15, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function iconClock(ctx: Ctx, x: number, y: number, s: number, lw = 2.5) {
  withState(ctx, () => {
    ctx.lineWidth = lw;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(x, y, s * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.24);
    ctx.lineTo(x, y);
    ctx.lineTo(x + s * 0.18, y + s * 0.1);
    ctx.stroke();
  });
}

export function iconCalendar(ctx: Ctx, x: number, y: number, s: number, lw = 2.5) {
  withState(ctx, () => {
    ctx.lineWidth = lw;
    ctx.lineCap = "round";
    const w = s * 0.8;
    const h = s * 0.72;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2 + s * 0.06, w, h, s * 0.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y - h / 2 + s * 0.3);
    ctx.lineTo(x + w / 2, y - h / 2 + s * 0.3);
    ctx.moveTo(x - w * 0.25, y - h / 2 - s * 0.04);
    ctx.lineTo(x - w * 0.25, y - h / 2 + s * 0.14);
    ctx.moveTo(x + w * 0.25, y - h / 2 - s * 0.04);
    ctx.lineTo(x + w * 0.25, y - h / 2 + s * 0.14);
    ctx.stroke();
  });
}

// ---------------------------------------------------------------- colour

export function rgba(hex: string, a: number) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** Placeholder avatar used before a photo is chosen. */
/**
 * Draw a crop of `img` into a destination box. The crop may reach outside the
 * photo (when the user zooms out below 1), so only the overlapping part is
 * drawn and the rest of the box is filled with `fill`.
 */
export function drawCropped(
  ctx: Ctx,
  img: CanvasImageSource & { width: number; height: number },
  c: { x: number; y: number; width: number; height: number },
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  fill: string | CanvasGradient,
) {
  ctx.fillStyle = fill;
  ctx.fillRect(dx, dy, dw, dh);
  const sx0 = Math.max(0, c.x);
  const sy0 = Math.max(0, c.y);
  const sx1 = Math.min(img.width, c.x + c.width);
  const sy1 = Math.min(img.height, c.y + c.height);
  if (sx1 <= sx0 || sy1 <= sy0) return;
  const kx = dw / c.width;
  const ky = dh / c.height;
  ctx.drawImage(
    img,
    sx0,
    sy0,
    sx1 - sx0,
    sy1 - sy0,
    dx + (sx0 - c.x) * kx,
    dy + (sy0 - c.y) * ky,
    (sx1 - sx0) * kx,
    (sy1 - sy0) * ky,
  );
}

export function placeholderAvatar(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  bg: string,
  fg: string,
) {
  withState(ctx, () => {
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = fg;
    const cx = x + w / 2;
    ctx.beginPath();
    ctx.arc(cx, y + h * 0.4, w * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx, y + h * 0.95, w * 0.34, h * 0.3, 0, Math.PI, 0);
    ctx.fill();
  });
}

// ---------------------------------------------------------------- blur

const blurCache = new Map<string, HTMLCanvasElement>();

/**
 * Cover-fit an image into w x h and blur it by repeated down/up scaling.
 * (Canvas `filter` is not supported in Safari, so this works everywhere.)
 * `amount` is the downscale factor: 8 = soft, 24 = very blurred.
 */
export function blurredCover(
  img: HTMLImageElement,
  w: number,
  h: number,
  amount: number,
  fx = 0.5,
  fy = 0.5,
  zoom = 1,
) {
  const key = `${img.src}|${w}|${h}|${amount}|${fx}|${fy}|${zoom}`;
  const hit = blurCache.get(key);
  if (hit) return hit;
  const base = document.createElement("canvas");
  base.width = w;
  base.height = h;
  const bctx = base.getContext("2d")!;
  bctx.imageSmoothingQuality = "high";
  drawCover(bctx, img, 0, 0, w, h, fx, fy, zoom);

  let cur: HTMLCanvasElement = base;
  let cw = w;
  let ch = h;
  const target = Math.max(1, amount);
  const steps: HTMLCanvasElement[] = [];
  while (w / cw < target) {
    cw = Math.max(2, Math.round(cw / 2));
    ch = Math.max(2, Math.round(ch / 2));
    const c = document.createElement("canvas");
    c.width = cw;
    c.height = ch;
    const x = c.getContext("2d")!;
    x.imageSmoothingQuality = "high";
    x.drawImage(cur, 0, 0, cw, ch);
    cur = c;
    steps.push(c);
  }
  // scale back up in doubling steps for a smooth result
  while (cw < w) {
    cw = Math.min(w, cw * 2);
    ch = Math.min(h, ch * 2);
    const c = document.createElement("canvas");
    c.width = cw;
    c.height = ch;
    const x = c.getContext("2d")!;
    x.imageSmoothingQuality = "high";
    x.drawImage(cur, 0, 0, cw, ch);
    cur = c;
  }
  blurCache.set(key, cur);
  return cur;
}

export type LockupLine = { text: string; color: string | CanvasGradient };

type LockupOpts = {
  nameSize: number;
  name: string | CanvasGradient;
  lines: LockupLine[];
  subSize: number;
  shadow?: boolean;
};

const SUB_SPACING = 0.08;
const NAME_SPACING = 0.14;

/** Width of a crest + ANGOSAM + full-name lockup. */
export function measureLockup(ctx: Ctx, crest: HTMLImageElement, h: number, o: LockupOpts) {
  const cw = (crest.width / crest.height) * h;
  ctx.font = font(400, o.nameSize * 1.15, F.display);
  let w = spacedWidth(ctx, "ANGOSAM", o.nameSize * NAME_SPACING);
  ctx.font = font(800, o.subSize, F.mont);
  for (const l of o.lines) w = Math.max(w, spacedWidth(ctx, l.text, o.subSize * SUB_SPACING));
  return cw + h * 0.18 + w;
}

/** Crest + ANGOSAM wordmark + full name, text block centred on the crest. */
export function lockup(ctx: Ctx, crest: HTMLImageElement, x: number, y: number, h: number, o: LockupOpts) {
  const cw = (crest.width / crest.height) * h;
  withState(ctx, () => {
    if (o.shadow) {
      ctx.shadowColor = "rgba(0,0,0,0.6)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 3;
    }
    ctx.drawImage(crest, x, y, cw, h);
    const tx = x + cw + h * 0.18;
    const nameH = o.nameSize * 0.72;
    const gap = o.subSize * 0.55;
    const lineH = o.subSize * 1.22;
    const blockH = nameH + gap + lineH * o.lines.length - (lineH - o.subSize * 0.74);
    let by = y + (h - blockH) / 2 + nameH;
    ctx.textAlign = "left";
    ctx.fillStyle = o.name;
    ctx.font = font(400, o.nameSize * 1.15, F.display);
    spacedText(ctx, "ANGOSAM", tx, by, o.nameSize * NAME_SPACING);
    by += gap + o.subSize * 0.74;
    ctx.font = font(800, o.subSize, F.mont);
    for (const l of o.lines) {
      ctx.fillStyle = l.color;
      spacedText(ctx, l.text, tx + 2, by, o.subSize * SUB_SPACING);
      by += lineH;
    }
  });
}


// ---------------------------------------------------------------- pills

export type Pill = {
  text: string;
  bg: string | CanvasGradient;
  fg: string;
  /** outline-only pill */
  stroke?: string;
};

/** Measure a pill's width for the given text size. */
export function pillWidth(ctx: Ctx, text: string, size: number, padX = size * 0.9) {
  ctx.font = font(800, size, F.mont);
  return ctx.measureText(text).width + padX * 2;
}

/** Draw a row of pills centred on cx. Text is bold Montserrat. */
export function pillRow(
  ctx: Ctx,
  pills: Pill[],
  cx: number,
  y: number,
  size: number,
  h = size * 2.1,
  gap = 16,
  maxW = 1000,
) {
  let s = size;
  const total = () => pills.reduce((a, p) => a + pillWidth(ctx, p.text, s), 0) + gap * (pills.length - 1);
  while (total() > maxW && s > 12) s -= 1;
  const hh = h * (s / size);
  let x = cx - total() / 2;
  for (const p of pills) {
    const w = pillWidth(ctx, p.text, s);
    withState(ctx, () => {
      ctx.shadowColor = "rgba(0,0,0,0.4)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 5;
      ctx.beginPath();
      ctx.roundRect(x, y, w, hh, hh / 2);
      if (p.stroke) {
        ctx.fillStyle = p.bg;
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = p.stroke;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else {
        ctx.fillStyle = p.bg;
        ctx.fill();
      }
      ctx.shadowColor = "transparent";
      ctx.fillStyle = p.fg;
      ctx.textAlign = "center";
      ctx.font = font(800, s, F.mont);
      ctx.fillText(p.text, x + w / 2, y + hh / 2 + s * 0.36);
    });
    x += w + gap;
  }
}

/** Big script word, rotated slightly, with a soft drop shadow. */
export function scriptWord(
  ctx: Ctx,
  text: string,
  cx: number,
  y: number,
  size: number,
  family: string,
  fill: string | CanvasGradient,
  maxW = 900,
  rot = -0.06,
  glow?: string,
) {
  withState(ctx, () => {
    ctx.translate(cx, y);
    ctx.rotate(rot);
    ctx.textAlign = "center";
    fitText(ctx, text, maxW, size, (s) => font(400, s, family));
    ctx.shadowColor = "rgba(0,0,0,0.65)";
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = fill;
    ctx.fillText(text, 0, 0);
    if (glow) {
      // second pass: warm light bloom so the gold reads as bright, not brown
      ctx.shadowColor = glow;
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 0;
      ctx.fillText(text, 0, 0);
    }
  });
}

/** Centred crest, ANGOSAM wordmark, organisation name and a sub line. */
export function centredHeader(
  ctx: Ctx,
  crest: HTMLImageElement,
  y: number,
  crestH: number,
  org: string,
  orgSize: number,
  orgColor: string,
  sub?: { text: string; color: string; size: number; spacing: number },
  name?: { size: number; fill: string | CanvasGradient },
) {
  const cw = (crest.width / crest.height) * crestH;
  withState(ctx, () => {
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 16;
    ctx.drawImage(crest, S / 2 - cw / 2, y, cw, crestH);
  });
  withState(ctx, () => {
    ctx.textAlign = "center";
    let cy = y + crestH;
    if (name) {
      cy += name.size * 0.78 + 6;
      ctx.fillStyle = name.fill;
      ctx.font = font(400, name.size * 1.2, F.display);
      spacedText(ctx, "ANGOSAM", S / 2, cy, name.size * 0.24, "center");
    }
    ctx.fillStyle = orgColor;
    fitText(ctx, org, 940, orgSize, (s) => font(800, s, F.mont));
    cy += orgSize + 12;
    ctx.fillText(org, S / 2, cy);
    if (sub) {
      ctx.fillStyle = sub.color;
      ctx.font = font(700, sub.size, F.mont);
      spacedText(ctx, sub.text, S / 2, cy + sub.size + 16, sub.spacing, "center");
    }
  });
}
