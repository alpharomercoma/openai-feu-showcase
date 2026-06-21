import {
  Building2,
  CircuitBoard,
  Cog,
  DraftingCompass,
  Palette,
  Server,
  Code,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { DisciplineId, ProgramId } from "@/content/types";

export const programIcons: Record<ProgramId, LucideIcon> = {
  engineering: DraftingCompass,
  it: Server,
  cs: Code,
  mma: Palette,
};

export const disciplineIcons: Record<DisciplineId, LucideIcon> = {
  civil: Building2,
  mechanical: Cog,
  computer: CircuitBoard,
  electrical: Zap,
};
