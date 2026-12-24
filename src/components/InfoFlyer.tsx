"use client";

import { useEffect, useRef, useState } from "react";
import type { ReunionEvent } from "@/lib/events";
import { canvasToBlob, downloadBlob, exportPng, exportShareJpeg, renderFlyer, shareBlob } from "@/lib/flyer/render";

export function InfoFlyer({ event }: { event: ReunionEvent }) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const base = `angosam-${event.id === "national" ? "national-convention-2026" : "set-2016-10th-anniversary"}`;

  useEffect(() => {
    let alive = true;
    let made: string | null = null;
    (async () => {
      try {
        const canvas = await renderFlyer(document.createElement("canvas"), event.id, "info");
        // on-page preview only; downloads are exported from the full canvas below
        const blob = await canvasToBlob(canvas, "image/jpeg", 0.92);
        if (!alive) return;
        canvasRef.current = canvas;
        made = URL.createObjectURL(blob);
        setUrl(made);
      } catch {
        if (alive) setError(true);
      }
    })();
    return () => {
      alive = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [event.id]);

  const btn = "bg-accent text-accent-fg hover:brightness-110";

  return (
    <figure className="w-full">
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.55)] ring-1 ring-line">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={`${event.title} flyer`} className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full animate-pulse place-items-center bg-card text-base text-muted">
            {error ? "Could not draw the flyer." : "Designing flyer…"}
          </div>
        )}
      </div>
      <figcaption className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!url}
          onClick={async () => canvasRef.current && downloadBlob(await exportPng(canvasRef.current), `${base}.png`)}
          className={`rounded-full px-5 py-2.5 text-base font-bold transition disabled:opacity-75 ${btn}`}
        >
          Download flyer
        </button>
        <button
          type="button"
          disabled={!url}
          onClick={async () => {
            if (!canvasRef.current) return;
            const jpg = await exportShareJpeg(canvasRef.current);
            const ok = await shareBlob(jpg, `${base}.jpg`, `${event.title} ${event.hashtag}`).catch(() => true);
            if (!ok) downloadBlob(await exportPng(canvasRef.current), `${base}.png`);
          }}
          className="rounded-full px-5 py-2.5 text-base font-bold ring-1 ring-line transition hover:bg-card disabled:opacity-75"
        >
          Share
        </button>
      </figcaption>
    </figure>
  );
}
