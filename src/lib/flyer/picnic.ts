import { SIXTEENS } from "@/lib/events";
import { F } from "@/lib/fonts";
import {
  S,
  type Ctx,
  blurredCover,
  drawCover,
  fitText,
  font,
  goldGradient,
  grain,
  loadImage,
  lockup,
  placeholderAvatar,
  rgba,
  spacedText,
  withState,
} from "./draw";
import type { AttendeeInput } from "./types";

/* Golden hour, editorial: warm photography under a black gradient, bright
 * ivory type and rich gold. Serif/italic is kept for big headline words only;
 * every fact (name, date, time, venue) is bold sans. */
const IVORY = "#fffaf0";
const GOLD = "#f2c75c";
const NIGHT = "#060503";
const INK = "#060503";

function shadowed(ctx: Ctx, draw: () => void, blur = 14) {
  withState(ctx, () => {
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = blur;
    ctx.shadowOffsetY = 3;
    draw();
  });
}

function hairFrame(ctx: Ctx, inset = 30) {
  withState(ctx, () => {
    ctx.strokeStyle = rgba(GOLD, 0.75);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(inset, inset, S - inset * 2, S - inset * 2);
  });
}

function rule(ctx: Ctx, x: number, y: number, w: number) {
  withState(ctx, () => {
    ctx.strokeStyle = goldGradient(ctx, x, y, x + w, y);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.stroke();
  });
}

/** Three-column Date / Time / Venue band along the bottom. */
function detailBand(ctx: Ctx, y: number, h: number) {
  const d = SIXTEENS.days[0];
  withState(ctx, () => {
    ctx.fillStyle = rgba(NIGHT, 0.86);
    ctx.fillRect(30, y, S - 60, h);
    ctx.strokeStyle = goldGradient(ctx, 30, y, S - 30, y);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(30, y);
    ctx.lineTo(S - 30, y);
    ctx.stroke();
  });
  const cols: [string, string, string][] = [
    ["DATE", `${d.day} ${d.monthShort} ${d.year}`.toUpperCase(), d.weekday],
    ["TIME", d.time.replace(/^From\s+/i, "").toUpperCase(), "Start time"],
    ["VENUE", d.venue.toUpperCase(), d.area],
  ];
  const x0 = 30;
  const cw = (S - 60) / 3;
  cols.forEach(([label, big, small], i) => {
    const cx = x0 + cw * i + cw / 2;
    if (i > 0) {
      withState(ctx, () => {
        ctx.strokeStyle = rgba(GOLD, 0.45);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x0 + cw * i, y + 26);
        ctx.lineTo(x0 + cw * i, y + h - 26);
        ctx.stroke();
      });
    }
    ctx.textAlign = "center";
    ctx.fillStyle = GOLD;
    ctx.font = font(800, 19, F.mont);
    spacedText(ctx, label, cx, y + 44, 5, "center");
    ctx.fillStyle = IVORY;
    fitText(ctx, big, cw - 28, 40, (s) => font(800, s, F.mont));
    ctx.fillText(big, cx, y + 98);
    ctx.fillStyle = IVORY;
    fitText(ctx, small, cw - 28, 27, (s) => font(700, s, F.mont));
    ctx.fillText(small, cx, y + 140);
  });
}

function footer(ctx: Ctx, left: string) {
  ctx.textAlign = "left";
  ctx.fillStyle = rgba(IVORY, 0.85);
  ctx.font = font(800, 17, F.mont);
  spacedText(ctx, left, 64, 1024, 2.5);
  ctx.fillStyle = GOLD;
  ctx.font = font(800, 20, F.mont);
  ctx.textAlign = "right";
  ctx.fillText(SIXTEENS.hashtag.toUpperCase(), 1016, 1024);
  ctx.textAlign = "left";
}

export async function drawPicnicInfo(ctx: Ctx) {
  const [photo, crest] = await Promise.all([
    loadImage("/photos/picnic-golden.jpg"),
    loadImage("/brand/crest.svg"),
  ]);

  // full-bleed photo, bottle pushed to the right
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, S, S);
  drawCover(ctx, photo, 0, 0, S, S, 0.02, 0.76, 1.4);
  withState(ctx, () => {
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = "#ff9a3c";
    ctx.fillRect(0, 0, S, S);
  });
  // left and bottom shade so the type sits on calm, dark ground
  // black gradient overlay: solid behind the type, clear over the bottle
  const left = ctx.createLinearGradient(0, 0, 820, 0);
  left.addColorStop(0, "rgba(0,0,0,0.94)");
  left.addColorStop(0.5, "rgba(0,0,0,0.78)");
  left.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = left;
  ctx.fillRect(0, 0, S, S);
  const top = ctx.createLinearGradient(0, 0, 0, 300);
  top.addColorStop(0, "rgba(0,0,0,0.7)");
  top.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, S, 300);
  const bottom = ctx.createLinearGradient(0, 640, 0, S);
  bottom.addColorStop(0, "rgba(0,0,0,0)");
  bottom.addColorStop(1, "rgba(0,0,0,0.92)");
  ctx.fillStyle = bottom;
  ctx.fillRect(0, 640, S, S - 640);

  hairFrame(ctx);

  lockup(ctx, crest, 60, 56, 136, {
    nameSize: 58,
    name: IVORY,
    lines: [
      { text: "ANGLICAN OLD STUDENTS", color: GOLD },
      { text: "ASSOCIATION, MAKURDI", color: GOLD },
    ],
    subSize: 27,
    shadow: true,
  });

  shadowed(ctx, () => {
    ctx.fillStyle = GOLD;
    ctx.font = font(800, 24, F.mont);
    spacedText(ctx, "SET OF 2016  ·  A DECADE ON", 66, 258, 4);
  });

  // "10" with a balanced stack beside it: "Years" and "ANNIVERSARY" share one
  // width and are centred on the numeral's height, split by a gold rule.
  const base = 536;
  let tenW = 0;
  shadowed(ctx, () => {
    ctx.font = font(700, 300, F.playfair);
    tenW = ctx.measureText("10").width;
    ctx.fillStyle = goldGradient(ctx, 60, 300, 60 + tenW, 540);
    ctx.fillText("10", 52, base);
  }, 24);
  const capH = 300 * 0.71;
  const sx = 52 + tenW + 34;
  withState(ctx, () => {
    ctx.strokeStyle = goldGradient(ctx, sx - 16, base - capH, sx - 16, base);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx - 16, base - capH + 10);
    ctx.lineTo(sx - 16, base - 4);
    ctx.stroke();
  });
  shadowed(ctx, () => {
    ctx.font = font(400, 118, F.playfair, true);
    const yw = ctx.measureText("Years").width;
    ctx.font = font(800, 30, F.mont);
    const natural = ctx.measureText("ANNIVERSARY").width;
    const spacing = Math.max(2, (yw - natural) / 10);
    const blockH = 86 + 30 + 22;
    const top = base - capH + (capH - blockH) / 2;
    ctx.fillStyle = IVORY;
    ctx.font = font(400, 118, F.playfair, true);
    ctx.fillText("Years", sx, top + 86);
    ctx.fillStyle = GOLD;
    ctx.font = font(800, 30, F.mont);
    spacedText(ctx, "ANNIVERSARY", sx + 4, top + 86 + 30 + 22, spacing);
  });

  rule(ctx, 66, 582, 120);
  shadowed(ctx, () => {
    ctx.fillStyle = IVORY;
    ctx.font = font(400, 86, F.playfair, true);
    ctx.fillText("The Reunion", 60, 666);
    ctx.fillStyle = IVORY;
    ctx.font = font(700, 29, F.mont);
    ctx.fillText("Old friends, good food", 66, 718);
    ctx.fillText("and ten years of stories.", 66, 756);
  });

  detailBand(ctx, 800, 184);
  footer(ctx, "ANGOSAM  ·  SET 2016 REUNION");
  grain(ctx, 0.045);
}

/** Arch-topped rectangle path. */
function archPath(ctx: Ctx, x: number, y: number, w: number, h: number) {
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

export async function drawPicnicAttending(ctx: Ctx, input: AttendeeInput) {
  const [photo, crest] = await Promise.all([
    loadImage("/photos/picnic-golden.jpg"),
    loadImage("/brand/crest.svg"),
  ]);

  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, S, S);
  ctx.drawImage(blurredCover(photo, S, S, 10, 0.3, 0.6, 1.2), 0, 0);
  // drain the green out of the grass, then warm it back to amber
  withState(ctx, () => {
    ctx.globalCompositeOperation = "saturation";
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, S, S);
  });
  withState(ctx, () => {
    ctx.globalCompositeOperation = "color";
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = "#b8842e";
    ctx.fillRect(0, 0, S, S);
  });
  withState(ctx, () => {
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = "#ff9a3c";
    ctx.fillRect(0, 0, S, S);
  });
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(0, 0, S, S);
  const left = ctx.createLinearGradient(0, 0, 640, 0);
  left.addColorStop(0, "rgba(0,0,0,0.75)");
  left.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = left;
  ctx.fillRect(0, 0, S, S);

  const topShade = ctx.createLinearGradient(0, 0, 0, 360);
  topShade.addColorStop(0, "rgba(0,0,0,0.75)");
  topShade.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = topShade;
  ctx.fillRect(0, 0, S, 360);

  hairFrame(ctx);

  lockup(ctx, crest, 60, 56, 128, {
    nameSize: 54,
    name: IVORY,
    lines: [
      { text: "ANGLICAN OLD STUDENTS", color: GOLD },
      { text: "ASSOCIATION, MAKURDI", color: GOLD },
    ],
    subSize: 25,
    shadow: true,
  });

  // arched portrait
  const aw = 380;
  const ah = 475;
  const ax = 628;
  const ay = 236;
  withState(ctx, () => {
    ctx.strokeStyle = goldGradient(ctx, ax, ay, ax + aw, ay + ah);
    ctx.lineWidth = 2;
    archPath(ctx, ax - 16, ay - 16, aw + 32, ah + 32);
    ctx.stroke();
  });
  withState(ctx, () => {
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = "#2a1f14";
    archPath(ctx, ax, ay, aw, ah);
    ctx.fill();
  });
  withState(ctx, () => {
    archPath(ctx, ax, ay, aw, ah);
    ctx.clip();
    if (input.photo && input.crop) {
      const c = input.crop;
      ctx.drawImage(input.photo, c.x, c.y, c.width, c.height, ax, ay, aw, ah);
    } else {
      placeholderAvatar(ctx, ax, ay, aw, ah, "#4a3a28", "rgba(251,244,230,0.3)");
    }
  });

  // copy: italic serif for the headline words only
  shadowed(ctx, () => {
    ctx.fillStyle = IVORY;
    ctx.font = font(400, 80, F.playfair, true);
    ctx.fillText("I will be", 62, 320);
    fitText(ctx, "ATTENDING", 520, 64, (s) => font(800, s, F.mont), 30, 6);
    ctx.fillStyle = goldGradient(ctx, 62, 350, 560, 410);
    spacedText(ctx, "ATTENDING", 64, 400, 6);
  }, 18);
  rule(ctx, 66, 446, 120);
  shadowed(ctx, () => {
    ctx.fillStyle = GOLD;
    ctx.font = font(800, 25, F.mont);
    spacedText(ctx, "SET 2016  ·  10TH ANNIVERSARY", 66, 498, 2);
  });

  const name = input.name.trim() || "Your Name";
  shadowed(ctx, () => {
    ctx.fillStyle = IVORY;
    ctx.font = font(800, 22, F.mont);
    spacedText(ctx, "SEE YOU THERE,", 66, 610, 3);
    const size = fitText(ctx, name, 540, 66, (s) => font(800, s, F.mont));
    const words = name.split(/\s+/);
    if (size < 50 && words.length > 1) {
      // long name: two big lines instead of one small one
      let best = 1;
      let bestW = Infinity;
      for (let k = 1; k < words.length; k++) {
        ctx.font = font(800, 56, F.mont);
        const w = Math.max(
          ctx.measureText(words.slice(0, k).join(" ")).width,
          ctx.measureText(words.slice(k).join(" ")).width,
        );
        if (w < bestW) {
          bestW = w;
          best = k;
        }
      }
      const l1 = words.slice(0, best).join(" ");
      const l2 = words.slice(best).join(" ");
      const longer = ctx.measureText(l1).width > ctx.measureText(l2).width ? l1 : l2;
      fitText(ctx, longer, 540, 56, (s) => font(800, s, F.mont));
      ctx.fillText(l1, 62, 668);
      ctx.fillText(l2, 62, 730);
    } else {
      ctx.fillText(name, 62, 680);
    }
  }, 16);

  detailBand(ctx, 800, 184);
  footer(ctx, "ANGOSAM  ·  SET 2016 REUNION");
  grain(ctx, 0.045);
}
