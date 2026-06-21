"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Search as SearchIcon } from "lucide-react";
import { getLiveProjects, getProgram } from "@/lib/content";

export function Search() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const all = useMemo(() => getLiveProjects(), []);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return all
      .filter(
        (p) =>
          p.title.toLowerCase().includes(s) ||
          p.blurb.toLowerCase().includes(s) ||
          p.tags.some((t) => t.toLowerCase().includes(s)) ||
          (p.discipline ?? "").includes(s),
      )
      .slice(0, 6);
  }, [q, all]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div ref={ref} className="relative">
      <div className="flex items-center gap-2 rounded-lg bg-white/95 px-2.5 py-1.5 text-ink shadow-sm ring-1 ring-black/5 focus-within:ring-2 focus-within:ring-brand-gold">
        <SearchIcon className="size-4 text-muted" aria-hidden />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search assets…"
          aria-label="Search assets"
          className="w-32 bg-transparent text-sm outline-none placeholder:text-muted sm:w-52"
        />
      </div>

      {open && q.trim() !== "" && (
        <ul className="absolute right-0 z-50 mt-2 w-72 overflow-hidden rounded-xl border border-border bg-surface py-1 text-ink shadow-xl">
          {results.length === 0 && (
            <li className="px-3 py-2.5 text-sm text-muted">No matching assets.</li>
          )}
          {results.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/projects/${p.slug}`}
                onClick={() => {
                  setOpen(false);
                  setQ("");
                }}
                className="flex flex-col gap-0.5 px-3 py-2 hover:bg-brand-green-soft"
              >
                <span className="text-sm font-medium leading-tight">{p.title}</span>
                <span className="text-xs text-muted">
                  {getProgram(p.program)?.name}
                  {p.discipline ? ` · ${p.discipline}` : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
