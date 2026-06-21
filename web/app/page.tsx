import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/shell/Container";
import { CodexCredit } from "@/components/project/CodexCredit";
import { ProjectCard } from "@/components/program/ProjectCard";
import { StatusBadge } from "@/components/program/StatusBadge";
import { Reveal } from "@/components/ui/Reveal";
import { programIcons } from "@/components/icons";
import { getLiveProjects, getPrograms } from "@/lib/content";

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-display text-3xl font-bold text-brand-green-strong">
        {value}
      </p>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

function SectionHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-6">
      <h2 className="font-display text-2xl font-bold text-ink">{title}</h2>
      <p className="mt-1 text-muted">{subtitle}</p>
    </div>
  );
}

export default function HomePage() {
  const live = getLiveProjects();
  const programs = getPrograms();

  return (
    <div className="py-8 sm:py-10">
      <Container>
        {/* Hero */}
        <Reveal>
          <section className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-brand-green-soft via-surface to-surface p-8 sm:p-12">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-green-strong">
              FEU Tech · AI Asset Showcase
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold leading-[1.05] text-ink sm:text-5xl">
              See what a{" "}
              <span className="relative whitespace-nowrap text-brand-green-strong">
                prompt
                <span className="absolute -bottom-1 left-0 h-1 w-full rounded bg-brand-gold" />
              </span>{" "}
              can build.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
              From a single sentence to a buildable engineering asset. Explore CAD
              models, floor plans, and embedded prototypes — each one generated
              from a plain-language prompt with OpenAI Codex.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href="/programs/engineering"
                className="inline-flex items-center gap-2 rounded-lg bg-brand-green px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-green-strong"
              >
                Explore Engineering
                <ArrowRight className="size-4" />
              </Link>
              <CodexCredit />
            </div>
            <div className="mt-9 flex flex-wrap gap-x-10 gap-y-4">
              <Stat value={String(live.length)} label="Live assets" />
              <Stat value={String(programs.length)} label="Programs" />
              <Stat value="1 : 1" label="Prompt to output" />
            </div>
          </section>
        </Reveal>

        {/* Featured assets */}
        <section className="mt-12">
          <SectionHeader
            title="Featured assets"
            subtitle="Open any asset to see the exact prompt that produced it."
          />
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {live.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </section>

        {/* Programs */}
        <section className="mt-14">
          <SectionHeader
            title="Programs"
            subtitle="Engineering is live today — more programs are on the way."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {programs.map((p) => {
              const Icon = programIcons[p.id];
              return (
                <Link
                  key={p.id}
                  href={`/programs/${p.id}`}
                  className="group flex items-start gap-4 rounded-xl border border-border bg-surface p-5 transition-all hover:-translate-y-0.5 hover:border-brand-green/40 hover:shadow-lg"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-green-soft">
                    <Icon className="size-5 text-brand-green" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-semibold text-ink">
                        {p.name}
                      </h3>
                      <StatusBadge status={p.status} />
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {p.tagline}
                    </p>
                  </div>
                  <ArrowRight className="ml-auto size-4 shrink-0 self-center text-muted transition-colors group-hover:text-brand-green" />
                </Link>
              );
            })}
          </div>
        </section>
      </Container>
    </div>
  );
}
