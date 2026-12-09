// pdfkit ships entry points that @types/pdfkit does not describe yet.

declare module 'pdfkit/output' {
  export function toBlob(document: PDFKit.PDFDocument): Promise<Blob>;
  export function toBytes(document: PDFKit.PDFDocument): Promise<Uint8Array>;
}

declare module 'pdfkit/standard-fonts/*' {
  const font: { name: string };
  export default font;
}
