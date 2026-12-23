// Articles and digests often open with a "# Title" line that repeats the title the page
// already shows as its heading. The article page and the admin preview both drop it.
export function withoutLeadingTitle(markdown: string): string {
  return markdown.replace(/^\s*#(?!#)[^\n]*\n+/, '');
}
