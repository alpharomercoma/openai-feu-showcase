import { Sparkles } from "lucide-react";

export function ComingSoon({
  title = "Assets coming soon",
  description,
}: {
  title?: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-surface-2 px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-brand-green-soft">
        <Sparkles className="size-6 text-brand-green" />
      </span>
      <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
      <p className="max-w-md text-sm leading-relaxed text-muted">{description}</p>
    </div>
  );
}
