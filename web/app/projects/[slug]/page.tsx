import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Container } from "@/components/shell/Container";
import { PromptCard } from "@/components/project/PromptCard";
import { CodexCredit } from "@/components/project/CodexCredit";
import { DownloadBar } from "@/components/project/DownloadBar";
import { SpecMarkdown } from "@/components/project/SpecMarkdown";
import { CodeBlock } from "@/components/project/CodeBlock";
import { StateGallery } from "@/components/project/StateGallery";
import { ImageGallery } from "@/components/project/ImageGallery";
import { CadViewerButton } from "@/components/project/CadViewerButton";
import ModelViewer from "@/components/viewer/ModelViewer";
import { disciplineIcons } from "@/components/icons";
import { readPublicText } from "@/lib/assets";
import { getLiveSlugs, getProgram, getProject } from "@/lib/content";
import { cadViewerConfigured } from "@/lib/viewer";
import type { DownloadFile } from "@/content/types";

export function generateStaticParams() {
  return getLiveSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  const og = project.assets.poster ?? project.assets.previewImage;
  return {
    title: project.title,
    description: project.blurb,
    openGraph: {
      title: project.title,
      description: project.blurb,
      images: og ? [{ url: og }] : undefined,
    },
  };
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-4 font-display text-lg font-semibold text-ink">
      {children}
    </h2>
  );
}

function PromptBlock({
  prompt,
  viewerFile,
}: {
  prompt: string;
  viewerFile?: string;
}) {
  const showViewer = cadViewerConfigured() && Boolean(viewerFile);
  return (
    <div className="space-y-4">
      <PromptCard prompt={prompt} />
      <div className="flex justify-center">
        <CodexCredit />
      </div>
      {showViewer && (
        <div className="space-y-1.5">
          <CadViewerButton viewerFile={viewerFile} />
          <p className="text-center text-xs text-muted">
            Orbit, explode, isolate parts &amp; wireframe — opens in a new tab.
          </p>
        </div>
      )}
    </div>
  );
}

function DownloadsCard({
  slug,
  downloads,
}: {
  slug: string;
  downloads: DownloadFile[];
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
        Downloads
      </h3>
      <DownloadBar slug={slug} downloads={downloads} />
    </div>
  );
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const program = getProgram(project.program);
  const discipline = program?.disciplines?.find(
    (d) => d.id === project.discipline,
  );
  const DisciplineIcon = project.discipline
    ? disciplineIcons[project.discipline]
    : null;

  const is3d = project.outputKind === "model-3d";
  const { glb, poster, previewImage, images, states, downloads } =
    project.assets;
  const hasDownloads = downloads.length > 0;

  const specMarkdown = project.assets.specMarkdownPath
    ? await readPublicText(project.assets.specMarkdownPath)
    : null;
  const sourceCode = project.assets.sourceCodePath
    ? await readPublicText(project.assets.sourceCodePath)
    : null;

  return (
    <div className="py-8 sm:py-10">
      <Container>
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
          <Link href="/" className="hover:text-brand-green-strong">
            Home
          </Link>
          <ChevronRight className="size-3.5" />
          {program && (
            <Link
              href={`/programs/${program.id}`}
              className="hover:text-brand-green-strong"
            >
              {program.name}
            </Link>
          )}
          {discipline && (
            <>
              <ChevronRight className="size-3.5" />
              <Link
                href={`/programs/${program?.id}#${discipline.id}`}
                className="inline-flex items-center gap-1 hover:text-brand-green-strong"
              >
                {DisciplineIcon && <DisciplineIcon className="size-3.5" />}
                {discipline.name}
              </Link>
            </>
          )}
        </nav>

        {/* Title */}
        <header className="mt-4">
          <h1 className="font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
            {project.title}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted sm:text-lg">
            {project.blurb}
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.tags.map((t) => (
              <span
                key={t}
                className="rounded-md bg-brand-green-soft px-2 py-0.5 text-xs font-medium text-brand-green-strong"
              >
                {t}
              </span>
            ))}
          </div>
        </header>

        {/* Output + prompt rail */}
        <div className="mt-8 lg:grid lg:grid-cols-3 lg:gap-8">
          {/* Prompt — mobile only, right after the title (prompt → output) */}
          <div className="mb-10 lg:hidden" data-testid="prompt-mobile">
            <PromptBlock prompt={project.prompt} viewerFile={project.viewerFile} />
          </div>

          {/* Output (dominant) */}
          <div className="space-y-12 lg:col-span-2" data-testid="output">
            <div>
              {is3d && glb ? (
                <ModelViewer src={glb} poster={poster} alt={project.title} />
              ) : previewImage ? (
                <div className="overflow-hidden rounded-xl border border-border bg-white p-2 sm:p-3">
                  <div className="relative mx-auto aspect-[4/3] w-full">
                    <Image
                      src={previewImage}
                      alt={project.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 760px"
                      className="object-contain"
                      priority
                    />
                  </div>
                </div>
              ) : null}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
                <p className="text-xs text-muted">
                  {is3d
                    ? "Interactive 3D model — drag to orbit, scroll to zoom."
                    : "2D CAD drawing — download the DXF for full-precision geometry."}
                </p>
                <CadViewerButton viewerFile={project.viewerFile} variant="compact" />
              </div>
            </div>

            {states && states.length > 0 && (
              <section>
                <SectionLabel>Firmware behaviour</SectionLabel>
                <p className="-mt-2 mb-4 text-sm text-muted">
                  The same model under each distance reading — the LED and buzzer
                  respond exactly like the running code.
                </p>
                <StateGallery states={states} />
              </section>
            )}

            {is3d && images.length > 0 && (
              <section>
                <SectionLabel>Renders</SectionLabel>
                <ImageGallery images={images} />
              </section>
            )}

            {specMarkdown && (
              <section>
                <SectionLabel>Specification</SectionLabel>
                <div className="rounded-xl border border-border bg-surface p-4 sm:p-6">
                  <SpecMarkdown markdown={specMarkdown} />
                </div>
              </section>
            )}

            {sourceCode && (
              <section>
                <SectionLabel>How it was generated</SectionLabel>
                <p className="-mt-2 mb-4 text-sm text-muted">
                  The prompt produced this parametric generator — the literal
                  source of the model above.
                </p>
                <CodeBlock
                  code={sourceCode}
                  lang={project.assets.sourceLanguage ?? "python"}
                  filename="source.py"
                />
              </section>
            )}

            {/* Downloads — mobile only, after the output */}
            {hasDownloads && (
              <div className="lg:hidden" data-testid="downloads-mobile">
                <DownloadsCard slug={project.slug} downloads={downloads} />
              </div>
            )}
          </div>

          {/* Prompt + downloads rail — desktop only */}
          <aside className="hidden lg:block lg:sticky lg:top-[calc(var(--topbar-h)+1.5rem)] lg:self-start">
            <div className="space-y-5">
              <PromptBlock prompt={project.prompt} viewerFile={project.viewerFile} />
              {hasDownloads && (
                <DownloadsCard slug={project.slug} downloads={downloads} />
              )}
            </div>
          </aside>
        </div>
      </Container>
    </div>
  );
}
