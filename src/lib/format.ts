import type { Language } from '../contexts/LanguageContext';

// Article dates are stored as 'YYYY-MM-DD'. They are read from the string and never passed
// through new Date('YYYY-MM-DD'), which is UTC midnight and so still the previous day for
// visitors west of UTC.
function parseIsoDate(isoDate: string): [number, number, number] | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
}

// The design's short dates ("3 Dec 2025"). Russian uses the standard abbreviated forms.
const SHORT_MONTHS: Record<Language, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ru: ['янв.', 'февр.', 'мар.', 'апр.', 'мая', 'июн.', 'июл.', 'авг.', 'сент.', 'окт.', 'нояб.', 'дек.'],
};

/** "3 Dec 2025" / "3 дек. 2025": the analysis index. */
export function formatShortDate(isoDate: string, language: Language): string {
  const parts = parseIsoDate(isoDate);
  if (!parts) return isoDate;
  const [year, month, day] = parts;
  return `${day} ${SHORT_MONTHS[language][month - 1]} ${year}`;
}

/** "17 Dec" / "17 дек.": a digest row, where the year is clear from the context. */
export function formatDayMonth(isoDate: string, language: Language): string {
  const parts = parseIsoDate(isoDate);
  if (!parts) return isoDate;
  const [, month, day] = parts;
  return `${day} ${SHORT_MONTHS[language][month - 1]}`;
}

// Full month names: Russian uses the genitive after a day ("18 декабря") and the nominative
// on its own ("Декабрь 2026").
const MONTHS_AFTER_DAY: Record<Language, string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
};
const MONTHS_ALONE: Record<Language, string[]> = {
  en: MONTHS_AFTER_DAY.en,
  ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
};
const WEEKDAYS: Record<Language, string[]> = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  ru: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'],
};

// Day of the week, 0 = Sunday, worked out from the calendar date itself (Sakamoto's method),
// so it never depends on the visitor's time zone.
function weekdayIndex(year: number, month: number, day: number): number {
  const offsets = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
  const y = month < 3 ? year - 1 : year;
  return (y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + offsets[month - 1] + day) % 7;
}

/** "Friday" / "Пятница": above the latest digest's date. */
export function formatWeekday(isoDate: string, language: Language): string {
  const parts = parseIsoDate(isoDate);
  if (!parts) return '';
  return WEEKDAYS[language][weekdayIndex(...parts)];
}

/** "18 December 2026" / "18 декабря 2026": the latest digest's date. */
export function formatFullDate(isoDate: string, language: Language): string {
  const parts = parseIsoDate(isoDate);
  if (!parts) return isoDate;
  const [year, month, day] = parts;
  return `${day} ${MONTHS_AFTER_DAY[language][month - 1]} ${year}`;
}

/** "December 2026" / "Декабрь 2026": a month heading in the digest archive. */
export function formatMonthYear(isoDate: string, language: Language): string {
  const parts = parseIsoDate(isoDate);
  if (!parts) return isoDate;
  const [year, month] = parts;
  return `${MONTHS_ALONE[language][month - 1]} ${year}`;
}

const LONG_LOCALES: Record<Language, string> = { en: 'en-GB', ru: 'ru-RU' };

/** "30 September 2024" / "30 сентября 2024 г.": the article page. */
export function formatLongDate(isoDate: string, language: Language): string {
  const parts = parseIsoDate(isoDate);
  if (!parts) return isoDate;
  const [year, month, day] = parts;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(LONG_LOCALES[language], {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

const HEMISPHERES: Record<Language, Record<'N' | 'S' | 'E' | 'W', string>> = {
  en: { N: 'N', S: 'S', E: 'E', W: 'W' },
  ru: { N: 'с. ш.', S: 'ю. ш.', E: 'в. д.', W: 'з. д.' },
};

/** 41.3 -> "41.30° N" / "41,30° с. ш." */
export function formatCoord(value: number, axis: 'lat' | 'lon', language: Language): string {
  const hemisphere = axis === 'lat' ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W';
  const digits = Math.abs(value).toFixed(2);
  return `${language === 'ru' ? digits.replace('.', ',') : digits}° ${HEMISPHERES[language][hemisphere]}`;
}

/**
 * Read time is stored as the editor typed it ("4 min read") and shown as stored. A language
 * with a template ('{n} мин чтения') gets the same minutes in its own words; anything that
 * doesn't start with a number of minutes is left alone.
 */
export function localizeReadTime(readTime: string, template: string | null): string {
  if (!template) return readTime;
  const match = /^\s*(\d+)\s*min/i.exec(readTime);
  return match ? template.replace('{n}', match[1]) : readTime;
}

export interface DurationTemplates {
  hoursMinutes: string;
  hours: string;
  minutes: string;
}

/** 78 -> "1 h 18 min", 44 -> "44 min", 60 -> "1 h", in the templates' language. */
export function formatDuration(totalMinutes: number, templates: DurationTemplates): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const template = hours === 0 ? templates.minutes : minutes === 0 ? templates.hours : templates.hoursMinutes;
  return template.replace('{h}', String(hours)).replace('{m}', String(minutes));
}
