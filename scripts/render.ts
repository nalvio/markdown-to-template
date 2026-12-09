// Render a Markdown file from the command line:
//   npm run render -- essay.md [essay.pdf] [--template mla] [--format pdf]

import { readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { parseMarkdown } from '../src/core/parse';
import { getExporter } from '../src/exporters';
import { getTemplate } from '../src/templates';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    template: { type: 'string', default: 'mla' },
    format: { type: 'string', default: 'pdf' },
  },
});

const [input, outputArg] = positionals;
if (!input) {
  console.error('Usage: npm run render -- input.md [output] [--template mla] [--format pdf]');
  process.exit(1);
}

const exporter = getExporter(values.format);
const output = outputArg ?? input.replace(/\.[^./]+$/, '') + '.' + exporter.extension;

const doc = parseMarkdown(await readFile(input, 'utf8'));
const blob = await exporter.export(doc, getTemplate(values.template));
await writeFile(output, new Uint8Array(await blob.arrayBuffer()));
console.log(`Wrote ${output}`);
