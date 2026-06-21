"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getPrograms, getProjectsByDiscipline } from "@/lib/content";
import { disciplineIcons, programIcons } from "@/components/icons";

function SoonBadge() {
  return (
    <span className="ml-auto rounded-full bg-surface-2 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
      Soon
    </span>
  );
}

export function Sidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const programs = getPrograms();
  const engineering = programs.find((p) => p.id === "engineering");
  const others = programs.filter((p) => p.id !== "engineering");

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 top-[var(--topbar-h)] z-20 bg-ink/30 lg:hidden"
        />
      )}

      <aside
        data-testid="sidebar"
        className={`fixed left-0 top-[var(--topbar-h)] z-30 h-[calc(100dvh-var(--topbar-h))] w-[var(--sidebar-w)] overflow-y-auto border-r border-border bg-surface px-3 py-4 transition-transform duration-200 ${
          open ? "translate-x-0" : "-translate-x-full"
        } lg:sticky lg:translate-x-0`}
      >
        <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
          Programs
        </p>

        {/* Engineering — expanded tree */}
        {engineering && (
          <div className="mb-2">
            <Link
              href={`/programs/${engineering.id}`}
              onClick={onClose}
              className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors hover:bg-brand-green-soft ${
                pathname === `/programs/${engineering.id}`
                  ? "bg-brand-green-soft text-brand-green-strong"
                  : "text-ink"
              }`}
            >
              {(() => {
                const Icon = programIcons[engineering.id];
                return <Icon className="size-4 text-brand-green" />;
              })()}
              {engineering.name}
            </Link>

            <ul className="mt-1 space-y-0.5 pl-3">
              {engineering.disciplines?.map((d) => {
                const Icon = disciplineIcons[d.id];
                const projects = getProjectsByDiscipline("engineering", d.id);
                return (
                  <li key={d.id}>
                    <Link
                      href={`/programs/engineering#${d.id}`}
                      onClick={onClose}
                      className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[13px] font-medium text-ink/80 transition-colors hover:bg-surface-2"
                    >
                      <Icon className="size-3.5 text-muted" />
                      {d.shortName}
                      {projects.length === 0 && <SoonBadge />}
                    </Link>
                    {projects.length > 0 && (
                      <ul className="ml-3 border-l border-border pl-2">
                        {projects.map((p) => {
                          const active = pathname === `/projects/${p.slug}`;
                          return (
                            <li key={p.slug}>
                              <Link
                                href={`/projects/${p.slug}`}
                                onClick={onClose}
                                className={`block rounded-md py-1.5 pl-2.5 pr-2 text-[13px] leading-snug transition-colors ${
                                  active
                                    ? "border-l-2 border-brand-gold bg-brand-green-soft font-medium text-brand-green-strong"
                                    : "text-muted hover:bg-surface-2 hover:text-ink"
                                }`}
                              >
                                {p.title}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Other programs — collapsed rows */}
        <ul className="space-y-0.5 border-t border-border pt-2">
          {others.map((p) => {
            const Icon = programIcons[p.id];
            const active = pathname === `/programs/${p.id}`;
            return (
              <li key={p.id}>
                <Link
                  href={`/programs/${p.id}`}
                  onClick={onClose}
                  className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors hover:bg-brand-green-soft ${
                    active ? "bg-brand-green-soft text-brand-green-strong" : "text-ink"
                  }`}
                >
                  <Icon className="size-4 text-brand-green" />
                  {p.name}
                  <SoonBadge />
                </Link>
              </li>
            );
          })}
        </ul>

        <p className="mt-6 px-2 text-[11px] leading-relaxed text-muted">
          Every asset here was produced from a plain-language prompt with OpenAI
          Codex.
        </p>
      </aside>
    </>
  );
}
