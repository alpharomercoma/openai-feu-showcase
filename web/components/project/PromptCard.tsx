"use client";

import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";

export function PromptCard({ prompt }: { prompt: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div className="rounded-xl border border-border bg-surface-2 p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
          <Terminal className="size-3.5 text-brand-green" />
          The Prompt
        </span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:text-brand-green-strong"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-brand-green" /> Copied
            </>
          ) : (
            <>
              <Copy className="size-3.5" /> Copy
            </>
          )}
        </button>
      </div>
      <blockquote className="border-l-4 border-brand-gold pl-4 font-mono text-[15px] leading-relaxed text-ink">
        {prompt}
      </blockquote>
    </div>
  );
}
