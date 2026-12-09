import type { Doc } from '../core/document';
import type { Template } from '../templates';

/** Turns a parsed document plus a template into a file of one format. */
export interface Exporter {
  id: string;
  label: string;
  extension: string;
  mimeType: string;
  export(doc: Doc, template: Template): Promise<Blob>;
}
