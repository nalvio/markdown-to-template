import { mla } from './mla';
import type { Template, TemplateText } from './types';

export type { Template, TextStyle, StyleRole, FontFamily, SpecialSection } from './types';

/** Built-in templates. User-saved templates will be merged into this list. */
export const templates: Template[] = [mla];

export function getTemplate(id: string): Template {
  return templates.find((t) => t.id === id) ?? templates[0];
}

/** The values available to `{placeholders}` for a document's metadata. */
export function templateVariables(meta: Record<string, string>): Record<string, string> {
  const lastname = meta.lastname ?? meta.author?.trim().split(/\s+/).pop() ?? '';
  return { ...meta, lastname };
}

export function fillText(text: TemplateText, variables: Record<string, string | number>): string {
  return text
    .replace(/\{([\w.-]+)\}/g, (_, key: string) => String(variables[key.toLowerCase()] ?? ''))
    .trim();
}
