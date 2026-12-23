import type { Article } from '../data/articles';

// A daily digest is an article with this type. The admin's digest form fixes the type and
// the category; the homepage shows digests in their own section and leaves them out of Analysis.
export const DIGEST_TYPE = 'Daily Digest';
export const DIGEST_CATEGORY = 'Digest';

export function isDigest(article: Pick<Article, 'type'>): boolean {
  return article.type === DIGEST_TYPE;
}

// Inline Markdown in a heading ("## **Water** and [transit](…)") reduced to its text.
function plainText(markdown: string): string {
  return markdown
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/(^|[^\w*])([*_])(\S(?:.*?\S)?)\2(?=[^\w*]|$)/g, '$1$3')
    .replace(/~~(.+?)~~/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\\([\\`*_{}[\]()#+\-.!|>~])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * The first `limit` level-two headings ("## …") of a Markdown text, as plain text: the
 * "In this digest" list. Headings inside fenced code blocks don't count.
 */
export function digestHeadings(markdown: string, limit = 3): string[] {
  const headings: string[] = [];
  let fence: string | null = null;
  for (const line of markdown.split(/\r?\n/)) {
    const fenceMatch = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (fence === null) fence = marker;
      else if (fence === marker) fence = null;
      continue;
    }
    if (fence !== null) continue;
    // "## Title", optionally closed with "##"; "### …" is a lower level and is skipped.
    const match = /^\s{0,3}##(?!#)\s+(.*?)(?:\s+#+)?\s*$/.exec(line);
    if (!match) continue;
    const text = plainText(match[1]);
    if (text) headings.push(text);
    if (headings.length === limit) break;
  }
  return headings;
}

/** Words in a Markdown text, not counting code blocks or link targets. */
export function countWords(markdown: string): number {
  const text = markdown
    .replace(/(`{3,}|~{3,})[\s\S]*?\1/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  return text.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}

/** Read time at about 200 words a minute, in the stored form the site expects: "4 min read". */
export function readTimeFor(markdown: string): string {
  return `${Math.max(1, Math.round(countWords(markdown) / 200))} min read`;
}

/** Items sorted newest first, grouped by calendar month ('YYYY-MM'), newest month first. */
export function groupByMonth<T extends { date: string }>(items: T[]): { month: string; items: T[] }[] {
  const groups: { month: string; items: T[] }[] = [];
  for (const item of items) {
    const month = item.date.slice(0, 7);
    const last = groups[groups.length - 1];
    if (last && last.month === month) last.items.push(item);
    else groups.push({ month, items: [item] });
  }
  return groups;
}
