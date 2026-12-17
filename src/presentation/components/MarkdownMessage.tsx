import React from 'react';

export interface MarkdownMessageProps {
  content: string;
  inverted?: boolean;
  isStreaming?: boolean;
  className?: string;
  onKanjiClick?: (kanjiChar: string) => void;
}

const KANJI_CHAR_REGEX = /[\u4e00-\u9fff\u3400-\u4dbf]/;

function renderTextWithOptionalKanjiTap(
  text: string,
  inverted: boolean,
  keyPrefix: string,
  onKanjiClick?: (kanjiChar: string) => void
): React.ReactNode {
  if (!onKanjiClick || !KANJI_CHAR_REGEX.test(text)) {
    return text;
  }

  const chars = Array.from(text);
  const out: React.ReactNode[] = [];
  let buffer = '';

  chars.forEach((ch, idx) => {
    if (KANJI_CHAR_REGEX.test(ch)) {
      if (buffer) {
        out.push(buffer);
        buffer = '';
      }
      out.push(
        <button
          key={`${keyPrefix}-k-${idx}`}
          type="button"
          data-testid="aitutor-kanji-tap"
          data-kanji={ch}
          onClick={(e) => {
            e.stopPropagation();
            onKanjiClick(ch);
          }}
          title={`Inspect Kanji 「${ch}」 (Stroke Order & Meaning)`}
          className={`inline font-japanese underline decoration-dotted underline-offset-4 rounded px-0.5 cursor-pointer transition-colors ${
            inverted
              ? 'decoration-primary-foreground/60 hover:bg-primary-foreground/20'
              : 'decoration-[var(--tone-indigo-border)] hover:text-[var(--tone-indigo-fg)] hover:bg-[var(--tone-indigo-bg)]'
          }`}
        >
          {ch}
        </button>
      );
    } else {
      buffer += ch;
    }
  });

  if (buffer) {
    out.push(buffer);
  }
  return out;
}

/**
 * Renders inline Markdown (**bold**, __bold__, `code`, *italic*) without leaking raw ** markers.
 */
function renderInlineMarkdown(
  text: string,
  inverted: boolean,
  keyPrefix: string,
  onKanjiClick?: (kanjiChar: string) => void
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex = /(\*\*[^*\n]+?\*\*|__[^_\n]+?__|`[^`\n]+?`|\*[^*\n]+?\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        renderTextWithOptionalKanjiTap(
          text.slice(lastIndex, match.index),
          inverted,
          `${keyPrefix}-p-${idx}`,
          onKanjiClick
        )
      );
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong
          key={key}
          className={`font-semibold ${inverted ? 'text-primary-foreground' : 'text-foreground'}`}
        >
          {renderTextWithOptionalKanjiTap(token.slice(2, -2), inverted, `${key}-b`, onKanjiClick)}
        </strong>
      );
    } else if (token.startsWith('__') && token.endsWith('__')) {
      nodes.push(
        <strong
          key={key}
          className={`font-semibold ${inverted ? 'text-primary-foreground' : 'text-foreground'}`}
        >
          {renderTextWithOptionalKanjiTap(token.slice(2, -2), inverted, `${key}-u`, onKanjiClick)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className={`px-1.5 py-0.5 rounded font-mono text-[0.875em] ${
            inverted
              ? 'bg-primary-foreground/15 text-primary-foreground border border-primary-foreground/20'
              : 'bg-[var(--surface-subtle)] text-foreground border border-border'
          }`}
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic">
          {renderTextWithOptionalKanjiTap(token.slice(1, -1), inverted, `${key}-i`, onKanjiClick)}
        </em>
      );
    } else {
      nodes.push(token);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(
      renderTextWithOptionalKanjiTap(
        text.slice(lastIndex),
        inverted,
        `${keyPrefix}-t`,
        onKanjiClick
      )
    );
  }

  return nodes;
}

/**
 * Lightweight, XSS-safe Markdown renderer tailored for AI Tutor explanations
 * (supports headings, bullet/numbered lists, bold, inline code, blockquotes, and fenced code blocks).
 */
export const MarkdownMessage: React.FC<MarkdownMessageProps> = ({
  content,
  inverted = false,
  isStreaming = false,
  className = '',
  onKanjiClick,
}) => {
  const blocks: React.ReactNode[] = [];
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Skip empty blank lines (spacing comes from block margins)
    if (!trimmed) {
      i += 1;
      continue;
    }

    // 1. Fenced Code Block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim().startsWith('```')) {
        i += 1;
      }
      blocks.push(
        <pre
          key={`b-${blockKey++}`}
          className={`my-2 p-3 rounded-xl overflow-x-auto text-sm font-mono border ${
            inverted
              ? 'bg-black/25 border-primary-foreground/20 text-primary-foreground'
              : 'bg-[var(--surface-subtle)] border-border text-foreground'
          }`}
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // 2. Headings (#, ##, ###, ####)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2];
      const sizeClass =
        level === 1
          ? 'text-[19px] font-bold mt-3 mb-1.5'
          : level === 2
          ? 'text-[18px] font-bold mt-2.5 mb-1'
          : 'text-[17px] font-semibold mt-2 mb-1';
      blocks.push(
        <h3
          key={`b-${blockKey++}`}
          className={`${sizeClass} ${
            inverted ? 'text-primary-foreground' : 'text-foreground'
          } leading-[1.5]`}
        >
          {renderInlineMarkdown(headingText, inverted, `h-${blockKey}`, onKanjiClick)}
        </h3>
      );
      i += 1;
      continue;
    }

    // 3. Horizontal Rule
    if (/^(\*{3,}|-{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(
        <hr
          key={`b-${blockKey++}`}
          className={`my-2.5 border-t ${inverted ? 'border-primary-foreground/25' : 'border-border'}`}
        />
      );
      i += 1;
      continue;
    }

    // 4. Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={`b-${blockKey++}`}
          className={`my-2 pl-3 border-l-2 space-y-1 ${
            inverted
              ? 'border-primary-foreground/50 text-primary-foreground/95'
              : 'border-[var(--tone-indigo-border)] text-muted-foreground'
          }`}
        >
          {quoteLines.map((ql, qIdx) => (
            <p key={qIdx}>{renderInlineMarkdown(ql, inverted, `q-${blockKey}-${qIdx}`, onKanjiClick)}</p>
          ))}
        </blockquote>
      );
      continue;
    }

    // 5. Unordered Bullet List (- , * , • )
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`b-${blockKey++}`} className="list-disc pl-5 my-1.5 space-y-1">
          {items.map((item, lIdx) => (
            <li key={lIdx} className="leading-[1.7]">
              {renderInlineMarkdown(item, inverted, `ul-${blockKey}-${lIdx}`, onKanjiClick)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // 6. Ordered Numbered List (1. , 2. )
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={`b-${blockKey++}`} className="list-decimal pl-5 my-1.5 space-y-1">
          {items.map((item, lIdx) => (
            <li key={lIdx} className="leading-[1.7]">
              {renderInlineMarkdown(item, inverted, `ol-${blockKey}-${lIdx}`, onKanjiClick)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // 7. Standard Paragraph (collect consecutive text lines until block boundary)
    const paraLines: string[] = [rawLine];
    i += 1;
    while (i < lines.length) {
      const nextTrimmed = lines[i].trim();
      if (
        !nextTrimmed ||
        nextTrimmed.startsWith('```') ||
        /^#{1,4}\s+/.test(nextTrimmed) ||
        /^[-*•]\s+/.test(nextTrimmed) ||
        /^\d+\.\s+/.test(nextTrimmed) ||
        nextTrimmed.startsWith('>') ||
        /^(\*{3,}|-{3,}|_{3,})$/.test(nextTrimmed)
      ) {
        break;
      }
      paraLines.push(lines[i]);
      i += 1;
    }

    blocks.push(
      <p key={`b-${blockKey++}`} className="leading-[1.7] my-1.5 first:mt-0 last:mb-0">
        {paraLines.map((pLine, pIdx) => (
          <React.Fragment key={pIdx}>
            {pIdx > 0 && <br />}
            {renderInlineMarkdown(pLine, inverted, `p-${blockKey}-${pIdx}`, onKanjiClick)}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return (
    <div
      data-testid="aitutor-markdown-body"
      className={`text-[16px] leading-[1.7] font-sans break-words selection:bg-indigo-500/20 ${className}`.trim()}
    >
      {blocks}
      {isStreaming && (
        <span className="inline-block w-1.5 h-4 ml-1 bg-indigo-500 animate-pulse align-middle" />
      )}
    </div>
  );
};
