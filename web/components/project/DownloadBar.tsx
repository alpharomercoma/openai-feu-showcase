import { Download } from "lucide-react";
import type { DownloadFile } from "@/content/types";

export function DownloadBar({
  slug,
  downloads,
}: {
  slug: string;
  downloads: DownloadFile[];
}) {
  if (downloads.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {downloads.map((d) => (
        <a
          key={d.file}
          href={`/assets/${slug}/downloads/${d.file}`}
          download
          className="inline-flex items-center gap-2 rounded-lg border border-brand-green/30 bg-brand-green-soft px-3.5 py-2 text-sm font-semibold text-brand-green-strong transition-colors hover:bg-brand-green hover:text-white"
        >
          <Download className="size-4" />
          {d.label}
          {d.sizeLabel && (
            <span className="font-normal opacity-70">{d.sizeLabel}</span>
          )}
        </a>
      ))}
    </div>
  );
}
