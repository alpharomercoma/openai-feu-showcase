import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/shell/Container";
import { DisciplineSection } from "@/components/program/DisciplineSection";
import { ComingSoon } from "@/components/program/ComingSoon";
import { StatusBadge } from "@/components/program/StatusBadge";
import { programIcons } from "@/components/icons";
import {
  getProgram,
  getPrograms,
  getProjectsByDiscipline,
} from "@/lib/content";

export function generateStaticParams() {
  return getPrograms().map((p) => ({ program: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ program: string }>;
}): Promise<Metadata> {
  const { program } = await params;
  const p = getProgram(program);
  if (!p) return {};
  return { title: p.name, description: p.tagline };
}

export default async function ProgramPage({
  params,
}: {
  params: Promise<{ program: string }>;
}) {
  const { program } = await params;
  const p = getProgram(program);
  if (!p) notFound();

  const Icon = programIcons[p.id];

  return (
    <div className="py-8 sm:py-10">
      <Container>
        <header className="mb-10 border-b border-border pb-8">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-brand-green-soft">
              <Icon className="size-6 text-brand-green" />
            </span>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-3xl font-bold text-ink">
                {p.name}
              </h1>
              <StatusBadge status={p.status} />
            </div>
          </div>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
            {p.tagline}
          </p>
        </header>

        {p.id === "engineering" && p.disciplines ? (
          <div className="space-y-16">
            {p.disciplines.map((d) => (
              <DisciplineSection
                key={d.id}
                discipline={d}
                projects={getProjectsByDiscipline("engineering", d.id)}
              />
            ))}
          </div>
        ) : (
          <ComingSoon
            title={`${p.name} assets coming soon`}
            description={`We're preparing AI-generated assets for ${p.name}. Soon you'll be able to see the prompt and the output side by side, just like in Engineering.`}
          />
        )}
      </Container>
    </div>
  );
}
