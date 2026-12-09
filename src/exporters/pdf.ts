import PDFDocument from 'pdfkit';
import * as pdfkit from 'pdfkit';
import { toBlob } from 'pdfkit/output';
import Courier from 'pdfkit/standard-fonts/Courier';
import CourierBold from 'pdfkit/standard-fonts/CourierBold';
import CourierBoldOblique from 'pdfkit/standard-fonts/CourierBoldOblique';
import CourierOblique from 'pdfkit/standard-fonts/CourierOblique';
import Helvetica from 'pdfkit/standard-fonts/Helvetica';
import HelveticaBold from 'pdfkit/standard-fonts/HelveticaBold';
import HelveticaBoldOblique from 'pdfkit/standard-fonts/HelveticaBoldOblique';
import HelveticaOblique from 'pdfkit/standard-fonts/HelveticaOblique';
import TimesBold from 'pdfkit/standard-fonts/TimesBold';
import TimesBoldItalic from 'pdfkit/standard-fonts/TimesBoldItalic';
import TimesItalic from 'pdfkit/standard-fonts/TimesItalic';
import TimesRoman from 'pdfkit/standard-fonts/TimesRoman';

import { plainText, type Block, type Doc, type Inline } from '../core/document';
import { fillText, templateVariables } from '../templates';
import type { FontFamily, SpecialSection, StyleRole, Template, TextStyle } from '../templates';
import type { Exporter } from './types';

// The standard PDF fonts are not bundled into pdfkit's browser build; they
// have to be registered before a document uses them.
(pdfkit as unknown as { registerStdFonts: (...fonts: unknown[]) => void }).registerStdFonts(
  Courier,
  CourierBold,
  CourierBoldOblique,
  CourierOblique,
  Helvetica,
  HelveticaBold,
  HelveticaBoldOblique,
  HelveticaOblique,
  TimesBold,
  TimesBoldItalic,
  TimesItalic,
  TimesRoman,
);

/** [regular, bold, italic, bold italic] */
const FONTS: Record<FontFamily, [string, string, string, string]> = {
  Times: ['Times-Roman', 'Times-Bold', 'Times-Italic', 'Times-BoldItalic'],
  Helvetica: ['Helvetica', 'Helvetica-Bold', 'Helvetica-Oblique', 'Helvetica-BoldOblique'],
  Courier: ['Courier', 'Courier-Bold', 'Courier-Oblique', 'Courier-BoldOblique'],
};

const NESTED_LIST_INDENT = 18;

/** A stretch of text with uniform formatting. */
interface Run {
  text: string;
  /** A hard line break rather than text. */
  lineBreak?: boolean;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  code: boolean;
  href?: string;
}

type RunFormat = Omit<Run, 'text'>;

interface Context {
  pdf: PDFKit.PDFDocument;
  template: Template;
  /** The special section (works cited, notes, ...) being rendered, if any. */
  section?: SpecialSection;
}

export const pdfExporter: Exporter = {
  id: 'pdf',
  label: 'PDF',
  extension: 'pdf',
  mimeType: 'application/pdf',

  async export(doc, template) {
    const pdf = new PDFDocument({
      size: template.page.size,
      margins: template.page.margins,
      bufferPages: true,
    });
    const output = toBlob(pdf);
    render(pdf, doc, template);
    pdf.end();
    return output;
  },
};

function render(pdf: PDFKit.PDFDocument, doc: Doc, template: Template): void {
  const variables = templateVariables(doc.meta);
  if (doc.meta.title) pdf.info.Title = doc.meta.title;
  if (doc.meta.author) pdf.info.Author = doc.meta.author;

  const ctx: Context = { pdf, template };

  for (const line of template.frontMatter) {
    const text = fillText(line.text, variables);
    if (text) renderText(ctx, [{ type: 'text', text }], styleFor(template, line.style));
  }

  renderBlocks(ctx, doc.blocks, { listDepth: 0 });
  renderRunningHeader(ctx, variables);
}

interface Nesting {
  /** Set inside a block quotation: the style for paragraphs. */
  quoteStyle?: StyleRole;
  listDepth: number;
}

function renderBlocks(ctx: Context, blocks: Block[], nesting: Nesting): void {
  for (const block of blocks) renderBlock(ctx, block, nesting);
}

function renderBlock(ctx: Context, block: Block, nesting: Nesting): void {
  const { pdf, template } = ctx;

  switch (block.type) {
    case 'pageBreak':
      pdf.addPage();
      break;

    case 'heading': {
      const title = plainText(block.children).trim().toLowerCase();
      ctx.section = template.sections?.find((section) => section.headings.includes(title));

      if (ctx.section?.pageBreakBefore && !atTopOfPage(ctx)) pdf.addPage();
      const role = ctx.section?.headingStyle ?? (`h${Math.min(block.level, 6)}` as StyleRole);
      const style = styleFor(template, role);
      keepWithNext(ctx, style);
      renderText(ctx, block.children, style);
      break;
    }

    case 'paragraph': {
      const role = nesting.quoteStyle ?? ctx.section?.paragraphStyle ?? 'paragraph';
      renderText(ctx, block.children, styleFor(template, role));
      break;
    }

    case 'blockquote': {
      let paragraphs = 0;
      for (const child of block.children) {
        const later = paragraphs > 0 && template.styles.blockquoteNext;
        const quoteStyle = ctx.section?.quoteStyle ?? (later ? 'blockquoteNext' : 'blockquote');
        renderBlock(ctx, child, { ...nesting, quoteStyle });
        if (child.type === 'paragraph') paragraphs++;
      }
      break;
    }

    case 'list': {
      const style = styleFor(template, 'listItem');
      const extraIndent = nesting.listDepth * NESTED_LIST_INDENT;
      block.items.forEach((item, index) => {
        const marker = block.ordered ? `${block.start + index}. ` : '•  ';
        let marked = false;
        for (const child of item) {
          if (child.type === 'paragraph') {
            const children: Inline[] = marked
              ? child.children
              : [{ type: 'text', text: marker }, ...child.children];
            renderText(ctx, children, marked ? { ...style, firstLineIndent: 0 } : style, extraIndent);
            marked = true;
          } else {
            renderBlock(ctx, child, { ...nesting, listDepth: nesting.listDepth + 1 });
          }
        }
      });
      break;
    }

    case 'code': {
      const style = styleFor(template, 'code');
      for (const line of block.text.split('\n')) {
        // Non-breaking spaces keep the indentation of the code visible.
        const text = line.replace(/ /g, ' ') || ' ';
        renderText(ctx, [{ type: 'code', text }], style);
      }
      break;
    }
  }
}

function styleFor(template: Template, role: StyleRole): TextStyle {
  return template.styles[role] ?? {};
}

function contentBox(ctx: Context): { left: number; width: number; bottom: number } {
  const { page } = ctx.pdf;
  return {
    left: page.margins.left,
    width: page.width - page.margins.left - page.margins.right,
    bottom: page.height - page.margins.bottom,
  };
}

function atTopOfPage(ctx: Context): boolean {
  return ctx.pdf.y <= ctx.pdf.page.margins.top + 0.5;
}

function linePitch(template: Template, style: TextStyle): number {
  return (style.fontSize ?? template.base.fontSize) * template.base.lineHeight;
}

/** Don't leave a heading stranded on the last line of a page. */
function keepWithNext(ctx: Context, style: TextStyle): void {
  const needed = (style.spaceBefore ?? 0) + linePitch(ctx.template, style) * 2;
  if (ctx.pdf.y + needed > contentBox(ctx).bottom) ctx.pdf.addPage();
}

/** Lay out one paragraph of inline content in the given style. */
function renderText(ctx: Context, inlines: Inline[], style: TextStyle, extraIndent = 0): void {
  const { pdf, template } = ctx;
  const format: RunFormat = {
    bold: style.bold ?? false,
    italic: style.italic ?? false,
    underline: style.underline ?? false,
    code: false,
  };

  let runs = toRuns(inlines, format);
  if (!runs.length) return;

  const align = style.align ?? 'left';
  if (align !== 'left' && runs.length > 1 && !runs.some((run) => run.lineBreak)) {
    // PDFKit aligns each run separately, so a centred or right-aligned line can
    // only be a single run. Inline formatting is dropped in that case.
    runs = [{ ...format, text: runs.map((run) => run.text).join('') }];
  }

  const box = contentBox(ctx);
  const indentLeft = (style.indentLeft ?? 0) + extraIndent;
  const fontSize = style.fontSize ?? template.base.fontSize;
  const pitch = linePitch(template, style);

  pdf.y += style.spaceBefore ?? 0;
  pdf.x = box.left + indentLeft;

  // A hard line break (as in quoted verse) ends the line; each line is laid out
  // separately because PDFKit drops a newline that sits between two runs.
  splitAtBreaks(runs).forEach((line, lineIndex) => {
    pdf.x = box.left + indentLeft;
    line.forEach((run, index) => {
      pdf.font(fontName(template.base.fontFamily, run)).fontSize(fontSize);
      pdf.text(run.text, {
        width: box.width - indentLeft,
        align,
        indent: lineIndex === 0 ? (style.firstLineIndent ?? 0) : 0,
        // PDFKit advances by the font's own line height plus lineGap.
        lineGap: pitch - pdf.currentLineHeight(true),
        continued: index < line.length - 1,
        // Passed explicitly: these options otherwise stick to later runs.
        underline: run.underline,
        link: run.href ?? null,
      });
    });
  });

  pdf.y += style.spaceAfter ?? 0;
}

function toRuns(inlines: Inline[], format: RunFormat): Run[] {
  const runs: Run[] = [];
  for (const node of inlines) {
    switch (node.type) {
      case 'text':
        if (node.text) runs.push({ ...format, text: node.text });
        break;
      case 'code':
        if (node.text) runs.push({ ...format, code: true, text: node.text });
        break;
      case 'break':
        runs.push({ ...format, text: '', lineBreak: true });
        break;
      case 'emphasis':
        runs.push(...toRuns(node.children, { ...format, italic: true }));
        break;
      case 'strong':
        runs.push(...toRuns(node.children, { ...format, bold: true }));
        break;
      case 'link':
        // Clickable, but styled as plain text: a paper prints URLs without underlining.
        runs.push(...toRuns(node.children, { ...format, href: node.href }));
        break;
    }
  }
  return runs;
}

function splitAtBreaks(runs: Run[]): Run[][] {
  const lines: Run[][] = [[]];
  for (const run of runs) {
    if (run.lineBreak) lines.push([]);
    else lines[lines.length - 1].push(run);
  }
  return lines.filter((line) => line.length > 0);
}

function fontName(family: FontFamily, run: RunFormat): string {
  const variants = FONTS[run.code ? 'Courier' : family];
  return variants[(run.bold ? 1 : 0) + (run.italic ? 2 : 0)];
}

function renderRunningHeader(ctx: Context, variables: Record<string, string>): void {
  const { pdf, template } = ctx;
  const header = template.runningHeader;
  if (!header) return;

  const range = pdf.bufferedPageRange();
  pdf.font(FONTS[template.base.fontFamily][0]).fontSize(template.base.fontSize);

  for (let i = 0; i < range.count; i++) {
    pdf.switchToPage(range.start + i);
    const text = fillText(header.text, { ...variables, page: i + 1, pages: range.count });
    if (!text) continue;
    const box = contentBox(ctx);
    pdf.text(text, box.left, header.offsetTop, {
      width: box.width,
      align: header.align,
      lineGap: 0,
      indent: 0,
      underline: false,
      link: null,
    });
  }
}
