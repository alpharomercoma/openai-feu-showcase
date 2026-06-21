import type { Discipline, Project } from "@/content/types";
import { disciplineIcons } from "@/components/icons";
import { ProjectCard } from "./ProjectCard";
import { ComingSoon } from "./ComingSoon";

export function DisciplineSection({
  discipline,
  projects,
}: {
  discipline: Discipline;
  projects: Project[];
}) {
  const Icon = disciplineIcons[discipline.id];
  return (
    <section id={discipline.id} className="scroll-mt-20">
      <div className="mb-5 flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-green-soft">
          <Icon className="size-5 text-brand-green" />
        </span>
        <div>
          <h2 className="font-display text-xl font-bold text-ink">
            {discipline.name}
          </h2>
          <p className="mt-0.5 max-w-2xl text-sm leading-relaxed text-muted">
            {discipline.blurb}
          </p>
        </div>
      </div>

      {projects.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      ) : (
        <ComingSoon
          description={`${discipline.name} assets are on the way. Check back soon to see what a prompt can generate here.`}
        />
      )}
    </section>
  );
}
