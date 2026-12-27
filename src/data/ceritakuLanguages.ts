import { CERITAKU_CHAPTERS, type BookChapter } from './ceritakuBook';
import { CERITAKU_ENGLISH_FRONT } from './ceritakuEnglishFront';
import { CERITAKU_ENGLISH_MIDDLE } from './ceritakuEnglishMiddle';
import { CERITAKU_ENGLISH_END } from './ceritakuEnglishEnd';
import { CERITAKU_SUPPLEMENT_ENGLISH_LABELS, CERITAKU_SUPPLEMENT_ENGLISH_PARAGRAPHS, CERITAKU_ORIGINAL_ADDITIONS } from './ceritakuSupplement';

export type BookLanguage = 'en' | 'id';

const ENGLISH_LABELS: Record<string, [string, string]> = {
  ...CERITAKU_SUPPLEMENT_ENGLISH_LABELS,
  "persembahan": [
    "Dedication",
    "Dedication"
  ],
  "kata-pengantar": [
    "Preface",
    "Preface"
  ],
  "daftar-isi": [
    "Table of Contents",
    "Table of Contents"
  ],
  "prolog": [
    "Prologue",
    "When Coming Home Is No Longer About a Place"
  ],
  "bab-1": [
    "Chapter I",
    "The Girl in That Classroom"
  ],
  "bab-2": [
    "Chapter II",
    "When Time Brought Us Together Again"
  ],
  "bab-3": [
    "Chapter III",
    "The Morning My World Changed"
  ],
  "bab-4": [
    "Chapter IV",
    "The Door That Finally Opened"
  ],
  "bab-5": [
    "Chapter V",
    "How Far Must I Go?"
  ],
  "bab-6": [
    "Chapter VI",
    "When Dreams Come Too Late"
  ],
  "bab-7": [
    "Chapter VII",
    "The Price of Ambition"
  ],
  "bab-8": [
    "Chapter VIII",
    "Thirty Days That Taught Me About Life"
  ],
  "bab-9": [
    "Chapter IX",
    "September and Everything That Went Away"
  ],
  "bab-10": [
    "Chapter X",
    "In a City Far from Home"
  ],
  "bab-11": [
    "Chapter XI",
    "Between Light and Darkness"
  ],
  "bab-12": [
    "Chapter XII",
    "A Home I Hope to Build Someday"
  ],
  "epilog": [
    "Epilogue",
    "My Story Is Not Over"
  ],
  "doa": [
    "Closing Prayer",
    "To You, Where Every Journey Ends"
  ],
  "catatan-penulis": [
    "Closing Note",
    "Before I Close These Pages"
  ],
  "sampul-belakang": [
    "Back Cover",
    "My Story Is Not Over"
  ]
};

const ENGLISH_PARAGRAPHS: Record<string, string[]> = {
  ...CERITAKU_ENGLISH_FRONT, ...CERITAKU_ENGLISH_MIDDLE, ...CERITAKU_ENGLISH_END, ...CERITAKU_SUPPLEMENT_ENGLISH_PARAGRAPHS,
};

export function getReaderChapterLabel(slug: string, language: BookLanguage, fallbackLabel: string, fallbackTitle: string) {
  if (language === 'en' && ENGLISH_LABELS[slug]) {
    const [label, title] = ENGLISH_LABELS[slug];
    return { label, title };
  }
  const original = CERITAKU_CHAPTERS.find(chapter => chapter.slug === slug);
  return { label: original?.label ?? fallbackLabel, title: original?.title ?? fallbackTitle };
}

const ENGLISH_CHAPTERS: BookChapter[] = CERITAKU_CHAPTERS.map(chapter => {
  const { label, title } = getReaderChapterLabel(chapter.slug, 'en', chapter.label, chapter.title);
  let index = 0;
  const originalTranslation = ENGLISH_PARAGRAPHS[chapter.slug];
  const addition = CERITAKU_ORIGINAL_ADDITIONS[chapter.slug];
  const translated = originalTranslation && addition
    ? originalTranslation.flatMap((text, i) => i === addition.after ? [text, addition.en] : [text])
    : originalTranslation;
  return {
    ...chapter, label, title,
    paragraphs: chapter.slug === 'daftar-isi'
      ? CERITAKU_CHAPTERS.map(item => {
          const [entryLabel, entryTitle] = ENGLISH_LABELS[item.slug] ?? [item.label, item.title];
          return { kind: 'text' as const, text: entryLabel === entryTitle ? entryTitle : entryLabel + ': ' + entryTitle };
        })
      : chapter.paragraphs.map(block => {
          if (block.kind === 'signature-space') {
            return { ...block, dateLabel: block.dateLabel.replace('Desember', 'December'), closingLine: block.closingLine === 'Penulis' ? 'Author' : block.closingLine };
          }
          if (chapter.slug === 'sampul-belakang') return { ...block, text: 'The end of a chapter, not the end of my story.' };
          const text = translated?.[index++];
          if (typeof text !== 'string') throw new Error('Missing English translation: ' + chapter.slug);
          return { ...block, text };
        }),
  };
});
// Separate the three original introspective questions from their answers.
function withReflectiveDialogue(chapters: BookChapter[]): BookChapter[] {
  return chapters.map(chapter => chapter.slug !== 'bab-11' ? chapter : {
    ...chapter,
    paragraphs: chapter.paragraphs.flatMap<BookChapter['paragraphs'][number]>(block => {
      if (block.kind !== 'text') return [block];
      const match = /^(Who am I\?|What do I want\?|What can I give\?) ([^?]+\?) (.+)$/.exec(block.text);
      if (!match) return [block];
      return [{ kind: 'question' as const, text: match[1] + ' ' + match[2] }, { ...block, text: match[3] }];
    }),
  });
}
const FORMATTED_ENGLISH_CHAPTERS = withReflectiveDialogue(ENGLISH_CHAPTERS);
const FORMATTED_INDONESIAN_CHAPTERS = withReflectiveDialogue(CERITAKU_CHAPTERS);

export function getBookChapters(language: BookLanguage): BookChapter[] {
  return language === 'en' ? FORMATTED_ENGLISH_CHAPTERS : FORMATTED_INDONESIAN_CHAPTERS;
}

/** Existing verified-admin content rows override prose in either book edition.
 * The permanent chapter IDs and formatting stay intact, and contents regenerate. */
export function getManagedBookChapters(language: BookLanguage, rows: readonly import('../context/PortfolioManagementContext').PortfolioRow[]): BookChapter[] {
 const defaults = getBookChapters(language);
 const relevant = new Map(rows.filter(row => row.group_key === 'bookChapters' && row.status === 'visible' && Object.keys(row.localized[language] || {}).length > 0).map(row => [row.entry_id, row]));
 if (!relevant.size) return defaults;
 const mapped = defaults.map(chapter => {
  const row = relevant.get(chapter.slug);
  if (!row) return chapter;
  const value = (key: string, fallback: string) => {
   const text = row.localized[language]?.[key];
   return typeof text === 'string' && text.trim() ? text : fallback;
  };
  return { ...chapter, title: value('title', chapter.title), label: value('label', chapter.label),
   subtitle: value('subtitle', chapter.subtitle || '') || undefined,
   reflectionQuote: value('reflectionQuote', chapter.reflectionQuote || '') || undefined,
   paragraphs: chapter.paragraphs.map((block, i) => block.kind === 'signature-space' ? block :
     { ...block, text: value('paragraph_' + String(i + 1).padStart(2,'0'), block.text) })
  };
 });
 return mapped.map(chapter => chapter.slug !== 'daftar-isi' ? chapter : { ...chapter,
  paragraphs: mapped.map(item => ({ kind: 'text' as const, text: item.label === item.title ? item.title : item.label + ': ' + item.title }))
 });
}
