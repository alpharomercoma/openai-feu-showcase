import Image from "next/image";
import type { StateImage } from "@/content/types";

const dotClass: Record<StateImage["tone"], string> = {
  green: "bg-brand-green",
  gold: "bg-brand-gold",
  red: "bg-red-500",
  neutral: "bg-muted",
};

export function StateGallery({ states }: { states: StateImage[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {states.map((s) => (
        <figure
          key={s.key}
          className="overflow-hidden rounded-xl border border-border bg-surface"
        >
          <div className="relative aspect-[3/2] bg-[#0d1f14]">
            <Image
              src={s.src}
              alt={s.alt}
              fill
              sizes="(max-width: 640px) 100vw, 320px"
              className="object-cover"
            />
          </div>
          <figcaption className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-ink">
            <span className={`size-2.5 rounded-full ${dotClass[s.tone]}`} />
            {s.label}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
