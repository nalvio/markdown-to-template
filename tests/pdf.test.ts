import { describe, expect, it } from 'vitest';
import { parseMarkdown } from '../src/core/parse';
import { pdfExporter } from '../src/exporters/pdf';
import { mla } from '../src/templates/mla';

async function renderPdf(source: string): Promise<string> {
  const blob = await pdfExporter.export(parseMarkdown(source), mla);
  return Buffer.from(await blob.arrayBuffer()).toString('latin1');
}

function pageCount(pdf: string): number {
  return (pdf.match(/\/Type \/Page\b/g) ?? []).length;
}

describe('pdfExporter', () => {
  it('produces a PDF with the document metadata', async () => {
    const pdf = await renderPdf('author: Ada Lovelace\ntitle: Notes\n\nHello *world*.');
    expect(pdf.startsWith('%PDF-')).toBe(true);
    expect(pageCount(pdf)).toBe(1);
    expect(pdf).toContain('Ada Lovelace');
  });

  it('starts a new page at a page break', async () => {
    expect(pageCount(await renderPdf('One.\n\n---\n\nTwo.'))).toBe(2);
  });

  it('puts the works cited on its own page, once', async () => {
    expect(pageCount(await renderPdf('Body.\n\n# Works Cited\n\nA source.'))).toBe(2);
    expect(pageCount(await renderPdf('Body.\n\n---\n\n# Works Cited\n\nA source.'))).toBe(2);
  });

  it('puts notes on their own page before the works cited', async () => {
    expect(pageCount(await renderPdf('Body.\n\n# Notes\n\nA note.\n\n# Works Cited\n\nA source.'))).toBe(3);
  });

  it('renders a document with no metadata or content', async () => {
    expect(pageCount(await renderPdf(''))).toBe(1);
  });
});
