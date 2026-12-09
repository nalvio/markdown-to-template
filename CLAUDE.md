# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A local, browser-based tool that turns Markdown into a formatted document: a Markdown editor on the left, a live PDF preview on the right. It started as a local rebuild of markdowntomla.com (Markdown to MLA-formatted PDF). The planned direction is user-created, saved templates and more export formats.

## Commands

- `npm run dev` - start the app (Vite dev server).
- `npm run build` - typecheck, then build to `dist/`.
- `npm test` - run all tests (Vitest). Single file: `npx vitest run tests/pdf.test.ts`. Single test: `npx vitest run -t "works cited"`.
- `npm run typecheck` - TypeScript only.
- `npm run render -- essay.md [out.pdf] [--template mla] [--format pdf]` - render a file from the command line. Useful for checking exporter changes without a browser.

## Architecture

Three layers, each ignorant of the next. Keep them separate; this is what makes new templates and formats cheap to add.

1. **Document model** (`src/core`). `parseMarkdown` splits off the metadata block, then converts `marked` tokens into the neutral `Doc` type in `document.ts`. Nothing here knows about fonts, pages or PDF.
2. **Templates** (`src/templates`). A `Template` is plain JSON-serialisable data (page, base font, a `TextStyle` per `StyleRole`, front-matter lines, running header, special sections). No code and nothing format-specific, so templates can be stored and edited by users and read by every exporter. Lengths are in points. Registry: `templates` in `index.ts`.
3. **Exporters** (`src/exporters`). An `Exporter` takes `(Doc, Template)` and returns a `Blob`. Registry: `exporters` in `index.ts`. `pdf.ts` is the only one so far.

`src/app` is the browser UI (CodeMirror editor, toolbar, preview iframe, `localStorage` persistence). It only talks to the registries, so a new template or exporter appears in the dropdowns once registered.

## Template guides

`docs/templates` documents how to write Markdown for each template, for other tools to consume: `README.md` holds the rules common to all templates (metadata, supported Markdown, special sections) and `<id>.md` what is specific to one. Update them when a template, the parser or an exporter changes what a writer has to do. A new template needs its own `<id>.md` (`tests/docs.test.ts` checks for it).

## Things that are not obvious

- Metadata is only read from the top of the source (`key: value` lines, optionally fenced with `---`); keys are lower-cased. `{placeholders}` in template text resolve against it, plus the derived `{lastname}`, `{page}` and `{pages}`.
- `---` in the body is a page break, not a horizontal rule.
- The preview always uses the PDF exporter, whatever download format is selected.
- pdfkit: standard fonts must be registered with `registerStdFonts` before use (done at the top of `pdf.ts`), and `@types/pdfkit` lags the package, so `pdfkit.d.ts` declares the missing entry points. The standard fonts only cover Latin (WinAnsi) characters; other scripts need an embedded font.
- Special sections (`sections` in a template, e.g. Works Cited and Notes in MLA) are recognised by heading title and run until the next heading.
- PDFKit quirks handled in `renderText`: `underline`/`link` stick across `continued` runs unless passed explicitly, and non-left alignment only works for a single run.
