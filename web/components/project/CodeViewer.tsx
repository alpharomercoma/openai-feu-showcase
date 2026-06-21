"use client";

import { useState } from "react";
import { ChevronDown, FileCode2 } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";

export function CodeViewer({
  html,
  code,
  filename,
  collapsedHeight = 360,
}: {
  html: string;
  code: string;
  filename: string;
  collapsedHeight?: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="code-shell overflow-hidden rounded-xl border border-border">
      <div className="flex items-center justify-between border-b border-white/10 bg-[#0a1810] px-4 py-2">
        <span className="inline-flex items-center gap-2 font-mono text-xs text-white/80">
          <FileCode2 className="size-3.5 text-brand-gold" />
          {filename}
        </span>
        <CopyButton text={code} className="text-white/70 hover:text-white" />
      </div>

      <div
        className="relative"
        style={{ maxHeight: open ? "none" : collapsedHeight, overflow: "hidden" }}
      >
        <div dangerouslySetInnerHTML={{ __html: html }} />
        {!open && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0d1f14] to-transparent" />
        )}
      </div>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-center gap-1.5 border-t border-white/10 bg-[#0a1810] py-2 text-xs font-medium text-white/80 transition-colors hover:text-white"
      >
        {open ? "Collapse" : "Show full source"}
        <ChevronDown
          className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
    </div>
  );
}
