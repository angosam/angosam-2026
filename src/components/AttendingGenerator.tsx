"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";

/** Below 1 the whole photo can shrink inside the circle; the gap is filled on the flyer. */
const MIN_ZOOM = 0.4;
import type { ReunionEvent } from "@/lib/events";
import { downloadBlob, exportPng, exportShareJpeg, renderFlyer, shareBlob } from "@/lib/flyer/render";
import type { PixelCrop } from "@/lib/flyer/types";

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "me";
}

export function AttendingGenerator({ event }: { event: ReunionEvent }) {
  const isNational = event.id === "national";
  const [src, setSrc] = useState<string | null>(null);
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<PixelCrop | null>(null);
  const [name, setName] = useState("");
  const [year, setYear] = useState(event.fixedSetYear ?? "");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const preview = useRef<HTMLCanvasElement>(null);
  const token = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);

  // Read the chosen file locally; it never leaves the browser.
  const pick = useCallback((file?: File | null) => {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setSrc((old) => {
        if (old) URL.revokeObjectURL(old);
        return url;
      });
      setPhoto(img);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setArea(null);
    };
    img.src = url;
  }, []);

  useEffect(() => () => void (src && URL.revokeObjectURL(src)), [src]);

  const input = {
    photo,
    crop: area,
    name,
    setYear: isNational ? year : undefined,
  };

  // Live preview at 1080px, dropping stale renders.
  useEffect(() => {
    const t = ++token.current;
    const id = requestAnimationFrame(async () => {
      const off = document.createElement("canvas");
      await renderFlyer(off, event.id, "attending", input, 1080);
      const view = preview.current;
      if (t !== token.current || !view) return;
      view.width = off.width;
      view.height = off.height;
      view.getContext("2d")!.drawImage(off, 0, 0);
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photo, area, name, year, event.id]);

  const ready = Boolean(photo && area && name.trim());
  const filename = `angosam-${isNational ? "national-2026" : "set-2016-10th-anniversary"}-${slug(name)}`;

  async function exportFlyer(share: boolean) {
    if (!ready) return;
    setBusy(true);
    try {
      const canvas = await renderFlyer(document.createElement("canvas"), event.id, "attending", input);
      if (share) {
        const jpg = await exportShareJpeg(canvas);
        const ok = await shareBlob(jpg, `${filename}.jpg`, `I will be attending! ${event.hashtag}`).catch(() => true);
        if (!ok) downloadBlob(await exportPng(canvas), `${filename}.png`);
      } else {
        downloadBlob(await exportPng(canvas), `${filename}.png`);
      }
    } finally {
      setBusy(false);
    }
  }

  const field =
    "w-full rounded-xl bg-card px-4 py-3 text-base text-fg ring-1 ring-line outline-none placeholder:text-muted focus:ring-2 focus:ring-accent";

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
      <div className="space-y-8">
        <Step n={1} title="Add your photo">
          {src ? (
            <div className="space-y-3">
              <div className="relative h-80 overflow-hidden rounded-2xl bg-black/80 ring-1 ring-line">
                <Cropper
                  image={src}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  cropShape="round"
                  showGrid={false}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={(_: Area, px: Area) => setArea(px)}
                  objectFit="contain"
                  minZoom={MIN_ZOOM}
                  maxZoom={4}
                  restrictPosition={false}
                />
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold tracking-widest text-muted uppercase">Zoom</span>
                <input
                  type="range"
                  min={MIN_ZOOM}
                  max={4}
                  step={0.01}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="flex-1"
                  aria-label="Zoom"
                />
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="rounded-full px-4 py-2 text-base font-semibold ring-1 ring-line hover:bg-card"
                >
                  Change photo
                </button>
              </div>
              <p className="text-sm text-muted">Drag to reposition. Slide left to fit more of the photo in the circle, right to zoom in.</p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                pick(e.dataTransfer.files?.[0]);
              }}
              className={`flex h-56 w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed text-center transition ${
                dragging ? "border-label bg-card" : "border-line hover:border-label hover:bg-card"
              }`}
            >
              <span className="grid h-14 w-14 place-items-center rounded-full bg-fill text-2xl text-fg">+</span>
              <span className="font-semibold">Choose a photo</span>
              <span className="text-base text-muted">or drop one here. A clear, front-facing photo works best.</span>
            </button>
          )}
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              pick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </Step>

        <Step n={2} title="Your details">
          <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
            <label className="block">
              <span className="mb-1.5 block text-base font-semibold">Name on flyer</span>
              <input
                className={field}
                value={name}
                maxLength={36}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ada Okafor"
                autoComplete="name"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-base font-semibold">
                Set year {isNational && <span className="font-normal text-muted">(optional)</span>}
              </span>
              <input
                className={`${field} ${!isNational ? "opacity-70" : ""}`}
                value={year}
                inputMode="numeric"
                maxLength={4}
                readOnly={!isNational}
                onChange={(e) => setYear(e.target.value.replace(/\D/g, ""))}
                placeholder="e.g. 2009"
              />
            </label>
          </div>
        </Step>

        <p className="flex items-start gap-2 rounded-xl bg-card p-4 text-base text-muted ring-1 ring-line">
          <span aria-hidden>🔒</span>
          Your photo stays on your device. The flyer is drawn right here in your browser and nothing is uploaded.
        </p>
      </div>

      <div className="lg:sticky lg:top-6 lg:self-start">
        <Step n={3} title="Download & share">
          <canvas
            ref={preview}
            width={1080}
            height={1080}
            className="aspect-square w-full rounded-2xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.55)] ring-1 ring-line"
            aria-label="Flyer preview"
          />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!ready || busy}
              onClick={() => exportFlyer(false)}
              className="rounded-full bg-accent px-6 py-3 text-base font-bold text-accent-fg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-75"
            >
              {busy ? "Preparing…" : "Download my flyer"}
            </button>
            <button
              type="button"
              disabled={!ready || busy}
              onClick={() => exportFlyer(true)}
              className="rounded-full px-6 py-3 text-base font-bold ring-1 ring-line transition hover:bg-card disabled:cursor-not-allowed disabled:opacity-75"
            >
              Share
            </button>
            {!ready && (
              <span className="text-base text-muted">
                {!photo ? "Add a photo" : "Add your name"} to unlock download.
              </span>
            )}
          </div>
        </Step>
      </div>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-4 flex items-center gap-3 text-lg font-bold">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-fill text-base font-bold text-fg">{n}</span>
        {title}
      </h3>
      {children}
    </section>
  );
}
