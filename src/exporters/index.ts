import { pdfExporter } from './pdf';
import type { Exporter } from './types';

export type { Exporter } from './types';

/** Available output formats. Add new exporters (DOCX, HTML, ...) here. */
export const exporters: Exporter[] = [pdfExporter];

export function getExporter(id: string): Exporter {
  return exporters.find((e) => e.id === id) ?? exporters[0];
}
