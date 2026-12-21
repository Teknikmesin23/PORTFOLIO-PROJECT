import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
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
import { useLocale, useThemeMode } from '@/src/context/PreferencesContext';
import { LANGUAGE_OPTIONS } from '@/src/data/translations';
import {
  getBookReaderStrings,
  getLocalizedBookMeta,
  getLocalizedChapterLabel,
} from '@/src/data/bookReaderTranslations';
import {
  CERITAKU_BOOK_META,
  CERITAKU_BOOK_ROUTE,
  CERITAKU_CHAPTERS,
  CERITAKU_SIGNATURE_URL,
  countBookWords,
  estimateReadingMinutes,
  findBookChapterBySlug,
  type BookChapter,
  type BookParagraphBlock,
} from '@/src/data/ceritakuBook';

const BOOKMARK_STORAGE_KEY = 'daffa_ceritaku_bookmark_slug';
const SOUND_STORAGE_KEY = 'daffa_ceritaku_sound_enabled';

type ReadMode = 'book' | 'scroll';
type FlipDirection = 'next' | 'prev';

const DESKTOP_FLIP_DURATION_MS = 640;
const MOBILE_FLIP_DURATION_MS = 500;
const TOC_PAGE_SIZE = 6;

interface PaginationProfile {
  charsPerLine: number;
  maxLines: number;
  headerBaseLines: number;
  signatureLines: number;
  quoteOverheadLines: number;
  paragraphGapLines: number;
  questionGapLines: number;
  titleLineThreshold: number;
}

const SPREAD_PROFILE: PaginationProfile = {
  charsPerLine: 52,
  maxLines: 18.2,
  headerBaseLines: 3.1,
  signatureLines: 6.2,
  quoteOverheadLines: 1.9,
  paragraphGapLines: 0.45,
  questionGapLines: 0.45,
  titleLineThreshold: 29,
};

const MOBILE_PROFILE: PaginationProfile = {
  charsPerLine: 40,
  maxLines: 20.6,
  headerBaseLines: 3.1,
  signatureLines: 6.6,
  quoteOverheadLines: 1.8,
  paragraphGapLines: 0.45,
  questionGapLines: 0.45,
  titleLineThreshold: 25,
};

interface BookPageModel {
  pageNumber: number;
  kind: 'title' | 'chapter';
  chapterSlug: string;
  chapterLabel: string;
  chapterTitle: string;
  chapterSubtitle?: string;
  isChapterStart: boolean;
  isChapterEnd: boolean;
  blocks: BookParagraphBlock[];
  reflectionQuote?: string;
  sectionType?: BookChapter['sectionType'];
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

function estimateBlockLines(block: BookParagraphBlock, profile: PaginationProfile): number {
  if (block.kind === 'signature-space') return profile.signatureLines;
  if (block.kind === 'question') {
    return (
      estimateWrappedLines(block.text, Math.max(20, profile.charsPerLine - 4)) +
      profile.questionGapLines
    );
  }
  return estimateWrappedLines(block.text, profile.charsPerLine) + profile.paragraphGapLines;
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
function paginateBook(chapters: BookChapter[], isDesktopSpread: boolean): BookPageModel[] {
  const profile = isDesktopSpread ? SPREAD_PROFILE : MOBILE_PROFILE;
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
    const headerLines = estimateChapterHeaderLines(ch, profile);
    let currentBlocks: BookParagraphBlock[] = [];
    let currentLines = headerLines;
    let isStart = true;

    for (let i = 0; i < ch.paragraphs.length; i += 1) {
      const block = ch.paragraphs[i];
      const blockLines = estimateBlockLines(block, profile);

      if (currentBlocks.length > 0 && currentLines + blockLines > profile.maxLines) {
        pages.push({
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
        currentBlocks = [block];
        currentLines = blockLines;
        isStart = false;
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
      pages.push({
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
      pages.push({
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
      pages.push({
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

const BOOK_READER_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap');

.br-prose {
  font-family: 'Lora', 'Georgia', 'Charter', 'Iowan Old Style', serif;
  font-optical-sizing: auto;
  text-rendering: optimizeLegibility;
}

.br-perspective {
  perspective: 2200px;
}

.br-book-shell {
  transform-style: preserve-3d;
}

/* 100% opaque matte solid paper surfaces driven purely by html.dark */
.br-paper {
  background-color: #f8f4ea;
  color: #1c1814;
}
html.dark .br-paper {
  background-color: #1c1916;
  color: #f0e8da;
}

.br-paper-back {
  background-color: #f1eadc;
}
html.dark .br-paper-back {
  background-color: #161310;
}

.br-muted-ink {
  color: #5e554a;
}
html.dark .br-muted-ink {
  color: #b7ac9a;
}

.br-subtle-rule {
  border-color: rgba(28, 24, 20, 0.14);
}
html.dark .br-subtle-rule {
  border-color: rgba(240, 232, 218, 0.16);
}

.br-gutter-left {
  background-color: #f8f4ea;
  background-image: linear-gradient(
    to left,
    rgba(24, 18, 12, 0.14) 0%,
    rgba(24, 18, 12, 0.045) 9%,
    rgba(24, 18, 12, 0) 24%
  );
}
html.dark .br-gutter-left {
  background-color: #1c1916;
  background-image: linear-gradient(
    to left,
    rgba(0, 0, 0, 0.56) 0%,
    rgba(0, 0, 0, 0.22) 10%,
    rgba(0, 0, 0, 0) 26%
  );
}

.br-gutter-right {
  background-color: #f8f4ea;
  background-image: linear-gradient(
    to right,
    rgba(24, 18, 12, 0.14) 0%,
    rgba(24, 18, 12, 0.045) 9%,
    rgba(24, 18, 12, 0) 24%
  );
}
html.dark .br-gutter-right {
  background-color: #1c1916;
  background-image: linear-gradient(
    to right,
    rgba(0, 0, 0, 0.56) 0%,
    rgba(0, 0, 0, 0.22) 10%,
    rgba(0, 0, 0, 0) 26%
  );
}

/* Turning 3D sheet: strictly isolated & Z-separated opaque faces */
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
  background-color: #f8f4ea;
}
html.dark .br-leaf-face {
  background-color: #1c1916;
}

.br-leaf-front {
  transform: translateZ(2px);
}

.br-leaf-back {
  transform: rotateY(180deg) translateZ(2px);
}

.br-leaf-back-blank {
  background-color: #f1eadc;
}
html.dark .br-leaf-back-blank {
  background-color: #161310;
}

/* Desktop two-page spread flip animations */
@keyframes brFlipNext {
  0% {
    transform: rotateY(0deg);
  }
  45% {
    transform: rotateY(-84deg);
  }
  100% {
    transform: rotateY(-180deg);
  }
}

@keyframes brFlipPrev {
  0% {
    transform: rotateY(0deg);
  }
  45% {
    transform: rotateY(84deg);
  }
  100% {
    transform: rotateY(180deg);
  }
}

/* Mobile single-folio physically hinged animations (opaque underside, zero fade overlap) */
@keyframes brMobileFlipNext {
  0% {
    transform: rotateY(0deg);
  }
  50% {
    transform: rotateY(-92deg);
  }
  100% {
    transform: rotateY(-180deg);
  }
}

@keyframes brMobileFlipPrev {
  0% {
    transform: rotateY(-180deg);
  }
  50% {
    transform: rotateY(-86deg);
  }
  100% {
    transform: rotateY(0deg);
  }
}

@keyframes brFoldShadePeak {
  0% {
    opacity: 0;
  }
  48% {
    opacity: 0.34;
  }
  100% {
    opacity: 0;
  }
}

@keyframes brReceiveShadow {
  0% {
    opacity: 0.36;
  }
  55% {
    opacity: 0.14;
  }
  100% {
    opacity: 0;
  }
}

.br-anim-next {
  transform-origin: left center;
  animation: brFlipNext 640ms cubic-bezier(0.42, 0, 0.22, 1) forwards;
}

.br-anim-prev {
  transform-origin: right center;
  animation: brFlipPrev 640ms cubic-bezier(0.42, 0, 0.22, 1) forwards;
}

.br-anim-mobile-next {
  transform-origin: left center;
  animation: brMobileFlipNext 500ms cubic-bezier(0.42, 0, 0.22, 1) forwards;
}

.br-anim-mobile-prev {
  transform-origin: left center;
  animation: brMobileFlipPrev 500ms cubic-bezier(0.42, 0, 0.22, 1) forwards;
}

.br-fold-shade {
  animation: brFoldShadePeak 640ms cubic-bezier(0.42, 0, 0.22, 1) forwards;
}

.br-shadow-receive {
  animation: brReceiveShadow 640ms cubic-bezier(0.42, 0, 0.22, 1) forwards;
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
  .br-anim-next,
  .br-anim-prev,
  .br-anim-mobile-next,
  .br-anim-mobile-prev,
  .br-fold-shade,
  .br-shadow-receive {
    animation-duration: 1ms !important;
  }
  .br-cover-hover:hover {
    transform: none;
  }
}
`;

function SignatureArtwork({
  dateLabel,
  authorName,
  closingLine,
  statusNote,
  altPrefix,
  compact = false,
}: {
  dateLabel: string;
  authorName: string;
  closingLine: string;
  statusNote: string;
  altPrefix: string;
  compact?: boolean;
}) {
  return (
    <div
      data-testid="book-signature-block"
      className={
        compact
          ? 'br-subtle-rule mt-3 border-t pt-3 text-center'
          : 'liquid-glass-subcard mt-8 rounded-[18px] px-6 py-7 text-center sm:px-8'
      }
    >
      <p
        className={`br-prose br-muted-ink italic ${
          compact ? 'text-[11.5px]' : 'text-[14px] font-medium'
        }`}
      >
        {dateLabel}
      </p>

      <div
        className={`br-subtle-rule relative mx-auto aspect-[1751/898] w-full overflow-hidden border-b pb-1 ${
          compact ? 'mt-2 max-w-[205px]' : 'mt-3 max-w-[265px]'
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
  const { language, setLanguage } = useLocale();
  const bookStrings = useMemo(() => getBookReaderStrings(language), [language]);
  const bookMeta = useMemo(() => getLocalizedBookMeta(language), [language]);

  const isDesktopSpread = useMediaQuery('(min-width: 1024px)');
  const isShortViewport = useMediaQuery('(max-height: 740px)');
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const totalWords = useMemo(() => countBookWords(CERITAKU_CHAPTERS), []);
  const estimatedMinutes = useMemo(() => estimateReadingMinutes(totalWords), [totalWords]);
  const initialChapter = useMemo(() => findBookChapterBySlug(initialChapterSlug), [initialChapterSlug]);

  const [showIntro, setShowIntro] = useState(!initialChapter);
  const [readMode, setReadMode] = useState<ReadMode>('book');
  const [bookmarkSlug, setBookmarkSlug] = useState<string | null>(() => readStoredBookmark());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => readStoredSoundEnabled());
  const [tocOpenMobile, setTocOpenMobile] = useState(false);
  const [tocPage, setTocPage] = useState(0);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [copiedChapterSlug, setCopiedChapterSlug] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const turnSeqRef = useRef(0);
  const lastSoundSeqRef = useRef(0);
  const isFlippingRef = useRef(false);
  const flipTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const pages = useMemo(
    () => paginateBook(CERITAKU_CHAPTERS, isDesktopSpread),
    [isDesktopSpread]
  );
  const totalPages = pages.length;

  const findPageIndexForChapter = useCallback(
    (slug: string, spreadMode: boolean): number => {
      const idx = pages.findIndex((p) => p.kind === 'chapter' && p.chapterSlug === slug);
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
      const initialPages = paginateBook(CERITAKU_CHAPTERS, spreadInit);
      const idx = initialPages.findIndex(
        (p) => p.kind === 'chapter' && p.chapterSlug === initialChapter.slug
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

  // Cleanup AudioContext on unmount
  useEffect(() => {
    return () => {
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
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
  const activeSlug = activePage?.chapterSlug ?? CERITAKU_CHAPTERS[0].slug;
  const activeChapterIndex = Math.max(
    0,
    CERITAKU_CHAPTERS.findIndex((c) => c.slug === activeSlug)
  );
  const bookmarkedChapter = useMemo(
    () => findBookChapterBySlug(bookmarkSlug),
    [bookmarkSlug]
  );

  // Keep paginated ToC synced to active chapter page when drawer opens
  const totalTocPages = Math.ceil(CERITAKU_CHAPTERS.length / TOC_PAGE_SIZE);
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

  const turnPage = useCallback(
    (direction: FlipDirection) => {
      if (isFlippingRef.current || flipState) return;
      const target =
        direction === 'next' ? pageCursor + stepSize : pageCursor - stepSize;
      if (target < 0 || target >= totalPages) return;

      const alignedTarget = isDesktopSpread ? target - (target % 2) : target;
      const seq = turnSeqRef.current + 1;
      turnSeqRef.current = seq;
      playPaperRustle(seq);

      if (prefersReducedMotion) {
        commitCursor(alignedTarget);
        return;
      }

      isFlippingRef.current = true;
      setFlipState({
        direction,
        fromCursor: pageCursor,
        toCursor: alignedTarget,
        seq,
      });

      const ms = isDesktopSpread ? DESKTOP_FLIP_DURATION_MS : MOBILE_FLIP_DURATION_MS;
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = window.setTimeout(() => {
        flipTimerRef.current = null;
        isFlippingRef.current = false;
        commitCursor(alignedTarget);
        setFlipState(null);
      }, ms);
    },
    [
      commitCursor,
      flipState,
      isDesktopSpread,
      pageCursor,
      playPaperRustle,
      prefersReducedMotion,
      stepSize,
      totalPages,
    ]
  );

  const selectChapter = useCallback(
    (slug: string, opts?: { switchToBook?: boolean }) => {
      const target = findBookChapterBySlug(slug);
      if (!target) return;
      setShowIntro(false);
      setTocOpenMobile(false);

      if (opts?.switchToBook) {
        setReadMode('book');
      }

      const mode = opts?.switchToBook ? 'book' : readMode;
      if (typeof window !== 'undefined') {
        window.history.replaceState(
          { view: 'book', chapter: target.slug },
          '',
          `${CERITAKU_BOOK_ROUTE}#${target.slug}`
        );
      }

      if (mode === 'book') {
        if (flipTimerRef.current !== null) {
          window.clearTimeout(flipTimerRef.current);
          flipTimerRef.current = null;
        }
        isFlippingRef.current = false;
        setFlipState(null);
        setPageCursor(findPageIndexForChapter(target.slug, isDesktopSpread));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        window.requestAnimationFrame(() => {
          document.getElementById(`chapter-${target.slug}`)?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        });
      }
    },
    [findPageIndexForChapter, isDesktopSpread, readMode]
  );

  // Sync URL hash changes cleanly
  useEffect(() => {
    const syncHash = () => {
      const slug = window.location.hash.replace(/^#/, '');
      const found = findBookChapterBySlug(slug);
      if (found) {
        setShowIntro(false);
        setPageCursor(findPageIndexForChapter(found.slug, isDesktopSpread));
      }
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [findPageIndexForChapter, isDesktopSpread]);

  // Initial deep-link chapter jump
  useEffect(() => {
    if (initialChapter) {
      setShowIntro(false);
      setPageCursor(findPageIndexForChapter(initialChapter.slug, isDesktopSpread));
      window.scrollTo({ top: 0, behavior: 'auto' });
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

  // Reading progress in Scroll mode
  useEffect(() => {
    if (showIntro || readMode !== 'scroll') return;
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(100);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateProgress);
  }, [readMode, showIntro]);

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

  const paginatedTocChapters = CERITAKU_CHAPTERS.slice(
    tocPage * TOC_PAGE_SIZE,
    (tocPage + 1) * TOC_PAGE_SIZE
  );

  const renderPageContent = (
    page: BookPageModel | undefined,
    side: 'left' | 'right' | 'single'
  ) => {
    const gutterClass =
      side === 'left' ? 'br-gutter-left' : side === 'right' ? 'br-gutter-right' : '';

    if (!page) {
      return (
        <div
          className={`br-paper ${gutterClass} flex h-full flex-col items-center justify-center px-8 py-10 text-center`}
        >
          <div className="br-subtle-rule h-px w-10 border-t" />
          <p className="br-prose br-muted-ink mt-4 text-[13px] italic">
            {bookStrings.endOfChapterLine}
          </p>
          <div className="br-subtle-rule mt-4 h-px w-10 border-t" />
        </div>
      );
    }

    if (page.kind === 'title') {
      return (
        <div
          data-testid={`book-page-${page.pageNumber}`}
          className={`br-paper ${gutterClass} relative flex h-full flex-col justify-between overflow-hidden px-6 py-7 sm:px-9 sm:py-8`}
        >
          <div className="br-muted-ink text-center font-ea-mono text-[9.5px] tracking-[0.26em] uppercase">
            {CERITAKU_BOOK_META.storyPeriod} · {bookMeta.edition}
          </div>

          <div className="my-auto text-center">
            <div className="mx-auto mb-5 h-px w-12 bg-[var(--accent)]" />
            <h2 className="font-ea-display text-[26px] leading-[1.08] font-black tracking-[-0.03em] sm:text-[31px]">
              {CERITAKU_BOOK_META.title}
            </h2>
            <p className="br-prose br-muted-ink mt-2 text-[14px] italic">
              {CERITAKU_BOOK_META.englishTitle}
            </p>
            <p className="br-prose br-muted-ink mx-auto mt-4 max-w-[28ch] text-[13px] leading-[1.6]">
              {bookMeta.subtitle}
            </p>
            <div className="br-subtle-rule mx-auto my-6 h-px w-14 border-t" />
            <p className="font-ea-display text-[13px] font-bold tracking-[0.06em] uppercase">
              {CERITAKU_BOOK_META.author}
            </p>
            <p className="br-muted-ink mt-1 font-ea-mono text-[9.5px] tracking-[0.16em] uppercase">
              {CERITAKU_BOOK_META.location} · {CERITAKU_BOOK_META.publicationYear}
            </p>
          </div>

          <div className="br-prose br-muted-ink text-center text-[11.5px] leading-[1.55] italic">
            “{bookMeta.featuredQuote}”
          </div>
        </div>
      );
    }

    const localizedChapter = getLocalizedChapterLabel(
      page.chapterSlug,
      language,
      page.chapterLabel,
      page.chapterTitle
    );
    const isBookmarked = bookmarkSlug === page.chapterSlug;

    return (
      <div
        data-testid={`book-page-${page.pageNumber}`}
        className={`br-paper ${gutterClass} relative flex h-full flex-col justify-between overflow-hidden px-5 py-5 sm:px-8 sm:py-6 lg:px-9 lg:py-6`}
      >
        {/* Crisp matte running header */}
        <div
          className={`br-muted-ink flex shrink-0 items-center justify-between gap-2 pb-2.5 font-ea-mono text-[9px] tracking-[0.16em] uppercase ${
            side === 'single' ? 'pr-7' : ''
          }`}
        >
          <span className="truncate">
            {side === 'left' || page.isChapterStart
              ? CERITAKU_BOOK_META.title
              : localizedChapter.label}
          </span>
          <span className="shrink-0 truncate">
            {side === 'left' && !page.isChapterStart
              ? localizedChapter.label
              : isBookmarked
                ? `★ ${bookStrings.saved}`
                : ''}
          </span>
        </div>

        {/* Fixed no-scroll literary page body */}
        <div
          data-testid={`book-page-body-${page.pageNumber}`}
          className="min-h-0 flex-1 overflow-hidden"
        >
          {page.isChapterStart && (
            <header className="br-subtle-rule mb-3.5 border-b pb-2.5">
              <p className="font-ea-mono text-[9.5px] font-semibold tracking-[0.18em] text-[var(--accent-text)] uppercase">
                {localizedChapter.label}
              </p>
              <h2 className="font-ea-display mt-1 text-[18.5px] leading-[1.18] font-black tracking-[-0.02em] sm:text-[20.5px]">
                {page.chapterTitle}
              </h2>
              {page.chapterSubtitle && (
                <p className="br-prose br-muted-ink mt-1 text-[12px] italic">
                  {page.chapterSubtitle}
                </p>
              )}
            </header>
          )}

          <div className="br-prose space-y-2.5 text-[13.5px] leading-[1.64] lg:text-[14.2px] lg:leading-[1.68]">
            {page.blocks.map((block, idx) => {
              if (block.kind === 'question') {
                return (
                  <p
                    key={`${page.chapterSlug}-q-${idx}`}
                    className="py-1 text-center font-medium italic"
                  >
                    {block.text}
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
                    statusNote={bookStrings.signatureStatusNote}
                    altPrefix={bookStrings.signatureAltPrefix}
                    compact
                  />
                );
              }

              return (
                <p
                  key={`${page.chapterSlug}-p-${idx}`}
                  className={`${block.italic ? 'italic' : ''} ${
                    block.bold ? 'font-semibold' : ''
                  }`}
                >
                  {block.text}
                </p>
              );
            })}

            {page.reflectionQuote && (
              <blockquote
                data-testid={`chapter-quote-${page.chapterSlug}`}
                className="br-subtle-rule mt-4 border-t border-b py-3 text-center text-[13px] leading-[1.58] italic"
              >
                “{page.reflectionQuote}”
              </blockquote>
            )}
          </div>
        </div>

        {/* Centered literary serif folio number */}
        <div className="br-prose br-muted-ink shrink-0 pt-2.5 text-center text-[11px] tabular-nums">
          — {page.pageNumber} —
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

  const renderScrollChapter = (chapter: BookChapter) => {
    const isBookmarked = bookmarkSlug === chapter.slug;
    const isCopied = copiedChapterSlug === chapter.slug;
    const localized = getLocalizedChapterLabel(chapter.slug, language, chapter.label, chapter.title);

    return (
      <article
        key={chapter.slug}
        id={`chapter-${chapter.slug}`}
        data-testid={`book-chapter-${chapter.slug}`}
        className="scroll-mt-24 border-b border-[var(--border-line)] pb-14 last:border-b-0"
      >
        <header className="mb-8 border-b border-[var(--border-line)] pb-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-ea-mono text-[11px] font-semibold tracking-[0.2em] text-[var(--accent-text)] uppercase">
              {localized.label}
            </p>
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

          <h2 className="font-ea-display mt-3 text-[28px] leading-[1.12] font-black tracking-[-0.025em] text-balance text-[var(--text-ink)] sm:text-[34px]">
            {chapter.title}
          </h2>
          {chapter.subtitle && (
            <p className="br-prose mt-2 text-[15px] italic text-[var(--text-muted)] sm:text-[16px]">
              {chapter.subtitle}
            </p>
          )}
        </header>

        <div className="br-prose space-y-5 text-[16.5px] leading-[1.86] text-[var(--text-ink)]">
          {chapter.paragraphs.map((block, idx) => {
            if (block.kind === 'question') {
              return (
                <p
                  key={`${chapter.slug}-q-${idx}`}
                  className="py-1.5 text-center text-[1.12em] italic tracking-[-0.01em]"
                >
                  {block.text}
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
                  statusNote={bookStrings.signatureStatusNote}
                  altPrefix={bookStrings.signatureAltPrefix}
                />
              );
            }

            return (
              <p
                key={`${chapter.slug}-p-${idx}`}
                className={`${block.italic ? 'italic' : ''} ${
                  block.bold ? 'font-semibold' : ''
                }`}
              >
                {block.text}
              </p>
            );
          })}
        </div>

        {chapter.reflectionQuote && (
          <blockquote
            data-testid={`chapter-quote-${chapter.slug}`}
            className="br-prose mt-10 border-t border-b border-[var(--border-line)] py-6 text-center text-[17.5px] leading-[1.65] font-medium italic text-[var(--text-ink)] sm:px-6 sm:text-[19px]"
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
          const localized = getLocalizedChapterLabel(ch.slug, language, ch.label, ch.title);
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
                <span className="font-ea-mono block text-[9px] tracking-[0.12em] uppercase opacity-75">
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
              {activeChapterIndex + 1} / {CERITAKU_CHAPTERS.length} · {bookStrings.pageShort}{' '}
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
            {bookStrings.tocOfParts(CERITAKU_CHAPTERS.length)}
          </p>

          {isShortViewport ? (
            renderPaginatedTocPanel(true)
          ) : (
            <div className="grid grid-cols-2 gap-1.5 overflow-hidden">
              {CERITAKU_CHAPTERS.map((ch) => {
                const active = ch.slug === activeSlug;
                const localized = getLocalizedChapterLabel(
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
                      <span className="font-ea-mono block truncate text-[8.5px] tracking-[0.1em] uppercase opacity-80">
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
      </div>
    </aside>
  );

  return (
    <div
      data-testid="book-reader-page"
      className="min-h-[100dvh] bg-[var(--bg-page)] text-[var(--text-ink)]"
    >
      <style>{BOOK_READER_CSS}</style>

      {/* Sleek iOS frosted top chrome (outer chrome only — paper itself stays 100% solid matte) */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-line)] bg-[var(--bg-page)]/92 backdrop-blur-md">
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
                aria-label={bookStrings.languageLabel}
                className="liquid-glass-pill-btn inline-flex h-9 items-center gap-1 rounded-full px-2.5 text-[10px] font-semibold tracking-[0.06em] text-[var(--text-ink)] uppercase transition-colors hover:text-[var(--accent-text)]"
              >
                <Globe className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                <span>{activeLangOption.short}</span>
              </button>

              {langMenuOpen && (
                <div
                  data-testid="book-lang-menu"
                  className="liquid-glass-modal absolute right-0 mt-2 w-44 overflow-hidden rounded-[16px] p-1.5 shadow-xl"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      data-testid={`book-lang-option-${opt.code}`}
                      onClick={() => {
                        setLanguage(opt.code);
                        setLangMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-[10px] px-3 py-2 text-left text-[12px] transition-colors ${
                        language === opt.code
                          ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent-text)]'
                          : 'text-[var(--text-ink)] hover:bg-[var(--bg-muted)]'
                      }`}
                    >
                      <span>{opt.nativeName}</span>
                      <span className="font-ea-mono text-[9.5px] opacity-65">{opt.short}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {!showIntro && (
              <>
                <button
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
                </button>

                <button
                  type="button"
                  data-testid="book-mode-toggle"
                  onClick={() => setReadMode((m) => (m === 'book' ? 'scroll' : 'book'))}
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
                </button>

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
              {bookStrings.tocOfParts(CERITAKU_CHAPTERS.length)}
            </span>
            <button
              type="button"
              onClick={() => {
                setReadMode((m) => (m === 'book' ? 'scroll' : 'book'));
                setTocOpenMobile(false);
              }}
              className="liquid-glass-pill-btn rounded-full px-3 py-1 text-[10px] font-semibold uppercase text-[var(--text-ink)]"
            >
              {readMode === 'book' ? bookStrings.scrollShort : bookStrings.bookMode}
            </button>
          </div>
          <nav aria-label={bookStrings.toc}>{renderPaginatedTocPanel(false)}</nav>
        </div>
      )}

      {/* Main Views */}
      {showIntro ? (
        <main
          data-testid="book-intro-view"
          className="mx-auto max-w-[1060px] px-4 py-10 sm:px-6 sm:py-14 lg:py-16"
        >
          <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-12 lg:gap-14">
            {/* Hardcover 3D Book Cover */}
            <div className="mx-auto w-full max-w-[280px] md:col-span-5 md:max-w-[320px]">
              <button
                type="button"
                onClick={() => selectChapter(CERITAKU_CHAPTERS[0].slug, { switchToBook: true })}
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
                <div className="relative overflow-hidden rounded-[5px_12px_12px_5px] shadow-[0_32px_62px_-20px_rgba(0,0,0,0.48),0_2px_6px_rgba(0,0,0,0.18)] dark:shadow-[0_38px_72px_-18px_rgba(0,0,0,0.78)]">
                  <CeritakuBookCover />
                </div>
              </button>
              <p className="font-ea-mono mt-5 text-center text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                {bookMeta.edition} · {totalPages} {bookStrings.pagesWord} ·{' '}
                {CERITAKU_BOOK_META.storyPeriod}
              </p>
            </div>

            {/* Book Introduction Details */}
            <div className="md:col-span-7">
              <p className="font-ea-mono text-[10.5px] font-semibold tracking-[0.2em] text-[var(--accent-text)] uppercase">
                {bookStrings.bookDetailsBadge} · {CERITAKU_BOOK_META.englishTitle}
              </p>
              <h1 className="font-ea-display mt-3 text-4xl leading-[1.03] font-black tracking-[-0.03em] text-[var(--text-ink)] sm:text-5xl">
                {CERITAKU_BOOK_META.title}
              </h1>
              <p className="br-prose mt-3 text-[18px] leading-[1.5] italic text-[var(--text-muted)]">
                {bookMeta.subtitle}
              </p>

              <p className="mt-4 text-[14.5px] font-semibold text-[var(--text-ink)]">
                {CERITAKU_BOOK_META.author}
              </p>

              <blockquote className="br-prose my-6 border-y border-[var(--border-line)] py-5 text-[16.5px] leading-[1.68] italic text-[var(--text-ink)]">
                “{bookMeta.featuredQuote}”
              </blockquote>

              <p className="text-[15px] leading-[1.78] text-[var(--text-ink)]/88">
                {bookMeta.description}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  data-testid="book-start-reading-btn"
                  onClick={() => selectChapter(CERITAKU_CHAPTERS[0].slug, { switchToBook: true })}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[var(--accent-btn)] px-6 text-[12px] font-semibold tracking-[0.1em] text-white uppercase shadow-[0_14px_28px_-12px_rgba(255,72,41,0.68)] transition-opacity hover:opacity-92"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>{bookStrings.openBook}</span>
                </button>

                {bookmarkedChapter && (
                  <button
                    type="button"
                    data-testid="book-continue-reading-btn"
                    onClick={() => selectChapter(bookmarkedChapter.slug, { switchToBook: true })}
                    className="liquid-glass-pill-btn inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 text-[12px] font-semibold tracking-[0.06em] text-[var(--text-ink)] transition-colors hover:text-[var(--accent-text)]"
                  >
                    <Bookmark
                      className="h-3.5 w-3.5 fill-current text-[var(--accent-text)]"
                      aria-hidden="true"
                    />
                    <span>
                      {bookStrings.continueLabel}:{' '}
                      {
                        getLocalizedChapterLabel(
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
                  data-testid="book-open-full-mode-btn"
                  onClick={() => {
                    setReadMode('scroll');
                    setShowIntro(false);
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }}
                  className="liquid-glass-pill-btn inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 text-[12px] font-semibold tracking-[0.06em] text-[var(--text-muted)] transition-colors hover:text-[var(--text-ink)]"
                >
                  <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{bookStrings.scrollMode}</span>
                </button>
              </div>

              {/* Publication Metadata */}
              <dl className="liquid-glass-subcard mt-8 grid grid-cols-2 gap-x-5 gap-y-4 rounded-[20px] p-5 sm:grid-cols-3">
                <div>
                  <dt className="font-ea-mono text-[9.5px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                    {bookStrings.pubYear}
                  </dt>
                  <dd className="mt-0.5 text-[13.5px] font-semibold">
                    {CERITAKU_BOOK_META.publicationYear}
                  </dd>
                </div>
                <div>
                  <dt className="font-ea-mono text-[9.5px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                    {bookStrings.languageLabel}
                  </dt>
                  <dd className="mt-0.5 text-[13.5px] font-semibold">{bookMeta.languageName}</dd>
                </div>
                <div>
                  <dt className="font-ea-mono text-[9.5px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                    {bookStrings.readingTime}
                  </dt>
                  <dd className="mt-0.5 text-[13.5px] font-semibold tabular-nums">
                    ± {estimatedMinutes} {bookStrings.minReadWord} ({totalWords.toLocaleString()}{' '}
                    {bookStrings.wordsWord})
                  </dd>
                </div>
                <div>
                  <dt className="font-ea-mono text-[9.5px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                    {bookStrings.publisher}
                  </dt>
                  <dd className="mt-0.5 text-[13px] font-medium">{bookMeta.publisher}</dd>
                </div>
                <div>
                  <dt className="font-ea-mono text-[9.5px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                    {bookStrings.location}
                  </dt>
                  <dd className="mt-0.5 text-[13px] font-medium">{CERITAKU_BOOK_META.location}</dd>
                </div>
                <div>
                  <dt className="font-ea-mono text-[9.5px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                    {bookStrings.plannedSigning}
                  </dt>
                  <dd className="mt-0.5 text-[13px] font-medium">{bookMeta.plannedSigningDate}</dd>
                </div>
              </dl>

              <p className="mt-4 text-[12px] text-[var(--text-muted)]">{bookMeta.genre}</p>

              {/* Jump to any chapter (2-column compact grid on tablet/desktop) */}
              <div className="mt-9 border-t border-[var(--border-line)] pt-6">
                <p className="font-ea-mono mb-4 text-[10.5px] font-semibold tracking-[0.18em] text-[var(--text-muted)] uppercase">
                  {bookStrings.tocOfParts(CERITAKU_CHAPTERS.length)}
                </p>
                <ol className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
                  {CERITAKU_CHAPTERS.map((ch) => {
                    const localized = getLocalizedChapterLabel(
                      ch.slug,
                      language,
                      ch.label,
                      ch.title
                    );
                    return (
                      <li key={ch.slug} className="border-b border-[var(--border-line)]/60">
                        <button
                          type="button"
                          onClick={() => selectChapter(ch.slug, { switchToBook: true })}
                          className="group flex w-full items-baseline justify-between gap-2 py-2.5 text-left transition-colors hover:text-[var(--accent-text)]"
                        >
                          <span className="min-w-0 truncate">
                            <span className="font-ea-mono mr-2 text-[9.5px] font-semibold tracking-[0.1em] text-[var(--accent-text)] uppercase">
                              {localized.label}
                            </span>
                            <span className="text-[13.5px] font-semibold text-[var(--text-ink)] group-hover:text-[var(--accent-text)]">
                              {localized.title}
                            </span>
                          </span>
                          <ChevronDown
                            className="h-3.5 w-3.5 shrink-0 -rotate-90 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-text)]"
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>
        </main>
      ) : readMode === 'book' ? (
        /* Full-Screen Physical 3D Open-Book Reading Stage */
        <div className="mx-auto grid min-h-[calc(100dvh-3.75rem)] max-w-[1400px] grid-cols-1 items-center gap-4 px-3 py-4 sm:px-6 sm:py-5 lg:grid-cols-12 lg:gap-7 lg:py-6">
          {renderDesktopTocSidebar()}

          <main className="flex w-full flex-col items-center lg:col-span-9">
            <div
              data-testid="book-spread-stage"
              onTouchStart={(e) => {
                const t = e.touches[0];
                if (!t) return;
                touchStartRef.current = { x: t.clientX, y: t.clientY };
              }}
              onTouchEnd={(e) => {
                const start = touchStartRef.current;
                touchStartRef.current = null;
                if (!start || !e.changedTouches[0]) return;
                const dx = e.changedTouches[0].clientX - start.x;
                const dy = e.changedTouches[0].clientY - start.y;
                if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                  if (dx < 0) turnPage('next');
                  else turnPage('prev');
                }
              }}
              className="br-perspective relative w-full max-w-[980px]"
            >
              {/* Soft desk shadow under hardcover binding */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-2 -bottom-4 h-12 rounded-full bg-black/22 blur-2xl dark:bg-black/65"
              />

              {/* Outer Hardcover Board */}
              <div className="relative rounded-[10px] bg-[#2c251f] p-[6px] shadow-[0_28px_60px_-20px_rgba(0,0,0,0.46),0_2px_0_rgba(255,255,255,0.08)_inset] sm:rounded-[12px] sm:p-[8px] dark:bg-[#110f0d] dark:shadow-[0_34px_70px_-18px_rgba(0,0,0,0.82),0_1px_0_rgba(255,255,255,0.06)_inset]">
                {/* Stacked page edges left & right */}
                {isDesktopSpread && leftStackLayers > 0 && (
                  <div
                    aria-hidden="true"
                    style={{
                      width: `${leftStackLayers * 2 + 2}px`,
                      left: `-${leftStackLayers * 1.5}px`,
                    }}
                    className="pointer-events-none absolute inset-y-[12px] rounded-l-[3px] border-y border-l border-black/15 bg-[repeating-linear-gradient(to_right,#e6dfd1_0px,#e6dfd1_1px,#c8beaa_1px,#c8beaa_2px)] dark:border-white/10 dark:bg-[repeating-linear-gradient(to_right,#2a2621_0px,#2a2621_1px,#1a1714_1px,#1a1714_2px)]"
                  />
                )}
                {isDesktopSpread && rightStackLayers > 0 && (
                  <div
                    aria-hidden="true"
                    style={{
                      width: `${rightStackLayers * 2 + 2}px`,
                      right: `-${rightStackLayers * 1.5}px`,
                    }}
                    className="pointer-events-none absolute inset-y-[12px] rounded-r-[3px] border-y border-r border-black/15 bg-[repeating-linear-gradient(to_left,#e6dfd1_0px,#e6dfd1_1px,#c8beaa_1px,#c8beaa_2px)] dark:border-white/10 dark:bg-[repeating-linear-gradient(to_left,#2a2621_0px,#2a2621_1px,#1a1714_1px,#1a1714_2px)]"
                  />
                )}

                {/* Silk bookmark ribbon */}
                <button
                  type="button"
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
                      ? 'bg-[var(--accent)] shadow-[0_6px_12px_-3px_rgba(255,72,41,0.55)]'
                      : 'bg-[#a39482] hover:bg-[var(--accent)]'
                  }`}
                />

                {/* DESKTOP TWO-PAGE OPEN SPREAD */}
                {isDesktopSpread ? (
                  <div className="br-book-shell relative grid h-[clamp(560px,calc(100dvh-165px),635px)] grid-cols-2 overflow-hidden rounded-[6px]">
                    {/* Static Left Base Page */}
                    <div className="relative h-full overflow-hidden border-r border-black/12 dark:border-black/55">
                      {renderPageContent(pages[displayLeftIndex], 'left')}
                      {canTurnPrev && (
                        <button
                          type="button"
                          onClick={() => turnPage('prev')}
                          aria-label={bookStrings.prevPageAria}
                          className="group absolute inset-y-0 left-0 z-20 w-[14%] cursor-pointer bg-transparent"
                        >
                          <span className="pointer-events-none absolute bottom-5 left-4 grid h-8 w-8 place-items-center rounded-full bg-black/8 text-current opacity-0 transition-opacity group-hover:opacity-80 dark:bg-white/12">
                            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Static Right Base Page */}
                    <div className="relative h-full overflow-hidden">
                      {renderPageContent(pages[displayRightIndex], 'right')}
                      {canTurnNext && (
                        <button
                          type="button"
                          onClick={() => turnPage('next')}
                          aria-label={bookStrings.nextPageAria}
                          className="group absolute inset-y-0 right-0 z-20 w-[14%] cursor-pointer bg-transparent"
                        >
                          <span className="br-corner-peel pointer-events-none absolute right-0 bottom-0 h-5 w-5 opacity-60 group-hover:h-11 group-hover:w-11 group-hover:opacity-100" />
                          <span className="pointer-events-none absolute right-4 bottom-5 grid h-8 w-8 place-items-center rounded-full bg-black/8 text-current opacity-0 transition-opacity group-hover:opacity-80 dark:bg-white/12">
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Center spine crease */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-[2px] -translate-x-1/2 bg-black/25 dark:bg-black/75"
                    />

                    {/* Turning Folio Sheet — NEXT */}
                    {flipState && flipState.direction === 'next' && (
                      <>
                        <div
                          aria-hidden="true"
                          className="br-shadow-receive pointer-events-none absolute inset-y-0 right-0 z-20 w-1/2 bg-gradient-to-r from-black/55 to-transparent"
                        />
                        <div
                          key={`next-${flipState.seq}`}
                          data-testid="book-flip-sheet-next"
                          className="br-leaf br-anim-next pointer-events-none absolute inset-y-0 right-0 z-30 w-1/2"
                        >
                          {/* Front face: old right page */}
                          <div className="br-leaf-face br-leaf-front shadow-[-8px_0_22px_rgba(0,0,0,0.22)]">
                            {renderPageContent(pages[flipState.fromCursor + 1], 'right')}
                            <div
                              aria-hidden="true"
                              className="br-fold-shade pointer-events-none absolute inset-0 bg-gradient-to-r from-black/45 via-transparent to-black/15"
                            />
                          </div>
                          {/* Back face: new left page */}
                          <div className="br-leaf-face br-leaf-back shadow-[8px_0_22px_rgba(0,0,0,0.22)]">
                            {renderPageContent(pages[flipState.toCursor], 'left')}
                            <div
                              aria-hidden="true"
                              className="br-fold-shade pointer-events-none absolute inset-0 bg-gradient-to-l from-black/45 via-transparent to-black/15"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {/* Turning Folio Sheet — PREV */}
                    {flipState && flipState.direction === 'prev' && (
                      <>
                        <div
                          aria-hidden="true"
                          className="br-shadow-receive pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 bg-gradient-to-l from-black/55 to-transparent"
                        />
                        <div
                          key={`prev-${flipState.seq}`}
                          data-testid="book-flip-sheet-prev"
                          className="br-leaf br-anim-prev pointer-events-none absolute inset-y-0 left-0 z-30 w-1/2"
                        >
                          {/* Front face: old left page */}
                          <div className="br-leaf-face br-leaf-front shadow-[8px_0_22px_rgba(0,0,0,0.22)]">
                            {renderPageContent(pages[flipState.fromCursor], 'left')}
                            <div
                              aria-hidden="true"
                              className="br-fold-shade pointer-events-none absolute inset-0 bg-gradient-to-l from-black/45 via-transparent to-black/15"
                            />
                          </div>
                          {/* Back face: new right page */}
                          <div className="br-leaf-face br-leaf-back shadow-[-8px_0_22px_rgba(0,0,0,0.22)]">
                            {renderPageContent(pages[flipState.toCursor + 1], 'right')}
                            <div
                              aria-hidden="true"
                              className="br-fold-shade pointer-events-none absolute inset-0 bg-gradient-to-r from-black/45 via-transparent to-black/15"
                            />
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  /* MOBILE SINGLE FOLIO — physically hinged solid opaque double-sided sheet */
                  <div className="br-book-shell relative h-[clamp(540px,calc(100dvh-165px),640px)] overflow-hidden rounded-[6px]">
                    {/* Base stationary page */}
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

                    {/* Solid hinged turning sheet — NEXT (lifts right→left revealing new page underneath) */}
                    {flipState && flipState.direction === 'next' && (
                      <div
                        key={`m-next-${flipState.seq}`}
                        data-testid="book-flip-sheet-next"
                        className="br-leaf br-anim-mobile-next pointer-events-none absolute inset-0 z-30"
                      >
                        <div className="br-leaf-face br-leaf-front shadow-[-8px_0_24px_rgba(0,0,0,0.26)]">
                          {renderPageContent(pages[flipState.fromCursor], 'single')}
                        </div>
                        <div className="br-leaf-face br-leaf-back br-leaf-back-blank">
                          <div className="br-gutter-right h-full w-full opacity-45" />
                        </div>
                      </div>
                    )}

                    {/* Solid hinged turning sheet — PREV (swings left→right landing cleanly on top) */}
                    {flipState && flipState.direction === 'prev' && (
                      <div
                        key={`m-prev-${flipState.seq}`}
                        data-testid="book-flip-sheet-prev"
                        className="br-leaf br-anim-mobile-prev pointer-events-none absolute inset-0 z-30"
                      >
                        <div className="br-leaf-face br-leaf-front shadow-[8px_0_24px_rgba(0,0,0,0.26)]">
                          {renderPageContent(pages[flipState.toCursor], 'single')}
                        </div>
                        <div className="br-leaf-face br-leaf-back br-leaf-back-blank">
                          <div className="br-gutter-left h-full w-full opacity-45" />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Clean iOS Navigation Controls Below Book */}
            <div className="br-no-print mt-5 flex w-full max-w-[980px] items-center justify-between gap-2 sm:mt-6">
              <button
                type="button"
                data-testid="book-prev-chapter"
                disabled={!canTurnPrev}
                onClick={() => turnPage('prev')}
                className="liquid-glass-pill-btn inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 text-[12px] font-semibold text-[var(--text-ink)] transition-colors hover:text-[var(--accent-text)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{bookStrings.previous}</span>
              </button>

              <div className="flex items-center gap-2.5">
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
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[var(--accent-btn)] px-5 text-[12px] font-semibold text-white shadow-[0_10px_22px_-12px_rgba(255,72,41,0.65)] transition-opacity hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <span>{bookStrings.next}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </main>
        </div>
      ) : (
        /* Continuous Scroll Mode (for uninterrupted vertical reading & print) */
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12">
          {renderDesktopTocSidebar()}

          <main className="br-print-full mx-auto w-full max-w-[68ch] lg:col-span-9">
            <div className="space-y-16" data-testid="book-full-sequential-view">
              {CERITAKU_CHAPTERS.map((ch) => renderScrollChapter(ch))}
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
