"use client";

import { useEffect, useRef, useState } from "react";
import type { ReunionEvent } from "@/lib/events";
import { canvasToBlob, downloadBlob, renderFlyer, shareBlob } from "@/lib/flyer/render";

export function InfoFlyer({ event }: { event: ReunionEvent }) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const blobRef = useRef<Blob | null>(null);
  const filename = `angosam-${event.id === "national" ? "national-convention-2026" : "set-2016-10th-anniversary"}.jpg`;

  useEffect(() => {
    let alive = true;
    let made: string | null = null;
    (async () => {
      try {
        const canvas = await renderFlyer(document.createElement("canvas"), event.id, "info");
        const blob = await canvasToBlob(canvas, "image/jpeg", 0.92);
        if (!alive) return;
        blobRef.current = blob;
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
          <div className="grid h-full w-full animate-pulse place-items-center bg-card text-sm text-muted">
            {error ? "Could not draw the flyer." : "Designing flyer…"}
          </div>
        )}
      </div>
      <figcaption className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!url}
          onClick={() => blobRef.current && downloadBlob(blobRef.current, filename)}
          className={`rounded-full px-5 py-2.5 text-sm font-bold transition disabled:opacity-50 ${btn}`}
        >
          Download flyer
        </button>
        <button
          type="button"
          disabled={!url}
          onClick={async () => {
            if (!blobRef.current) return;
            const ok = await shareBlob(blobRef.current, filename, `${event.title} ${event.hashtag}`).catch(() => true);
            if (!ok) downloadBlob(blobRef.current, filename);
          }}
          className="rounded-full px-5 py-2.5 text-sm font-bold ring-1 ring-line transition hover:bg-card disabled:opacity-50"
        >
          Share
        </button>
      </figcaption>
    </figure>
  );
}
