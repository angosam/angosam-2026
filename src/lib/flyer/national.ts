import { NATIONAL, type EventDay } from "@/lib/events";
import { F } from "@/lib/fonts";
import {
  S,
  type Ctx,
  blurredCover,
  bokeh,
  circleText,
  drawCover,
  fitText,
  font,
  goldGradient,
  grain,
  iconClock,
  iconPin,
  laurel,
  loadImage,
  lockup,
  measureLockup,
  placeholderAvatar,
  ribbon,
  sparkles,
  spacedText,
  vignette,
  withState,
} from "./draw";
import type { AttendeeInput } from "./types";

const WINE = "#1d0609";
const MAROON = "#410f18";
const CREAM = "#fff6e8";
const GOLD = "#e6c271";
const GOLD_SOFT = ["#f6d98f", "#e9b85c", "#fff0c4", "#d9963f"];

function frame(ctx: Ctx, inset = 28) {
  withState(ctx, () => {
    ctx.strokeStyle = goldGradient(ctx, 0, 0, S, S);
    ctx.lineWidth = 2;
    ctx.strokeRect(inset, inset, S - inset * 2, S - inset * 2);
    ctx.lineWidth = 0.8;
    ctx.strokeRect(inset + 9, inset + 9, S - (inset + 9) * 2, S - (inset + 9) * 2);
    ctx.fillStyle = GOLD;
    for (const [x, y] of [
      [inset, inset],
      [S - inset, inset],
      [inset, S - inset],
      [S - inset, S - inset],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x, y - 9);
      ctx.lineTo(x + 9, y);
      ctx.lineTo(x, y + 9);
      ctx.lineTo(x - 9, y);
      ctx.closePath();
      ctx.fill();
    }
  });
}

function goldText(ctx: Ctx, draw: () => void, box: [number, number, number, number], glow = true) {
  withState(ctx, () => {
    if (glow) {
      ctx.shadowColor = "rgba(0,0,0,0.7)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 5;
    }
    ctx.fillStyle = goldGradient(ctx, box[0], box[1], box[2], box[3]);
    draw();
  });
}

function shadowText(ctx: Ctx, draw: () => void, blur = 10) {
  withState(ctx, () => {
    ctx.shadowColor = "rgba(0,0,0,0.75)";
    ctx.shadowBlur = blur;
    ctx.shadowOffsetY = 2;
    draw();
  });
}

function dayPanel(ctx: Ctx, d: EventDay, x: number, y: number, w: number, h: number) {
  withState(ctx, () => {
    ctx.fillStyle = "rgba(14,2,4,0.84)";
    ctx.strokeStyle = "rgba(230,194,113,0.7)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 18);
    ctx.fill();
    ctx.stroke();

    const bx = x + 16;
    const by = y + 16;
    const bs = h - 32;
    ctx.fillStyle = goldGradient(ctx, bx, by, bx + bs, by + bs);
    ctx.beginPath();
    ctx.roundRect(bx, by, bs, bs, 12);
    ctx.fill();
    ctx.textAlign = "center";
    ctx.fillStyle = MAROON;
    ctx.font = font(800, 20, F.mont);
    spacedText(ctx, d.weekdayShort.toUpperCase(), bx + bs / 2, by + 32, 3, "center");
    ctx.font = font(900, 66, F.mont);
    ctx.fillText(d.day, bx + bs / 2, by + bs * 0.68);
    ctx.font = font(800, 17, F.mont);
    spacedText(ctx, `${d.monthShort} ${d.year}`.toUpperCase(), bx + bs / 2, by + bs - 14, 2, "center");

    const tx = bx + bs + 24;
    const tw = x + w - tx - 18;
    ctx.textAlign = "left";
    ctx.fillStyle = GOLD;
    ctx.font = font(800, 18, F.mont);
    spacedText(ctx, d.label.toUpperCase(), tx, y + 38, 4);
    ctx.fillStyle = CREAM;
    fitText(ctx, d.title.toUpperCase(), tw, 36, (s) => font(800, s, F.mont));
    ctx.fillText(d.title.toUpperCase(), tx, y + 80);
    ctx.fillStyle = CREAM;
    iconPin(ctx, tx + 12, y + 113, 28);
    const venue = `${d.venue}, ${d.area}`;
    fitText(ctx, venue, tw - 40, 29, (s) => font(700, s, F.mont));
    ctx.fillText(venue, tx + 38, y + 122);
    ctx.strokeStyle = GOLD;
    ctx.fillStyle = GOLD;
    iconClock(ctx, tx + 12, y + 151, 28, 3);
    ctx.font = font(800, 30, F.mont);
    ctx.fillText(d.time, tx + 38, y + 161);
  });
}

export async function drawNationalInfo(ctx: Ctx) {
  const [photo, crest] = await Promise.all([
    loadImage("/photos/champagne-pour.jpg"),
    loadImage("/brand/crest.svg"),
  ]);
  const ev = NATIONAL;

  ctx.fillStyle = WINE;
  ctx.fillRect(0, 0, S, S);

  // softly blurred photo on the right, pushed toward the maroon palette
  withState(ctx, () => {
    ctx.drawImage(blurredCover(photo, 750, S, 6, 0.58, 0.5, 1.05), 330, 0, 750, S);
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = "#7a1424";
    ctx.fillRect(330, 0, 750, S);
  });
  ctx.fillStyle = "rgba(29,6,9,0.28)";
  ctx.fillRect(330, 0, 750, S);
  const fade = ctx.createLinearGradient(330, 0, 800, 0);
  fade.addColorStop(0, WINE);
  fade.addColorStop(0.5, "rgba(29,6,9,0.88)");
  fade.addColorStop(1, "rgba(29,6,9,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(330, 0, 470, S);
  const bottom = ctx.createLinearGradient(0, 640, 0, S);
  bottom.addColorStop(0, "rgba(29,6,9,0)");
  bottom.addColorStop(1, "rgba(20,4,6,0.9)");
  ctx.fillStyle = bottom;
  ctx.fillRect(0, 640, S, S - 640);

  bokeh(ctx, { seed: 11, count: 26, area: [640, 0, 440, 720], rMin: 6, rMax: 44, colors: GOLD_SOFT, alpha: 0.26 });
  sparkles(ctx, 3, 10, [680, 200, 360, 420], "#ffe7a8", 8);
  vignette(ctx, 0.5, "10,2,4");

  frame(ctx);

  // big crest + name
  lockup(ctx, crest, 60, 56, 150, {
    nameSize: 62,
    name: goldGradient(ctx, 200, 70, 600, 140),
    lines: [
      { text: "ANGLICAN OLD STUDENTS", color: CREAM },
      { text: "ASSOCIATION, MAKURDI", color: CREAM },
    ],
    subSize: 27,
    shadow: true,
  });

  ctx.fillStyle = GOLD;
  ctx.font = font(800, 20, F.mont);
  shadowText(ctx, () => spacedText(ctx, ev.kicker.toUpperCase(), 70, 252, 3.5));

  goldText(ctx, () => {
    ctx.font = font(900, 178, F.playfair);
    ctx.fillText("2026", 60, 410);
  }, [60, 280, 520, 410]);

  shadowText(ctx, () => {
    ctx.fillStyle = CREAM;
    ctx.font = font(400, 96, F.vibes);
    ctx.fillText("National", 82, 486);
  }, 14);
  goldText(ctx, () => {
    ctx.font = font(700, 58, F.cinzel);
    spacedText(ctx, "CONVENTION", 68, 552, 8);
  }, [68, 510, 580, 560]);
  shadowText(ctx, () => {
    ctx.fillStyle = CREAM;
    ctx.font = font(800, 25, F.mont);
    spacedText(ctx, "& GRAND REUNION  ·  28TH – 29TH DECEMBER 2026", 70, 598, 1.5);
  });

  // full-width panels: the date stamp is dropped so the facts can be larger
  dayPanel(ctx, ev.days[0], 58, 622, 964, 180);
  dayPanel(ctx, ev.days[1], 58, 812, 964, 180);

  // footer
  goldText(ctx, () => {
    ctx.textAlign = "center";
    ctx.font = font(700, 24, F.cinzel);
    spacedText(ctx, ev.hashtag, 540, 1026, 3, "center");
  }, [380, 1000, 700, 1030], false);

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

  ctx.fillStyle = WINE;
  ctx.fillRect(0, 0, S, S);
  withState(ctx, () => {
    ctx.globalAlpha = 0.5;
    ctx.drawImage(blurredCover(bg, S, S, 16, 0.55, 0.5, 1.1), 0, 0);
  });
  withState(ctx, () => {
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = "#5a1320";
    ctx.fillRect(0, 0, S, S);
  });
  ctx.fillStyle = "rgba(29,6,9,0.5)";
  ctx.fillRect(0, 0, S, S);

  // champagne flutes on black, screened in so only the light remains
  if (!fluteCache || fluteCache.src !== flute.src) {
    fluteCache = { src: flute.src, canvas: feathered(flute, 460, 1020) };
  }
  withState(ctx, () => {
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.55;
    ctx.drawImage(fluteCache!.canvas, 720, 70, 460, 1020);
    ctx.translate(360, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(fluteCache!.canvas, 0, 70, 460, 1020);
  });

  bokeh(ctx, { seed: 21, count: 24, area: [0, 0, S, 700], rMin: 4, rMax: 30, colors: GOLD_SOFT, alpha: 0.2 });

  const glow = ctx.createRadialGradient(540, 420, 120, 540, 420, 420);
  glow.addColorStop(0, "rgba(240,190,110,0.24)");
  glow.addColorStop(1, "rgba(240,190,110,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, S, S);
  // dark scrim under the text block
  const scrim = ctx.createLinearGradient(0, 680, 0, S);
  scrim.addColorStop(0, "rgba(14,2,4,0)");
  scrim.addColorStop(0.3, "rgba(14,2,4,0.7)");
  scrim.addColorStop(1, "rgba(14,2,4,0.9)");
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 680, S, S - 680);
  vignette(ctx, 0.55, "10,2,4");

  frame(ctx, 24);

  // centred crest + name lockup
  // centred crest + name lockup, full name wrapped over two large lines
  const lh = 128;
  const lo = {
    nameSize: 58,
    name: goldGradient(ctx, 400, 60, 800, 130),
    lines: [
      { text: "ANGLICAN OLD STUDENTS", color: CREAM },
      { text: "ASSOCIATION, MAKURDI", color: CREAM },
    ],
    subSize: 27,
    shadow: true,
  };
  const lw = measureLockup(ctx, crest, lh, lo);
  lockup(ctx, crest, 540 - lw / 2, 40, lh, lo);
  // event name on its own line, clearly separated
  shadowText(ctx, () => {
    ctx.fillStyle = GOLD;
    ctx.font = font(800, 25, F.mont);
    spacedText(ctx, "NATIONAL CONVENTION 2026", 540, 214, 5, "center");
  });

  // portrait
  const cx = 540;
  const cy = 408;
  const r = 148;
  const gold = goldGradient(ctx, cx - r, cy - r, cx + r, cy + r);
  laurel(ctx, cx, cy, r + 32, Math.PI * 0.62, Math.PI * 1.36, 30, gold, 12);
  laurel(ctx, cx, cy, r + 32, Math.PI * 0.38, -Math.PI * 0.36, 30, gold, 12);
  withState(ctx, () => {
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 30;
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
    ctx.fill();
  });
  withState(ctx, () => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    if (input.photo && input.crop) {
      const c = input.crop;
      ctx.drawImage(input.photo, c.x, c.y, c.width, c.height, cx - r, cy - r, r * 2, r * 2);
    } else {
      placeholderAvatar(ctx, cx - r, cy - r, r * 2, r * 2, "#5b1a25", "rgba(255,244,226,0.35)");
    }
  });
  withState(ctx, () => {
    ctx.strokeStyle = MAROON;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 1, 0, Math.PI * 2);
    ctx.stroke();
  });

  // ribbon
  const ry = 592;
  ribbon(ctx, 540, ry, 640, 72, goldGradient(ctx, 220, ry - 36, 860, ry + 36), "#9b7528", "#6e5019");
  ctx.fillStyle = MAROON;
  ctx.font = font(800, 34, F.cinzel);
  spacedText(ctx, "I WILL BE ATTENDING", 540, ry + 12, 3.5, "center");

  // name + set
  const name = input.name.trim() || "Your Name";
  const year = input.setYear?.trim();
  const nameY = year ? 682 : 694;
  shadowText(ctx, () => {
    ctx.fillStyle = CREAM;
    ctx.textAlign = "center";
    fitText(ctx, name, 880, 62, (s) => font(800, s, F.mont));
    ctx.fillText(name, 540, nameY);
  }, 16);
  if (year) {
    ctx.fillStyle = GOLD;
    ctx.font = font(800, 26, F.mont);
    shadowText(ctx, () => spacedText(ctx, `CLASS OF ${year}`.toUpperCase(), 540, 726, 5, "center"));
  }

  // divider
  withState(ctx, () => {
    ctx.strokeStyle = "rgba(230,194,113,0.8)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(90, 754);
    ctx.lineTo(520, 754);
    ctx.moveTo(560, 754);
    ctx.lineTo(990, 754);
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.moveTo(540, 746);
    ctx.lineTo(548, 754);
    ctx.lineTo(540, 762);
    ctx.lineTo(532, 754);
    ctx.closePath();
    ctx.fill();
  });

  // schedule rows: title / venue / time on their own lines, large
  ev.days.forEach((d, i) => {
    const t = 772 + i * 132;
    const px = 76;
    const pw = 206;
    const pc = t + 60;
    withState(ctx, () => {
      ctx.fillStyle = goldGradient(ctx, px, pc - 40, px + pw, pc + 40);
      ctx.beginPath();
      ctx.roundRect(px, pc - 42, pw, 84, 20);
      ctx.fill();
      ctx.fillStyle = MAROON;
      ctx.font = font(800, 18, F.mont);
      spacedText(ctx, d.weekday.toUpperCase(), px + pw / 2, pc - 8, 3, "center");
      ctx.font = font(900, 30, F.mont);
      spacedText(ctx, `${d.day} ${d.monthShort.toUpperCase()}`, px + pw / 2, pc + 26, 2, "center");
    });
    const tx = px + pw + 26;
    const tw = 1010 - tx;
    shadowText(ctx, () => {
      ctx.textAlign = "left";
      ctx.fillStyle = CREAM;
      fitText(ctx, d.title.toUpperCase(), tw, 32, (s) => font(800, s, F.mont));
      ctx.fillText(d.title.toUpperCase(), tx, t + 30);
      const venue = `${d.venue}, ${d.area}`;
      fitText(ctx, venue, tw, 27, (s) => font(700, s, F.mont));
      ctx.fillText(venue, tx, t + 66);
      ctx.fillStyle = GOLD;
      ctx.font = font(800, 28, F.mont);
      ctx.fillText(d.time, tx, t + 100);
    }, 6);
  });

  grain(ctx, 0.05);
}
