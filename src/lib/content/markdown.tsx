/**
 * Zero2One lightweight Markdown → JSX renderer.
 *
 * Handles the subset used in seed lesson content (headings, bold, italic,
 * inline code, fenced code blocks, unordered lists, links, paragraphs,
 * thematic breaks). Dependency-free, pure, and SSR-safe — no runtime HTML
 * parsing, no dangerouslySetInnerHTML. Output is React elements, so it
 * hydrates cleanly and respects the Tailwind token system.
 *
 * Intentionally minimal: if a dialect feature isn't in the seed corpus it
 * isn't implemented here. Extend by adding cases to the inline/block parsers.
 */

import type { ReactNode } from "react";

/** A single parsed block. */
type Block =
  | { type: "heading"; level: 1 | 2 | 3 | 4; text: string }
  | { type: "code"; lang: string; text: string }
  | { type: "list"; items: string[] }
  | { type: "hr" }
  | { type: "paragraph"; text: string };

const FENCE_RE = /^```(\w*)\s*$/;
const HEADING_RE = /^(#{1,4})\s+(.+)$/;
const LIST_RE = /^[-*+]\s+(.+)$/;
const HR_RE = /^(-{3,}|\*{3,}|_{3,})\s*$/;

/** Escape text for safe attribute/text insertion. */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Parse inline markdown into a flat array of React nodes. Supported:
 *   **bold**, *italic*, `inline code`, [link](url), plain text.
 */
function parseInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let remaining = text;
  const tokenRe =
    /(`[^`]+`)|(\[([^\]]+)\]\(([^)]*)\))|(\*\*([^*]+)\*\*)|(\*([^*]+)\*)|([^*`[\]]+)/g;

  while (remaining.length > 0) {
    tokenRe.lastIndex = 0;
    const match = tokenRe.exec(remaining);
    if (!match) {
      nodes.push(remaining);
      break;
    }
    // Any leading text before the first match is literal plain text
    // (e.g. a lone "*" that doesn't form emphasis).
    if (match.index > 0) {
      nodes.push(remaining.slice(0, match.index));
    }
    const [
      full,
      code,
      link,
      linkText,
      linkUrl,
      strong,
      strongText,
      emph,
      emphText,
      plain,
    ] = match;
    if (code !== undefined) {
      nodes.push(
        <code key={nodes.length} className="font-mono text-xs bg-muted p-0.5 rounded">
          {code.slice(1, -1)}
        </code>,
      );
    } else if (link !== undefined) {
      nodes.push(
        <a
          key={nodes.length}
          href={linkUrl}
          className="text-primary underline underline-offset-2 hover:text-primary/80"
        >
          {linkText}
        </a>,
      );
    } else if (strong !== undefined) {
      nodes.push(
        <strong key={nodes.length} className="text-foreground">
          {strongText}
        </strong>,
      );
    } else if (emph !== undefined) {
      nodes.push(
        <em key={nodes.length} className="text-foreground italic">
          {emphText}
        </em>,
      );
    } else if (plain !== undefined) {
      nodes.push(plain);
    }
    remaining = remaining.slice(match.index + full.length);
  }

  return nodes;
}

/** Split raw markdown into blocks. */
export function parseMarkdown(markdown: string): Block[] {
  const blocks: Block[] = [];
  const lines = markdown.split(/\r?\n/);
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block.
    const fence = line.match(FENCE_RE);
    if (fence) {
      const lang = fence[1];
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].match(/^```\s*$/)) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1; // consume closing fence
      blocks.push({ type: "code", lang, text: codeLines.join("\n") });
      continue;
    }

    // Thematic break.
    if (HR_RE.test(line)) {
      blocks.push({ type: "hr" });
      i += 1;
      continue;
    }

    // Heading.
    const h = line.match(HEADING_RE);
    if (h) {
      blocks.push({ type: "heading", level: h[1].length as 1 | 2 | 3 | 4, text: h[2] });
      i += 1;
      continue;
    }

    // List (greedy consecutive list lines).
    if (LIST_RE.test(line)) {
      const items: string[] = [];
      while (i < lines.length && LIST_RE.test(lines[i])) {
        items.push(lines[i].replace(LIST_RE, "$1"));
        i += 1;
      }
      blocks.push({ type: "list", items });
      continue;
    }

    // Paragraph (greedy consecutive non-empty, non-special lines).
    if (line.trim() !== "") {
      const paraLines: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim() !== "" &&
        !HEADING_RE.test(lines[i]) &&
        !FENCE_RE.test(lines[i]) &&
        !HR_RE.test(lines[i]) &&
        !LIST_RE.test(lines[i])
      ) {
        paraLines.push(lines[i]);
        i += 1;
      }
      blocks.push({ type: "paragraph", text: paraLines.join(" ") });
      continue;
    }

    i += 1; // blank line
  }

  return blocks;
}

const HEADING_TAGS: Record<1 | 2 | 3 | 4, string> = {
  1: "h1",
  2: "h2",
  3: "h3",
  4: "h4",
};

/**
 * Render parsed blocks into React elements. Safe for SSR (no browser APIs,
 * no dangerouslySetInnerHTML).
 */
export function renderMarkdown(blocks: readonly Block[]): ReactNode[] {
  return blocks.map((block, idx) => {
    switch (block.type) {
      case "heading": {
        const Tag = HEADING_TAGS[block.level] as React.ElementType;
        const size = { 1: "text-2xl", 2: "text-xl", 3: "text-lg", 4: "text-base" }[block.level];
        return (
          <Tag
            key={`h-${idx}`}
            className={`font-bold tracking-tight ${size} mt-4 mb-2 text-foreground`}
          >
            {parseInline(block.text)}
          </Tag>
        );
      }
      case "code": {
        return (
          <div key={`code-${idx}`} className="mt-4 mb-4 overflow-x-auto">
            <pre
              className="rounded-lg border border-border bg-[#141414] p-4 font-mono text-xs leading-relaxed text-zinc-200"
              data-lang={block.lang}
            >
              <code>{block.text}</code>
            </pre>
            {block.lang && (
              <p key={`lang-${idx}`} className="font-mono text-[10px] text-muted-foreground mb-2">
                {block.lang}
              </p>
            )}
          </div>
        );
      }
      case "list": {
        return (
          <ul key={`list-${idx}`} className="mt-2 mb-4 space-y-1 list-disc pl-6 text-sm text-muted-foreground">
            {block.items.map((item, itemIdx) => (
              <li key={`li-${idx}-${itemIdx}`}>{parseInline(item)}</li>
            ))}
          </ul>
        );
      }
      case "hr": {
        return <hr key={`hr-${idx}`} className="my-4 border-border/40" />;
      }
      case "paragraph": {
        return (
          <p key={`p-${idx}`} className="mt-2 mb-4 text-sm leading-relaxed text-muted-foreground">
            {parseInline(block.text)}
          </p>
        );
      }
    }
  });
}
