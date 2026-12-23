import {
  type ChangeEvent,
  type FormEvent,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import { Link } from 'react-router-dom';
import type { Article } from '../../data/articles';
import { createArticle, type NewArticle, updateArticle } from '../../lib/api';
import { countWords, DIGEST_CATEGORY, DIGEST_TYPE, digestHeadings, readTimeFor } from '../../lib/digests';
import { formatFullDate, formatWeekday } from '../../lib/format';
import { IMPORT_ACCEPT, importDocument } from '../../lib/importDocument';
import { withoutLeadingTitle } from '../../lib/markdown';
import { differs, rememberAuthor, type SavedNotice, storedAuthor, todayIso } from './formUtils';
import styles from './admin.module.css';

interface DigestFields {
  date: string;
  author: string;
  title: string;
  summary: string;
  content: string;
}

const blankFields = (): DigestFields => ({ date: todayIso(), author: storedAuthor(), title: '', summary: '', content: '' });

const fieldsOf = (digest: Article): DigestFields => ({
  date: digest.date,
  author: digest.author,
  title: digest.title,
  summary: digest.excerpt,
  content: digest.content,
});

// As on the article page: one h1 (the title), so a "#" heading in the body shows as an h2.
const PREVIEW_COMPONENTS: Components = {
  h1: ({ children }) => <h2>{children}</h2>,
};

export interface EditorFormProps {
  /** The item being edited, or null to create a new one. */
  editing: Article | null;
  /** After a successful save: the dashboard reloads the list and leaves edit mode. */
  onSaved: () => Promise<void>;
  onCancelEdit: () => void;
  /** Whether the form holds unsaved changes, so the dashboard can ask before replacing them. */
  onDirtyChange: (dirty: boolean) => void;
  /** Sends the editor back to sign in if the error means the session has expired. */
  onAuthFailure: (message: string) => boolean;
}

// "New daily digest": type and category are fixed, the read time is worked out from the text,
// and a file can be imported into the content box for review. Nothing publishes until the
// editor presses the button. With `editing`, the same form corrects a digest in place (PUT),
// keeping its id and URL.
export function DigestForm({ editing, onSaved, onCancelEdit, onDirtyChange, onAuthFailure }: EditorFormProps) {
  const [fields, setFields] = useState<DigestFields>(blankFields);
  const [baseline, setBaseline] = useState<DigestFields>(fields);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<SavedNotice | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [importNote, setImportNote] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const panel = useRef<HTMLElement>(null);
  const titleInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  // Load the digest to edit (or a blank form when editing ends), then bring the form into view.
  const editingId = editing?.id ?? null;
  useEffect(() => {
    const next = editing ? fieldsOf(editing) : blankFields();
    setFields(next);
    setBaseline(next);
    setImportNote(null);
    setError(null);
    if (editing) {
      setSaved(null);
      panel.current?.scrollIntoView({ block: 'start' });
      titleInput.current?.focus({ preventScroll: true });
    }
    // Only a change of item reloads the form, not a new copy of the same one after a reload.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingId]);

  const dirty = differs(fields, baseline);
  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);

  const update = (field: keyof DigestFields) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFields((current) => ({ ...current, [field]: event.target.value }));
    setSaved(null);
  };

  const words = useMemo(() => countWords(fields.content), [fields.content]);
  const readTime = readTimeFor(fields.content);
  // The preview may lag a keystroke behind on long digests rather than slow down typing.
  const previewContent = useDeferredValue(fields.content);
  const previewHeadings = useMemo(() => digestHeadings(previewContent), [previewContent]);

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ''; // so choosing the same file again still triggers a change
    if (!file) return;
    if (fields.content.trim() && !window.confirm(`Replace the current content with “${file.name}”?`)) return;
    setImporting(true);
    setImportNote(null);
    try {
      const result = await importDocument(file);
      const useTitle = Boolean(result.title) && !fields.title.trim();
      setFields((current) => ({
        ...current,
        content: useTitle ? result.markdown : result.title ? `# ${result.title}\n\n${result.markdown}` : result.markdown,
        title: useTitle ? (result.title as string) : current.title,
      }));
      setSaved(null);
      const notes = [`Imported “${file.name}”: ${countWords(result.markdown)} words. Review it before publishing.`];
      if (useTitle) notes.push('Its first heading became the title.');
      if (result.skippedImages) {
        notes.push(
          `${result.skippedImages} image${result.skippedImages === 1 ? ' was' : 's were'} left out, because the site doesn’t host images.`,
        );
      }
      setImportNote({ kind: 'ok', text: notes.join(' ') });
    } catch (err) {
      setImportNote({ kind: 'error', text: err instanceof Error ? err.message : 'The file could not be imported.' });
    } finally {
      setImporting(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSaved(null);
    setSubmitting(true);
    const payload: NewArticle = {
      type: DIGEST_TYPE,
      category: DIGEST_CATEGORY,
      // Not shown in this form: kept as they are when editing, defaults for a new digest.
      priority: editing?.priority ?? 'medium',
      tags: editing?.tags ?? [],
      date: fields.date,
      title: fields.title.trim(),
      excerpt: fields.summary.trim(),
      author: fields.author.trim(),
      content: fields.content,
      readTime,
    };
    try {
      const result = editing ? await updateArticle(editing.id, payload) : await createArticle(payload);
      rememberAuthor(payload.author);
      setSaved({ id: result.id, title: result.title, edited: Boolean(editing) });
      if (!editing) {
        const next = blankFields();
        setFields(next);
        setBaseline(next);
        setImportNote(null);
      }
      await onSaved();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'The digest could not be saved.';
      if (!onAuthFailure(message)) setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section ref={panel} className={styles.panel} aria-labelledby="digest-form-title">
      <div className={styles.panelHead}>
        <h2 id="digest-form-title" className={styles.h2}>
          {editing ? 'Edit daily digest' : 'New daily digest'}
        </h2>
        {editing && (
          <p className={styles.editingNote}>
            Editing #{editing.id}. Saving keeps its URL, <span className={styles.nowrap}>#/article/{editing.id}</span>.
          </p>
        )}
      </div>

      <form className={styles.formGrid} onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label htmlFor="digest-date" className={styles.label}>
            Date
          </label>
          <input id="digest-date" type="date" className={styles.input} value={fields.date} onChange={update('date')} required />
        </div>

        <div className={styles.field}>
          <label htmlFor="digest-author" className={styles.label}>
            Author
          </label>
          <input
            id="digest-author"
            className={styles.input}
            value={fields.author}
            onChange={update('author')}
            autoComplete="name"
            aria-describedby="digest-author-hint"
            required
          />
          <p id="digest-author-hint" className={styles.hint}>
            Remembered in this browser for the next digest.
          </p>
        </div>

        <div className={`${styles.field} ${styles.wide}`}>
          <label htmlFor="digest-title" className={styles.label}>
            Title
          </label>
          <input
            ref={titleInput}
            id="digest-title"
            className={styles.input}
            value={fields.title}
            onChange={update('title')}
            required
          />
        </div>

        <div className={`${styles.field} ${styles.wide}`}>
          <label htmlFor="digest-summary" className={styles.label}>
            Summary
          </label>
          <textarea
            id="digest-summary"
            className={styles.input}
            rows={3}
            value={fields.summary}
            onChange={update('summary')}
            aria-describedby="digest-summary-hint"
            required
          />
          <p id="digest-summary-hint" className={styles.hint}>
            Two sentences on the day’s main development, shown under the title on the homepage.
          </p>
        </div>

        <div className={`${styles.wide} ${styles.editor}`}>
          <div className={styles.field}>
            <div className={styles.contentHead}>
              <label htmlFor="digest-content" className={styles.label}>
                Content
              </label>
              <button
                type="button"
                className={styles.secondary}
                onClick={() => fileInput.current?.click()}
                disabled={importing}
                aria-describedby="digest-import-hint"
              >
                {importing ? 'Importing…' : 'Import from file'}
              </button>
              <input
                ref={fileInput}
                type="file"
                accept={IMPORT_ACCEPT}
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
                onChange={handleImport}
              />
            </div>
            <textarea
              id="digest-content"
              className={`${styles.input} ${styles.mono} ${styles.contentBox}`}
              rows={20}
              value={fields.content}
              onChange={update('content')}
              aria-describedby="digest-content-hint digest-import-hint"
              required
            />
            <p id="digest-content-hint" className={styles.hint}>
              Markdown. Start each item with a ## heading: the first three are listed under “In this digest” on the
              homepage.
            </p>
            <p id="digest-import-hint" className={styles.hint}>
              Import accepts .docx, .md and .txt. The text replaces the content above for you to review; nothing is
              published until you press the button.
            </p>
            <div aria-live="polite">
              {importNote && (
                <p className={importNote.kind === 'error' ? styles.error : styles.success} role={importNote.kind === 'error' ? 'alert' : undefined}>
                  {importNote.text}
                </p>
              )}
            </div>
          </div>

          <div className={styles.previewColumn}>
            <p id="digest-preview-label" className={styles.label}>
              Preview
            </p>
            {/* Focusable so the preview can be scrolled from the keyboard. */}
            <div className={styles.preview} role="region" aria-labelledby="digest-preview-label" tabIndex={0}>
              <p className={styles.previewKicker}>
                {formatWeekday(fields.date, 'en')} · {formatFullDate(fields.date, 'en')} · {readTime}
              </p>
              <p className={styles.previewTitle}>{fields.title.trim() || 'Untitled digest'}</p>
              {fields.summary.trim() && <p className={styles.previewSummary}>{fields.summary}</p>}
              <div className={styles.previewContents}>
                <p className={styles.previewLabel}>In this digest, as the homepage will list it</p>
                {previewHeadings.length > 0 ? (
                  <ol className={styles.previewContentsList}>
                    {previewHeadings.map((heading, i) => (
                      <li key={i}>{heading}</li>
                    ))}
                  </ol>
                ) : (
                  <p className={styles.hint}>No ## headings yet, so the homepage won’t show this list.</p>
                )}
              </div>
              {previewContent.trim() ? (
                <div className={styles.previewBody}>
                  <ReactMarkdown components={PREVIEW_COMPONENTS}>{withoutLeadingTitle(previewContent)}</ReactMarkdown>
                </div>
              ) : (
                <p className={styles.hint}>The digest appears here as you type or import it.</p>
              )}
            </div>
          </div>
        </div>

        <div className={styles.formFooter}>
          <div className={styles.footerStatus}>
            <p className={styles.hint}>
              Read time: {readTime} ({words.toLocaleString('en')} words, at about 200 a minute)
            </p>
            <div aria-live="polite">
              {error && (
                <p className={styles.error} role="alert">
                  {error}
                </p>
              )}
              {saved && (
                <p className={styles.success}>
                  {saved.edited ? 'Saved changes to' : 'Published'} “{saved.title}”.{' '}
                  <Link to={`/article/${saved.id}`} className={styles.inlineLink}>
                    View digest
                  </Link>
                </p>
              )}
            </div>
          </div>
          <div className={styles.footerActions}>
            {editing && (
              <button type="button" className={styles.textButton} onClick={onCancelEdit} disabled={submitting}>
                Cancel editing
              </button>
            )}
            <button type="submit" className={styles.primary} disabled={submitting || importing}>
              {submitting ? (editing ? 'Saving…' : 'Publishing…') : editing ? 'Save changes' : 'Publish digest'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
