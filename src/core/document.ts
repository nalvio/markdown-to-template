/**
 * The format-neutral document model.
 *
 * Markdown is parsed into this shape once; templates describe how it should
 * look and exporters turn it into a file. Nothing in here knows about PDF,
 * fonts or page sizes.
 */

export type Inline =
  | { type: 'text'; text: string }
  | { type: 'emphasis'; children: Inline[] }
  | { type: 'strong'; children: Inline[] }
  | { type: 'code'; text: string }
  | { type: 'link'; href: string; children: Inline[] }
  | { type: 'break' };

export type Block =
  | { type: 'paragraph'; children: Inline[] }
  | { type: 'heading'; level: number; children: Inline[] }
  | { type: 'blockquote'; children: Block[] }
  | { type: 'list'; ordered: boolean; start: number; items: Block[][] }
  | { type: 'code'; text: string }
  | { type: 'pageBreak' };

export interface Doc {
  /** Metadata from the top of the source. Keys are lower-cased. */
  meta: Record<string, string>;
  blocks: Block[];
}

/** The text of some inline content with all formatting removed. */
export function plainText(inlines: Inline[]): string {
  return inlines
    .map((node) => {
      switch (node.type) {
        case 'text':
        case 'code':
          return node.text;
        case 'break':
          return ' ';
        default:
          return plainText(node.children);
      }
    })
    .join('');
}
