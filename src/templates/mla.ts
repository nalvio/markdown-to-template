import type { Template } from './types';

const INCH = 72;

export const mla: Template = {
  id: 'mla',
  name: 'MLA',
  description: 'MLA-style paper: Times 12pt, double-spaced, one-inch margins.',

  page: {
    size: 'LETTER',
    margins: { top: INCH, right: INCH, bottom: INCH, left: INCH },
  },

  base: { fontFamily: 'Times', fontSize: 12, lineHeight: 2 },

  styles: {
    meta: {},
    title: { align: 'center', spaceBefore: INCH/4 },
    paragraph: { firstLineIndent: INCH / 2 },
    blockquote: { indentLeft: INCH / 2 },
    // Later paragraphs of a multi-paragraph quotation get an extra quarter inch.
    blockquoteNext: { indentLeft: INCH / 2, firstLineIndent: INCH / 4 },
    // MLA prescribes no heading scheme, only that headings be consistent, flush
    // left (the MLA Style Center: only the title is centred) and in descending
    // order of prominence. Levels 1 and 2 follow Purdue OWL's sample scheme;
    // Purdue centres levels 3 and 4, which is where the two sources disagree.
    h1: { bold: true },
    h2: { italic: true },
    h3: { underline: true },
    h4: {},
    h5: {},
    h6: {},
    listItem: { indentLeft: INCH, firstLineIndent: -INCH / 4 },
    code: { indentLeft: INCH / 2, fontSize: 10 },
    notesHeading: { align: 'center' },
    bibliographyHeading: { align: 'center' },
    bibliographyEntry: { indentLeft: INCH / 2, firstLineIndent: -INCH / 2 },
    // An annotation is indented one inch from the start of its entry.
    annotation: { indentLeft: INCH },
  },

  frontMatter: [
    { text: '{author}', style: 'meta' },
    { text: '{instructor}', style: 'meta' },
    { text: '{course}', style: 'meta' },
    { text: '{date}', style: 'meta' },
    { text: '{title}', style: 'title' },
  ],

  runningHeader: { text: '{lastname} {page}', align: 'right', offsetTop: INCH / 2 },

  sections: [
    {
      headings: ['notes', 'note'],
      headingStyle: 'notesHeading',
      paragraphStyle: 'paragraph',
      pageBreakBefore: true,
    },
    {
      headings: [
        'works cited',
        'work cited',
        'annotated bibliography',
        'annotated list of works cited',
      ],
      headingStyle: 'bibliographyHeading',
      paragraphStyle: 'bibliographyEntry',
      quoteStyle: 'annotation',
      pageBreakBefore: true,
    },
  ],
};
