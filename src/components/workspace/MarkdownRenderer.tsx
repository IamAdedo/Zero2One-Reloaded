import { renderMarkdown, parseMarkdown } from "@/lib/content/markdown";

export interface MarkdownRendererProps {
  markdown: string;
}

/**
 * Renders lesson markdown as structured React elements (headings, code
 * blocks, lists, links, bold/italic). SSR-safe — no dangerouslySetInnerHTML,
 * no browser APIs.
 */
export function MarkdownRenderer({ markdown }: MarkdownRendererProps) {
  const blocks = parseMarkdown(markdown);
  return <>{renderMarkdown(blocks)}</>;
}
