import { ArrowRight, Sparkles } from "lucide-react";

export function CodexCredit() {
  return (
    <div className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted">
      <span className="text-ink">Prompt</span>
      <ArrowRight className="size-3.5 text-brand-green" />
      <span className="inline-flex items-center gap-1 font-semibold text-brand-green-strong">
        <Sparkles className="size-3.5 text-brand-gold" />
        OpenAI Codex
      </span>
      <ArrowRight className="size-3.5 text-brand-green" />
      <span className="text-ink">Output</span>
    </div>
  );
}
