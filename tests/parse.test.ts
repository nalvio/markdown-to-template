import { describe, expect, it } from 'vitest';
import { extractMetadata, parseMarkdown } from '../src/core/parse';

describe('extractMetadata', () => {
  it('reads key: value lines from the top of the document', () => {
    const { meta, body } = extractMetadata('Author: Ada Lovelace\ntitle: Notes\n\nHello.');
    expect(meta).toEqual({ author: 'Ada Lovelace', title: 'Notes' });
    expect(body.trim()).toBe('Hello.');
  });

  it('leaves key: value lines in the body alone', () => {
    const { meta, body } = extractMetadata('title: Notes\n\nFirst.\n\nNote: keep me.');
    expect(meta).toEqual({ title: 'Notes' });
    expect(body).toContain('Note: keep me.');
  });

  it('accepts a fenced metadata block', () => {
    const { meta, body } = extractMetadata('---\ntitle: Notes\n---\nHello.');
    expect(meta).toEqual({ title: 'Notes' });
    expect(body).toBe('Hello.');
  });

  it('does not treat a leading page break as a metadata fence', () => {
    const source = '---\n\nHello.';
    expect(extractMetadata(source)).toEqual({ meta: {}, body: source });
  });
});

describe('parseMarkdown', () => {
  it('builds blocks with inline formatting', () => {
    const doc = parseMarkdown('# Title\n\nSome *italic* & **bold** text.\n\n---\n\n> Quoted.');
    expect(doc.blocks.map((b) => b.type)).toEqual(['heading', 'paragraph', 'pageBreak', 'blockquote']);
    expect(doc.blocks[1]).toEqual({
      type: 'paragraph',
      children: [
        { type: 'text', text: 'Some ' },
        { type: 'emphasis', children: [{ type: 'text', text: 'italic' }] },
        { type: 'text', text: ' & ' },
        { type: 'strong', children: [{ type: 'text', text: 'bold' }] },
        { type: 'text', text: ' text.' },
      ],
    });
  });

  it('keeps quotes and apostrophes as typed', () => {
    const doc = parseMarkdown(`It's "quoted" <here>.`);
    expect(doc.blocks[0]).toEqual({
      type: 'paragraph',
      children: [{ type: 'text', text: `It's "quoted" <here>.` }],
    });
  });

  it('parses lists into items', () => {
    const doc = parseMarkdown('3. one\n4. two');
    expect(doc.blocks[0]).toMatchObject({ type: 'list', ordered: true, start: 3 });
    expect((doc.blocks[0] as { items: unknown[] }).items).toHaveLength(2);
  });
});
