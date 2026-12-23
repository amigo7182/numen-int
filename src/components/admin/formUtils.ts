// Small helpers shared by the admin's article and digest forms.

/** Today in the editor's own time zone (toISOString would give the UTC date). */
export function todayIso(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// The digest form remembers who last published, in this browser only.
const AUTHOR_KEY = 'numen.digestAuthor';

export function storedAuthor(): string {
  try {
    return localStorage.getItem(AUTHOR_KEY) ?? '';
  } catch {
    return '';
  }
}

export function rememberAuthor(author: string): void {
  try {
    localStorage.setItem(AUTHOR_KEY, author);
  } catch {
    // Storage blocked: the field just starts empty next time.
  }
}

/** True when two flat records of form values differ in any field. */
export function differs<T extends object>(a: T, b: T): boolean {
  return (Object.keys(a) as (keyof T)[]).some((key) => a[key] !== b[key]);
}

export interface SavedNotice {
  id: number;
  title: string;
  edited: boolean;
}
