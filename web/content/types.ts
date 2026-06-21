// Content contracts for the FEU Tech AI-Asset Showcase.
//
// Extensibility is the point: adding a new asset = drop files in a discipline
// folder at the repo root, add one `Project` object to `projects.ts`, and add a
// one-line entry to `scripts/sync-assets.mjs`. Adding a program/discipline = one
// object in `programs.ts`. Nothing else has to change.

export type ProgramId = "engineering" | "it" | "cs" | "mma";

export type DisciplineId = "civil" | "mechanical" | "computer" | "electrical";

export type ProjectStatus = "live" | "coming-soon";

/** Drives the project detail layout: a 3D model vs a flat 2D drawing. */
export type OutputKind = "model-3d" | "drawing-2d";

export interface DownloadFile {
  /** Short label shown on the button, e.g. "STEP", "STL", "GLB", "DXF". */
  label: string;
  /** Filename under public/assets/<slug>/downloads/. */
  file: string;
  /** Human size, e.g. "2.8 MB" (optional). */
  sizeLabel?: string;
}

export interface ImageAsset {
  src: string;
  alt: string;
  caption?: string;
}

/** A behavioural/firmware state shown as a labeled image (e.g. the Arduino LEDs). */
export interface StateImage extends ImageAsset {
  key: string;
  label: string;
  tone: "green" | "gold" | "red" | "neutral";
}

export interface ProjectAssets {
  /** Web path to the GLB (model-3d only). */
  glb?: string;
  /** Render used as the model-viewer poster / card thumbnail (LCP-friendly). */
  poster?: string;
  /** Standard render gallery. */
  images: ImageAsset[];
  /** Optional behavioural states (Arduino green/yellow/red). */
  states?: StateImage[];
  /** Single preview image for drawing-2d outputs (e.g. the floor-plan PNG). */
  previewImage?: string;
  /** Spec markdown web path (rendered as GFM). */
  specMarkdownPath?: string;
  /** Source-code web path (highlighted). */
  sourceCodePath?: string;
  sourceLanguage?: "python" | "c" | "cpp";
  downloads: DownloadFile[];
}

export interface Project {
  id: string;
  /** URL slug, unique site-wide → /projects/<slug>. */
  slug: string;
  title: string;
  program: ProgramId;
  discipline?: DisciplineId;
  status: ProjectStatus;
  outputKind: OutputKind;
  /** One-paragraph summary for cards and detail intro. */
  blurb: string;
  /** The verbatim original prompt — the "input" half of the showcase. */
  prompt: string;
  tags: string[];
  /**
   * Repo-root-relative path to the artifact opened in the full CAD viewer
   * (a `.step` for 3D assemblies, a `.dxf` for 2D drawings). When set, the
   * project shows an "Open in CAD viewer" button (new tab). See lib/viewer.ts.
   */
  viewerFile?: string;
  assets: ProjectAssets;
}

export interface Discipline {
  id: DisciplineId;
  name: string;
  shortName: string;
  blurb: string;
}

export interface Program {
  id: ProgramId;
  name: string;
  shortName: string;
  tagline: string;
  status: ProjectStatus;
  /** Engineering only. */
  disciplines?: Discipline[];
  accent: "green" | "gold";
}
