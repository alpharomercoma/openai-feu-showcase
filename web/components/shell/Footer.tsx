import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-surface-2">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="flex items-center gap-1.5">
          <span className="font-display font-bold text-brand-green-strong">
            FEU Tech
          </span>
          <span>· AI Asset Showcase</span>
        </p>
        <p className="inline-flex items-center gap-1.5">
          <Sparkles className="size-3.5 text-brand-gold" />
          Assets generated with OpenAI Codex
        </p>
        <Link
          href="/"
          className="font-medium text-brand-green-strong hover:underline"
        >
          Back to overview
        </Link>
      </div>
    </footer>
  );
}
