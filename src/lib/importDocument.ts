// Turns a file an editor picks in the admin into Markdown for the content box: Word (.docx)
// is converted in the browser with mammoth (to HTML) and turndown (to Markdown); .md and .txt
// are read as they are. Nothing is uploaded or published here: the result goes into the form
// for the editor to review. Both libraries load only when a .docx is imported.

export interface ImportedDocument {
  markdown: string;
  /** Text of a leading "# Title" line, taken out of the Markdown, if the document had one. */
  title: string | null;
  /** Images in a .docx are left out: the site doesn't host images. */
  skippedImages: number;
}

export const IMPORT_ACCEPT =
  '.docx,.md,.markdown,.txt,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/markdown,text/plain';

export async function importDocument(file: File): Promise<ImportedDocument> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.docx')) return fromDocx(file);
  if (name.endsWith('.md') || name.endsWith('.markdown') || name.endsWith('.txt')) {
    return { ...splitLeadingTitle(tidy(await file.text())), skippedImages: 0 };
  }
  if (name.endsWith('.doc')) {
    throw new Error('This is the older Word format (.doc). Open it in Word, save it as .docx, and import that.');
  }
  throw new Error('Choose a .docx, .md or .txt file.');
}

async function fromDocx(file: File): Promise<ImportedDocument> {
  const [mammothModule, turndownModule] = await Promise.all([import('mammoth'), import('turndown')]);
  const mammoth = mammothModule.default;
  const TurndownService = turndownModule.default;

  let html: string;
  try {
    const result = await mammoth.convertToHtml(
      { arrayBuffer: await file.arrayBuffer() },
      // Word's Heading 1–6 styles already become <h1>–<h6>. A paragraph in the "Title" style
      // is the document's title, so it becomes a level-one heading too.
      { styleMap: ["p[style-name='Title'] => h1:fresh"] },
    );
    html = result.value;
  } catch {
    throw new Error('This file could not be read as a Word document. Check that it opens in Word and is saved as .docx.');
  }

  const skippedImages = (html.match(/<img\b/gi) ?? []).length;
  const turndown = new TurndownService({
    headingStyle: 'atx', // "## Heading", which is what "In this digest" reads
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
    emDelimiter: '*',
  });
  // mammoth embeds images as base64 data, which would put megabytes into the content box.
  // A rule, not turndown.remove(): turndown's own image rule outranks remove().
  turndown.addRule('dropImages', { filter: 'img', replacement: () => '' });
  return { ...splitLeadingTitle(tidy(turndown.turndown(html))), skippedImages };
}

// Unix line endings, no byte-order mark, no trailing spaces, at most one blank line in a row,
// and list markers followed by one space ("- item", not turndown's "-   item").
function tidy(text: string): string {
  return text
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+$/gm, '')
    .replace(/^(\s*)([-*+]|\d+\.) {2,}(?=\S)/gm, '$1$2 ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// A document that opens with "# Title" carries its own title; the form can use it.
function splitLeadingTitle(markdown: string): { markdown: string; title: string | null } {
  const match = /^#(?!#)\s+(.+?)\s*#*\s*(?:\n+|$)/.exec(markdown);
  if (!match) return { markdown, title: null };
  return { markdown: markdown.slice(match[0].length), title: match[1].replace(/\\(.)/g, '$1').trim() };
}
