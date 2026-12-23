import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { type Article, categories } from '../../data/articles';
import { createArticle, type NewArticle, updateArticle } from '../../lib/api';
import type { EditorFormProps } from './DigestForm';
import { differs, type SavedNotice, todayIso } from './formUtils';
import styles from './admin.module.css';

const PRIORITIES = ['high', 'medium', 'low'];
const CATEGORIES = categories.filter((c) => c !== 'All');
// Daily digests have their own form, so this one always makes an "Article".
const ARTICLE_TYPE = 'Article';

interface ArticleFields {
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: string;
  priority: string;
  author: string;
  tags: string;
  content: string;
}

const blankFields = (): ArticleFields => ({
  title: '',
  excerpt: '',
  date: todayIso(),
  readTime: '5 min read',
  category: 'Geopolitics',
  priority: 'medium',
  author: '',
  tags: '',
  content: '',
});

const fieldsOf = (article: Article): ArticleFields => ({
  title: article.title,
  excerpt: article.excerpt,
  date: article.date,
  readTime: article.readTime,
  category: article.category,
  priority: article.priority,
  author: article.author,
  tags: article.tags.join(', '),
  content: article.content,
});

// "New article", and with `editing` the same form corrects an article in place (PUT).
export function ArticleForm({ editing, onSaved, onCancelEdit, onDirtyChange, onAuthFailure }: EditorFormProps) {
  const [fields, setFields] = useState<ArticleFields>(blankFields);
  const [baseline, setBaseline] = useState<ArticleFields>(fields);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<SavedNotice | null>(null);
  const [error, setError] = useState<string | null>(null);
  const panel = useRef<HTMLElement>(null);
  const titleInput = useRef<HTMLInputElement>(null);

  const editingId = editing?.id ?? null;
  useEffect(() => {
    const next = editing ? fieldsOf(editing) : blankFields();
    setFields(next);
    setBaseline(next);
    setError(null);
    if (editing) {
      setSaved(null);
      panel.current?.scrollIntoView({ block: 'start' });
      titleInput.current?.focus({ preventScroll: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingId]);

  const dirty = differs(fields, baseline);
  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);

  const update =
    (field: keyof ArticleFields) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setFields((current) => ({ ...current, [field]: event.target.value }));
      setSaved(null);
    };

  // An article saved under a category that has since left the list keeps it when edited.
  const categoryOptions = CATEGORIES.includes(fields.category) ? CATEGORIES : [...CATEGORIES, fields.category];

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSaved(null);
    setSubmitting(true);
    const payload: NewArticle = {
      type: editing?.type ?? ARTICLE_TYPE,
      title: fields.title.trim(),
      excerpt: fields.excerpt.trim(),
      date: fields.date,
      readTime: fields.readTime.trim(),
      category: fields.category,
      priority: fields.priority,
      author: fields.author.trim(),
      tags: fields.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      content: fields.content,
    };
    try {
      const result = editing ? await updateArticle(editing.id, payload) : await createArticle(payload);
      setSaved({ id: result.id, title: result.title, edited: Boolean(editing) });
      if (!editing) {
        const next = blankFields();
        setFields(next);
        setBaseline(next);
      }
      await onSaved();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'The article could not be saved.';
      if (!onAuthFailure(message)) setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section ref={panel} className={styles.panel} aria-labelledby="article-form-title">
      <div className={styles.panelHead}>
        <h2 id="article-form-title" className={styles.h2}>
          {editing ? 'Edit article' : 'New article'}
        </h2>
        {editing && (
          <p className={styles.editingNote}>
            Editing #{editing.id}. Saving keeps its URL, <span className={styles.nowrap}>#/article/{editing.id}</span>.
          </p>
        )}
      </div>

      <form className={styles.formGrid} onSubmit={handleSubmit}>
        <div className={`${styles.field} ${styles.wide}`}>
          <label htmlFor="article-title" className={styles.label}>
            Title
          </label>
          <input
            ref={titleInput}
            id="article-title"
            className={styles.input}
            value={fields.title}
            onChange={update('title')}
            required
          />
        </div>

        <div className={`${styles.field} ${styles.wide}`}>
          <label htmlFor="article-excerpt" className={styles.label}>
            Excerpt
          </label>
          <textarea
            id="article-excerpt"
            className={styles.input}
            rows={2}
            value={fields.excerpt}
            onChange={update('excerpt')}
            aria-describedby="article-excerpt-hint"
            required
          />
          <p id="article-excerpt-hint" className={styles.hint}>
            A short summary of the article.
          </p>
        </div>

        <div className={styles.field}>
          <label htmlFor="article-category" className={styles.label}>
            Category
          </label>
          <select id="article-category" className={styles.input} value={fields.category} onChange={update('category')}>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="article-date" className={styles.label}>
            Date
          </label>
          <input
            id="article-date"
            type="date"
            className={styles.input}
            value={fields.date}
            onChange={update('date')}
            required
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="article-read-time" className={styles.label}>
            Read time
          </label>
          <input
            id="article-read-time"
            className={styles.input}
            value={fields.readTime}
            onChange={update('readTime')}
            aria-describedby="article-read-time-hint"
            required
          />
          <p id="article-read-time-hint" className={styles.hint}>
            For example “5 min read”. The Russian site shows the minutes in Russian.
          </p>
        </div>

        <div className={styles.field}>
          <label htmlFor="article-author" className={styles.label}>
            Author
          </label>
          <input
            id="article-author"
            className={styles.input}
            value={fields.author}
            onChange={update('author')}
            autoComplete="name"
            required
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="article-priority" className={styles.label}>
            Priority
          </label>
          <select id="article-priority" className={styles.input} value={fields.priority} onChange={update('priority')}>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority.charAt(0).toUpperCase() + priority.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className={`${styles.field} ${styles.wide}`}>
          <label htmlFor="article-tags" className={styles.label}>
            Tags
          </label>
          <input
            id="article-tags"
            className={styles.input}
            value={fields.tags}
            onChange={update('tags')}
            aria-describedby="article-tags-hint"
          />
          <p id="article-tags-hint" className={styles.hint}>
            Separate tags with commas, for example “Central Asia, Energy”.
          </p>
        </div>

        <div className={`${styles.field} ${styles.wide}`}>
          <label htmlFor="article-content" className={styles.label}>
            Content
          </label>
          <textarea
            id="article-content"
            className={`${styles.input} ${styles.mono}`}
            rows={16}
            value={fields.content}
            onChange={update('content')}
            aria-describedby="article-content-hint"
            required
          />
          <p id="article-content-hint" className={styles.hint}>
            Markdown. Use ## for section headings; the title above is shown as the article’s heading.
          </p>
        </div>

        <div className={styles.formFooter}>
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
                  View article
                </Link>
              </p>
            )}
          </div>
          <div className={styles.footerActions}>
            {editing && (
              <button type="button" className={styles.textButton} onClick={onCancelEdit} disabled={submitting}>
                Cancel editing
              </button>
            )}
            <button type="submit" className={styles.primary} disabled={submitting}>
              {submitting ? (editing ? 'Saving…' : 'Publishing…') : editing ? 'Save changes' : 'Publish article'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
