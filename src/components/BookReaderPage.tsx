import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Link2,
  List,
  Moon,
  ScrollText,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import CeritakuBookCover from '@/src/components/ui/CeritakuBookCover';
import { useThemeMode } from '@/src/context/PreferencesContext';
import { getBookChapters, getReaderChapterLabel, type BookLanguage } from '@/src/data/ceritakuLanguages';
import { LANGUAGE_OPTIONS } from '@/src/data/translations';
import {
  getBookReaderStrings,
  getLocalizedBookMeta,
} from '@/src/data/bookReaderTranslations';
import {
  CERITAKU_BOOK_META,
  CERITAKU_BOOK_ROUTE,
  CERITAKU_SIGNATURE_URL,
  countBookWords,
  estimateReadingMinutes,
  findBookChapterBySlug,
  type BookChapter,
  type BookParagraphBlock,
} from '@/src/data/ceritakuBook';

function BookLanguageFlag({ code }: { code: string }) {
  return code === 'id' ? (
    <svg aria-hidden="true" viewBox="0 0 60 36" className="h-3.5 w-[21px] shrink-0 rounded-[2px] border border-black/15" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="36" fill="#fff"/><rect width="60" height="18" fill="#ce1126"/>
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 60 36" className="h-3.5 w-[21px] shrink-0 rounded-[2px] border border-black/15" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="36" fill="#012169"/>
      <path d="M0 0L60 36M60 0L0 36" stroke="#fff" strokeWidth="7"/>
      <path d="M0 0L60 36M60 0L0 36" stroke="#C8102E" strokeWidth="3.5"/>
      <path d="M30 0V36M0 18H60" stroke="#fff" strokeWidth="11"/>
      <path d="M30 0V36M0 18H60" stroke="#C8102E" strokeWidth="6"/>
    </svg>
  );
}

function getReaderViewportBand() {
  return typeof window === 'undefined' ? 800 : Math.floor(window.innerHeight / 20) * 20;
}

function getReaderWidthBand() {
  return typeof window === 'undefined' ? 1440 : Math.floor(window.innerWidth / 20) * 20;
}

function useReaderWidthBand() {
  const [width, setWidth] = useState(getReaderWidthBand);
  useEffect(() => {
    let raf = 0;
    const onResize = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => setWidth(getReaderWidthBand()));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => { window.removeEventListener('resize', onResize); if (raf) window.cancelAnimationFrame(raf); };
  }, []);
  return width;
}

function useReaderViewportBand() {
  const [height, setHeight] = useState(getReaderViewportBand);
  useEffect(() => {
    let raf = 0;
    const onResize = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => setHeight(getReaderViewportBand()));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => { window.removeEventListener('resize', onResize); if (raf) window.cancelAnimationFrame(raf); };
  }, []);
  return height;
}

function IntroTypedQuote({ text, reducedMotion }: { text: string; reducedMotion: boolean }) {
  const [count, setCount] = useState(reducedMotion ? text.length : 0);
  useEffect(() => {
    if (reducedMotion) { setCount(text.length); return; }
    setCount(0);
    let n = 0;
    const timer = window.setInterval(() => {
      n = Math.min(text.length, n + 2);
      setCount(n);
      if (n >= text.length) window.clearInterval(timer);
    }, 28);
    return () => window.clearInterval(timer);
  }, [text, reducedMotion]);
  return (
    <span className="relative block">
      <span className="sr-only">{text}</span>
      <span className="invisible block" aria-hidden="true">{text}</span>
      <span className="absolute inset-0 block" aria-hidden="true">
        {text.slice(0, count)}
        {count < text.length && <span className="ml-0.5 inline-block h-[0.9em] w-px animate-pulse bg-current align-middle opacity-70" />}
      </span>
    </span>
  );
}

const BOOKMARK_STORAGE_KEY = 'daffa_ceritaku_bookmark_slug';
const SOUND_STORAGE_KEY = 'daffa_ceritaku_sound_enabled';

type ReadMode = 'book' | 'scroll';
type FlipDirection = 'next' | 'prev';

const DESKTOP_SETTLE_MAX_MS = 620;
const MOBILE_SETTLE_MAX_MS = 510;
const DRAG_COMPLETE_THRESHOLD = 0.22;
const FLICK_VELOCITY_THRESHOLD = 0.45;
const TOC_PAGE_SIZE = 6;

// Join adjacent tangents to form a continuous, inextensible page arc.
function paperBendPanels(progress: number, count: number) {
  const p = Math.max(0, Math.min(1, progress));
  const bend = Math.sin(Math.PI * p);
  let x = 0;
  let z = 0;
  return Array.from({ length: count }, (_, index) => {
    const u = (index + 0.5) / count;
    const t = Math.PI * p + bend * (1.88 * (u - 0.48) + 0.20 * Math.sin(2 * Math.PI * u));
    const panel = { x, z, degrees: t * 180 / Math.PI, u, bend };
    x += Math.cos(t) / count;
    z += Math.sin(t) / count;
    return panel;
  });
}

function CurlingPaper({
  direction, progress, width, front, back, mobile = false,
}: {
  direction: 'next' | 'prev';
  progress: number;
  width: number;
  front: ReactNode;
  back?: ReactNode;
  mobile?: boolean;
}) {
  const startsAtLeft = mobile || direction === 'next';
  const edge = startsAtLeft ? 'left' : 'right';
  const count = mobile ? 8 : 12;
  const phase = mobile && direction === 'prev' ? 1 - progress : progress;
  const panels = paperBendPanels(phase, count);
  // Extend only the internal edges so anti-aliased joins cannot reveal the sheet underneath.
  const faceMetrics = (index: number) => {
    const before = index === 0 ? 0 : 1.05;
    const after = index === count - 1 ? 0 : 1.05;
    const overlap = before + after;
    return {
      face: { left: -before, right: -after, opacity: 1 },
      art: {
        width: `calc(${count * 100}% - ${count * overlap}px)`,
        left: `calc(${-index * 100}% + ${before + index * overlap}px)`,
      },
    };
  };
  return (
    <div
      aria-hidden="true"
      data-testid={`book-flip-sheet-${direction}`}
      data-flip-progress={progress.toFixed(3)}
      className={`br-leaf pointer-events-none absolute inset-y-0 z-30 ${mobile ? 'inset-x-0' : (startsAtLeft ? 'right-0 w-1/2' : 'left-0 w-1/2')}`}
    >
      {panels.map(({ x, z, degrees, u, bend }, index) => {
        const frontIndex = startsAtLeft ? index : count - 1 - index;
        const backIndex = count - 1 - frontIndex;
        const frontFace = faceMetrics(frontIndex);
        const backFace = faceMetrics(backIndex);
        const shade = bend * (0.08 + 0.21 * Math.abs(Math.cos((degrees + 12) * Math.PI / 180)));
        const shadeAlpha = shade.toFixed(3);
        return (
          <div
            key={index}
            data-paper-rib={index}
            className="absolute inset-y-0"
            style={{
              [edge]: `${x * 100}%`,
              width: `${100 / count}%`,
              transformStyle: 'preserve-3d',
              transformOrigin: `${edge} center`,
              transform: `translateZ(${z * width}px) rotateY(${startsAtLeft ? -degrees : degrees}deg)`,
            }}
          >
            <div className="br-leaf-face" style={{ ...frontFace.face, transform: 'translateZ(0.08px)' }}>
              <div className="absolute inset-y-0" style={frontFace.art}>
                {front}
              </div>
              <span className="pointer-events-none absolute inset-0" style={{ backgroundColor: `rgba(65,39,21,${shadeAlpha})`, opacity: 0.75 - u * 0.2 }} />
            </div>
            <div className={`br-leaf-face ${mobile ? 'br-leaf-back-blank' : ''}`} style={{ ...backFace.face, transform: 'rotateY(180deg) translateZ(0.08px)' }}>
              <div className="absolute inset-y-0" style={backFace.art}>
                {back}
              </div>
              <span className="pointer-events-none absolute inset-0" style={{ backgroundColor: `rgba(65,39,21,${shadeAlpha})` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

type ProseLineMeasure = (text: string, indented?: boolean, italic?: boolean, bold?: boolean) => number;

interface PaginationProfile {
  charsPerLine: number;
  measureProse?: ProseLineMeasure;
  canJustifyTail?: (text: string, indented: boolean, italic: boolean) => boolean;
  maxLines: number;
  headerBaseLines: number;
  signatureLines: number;
  quoteOverheadLines: number;
  paragraphGapLines: number;
  questionGapLines: number;
  titleLineThreshold: number;
}

const SPREAD_PROFILE: PaginationProfile = {
  charsPerLine: 55,
  maxLines: 17.4,
  headerBaseLines: 3.1,
  signatureLines: 6.4,
  quoteOverheadLines: 1.9,
  paragraphGapLines: 0.65,
  questionGapLines: 0.5,
  titleLineThreshold: 28,
};

const MOBILE_PROFILE: PaginationProfile = {
  charsPerLine: 42,
  maxLines: 19.8,
  headerBaseLines: 3.1,
  signatureLines: 6.8,
  quoteOverheadLines: 1.8,
  paragraphGapLines: 0.65,
  questionGapLines: 0.5,
  titleLineThreshold: 24,
};

interface BookPageModel {
  pageNumber: number;
  kind: 'title' | 'chapter' | 'blank';
  chapterSlug: string;
  chapterLabel: string;
  chapterTitle: string;
  chapterSubtitle?: string;
  isChapterStart: boolean;
  isChapterEnd: boolean;
  blocks: (BookParagraphBlock & { continued?: boolean; continues?: boolean })[];
  reflectionQuote?: string;
  sectionType?: BookChapter['sectionType'];
}

function pageContainsChapter(page: BookPageModel | undefined, slug: string, openingOnly = false): boolean {
  if (!page || page.kind !== 'chapter') return false;
  return page.chapterSlug === slug && (!openingOnly || page.isChapterStart);
}

function estimateWrappedLines(text: string, charsPerLine: number): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  const words = cleaned.split(/\s+/);
  let lines = 1;
  let currentLen = 0;
  for (const w of words) {
    const needed = currentLen === 0 ? w.length : currentLen + 1 + w.length;
    if (needed <= charsPerLine) {
      currentLen = needed;
    } else {
      lines += 1;
      currentLen = w.length;
    }
  }
  return lines;
}

// Measure the actual reader font in CSS pixels. A small safety margin protects
// fallback fonts and the browser's line-balancing / hyphenation behavior.
function makeProseLineMeasure(proseWidth: number, fontSize: number, language: string): { measure?: ProseLineMeasure; canJustifyTail?: (text: string, indented: boolean, italic: boolean) => boolean; dispose: () => void } {
  if (typeof document === 'undefined' || !document.body) return { dispose: () => {} };
  const probe = document.createElement('div');
  const paragraph = document.createElement('p');
  const lineHeight = fontSize * 1.66;
  probe.style.cssText = 'position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none;contain:layout style paint;width:' + Math.max(120, proseWidth - 4) + 'px';
  probe.setAttribute('aria-hidden', 'true');
  probe.lang = language;
  paragraph.style.cssText = 'margin:0;padding:0;box-sizing:border-box;font-family:Cambria,"EB Garamond",Georgia,serif;font-size:' + fontSize + 'px;line-height:' + lineHeight + 'px;letter-spacing:0.004em;text-align:justify;text-align-last:start;word-spacing:normal;overflow-wrap:break-word;hyphens:auto;text-wrap:wrap;';
  paragraph.style.setProperty('hyphenate-limit-chars', '6 3 3');
  probe.append(paragraph);
  document.body.append(probe);
  const cache = new Map<string, number>();
  const prepare = (text: string, indented: boolean, italic: boolean, bold = false) => {
    paragraph.style.textIndent = indented ? '1.25em' : '0';
    paragraph.style.fontStyle = italic ? 'italic' : 'normal';
    paragraph.style.fontWeight = bold ? '600' : '400';
    paragraph.textContent = text;
  };
  const measure: ProseLineMeasure = (text, indented = true, italic = false, bold = false) => {
    const cleaned = text.trim();
    if (!cleaned) return 0;
    const key = (indented ? 'i' : '-') + (italic ? 't' : '-') + (bold ? 'b' : '-') + cleaned;
    const saved = cache.get(key);
    if (saved !== undefined) return saved;
    prepare(cleaned, indented, italic, bold);
    const lines = Math.max(1, Math.round(paragraph.getBoundingClientRect().height / lineHeight));
    cache.set(key, lines);
    return lines;
  };
  const canJustifyTail = (text: string, indented: boolean, italic: boolean) => {
    prepare(text.trim(), indented, italic);
    const range = document.createRange();
    range.selectNodeContents(paragraph);
    const rects = Array.from(range.getClientRects()).filter(rect => rect.width > 0);
    const last = rects.at(-1);
    // Justify the final line of a continued paragraph only when it was already
    // nearly full. Never stretch a sparse line into wide gaps between words.
    return !!last && last.width >= paragraph.clientWidth * 0.90;
  };
  return { measure, canJustifyTail, dispose: () => probe.remove() };
}

function estimateProseLines(text: string, profile: PaginationProfile, indented = true, italic = false, bold = false): number {
  return profile.measureProse?.(text, indented, italic, bold) ?? estimateWrappedLines(text, profile.charsPerLine);
}

function estimateBlockLines(block: BookParagraphBlock & { continued?: boolean }, profile: PaginationProfile): number {
  if (block.kind === 'signature-space') return profile.signatureLines;
  if (block.kind === 'question') {
    return (
      Math.max(estimateWrappedLines(block.text, Math.max(20, profile.charsPerLine - 4)), estimateProseLines(block.text, profile, false, true, true)) +
      profile.questionGapLines
    );
  }
  return estimateProseLines(block.text, profile, !block.continued, !!block.italic, !!block.bold) + profile.paragraphGapLines;
}

function splitProseToFill(
  text: string,
  profile: PaginationProfile,
  remainingLines: number,
  _reserveTailLines = 0,
  minTailLines = 2,
  italic = false,
  indented = true,
): [string, string, boolean] | null {
  const lineBudget = Math.floor(remainingLines - profile.paragraphGapLines);
  if (lineBudget < 1) return null;
  const breaks = [...text.matchAll(/\s+/g)].map(match => match.index ?? 0).filter(index => index > 0);
  let low = 0;
  let high = breaks.length - 1;
  let best = -1;
  // Binary-search the last whole word that fits the remaining measured space.
  while (low <= high) {
    const mid = (low + high) >> 1;
    const lines = estimateProseLines(text.slice(0, breaks[mid]), profile, indented, italic);
    if (lines <= lineBudget) { best = mid; low = mid + 1; }
    else high = mid - 1;
  }
  if (best < 0) return null;
  let chosen: number | undefined;
  for (let i = best; i >= 0; i -= 1) {
    const index = breaks[i];
    const head = text.slice(0, index).trimEnd();
    const tail = text.slice(index).trimStart();
    const headLines = estimateProseLines(head, profile, indented, italic);
    const tailLines = estimateProseLines(tail, profile, false, italic);
    if ((indented && headLines < 2) || tailLines < minTailLines) continue;
    chosen = index;
    break;
  }
  if (chosen === undefined) return null;
  const head = text.slice(0, chosen).trimEnd();
  return [head, text.slice(chosen).trimStart(), profile.canJustifyTail?.(head, indented, italic) ?? false];
}

function estimateChapterHeaderLines(ch: BookChapter, profile: PaginationProfile): number {
  const titleLines = estimateWrappedLines(ch.title, profile.titleLineThreshold);
  const subtitleLines = ch.subtitle
    ? estimateWrappedLines(ch.subtitle, Math.max(24, profile.charsPerLine - 2)) * 0.85
    : 0;
  return profile.headerBaseLines + Math.max(0, titleLines - 1) * 1.15 + subtitleLines;
}

/**
 * Paginates the book with explicit word-wrap line estimation so every single
 * page fits comfortably inside its matte folio with zero internal scrolling.
 */
function paginateBook(chapters: BookChapter[], isDesktopSpread: boolean, roomyFront = false, narrowMobile = false, viewportHeight = 800, viewportWidth = 1440, language = 'en'): BookPageModel[] {
  // The enlarged reader's spread follows its nine-column desktop grid.
  // Reserve the printed margins, hardcover, running header and folio number.
  const gridWidth = Math.min(1500, viewportWidth) - 48;
  const spreadWidth = Math.min(1100, (gridWidth - 11 * 28) * 9 / 12 + 8 * 28);
  const proseWidth = (spreadWidth - 16) / 2 - 80;
  const shellHeight = Math.max(320, Math.min(700, viewportHeight - 100));
  // Use the additional safe line on roomy spreads, reserving extra margin on short screens.
  const availableTextHeight = Math.max(180, shellHeight - (shellHeight >= 540 ? 115 : 125));
  const singleShellHeight = Math.max(540, Math.min(640, viewportHeight - 165));
  const singleProseWidth = Math.min(1100, viewportWidth - 48) - 16 - 64;
  const measurement = isDesktopSpread ? makeProseLineMeasure(proseWidth, 15.4, language)
    : viewportWidth >= 768 ? makeProseLineMeasure(singleProseWidth, 14.8, language)
    : { dispose: () => {} };
  const tocMeasurement = viewportWidth >= 768 ? makeProseLineMeasure((isDesktopSpread ? proseWidth : singleProseWidth) - 70, viewportWidth >= 1024 ? 15.4 : 14.8, language) : { dispose: () => {} };
  const measureToc = 'measure' in tocMeasurement ? tocMeasurement.measure : undefined;
  const tocTitleMeasurement = viewportWidth >= 768 ? makeProseLineMeasure((isDesktopSpread ? proseWidth : singleProseWidth) - (language === 'en' ? 147 : 116), viewportWidth >= 1024 ? 15.4 : 14.8, language) : { dispose: () => {} };
  const measureTocTitle = 'measure' in tocTitleMeasurement ? tocTitleMeasurement.measure : undefined;
  const measureProse = 'measure' in measurement ? measurement.measure : undefined;
  const canJustifyTail = undefined;
  try {
  const fittedSpread = {
    ...SPREAD_PROFILE,
    charsPerLine: Math.max(30, Math.min(63, Math.floor(proseWidth / 7.6))),
    measureProse, canJustifyTail,
    maxLines: Math.max(7.5, (availableTextHeight + 10) / 25.564),
    paragraphGapLines: 10 / 25.564,
    headerBaseLines: 3.9,
    signatureLines: 7.8,
    titleLineThreshold: Math.max(19, Math.min(30, Math.floor(proseWidth / 15))),
  };
  const standardProfile = isDesktopSpread ? fittedSpread : viewportWidth >= 768 ? {...MOBILE_PROFILE, measureProse, canJustifyTail, maxLines: Math.max(12, (singleShellHeight - 102) / 24.272), paragraphGapLines: 10 / 24.272, headerBaseLines: 3.9, signatureLines: 7.8} : narrowMobile ? { ...MOBILE_PROFILE, charsPerLine: 34, maxLines: 19.8, titleLineThreshold: 23 } : MOBILE_PROFILE;
  const pages: BookPageModel[] = [];

  pages.push({
    pageNumber: 1,
    kind: 'title',
    chapterSlug: chapters[0]?.slug ?? 'persembahan',
    chapterLabel: CERITAKU_BOOK_META.edition,
    chapterTitle: CERITAKU_BOOK_META.title,
    chapterSubtitle: CERITAKU_BOOK_META.subtitle,
    isChapterStart: true,
    isChapterEnd: true,
    blocks: [],
  });

  let nextNum = 2;

  for (const ch of chapters) {
    // Keep the rear board on the right; add a leaf only if required by parity.
    if (isDesktopSpread && ch.slug === 'sampul-belakang') {
      const blankCount = nextNum % 2 === 0 ? 0 : 1;
      for (let i = 0; i < blankCount; i += 1) {
        const isFacingCover = i === blankCount - 1;
        const prior = pages[pages.length - 1];
        pages.push({
          pageNumber: nextNum++, kind: 'blank', chapterSlug: isFacingCover ? ch.slug : prior.chapterSlug,
          chapterLabel: isFacingCover ? ch.label : prior.chapterLabel, chapterTitle: isFacingCover ? ch.title : prior.chapterTitle,
          isChapterStart: false, isChapterEnd: false, blocks: [], sectionType: ch.sectionType,
        });
      }
    }
    const isRoomyChapter = ch.sectionType === 'chapter';
    const roomyProfile = isDesktopSpread && roomyFront && isRoomyChapter
      ? { ...standardProfile, maxLines: Math.max(7.5, (availableTextHeight + 10) / 24.486) , paragraphGapLines: 10 / 24.486 }
      : standardProfile;
    const profile = (ch.slug === 'daftar-isi' || ch.paragraphs.some(block => block.kind === 'signature-space')) && (isDesktopSpread || viewportWidth >= 768)
      ? ch.slug === 'kata-pengantar'
        ? { ...roomyProfile, signatureLines: 6.3 }
        : { ...roomyProfile, maxLines: roomyProfile.maxLines - roomyProfile.paragraphGapLines }
      : roomyProfile;
    const headerLines = estimateChapterHeaderLines(ch, profile);
    const baseHeader = ch.slug === 'daftar-isi' ? Math.min(headerLines, 3.1) : headerLines;
    let currentBlocks: BookPageModel['blocks'] = [];
    let currentLines = baseHeader;
    let isStart = true;
    // Each chapter begins on a fresh physical leaf; only paragraphs within
    // the same chapter are eligible for continuation.
    const emit = (page: BookPageModel) => pages.push(page);

    const flowBlocks: BookPageModel['blocks'] = ch.paragraphs.map(block => ({ ...block }));
    for (let i = 0; i < flowBlocks.length; i += 1) {
      const block = flowBlocks[i];
      const blockLines = ch.slug === 'daftar-isi' && block.kind === 'text'
        ? (Math.max(measureToc?.(block.text, false, false, true) ?? estimateWrappedLines(block.text, Math.max(20, profile.charsPerLine - 10)), /^(?:Bab|Chapter) [IVX]+: /.test(block.text) ? measureTocTitle?.(block.text.replace(/^(?:Bab|Chapter) [IVX]+: /, ''), false, false) ?? 1 : 1)) * (1.5 / 1.66) + 0.23
        : estimateBlockLines(block, profile);

      const nextBlock = flowBlocks[i + 1];
      // Keep a subheading with its opening paragraph and the signature with its preceding text.
      const keepNext = nextBlock && (
        (block.kind === 'text' && block.bold) || block.kind === 'question' ||
        nextBlock.kind === 'signature-space'
      );
      const nextLines = keepNext && nextBlock ? (block.kind === 'question' ? Math.min(3, estimateBlockLines(nextBlock, profile)) : estimateBlockLines(nextBlock, profile)) : 0;
      const requiredLines = nextBlock?.kind === 'signature-space'
        ? blockLines + nextLines
        : blockLines + nextLines <= profile.maxLines ? blockLines + nextLines : blockLines;

      const beforeSignature = nextBlock?.kind === 'signature-space';
      if (
        block.kind === 'text' && !block.bold && (!keepNext || beforeSignature) &&
        !(beforeSignature && ch.slug === 'kata-pengantar' && requiredLines <= profile.maxLines) &&
        ch.slug !== 'daftar-isi' && ch.sectionType !== 'copyright' &&
        currentLines + (beforeSignature ? requiredLines : blockLines) > profile.maxLines
      ) {
        const parts = splitProseToFill(block.text, profile, profile.maxLines - currentLines, beforeSignature ? nextLines : 0, beforeSignature && ch.slug === 'catatan-penulis' ? 5 : 1, !!block.italic, !block.continued);
        if (parts) {
          const [head, tail, justifyTail] = parts;
          emit({
            pageNumber: nextNum++, kind: 'chapter', chapterSlug: ch.slug,
            chapterLabel: ch.label, chapterTitle: ch.title, chapterSubtitle: ch.subtitle,
            isChapterStart: isStart, isChapterEnd: false,
            blocks: [...currentBlocks, { ...block, text: head, continues: justifyTail }], sectionType: ch.sectionType,
          });
          const continuingBlock = { ...block, text: tail, continued: true, continues: false };
          flowBlocks[i] = continuingBlock;
          currentBlocks = [];
          currentLines = 0;
          isStart = false;
          i -= 1;
          continue;
        }
      }

      // Fill the current page naturally and keep the final signature with prose.
      if (currentBlocks.length > 0 && currentLines + requiredLines > profile.maxLines) {
        emit({
          pageNumber: nextNum++,
          kind: 'chapter',
          chapterSlug: ch.slug,
          chapterLabel: ch.label,
          chapterTitle: ch.title,
          chapterSubtitle: ch.subtitle,
          isChapterStart: isStart,
          isChapterEnd: false,
          blocks: currentBlocks,
          sectionType: ch.sectionType,
        });
        currentBlocks = [];
        currentLines = 0;
        isStart = false;
        i -= 1;
      } else {
        currentBlocks.push(block);
        currentLines += blockLines;
      }
    }

    const quoteLines = ch.reflectionQuote
      ? estimateWrappedLines(ch.reflectionQuote, Math.max(22, profile.charsPerLine - 4)) +
        profile.quoteOverheadLines
      : 0;

    if (
      ch.reflectionQuote &&
      currentBlocks.length > 0 &&
      currentLines + quoteLines > profile.maxLines
    ) {
      emit({
        pageNumber: nextNum++,
        kind: 'chapter',
        chapterSlug: ch.slug,
        chapterLabel: ch.label,
        chapterTitle: ch.title,
        chapterSubtitle: ch.subtitle,
        isChapterStart: isStart,
        isChapterEnd: false,
        blocks: currentBlocks,
        sectionType: ch.sectionType,
      });
      emit({
        pageNumber: nextNum++,
        kind: 'chapter',
        chapterSlug: ch.slug,
        chapterLabel: ch.label,
        chapterTitle: ch.title,
        chapterSubtitle: ch.subtitle,
        isChapterStart: false,
        isChapterEnd: true,
        blocks: [],
        reflectionQuote: ch.reflectionQuote,
        sectionType: ch.sectionType,
      });
    } else {
      emit({
        pageNumber: nextNum++,
        kind: 'chapter',
        chapterSlug: ch.slug,
        chapterLabel: ch.label,
        chapterTitle: ch.title,
        chapterSubtitle: ch.subtitle,
        isChapterStart: isStart,
        isChapterEnd: true,
        blocks: currentBlocks,
        reflectionQuote: ch.reflectionQuote,
        sectionType: ch.sectionType,
      });
    }
  }

  return pages;
  } finally {
    measurement.dispose();
    tocMeasurement.dispose();
    tocTitleMeasurement.dispose();
  }
}

function readStoredBookmark(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(BOOKMARK_STORAGE_KEY);
    return val && findBookChapterBySlug(val) ? val : null;
  } catch {
    return null;
  }
}

function writeStoredBookmark(slug: string | null) {
  if (typeof window === 'undefined') return;
  try {
    if (slug) {
      window.localStorage.setItem(BOOKMARK_STORAGE_KEY, slug);
    } else {
      window.localStorage.removeItem(BOOKMARK_STORAGE_KEY);
    }
  } catch {
    // ignore storage quota errors
  }
}

function readStoredSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const val = window.localStorage.getItem(SOUND_STORAGE_KEY);
    return val === 'false' ? false : true;
  } catch {
    return true;
  }
}

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);

  return matches;
}

const CAPITAL_FRONT_SECTIONS = new Set(['persembahan', 'kata-pengantar', 'daftar-isi', 'prolog']);
const isCapitalFront = (slug: string) => CAPITAL_FRONT_SECTIONS.has(slug);

// Curated key passages are presentation-only: the manuscript remains unchanged.
const KEY_PASSAGES: Record<string, [string, string]> = {
  "persembahan": [
    "masih ada hari-hari baik yang layak diperjuangkan",
    "there are good days still worth fighting for"
  ],
  "kata-pengantar": [
    "perjalanan yang belum sempurna pun tetap layak dihargai",
    "even an imperfect journey deserves to be valued"
  ],
  "prolog": [
    "aku masih memiliki kesempatan untuk mencoba",
    "I still have the opportunity to try"
  ],
  "bab-1": [
    "perasaan tidak harus dipaksakan agar dapat memiliki arti",
    "feelings need not be forced to have meaning"
  ],
  "bab-2": [
    "menyayangi seseorang berarti juga mampu menahan diri dan menghargainya",
    "loving someone also meant knowing how to restrain oneself and respect them"
  ],
  "bab-3": [
    "Yang kutahu, aku harus tetap melangkah.",
    "All I knew was that I had to keep moving."
  ],
  "bab-4": [
    "tidak semua perjalanan akan berakhir sesuai dengan rencana awal",
    "not every journey ends according to its original plan"
  ],
  "bab-5": [
    "Aku tidak ingin menghakimi diriku yang dahulu hanya berdasarkan apa yang kupahami hari ini.",
    "I do not want to judge the person I was then solely by what I understand now"
  ],
  "bab-6": [
    "aku belum belajar kapan harus merasa cukup",
    "I had not learned when to say I had enough"
  ],
  "bab-7": [
    "tidak semua hal yang hilang harus segera dikembalikan",
    "not everything lost has to be recovered right away"
  ],
  "bab-8": [
    "Aku pernah belajar memikul tanggung jawab bersama ketika pada saat yang sama masih kesulitan menata kehidupanku sendiri.",
    "I had learned to share responsibility with others while I was still struggling to get my own life in order."
  ],
  "bab-9": [
    "kehidupan tidak berhenti menungguku pulih",
    "life did not stop to wait for me to recover"
  ],
  "bab-10": [
    "akan menjadi siapa diriku ketika akhirnya sampai di sana",
    "who I would be when I got there"
  ],
  "bab-11": [
    "aku masih memiliki hari ini untuk memperbaiki sesuatu, sekecil apa pun",
    "I still have today to make something better, however small"
  ],
  "bab-12": [
    "aku ingin terlebih dahulu menata kehidupan dalam diriku sendiri",
    "I want to put my own life in order"
  ],
  "epilog": [
    "ceritaku belum selesai.",
    "my story is not over yet."
  ],
  "doa": [
    "menerima masa lalu tanpa terus hidup dalam penyesalan",
    "accept the past without living in regret"
  ],
  "catatan-penulis": [
    "Kini, aku kembali melanjutkan cerita yang masih menungguku di luar buku ini.",
    "Now I return to the story that is still waiting for me outside this book."
  ]
};

function renderKeyPassage(text: string, slug: string, language: BookLanguage): ReactNode {
  const passage = KEY_PASSAGES[slug]?.[language === 'id' ? 0 : 1];
  if (!passage) return text;
  let index = text.indexOf(passage);
  let length = passage.length;
  if (index < 0) {
    // A page break may divide a highlighted passage; preserve readable emphasis
    // on its substantial beginning or ending without altering the text.
    const words = passage.split(' ');
    for (let n = words.length - 1; n >= 3; n--) {
      const prefix = words.slice(0, n).join(' ');
      const suffix = words.slice(-n).join(' ');
      if (text.endsWith(prefix)) { index = text.length - prefix.length; length = prefix.length; break; }
      if (text.startsWith(suffix)) { index = 0; length = suffix.length; break; }
    }
  }
  if (index < 0) return text;
  return <>{text.slice(0, index)}<mark className="br-key-passage">{text.slice(index, index + length)}</mark>{text.slice(index + length)}</>;
}

const BOOK_READER_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400;1,500;1,600&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap');

.br-display-serif {
  font-family: 'Cormorant Garamond', 'EB Garamond', 'Georgia', serif;
  font-optical-sizing: auto;
  text-rendering: optimizeLegibility;
}

.br-prose {
  font-family: 'EB Garamond', 'Cormorant Garamond', 'Georgia', 'Iowan Old Style', serif;
  font-optical-sizing: auto;
  text-rendering: optimizeLegibility;
  letter-spacing: 0.004em;
}

.br-reading-text,
.br-reading-text p,
.br-reading-text .br-toc-entry,
.br-reading-text blockquote {
  font-family: Cambria, 'EB Garamond', Georgia, serif;
}

.br-interior-prose {
  font-family: Cambria, 'EB Garamond', Georgia, serif;
}
.br-printed-contents > p + p {
  margin-block-start: 4px;
  margin-block-end: 0;
}
.br-printed-contents > p:first-child { margin-block-end: 0; }
.br-key-passage { color: #75492e; background: transparent; text-decoration: underline; text-decoration-color: #ac7952; text-decoration-thickness: 1px; text-underline-offset: 3px; text-decoration-skip-ink: auto; }
html.dark .br-key-passage { color: #e7c393; text-decoration-color: #c69c6b; }
.br-prose-left p.br-reflective-question { text-align: left; text-indent: 0; font-style: italic; color: #75492e; border-inline-start: 2px solid #ac7952; padding-inline-start: 9px; }
html.dark .br-prose-left p.br-reflective-question { color: #e7c393; border-inline-start-color: #c69c6b; }
.br-printed-contents > p { text-align: left; text-indent: 0; line-height: 1.5; }
.br-printed-contents .br-toc-entry { font-size: inherit; line-height: 1.5; }

.br-language-menu {
  background: var(--bg-surface);
  box-shadow: 0 12px 30px rgba(0,0,0,.22);
  opacity: 1;
  backdrop-filter: none;
}

.br-prose-left p {
  text-align: justify;
  text-align-last: start;
  text-justify: inter-word;
  word-spacing: normal;
  overflow-wrap: break-word;
  hyphens: auto;
  hyphenate-limit-chars: 6 3 3;
  text-wrap: wrap;
}

@media (min-width: 1440px) {
  .br-reading-text.br-page-chapter-prose { line-height: 1.59; }
}

.br-prose-left p.br-paragraph-continues {
  /* The continuing fragment keeps natural word gaps on its final line. */
  text-align-last: start;
}

.br-prose-left p.br-paragraph-start {
  text-indent: 1.25em;
}

.br-prose-left p.text-left,
.br-prose-left p:has([data-testid="book-toc-page-number"]) {
  text-align: left;
  text-indent: 0;
}

[data-testid="book-signature-block"] .br-signature-credit p {
  text-align: center;
  text-align-last: center;
  text-indent: 0;
}

.br-chapter-kicker {
  font-family: Cambria, Georgia, serif;
  font-weight: 600;
  letter-spacing: 0.24em;
  text-transform: none;
  font-style: normal;
  color: #765435;
}
html.dark .br-chapter-kicker { color: #c6a878; }
.br-chapter-kicker.br-front-capital, .br-chapter-title.br-front-capital, .br-toc-entry.br-front-capital { text-transform: uppercase; }
.br-chapter-title {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-weight: 600;
  letter-spacing: 0.055em;
  text-transform: none;
  font-style: normal;
  text-wrap: balance;
}
.br-chapter-ornament {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9a754f;
  opacity: 0.76;
}
html.dark .br-chapter-ornament { color: #d7b889; }
.br-chapter-ornament svg {
  width: min(144px, 45%);
  height: 14px;
  overflow: visible;
}

.br-book-shell [data-testid^="book-page-body-"] { overflow: hidden; }

.br-perspective {
  perspective: 2500px;
}

.br-book-shell {
  transform-style: preserve-3d;
}

/* 100% opaque luxury matte cotton paper surfaces driven purely by html.dark */
.br-paper {
  background-color: #fbf7f0;
  color: #1f1a16;
}
html.dark .br-paper {
  background-color: #1b1815;
  color: #eee6d8;
}

.br-paper-back {
  background-color: #f3ece0;
}
html.dark .br-paper-back {
  background-color: #151210;
}

.br-muted-ink {
  color: #6b6054;
}
html.dark .br-muted-ink {
  color: #b4a795;
}

.br-subtle-rule {
  border-color: rgba(31, 26, 22, 0.12);
}
html.dark .br-subtle-rule {
  border-color: rgba(238, 230, 216, 0.14);
}

.br-folio-frame {
  border-color: rgba(31, 26, 22, 0.065);
}
html.dark .br-folio-frame {
  border-color: rgba(238, 230, 216, 0.075);
}

.br-gutter-left {
  background-color: #fbf7f0;
  background-image: linear-gradient(
    to left,
    rgba(28, 20, 12, 0.11) 0%,
    rgba(28, 20, 12, 0.038) 7%,
    rgba(28, 20, 12, 0) 22%
  );
}
html.dark .br-gutter-left {
  background-color: #1b1815;
  background-image: linear-gradient(
    to left,
    rgba(0, 0, 0, 0.52) 0%,
    rgba(0, 0, 0, 0.19) 9%,
    rgba(0, 0, 0, 0) 24%
  );
}

.br-gutter-right {
  background-color: #fbf7f0;
  background-image: linear-gradient(
    to right,
    rgba(28, 20, 12, 0.11) 0%,
    rgba(28, 20, 12, 0.038) 7%,
    rgba(28, 20, 12, 0) 22%
  );
}
html.dark .br-gutter-right {
  background-color: #1b1815;
  background-image: linear-gradient(
    to right,
    rgba(0, 0, 0, 0.52) 0%,
    rgba(0, 0, 0, 0.19) 9%,
    rgba(0, 0, 0, 0) 24%
  );
}

/* Refined linen hardcover frame */
.br-hardcover {
  background: linear-gradient(135deg, #4b3f35 0%, #372d25 52%, #2c241d 100%);
  box-shadow:
    0 30px 70px -24px rgba(32, 22, 12, 0.36),
    0 12px 26px -14px rgba(32, 22, 12, 0.22),
    inset 0 1px 0 rgba(255, 245, 232, 0.16),
    inset 0 -1px 0 rgba(0, 0, 0, 0.28);
}
html.dark .br-hardcover {
  background: linear-gradient(135deg, #27221d 0%, #1d1916 52%, #151210 100%);
  box-shadow:
    0 36px 80px -20px rgba(0, 0, 0, 0.78),
    0 14px 30px -14px rgba(0, 0, 0, 0.6),
    inset 0 1px 0 rgba(255, 240, 220, 0.09),
    inset 0 -1px 0 rgba(0, 0, 0, 0.55);
}

/* Turning 3D sheet: strictly isolated, Z-separated opaque faces driven by live progress */
.br-leaf {
  transform-style: preserve-3d;
  will-change: transform;
}

.br-leaf-face {
  position: absolute;
  inset: 0;
  overflow: hidden;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  isolation: isolate;
  contain: paint;
  background-color: #fbf7f0;
}
html.dark .br-leaf-face {
  background-color: #1b1815;
}

.br-leaf-front {
  transform: translateZ(2px);
}

.br-leaf-back {
  transform: rotateY(180deg) translateZ(2px);
}

.br-leaf-back-blank {
  background-color: #f3ece0;
}
html.dark .br-leaf-back-blank {
  background-color: #151210;
}

.br-stage-draggable {
  touch-action: pan-y pinch-zoom;
  user-select: none;
  -webkit-user-select: none;
}

.br-cover-hover {
  transform-style: preserve-3d;
  transition: transform 360ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 360ms ease;
}
.br-cover-hover:hover {
  transform: perspective(1200px) rotateY(-8deg) rotateX(2deg) translateY(-4px);
}

.br-ribbon {
  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%);
}

.br-corner-peel {
  background: linear-gradient(
    315deg,
    rgba(24, 18, 12, 0.16) 0%,
    rgba(255, 255, 255, 0.45) 48%,
    rgba(255, 255, 255, 0) 52%
  );
  transition: width 220ms ease, height 220ms ease, opacity 220ms ease;
}
html.dark .br-corner-peel {
  background: linear-gradient(
    315deg,
    rgba(0, 0, 0, 0.5) 0%,
    rgba(255, 255, 255, 0.12) 48%,
    rgba(255, 255, 255, 0) 52%
  );
}

@media print {
  header, aside, nav, .br-no-print { display: none !important; }
  .br-print-full { display: block !important; }
}

@media (prefers-reduced-motion: reduce) {
  .br-cover-hover:hover {
    transform: none;
  }
}
`;

function ChapterOrnament({ className = '' }: { className?: string }) {
  return (
    <div className={'br-chapter-ornament ' + className} aria-hidden="true">
      <svg viewBox="0 0 144 16" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 8H37C48 8 54 13 61 9C65 7 63 4 60 4C55 4 55 11 63 13" />
        <path d="M141 8H107C96 8 90 13 83 9C79 7 81 4 84 4C89 4 89 11 81 13" />
        <path d="M72 1.5L78.5 8L72 14.5L65.5 8Z" />
        <path d="M72 4.8L75.2 8L72 11.2L68.8 8Z" fill="currentColor" stroke="none" />
        <circle cx="3" cy="8" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="141" cy="8" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    </div>
  );
}

function BackCoverQuote() {
  const arcId = useId().replace(/:/g, '');
  return (
    <div lang="en" data-testid="book-back-cover-line" aria-label="The end of a chapter, not the end of my story." className="br-display-serif flex max-w-full flex-col items-center text-center font-normal italic opacity-[0.64]">
      <svg aria-hidden="true" viewBox="0 0 290 66" className="w-[min(250px,100%)] overflow-visible" fill="currentColor">
        <defs><path id={arcId} d="M 15 58 Q 145 3 275 58" /></defs>
        <text fontSize="18" letterSpacing="0.6" textAnchor="middle">
          <textPath href={'#' + arcId} startOffset="50%">The end of a chapter,</textPath>
        </text>
      </svg>
      <p className="mt-1 text-[clamp(0.95rem,1.65vw,1.12rem)] leading-relaxed">not the end of my story.</p>
    </div>
  );
}

function SignatureArtwork({
  dateLabel,
  authorName,
  closingLine,
  statusNote,
  altPrefix,
  compact = false,
  showSeal = false,
}: {
  dateLabel: string;
  authorName: string;
  closingLine: string;
  statusNote: string;
  altPrefix: string;
  compact?: boolean;
  showSeal?: boolean;
}) {
  return (
    <div
      data-testid="book-signature-block"
      className={
        compact
          ? 'br-subtle-rule relative mt-3 border-t pt-3 text-right'
          : 'liquid-glass-subcard relative mt-8 rounded-[18px] px-6 py-7 text-right sm:px-8'
      }
    >

      <div className="br-signature-credit ml-auto w-fit max-w-full text-center" data-testid="book-signature-alignment">
      <p
        className={`br-prose br-muted-ink italic ${
          compact ? 'text-[11.5px]' : 'text-[14px] font-medium'
        }`}
      >
        {dateLabel}
      </p>

      <div
        className={`br-subtle-rule relative mx-auto aspect-[1751/898] w-full overflow-hidden border-b pb-1 ${
          compact ? 'mt-2 max-w-[170px]' : 'mt-3 max-w-[190px]'
        }`}
      >
        <img
          src={CERITAKU_SIGNATURE_URL}
          alt={`${altPrefix} ${authorName}`}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full select-none object-contain object-center dark:invert dark:brightness-110"
        />
      {showSeal && (
        <img
          data-testid="book-author-seal"
          src="/author-seal-certified.svg"
          alt="Cap personal penulis ANDZ, Certified Author, 2026"
          loading="eager"
          decoding="async"
          className="pointer-events-none absolute bottom-0 right-0 z-10 h-[73px] w-[73px] select-none object-contain opacity-[0.40] sm:h-[80px] sm:w-[80px]"
        />
      )}
      </div>

      <p
        className={`mt-2 font-ea-display font-bold tracking-[-0.01em] ${
          compact ? 'text-[12.5px]' : 'text-[16px]'
        }`}
      >
        {authorName}
      </p>
      <p
        className={`br-prose br-muted-ink mt-0.5 italic ${
          compact ? 'text-[11px]' : 'text-[13.5px]'
        }`}
      >
        {closingLine}
      </p>
      <p
        className={`br-muted-ink font-ea-mono mt-1.5 tracking-[0.03em] ${
          compact ? 'text-[8.5px]' : 'text-[10px]'
        }`}
      >
        {statusNote}
      </p>
      </div>
    </div>
  );
}

interface BookReaderPageProps {
  initialChapterSlug?: string | null;
  onBackToArchive: () => void;
}

export default function BookReaderPage({
  initialChapterSlug,
  onBackToArchive,
}: BookReaderPageProps) {
  const { theme, toggleTheme } = useThemeMode();
  const [language, setLanguage] = useState<BookLanguage>('en');
  const chapters = useMemo(() => getBookChapters(language), [language]);
  const bookStrings = useMemo(() => getBookReaderStrings(language), [language]);
  const bookMeta = useMemo(() => getLocalizedBookMeta(language), [language]);

  const isPhone = useMediaQuery('(max-width: 767px), (pointer: coarse) and (max-height: 500px)');
  const isDesktopSpread = useMediaQuery('(min-width: 1024px)');
  const roomyFront = useMediaQuery('(min-width: 1440px)');
  const narrowMobile = useMediaQuery('(max-width: 359px)');
  const isShortViewport = useMediaQuery('(max-height: 740px)');
  const readerViewportHeight = useReaderViewportBand();
  const readerViewportWidth = useReaderWidthBand();
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const totalWords = useMemo(() => countBookWords(chapters), [chapters]);
  const estimatedMinutes = useMemo(() => estimateReadingMinutes(totalWords), [totalWords]);
  const initialChapter = useMemo(() => findBookChapterBySlug(initialChapterSlug), [initialChapterSlug]);

  const [showIntro, setShowIntro] = useState(!initialChapter);
  const [preferredReadMode, setReadMode] = useState<ReadMode>('book');
  const readMode: ReadMode = isPhone ? 'scroll' : preferredReadMode;
  const [scrollChapterSlug, setScrollChapterSlug] = useState(initialChapter?.slug ?? chapters[0].slug);
  const [bookmarkSlug, setBookmarkSlug] = useState<string | null>(() => readStoredBookmark());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => readStoredSoundEnabled());
  const [tocOpenMobile, setTocOpenMobile] = useState(false);
  const [introTocOpen, setIntroTocOpen] = useState(false);
  const [tocPage, setTocPage] = useState(0);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [copiedChapterSlug, setCopiedChapterSlug] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const turnSeqRef = useRef(0);
  const lastSoundSeqRef = useRef(0);
  const isSettlingRef = useRef(false);
  const settleRafRef = useRef<number | null>(null);
  const dragSessionRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    stageWidth: number;
    rectLeft: number;
    activeDirection: FlipDirection | null;
    progress: number;
    fromCursor: number;
    toCursor: number;
    seq: number;
    hasMoved: boolean;
    velocityX: number;
  } | null>(null);

  const pages = useMemo(
    () => paginateBook(chapters, isDesktopSpread, roomyFront, narrowMobile, readerViewportHeight, readerViewportWidth, language),
    [chapters, isDesktopSpread, roomyFront, narrowMobile, readerViewportHeight, readerViewportWidth, language]
  );
  const totalPages = pages.length;
  const tocPageNumbers = useMemo(() => {
    const numbers = new Map<string, number>();
    for (const chapter of chapters) {
      if (chapter.slug === 'daftar-isi') continue;
      const first = pages.find((p) => pageContainsChapter(p, chapter.slug, true));
      if (first) numbers.set(chapter.label === chapter.title ? chapter.title : chapter.label + ': ' + chapter.title, first.pageNumber);
    }
    return numbers;
  }, [chapters, pages]);
  const contentsText = (text: string, slug: string) => {
    if (isPhone && slug === 'daftar-isi') return /^(?:Persembahan|Dedication|Kata Pengantar|Preface|Daftar Isi|Table of Contents|Prolog|Prologue)(?::|$)/i.test(text) ? <span className="uppercase">{text}</span> : text;
    const pageNumber = slug === 'daftar-isi' ? tocPageNumbers.get(text) : undefined;
    if (pageNumber === undefined) return slug === 'daftar-isi' ? text : renderKeyPassage(text, slug, language);
    const chapterEntry = /^(?:Bab|Chapter) ([IVX]+): (.+)$/.exec(text);
    const sectionEntry = !chapterEntry ? /^([^:]+): (.+)$/.exec(text) : null;
    const entryLabel = chapterEntry ? (language === 'en' ? 'Chapter ' : 'Bab ') + chapterEntry[1] : '';
    const entryTitle = chapterEntry ? chapterEntry[2] : sectionEntry ? sectionEntry[2] : text;
    const uppercaseEntry = /^(?:Persembahan|Dedication|Kata Pengantar|Preface|Daftar Isi|Table of Contents|Prolog|Prologue)(?::|$)/i.test(text);
    return (
      <span className={`br-toc-entry grid items-end gap-x-2 text-left font-normal leading-[1.5] ${uppercaseEntry ? 'br-front-capital' : ''}`} style={{ gridTemplateColumns: `${language === 'en' ? '5.5rem' : '3.6rem'} minmax(0,1fr) 1.8rem` }}>
        {entryLabel && <span className="self-start whitespace-nowrap font-semibold">{entryLabel}</span>}
        <span className={entryLabel ? 'flex min-w-0 items-end gap-2' : 'col-span-2 flex min-w-0 items-end gap-2'}>
          {sectionEntry && <span className="shrink-0 self-start whitespace-nowrap font-semibold">{sectionEntry[1]}</span>}
          <span className={chapterEntry || sectionEntry ? 'min-w-0 break-words font-normal' : 'min-w-0 break-words font-semibold'}>{entryTitle}</span>
          <span aria-hidden="true" className="mb-[0.43em] min-w-[1rem] flex-1 shrink-0 border-b border-dotted border-current opacity-40" />
        </span>
        <span className="shrink-0 text-right font-semibold tabular-nums" data-testid="book-toc-page-number">{pageNumber}</span>
      </span>
    );
  };

  const findPageIndexForChapter = useCallback(
    (slug: string, spreadMode: boolean): number => {
      const idx = pages.findIndex((p) => pageContainsChapter(p, slug));
      if (idx < 0) return 0;
      return spreadMode ? idx - (idx % 2) : idx;
    },
    [pages]
  );

  const [pageCursor, setPageCursor] = useState<number>(() => {
    if (initialChapter) {
      const spreadInit =
        typeof window !== 'undefined' && window.matchMedia
          ? window.matchMedia('(min-width: 1024px)').matches
          : false;
      const roomyInit = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(min-width: 1440px)').matches : false;
      const initialPages = paginateBook(chapters, spreadInit, roomyInit, typeof window !== 'undefined' && window.matchMedia('(max-width: 359px)').matches, getReaderViewportBand(), getReaderWidthBand(), language);
      const idx = initialPages.findIndex(
        (p) => pageContainsChapter(p, initialChapter.slug)
      );
      if (idx < 0) return 0;
      return spreadInit ? idx - (idx % 2) : idx;
    }
    return 0;
  });

  const [flipState, setFlipState] = useState<{
    direction: FlipDirection;
    fromCursor: number;
    toCursor: number;
    progress: number;
    isDragging: boolean;
    seq: number;
  } | null>(null);

  // Close language dropdown when clicking outside
  useEffect(() => {
    if (!langMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    return () => window.removeEventListener('mousedown', onPointerDown);
  }, [langMenuOpen]);

  // Persist sound preference
  useEffect(() => {
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  // Cleanup rAF animation & AudioContext on unmount
  useEffect(() => {
    return () => {
      if (settleRafRef.current !== null) {
        window.cancelAnimationFrame(settleRafRef.current);
        settleRafRef.current = null;
      }
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  // Soft synthesized paper-turn rustle via Web Audio API (plays strictly once per turn)
  const playPaperRustle = useCallback(
    (seq: number) => {
      if (!soundEnabled || seq === lastSoundSeqRef.current) return;
      lastSoundSeqRef.current = seq;
      if (typeof window === 'undefined') return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      try {
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume().catch(() => {});
        }
        const now = ctx.currentTime;
        const duration = 0.21;
        const sampleCount = Math.floor(ctx.sampleRate * duration);
        const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < sampleCount; i += 1) {
          const t = i / sampleCount;
          const env =
            Math.pow(Math.sin(Math.PI * t), 1.35) * (0.72 + 0.28 * Math.sin(t * 22));
          data[i] = (Math.random() * 2 - 1) * env;
        }

        const source = ctx.createBufferSource();
        source.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1050, now);
        filter.frequency.exponentialRampToValueAtTime(2350, now + 0.085);
        filter.frequency.exponentialRampToValueAtTime(920, now + duration);
        filter.Q.setValueAtTime(1.15, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.082, now + 0.045);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        source.start(now);
        source.stop(now + duration + 0.02);
      } catch {
        // Ignore audio errors on restricted devices
      }
    },
    [soundEnabled]
  );

  // Align cursor safely whenever layout switches between mobile/desktop
  useEffect(() => {
    setPageCursor((curr) => {
      const clamped = Math.max(0, Math.min(curr, totalPages - 1));
      return isDesktopSpread ? clamped - (clamped % 2) : clamped;
    });
  }, [isDesktopSpread, totalPages]);

  const activePage = pages[Math.min(pageCursor, totalPages - 1)] ?? pages[0];
  const selectedOnSpread = pageContainsChapter(activePage, scrollChapterSlug) || (isDesktopSpread && pageContainsChapter(pages[pageCursor + 1], scrollChapterSlug));
  const activeSlug = readMode === 'scroll' || selectedOnSpread ? scrollChapterSlug : (activePage?.chapterSlug ?? chapters[0].slug);
  const activeChapterIndex = Math.max(
    0,
    chapters.findIndex((c) => c.slug === activeSlug)
  );
  const bookmarkedChapter = useMemo(
    () => findBookChapterBySlug(bookmarkSlug),
    [bookmarkSlug]
  );

  // Keep paginated ToC synced to active chapter page when drawer opens
  const totalTocPages = Math.ceil(chapters.length / TOC_PAGE_SIZE);
  useEffect(() => {
    const targetPage = Math.floor(activeChapterIndex / TOC_PAGE_SIZE);
    setTocPage(Math.max(0, Math.min(targetPage, totalTocPages - 1)));
  }, [activeChapterIndex, tocOpenMobile, totalTocPages]);

  const stepSize = isDesktopSpread ? 2 : 1;
  const canTurnPrev = pageCursor > 0 && !flipState;
  const canTurnNext = pageCursor + stepSize < totalPages && !flipState;

  const commitCursor = useCallback(
    (nextCursor: number, updateHash = true) => {
      const clamped = Math.max(0, Math.min(nextCursor, totalPages - 1));
      const aligned = isDesktopSpread ? clamped - (clamped % 2) : clamped;
      setPageCursor(aligned);
      const targetPage = pages[aligned];
      if (targetPage && targetPage.kind === 'chapter') {
        setScrollChapterSlug(targetPage.chapterSlug);
        if (updateHash && typeof window !== 'undefined') {
          window.history.replaceState(
            { view: 'book', chapter: targetPage.chapterSlug },
            '',
            `${CERITAKU_BOOK_ROUTE}#${targetPage.chapterSlug}`
          );
        }
      }
    },
    [isDesktopSpread, pages, totalPages]
  );

  const cancelSettleAnimation = useCallback(() => {
    if (settleRafRef.current !== null) {
      window.cancelAnimationFrame(settleRafRef.current);
      settleRafRef.current = null;
    }
    isSettlingRef.current = false;
  }, []);

  const animateTurnTo = useCallback(
    (params: {
      direction: FlipDirection;
      fromCursor: number;
      toCursor: number;
      startProgress: number;
      endProgress: 0 | 1;
      seq: number;
    }) => {
      const { direction, fromCursor, toCursor, startProgress, endProgress, seq } = params;
      cancelSettleAnimation();

      if (prefersReducedMotion || Math.abs(endProgress - startProgress) < 0.005) {
        if (endProgress === 1) {
          commitCursor(toCursor);
          playPaperRustle(seq);
        }
        setFlipState(null);
        return;
      }

      isSettlingRef.current = true;
      const baseMs = isDesktopSpread ? DESKTOP_SETTLE_MAX_MS : MOBILE_SETTLE_MAX_MS;
      const distance = Math.abs(endProgress - startProgress);
      const durationMs = Math.max(170, Math.round(baseMs * Math.max(0.4, distance)));
      const startedAt = performance.now();

      const tick = (now: number) => {
        const rawT = Math.min(1, (now - startedAt) / durationMs);
        // A click starts gently; a released drag keeps a responsive finish.
        const eased = startProgress < 0.005 && endProgress === 1
          ? rawT * rawT * (3 - 2 * rawT)
          : 1 - Math.pow(1 - rawT, 3);
        const currentProgress = startProgress + (endProgress - startProgress) * eased;

        if (rawT < 1) {
          setFlipState({
            direction,
            fromCursor,
            toCursor,
            progress: currentProgress,
            isDragging: false,
            seq,
          });
          settleRafRef.current = window.requestAnimationFrame(tick);
        } else {
          settleRafRef.current = null;
          isSettlingRef.current = false;
          if (endProgress === 1) {
            commitCursor(toCursor);
            playPaperRustle(seq);
          }
          setFlipState(null);
        }
      };

      setFlipState({
        direction,
        fromCursor,
        toCursor,
        progress: startProgress,
        isDragging: false,
        seq,
      });
      settleRafRef.current = window.requestAnimationFrame(tick);
    },
    [cancelSettleAnimation, commitCursor, isDesktopSpread, playPaperRustle, prefersReducedMotion]
  );

  const turnPage = useCallback(
    (direction: FlipDirection) => {
      if (isSettlingRef.current || dragSessionRef.current?.activeDirection) return;
      const target =
        direction === 'next' ? pageCursor + stepSize : pageCursor - stepSize;
      if (target < 0 || target >= totalPages) return;

      const alignedTarget = isDesktopSpread ? target - (target % 2) : target;
      const seq = turnSeqRef.current + 1;
      turnSeqRef.current = seq;

      animateTurnTo({
        direction,
        fromCursor: pageCursor,
        toCursor: alignedTarget,
        startProgress: 0,
        endProgress: 1,
        seq,
      });
    },
    [animateTurnTo, isDesktopSpread, pageCursor, stepSize, totalPages]
  );

  const handleStagePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (isSettlingRef.current || dragSessionRef.current) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-book-interactive="true"]')) return;

      const stageEl = stageRef.current;
      if (!stageEl) return;
      const rect = stageEl.getBoundingClientRect();
      if (rect.width <= 0) return;

      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore if unsupported
      }

      dragSessionRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastTime: performance.now(),
        stageWidth: rect.width,
        rectLeft: rect.left,
        activeDirection: null,
        progress: 0,
        fromCursor: pageCursor,
        toCursor: pageCursor,
        seq: 0,
        hasMoved: false,
        velocityX: 0,
      };
    },
    [pageCursor]
  );

  const handleStagePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const session = dragSessionRef.current;
      if (!session || session.pointerId !== e.pointerId) return;

      const dx = e.clientX - session.startX;
      const dy = e.clientY - session.startY;
      const now = performance.now();
      const dt = Math.max(1, now - session.lastTime);
      session.velocityX = (e.clientX - session.lastX) / dt;
      session.lastX = e.clientX;
      session.lastTime = now;

      if (!session.hasMoved) {
        if (Math.abs(dx) < 8) return;
        // Let vertical scrolling proceed naturally
        if (Math.abs(dy) > Math.abs(dx) * 1.15) {
          dragSessionRef.current = null;
          return;
        }
        session.hasMoved = true;
      }

      const desiredDirection: FlipDirection = dx < 0 ? 'next' : 'prev';
      if (!session.activeDirection) {
        const target =
          desiredDirection === 'next'
            ? session.fromCursor + stepSize
            : session.fromCursor - stepSize;
        if (target < 0 || target >= totalPages) return;
        const alignedTarget = isDesktopSpread ? target - (target % 2) : target;
        const seq = turnSeqRef.current + 1;
        turnSeqRef.current = seq;
        session.activeDirection = desiredDirection;
        session.toCursor = alignedTarget;
        session.seq = seq;
      }

      const dragSpan = session.stageWidth * (isDesktopSpread ? 0.44 : 0.72);
      const signedDx = session.activeDirection === 'next' ? -dx : dx;
      const progress = Math.max(0, Math.min(1, signedDx / Math.max(120, dragSpan)));
      session.progress = progress;

      setFlipState({
        direction: session.activeDirection,
        fromCursor: session.fromCursor,
        toCursor: session.toCursor,
        progress,
        isDragging: true,
        seq: session.seq,
      });
    },
    [isDesktopSpread, stepSize, totalPages]
  );

  const finishStagePointer = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
      const session = dragSessionRef.current;
      if (!session || session.pointerId !== e.pointerId) return;
      dragSessionRef.current = null;

      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }

      if (session.activeDirection) {
        const flickMatches =
          session.activeDirection === 'next'
            ? session.velocityX <= -FLICK_VELOCITY_THRESHOLD
            : session.velocityX >= FLICK_VELOCITY_THRESHOLD;
        const shouldComplete =
          !cancelled && (session.progress >= DRAG_COMPLETE_THRESHOLD || flickMatches);

        animateTurnTo({
          direction: session.activeDirection,
          fromCursor: session.fromCursor,
          toCursor: session.toCursor,
          startProgress: session.progress,
          endProgress: shouldComplete ? 1 : 0,
          seq: session.seq,
        });
        return;
      }

      // Short tap/click on left or right edge flips a single sheet
      if (!cancelled && !session.hasMoved) {
        const relX = (e.clientX - session.rectLeft) / Math.max(1, session.stageWidth);
        if (relX <= 0.18) {
          turnPage('prev');
        } else if (relX >= 0.82) {
          turnPage('next');
        }
      }
    },
    [animateTurnTo, turnPage]
  );

  const selectChapter = useCallback(
    (slug: string, opts?: { switchToBook?: boolean }) => {
      const target = findBookChapterBySlug(slug);
      if (!target) return;
      setShowIntro(false);
      setTocOpenMobile(false);
      setIntroTocOpen(false);

      if (opts?.switchToBook && !isPhone) {
        setReadMode('book');
      }

      const mode = isPhone ? 'scroll' : opts?.switchToBook ? 'book' : readMode;
      setScrollChapterSlug(target.slug);
      if (typeof window !== 'undefined') {
        window.history.replaceState(
          { view: 'book', chapter: target.slug },
          '',
          `${CERITAKU_BOOK_ROUTE}#${target.slug}`
        );
      }

      if (mode === 'book') {
        cancelSettleAnimation();
        dragSessionRef.current = null;
        setFlipState(null);
        setPageCursor(findPageIndexForChapter(target.slug, isDesktopSpread));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setScrollChapterSlug(target.slug);
        window.requestAnimationFrame(() => {
          document.getElementById(`chapter-${target.slug}`)?.scrollIntoView({
            behavior: 'auto',
            block: 'start',
          });
        });
      }
    },
    [cancelSettleAnimation, findPageIndexForChapter, isDesktopSpread, readMode, isPhone]
  );

  const toggleReadingMode = () => {
    if (isPhone) return;
    if (readMode === 'book') {
      setScrollChapterSlug(activeSlug);
      setReadMode('scroll');
      window.requestAnimationFrame(() => document.getElementById(`chapter-${activeSlug}`)?.scrollIntoView({ block: 'start', behavior: 'auto' }));
    } else {
      setPageCursor(findPageIndexForChapter(activeSlug, isDesktopSpread));
      setReadMode('book');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  // Sync URL hash changes cleanly
  useEffect(() => {
    const syncHash = () => {
      const slug = window.location.hash.replace(/^#/, '');
      const found = findBookChapterBySlug(slug);
      if (found) {
        setShowIntro(false);
        setPageCursor(findPageIndexForChapter(found.slug, isDesktopSpread));
        setScrollChapterSlug(found.slug);
        if (readMode === 'scroll') window.requestAnimationFrame(() => document.getElementById(`chapter-${found.slug}`)?.scrollIntoView({ block: 'start', behavior: 'auto' }));
      }
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [findPageIndexForChapter, isDesktopSpread, readMode]);

  // Initial deep-link chapter jump
  useEffect(() => {
    if (initialChapter) {
      setShowIntro(false);
      setPageCursor(findPageIndexForChapter(initialChapter.slug, isDesktopSpread));
      setScrollChapterSlug(initialChapter.slug);
      if (readMode === 'scroll') window.requestAnimationFrame(() => document.getElementById(`chapter-${initialChapter.slug}`)?.scrollIntoView({ block: 'start', behavior: 'auto' }));
      else window.scrollTo({ top: 0, behavior: 'auto' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialChapter]);

  // Keyboard navigation in Book mode
  useEffect(() => {
    if (showIntro || readMode !== 'book') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        turnPage('next');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        turnPage('prev');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [readMode, showIntro, turnPage]);

  // Update the progress and chapter label at most once per animation frame.
  useEffect(() => {
    if (showIntro || readMode !== 'scroll') return;
    let raf = 0;
    const updateProgress = () => {
      raf = 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.round(Math.min(100, Math.max(0, 100 * window.scrollY / docHeight))) : 100);
      const sections = document.querySelectorAll<HTMLElement>('[id^="chapter-"]');
      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= 120) current = section;
        else break;
      }
      if (current) setScrollChapterSlug(current.id.slice('chapter-'.length));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateProgress);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [readMode, showIntro, language]);

  const handleToggleBookmark = (slug: string) => {
    if (bookmarkSlug === slug) {
      setBookmarkSlug(null);
      writeStoredBookmark(null);
    } else {
      setBookmarkSlug(slug);
      writeStoredBookmark(slug);
    }
  };

  const handleCopyChapterLink = async (slug: string) => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}${CERITAKU_BOOK_ROUTE}#${slug}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore blocked clipboard
    }
    setCopiedChapterSlug(slug);
    window.setTimeout(() => setCopiedChapterSlug(null), 2200);
  };

  const bookProgressPct =
    totalPages > 1
      ? Math.round((Math.min(pageCursor + stepSize, totalPages) / totalPages) * 100)
      : 100;

  const leftStackLayers = Math.min(
    5,
    Math.max(0, Math.round((pageCursor / Math.max(1, totalPages - 1)) * 5))
  );
  const rightStackLayers = Math.min(
    5,
    Math.max(
      0,
      Math.round(
        ((totalPages - 1 - Math.min(pageCursor + stepSize - 1, totalPages - 1)) /
          Math.max(1, totalPages - 1)) *
          5
      )
    )
  );

  const activeLangOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) ?? LANGUAGE_OPTIONS[0];

  const paginatedTocChapters = chapters.slice(
    tocPage * TOC_PAGE_SIZE,
    (tocPage + 1) * TOC_PAGE_SIZE
  );

  const renderPageContent = (
    page: BookPageModel | undefined,
    side: 'left' | 'right' | 'single'
  ) => {
    const gutterClass =
      side === 'left' ? 'br-gutter-left' : side === 'right' ? 'br-gutter-right' : '';

    if (!page || page.kind === 'blank') {
      return <div aria-hidden="true" data-testid="book-blank-leaf" className={`br-paper ${gutterClass} h-full`} />;
    }

    if (page.kind === 'title') {
      return (
        <div
          data-testid={`book-page-${page.pageNumber}`}
          className={`br-paper ${gutterClass} relative flex h-full flex-col justify-between overflow-hidden px-6 py-7 sm:px-9 sm:py-8`}
        >
          <div aria-hidden="true" data-testid="book-hardcover-frame" className="br-folio-frame pointer-events-none absolute inset-3.5 rounded-[2px] border" />
          <div className="br-muted-ink text-center font-ea-mono text-[9px] tracking-[0.28em] uppercase">
            {CERITAKU_BOOK_META.storyPeriod} · {bookMeta.edition}
          </div>

          <div className="my-auto text-center">
            <div className="mx-auto mb-6 h-px w-10 bg-[var(--accent)]/80" />
            <h2 className="br-display-serif text-[32px] leading-[1.06] font-semibold tracking-[-0.015em] sm:text-[38px]">
              {CERITAKU_BOOK_META.title}
            </h2>
            <p className="br-prose br-muted-ink mt-2 text-[15px] italic">
              {CERITAKU_BOOK_META.englishTitle}
            </p>
            <p className="br-prose br-muted-ink mx-auto mt-4 max-w-[30ch] text-[14px] leading-[1.62]">
              {bookMeta.subtitle}
            </p>
            <div className="br-subtle-rule mx-auto my-6 h-px w-14 border-t" />
            <p className="font-ea-mono text-[10.5px] font-semibold tracking-[0.18em] uppercase">
              {CERITAKU_BOOK_META.author}
            </p>
            <p className="br-muted-ink mt-1.5 font-ea-mono text-[9px] tracking-[0.18em] uppercase">
              {CERITAKU_BOOK_META.location} · {CERITAKU_BOOK_META.publicationYear}
            </p>
          </div>

          <div className="br-prose br-muted-ink mx-auto max-w-[36ch] text-center text-[13px] leading-[1.6] italic">
            “{bookMeta.featuredQuote}”
          </div>
        </div>
      );
    }

    const localizedChapter = getReaderChapterLabel(
      page.chapterSlug,
      language,
      page.chapterLabel,
      page.chapterTitle
    );
    const isBookmarked = bookmarkSlug === page.chapterSlug;
    const isBackCover = page.chapterSlug === 'sampul-belakang';

    if (isBackCover) {
      return (
        <div
          data-testid={`book-page-${page.pageNumber}`}
          className={`br-paper ${gutterClass} relative grid h-full place-items-center overflow-hidden px-8 py-10 sm:px-12`}
        >
          <div aria-hidden="true" data-testid="book-hardcover-frame" className="br-folio-frame pointer-events-none absolute inset-3.5 rounded-[2px] border" />
          <div className="flex flex-col items-center gap-3.5" data-testid="book-back-cover-design">
            <span aria-hidden="true" className="flex items-center gap-2 text-current opacity-25">
              <span className="h-px w-6 bg-current" />
              <span className="h-1 w-1 rotate-45 bg-current" />
              <span className="h-px w-6 bg-current" />
            </span>
            <BackCoverQuote />
            <span aria-hidden="true" className="flex items-center gap-2 text-current opacity-25">
              <span className="h-px w-6 bg-current" />
              <span className="h-1 w-1 rotate-45 bg-current" />
              <span className="h-px w-6 bg-current" />
            </span>
          </div>
        </div>
      );
    }

    return (
      <div
        data-testid={`book-page-${page.pageNumber}`}
        className={`br-paper ${gutterClass} relative flex h-full flex-col justify-between overflow-hidden px-4 py-5 sm:px-8 sm:py-6 lg:px-10 lg:py-7`}
      >
        <div
          aria-hidden="true"
          className="br-folio-frame pointer-events-none absolute inset-3 rounded-[2px] border"
        />

        {/* Refined literary running header */}
        <div
          className={`br-muted-ink relative flex shrink-0 items-center justify-between gap-2 pb-2.5 font-ea-mono text-[8.5px] tracking-[0.2em] uppercase ${
            side === 'single' ? 'pr-7' : ''
          }`}
        >
          <span className="truncate opacity-80">
            {page.isChapterStart || page.chapterSlug === 'daftar-isi' ? null : (side === 'left' ? CERITAKU_BOOK_META.title : localizedChapter.label)}
          </span>
          <span className="shrink-0 truncate opacity-80">
            {side === 'left' && !page.isChapterStart && page.chapterSlug !== 'daftar-isi'
              ? localizedChapter.label
              : isBookmarked
                ? `★ ${bookStrings.saved}`
                : ''}
          </span>
        </div>

        {/* Fixed no-scroll literary page body (left-aligned editorial layout) */}
        <div
          data-testid={`book-page-body-${page.pageNumber}`}
          className="relative min-h-0 flex-1 overflow-hidden"
        >
          {page.isChapterStart && (
            <header data-testid="book-chapter-opener" className="mb-3 pb-2 text-center">
              {page.chapterSlug !== 'daftar-isi' && <p className={`br-chapter-kicker text-[9px] ${isCapitalFront(page.chapterSlug) ? 'br-front-capital' : ''}`}>
                {localizedChapter.label}
              </p>}
              <h2 className={`br-chapter-title mx-auto mt-2 max-w-[29ch] text-[23px] leading-[1.12] sm:text-[25px] ${isCapitalFront(page.chapterSlug) ? 'br-front-capital' : ''}`}>
                {page.chapterTitle}
              </h2>
              {page.chapterSubtitle && (
                <p className="br-prose br-interior-prose br-muted-ink mt-1 text-[13.5px] italic">
                  {page.chapterSubtitle}
                </p>
              )}
              <ChapterOrnament className="mt-2" />
            </header>
          )}

          <div
            lang={language}
            className={`br-prose br-reading-text ${page.sectionType === 'chapter' ? 'br-page-chapter-prose' : ''} ${page.chapterSlug === 'daftar-isi' ? 'br-printed-contents' : 'space-y-2.5'} text-[14.8px] leading-[1.64] lg:text-[15.4px] lg:leading-[1.66] ${isBackCover ? 'text-center' : 'br-prose-left text-left'}`}
          >
            {page.blocks.map((block, idx) => {
              if (block.kind === 'question') {
                return (
                  <p
                    key={`${page.chapterSlug}-q-${idx}`}
                    className="br-reflective-question text-left text-[1em] font-medium italic"
                  >
                    {contentsText(block.text, page.chapterSlug)}
                  </p>
                );
              }

              if (block.kind === 'signature-space') {
                return (
                  <SignatureArtwork
                    key={`${page.chapterSlug}-sig`}
                    dateLabel={block.dateLabel}
                    authorName={block.authorName}
                    closingLine={block.closingLine}
                    statusNote={block.statusNote}
                    altPrefix={bookStrings.signatureAltPrefix}
                    showSeal={page.chapterSlug === 'catatan-penulis'}
                    compact
                  />
                );
              }

              return (
                <p
                  key={`${page.chapterSlug}-p-${idx}`}
                  className={`${block.continued ? '' : 'br-paragraph-start'} ${block.continues ? 'br-paragraph-continues' : ''} ${block.italic ? 'italic' : ''} ${
                    block.bold ? 'font-semibold' : ''
                  }`}
                >
                  {contentsText(block.text, page.chapterSlug)}
                </p>
              );
            })}

            {page.reflectionQuote && (
              <blockquote
                data-testid={`chapter-quote-${page.chapterSlug}`}
                className="br-subtle-rule br-display-serif mt-4 border-t border-b py-3 text-left text-[15px] leading-[1.52] font-medium italic"
              >
                “{page.reflectionQuote}”
              </blockquote>
            )}
          </div>

        </div>

        {/* Subtle editorial folio number */}
        <div className="br-prose br-muted-ink relative shrink-0 pt-2 text-center text-[11.5px] tracking-[0.12em] tabular-nums opacity-75">
          {page.pageNumber}
        </div>
      </div>
    );
  };

  // Determine static underlying pages for desktop two-page spread
  const displayLeftIndex = flipState
    ? flipState.direction === 'next'
      ? flipState.fromCursor
      : flipState.toCursor
    : pageCursor;
  const displayRightIndex = flipState
    ? flipState.direction === 'next'
      ? flipState.toCursor + 1
      : flipState.fromCursor + 1
    : pageCursor + 1;

  const activeFlipSequence = flipState?.seq;
  const curlPageWidth = useMemo(() => {
    const width = stageRef.current?.querySelector<HTMLElement>('.br-book-shell')?.clientWidth;
    return width ? width / (isDesktopSpread ? 2 : 1) : 400;
  }, [activeFlipSequence, isDesktopSpread]);

  const renderScrollChapter = (chapter: BookChapter) => {
    const isBookmarked = bookmarkSlug === chapter.slug;
    const isBackCover = chapter.slug === 'sampul-belakang';
    const isCopied = copiedChapterSlug === chapter.slug;
    const localized = getReaderChapterLabel(chapter.slug, language, chapter.label, chapter.title);

    if (isBackCover) {
      return <section key={chapter.slug} id={`chapter-${chapter.slug}`} className="scroll-mt-24 rounded-xl border border-[var(--border-line)] bg-[var(--bg-muted)] px-6 py-14 text-center" data-testid="book-scroll-ending">
        <p className="br-display-serif mx-auto max-w-[27ch] text-[24px] font-semibold italic leading-relaxed">{bookStrings.endOfChapterLine}</p>
      </section>;
    }

    return (
      <article
        key={chapter.slug}
        id={`chapter-${chapter.slug}`}
        data-testid={`book-chapter-${chapter.slug}`}
        className="scroll-mt-24 border-b border-[var(--border-line)] pb-14 last:border-b-0"
      >
        <header className="mb-8 border-b border-[var(--border-line)] pb-6">
          <div className="flex flex-wrap items-center justify-end gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid={`bookmark-btn-${chapter.slug}`}
                aria-pressed={isBookmarked}
                onClick={() => handleToggleBookmark(chapter.slug)}
                className={`liquid-glass-pill-btn inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[10.5px] font-semibold tracking-[0.06em] uppercase transition-colors ${
                  isBookmarked
                    ? 'border-[var(--accent)]/50 text-[var(--accent-text)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                }`}
              >
                <Bookmark
                  className={`h-3 w-3 ${isBookmarked ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span>{isBookmarked ? bookStrings.saved : bookStrings.bookmark}</span>
              </button>

              <button
                type="button"
                data-testid={`copy-link-${chapter.slug}`}
                onClick={() => void handleCopyChapterLink(chapter.slug)}
                aria-label={bookStrings.copyChapterLinkAria}
                className="liquid-glass-pill-btn inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[10.5px] font-semibold text-[var(--text-muted)] transition-colors hover:text-[var(--text-ink)]"
              >
                {isCopied ? (
                  <Check className="h-3.5 w-3.5 text-[#15803d] dark:text-[#1ed760]" aria-hidden="true" />
                ) : (
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {isCopied ? bookStrings.copied : bookStrings.link}
                </span>
              </button>
            </div>
          </div>

          {chapter.slug !== 'daftar-isi' && <p className={`br-chapter-kicker mt-2 text-center text-[11px] ${isCapitalFront(chapter.slug) ? 'br-front-capital' : ''}`}>{localized.label}</p>}
          <h2 className={`br-chapter-title mx-auto mt-2 max-w-[29ch] text-center text-[28px] leading-[1.12] text-[var(--text-ink)] sm:text-[35px] ${isCapitalFront(chapter.slug) ? 'br-front-capital' : ''}`}>
            {chapter.title}
          </h2>
          {chapter.subtitle && (
            <p className="br-prose br-interior-prose mt-2 text-center text-[15px] italic text-[var(--text-muted)] sm:text-[16px]">
              {chapter.subtitle}
            </p>
          )}
          <ChapterOrnament className="mt-4" />
        </header>

        <div
          lang={language}
          className={`br-prose br-reading-text ${chapter.slug === 'daftar-isi' ? 'br-printed-contents' : 'space-y-4 sm:space-y-5'} text-[17px] leading-[1.75] sm:text-[17.5px] sm:leading-[1.82] text-[var(--text-ink)] ${isBackCover ? 'text-center' : 'br-prose-left text-left'}`}
        >
          {chapter.paragraphs.map((block, idx) => {
            if (block.kind === 'question') {
              return (
                <p
                  key={`${chapter.slug}-q-${idx}`}
                  className="br-reflective-question text-left text-[1em] font-medium italic"
                >
                  {contentsText(block.text, chapter.slug)}
                </p>
              );
            }
            if (block.kind === 'signature-space') {
              return (
                <SignatureArtwork
                  key={`${chapter.slug}-sig`}
                  dateLabel={block.dateLabel}
                  authorName={block.authorName}
                  closingLine={block.closingLine}
                  statusNote={block.statusNote}
                  altPrefix={bookStrings.signatureAltPrefix}
                  showSeal={chapter.slug === 'catatan-penulis'}
                />
              );
            }

            return (
              <p
                key={`${chapter.slug}-p-${idx}`}
                className={`br-paragraph-start ${block.italic ? 'italic' : ''} ${
                  block.bold ? 'font-semibold' : ''
                }`}
              >
                {contentsText(block.text, chapter.slug)}
              </p>
            );
          })}
        </div>

        {chapter.reflectionQuote && (
          <blockquote
            data-testid={`chapter-quote-${chapter.slug}`}
            className="br-reading-text mt-10 border-t border-b border-[var(--border-line)] py-6 text-left text-[20px] leading-[1.58] font-medium italic text-[var(--text-ink)] sm:text-[22px]"
          >
            “{chapter.reflectionQuote}”
          </blockquote>
        )}
      </article>
    );
  };

  const renderPaginatedTocPanel = (compact = false) => (
    <div data-testid="book-toc-paginated">
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {paginatedTocChapters.map((ch) => {
          const active = ch.slug === activeSlug;
          const localized = getReaderChapterLabel(ch.slug, language, ch.label, ch.title);
          return (
            <button
              key={ch.slug}
              type="button"
              data-testid={`toc-link-${ch.slug}`}
              aria-current={active ? 'location' : undefined}
              onClick={() => selectChapter(ch.slug)}
              className={`flex items-start justify-between gap-2 rounded-[12px] px-3 text-left transition-colors ${
                compact ? 'py-2 text-[12px]' : 'py-2.5 text-[12.5px]'
              } ${
                active
                  ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent-text)]'
                  : 'bg-[var(--bg-page)]/60 text-[var(--text-ink)]/90 hover:bg-[var(--bg-muted)]'
              }`}
            >
              <span className="min-w-0">
                <span className="font-ea-mono block text-[9px] tracking-[0.12em] opacity-75">
                  {localized.label}
                </span>
                <span className="block truncate">{localized.title}</span>
              </span>
              {bookmarkSlug === ch.slug && (
                <Bookmark
                  className="mt-1 h-3 w-3 shrink-0 fill-current text-[var(--accent-text)]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-line)] pt-2.5">
        <button
          type="button"
          data-testid="toc-prev-page"
          disabled={tocPage <= 0}
          onClick={() => setTocPage((p) => Math.max(0, p - 1))}
          className="liquid-glass-pill-btn inline-flex h-8 items-center gap-1 rounded-full px-3 text-[11px] font-semibold text-[var(--text-ink)] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{bookStrings.previous}</span>
        </button>

        <span
          data-testid="toc-page-indicator"
          className="font-ea-mono text-[10px] font-medium tracking-[0.12em] text-[var(--text-muted)] tabular-nums"
        >
          {bookStrings.tocPageLabel(tocPage + 1, totalTocPages)}
        </span>

        <button
          type="button"
          data-testid="toc-next-page"
          disabled={tocPage >= totalTocPages - 1}
          onClick={() => setTocPage((p) => Math.min(totalTocPages - 1, p + 1))}
          className="liquid-glass-pill-btn inline-flex h-8 items-center gap-1 rounded-full px-3 text-[11px] font-semibold text-[var(--text-ink)] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <span>{bookStrings.next}</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  const renderPageNavigation = (sidebar = false) => (
    <div className={`br-no-print ${sidebar ? 'grid grid-cols-2 gap-2 border-t border-[var(--border-line)] pt-3' : 'mt-2 flex w-full max-w-[980px] shrink-0 items-center justify-between gap-2 pb-1'}`}>
              <button
                type="button"
                data-testid="book-prev-chapter"
                disabled={!canTurnPrev}
                onClick={() => turnPage('prev')}
                className={`liquid-glass-pill-btn inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full text-[12px] font-semibold text-[var(--text-ink)] transition-colors hover:text-[var(--accent-text)] disabled:cursor-not-allowed disabled:opacity-35 ${sidebar ? 'col-start-1 row-start-1 px-2' : 'px-4'}`}
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{bookStrings.previous}</span>
              </button>

              <div className={`flex items-center gap-2.5 ${sidebar ? 'col-span-2 row-start-2 justify-center' : ''}`}>
                <span
                  data-testid="book-page-indicator"
                  className="font-ea-mono text-[11px] font-medium tracking-[0.12em] text-[var(--text-muted)] uppercase tabular-nums"
                >
                  {isDesktopSpread && pageCursor + 1 < totalPages
                    ? `${pageCursor + 1}–${pageCursor + 2} / ${totalPages}`
                    : `${pageCursor + 1} / ${totalPages}`}
                </span>
                <button
                  type="button"
                  data-testid={`copy-link-${activeSlug}`}
                  onClick={() => void handleCopyChapterLink(activeSlug)}
                  aria-label={bookStrings.copyChapterLinkAria}
                  className="liquid-glass-pill-btn grid h-9 w-9 place-items-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--accent-text)]"
                >
                  {copiedChapterSlug === activeSlug ? (
                    <Check
                      className="h-3.5 w-3.5 text-[#15803d] dark:text-[#1ed760]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <button
                type="button"
                data-testid="book-next-chapter"
                disabled={!canTurnNext}
                onClick={() => turnPage('next')}
                className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[var(--accent-btn)] text-[12px] font-semibold text-white shadow-[0_10px_22px_-12px_rgba(255,72,41,0.65)] transition-opacity hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-35 ${sidebar ? 'col-start-2 row-start-1 px-2' : 'px-5'}`}
              >
                <span>{bookStrings.next}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
  );

  const renderDesktopTocSidebar = () => (
    <aside className="hidden lg:col-span-3 lg:block">
      <div className="sticky top-20 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 shrink-0 overflow-hidden rounded-[4px] shadow-md">
            <CeritakuBookCover compact />
          </div>
          <div className="min-w-0">
            <p className="font-ea-display truncate text-[13px] font-bold text-[var(--text-ink)]">
              {CERITAKU_BOOK_META.title}
            </p>
            <p className="font-ea-mono text-[9.5px] tracking-[0.08em] text-[var(--text-muted)] uppercase tabular-nums">
              {activeChapterIndex + 1} / {chapters.length} · {bookStrings.pageShort}{' '}
              {pageCursor + 1}
              {isDesktopSpread && pageCursor + 1 < totalPages ? `–${pageCursor + 2}` : ''}
            </p>
          </div>
        </div>

        <nav
          aria-label={bookStrings.toc}
          data-testid="book-toc-desktop"
          className="border-t border-[var(--border-line)] pt-3"
        >
          <p className="font-ea-mono mb-2.5 text-[9.5px] font-semibold tracking-[0.16em] text-[var(--text-muted)] uppercase">
            {bookStrings.tocOfParts(chapters.length)}
          </p>

          {isShortViewport || chapters.length > 14 ? (
            renderPaginatedTocPanel(true)
          ) : (
            <div className="grid grid-cols-2 gap-1.5 overflow-hidden">
              {chapters.map((ch) => {
                const active = ch.slug === activeSlug;
                const localized = getReaderChapterLabel(
                  ch.slug,
                  language,
                  ch.label,
                  ch.title
                );
                return (
                  <button
                    key={ch.slug}
                    type="button"
                    data-testid={`toc-link-${ch.slug}`}
                    aria-current={active ? 'location' : undefined}
                    onClick={() => selectChapter(ch.slug)}
                    className={`flex min-w-0 items-start justify-between gap-1 rounded-[10px] px-2.5 py-2 text-left transition-colors ${
                      active
                        ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent-text)]'
                        : 'text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-ink)]'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="font-ea-mono block truncate text-[8.5px] tracking-[0.1em] opacity-80">
                        {localized.label}
                      </span>
                      <span className="block truncate text-[11px] leading-snug">
                        {localized.title}
                      </span>
                    </span>
                    {bookmarkSlug === ch.slug && (
                      <Bookmark
                        className="mt-0.5 h-2.5 w-2.5 shrink-0 fill-current text-[var(--accent-text)]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </nav>
        {readMode === 'book' && isDesktopSpread && renderPageNavigation(true)}
      </div>
    </aside>
  );

  return (
    <div
      data-testid="book-reader-page"
      lang={language}
      className={`bg-[var(--bg-page)] text-[var(--text-ink)] ${
        showIntro || readMode === 'book'
          ? 'min-h-[100dvh] lg:h-[100dvh] lg:overflow-hidden lg:flex lg:flex-col'
          : 'min-h-[100dvh]'
      }`}
    >
      <style>{BOOK_READER_CSS}</style>

      {/* Sleek iOS frosted top chrome (outer chrome only — paper itself stays 100% solid matte) */}
      <header className="sticky top-0 z-40 shrink-0 border-b border-[var(--border-line)] bg-[var(--bg-page)]/92 backdrop-blur-md">
        <div aria-hidden="true" className="h-[2px] w-full bg-transparent">
          <div
            data-testid="book-reading-progress"
            className="h-full bg-[var(--accent)] transition-[width] duration-200 ease-out"
            style={{
              width: `${showIntro ? 0 : readMode === 'book' ? bookProgressPct : scrollProgress}%`,
            }}
          />
        </div>

        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-2 px-3 sm:h-15 sm:px-6">
          <button
            type="button"
            data-testid="book-back-to-archive"
            onClick={onBackToArchive}
            className="liquid-glass-pill-btn inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-[10.5px] font-semibold tracking-[0.06em] text-[var(--text-ink)] uppercase transition-colors hover:text-[var(--accent-text)] sm:px-3.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{bookStrings.backToArchive}</span>
            <span className="sm:hidden">{bookStrings.archiveShort}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowIntro(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="hidden min-w-0 truncate px-2 text-center font-ea-display text-[14.5px] font-bold tracking-[-0.015em] text-[var(--text-ink)] transition-colors hover:text-[var(--accent-text)] sm:block"
          >
            {CERITAKU_BOOK_META.title}
          </button>

          <div className="flex shrink-0 items-center gap-1.5">
            {/* Compact 6-language selector pill */}
            <div ref={langMenuRef} className="relative">
              <button
                type="button"
                data-testid="book-lang-toggle"
                onClick={() => setLangMenuOpen((o) => !o)}
                aria-expanded={langMenuOpen}
                aria-label={`${bookStrings.languageLabel}: ${activeLangOption.nativeName}`}
                title={activeLangOption.nativeName}
                className="liquid-glass-pill-btn inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-2.5 text-[10px] font-semibold tracking-[0.06em] text-[var(--text-ink)] uppercase transition-colors hover:text-[var(--accent-text)]"
              >
                <span className="normal-case whitespace-nowrap">{language === 'id' ? 'Indonesia' : 'English'}</span>
                <BookLanguageFlag code={language} />
              </button>

              {langMenuOpen && (
                <div
                  data-testid="book-lang-menu"
                  className="br-language-menu absolute right-0 z-[80] mt-2 w-[208px] overflow-hidden rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 shadow-2xl"
                >
                  {LANGUAGE_OPTIONS.filter((opt) => opt.code === 'en' || opt.code === 'id').map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      data-testid={`book-lang-option-${opt.code}`}
                      onClick={() => {
                        const nextLanguage: BookLanguage = opt.code === 'id' ? 'id' : 'en';
                        if (nextLanguage !== language) {
                          cancelSettleAnimation();
                          dragSessionRef.current = null;
                          setFlipState(null);
                          const translatedPages = paginateBook(getBookChapters(nextLanguage), isDesktopSpread, roomyFront, narrowMobile, readerViewportHeight, readerViewportWidth, nextLanguage);
                          const translatedIndex = pageCursor === 0 ? 0 : translatedPages.findIndex((page) => pageContainsChapter(page, activeSlug));
                          const nextCursor = Math.max(0, translatedIndex);
                          setPageCursor(isDesktopSpread ? nextCursor - (nextCursor % 2) : nextCursor);
                          setLanguage(nextLanguage);
                          if (!showIntro && readMode === 'scroll') {
                            window.requestAnimationFrame(() => document.getElementById(`chapter-${activeSlug}`)?.scrollIntoView({ block: 'start' }));
                          }
                        }
                        setLangMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-[10px] px-3 py-2 text-left text-[12px] transition-colors ${
                        language === opt.code
                          ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent-text)]'
                          : 'text-[var(--text-ink)] hover:bg-[var(--bg-muted)]'
                      }`}
                    >
                      <span className="min-w-0">{opt.nativeName}</span>
                      <BookLanguageFlag code={opt.code} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {!showIntro && (
              <>
                {readMode === 'book' && <button
                  type="button"
                  data-testid="book-sound-toggle"
                  onClick={() => setSoundEnabled((s) => !s)}
                  aria-pressed={soundEnabled}
                  aria-label={soundEnabled ? bookStrings.soundOn : bookStrings.soundOff}
                  title={soundEnabled ? bookStrings.soundOn : bookStrings.soundOff}
                  className="liquid-glass-pill-btn grid h-9 w-9 place-items-center rounded-full text-[var(--text-ink)] transition-colors hover:text-[var(--accent-text)]"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                  )}
                </button>}

                {!isPhone && <button
                  type="button"
                  data-testid="book-mode-toggle"
                  onClick={toggleReadingMode}
                  title={readMode === 'book' ? bookStrings.scrollMode : bookStrings.bookMode}
                  className="liquid-glass-pill-btn hidden h-9 items-center gap-1.5 rounded-full px-3 text-[10.5px] font-semibold tracking-[0.06em] text-[var(--text-ink)] uppercase md:inline-flex"
                >
                  {readMode === 'book' ? (
                    <>
                      <ScrollText className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                      <span>{bookStrings.scrollShort}</span>
                    </>
                  ) : (
                    <>
                      <BookOpen className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                      <span>{bookStrings.bookMode}</span>
                    </>
                  )}
                </button>}

                <button
                  type="button"
                  data-testid="book-toc-mobile-toggle"
                  onClick={() => setTocOpenMobile((o) => !o)}
                  aria-expanded={tocOpenMobile}
                  aria-label={bookStrings.toc}
                  className="liquid-glass-pill-btn grid h-9 w-9 place-items-center rounded-full text-[var(--text-ink)] lg:hidden"
                >
                  {tocOpenMobile ? (
                    <X className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <List className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </>
            )}

            <button
              type="button"
              data-testid="book-theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? bookStrings.themeLightAria : bookStrings.themeDarkAria}
              className="liquid-glass-pill-btn grid h-9 w-9 place-items-center rounded-full text-[var(--text-ink)] transition-colors hover:text-[var(--accent-text)]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Paginated Table of Contents Drawer (ZERO inner scrollbar) */}
      {!showIntro && tocOpenMobile && (
        <div
          data-testid="book-toc-mobile-drawer"
          className="border-b border-[var(--border-line)] bg-[var(--bg-surface)] px-4 py-4 lg:hidden"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="font-ea-mono text-[10px] font-semibold tracking-[0.16em] text-[var(--text-muted)] uppercase">
              {bookStrings.tocOfParts(chapters.length)}
            </span>
            {!isPhone && <button
              type="button"
              onClick={() => {
                toggleReadingMode();
                setTocOpenMobile(false);
              }}
              className="liquid-glass-pill-btn rounded-full px-3 py-1 text-[10px] font-semibold uppercase text-[var(--text-ink)]"
            >
              {readMode === 'book' ? bookStrings.scrollShort : bookStrings.bookMode}
            </button>}
          </div>
          <nav aria-label={bookStrings.toc}>{renderPaginatedTocPanel(false)}</nav>
        </div>
      )}

      {/* Main Views */}
      {showIntro ? (
        <main
          data-testid="book-intro-view"
          className="relative mx-auto flex w-full max-w-[1140px] flex-1 items-center justify-center px-5 py-6 sm:px-8 lg:overflow-hidden lg:py-4"
        >
          {/* Subtle atmospheric warm glow matching portfolio palette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/4 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)]/[0.06] blur-3xl dark:bg-[var(--accent)]/[0.11]"
          />

          <div className="relative grid w-full grid-cols-1 items-center gap-5 md:grid-cols-[minmax(220px,310px)_1fr] md:gap-12 lg:gap-16">
            {/* Hardcover 3D Book Cover */}
            <div className="mx-auto w-full max-w-[190px] sm:max-w-[265px] md:max-w-[300px]">
              <button
                type="button"
                onClick={() => selectChapter(chapters[0].slug, { switchToBook: true })}
                aria-label={`${bookStrings.openBookAria} ${CERITAKU_BOOK_META.title}`}
                className="br-cover-hover group relative block w-full cursor-pointer text-left"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-[5px] -right-[7px] w-[10px] rounded-r-[4px] border-y border-r border-black/15 bg-gradient-to-r from-[#dfd6c6] via-[#f2ece0] to-[#d6ccb8] dark:border-white/15 dark:from-[#26231e] dark:via-[#343028] dark:to-[#1f1c18]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[1px] -bottom-[5px] left-[8px] h-[7px] rounded-b-[4px] border-x border-b border-black/15 bg-gradient-to-b from-[#d8cebd] to-[#ebe4d6] dark:border-white/15 dark:from-[#25221d] dark:to-[#181512]"
                />
                <div className="relative overflow-hidden rounded-[5px_12px_12px_5px] shadow-[0_32px_62px_-20px_rgba(0,0,0,0.42),0_4px_12px_rgba(0,0,0,0.12)] dark:shadow-[0_38px_72px_-18px_rgba(0,0,0,0.78)]">
                  <CeritakuBookCover />
                </div>
              </button>
              <p className="font-ea-mono mt-4 text-center text-[9.5px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
                {bookMeta.edition} · {isPhone ? `${estimatedMinutes} ${bookStrings.minReadWord}` : `${totalPages} ${bookStrings.pagesWord}`} · {CERITAKU_BOOK_META.storyPeriod}
              </p>
            </div>

            {/* Minimal One-Screen Luxury Introduction */}
            <div className="flex min-w-0 flex-col items-center text-center">
              <span className="font-ea-mono inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/25 bg-[var(--accent)]/10 px-3 py-1 text-[9.5px] font-semibold tracking-[0.18em] text-[var(--accent-text)] uppercase backdrop-blur-md">
                <BookOpen className="h-3 w-3" aria-hidden="true" />
                <span>{bookStrings.bookDetailsBadge}</span>
              </span>

              <h1 className="br-display-serif mt-3 text-[32px] leading-[1.06] font-semibold tracking-[-0.02em] text-[var(--text-ink)] sm:text-[52px] lg:text-[58px]">
                {CERITAKU_BOOK_META.title}
              </h1>

              <p className="br-prose mt-2 max-w-[52ch] text-[17px] leading-[1.4] italic text-[var(--text-muted)] sm:text-[21px]">
                {bookMeta.subtitle}
              </p>

              <p className="font-ea-mono mt-2.5 text-[10.5px] font-semibold tracking-[0.18em] text-[var(--text-ink)]/85 uppercase">
                {CERITAKU_BOOK_META.author}
              </p>

              <blockquote className="br-display-serif my-3 w-full max-w-[54ch] border-y border-[var(--border-line)] py-3 text-[16.5px] sm:my-5 sm:py-4 leading-[1.52] font-medium italic text-[var(--text-ink)] sm:text-[20px]">
                <IntroTypedQuote text={`“${bookMeta.featuredQuote}”`} reducedMotion={prefersReducedMotion} />
              </blockquote>

              <p className="br-prose w-full max-w-[64ch] text-[15.5px] leading-[1.68] text-[var(--text-ink)]/82">
                {bookMeta.description}
              </p>

              {/* Single-line sleek metadata chips */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium text-[var(--text-muted)]">
                <span className="liquid-glass-subcard rounded-full px-3 py-1 font-ea-mono text-[10px] tracking-[0.06em] uppercase tabular-nums">
                  {CERITAKU_BOOK_META.publicationYear}
                </span>
                <span className="liquid-glass-subcard rounded-full px-3 py-1 tabular-nums">
                  ± {estimatedMinutes} {bookStrings.minReadWord} · {totalWords.toLocaleString()} {bookStrings.wordsWord}
                </span>
                <span className="liquid-glass-subcard rounded-full px-3 py-1">
                  {CERITAKU_BOOK_META.location}
                </span>
              </div>

              {/* Clean action row */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  data-testid="book-intro-toc-btn"
                  onClick={() => setIntroTocOpen(true)}
                  className="liquid-glass-pill-btn inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-[11.5px] font-semibold tracking-[0.08em] text-[var(--text-ink)] uppercase transition-all duration-200 hover:-translate-y-0.5 hover:text-[var(--accent-text)]"
                >
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{bookStrings.toc}</span>
                </button>

                {bookmarkedChapter && (
                  <button
                    type="button"
                    data-testid="book-continue-reading-btn"
                    onClick={() => selectChapter(bookmarkedChapter.slug, { switchToBook: true })}
                    className="liquid-glass-pill-btn inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-[11.5px] font-semibold tracking-[0.06em] text-[var(--text-ink)] transition-all duration-200 hover:-translate-y-0.5 hover:text-[var(--accent-text)]"
                  >
                    <Bookmark
                      className="h-3.5 w-3.5 fill-current text-[var(--accent-text)]"
                      aria-hidden="true"
                    />
                    <span>
                      {bookStrings.continueLabel}:{' '}
                      {
                        getReaderChapterLabel(
                          bookmarkedChapter.slug,
                          language,
                          bookmarkedChapter.label,
                          bookmarkedChapter.title
                        ).label
                      }
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  data-testid="book-start-reading-btn"
                  onClick={() => selectChapter(chapters[0].slug, { switchToBook: true })}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent-btn)] px-6 text-[11.5px] font-semibold tracking-[0.1em] text-white uppercase shadow-[0_14px_28px_-12px_rgba(255,72,41,0.68),inset_0_1px_0_rgba(255,255,255,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>{isPhone ? bookStrings.readBook : bookStrings.openBook}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Glass Chapters Modal Overlay (keeps intro strictly 1 fixed screen) */}
          {introTocOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={bookStrings.toc}
              data-testid="book-intro-toc-modal"
              onClick={() => setIntroTocOpen(false)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[calc(100dvh-2rem)] w-full max-w-[640px] flex-col overflow-hidden rounded-[26px] border border-black/[0.08] bg-[#fbf8f3]/95 p-5 shadow-[0_28px_80px_rgba(0,0,0,0.24)] backdrop-blur-xl sm:p-7 dark:border-white/[0.12] dark:bg-[#1b1917]/95"
              >
                <div className="mb-4 flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border-line)] pb-3">
                  <div>
                    <p className="font-ea-mono text-[9.5px] font-semibold tracking-[0.18em] text-[var(--accent-text)] uppercase">
                      {bookStrings.tocOfParts(chapters.length)}
                    </p>
                    <h2 className="br-display-serif mt-0.5 text-[24px] font-semibold text-[var(--text-ink)]">
                      {CERITAKU_BOOK_META.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    aria-label={bookStrings.closeDetailsAria}
                    onClick={() => setIntroTocOpen(false)}
                    className="liquid-glass-pill-btn grid h-9 w-9 place-items-center rounded-full text-[var(--text-ink)]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <ol className="grid min-h-0 grid-cols-1 gap-2 overflow-y-auto overscroll-contain sm:grid-cols-2">
                  {chapters.map((ch) => {
                    const localized = getReaderChapterLabel(
                      ch.slug,
                      language,
                      ch.label,
                      ch.title
                    );
                    return (
                      <li key={ch.slug}>
                        <button
                          type="button"
                          onClick={() => selectChapter(ch.slug, { switchToBook: true })}
                          className="group flex w-full items-center justify-between gap-2 rounded-[12px] border border-black/[0.06] bg-white/75 px-3 py-2 text-left transition-colors hover:border-[var(--accent-btn)]/30 hover:bg-[var(--accent-soft)] hover:text-[var(--accent-text)] dark:border-white/[0.08] dark:bg-white/[0.04]"
                        >
                          <span className="min-w-0">
                            <span className="font-ea-mono block text-[8.5px] font-semibold tracking-[0.12em] text-[var(--accent-text)] uppercase">
                              {localized.label}
                            </span>
                            <span className="block break-words text-[12.5px] font-medium leading-snug text-[var(--text-ink)] group-hover:text-[var(--accent-text)]">
                              {localized.title}
                            </span>
                          </span>
                          <ChevronDown
                            className="h-3.5 w-3.5 shrink-0 -rotate-90 text-[var(--text-muted)] group-hover:text-[var(--accent-text)]"
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          )}
        </main>
      ) : readMode === 'book' ? (
        /* Full-Screen Fixed 3D Open-Book Reading Stage (zero vertical scroll on desktop) */
        <div className="mx-auto grid min-h-0 w-full max-w-[1500px] flex-1 grid-cols-1 items-center gap-4 px-3 py-3 sm:px-6 sm:py-4 lg:grid-cols-12 lg:gap-7 lg:overflow-hidden lg:py-2">
          {renderDesktopTocSidebar()}

          <main className="flex min-h-0 w-full flex-col items-center lg:col-span-9">
            <div
              ref={stageRef}
              data-testid="book-spread-stage"
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={(e) => finishStagePointer(e, false)}
              onPointerCancel={(e) => finishStagePointer(e, true)}
              className={`br-perspective br-stage-draggable relative w-full max-w-[1100px] ${
                flipState?.isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              {/* Soft ambient desk shadow under linen binding */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 -bottom-4 h-12 rounded-full bg-black/18 blur-2xl dark:bg-black/65"
              />

              {/* Refined Linen Hardcover Board */}
              <div className="br-hardcover relative rounded-[10px] p-[6px] sm:rounded-[13px] sm:p-[8px]">
                {/* Stacked warm cotton page edges left & right */}
                {isDesktopSpread && leftStackLayers > 0 && (
                  <div
                    aria-hidden="true"
                    style={{
                      width: `${leftStackLayers * 2 + 2}px`,
                      left: `-${leftStackLayers * 1.4}px`,
                    }}
                    className="pointer-events-none absolute inset-y-[12px] rounded-l-[3px] border-y border-l border-black/12 bg-[repeating-linear-gradient(to_right,#efe8da_0px,#efe8da_1px,#d4cab6_1px,#d4cab6_2px)] dark:border-white/8 dark:bg-[repeating-linear-gradient(to_right,#292420_0px,#292420_1px,#181512_1px,#181512_2px)]"
                  />
                )}
                {isDesktopSpread && rightStackLayers > 0 && (
                  <div
                    aria-hidden="true"
                    style={{
                      width: `${rightStackLayers * 2 + 2}px`,
                      right: `-${rightStackLayers * 1.4}px`,
                    }}
                    className="pointer-events-none absolute inset-y-[12px] rounded-r-[3px] border-y border-r border-black/12 bg-[repeating-linear-gradient(to_left,#efe8da_0px,#efe8da_1px,#d4cab6_1px,#d4cab6_2px)] dark:border-white/8 dark:bg-[repeating-linear-gradient(to_left,#292420_0px,#292420_1px,#181512_1px,#181512_2px)]"
                  />
                )}

                {/* Silk bookmark ribbon */}
                <button
                  type="button"
                  data-book-interactive="true"
                  data-testid="book-ribbon-bookmark"
                  aria-pressed={bookmarkSlug === activeSlug}
                  aria-label={
                    bookmarkSlug === activeSlug
                      ? bookStrings.removeBookmarkAria
                      : bookStrings.addBookmarkAria
                  }
                  onClick={() => handleToggleBookmark(activeSlug)}
                  className={`br-ribbon absolute top-0 z-30 h-10 w-3.5 cursor-pointer transition-transform duration-200 hover:translate-y-0.5 ${
                    isDesktopSpread ? 'left-1/2 -translate-x-1/2' : 'right-3'
                  } ${
                    bookmarkSlug === activeSlug
                      ? 'bg-[var(--accent)] shadow-[0_6px_12px_-3px_rgba(255,72,41,0.5)]'
                      : 'bg-[#a69885] hover:bg-[var(--accent)]'
                  }`}
                />

                {/* DESKTOP TWO-PAGE OPEN SPREAD */}
                {isDesktopSpread ? (
                  <div className="br-book-shell relative grid h-[clamp(320px,calc(100dvh-100px),700px)] grid-cols-2 overflow-hidden rounded-[6px]">
                    {/* Static Left Base Page */}
                    <div className="relative h-full overflow-hidden border-r border-black/10 dark:border-black/50">
                      {renderPageContent(pages[displayLeftIndex], 'left')}
                      {canTurnPrev && (
                        <div
                          aria-hidden="true"
                          className="group pointer-events-none absolute inset-y-0 left-0 z-20 w-[16%]"
                        >
                          <span className="absolute bottom-5 left-4 grid h-8 w-8 place-items-center rounded-full bg-black/8 text-current opacity-0 transition-opacity group-hover:opacity-75 dark:bg-white/12">
                            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Static Right Base Page */}
                    <div className="relative h-full overflow-hidden">
                      {renderPageContent(pages[displayRightIndex], 'right')}
                      {canTurnNext && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[16%]"
                        >
                          <span className="br-corner-peel absolute right-0 bottom-0 h-5 w-5 opacity-60" />
                        </div>
                      )}
                    </div>

                    {/* The seam stays fixed while the flexible paper shoulder catches light. */}
                    {flipState && (
                      <div
                        aria-hidden="true"
                        data-testid="book-spine-flex"
                        className="pointer-events-none absolute inset-y-0 left-1/2 z-[19] -translate-x-1/2"
                        style={{
                          width: 12 + Math.sin(flipState.progress * Math.PI) * 57,
                          opacity: Math.sin(flipState.progress * Math.PI) * 0.65,
                          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,.14) 22%, rgba(0,0,0,.29) 44%, rgba(0,0,0,.43) 50%, rgba(0,0,0,.29) 56%, rgba(255,255,255,.14) 78%, transparent 100%)',
                        }}
                      />
                    )}
                    {/* Delicate stitched center spine valley */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1/2 z-[31] w-px -translate-x-1/2 bg-black/22 shadow-[0_0_8px_rgba(0,0,0,0.28)] dark:bg-black/75"
                    />

                    {flipState && (
                      <CurlingPaper
                        key={flipState.seq}
                        direction={flipState.direction}
                        progress={flipState.progress}
                        width={curlPageWidth}
                        front={flipState.direction === 'next'
                          ? renderPageContent(pages[flipState.fromCursor + 1], 'right')
                          : renderPageContent(pages[flipState.fromCursor], 'left')}
                        back={flipState.direction === 'next'
                          ? renderPageContent(pages[flipState.toCursor], 'left')
                          : renderPageContent(pages[flipState.toCursor + 1], 'right')}
                      />
                    )}
                  </div>
                ) : (
                  /* MOBILE SINGLE FOLIO — silky draggable opaque double-sided sheet */
                  <div className="br-book-shell relative h-[clamp(540px,calc(100dvh-165px),640px)] overflow-hidden rounded-[6px]">
                    <div className="relative h-full overflow-hidden">
                      {renderPageContent(
                        flipState
                          ? flipState.direction === 'next'
                            ? pages[flipState.toCursor]
                            : pages[flipState.fromCursor]
                          : pages[pageCursor],
                        'single'
                      )}
                    </div>

                    {flipState && (
                      <CurlingPaper
                        key={flipState.seq}
                        direction={flipState.direction}
                        progress={flipState.progress}
                        width={curlPageWidth}
                        front={renderPageContent(
                          pages[flipState.direction === 'next' ? flipState.fromCursor : flipState.toCursor],
                          'single'
                        )}
                        mobile
                      />
                    )}
                  </div>
                )}
              </div>
            </div>

            {!isDesktopSpread && renderPageNavigation(false)}
          </main>
        </div>
      ) : (
        /* Continuous Scroll Mode (for uninterrupted vertical reading & print) */
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-8 px-5 py-6 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12">
          {renderDesktopTocSidebar()}

          <main className="br-print-full mx-auto min-w-0 w-full max-w-[68ch] lg:col-span-9">
            <div className="space-y-16" data-testid="book-full-sequential-view">
              {chapters.map((ch) => renderScrollChapter(ch))}
              <div className="br-no-print flex justify-center pt-4">
                <button
                  type="button"
                  onClick={onBackToArchive}
                  className="liquid-glass-pill-btn inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-[12px] font-semibold tracking-[0.08em] text-[var(--text-ink)] uppercase hover:text-[var(--accent-text)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{bookStrings.backToArchive}</span>
                </button>
              </div>
            </div>
          </main>
        </div>
      )}
    </div>
  );
}
