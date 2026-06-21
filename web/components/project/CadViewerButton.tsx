import { Boxes, ExternalLink } from "lucide-react";
import { cadViewerUrl } from "@/lib/viewer";

// Opens the full CAD viewer (orbit, view presets, explode, part isolation,
// wireframe, clip planes, …) for a project in a new tab. Renders nothing when no
// viewer is configured (NEXT_PUBLIC_CAD_VIEWER_BASE unset) or the project has no
// viewerFile — so it is safe to drop on any project.
export function CadViewerButton({
  viewerFile,
  variant = "primary",
}: {
  viewerFile?: string;
  variant?: "primary" | "compact";
}) {
  const url = cadViewerUrl(viewerFile);
  if (!url) return null;

  if (variant === "compact") {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-green-strong hover:underline"
      >
        <Boxes className="size-4" />
        Open in CAD viewer
        <ExternalLink className="size-3.5" />
      </a>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-green px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-green-strong"
    >
      <Boxes className="size-4" />
      Open in CAD viewer
      <ExternalLink className="size-4" />
    </a>
  );
}
