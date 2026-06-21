import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

// Wrap GFM tables so wide tables scroll inside their box instead of forcing the
// whole page to scroll horizontally on small screens.
const components: Components = {
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
};

// Renders trusted, authored SPEC.md (GitHub-flavoured markdown). react-markdown
// does not render raw HTML by default, so this is safe.
export function SpecMarkdown({ markdown }: { markdown: string }) {
  return (
    <div className="prose-feu prose max-w-none">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
