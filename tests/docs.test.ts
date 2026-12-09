import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { templates } from '../src/templates';

describe('template guides', () => {
  it.each(templates.map((t) => t.id))('docs/templates/%s.md exists', (id) => {
    const path = fileURLToPath(new URL(`../docs/templates/${id}.md`, import.meta.url));
    expect(existsSync(path)).toBe(true);
  });
});
