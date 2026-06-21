"use client";

import { useEffect, useRef, useState } from "react";
import { Move3d } from "lucide-react";

export default function ModelViewerClient({
  src,
  poster,
  alt,
}: {
  src: string;
  poster?: string;
  alt: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(1);

  // Load the web component on the client only (it touches window/customElements).
  useEffect(() => {
    let active = true;
    import("@google/model-viewer").then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Drive the brand progress bar from the element's load progress.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onProgress = (e: Event) => {
      const detail = (e as CustomEvent<{ totalProgress: number }>).detail;
      setProgress(detail?.totalProgress ?? 1);
    };
    el.addEventListener("progress", onProgress);
    return () => el.removeEventListener("progress", onProgress);
  }, [ready]);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-border bg-[#0d1f14]">
      {ready && (
        <model-viewer
          ref={ref}
          src={src}
          poster={poster}
          alt={alt}
          camera-controls
          auto-rotate
          auto-rotate-delay={250}
          rotation-per-second="18deg"
          shadow-intensity="1"
          exposure="1.05"
          interaction-prompt="auto"
          touch-action="pan-y"
          loading="eager"
          style={{
            width: "100%",
            height: "min(68vh, 560px)",
            backgroundColor: "#0d1f14",
          }}
        >
          <div
            slot="progress-bar"
            className="mv-progress"
            style={{
              transform: `scaleX(${progress})`,
              opacity: progress < 1 ? 1 : 0,
            }}
          />
        </model-viewer>
      )}

      {!ready && (
        <div className="grid h-[min(68vh,560px)] w-full place-items-center text-white/60">
          <span className="animate-pulse text-sm">Loading 3D model…</span>
        </div>
      )}

      <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur">
        <Move3d className="size-3.5 text-brand-gold" />
        Drag to orbit · scroll to zoom
      </span>
    </div>
  );
}
