import type { ReunionEvent } from "@/lib/events";
import { S, ensureFonts } from "./draw";
import { drawNationalAttending, drawNationalInfo } from "./national";
import { drawPicnicAttending, drawPicnicInfo } from "./picnic";
import type { AttendeeInput } from "./types";

export type FlyerKind = "info" | "attending";

/** Output resolution: 2160 x 2160 (square, crisp on any phone). */
export const OUTPUT = 2160;

export async function renderFlyer(
  canvas: HTMLCanvasElement,
  eventId: ReunionEvent["id"],
  kind: FlyerKind,
  input?: AttendeeInput,
  size = OUTPUT,
) {
  await ensureFonts();
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(size / S, 0, 0, size / S, 0, 0);
  ctx.imageSmoothingQuality = "high";
  ctx.textBaseline = "alphabetic";
  const data = input ?? { name: "" };
  if (eventId === "national") {
    if (kind === "info") await drawNationalInfo(ctx);
    else await drawNationalAttending(ctx, data);
  } else {
    if (kind === "info") await drawPicnicInfo(ctx);
    else await drawPicnicAttending(ctx, data);
  }
  return canvas;
}

export function canvasToBlob(canvas: HTMLCanvasElement, type = "image/png", quality?: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Export failed"))), type, quality),
  );
}

/** Download: lossless PNG at full 2160 px, so text edges and colours stay exact. */
export const exportPng = (canvas: HTMLCanvasElement) => canvasToBlob(canvas, "image/png");
/** Share: near-lossless JPEG; chat apps recompress anyway and this keeps sends quick. */
export const exportShareJpeg = (canvas: HTMLCanvasElement) => canvasToBlob(canvas, "image/jpeg", 0.97);

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function shareBlob(blob: Blob, filename: string, text: string) {
  const file = new File([blob], filename, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], text });
    return true;
  }
  return false;
}
