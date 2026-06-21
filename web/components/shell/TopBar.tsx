"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sparkles } from "lucide-react";
import { getPrograms } from "@/lib/content";
import { Search } from "./Search";

export function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const pathname = usePathname();
  const programs = getPrograms();

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-[var(--topbar-h)] bg-brand-green text-white shadow-md">
      <div className="flex h-full items-center gap-3 px-4 sm:px-5">
        <button
          type="button"
          onClick={onMenuClick}
          className="grid size-9 place-items-center rounded-md hover:bg-white/10 lg:hidden"
          aria-label="Toggle navigation"
        >
          <Menu className="size-5" />
        </button>

        <Link href="/" className="flex items-baseline gap-1.5 font-display text-xl font-bold tracking-tight">
          FEU<span className="text-brand-gold">Tech</span>
        </Link>
        <span className="hidden text-xs font-medium text-white/70 sm:inline">
          AI Asset Showcase
        </span>

        <nav className="ml-3 hidden items-center gap-1 lg:flex">
          {programs.map((p) => {
            const active = pathname?.startsWith(`/programs/${p.id}`);
            return (
              <Link
                key={p.id}
                href={`/programs/${p.id}`}
                className={`relative rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-white/10 ${
                  active ? "text-white" : "text-white/85"
                }`}
              >
                {p.shortName}
                {active && (
                  <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-brand-gold" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <Search />
          <span className="hidden items-center gap-1.5 rounded-full border border-white/25 px-3 py-1 text-xs font-medium text-white/90 xl:inline-flex">
            <Sparkles className="size-3.5 text-brand-gold" />
            Generated with OpenAI Codex
          </span>
        </div>
      </div>
    </header>
  );
}
