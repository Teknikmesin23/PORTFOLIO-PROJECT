import type { SupportedLanguage } from './portfolio.ts';

export type BerkshireDocumentFormat = 'html' | 'pdf' | 'html+pdf';

export type BerkshirePermissionStatus =
  | 'official-source-only'
  | 'authorized-republication';

export type BerkshireVerificationStatus =
  | 'verified-official-index'
  | 'verified-live-fetch';

export type StructuredBlock =
  | { type: 'heading'; text: string }
  | { type: 'subheading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'quotation'; text: string; citation?: string }
  | {
      type: 'table';
      caption?: string;
      headers: string[];
      rows: string[][];
    }
  | { type: 'ordered-list'; items: string[] }
  | { type: 'unordered-list'; items: string[] }
  | { type: 'footnote'; marker: string; text: string }
  | { type: 'signature'; lines: string[] };

export interface BerkshireLocalizedContent {
  title: string;
  shortDescription: string;
  contentKindLabel: string;
  blocks: StructuredBlock[];
}

export interface BerkshireLetterEntry {
  id: string;
  entryNumber: string;
  fiscalYear: number;
  author: string;
  authorRole?: string;
  verifiedPublicationDate: string;
  indexUrl: string;
  sourceUrl: string;
  pdfUrl?: string;
  documentFormat: BerkshireDocumentFormat;
  /** Verified via response headers on www.berkshirehathaway.com (X-Frame-Options: SAMEORIGIN). */
  supportsEmbedding: boolean;
  wordCount: number;
  readTimeMinutes: number;
  permissionStatus: BerkshirePermissionStatus;
  verificationStatus: BerkshireVerificationStatus;
  copyrightNotice: string;
  keyTopics: string[];
  verifiedMetrics: {
    metricLabel: string;
    reportedFigure: string;
    benchmarkNote: string;
  }[];
  en: BerkshireLocalizedContent;
  idLocale: BerkshireLocalizedContent;
}

export interface DiscoveredIndexLink {
  fiscalYear: number;
  href: string;
  indexUrl: string;
  documentFormat: BerkshireDocumentFormat;
}

export const BERKSHIRE_INDEX_URL =
  'https://www.berkshirehathaway.com/letters/letters.html';

export const BERKSHIRE_TEXT_SIZES = ['sm', 'base', 'lg', 'xl'] as const;
export type ReaderTextSize = (typeof BERKSHIRE_TEXT_SIZES)[number];

/**
 * Formats a consistent, non-editorial title for an annual shareholder letter.
 */
export function formatBerkshireLetterTitle(
  fiscalYear: number,
  language: SupportedLanguage
): string {
  switch (language) {
    case 'id':
      return `Surat Pemegang Saham Berkshire Hathaway — ${fiscalYear}`;
    case 'zh-CN':
      return `Berkshire Hathaway 致股东信 — ${fiscalYear}`;
    case 'ja':
      return `Berkshire Hathaway 株主書簡 — ${fiscalYear}`;
    case 'ko':
      return `Berkshire Hathaway 주주서한 — ${fiscalYear}`;
    case 'ru':
      return `Письмо акционерам Berkshire Hathaway — ${fiscalYear}`;
    case 'en':
    default:
      return `Berkshire Hathaway Shareholder Letter — ${fiscalYear}`;
  }
}

export function formatBerkshireFormatLabel(format: BerkshireDocumentFormat): string {
  switch (format) {
    case 'html+pdf':
      return 'HTML / PDF';
    case 'pdf':
      return 'PDF';
    case 'html':
    default:
      return 'HTML';
  }
}

export function formatBerkshireTemplate(
  template: string,
  params: { count: number; start: number; end: number }
): string {
  return template
    .replaceAll('{count}', String(params.count))
    .replaceAll('{start}', String(params.start))
    .replaceAll('{end}', String(params.end));
}

export function getBerkshireYearRange(entries: BerkshireLetterEntry[]): {
  count: number;
  start: number;
  end: number;
} {
  if (entries.length === 0) {
    return { count: 0, start: 0, end: 0 };
  }
  let start = entries[0].fiscalYear;
  let end = entries[0].fiscalYear;
  for (const entry of entries) {
    if (entry.fiscalYear < start) start = entry.fiscalYear;
    if (entry.fiscalYear > end) end = entry.fiscalYear;
  }
  return { count: entries.length, start, end };
}

/**
 * Strips raw HTML tags, unsafe URL schemes, and control characters from external or parsed text.
 */
export function sanitizeDocumentText(input: string): string {
  if (!input) return '';
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/javascript:/gi, '')
    .replace(/data:text\/html/gi, '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeStructuredBlocks(
  blocks: StructuredBlock[]
): StructuredBlock[] {
  return blocks
    .map((block): StructuredBlock | null => {
      switch (block.type) {
        case 'heading':
        case 'subheading':
        case 'paragraph': {
          const text = sanitizeDocumentText(block.text);
          return text ? { type: block.type, text } : null;
        }
        case 'quotation': {
          const text = sanitizeDocumentText(block.text);
          const citation = block.citation
            ? sanitizeDocumentText(block.citation)
            : undefined;
          return text ? { type: 'quotation', text, citation } : null;
        }
        case 'table': {
          const headers = block.headers.map(sanitizeDocumentText);
          const rows = block.rows.map((r) => r.map(sanitizeDocumentText));
          if (headers.length === 0 || rows.length === 0) return null;
          return {
            type: 'table',
            caption: block.caption ? sanitizeDocumentText(block.caption) : undefined,
            headers,
            rows
          };
        }
        case 'ordered-list':
        case 'unordered-list': {
          const items = block.items.map(sanitizeDocumentText).filter(Boolean);
          return items.length > 0 ? { type: block.type, items } : null;
        }
        case 'footnote': {
          const marker = sanitizeDocumentText(block.marker) || '*';
          const text = sanitizeDocumentText(block.text);
          return text ? { type: 'footnote', marker, text } : null;
        }
        case 'signature': {
          const lines = block.lines.map(sanitizeDocumentText).filter(Boolean);
          return lines.length > 0 ? { type: block.type, lines } : null;
        }
        default:
          return null;
      }
    })
    .filter((b): b is StructuredBlock => b !== null);
}

export function calculateReadingTimeMinutes(wordCount: number): number {
  if (!Number.isFinite(wordCount) || wordCount <= 0) return 1;
  return Math.max(1, Math.round(wordCount / 220));
}

export function formatReadingTimeLabel(
  minutes: number,
  language: SupportedLanguage
): string {
  switch (language) {
    case 'id':
      return `${minutes} mnt baca`;
    case 'zh-CN':
      return `阅读约 ${minutes} 分钟`;
    case 'ja':
      return `読了約 ${minutes} 分`;
    case 'ko':
      return `약 ${minutes}분 분량`;
    case 'ru':
      return `${minutes} мин чтения`;
    case 'en':
    default:
      return `${minutes} min read`;
  }
}

export function parseBerkshireIndexLinks(html: string): DiscoveredIndexLink[] {
  const re = /<a[^>]+href=["']?([^"'\s>]+)["']?[^>]*>([\s\S]*?)<\/a>/gi;
  const seenYears = new Set<number>();
  const discovered: DiscoveredIndexLink[] = [];
  let match: RegExpExecArray | null;

  while ((match = re.exec(html)) !== null) {
    const href = match[1].trim();
    const label = sanitizeDocumentText(match[2]);
    const yearMatch = label.match(/\b(197[7-9]|19[89]\d|20\d\d)\b/);
    if (!yearMatch) continue;
    if (/letters\.html|ingramspark/i.test(href)) continue;

    const fiscalYear = Number(yearMatch[1]);
    if (fiscalYear < 1977 || seenYears.has(fiscalYear)) {
      continue;
    }
    seenYears.add(fiscalYear);

    const indexUrl = new URL(href, BERKSHIRE_INDEX_URL).toString();
    const documentFormat: BerkshireDocumentFormat = href.toLowerCase().endsWith('.pdf')
      ? 'pdf'
      : fiscalYear >= 1998 && fiscalYear <= 2001
        ? 'html+pdf'
        : fiscalYear >= 2002
          ? 'pdf'
          : 'html';

    discovered.push({
      fiscalYear,
      href,
      indexUrl,
      documentFormat
    });
  }

  return discovered.sort((a, b) => b.fiscalYear - a.fiscalYear);
}

export function sortBerkshireLettersDesc(
  entries: BerkshireLetterEntry[]
): BerkshireLetterEntry[] {
  return [...entries].sort((a, b) => b.fiscalYear - a.fiscalYear);
}

export function filterBerkshireLetters(
  entries: BerkshireLetterEntry[],
  query: string,
  language: SupportedLanguage,
  decade: 'all' | '2020s' | '2010s' | '2000s' | '1990s' | '1970s-80s' = 'all'
): BerkshireLetterEntry[] {
  const q = query.trim().toLowerCase();
  return sortBerkshireLettersDesc(entries).filter((entry) => {
    if (decade === '2020s' && entry.fiscalYear < 2020) return false;
    if (decade === '2010s' && (entry.fiscalYear < 2010 || entry.fiscalYear > 2019))
      return false;
    if (decade === '2000s' && (entry.fiscalYear < 2000 || entry.fiscalYear > 2009))
      return false;
    if (decade === '1990s' && (entry.fiscalYear < 1990 || entry.fiscalYear > 1999))
      return false;
    if (decade === '1970s-80s' && entry.fiscalYear > 1989) return false;

    if (!q) return true;
    const localizedTitle = formatBerkshireLetterTitle(entry.fiscalYear, language).toLowerCase();
    return (
      String(entry.fiscalYear).includes(q) ||
      entry.entryNumber.toLowerCase().includes(q) ||
      entry.author.toLowerCase().includes(q) ||
      entry.verifiedPublicationDate.toLowerCase().includes(q) ||
      entry.indexUrl.toLowerCase().includes(q) ||
      entry.sourceUrl.toLowerCase().includes(q) ||
      (entry.pdfUrl?.toLowerCase().includes(q) ?? false) ||
      entry.documentFormat.toLowerCase().includes(q) ||
      localizedTitle.includes(q) ||
      entry.en.title.toLowerCase().includes(q) ||
      entry.idLocale.title.toLowerCase().includes(q)
    );
  });
}

export function validateBerkshireCatalog(entries: BerkshireLetterEntry[]): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  if (entries.length === 0) {
    return { valid: false, errors: ['Catalog must contain at least one letter'] };
  }

  const years = new Set<number>();
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (years.has(entry.fiscalYear)) {
      errors.push(`Duplicate fiscalYear ${entry.fiscalYear}`);
    }
    years.add(entry.fiscalYear);

    if (i > 0 && entries[i - 1].fiscalYear < entry.fiscalYear) {
      errors.push(
        `Catalog not sorted descending at index ${i}: ${entries[i - 1].fiscalYear} -> ${entry.fiscalYear}`
      );
    }

    if (!entry.author.trim()) {
      errors.push(`Missing author for ${entry.fiscalYear}`);
    }
    if (!/^https:\/\/www\.berkshirehathaway\.com\//i.test(entry.sourceUrl)) {
      errors.push(`Invalid official sourceUrl for ${entry.fiscalYear}`);
    }
    if (!/^https:\/\/www\.berkshirehathaway\.com\//i.test(entry.indexUrl)) {
      errors.push(`Invalid official indexUrl for ${entry.fiscalYear}`);
    }
    if (entry.pdfUrl && !/^https:\/\/www\.berkshirehathaway\.com\/.*\.pdf$/i.test(entry.pdfUrl)) {
      errors.push(`Invalid official pdfUrl for ${entry.fiscalYear}`);
    }
    if (!entry.en.title.trim() || !entry.idLocale.title.trim()) {
      errors.push(`Missing standardized title for ${entry.fiscalYear}`);
    }
    if (entry.en.blocks.length > 0 || entry.idLocale.blocks.length > 0) {
      errors.push(`Static record must reference official URL instead of copying prose for ${entry.fiscalYear}`);
    }
  }

  const { start, end } = getBerkshireYearRange(entries);
  if (start !== 1977) {
    errors.push(`Expected earliest fiscal year 1977, got ${start}`);
  }
  for (let year = start; year <= end; year++) {
    if (!years.has(year)) {
      errors.push(`Missing fiscal year ${year}`);
    }
  }

  return { valid: errors.length === 0, errors };
}
