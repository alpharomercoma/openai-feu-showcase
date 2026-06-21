import { codeToHtml } from "shiki";
import { CodeViewer } from "./CodeViewer";

// Server Component: highlights trusted, build-time source code (our committed CAD
// generators) with Shiki, then hands the HTML + raw text to a client viewer for
// collapse/copy. Shiki escapes code content, so the output HTML is safe.
export async function CodeBlock({
  code,
  lang,
  filename,
}: {
  code: string;
  lang: "python" | "c" | "cpp";
  filename: string;
}) {
  const html = await codeToHtml(code, {
    lang,
    theme: "github-dark",
    colorReplacements: { "#24292e": "#0d1f14" },
  });
  return <CodeViewer html={html} code={code} filename={filename} />;
}
