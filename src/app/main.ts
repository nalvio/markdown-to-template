import { markdown } from '@codemirror/lang-markdown';
import { EditorView, basicSetup } from 'codemirror';

import { parseMarkdown } from '../core/parse';
import { exporters, getExporter } from '../exporters';
import { getTemplate, templates } from '../templates';
import sample from './sample.md?raw';

const STORAGE = {
  document: 'markdown-to-template:document',
  template: 'markdown-to-template:template',
  format: 'markdown-to-template:format',
};
const RENDER_DELAY_MS = 500;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const preview = $<HTMLIFrameElement>('preview');
const status = $<HTMLSpanElement>('status');
const templateSelect = $<HTMLSelectElement>('template');
const formatSelect = $<HTMLSelectElement>('format');

function load(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function save(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage may be full or disabled; the app still works without it.
  }
}

function fillSelect(select: HTMLSelectElement, options: { id: string; label: string }[], selected: string | null) {
  for (const { id, label } of options) select.add(new Option(label, id));
  if (selected && options.some((option) => option.id === selected)) select.value = selected;
}

fillSelect(templateSelect, templates.map((t) => ({ id: t.id, label: t.name })), load(STORAGE.template));
fillSelect(formatSelect, exporters.map((e) => ({ id: e.id, label: e.label })), load(STORAGE.format));

let timer: number | undefined;

const editor = new EditorView({
  parent: $('editor'),
  doc: load(STORAGE.document) ?? sample,
  extensions: [
    basicSetup,
    markdown(),
    EditorView.lineWrapping,
    EditorView.updateListener.of((update) => {
      if (!update.docChanged) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        save(STORAGE.document, source());
        void refreshPreview();
      }, RENDER_DELAY_MS);
    }),
  ],
});

function source(): string {
  return editor.state.doc.toString();
}

function setStatus(message: string, isError = false): void {
  status.textContent = message;
  status.classList.toggle('error', isError);
}

// The preview is always a PDF, whichever download format is selected: it is
// the one format every browser can show in a frame.
const previewExporter = getExporter('pdf');
let previewUrl: string | undefined;
let latestRender = 0;

async function refreshPreview(): Promise<void> {
  const render = ++latestRender;
  try {
    const doc = parseMarkdown(source());
    const blob = await previewExporter.export(doc, getTemplate(templateSelect.value));
    if (render !== latestRender) return; // A newer edit has superseded this one.

    const url = URL.createObjectURL(blob);
    preview.src = url;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = url;

    document.title = doc.meta.title ? `${doc.meta.title} - Markdown to Template` : 'Markdown to Template';
    setStatus('');
  } catch (error) {
    if (render !== latestRender) return;
    console.error(error);
    setStatus(`Could not render: ${error instanceof Error ? error.message : String(error)}`, true);
  }
}

function fileName(title: string | undefined, extension: string): string {
  const base = (title ?? '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
  return `${base || 'document'}.${extension}`;
}

async function download(): Promise<void> {
  try {
    const exporter = getExporter(formatSelect.value);
    const doc = parseMarkdown(source());
    const blob = await exporter.export(doc, getTemplate(templateSelect.value));

    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName(doc.meta.title, exporter.extension);
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  } catch (error) {
    console.error(error);
    setStatus(`Could not export: ${error instanceof Error ? error.message : String(error)}`, true);
  }
}

templateSelect.addEventListener('change', () => {
  save(STORAGE.template, templateSelect.value);
  void refreshPreview();
});

formatSelect.addEventListener('change', () => save(STORAGE.format, formatSelect.value));

$('download').addEventListener('click', () => void download());

$('reset').addEventListener('click', () => {
  if (source().trim() && source() !== sample && !window.confirm('Replace your text with the sample document?')) {
    return;
  }
  editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: sample } });
});

void refreshPreview();
