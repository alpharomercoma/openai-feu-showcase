"use client";

import { useState, type ReactNode } from "react";
import { TopBar } from "./TopBar";
import { Sidebar } from "./Sidebar";

export function ConsoleShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TopBar onMenuClick={() => setOpen((v) => !v)} />
      <div className="flex pt-[var(--topbar-h)]">
        <Sidebar open={open} onClose={() => setOpen(false)} />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </>
  );
}
