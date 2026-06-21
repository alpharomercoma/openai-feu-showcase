import { programs } from "@/content/programs";
import { projects } from "@/content/projects";
import type {
  DisciplineId,
  Program,
  ProgramId,
  Project,
} from "@/content/types";

export function getPrograms(): Program[] {
  return programs;
}

export function getProgram(id: string): Program | undefined {
  return programs.find((p) => p.id === id);
}

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getAllProjects(): Project[] {
  return projects;
}

export function getLiveProjects(): Project[] {
  return projects.filter((p) => p.status === "live");
}

export function getProjectsByProgram(programId: ProgramId): Project[] {
  return projects.filter((p) => p.program === programId);
}

export function getProjectsByDiscipline(
  programId: ProgramId,
  disciplineId: DisciplineId,
): Project[] {
  return projects.filter(
    (p) => p.program === programId && p.discipline === disciplineId,
  );
}

/** All slugs that should be statically generated (live projects only). */
export function getLiveSlugs(): string[] {
  return getLiveProjects().map((p) => p.slug);
}

/** Count of live assets in a program — used for nav badges / "coming soon". */
export function liveCount(programId: ProgramId): number {
  return getProjectsByProgram(programId).filter((p) => p.status === "live")
    .length;
}
