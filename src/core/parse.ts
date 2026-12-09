import { marked, type Token, type Tokens } from 'marked';
import type { Block, Doc, Inline } from './document';

const META_LINE = /^([\w.-]+):\s+(.+?)\s*$/;

/**
 * Split the metadata block off the top of the source.
 *
 * Metadata is a run of `key: value` lines at the very start of the document,
 * optionally wrapped in `---` fences. It ends at the first line that is not a
 * `key: value` pair, so a "Note: ..." line later in the essay is left alone.
 */
export function extractMetadata(source: string): { meta: Record<string, string>; body: string } {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const meta: Record<string, string> = {};
  let i = 0;

  const fenced = lines[0]?.trim() === '---';
  if (fenced) i = 1;

  for (; i < lines.length; i++) {
    const match = lines[i].match(META_LINE);
    if (!match) break;
    meta[match[1].toLowerCase()] = match[2];
  }

  if (fenced) {
    // An opening fence with no matching close is a page break, not metadata.
    if (lines[i]?.trim() !== '---') return { meta: {}, body: lines.join('\n') };
    i++;
  }

  return { meta, body: lines.slice(i).join('\n') };
}

export function parseMarkdown(source: string): Doc {
  const { meta, body } = extractMetadata(source);
  return { meta, blocks: toBlocks(marked.lexer(body)) };
}

function toBlocks(tokens: Token[]): Block[] {
  const blocks: Block[] = [];
  for (const token of tokens) {
    switch (token.type) {
      case 'space':
        break;
      case 'paragraph':
      case 'text':
        blocks.push({ type: 'paragraph', children: inlinesOf(token) });
        break;
      case 'heading':
        blocks.push({ type: 'heading', level: token.depth, children: inlinesOf(token) });
        break;
      case 'blockquote':
        blocks.push({ type: 'blockquote', children: toBlocks(token.tokens ?? []) });
        break;
      case 'list': {
        const list = token as Tokens.List;
        blocks.push({
          type: 'list',
          ordered: list.ordered,
          start: typeof list.start === 'number' ? list.start : 1,
          items: list.items.map((item) => toBlocks(item.tokens)),
        });
        break;
      }
      case 'code':
        blocks.push({ type: 'code', text: token.text });
        break;
      case 'hr':
        blocks.push({ type: 'pageBreak' });
        break;
      default:
        // Tables, raw HTML and anything else unsupported: keep the source text
        // visible rather than silently dropping it.
        if (token.raw.trim()) {
          blocks.push({ type: 'paragraph', children: [{ type: 'text', text: token.raw.trim() }] });
        }
    }
  }
  return blocks;
}

function inlinesOf(token: Token): Inline[] {
  const children = (token as { tokens?: Token[] }).tokens;
  if (children?.length) return toInlines(children);
  const text = (token as { text?: string }).text ?? token.raw;
  return text ? [{ type: 'text', text }] : [];
}

function toInlines(tokens: Token[]): Inline[] {
  const out: Inline[] = [];
  for (const token of tokens) {
    switch (token.type) {
      case 'em':
        out.push({ type: 'emphasis', children: inlinesOf(token) });
        break;
      case 'strong':
        out.push({ type: 'strong', children: inlinesOf(token) });
        break;
      case 'codespan':
        out.push({ type: 'code', text: token.text });
        break;
      case 'link':
        out.push({ type: 'link', href: token.href, children: inlinesOf(token) });
        break;
      case 'br':
        out.push({ type: 'break' });
        break;
      case 'image':
        out.push({ type: 'text', text: token.text });
        break;
      case 'text':
        if ((token as Tokens.Text).tokens?.length) out.push(...inlinesOf(token));
        else out.push({ type: 'text', text: unwrap(token.raw) });
        break;
      case 'escape':
        out.push({ type: 'text', text: token.text });
        break;
      case 'del':
        out.push(...inlinesOf(token));
        break;
      default:
        out.push({ type: 'text', text: unwrap(token.raw) });
    }
  }
  return mergeText(out);
}

/** Join neighbouring text nodes so each run of plain text is a single node. */
function mergeText(inlines: Inline[]): Inline[] {
  const merged: Inline[] = [];
  for (const node of inlines) {
    const previous = merged[merged.length - 1];
    if (node.type === 'text' && previous?.type === 'text') previous.text += node.text;
    else merged.push(node);
  }
  return merged;
}

/** A soft line break inside a paragraph is just a space. */
function unwrap(text: string): string {
  return text.replace(/\n/g, ' ');
}
