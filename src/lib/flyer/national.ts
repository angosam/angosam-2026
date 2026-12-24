import { NATIONAL, type EventDay } from "@/lib/events";
import { F } from "@/lib/fonts";
import {
  S,
  type Ctx,
  blurredCover,
  bokeh,
  brightGold,
  centredHeader,
  drawCover,
  drawCropped,
  fitText,
  font,
  goldGradient,
  grain,
  laurel,
  loadImage,
  pillRow,
  placeholderAvatar,
  scriptWord,
  sparkles,
  spacedText,
  vignette,
  withState,
} from "./draw";
import type { AttendeeInput } from "./types";

/* Bold, centred party-flyer style (see the user's reference flyers):
 * crest + "presents" at the top, a heavy sans headline with a script word
 * across it, warm bokeh photography fading to black, and facts in pills.
 * The previous editorial design is kept in git as tag `classic-flyers`. */

const WINE = "#1d0609";
const MAROON = "#410f18";
const CREAM = "#fff6e8";
/** Second accent: deep wine for fills, a light wine-rose tint for small text. */
const WINE_FILL = "#8c1c32";
const ROSE = "#ffab9c";
const GOLD_SOFT = ["#ffd9c0", "#f2a48f", "#fff0e0", "#e9b26a"];
const ORG = "ANGLICAN OLD STUDENTS ASSOCIATION, MAKURDI";

function shadowText(ctx: Ctx, draw: () => void, blur = 12) {
  withState(ctx, () => {
    ctx.shadowColor = "rgba(0,0,0,0.9)";
    ctx.shadowBlur = blur;
    ctx.shadowOffsetY = 3;
    draw();
  });
}

function heavyGold(ctx: Ctx, text: string, y: number, size: number, maxW = 960) {
  withState(ctx, () => {
    ctx.textAlign = "center";
    const s = fitText(ctx, text, maxW, size, (n) => font(900, n, F.mont));
    ctx.shadowColor = "rgba(0,0,0,0.7)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = goldGradient(ctx, 100, y - s, 980, y);
    ctx.fillText(text, S / 2, y);
  });
}

function goldRule(ctx: Ctx, y: number, half = 380) {
  withState(ctx, () => {
    ctx.strokeStyle = "rgba(255,246,232,0.65)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(S / 2 - half, y);
    ctx.lineTo(S / 2 + half, y);
    ctx.stroke();
  });
}

/** Warm photo, bokeh, and a fade to near-black at the bottom. */
function background(ctx: Ctx, photo: HTMLImageElement, blur: number) {
  ctx.fillStyle = WINE;
  ctx.fillRect(0, 0, S, S);
  ctx.drawImage(blurredCover(photo, S, S, blur, 0.6, 0.45, 1.05), 0, 0);
  withState(ctx, () => {
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = "#8a1a2a";
    ctx.fillRect(0, 0, S, S);
  });
  ctx.fillStyle = "rgba(20,4,6,0.5)";
  ctx.fillRect(0, 0, S, S);
  const top = ctx.createLinearGradient(0, 0, 0, 380);
  top.addColorStop(0, "rgba(10,2,3,0.9)");
  top.addColorStop(1, "rgba(10,2,3,0)");
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, S, 380);
  const bottom = ctx.createLinearGradient(0, 340, 0, S);
  bottom.addColorStop(0, "rgba(10,2,3,0)");
  bottom.addColorStop(0.4, "rgba(10,2,3,0.9)");
  bottom.addColorStop(1, "rgba(6,1,2,1)");
  ctx.fillStyle = bottom;
  ctx.fillRect(0, 340, S, S - 340);
  bokeh(ctx, { seed: 11, count: 30, area: [0, 0, S, 520], rMin: 8, rMax: 52, colors: GOLD_SOFT, alpha: 0.3 });
  vignette(ctx, 0.6, "10,2,4");
}

/** One day as a centred column: date pill, title, venue, area, time. */
function dayColumn(ctx: Ctx, d: EventDay, cx: number, y: number, colW: number) {
  pillRow(
    ctx,
    [{ text: `${d.weekday.toUpperCase()} · ${d.day} ${d.monthShort.toUpperCase()}`, bg: WINE_FILL, fg: CREAM, stroke: "rgba(255,246,232,0.85)" }],
    cx,
    y,
    26,
    58,
    0,
    colW,
  );
  shadowText(ctx, () => {
    ctx.textAlign = "center";
    ctx.fillStyle = CREAM;
    fitText(ctx, d.title.toUpperCase(), colW, 30, (s) => font(900, s, F.mont));
    ctx.fillText(d.title.toUpperCase(), cx, y + 108);
    ctx.fillStyle = CREAM;
    fitText(ctx, d.venue, colW, 27, (s) => font(800, s, F.mont));
    ctx.fillText(d.venue, cx, y + 148);
    fitText(ctx, d.area, colW, 27, (s) => font(800, s, F.mont));
    ctx.fillText(d.area, cx, y + 183);
    ctx.fillStyle = ROSE;
    fitText(ctx, d.time, colW, 32, (s) => font(900, s, F.mont));
    ctx.fillText(d.time, cx, y + 228);
  });
}

export async function drawNationalInfo(ctx: Ctx) {
  const [photo, crest] = await Promise.all([
    loadImage("/photos/champagne-pour.jpg"),
    loadImage("/brand/crest.svg"),
  ]);
  const ev = NATIONAL;

  background(ctx, photo, 5);
  sparkles(ctx, 3, 12, [60, 260, 960, 220], "#fff6e8", 9);

  centredHeader(
    ctx,
    crest,
    18,
    142,
    ORG,
    25,
    CREAM,
    { text: "PRESENTS", color: ROSE, size: 22, spacing: 10 },
    { size: 50, fill: CREAM },
  );

  // headline: THE 2026 / NATIONAL with "Convention" in script across it
  // headline: "Convention" and "Grand Reunion" lead; "The 2026 National" is the lead-in
  withState(ctx, () => {
    ctx.textAlign = "center";
    ctx.font = font(400, 54, F.display);
    ctx.shadowColor = "rgba(0,0,0,0.7)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = CREAM;
    spacedText(ctx, "THE 2026 NATIONAL", S / 2, 350, 10, "center");
  });
  scriptWord(
    ctx,
    "Convention",
    S / 2,
    496,
    190,
    F.vibes,
    brightGold(ctx, 160, 378, 920, 518),
    940,
    -0.05,
    "rgba(255,200,90,0.55)",
  );
  withState(ctx, () => {
    ctx.textAlign = "center";
    const s = fitText(ctx, "& GRAND REUNION", 940, 150, (n) => font(400, n, F.display));
    ctx.shadowColor = "rgba(0,0,0,0.7)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 7;
    ctx.fillStyle = CREAM;
    spacedText(ctx, "& GRAND REUNION", S / 2, 640 + (150 - s) * 0.3, 3, "center");
  });

  // two days side by side
  const colW = 440;
  dayColumn(ctx, ev.days[0], 290, 698, colW);
  dayColumn(ctx, ev.days[1], 790, 698, colW);
  withState(ctx, () => {
    ctx.strokeStyle = "rgba(255,246,232,0.6)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(S / 2, 708);
    ctx.lineTo(S / 2, 938);
    ctx.stroke();
  });

  goldRule(ctx, 984);
  shadowText(ctx, () => {
    ctx.textAlign = "center";
    ctx.fillStyle = CREAM;
    ctx.font = font(800, 24, F.mont);
    spacedText(ctx, ev.hashtag, S / 2, 1038, 4, "center");
  });

  grain(ctx, 0.05);
}

/** Cover-fit an image into w x h and fade its edges to transparent. */
function feathered(img: HTMLImageElement, w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w * 2;
  c.height = h * 2;
  const x = c.getContext("2d")!;
  x.scale(2, 2);
  drawCover(x, img, 0, 0, w, h, 0.5, 0.5);
  x.globalCompositeOperation = "destination-in";
  const gx = x.createLinearGradient(0, 0, w, 0);
  gx.addColorStop(0, "rgba(0,0,0,0)");
  gx.addColorStop(0.28, "rgba(0,0,0,1)");
  gx.addColorStop(0.72, "rgba(0,0,0,1)");
  gx.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = gx;
  x.fillRect(0, 0, w, h);
  const gy = x.createLinearGradient(0, 0, 0, h);
  gy.addColorStop(0, "rgba(0,0,0,0)");
  gy.addColorStop(0.22, "rgba(0,0,0,1)");
  gy.addColorStop(0.9, "rgba(0,0,0,1)");
  gy.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = gy;
  x.fillRect(0, 0, w, h);
  return c;
}

let fluteCache: { src: string; canvas: HTMLCanvasElement } | null = null;

export async function drawNationalAttending(ctx: Ctx, input: AttendeeInput) {
  const [bg, flute, crest] = await Promise.all([
    loadImage("/photos/champagne-pour.jpg"),
    loadImage("/photos/flute-bokeh.jpg"),
    loadImage("/brand/crest.svg"),
  ]);
  const ev = NATIONAL;

  background(ctx, bg, 14);

  // champagne flutes either side, screened in so only the light remains
  if (!fluteCache || fluteCache.src !== flute.src) {
    fluteCache = { src: flute.src, canvas: feathered(flute, 460, 1020) };
  }
  withState(ctx, () => {
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.45;
    ctx.drawImage(fluteCache!.canvas, 760, 40, 420, 930);
    ctx.translate(320, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(fluteCache!.canvas, 0, 40, 420, 930);
  });

  centredHeader(
    ctx,
    crest,
    16,
    118,
    ORG,
    22,
    CREAM,
    { text: "NATIONAL CONVENTION 2026", color: ROSE, size: 22, spacing: 4 },
    { size: 42, fill: CREAM },
  );

  // portrait
  const cx = 540;
  const cy = 412;
  const r = 120;
  const gold = CREAM; // portrait frame in cream; gold is kept for the script word and name
  laurel(ctx, cx, cy, r + 28, Math.PI * 0.62, Math.PI * 1.34, 26, gold, 11);
  laurel(ctx, cx, cy, r + 28, Math.PI * 0.38, -Math.PI * 0.34, 26, gold, 11);
  withState(ctx, () => {
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 30;
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
    ctx.fill();
  });
  withState(ctx, () => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    if (input.photo && input.crop) {
      const c = input.crop;
      drawCropped(ctx, input.photo, c, cx - r, cy - r, r * 2, r * 2, "#2a0a10");
    } else {
      placeholderAvatar(ctx, cx - r, cy - r, r * 2, r * 2, "#5b1a25", "rgba(255,244,226,0.35)");
    }
  });

  // headline
  withState(ctx, () => {
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0,0,0,0.7)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = CREAM;
    ctx.font = font(400, 80, F.display);
    spacedText(ctx, "I WILL BE", S / 2, 616, 6, "center");
  });
  scriptWord(ctx, "Attending", S / 2, 694, 116, F.vibes, brightGold(ctx, 300, 600, 780, 690), 720, -0.06, "rgba(255,200,90,0.55)");

  // name in a gold pill, class beneath
  const name = input.name.trim() || "Your Name";
  const year = input.setYear?.trim();
  withState(ctx, () => {
    const s = fitText(ctx, name.toUpperCase(), 820, 44, (n) => font(900, n, F.mont));
    const w = ctx.measureText(name.toUpperCase()).width + 70;
    const h = s * 1.7;
    const y = 740;
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = goldGradient(ctx, S / 2 - w / 2, y, S / 2 + w / 2, y + h);
    ctx.beginPath();
    ctx.roundRect(S / 2 - w / 2, y, w, h, h / 2);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = MAROON;
    ctx.textAlign = "center";
    ctx.fillText(name.toUpperCase(), S / 2, y + h / 2 + s * 0.36);
  });
  if (year) {
    shadowText(ctx, () => {
      ctx.fillStyle = CREAM;
      ctx.font = font(800, 24, F.mont);
      spacedText(ctx, `CLASS OF ${year}`.toUpperCase(), S / 2, 848, 5, "center");
    });
  }

  // the two days, compact columns
  ev.days.forEach((d, i) => {
    const colCx = i === 0 ? 290 : 790;
    const colW = 440;
    const y = 868;
    pillRow(
      ctx,
      [{ text: `${d.weekdayShort.toUpperCase()} · ${d.day} ${d.monthShort.toUpperCase()}`, bg: CREAM, fg: MAROON }],
      colCx,
      y,
      22,
      46,
      0,
      colW,
    );
    shadowText(ctx, () => {
      ctx.textAlign = "center";
      ctx.fillStyle = CREAM;
      fitText(ctx, d.title.toUpperCase(), colW, 28, (s) => font(900, s, F.mont));
      ctx.fillText(d.title.toUpperCase(), colCx, y + 86);
      fitText(ctx, d.venue, colW, 26, (s) => font(800, s, F.mont));
      ctx.fillText(d.venue, colCx, y + 122);
      ctx.fillStyle = ROSE;
      fitText(ctx, `${d.area} · ${d.time}`, colW, 26, (s) => font(800, s, F.mont));
      ctx.fillText(`${d.area} · ${d.time}`, colCx, y + 158);
    }, 6);
  });
  withState(ctx, () => {
    ctx.strokeStyle = "rgba(255,246,232,0.6)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(S / 2, 874);
    ctx.lineTo(S / 2, 1034);
    ctx.stroke();
  });

  grain(ctx, 0.05);
}
