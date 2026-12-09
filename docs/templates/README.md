# Writing Markdown for a template

This folder documents how to write a Markdown source file so that it renders correctly with each template. It is written for other tools (scripts, agents, generators) that produce Markdown for this project, and for people writing by hand.

- This file covers the rules that hold for **every** template.
- Each template has its own file, named after its id, covering what is specific to it:

| Template id | Guide | Example source |
| --- | --- | --- |
| `mla` | [mla.md](mla.md) | [mla.example.md](mla.example.md) |

## Rendering a file

From the command line:

```sh
npm run render -- essay.md [out.pdf] [--template mla] [--format pdf]
```

The output path defaults to the input path with the exporter's extension. `pdf` is the only format so far.

From code:

```ts
import { parseMarkdown } from './src/core/parse';
import { getTemplate } from './src/templates';
import { getExporter } from './src/exporters';

const doc = parseMarkdown(source);
const blob = await getExporter('pdf').export(doc, getTemplate('mla'));
```

`getTemplate` and `getExporter` fall back to the first registered entry when the id is unknown, without an error. Check the id against `templates` / `exporters` first if a typo must not go unnoticed.

## Source file layout

A source file is a metadata block followed by the body:

```markdown
author: Jordan Avery
title: Writing Papers in Plain Text

The first paragraph of the body.
```

## Metadata

Metadata is a run of `key: value` lines at the very top of the file. Which keys a template uses is listed in its own guide; unknown keys are harmless and ignored.

- **One pair per line, no blank lines between them.** The block ends at the first line that is not a `key: value` pair, including a blank line. Anything after that is body text, even if it looks like metadata.
- **Follow the block with a blank line.** If the first body line happens to look like `Word: text`, it would otherwise be swallowed as metadata.
- **Every key needs a value.** A line such as `course:` with nothing after it ends the block. Leave out keys that have no value.
- Keys may contain letters, digits, `_`, `.` and `-`, and are case-insensitive (`Author` and `author` are the same key). The colon must be followed by a space.
- **Values are plain text.** Markdown in a value is not interpreted: `title: *Hamlet* Revisited` prints the asterisks.
- The block may be wrapped in `---` fences. Both fences are then required, and the closing one must come directly after the last pair. An opening `---` without a matching close is treated as a page break and no metadata is read.

Templates refer to metadata with `{key}` placeholders. Two kinds of value are derived rather than typed:

| Placeholder | Value |
| --- | --- |
| `{lastname}` | The last word of `author`. Set a `lastname` key to override it (for example for "Gabriel García Márquez" set `lastname: García Márquez`). |
| `{page}`, `{pages}` | Current page number and page count. Only available in running headers. |

`title` and `author` are also written into the output file's document properties.

## Body

The body is Markdown. What is supported:

| Markdown | Result |
| --- | --- |
| Paragraphs separated by a blank line | A paragraph in the template's `paragraph` style. A single newline inside a paragraph is a space. |
| `*italic*`, `**bold**` | Italic and bold; they can be nested. |
| `` `code` `` | Monospace (Courier). |
| `[text](url)` | Clickable link, printed like the surrounding text (not underlined or coloured). |
| Two trailing spaces, or a trailing `\`, before a newline | Hard line break within the paragraph. Use it for verse. |
| `#` to `######` | Headings, levels 1 to 6. How each level looks depends on the template. |
| `> text` | Block quotation. Separate paragraphs inside it with a `>` line. |
| `- item`, `1. item` | Bulleted and numbered lists. Numbered lists keep their starting number. Lists can be nested. |
| Fenced or indented code block | Monospace block that keeps its indentation and line breaks. |
| `---` on a line of its own | **Page break**, not a horizontal rule. Put a blank line before it: directly under a line of text it turns that line into a heading. |

What is not supported:

- **Tables and raw HTML** are printed as their source text.
- **Images** are replaced by their alt text.
- **Strikethrough** (`~~text~~`) prints as ordinary text.
- **Footnote syntax, superscript and subscript** are not interpreted.
- **Non-Latin scripts.** The built-in fonts cover the Latin (Windows-1252) character set only. Accented Western European letters, curly quotes and dashes are fine; Greek, Cyrillic, CJK, Arabic, emoji and the like will not print correctly.

Things to watch for:

- A paragraph that starts with a number and a full stop (`1. First note`) is a numbered list. Write `1\. First note` to keep it a paragraph.
- Characters are printed as typed. Straight quotes are not converted to curly quotes and `--` is not converted to a dash; type the character you want.
- Do not repeat the title as a `#` heading if the template already prints `{title}` from the metadata.

## Special sections

A template can declare sections that are recognised by the title of their heading and formatted differently from the rest of the body, such as a list of works cited.

- The heading can be at any level. Its text must match one of the section's titles exactly, ignoring case and surrounding spaces: `# Works Cited` matches, `# Works Cited (Selected)` does not.
- The section runs until the next heading of any level. A heading inside the section ends it.
- The template decides how the heading, paragraphs and block quotations look inside the section, and whether it starts on a new page.

The titles each template recognises are listed in its guide.

## Documenting a new template

When a template is added to `src/templates`, add `<id>.md` here (a test fails until it exists) and a row in the table at the top. Cover what [mla.md](mla.md) covers: the metadata keys it reads and where each is printed, the page setup, how each kind of block looks, its special sections, and a complete example source.
