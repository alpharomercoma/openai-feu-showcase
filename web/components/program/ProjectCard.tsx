import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Box, DraftingCompass } from "lucide-react";
import type { Project } from "@/content/types";

export function ProjectCard({ project }: { project: Project }) {
  const img =
    project.assets.poster ??
    project.assets.previewImage ??
    project.assets.images[0]?.src;
  const is3d = project.outputKind === "model-3d";
  const OutputIcon = is3d ? Box : DraftingCompass;

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-all duration-200 hover:-translate-y-1 hover:border-brand-green/40 hover:shadow-xl"
    >
      <div className="relative aspect-[3/2] overflow-hidden bg-surface-2">
        {img && (
          <Image
            src={img}
            alt={project.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        )}
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-surface/90 px-2.5 py-1 text-[11px] font-semibold text-ink shadow-sm backdrop-blur">
          <OutputIcon className="size-3.5 text-brand-green" />
          {is3d ? "3D Model" : "2D Drawing"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-base font-semibold leading-snug text-ink">
            {project.title}
          </h3>
          <ArrowUpRight className="size-4 shrink-0 text-muted transition-colors group-hover:text-brand-green" />
        </div>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
          {project.blurb}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.tags.slice(0, 3).map((t) => (
            <span
              key={t}
              className="rounded-md bg-brand-green-soft px-2 py-0.5 text-[11px] font-medium text-brand-green-strong"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
