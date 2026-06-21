import type { ProjectStatus } from "@/content/types";

export function StatusBadge({ status }: { status: ProjectStatus }) {
  if (status === "live") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-green px-2.5 py-0.5 text-xs font-semibold text-white">
        <span className="size-1.5 rounded-full bg-brand-gold" />
        Live
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-surface-2 px-2.5 py-0.5 text-xs font-semibold text-muted">
      Coming soon
    </span>
  );
}
