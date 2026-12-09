/**
 * A template is plain, JSON-serialisable data describing how a document should
 * look. It deliberately contains no code and nothing specific to one output
 * format, so templates can be saved, loaded and edited by users, and every
 * exporter (PDF today; DOCX, HTML, ... later) can interpret the same template.
 *
 * All lengths are in points (72pt = 1 inch).
 */

export type FontFamily = 'Times' | 'Helvetica' | 'Courier';

export type StyleRole =
  | 'meta'
  | 'title'
  | 'paragraph'
  | 'blockquote'
  | 'blockquoteNext'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'listItem'
  | 'code'
  | 'notesHeading'
  | 'bibliographyHeading'
  | 'bibliographyEntry'
  | 'annotation';

export interface TextStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  align?: 'left' | 'center' | 'right' | 'justify';
  fontSize?: number;
  /** Indent of the first line relative to the rest. Negative = hanging indent. */
  firstLineIndent?: number;
  /** Indent of the whole block from the left margin. */
  indentLeft?: number;
  spaceBefore?: number;
  spaceAfter?: number;
}

/**
 * Text containing `{placeholders}`. Any metadata key can be used, plus:
 * `{lastname}` (last word of `author` unless set explicitly), and in running
 * headers `{page}` and `{pages}`.
 */
export type TemplateText = string;

export interface Template {
  id: string;
  name: string;
  description?: string;

  page: {
    size: 'LETTER' | 'A4';
    margins: { top: number; right: number; bottom: number; left: number };
  };

  base: {
    fontFamily: FontFamily;
    fontSize: number;
    /** Line pitch as a multiple of the font size; 2 = double-spaced. */
    lineHeight: number;
  };

  styles: Partial<Record<StyleRole, TextStyle>>;

  /** Lines printed before the body. A line whose text resolves to nothing is skipped. */
  frontMatter: { text: TemplateText; style: StyleRole }[];

  runningHeader?: {
    text: TemplateText;
    align: 'left' | 'center' | 'right';
    /** Distance from the top edge of the page. */
    offsetTop: number;
  };

  /**
   * Sections that are recognised by the title of their heading (any level,
   * compared in lower case) and formatted differently from the body, such as a
   * list of works cited. A section runs until the next heading.
   */
  sections?: SpecialSection[];
}

export interface SpecialSection {
  headings: string[];
  headingStyle: StyleRole;
  paragraphStyle: StyleRole;
  /** Style for block quotations inside the section, if they mean something else there. */
  quoteStyle?: StyleRole;
  pageBreakBefore?: boolean;
}
