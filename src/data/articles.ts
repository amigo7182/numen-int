export interface Article {
  id: number;
  type: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: string;
  priority: string;
  content: string;
  author: string;
  tags: string[];
}

/** Newest first: by date ('YYYY-MM-DD' sorts as text), then by id for the same day. */
export function byNewest(a: { date: string; id: number }, b: { date: string; id: number }): number {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return b.id - a.id;
}

export const categories = [
  "All",
  "Economics",
  "Trade",
  "Energy",
  "Geopolitics",
  "Environment",
  "Technology",
];
