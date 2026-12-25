import { SIXTEENS } from "@/lib/events";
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
  iconPin,
  laurel,
  loadImage,
  pillRow,
  placeholderAvatar,
  scriptWord,
  sparkles,
  spacedText,
  withState,
} from "./draw";
import type { AttendeeInput } from "./types";

/* Set 2016, bold centred party-flyer style in black and rich gold: warm
 * golden-hour photography fading to black, a heavy "10 YEARS" with a brush
 * "Anniversary" across it, and the facts in pills. The previous editorial design
 * is kept in git as tag `classic-flyers`. */

const IVORY = "#fffaf0";
/** Second accents: burgundy for fills, warm amber for small text and icons. */
const BURGUNDY = "#7d1a2c";
const AMBER = "#ffad4f";
const BLACK = "#070504";
const ORG = "ANGLICAN OLD STUDENTS ASSOCIATION, MAKURDI";
const GOLD_SOFT = ["#ffd98a", "#f2b450", "#fff0c4", "#e39a3a"];

function shadowText(ctx: Ctx, draw: () => void, blur = 12) {
  withState(ctx, () => {
    ctx.shadowColor = "rgba(0,0,0,0.9)";
    ctx.shadowBlur = blur;
    ctx.shadowOffsetY = 3;
    draw();
  });
}

function goldRule(ctx: Ctx, y: number, half = 380) {
  withState(ctx, () => {
    ctx.strokeStyle = "rgba(255,250,240,0.65)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(S / 2 - half, y);
    ctx.lineTo(S / 2 + half, y);
    ctx.stroke();
  });
}

/** Heavy gold "10 YEARS" with a brush "Anniversary" across its lower half. */
function headline(ctx: Ctx, base: number, size: number, scriptSize: number) {
  withState(ctx, () => {
    ctx.textAlign = "center";
    const s = fitText(ctx, "10 YEARS", 900, size, (n) => font(900, n, F.mont));
    ctx.shadowColor = "rgba(0,0,0,0.7)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = brightGold(ctx, 120, base - s, 960, base);
    ctx.fillText("10 YEARS", S / 2, base);
  });
  scriptWord(ctx, "Anniversary", S / 2 + 20, base + scriptSize * 0.52, scriptSize, F.brush, IVORY, 860, -0.07);
}

/** Date + time pills, then the venue line with a pin. */
function facts(ctx: Ctx, y: number, pillSize: number, venueSize: number, venueGap: number) {
  const d = SIXTEENS.days[0];
  pillRow(
    ctx,
    [
      {
        text: `${d.weekday.toUpperCase()} · ${d.day} ${d.monthShort.toUpperCase()} ${d.year}`,
        bg: BURGUNDY,
        fg: IVORY,
        stroke: "rgba(255,250,240,0.85)",
      },
      { text: d.time.replace(/^From\s+/i, "FROM ").toUpperCase(), bg: "rgba(0,0,0,0.55)", fg: IVORY, stroke: IVORY },
    ],
    S / 2,
    y,
    pillSize,
    pillSize * 2.15,
    18,
    960,
  );
  const venue = `${d.venue}, ${d.area}`.toUpperCase();
  shadowText(ctx, () => {
    ctx.textAlign = "left";
    const s = fitText(ctx, venue, 880, venueSize, (n) => font(900, n, F.mont));
    const w = ctx.measureText(venue).width;
    const total = w + s * 1.2;
    const x = S / 2 - total / 2;
    const vy = y + pillSize * 2.15 + venueGap;
    ctx.fillStyle = AMBER;
    iconPin(ctx, x + s * 0.4, vy - s * 0.36, s * 1.05);
    ctx.fillStyle = IVORY;
    ctx.fillText(venue, x + s * 1.2, vy);
  });
}

export async function drawPicnicInfo(ctx: Ctx) {
  const [photo, crest] = await Promise.all([
    loadImage("/photos/picnic-golden.jpg"),
    loadImage("/brand/crest.svg"),
  ]);

  ctx.fillStyle = BLACK;
  ctx.fillRect(0, 0, S, S);
  // sharp golden-hour photo in the upper part, bottle to the right
  drawCover(ctx, photo, 0, 0, S, 760, 0.1, 0.63, 1.25);
  withState(ctx, () => {
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = "#ff9a3c";
    ctx.fillRect(0, 0, S, 760);
  });
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.fillRect(0, 0, S, 760);
  const top = ctx.createLinearGradient(0, 0, 0, 340);
  top.addColorStop(0, "rgba(0,0,0,0.85)");
  top.addColorStop(1, "rgba(0,0,0,0.15)");
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, S, 340);
  const fade = ctx.createLinearGradient(0, 340, 0, 760);
  fade.addColorStop(0, "rgba(7,5,4,0.15)");
  fade.addColorStop(0.55, "rgba(7,5,4,0.75)");
  fade.addColorStop(1, "rgba(7,5,4,1)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 340, S, 422);
  bokeh(ctx, { seed: 31, count: 16, area: [0, 120, S, 420], rMin: 6, rMax: 34, colors: GOLD_SOFT, alpha: 0.22 });
  sparkles(ctx, 8, 10, [80, 300, 920, 240], "#fffaf0", 8);

  centredHeader(
    ctx,
    crest,
    18,
    142,
    ORG,
    25,
    IVORY,
    { text: "SET 2016 PRESENTS", color: AMBER, size: 26, spacing: 7 },
    { size: 50, fill: IVORY },
  );

  headline(ctx, 540, 186, 150);

  facts(ctx, 716, 31, 35, 84);

  shadowText(ctx, () => {
    ctx.textAlign = "center";
    ctx.fillStyle = IVORY;
    ctx.font = font(600, 28, F.mont, true);
    ctx.fillText("Old friends, good food and ten years of stories.", S / 2, 940);
  });
  goldRule(ctx, 976);
  shadowText(ctx, () => {
    ctx.textAlign = "center";
    ctx.fillStyle = AMBER;
    ctx.font = font(800, 24, F.mont);
    spacedText(ctx, SIXTEENS.hashtag.toUpperCase(), S / 2, 1030, 4, "center");
  });

  grain(ctx, 0.045);
}

export async function drawPicnicAttending(ctx: Ctx, input: AttendeeInput) {
  const [photo, crest] = await Promise.all([
    loadImage("/photos/picnic-golden.jpg"),
    loadImage("/brand/crest.svg"),
  ]);

  // golden-hour photo, lightly softened so the bottle and glasses still read,
  // warmed, then a transparent-to-black gradient from top to bottom
  ctx.fillStyle = BLACK;
  ctx.fillRect(0, 0, S, S);
  ctx.drawImage(blurredCover(photo, S, S, 3, 0, 0.95, 1.4), 0, 0);
  withState(ctx, () => {
    ctx.globalCompositeOperation = "saturation";
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, S, S);
  });
  withState(ctx, () => {
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = "#ff9a3c";
    ctx.fillRect(0, 0, S, S);
  });
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.fillRect(0, 0, S, S);
  const fade = ctx.createLinearGradient(0, 0, 0, S);
  fade.addColorStop(0, "rgba(0,0,0,0.05)");
  fade.addColorStop(0.45, "rgba(0,0,0,0.45)");
  fade.addColorStop(0.72, "rgba(0,0,0,0.85)");
  fade.addColorStop(1, "rgba(0,0,0,0.97)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, S, S);
  const head = ctx.createLinearGradient(0, 0, 0, 300);
  head.addColorStop(0, "rgba(0,0,0,0.75)");
  head.addColorStop(0.7, "rgba(0,0,0,0.45)");
  head.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = head;
  ctx.fillRect(0, 0, S, 300);
  bokeh(ctx, { seed: 41, count: 16, area: [0, 160, S, 420], rMin: 6, rMax: 36, colors: GOLD_SOFT, alpha: 0.2 });

  centredHeader(
    ctx,
    crest,
    16,
    118,
    ORG,
    22,
    IVORY,
    { text: "SET 2016 REUNION", color: AMBER, size: 22, spacing: 6 },
    { size: 42, fill: IVORY },
  );

  // centre: round portrait with laurel
  const cx = 540;
  const cy = 446;
  const r = 128;
  const frame = IVORY; // portrait frame in ivory; gold is kept for "10 YEARS" and the name
  laurel(ctx, cx, cy, r + 26, Math.PI * 0.62, Math.PI * 1.34, 24, frame, 11);
  laurel(ctx, cx, cy, r + 26, Math.PI * 0.38, -Math.PI * 0.34, 24, frame, 11);
  withState(ctx, () => {
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 30;
    ctx.fillStyle = frame;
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
      drawCropped(ctx, input.photo, c, cx - r, cy - r, r * 2, r * 2, "#14100b");
    } else {
      placeholderAvatar(ctx, cx - r, cy - r, r * 2, r * 2, "#4a3a28", "rgba(255,250,240,0.3)");
    }
  });

  // sides: a huge gold "10" on the left; "YEARS" + brush "Anniversary" on the right
  const sideW = 330;
  const leftCx = 200;
  const rightCx = 880;
  withState(ctx, () => {
    ctx.textAlign = "center";
    const s = fitText(ctx, "10", sideW, 300, (n) => font(900, n, F.mont));
    const base = cy + s * 0.36;
    ctx.shadowColor = "rgba(0,0,0,0.75)";
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = brightGold(ctx, leftCx - sideW / 2, base - s * 0.72, leftCx + sideW / 2, base);
    ctx.fillText("10", leftCx, base);
  });
  withState(ctx, () => {
    ctx.textAlign = "center";
    const s = fitText(ctx, "YEARS", sideW, 104, (n) => font(900, n, F.mont));
    const base = cy + 4;
    ctx.shadowColor = "rgba(0,0,0,0.75)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = brightGold(ctx, rightCx - sideW / 2, base - s * 0.72, rightCx + sideW / 2, base);
    ctx.fillText("YEARS", rightCx, base);
  });
  scriptWord(ctx, "Anniversary", rightCx + 6, cy + 78, 76, F.brush, IVORY, sideW + 20, -0.07);

  shadowText(ctx, () => {
    ctx.textAlign = "center";
    ctx.fillStyle = IVORY;
    ctx.font = font(900, 48, F.mont);
    spacedText(ctx, "I WILL BE ATTENDING", S / 2, 690, 5, "center");
  }, 16);

  // name pill
  const name = input.name.trim() || "Your Name";
  withState(ctx, () => {
    const s = fitText(ctx, name.toUpperCase(), 820, 42, (n) => font(900, n, F.mont));
    const w = ctx.measureText(name.toUpperCase()).width + 70;
    const h = s * 1.7;
    const y = 722;
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = goldGradient(ctx, S / 2 - w / 2, y, S / 2 + w / 2, y + h);
    ctx.beginPath();
    ctx.roundRect(S / 2 - w / 2, y, w, h, h / 2);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = BLACK;
    ctx.textAlign = "center";
    ctx.fillText(name.toUpperCase(), S / 2, y + h / 2 + s * 0.36);
  });

  facts(ctx, 834, 27, 32, 54);

  shadowText(ctx, () => {
    ctx.textAlign = "center";
    ctx.fillStyle = AMBER;
    ctx.font = font(800, 23, F.mont);
    spacedText(ctx, SIXTEENS.hashtag.toUpperCase(), S / 2, 1046, 4, "center");
  });

  grain(ctx, 0.045);
}
