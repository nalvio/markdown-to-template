# MLA template (`mla`)

An MLA-style paper: US Letter, one-inch margins, Times 12pt, double-spaced throughout. Read [README.md](README.md) first for the rules common to all templates; this file covers only what is specific to `mla`.

A complete source file is in [mla.example.md](mla.example.md):

```sh
npm run render -- docs/templates/mla.example.md out.pdf --template mla
```

## Metadata

| Key | Printed | Example |
| --- | --- | --- |
| `author` | First line of the heading, flush left. Its last word also goes in the running header. | `author: Jordan Avery` |
| `instructor` | Second line of the heading. | `instructor: Professor Dana Whitlock` |
| `course` | Third line of the heading. | `course: ENGL 2010` |
| `date` | Fourth line of the heading. Printed as typed; MLA style is day month year. | `date: 5 December 2026` |
| `title` | Centred, below the heading, in plain type. | `title: Writing Papers in Plain Text` |
| `lastname` | Not printed in the heading. Overrides the surname in the running header. | `lastname: García Márquez` |

All keys are optional. A key that is missing leaves no blank line: the remaining lines close up. The heading is always printed in the order above, whatever order the keys are written in.

There is no separate title page; the heading and title sit at the top of the first page, as MLA specifies.

The title comes from the metadata only. Do not repeat it as a `#` heading in the body, and do not put Markdown in it (see the README: metadata values are plain text, so a book title inside the paper's title cannot be italicised).

## Running header

`{lastname} {page}`, right-aligned, half an inch from the top of every page including the first, for example `Avery 2`. Without an `author` or `lastname` it is the page number alone.

## Body

| Element | Appearance |
| --- | --- |
| Paragraph | First line indented 0.5 in. No extra space between paragraphs. |
| Block quotation | Whole block indented 0.5 in, no first-line indent. Second and later paragraphs of the same quotation get an extra 0.25 in on their first line. |
| Heading 1 | Bold, flush left. |
| Heading 2 | Italic, flush left. |
| Heading 3 | Underlined, flush left. |
| Headings 4 to 6 | Plain, flush left. Indistinguishable from each other; avoid going deeper than level 3. |
| List item | Marker 0.75 in from the margin, text aligned at 1 in. Nested lists step in a further 0.25 in per level. |
| Code block | Courier 10pt, indented 0.5 in. |

Everything is double-spaced, including quotations, lists and the works-cited list. Headings are never left alone at the bottom of a page.

Conventions the template leaves to the writer:

- Do not wrap a block quotation in quotation marks; put the parenthetical citation after its final punctuation.
- In-text citations are ordinary text: `(Avery 12)`.
- Titles of books and journals are italic (`*Title*`); titles of articles go in quotation marks.

## Special sections

Both sections start on a new page, have a centred heading in plain type, and run until the next heading. The heading level does not matter. Any inline formatting inside these headings is dropped.

### Works cited

Recognised headings (case-insensitive, exact): `Works Cited`, `Work Cited`, `Annotated Bibliography`, `Annotated List of Works Cited`.

- **Each paragraph is one entry**, set with a 0.5 in hanging indent. Separate entries with a blank line.
- Entries are printed in the order written. Put them in alphabetical order yourself.
- **A block quotation directly after an entry is its annotation**, indented 1 in from the margin. This is how an annotated bibliography is written:

```markdown
# Annotated Bibliography

Avery, Jordan. *A Field Guide to Margins*. Lantern Hill Press, 2021.

> A practical survey of page layout conventions. Useful for its chapter on academic papers.
```

### Notes

Recognised headings: `Notes`, `Note`.

Paragraphs are formatted as ordinary body paragraphs. Place the section before the works-cited section. Two limitations:

- Start each note with an escaped number, `1\. Text of the note`. Unescaped, it becomes a numbered list and is formatted as a list item.
- Superscript is not available, so the note reference in the body text cannot be raised. Write it some other way or leave notes out.

## Checklist for generated sources

1. Metadata at the very top, one `key: value` per line, no blank lines inside it, one blank line after it.
2. No `#` heading for the title.
3. Blank line between all paragraphs, entries and blocks.
4. `---` only where a forced page break is wanted, with a blank line before it. The Notes and Works Cited sections break the page themselves.
5. Works-cited heading spelled exactly as one of the recognised titles, and placed last.
6. Latin characters only.
