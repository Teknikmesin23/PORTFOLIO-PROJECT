import './book-audio-player.js';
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
  Maximize2,
  Minimize2,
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
import { usePortfolioManagement } from '@/src/context/PortfolioManagementContext';
import { getManagedBookChapters, type BookLanguage } from '@/src/data/ceritakuLanguages';
import { CERITAKU_SUPPLEMENT_KEY_PASSAGES } from '@/src/data/ceritakuSupplement';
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

const DESKTOP_SETTLE_MAX_MS = 600;
const MOBILE_SETTLE_MAX_MS = 510;
const DRAG_COMPLETE_THRESHOLD = 0.22;
const FLICK_VELOCITY_THRESHOLD = 0.45;
const TOC_PAGE_SIZE = 6;

// Cylindrical fold from the free corner, adapted from the paper-curl
// reference. Clip actual React artwork to each tangent instead of uploading
// rasterised text to WebGL, so a font or image cannot leave a black texture.
type CurlPoint = { x: number; y: number };
type CurlBand = { polygon: string; matrix: string; theta: number; curved: boolean; shade: number; highlight: number };

export function paperCurlBands(progress: number, width: number, height: number, fromLeft: boolean, count = 10): { bands: CurlBand[]; shadow: string } {
  const p = Math.max(0, Math.min(1, progress));
  const w = Math.max(1, width), h = Math.max(1, height);
  const tilt = 0.23 * Math.sin(Math.PI * p);
  const norm = Math.hypot(1, tilt);
  const nx = (fromLeft ? 1 : -1) / norm, ny = tilt / norm;
  const tx = -ny, ty = nx;
  const corners: CurlPoint[] = [{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }];
  const projected = (v: CurlPoint) => nx * v.x + ny * v.y;
  const ds = corners.map(projected);
  const lo = Math.min(...ds), hi = Math.max(...ds);
  const fold = hi + (lo - hi) * p;
  // Reference radius 0.09 stage heights, tapering to a flat landing.
  const radius = Math.min(w * .20, h * .09) * Math.max(.002, Math.sin(Math.PI * p) ** .62);
  const tail = fold + Math.PI * radius;
  const clipping = (vertices: CurlPoint[], threshold: number, keepAbove: boolean) => {
    const clipped: CurlPoint[] = [];
    for (let i = 0; i < vertices.length; i++) {
      const a = vertices[i], b = vertices[(i + 1) % vertices.length];
      const da = projected(a) - threshold, db = projected(b) - threshold;
      const aIn = keepAbove ? da >= -1e-7 : da <= 1e-7;
      const bIn = keepAbove ? db >= -1e-7 : db <= 1e-7;
      if (aIn) clipped.push(a);
      if (aIn !== bIn) {
        const t = da / (da - db);
        clipped.push({ x: a.x + (b.x-a.x)*t, y: a.y + (b.y-a.y)*t });
      }
    }
    return clipped;
  };
  const bands: CurlBand[] = [];
  const addBand = (min: number, max: number, kind: 'front' | 'roll' | 'back') => {
    if (max <= min) return;
    const d = (min + max) / 2;
    // Subpixel overlap avoids hairline cracks between tangent faces.
    const overlap = kind === 'roll' ? 0.36 : 0.16;
    const poly = clipping(clipping(corners, min-overlap, true), max+overlap, false);
    if (poly.length < 3) return;
    const polygon = 'polygon(' + poly.map(v => (v.x/w*100).toFixed(4)+'% '+(v.y/h*100).toFixed(4)+'%').join(',') + ')';
    const theta = kind === 'front' ? 0 : kind === 'back' ? Math.PI : Math.max(0, Math.min(Math.PI, (d-fold)/radius));
    const cosine = Math.cos(theta), sine = Math.sin(theta);
    const mapped = kind === 'front' ? d : kind === 'back' ? 2*fold + Math.PI*radius-d : fold+radius*sine;
    const z = kind === 'front' ? 0 : kind === 'back' ? 2*radius : radius*(1-cosine);
    const shift = mapped - cosine*d;
    const xx = tx*tx+cosine*nx*nx, xy = tx*ty+cosine*nx*ny, yy = ty*ty+cosine*ny*ny;
    const matrix = 'matrix3d(' + [
      xx,xy,sine*nx,0,xy,yy,sine*ny,0,-sine*nx,-sine*ny,cosine,0,
      shift*nx,shift*ny,z-sine*d,1,
    ].map(v=>Math.abs(v)<1e-8?'0':v.toFixed(6)).join(',') + ')';
    // Reference-inspired directional highlight on the lifted roll.
    const light = Math.max(0, .33*sine + .944*Math.abs(cosine));
    const curved = kind === 'roll';
    const shade = curved ? Math.max(.01, .31*(1-light)) : kind === 'back' ? .035 : 0;
    const highlight = curved ? Math.max(0, .14*Math.max(0, 1-Math.abs(theta-1.22)/.65)) : 0;
    bands.push({ polygon,matrix,theta,curved,shade,highlight });
  };
  addBand(lo,Math.min(fold,hi),'front');
  for (let i=0;i<count;i++) {
    const a = Math.max(lo,fold+Math.PI*radius*i/count);
    const b = Math.min(hi,fold+Math.PI*radius*(i+1)/count);
    addBand(a,b,'roll');
  }
  addBand(Math.max(lo,tail),hi,'back');
  const angle = Math.atan2(nx,-ny)*180/Math.PI;
  const start = Math.max(0,fold-lo);
  const strength = Math.min(.36,Math.sin(Math.PI*p)*.42);
  const shadow = 'linear-gradient('+angle+'deg,transparent '+Math.max(0,start-radius*.14).toFixed(2)+'px,rgba(28,20,13,'+strength.toFixed(3)+') '+(start+radius*.17).toFixed(2)+'px,rgba(28,20,13,'+(strength*.40).toFixed(3)+') '+(start+radius*.9).toFixed(2)+'px,transparent '+(start+radius*2.2).toFixed(2)+'px)';
  return { bands,shadow };
}

function CurlingPaper({ direction, progress, width, height, front, back, mobile = false }: {
  direction: 'next' | 'prev'; progress: number; width: number; height: number;
  front: ReactNode; back?: ReactNode; mobile?: boolean;
}) {
  const frontArtwork = useRef(front).current;
  const backArtwork = useRef(back).current;
  const startsAtLeft = mobile || direction === 'next';
  const phase = mobile && direction === 'prev' ? 1 - progress : progress;
  const isLanding = phase >= .998;
  const isRest = phase <= .002;
  const count = 8;
  const sheetSide = mobile ? 'inset-x-0' : (startsAtLeft ? 'right-0 w-1/2' : 'left-0 w-1/2');
  // Endpoints use the original flat DOM, not a near-singular transform.
  if (isLanding || isRest) {
    if (mobile && isLanding) return null;
    const onLeft = direction === 'next' ? isLanding : !isLanding;
    return <div aria-hidden="true" data-testid={`book-flip-sheet-${direction}`} data-flip-progress={progress.toFixed(3)} className={`br-flip-flat pointer-events-none absolute inset-y-0 z-30 overflow-hidden ${mobile?'inset-x-0':(onLeft?'left-0 w-1/2':'right-0 w-1/2')}`}>{isLanding ? backArtwork : frontArtwork}</div>;
  }
  const {bands, shadow} = paperCurlBands(phase,width,height,startsAtLeft,count);
  return (
    <>
      <div aria-hidden="true" className={`pointer-events-none absolute inset-y-0 z-[18] ${sheetSide}`} style={{ backgroundImage: shadow }} />
      <div aria-hidden="true" data-testid={`book-flip-sheet-${direction}`} data-flip-progress={progress.toFixed(3)}
        className={`br-leaf pointer-events-none absolute inset-y-0 z-30 ${sheetSide}`}>
        {bands.map(({polygon,matrix,theta,curved,shade,highlight}, index)=>{
          const reverse = theta > Math.PI*.5;
          return <div key={index} data-paper-rib={index} className={`br-cylinder-band absolute inset-0 ${reverse&&mobile?'br-leaf-back-blank':''}`} style={{ clipPath:polygon,transformOrigin:'0 0',transform:matrix }}>
            <div className="absolute inset-0" style={{transform:reverse?'scaleX(-1)':undefined}}>
              {reverse?backArtwork:frontArtwork}
            </div>
            {curved&&<span aria-hidden="true" className="br-curl-grain pointer-events-none absolute inset-0" />}
            <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{
              backgroundColor:`rgba(49,34,23,${shade})`,
              boxShadow:highlight>0?`inset 0 0 0 100vmax rgba(255,237,207,${highlight})`:undefined,
            }} />
          </div>;
        })}
      </div>
    </>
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
  measureHeader?: (chapter: BookChapter) => number;
}

const BOOK_BASELINE_PX = 24;
type LeafMetrics = { width: number; height: number; fontSize: number };

const SPREAD_PROFILE: PaginationProfile = {
  charsPerLine: 55,
  maxLines: 17.4,
  headerBaseLines: 3.35,
  signatureLines: 6.4,
  quoteOverheadLines: 1.9,
  paragraphGapLines: 0,
  questionGapLines: 0.5,
  titleLineThreshold: 28,
};

const MOBILE_PROFILE: PaginationProfile = {
  charsPerLine: 42,
  maxLines: 19.8,
  headerBaseLines: 3.35,
  signatureLines: 6.8,
  quoteOverheadLines: 1.8,
  paragraphGapLines: 0,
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
  headerGridLines?: number;
  blocks: (BookParagraphBlock & { continued?: boolean; continues?: boolean; audioBlockIndex?: number; audioOffset?: number })[];
  reflectionQuote?: string;
  sectionType?: BookChapter['sectionType'];
}

function pageContainsChapter(page: BookPageModel | undefined, slug: string, openingOnly = false): boolean {
  if (!page || page.kind !== 'chapter') return false;
  return page.chapterSlug === slug && (!openingOnly || page.isChapterStart);
}

export function buildTocChapterTargets(chapters: BookChapter[]): Map<string, string> {
  return new Map(chapters.map(chapter => [chapter.label === chapter.title ? chapter.title : chapter.label + ': ' + chapter.title, chapter.slug]));
}

export function buildTocPageNumbers(chapters: BookChapter[], pages: BookPageModel[]): Map<string, number> {
  const numbers = new Map<string, number>();
  for (const chapter of chapters) {
    const first = pages.find(page => pageContainsChapter(page, chapter.slug, true));
    if (first) numbers.set(chapter.label === chapter.title ? chapter.title : chapter.label + ': ' + chapter.title, first.pageNumber);
  }
  return numbers;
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

// The sacred text stays intact, centered, and right-to-left in both editions.
function isArabicVerse(text: string): boolean {
  return /^[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff\s]+$/u.test(text) && /[\u0621-\u064a]/u.test(text);
}
const ARABIC_VERSE_FONT = '"Noto Naskh Arabic", "Traditional Arabic", Arial, serif';

// Measure the actual reader font in CSS pixels. A small safety margin protects
// fallback fonts and the browser's line-balancing / hyphenation behavior.
function makeProseLineMeasure(proseWidth: number, fontSize: number, language: string, exactLineHeight = fontSize * 1.66): { measure?: ProseLineMeasure; canJustifyTail?: (text: string, indented: boolean, italic: boolean) => boolean; dispose: () => void } {
  if (typeof document === 'undefined' || !document.body) return { dispose: () => {} };
  const probe = document.createElement('div');
  const paragraph = document.createElement('p');
  const lineHeight = exactLineHeight;
  probe.style.cssText = 'position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none;contain:layout style paint;width:' + Math.max(120, proseWidth - 4) + 'px';
  probe.setAttribute('aria-hidden', 'true');
  probe.lang = language;
  paragraph.style.cssText = 'margin:0;padding:0;box-sizing:border-box;font-family:"EB Garamond",Georgia,"CV Serif",serif;font-size:' + fontSize + 'px;line-height:' + lineHeight + 'px;letter-spacing:0.004em;text-align:justify;text-align-last:start;word-spacing:normal;overflow-wrap:break-word;hyphens:auto;text-wrap:wrap;';
  paragraph.style.setProperty('hyphenate-limit-chars', '6 3 3');
  probe.append(paragraph);
  document.body.append(probe);
  const cache = new Map<string, number>();
  const prepare = (text: string, indented: boolean, italic: boolean, bold = false) => {
    const arabic = isArabicVerse(text);
    const transliteration = /^(Latin:|Transliteration:)/.test(text);
    const meaning = /^(Makna:|Meaning:)/.test(text);
    const sacred = arabic || transliteration || meaning;
    paragraph.style.padding = sacred ? '0 16px' : !indented && italic && bold ? '0 0 0 16px' : '0';
    paragraph.style.textIndent = indented && !sacred ? '1.25em' : '0';
    paragraph.style.fontFamily = arabic ? ARABIC_VERSE_FONT : '"EB Garamond", Georgia, "CV Serif", serif';
    paragraph.style.fontSize = (arabic ? fontSize * 1.14 : fontSize) + 'px';
    paragraph.style.direction = arabic ? 'rtl' : 'ltr';
    paragraph.lang = arabic ? 'ar' : language;
    paragraph.style.letterSpacing = arabic ? 'normal' : '0.004em';
    paragraph.style.textAlign = arabic || transliteration ? 'center' : 'justify';
    paragraph.style.textAlignLast = arabic || transliteration ? 'center' : 'start';
    paragraph.style.hyphens = arabic ? 'none' : 'auto';
    paragraph.style.fontStyle = italic ? 'italic' : 'normal';
    paragraph.style.fontWeight = bold ? '600' : '400';
    prepareEmphasisMeasure(paragraph, text, language);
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
  const isVerse = isArabicVerse(block.text);
  const sacred = isVerse || /^(Latin:|Transliteration:|Makna:|Meaning:)/.test(block.text);
  const textProfile = sacred && !profile.measureProse ? { ...profile, charsPerLine: Math.max(18,profile.charsPerLine-6) } : profile;
  const isYearHeading = !!block.bold && /^\d{4}$/.test(block.text);
  return estimateProseLines(block.text, textProfile, !block.continued && !isYearHeading && !sacred, !!block.italic, !!block.bold) + profile.paragraphGapLines;
}

function splitProseToFill(
  text: string,
  profile: PaginationProfile,
  remainingLines: number,
  _reserveTailLines = 0,
  minTailLines = 2,
  italic = false,
  indented = true,
  minHeadLines = 1,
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
    if (headLines < minHeadLines || tailLines < minTailLines) continue;
    chosen = index;
    break;
  }
  if (chosen === undefined) return null;
  const head = text.slice(0, chosen).trimEnd();
  return [head, text.slice(chosen).trimStart(), profile.canJustifyTail?.(head, indented, italic) ?? false];
}

function makeChapterHeaderMeasure(width: number, language: string) {
  if (typeof document === 'undefined' || !document.body) return { dispose: () => {} };
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none;width:' + Math.max(120, width) + 'px';
  probe.lang = language;
  probe.setAttribute('aria-hidden', 'true');
  document.body.append(probe);
  const cache = new Map<string, number>();
  const measureHeader = (chapter: BookChapter) => {
    const saved = cache.get(chapter.slug);
    if (saved !== undefined) return saved;
    const header = document.createElement('header');
    header.className = 'br-chapter-grid-opener text-center';
    header.style.justifyContent = 'flex-start';
    const kicker = document.createElement('p');
    kicker.className = 'br-chapter-kicker text-[9px]';
    kicker.textContent = chapter.slug === 'daftar-isi' ? '\u00a0' : sentenceHeading(chapter.label);
    header.append(kicker);
    const title = document.createElement('h2');
    title.className = 'br-chapter-title mx-auto max-w-[30ch] text-[24px]';
    title.textContent = sentenceHeading(chapter.title);
    header.append(title);
    if (chapter.subtitle) {
      const sub = document.createElement('p');
      sub.className = 'br-prose br-interior-prose br-muted-ink mt-1 text-[13.5px] italic';
      sub.textContent = chapter.subtitle;
      header.append(sub);
    }
    const ornament = document.createElement('div');
    ornament.className = 'mt-2';
    ornament.style.height = '9px';
    header.append(ornament);
    probe.replaceChildren(header);
    const lines = Math.max(3, Math.ceil((header.getBoundingClientRect().height + 3) / BOOK_BASELINE_PX));
    cache.set(chapter.slug, lines);
    return lines;
  };
  return { measureHeader, dispose: () => probe.remove() };
}

function makeTocRowMeasure(width: number, language: string) {
  if (typeof document === 'undefined' || !document.body) return { dispose: () => {} };
  const probe = document.createElement('div');
  probe.className = 'br-printed-contents br-reading-text';
  probe.style.cssText = 'position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none;width:' + Math.max(120,width) + 'px';
  probe.lang = language;
  document.body.append(probe);
  const calculate = (text: string) => {
    const row = document.createElement('span');
    row.className = 'br-toc-entry';
    const separator = text.indexOf(': ');
    const label = document.createElement('span');
    const title = document.createElement('span');
    const number = document.createElement('span');
    number.className = 'br-toc-page';
    number.textContent = '999';
    title.className = separator < 0 ? 'br-toc-title br-toc-full' : 'br-toc-title';
    title.textContent = sentenceHeading(separator < 0 ? text : text.slice(separator + 2));
    if (separator >= 0) {
      label.className = 'br-toc-label';
      label.textContent = sentenceHeading(text.slice(0, separator));
      row.append(label);
    }
    row.append(title, number);
    probe.replaceChildren(row);
    return (row.getBoundingClientRect().height + 4) / BOOK_BASELINE_PX;
  };
  return { calculate, dispose: () => probe.remove() };
}

function estimateChapterHeaderLines(ch: BookChapter, profile: PaginationProfile): number {
  if (profile.measureHeader) return profile.measureHeader(ch);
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
// Use the same adjacency rules as the rendered paragraph margins.
function specialBlockGap(prior: BookParagraphBlock | undefined, block: BookParagraphBlock | undefined): number {
  if (!prior || !block || prior.kind === 'signature-space' || block.kind === 'signature-space') return 0;
  const priorInner = /^(Latin:|Transliteration:|Makna:|Meaning:)/.test(prior.text);
  const nextInner = /^(Latin:|Transliteration:|Makna:|Meaning:)/.test(block.text);
  const priorArabic = isArabicVerse(prior.text);
  const nextArabic = isArabicVerse(block.text);
  return prior.kind === 'question' || block.kind === 'question' ||
    (nextArabic && !priorInner && !priorArabic) ||
    (priorInner && !nextInner) ? 20 / BOOK_BASELINE_PX : 0;
}

export function paginateBook(chapters: BookChapter[], isDesktopSpread: boolean, roomyFront = false, narrowMobile = false, viewportHeight = 800, viewportWidth = 1440, language = 'en', leafMetrics?: LeafMetrics): BookPageModel[] {
  // The enlarged reader's spread follows its nine-column desktop grid.
  // Reserve the printed margins, hardcover, running header and folio number.
  const gridWidth = Math.min(1500, viewportWidth) - 48;
  // Preserve the original reference spread proportion (917 × 636) on wide or short displays.
  const balancedSpreadLimit = (Math.max(320, Math.min(700, viewportHeight - 100)) + 16) * 1.445;
  const spreadWidth = Math.min(1100, balancedSpreadLimit, (gridWidth - 11 * 28) * 9 / 12 + 8 * 28);
  const proseWidth = (spreadWidth - 16) / 2 - 80;
  const shellHeight = Math.max(320, Math.min(700, viewportHeight - 100));
  // Use the additional safe line on roomy spreads, reserving extra margin on short screens.
  const availableTextHeight = Math.max(180, shellHeight - (shellHeight >= 540 ? 115 : 125));
  const singleShellHeight = Math.max(540, Math.min(640, viewportHeight - 165));
  const singleProseWidth = Math.min(1100, viewportWidth - 48) - 16 - 64;
  const measuredWidth = leafMetrics?.width ?? (isDesktopSpread ? proseWidth : singleProseWidth);
  const measurement = (leafMetrics || isDesktopSpread || viewportWidth >= 768)
    ? makeProseLineMeasure(measuredWidth, leafMetrics?.fontSize ?? (isDesktopSpread ? 15.4 : 14.8), language, BOOK_BASELINE_PX)
    : { dispose: () => {} };
  const headerMeasurement = leafMetrics ? makeChapterHeaderMeasure(measuredWidth, language) : { dispose: () => {} };
  const tocMeasurement = leafMetrics ? makeTocRowMeasure(measuredWidth, language) : { dispose: () => {} };
  const measureProse = 'measure' in measurement ? measurement.measure : undefined;
  const canJustifyTail = undefined;
  try {
  const fittedSpread = {
    ...SPREAD_PROFILE,
    charsPerLine: Math.max(30, Math.min(63, Math.floor(proseWidth / 7.6))),
    measureProse, canJustifyTail,
    maxLines: Math.max(7.5, (availableTextHeight + 10) / 25.564),
    paragraphGapLines: 0,
    headerBaseLines: 4.1,
    signatureLines: 7.8,
    titleLineThreshold: Math.max(19, Math.min(30, Math.floor(proseWidth / 15))),
  };
  const estimatedProfile = isDesktopSpread ? fittedSpread : viewportWidth >= 768 ? {...MOBILE_PROFILE, measureProse, canJustifyTail, maxLines: Math.max(12, (singleShellHeight - 102) / 24.272), paragraphGapLines: 0, headerBaseLines: 4.1, signatureLines: 7.8} : narrowMobile ? { ...MOBILE_PROFILE, charsPerLine: 34, maxLines: 19.8, titleLineThreshold: 23 } : MOBILE_PROFILE;
  const standardProfile: PaginationProfile = leafMetrics ? {
    ...estimatedProfile,
    measureProse,
    measureHeader: 'measureHeader' in headerMeasurement ? headerMeasurement.measureHeader : undefined,
    maxLines: Math.max(6, Math.floor((leafMetrics.height - 3) / BOOK_BASELINE_PX)),
    charsPerLine: Math.max(20, Math.floor(measuredWidth / (leafMetrics.fontSize * .49))),
    paragraphGapLines: 0,
    signatureLines: 7.8,
  } : { ...estimatedProfile, maxLines: Math.floor(estimatedProfile.maxLines) };
  const uniformHeaderLines = Math.max(5, ...chapters.map(chapter => Math.ceil(estimateChapterHeaderLines(chapter, standardProfile))));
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
    const roomyProfile = !leafMetrics && isDesktopSpread && roomyFront && isRoomyChapter
      ? { ...standardProfile, maxLines: Math.floor(Math.max(7.5, (availableTextHeight + 10) / BOOK_BASELINE_PX)), paragraphGapLines: 0 }
      : standardProfile;
    const profile = (ch.slug === 'daftar-isi' || ch.paragraphs.some(block => block.kind === 'signature-space')) && (isDesktopSpread || viewportWidth >= 768)
      ? ch.slug === 'kata-pengantar'
        ? { ...roomyProfile, signatureLines: 6.3 }
        : { ...roomyProfile, maxLines: roomyProfile.maxLines - roomyProfile.paragraphGapLines }
      : roomyProfile;
    const baseHeader = uniformHeaderLines;
    let currentBlocks: BookPageModel['blocks'] = [];
    let currentLines = baseHeader;
    let isStart = true;
    // Each chapter begins on a fresh physical leaf; only paragraphs within
    // the same chapter are eligible for continuation.
    const emit = (page: BookPageModel) => pages.push(page.isChapterStart ? { ...page, headerGridLines: baseHeader } : page);

    const flowBlocks: BookPageModel['blocks'] = ch.paragraphs.map((block, audioBlockIndex) => ({ ...block, audioBlockIndex, audioOffset: 0 }));
    for (let i = 0; i < flowBlocks.length; i += 1) {
      const block = flowBlocks[i];
      const prior = currentBlocks.at(-1);
      const verseGapLines = specialBlockGap(prior, block);
      const blockLines = verseGapLines + (ch.slug === 'daftar-isi' && block.kind === 'text'
        ? ('calculate' in tocMeasurement && tocMeasurement.calculate
          ? tocMeasurement.calculate(block.text)
          : (() => {
              const split = block.text.indexOf(': ');
              const charBudget = Math.max(12, Math.floor((measuredWidth - 35 - (split < 0 ? 0 : measuredWidth * .25)) / 6.5));
              const title = split < 0 ? block.text : block.text.slice(split + 2);
              return (Math.max(1, estimateWrappedLines(title, charBudget)) * 15.625 + 4) / BOOK_BASELINE_PX;
            })())
        : estimateBlockLines(block, profile));

      const nextBlock = flowBlocks[i + 1];
      const isSubheading = (block.kind === 'text' && block.bold) || block.kind === 'question';
      const beforeSignature = nextBlock?.kind === 'signature-space';
      const verse = block.kind === 'text' && isArabicVerse(block.text);
      const verseGroup = verse && nextBlock?.kind === 'text' && /^(Latin:|Transliteration:)/.test(nextBlock.text);
      const meaningBlock = flowBlocks[i + 2];
      const hasMeaning = verseGroup && meaningBlock?.kind === 'text' && /^(Makna:|Meaning:)/.test(meaningBlock.text);
      const keepNext = !!nextBlock && (isSubheading || beforeSignature || verseGroup);
      const followingGapLines = specialBlockGap(block, nextBlock);
      const transliterationLines = keepNext && nextBlock ? estimateBlockLines(nextBlock, profile) + followingGapLines : 0;
      const meaningLines = hasMeaning ? estimateBlockLines(meaningBlock, profile) : 0;
      const nextLines = blockLines + transliterationLines + meaningLines <= profile.maxLines
        ? transliterationLines + meaningLines : transliterationLines;
      const roomAfterHeading = profile.maxLines - currentLines - blockLines;
      const canOpenNextHere = isSubheading && nextBlock?.kind === 'text' && !nextBlock.bold &&
        roomAfterHeading < nextLines &&
        splitProseToFill(nextBlock.text, profile, roomAfterHeading - followingGapLines, 0, 2, !!nextBlock.italic, !nextBlock.continued, 2) !== null;
      const requiredLines = beforeSignature ? blockLines + nextLines
        : canOpenNextHere ? blockLines
        : blockLines + nextLines <= profile.maxLines ? blockLines + nextLines : blockLines;
      if (
        block.kind === 'text' && !block.bold && !verse && (!keepNext || beforeSignature) &&
        ch.slug !== 'daftar-isi' && ch.sectionType !== 'copyright' &&
        currentLines + (beforeSignature ? requiredLines : blockLines) > profile.maxLines
      ) {
        const parts = splitProseToFill(block.text, profile, profile.maxLines - currentLines - verseGapLines, beforeSignature ? nextLines : 0, beforeSignature && ch.slug === 'catatan-penulis' ? 5 : beforeSignature && ch.slug === 'kata-pengantar' ? 3 : 2, !!block.italic, !block.continued);
        if (parts) {
          const [head, tail, justifyTail] = parts;
          emit({
            pageNumber: nextNum++, kind: 'chapter', chapterSlug: ch.slug,
            chapterLabel: ch.label, chapterTitle: ch.title, chapterSubtitle: ch.subtitle,
            isChapterStart: isStart, isChapterEnd: false,
            blocks: [...currentBlocks, { ...block, text: head, continues: justifyTail }], sectionType: ch.sectionType,
          });
          const continuingBlock = { ...block, text: tail, continued: true, continues: false, audioOffset: (block.audioOffset ?? 0) + block.text.length - tail.length };
          flowBlocks[i] = continuingBlock;
          currentBlocks = [];
          currentLines = 0;
          isStart = false;
          i -= 1;
          continue;
        }
      }

      // Fill the current page naturally and keep the final signature with prose.
      if ((currentBlocks.length > 0 || isStart) && currentLines + requiredLines > profile.maxLines) {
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
        Math.max(profile.quoteOverheadLines, 1.2 + (currentBlocks.length > 0 ? 20 / BOOK_BASELINE_PX : 0))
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
    headerMeasurement.dispose();
    tocMeasurement.dispose();
  }
}

export function parseBookLocation(value: string | null | undefined) {
  const [slug = '', rawOffset = '0'] = (value ?? '').replace(/^#/, '').split('~');
  const offset = /^\d+$/.test(rawOffset) ? Math.min(Number(rawOffset), 10000) : 0;
  return { slug, offset };
}

export function resolveBookPage(pages: BookPageModel[], slug: string, spreadMode: boolean, offset = 0): number {
  const indices = pages.flatMap((p, i) => pageContainsChapter(p, slug) ? [i] : []);
  if (!indices.length) return 0;
  const idx = indices[Math.min(Math.max(0, offset), indices.length - 1)];
  return spreadMode ? idx - (idx % 2) : idx;
}

function readStoredBookmark(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(BOOKMARK_STORAGE_KEY);
    return val && findBookChapterBySlug(parseBookLocation(val).slug) ? val : null;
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

function sentenceHeading(value: string): string {
  return value.replace(/(^|[\s—–:-])(\p{L})/gu, (_, boundary: string, initial: string) => boundary + initial.toLocaleUpperCase());
}
function sentenceToc(value: string): string {
  const separator = value.indexOf(': ');
  return separator < 0 ? sentenceHeading(value) : sentenceHeading(value.slice(0, separator)) + ': ' + sentenceHeading(value.slice(separator + 2));
}

// Curated key passages are presentation-only: the manuscript remains unchanged.
const KEY_PASSAGES: Record<string, [string, string]> = {
  ...CERITAKU_SUPPLEMENT_KEY_PASSAGES,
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

type PassageStyle = 'underline' | 'italic' | 'bold';
const EXTRA_EMPHASIS: [string, PassageStyle, string, string][] = [["bab-3","italic","justru hal-hal biasa itulah yang paling ingin kurasakan kembali","it is precisely those ordinary things I wish most to experience again"],["bab-4","bold","memberikan diriku satu kesempatan lagi","give myself one more chance"],["bab-7","bold","memahami sesuatu dan benar-benar mampu melakukannya adalah dua hal yang berbeda","understanding something and actually being able to act on it are two different things"],["bab-9","italic","Perpisahan tidak menghapus kenyataan bahwa aku pernah begitu bahagia mengenalnya.","Our parting does not take away how happy I was to know her."],["bab-10","bold","hidup mandiri bukan berarti harus menanggung semuanya sendiri","being independent didn't mean carrying everything on my own"],["bab-11","bold","Menerima diri bukan berarti membenarkan kesalahan.","Accepting myself does not mean excusing my mistakes."],["bab-11","underline","Pergantian tahun bukan batas waktu untuk menyembuhkan perasaan.","The turn of the year is not a deadline for healing."],["bab-12","italic","rumah bukan hanya sebuah tempat dengan dinding dan atap","home is more than a place with walls and a roof"]];
type PassageRange = { index: number; length: number; style: PassageStyle };
function passageRange(text: string, passage: string, style: PassageStyle): PassageRange | null {
  let index = text.indexOf(passage), length = passage.length;
  if (index < 0) {
    const words = passage.split(' ');
    for (let n = words.length - 1; n >= 3; n--) {
      const prefix = words.slice(0,n).join(' '), suffix = words.slice(-n).join(' ');
      if (text.endsWith(prefix)) { index = text.length-prefix.length; length=prefix.length; break; }
      if (text.startsWith(suffix)) { index=0; length=suffix.length; break; }
    }
  }
  return index < 0 ? null : {index, length, style};
}
function emphasisRanges(text: string, language: string, slug?: string): PassageRange[] {
  const ranges: PassageRange[] = [];
  const key = slug ? KEY_PASSAGES[slug]?.[language === 'id' ? 0 : 1] : undefined;
  if(key) { const r=passageRange(text,key,'underline'); if(r) ranges.push(r); }
  for(const [chapter,style,id,en] of EXTRA_EMPHASIS) if(!slug || slug===chapter) {
    const r=passageRange(text,language==='id'?id:en,style);
    if(r && !ranges.some(x=>r.index < x.index+x.length && x.index < r.index+r.length)) ranges.push(r);
  }
  return ranges.sort((a,b)=>a.index-b.index);
}
function renderKeyPassage(text: string, slug: string, language: BookLanguage): ReactNode {
  const ranges=emphasisRanges(text,language,slug);
  if(!ranges.length) return text;
  const children: ReactNode[]=[]; let cursor=0;
  for(const r of ranges) {
    children.push(text.slice(cursor,r.index));
    const value=text.slice(r.index,r.index+r.length);
    children.push(r.style==='underline' ? <mark key={r.index} className="br-key-passage">{value}</mark> : <span key={r.index} className={'br-extra-'+r.style}>{value}</span>);
    cursor=r.index+r.length;
  }
  children.push(text.slice(cursor));return <>{children}</>;
}
// Measure the same inline metrics in the off-screen prose probe.
function prepareEmphasisMeasure(paragraph: HTMLParagraphElement, text: string, language: string) {
  const ranges=emphasisRanges(text,language);
  if(!ranges.length) { paragraph.textContent=text; return; }
  const nodes: Node[]=[]; let cursor=0;
  for(const r of ranges) {
    nodes.push(document.createTextNode(text.slice(cursor,r.index)));
    const span=document.createElement('span');span.textContent=text.slice(r.index,r.index+r.length);
    if(r.style==='italic') span.style.fontStyle='italic';
    if(r.style==='bold') span.style.fontWeight='600';
    nodes.push(span);cursor=r.index+r.length;
  }
  nodes.push(document.createTextNode(text.slice(cursor)));paragraph.replaceChildren(...nodes);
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
.br-reading-text blockquote {
  font-family: 'EB Garamond', Georgia, 'CV Serif', serif;
}

.br-interior-prose {
  font-family: Cambria, 'EB Garamond', Georgia, serif;
}
.br-printed-contents, .br-printed-contents > p { font-family: Cambria, 'CV Serif', Georgia, serif; }
.br-printed-contents > p + p {
  margin-block-start: 4px;
  margin-block-end: 0;
}
.br-printed-contents > p:first-child { margin-block-end: 0; }
/* Quiet inline emphasis; the prose itself is never rewritten. */
.br-extra-italic { font-style: italic; }
.br-extra-bold { font-weight: 600; }
.br-key-passage { color: #75492e; background: transparent; text-decoration: underline; text-decoration-color: #ac7952; text-decoration-thickness: 1px; text-underline-offset: 3px; text-decoration-skip-ink: auto; }
html.dark .br-key-passage { color: #e7c393; text-decoration-color: #c69c6b; }
.br-prose-left p.br-reflective-question { text-align: left; text-indent: 0; font-style: italic; color: #75492e; border-inline-start: 2px solid #ac7952; padding-inline-start: 14px; }
html.dark .br-prose-left p.br-reflective-question { color: #e7c393; border-inline-start-color: #c69c6b; }
.br-printed-contents > p { text-align:left; text-indent:0; line-height:1.25; margin-block-end:0; }
.br-printed-contents .br-toc-entry {
  display:grid;
  grid-template-columns: minmax(52px, 26%) minmax(0, 1fr) 2.15em;
  gap: 0 6px;
  align-items:start;
  font-family: Cambria, 'CV Serif', Georgia, serif;
  font-size:12.5px;
  line-height:1.25;
  font-weight:400;
  text-align:left;
  text-indent:0;
  hyphens:none;
  word-spacing:normal;
}
.br-printed-contents .br-toc-label {
  font-family: 'Figtree', 'CV Sans', Arial, sans-serif;
  font-size:10.5px;
  line-height:1.45;
  font-weight:600;
  color:#765435;
  min-width:0;
  white-space:normal;
  overflow-wrap:anywhere;
  word-break:normal;
}
html.dark .br-printed-contents .br-toc-label { color:#d1b68e; }
.br-toc-clickable { color: inherit; text-decoration: none; cursor: pointer; border-radius: 3px; }
.br-toc-clickable:hover { color: #9e5d3b; }
html.dark .br-toc-clickable:hover { color: #f0cc9f; }
.br-toc-clickable:focus-visible { outline: 1px solid #ac7952; outline-offset: 2px; }
.br-printed-contents .br-toc-title { min-width:0; white-space:normal; overflow-wrap:anywhere; word-break:normal; text-indent:0; hyphens:none; }
.br-printed-contents .br-toc-full { grid-column:1 / 3; font-weight:600; }
.br-printed-contents .br-toc-page {
  text-align:right; font-family:'Figtree', 'CV Sans', Arial, sans-serif; font-size:11px; line-height:1.42; font-variant-numeric:tabular-nums; font-weight:400; color:#765435; opacity:.78;
}
html.dark .br-printed-contents .br-toc-page { color:#d1b68e; }
.br-printed-contents .br-toc-scroll { grid-template-columns:minmax(0, 38%) minmax(0,1fr); gap:0 12px; font-size:14px; line-height:1.4; }
.br-printed-contents .br-toc-scroll .br-toc-label { font-size:11px; line-height:1.4; }
.br-printed-contents > p:has(.br-toc-scroll) + p { margin-block-start:8px; }
.br-printed-contents .br-toc-scroll .br-toc-full { grid-column:1 / -1; }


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

.br-book-shell .br-reading-text:not(.br-printed-contents) { line-height: 24px; }
.br-chapter-grid-opener {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 8px;
  box-sizing: border-box;
}
.br-chapter-title-area { display:flex; flex:1; min-height:0; flex-direction:column; justify-content:center; align-items:center; width:100%; }
.br-chapter-grid-opener .br-chapter-kicker { flex-shrink:0; min-height:12px; }
.br-chapter-grid-opener .br-chapter-title { font-size:24px; line-height:1.15; }
.br-chapter-grid-opener .br-chapter-ornament { flex-shrink:0; width:100%; }

.br-prose-left p.br-paragraph-continues {
  /* The continuing fragment keeps natural word gaps on its final line. */
  text-align-last: start;
}

.br-prose-left p.br-paragraph-start {
  text-indent: 1.25em;
}

/* The short, independent maxims are not continuous novel prose. Only in
   scroll mode, keep natural word spacing and align each maxim consistently. */
.br-prose-left.br-scroll-maxims > p.br-paragraph-start {
  text-align: start;
  text-indent: 0;
  hyphens: none;
}

.br-prose-left.br-printed-contents > p,
.br-prose-left p.text-left,
.br-prose-left p:has([data-testid="book-toc-page-number"]) {
  text-align: left;
  text-indent: 0;
  hyphens:none;
}

[data-testid="book-signature-block"] .br-signature-credit p {
  text-align: center;
  text-align-last: center;
  text-indent: 0;
}

/* A restrained title treatment shared by every chapter opener. */
.br-chapter-kicker {
  font-family: 'Figtree', 'CV Sans', Arial, sans-serif;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-style: normal;
  color: #765435;
}
html.dark .br-chapter-kicker { color: #c6a878; }
.br-chapter-title {
  font-family: 'CV Serif', Cambria, Georgia, serif;
  font-weight: 700;
  letter-spacing: -0.016em;
  text-transform: none;
  font-style: normal;
  line-height: 1.15;
  text-wrap: balance;
}
.br-chapter-ornament {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9a754f;
  opacity: 0.82;
}
html.dark .br-chapter-ornament { color: #d7b889; }
.br-chapter-ornament svg {
  width: min(108px, 42%);
  height: 9px;
  overflow: visible;
}
.br-prose-left p.br-arabic-verse {
  font-family: 'Noto Naskh Arabic', 'Traditional Arabic', Arial, serif;
  font-size: 1.14em;
  direction: rtl;
  text-align: center;
  text-align-last: center;
  text-indent: 0;
  letter-spacing: normal;
  hyphens: none;
  font-style: normal;
  font-weight: 400;
}
.br-prose-left p.br-verse-transliteration {
  text-align: center;
  text-align-last: center;
  text-indent: 0;
}
/* Space around stand-alone reflections and complete sacred-text groups. */
.br-prose-left > p + p.br-reflective-question,
.br-prose-left > p.br-reflective-question + p,
.br-prose-left > p:not(.br-arabic-verse,.br-verse-transliteration,.br-verse-meaning) + p.br-arabic-verse,
.br-prose-left > p:is(.br-verse-transliteration,.br-verse-meaning) + p:not(.br-verse-transliteration,.br-verse-meaning),
.br-prose-left > p + blockquote {
  margin-block-start: 20px !important;
}
.br-prose-left > p:has(+ p.br-reflective-question),
.br-prose-left > p.br-reflective-question:has(+ p),
.br-prose-left > p:not(.br-arabic-verse,.br-verse-transliteration,.br-verse-meaning):has(+ p.br-arabic-verse),
.br-prose-left > p:is(.br-verse-transliteration,.br-verse-meaning):has(+ p:not(.br-verse-transliteration,.br-verse-meaning)),
.br-prose-left > p:has(+ blockquote),
.br-prose-left > p.br-arabic-verse:has(+ p.br-verse-transliteration),
.br-prose-left > p.br-verse-transliteration:has(+ p.br-verse-meaning) {
  margin-block-end: 0 !important;
}
.br-prose-left > p.br-arabic-verse + p.br-verse-transliteration,
.br-prose-left > p.br-verse-transliteration + p.br-verse-meaning {
  margin-block-start: 0 !important;
}
/* One bronze rule and diamond across each verse group, with padded inner text. */
.br-prose-left > p:is(.br-arabic-verse,.br-verse-transliteration,.br-verse-meaning) {
  box-shadow: inset 1px 0 0 #ac8958;
  padding-inline: 16px;
  box-sizing: border-box;
  text-indent: 0;
}
.br-prose-left > p.br-arabic-verse { position: relative; }
.br-prose-left > p.br-arabic-verse::before {
  content: ''; position: absolute; left: 0; top: 0;
  width: 5px; height: 5px; background: #ac8958;
  transform: rotate(45deg); pointer-events: none;
}
html.dark .br-prose-left > p:is(.br-arabic-verse,.br-verse-transliteration,.br-verse-meaning) {
  box-shadow: inset 1px 0 0 #c69c6b;
}
html.dark .br-prose-left > p.br-arabic-verse::before { background: #c69c6b; }
.br-prose-left p.br-year-heading {
  text-align: left;
  text-align-last: left;
  text-indent: 0;
  font-family: 'CV Serif', Cambria, Georgia, serif;
  font-weight: 700;
  letter-spacing: .035em;
  color: #765435;
  box-shadow: inset 0 -1px 0 rgba(118,84,53,.22);
}
html.dark .br-prose-left p.br-year-heading {
  color: #d7b889;
  box-shadow: inset 0 -1px 0 rgba(215,184,137,.24);
}

.br-book-shell [data-testid^="book-page-body-"] { overflow: hidden; }

.br-perspective {
  perspective: 2500px;
}

.br-book-shell {
  transform-style: preserve-3d;
}

/* Warm ivory folio paper, restrained gilded detailing and a walnut binding.
   Opaque faces and the existing flip transforms are deliberately preserved. */
.br-paper {
  background-color: #fcf8f0;
  background-image: linear-gradient(160deg, rgba(255,255,255,.32), rgba(197,162,110,.035));
  color: #211b16;
}
html.dark .br-paper {
  background-color: #211c17;
  background-image: linear-gradient(160deg, rgba(255,237,201,.025), rgba(0,0,0,.08));
  color: #f0e7d7;
}

.br-paper-back { background-color: #f0e5d1; }
html.dark .br-paper-back { background-color: #17130f; }

.br-muted-ink { color: #75624d; }
html.dark .br-muted-ink { color: #c5b29a; }

.br-subtle-rule { border-color: rgba(114,81,42,.20); }
html.dark .br-subtle-rule { border-color: rgba(217,184,130,.24); }

.br-folio-frame {
  border-color: rgba(146,110,63,.20);
  box-shadow: inset 0 0 0 2px rgba(251,247,238,.38);
}
html.dark .br-folio-frame {
  border-color: rgba(199,160,99,.26);
  box-shadow: inset 0 0 0 2px rgba(33,28,23,.55);
}

.br-gutter-left {
  background-image: linear-gradient(to left, rgba(57,38,20,.17), rgba(86,56,23,.048) 9%, transparent 27%),
    linear-gradient(160deg, rgba(255,255,255,.32), rgba(197,162,110,.035));
}
.br-gutter-right {
  background-image: linear-gradient(to right, rgba(57,38,20,.17), rgba(86,56,23,.048) 9%, transparent 27%),
    linear-gradient(160deg, rgba(255,255,255,.32), rgba(197,162,110,.035));
}
html.dark .br-gutter-left {
  background-image: linear-gradient(to left, rgba(0,0,0,.54), rgba(0,0,0,.17) 10%, transparent 27%),
    linear-gradient(160deg, rgba(255,237,201,.025), rgba(0,0,0,.08));
}
html.dark .br-gutter-right {
  background-image: linear-gradient(to right, rgba(0,0,0,.54), rgba(0,0,0,.17) 10%, transparent 27%),
    linear-gradient(160deg, rgba(255,237,201,.025), rgba(0,0,0,.08));
}

.br-hardcover {
  background: linear-gradient(130deg, #5b3d29 0%, #3d291c 51%, #291b13 100%);
  box-shadow:
    0 30px 68px -24px rgba(39,22,10,.44),
    0 10px 20px -12px rgba(39,22,10,.34),
    inset 0 0 0 1px rgba(199,155,88,.42),
    inset 0 2px 2px rgba(255,235,199,.18),
    inset 0 -2px 2px rgba(0,0,0,.28);
}
html.dark .br-hardcover {
  background: linear-gradient(130deg, #392b20, #241b14 58%, #17120e);
  box-shadow: 0 30px 70px -20px rgba(0,0,0,.80), 0 12px 28px -12px rgba(0,0,0,.62),
    inset 0 0 0 1px rgba(192,150,92,.32), inset 0 -2px 0 rgba(0,0,0,.45);
}

/* Running titles retain a compact header height on every leaf. */
.br-running-header {
  font-family: 'CV Serif', Cambria, Georgia, serif;
  font-style: italic;
  color: #765435;
  font-weight: 400;
  font-size: 10px;
  letter-spacing: .025em;
  text-transform: none;
  min-height: 19px;
  line-height: 1.15;
  border-bottom: 1px solid transparent;
  padding-bottom: 5px;
  margin-bottom: 5px;
  opacity: .58;
}
.br-running-header.br-running-empty {
  border-bottom-color: transparent;
}
html.dark .br-running-header { color: #d1b68e; border-bottom-color: transparent; }
html.dark .br-running-header.br-running-empty { border-bottom-color: transparent; }
.br-running-title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.br-folio-number {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #765435;
  font-family: 'CV Serif', Cambria, Georgia, serif;
  font-style: normal;
  font-weight: 400;
  font-size: 12px;
  line-height: 1.15;
  font-variant-numeric: lining-nums tabular-nums;
  opacity: .55;
}

html.dark .br-folio-number { color: #d1b68e; }

/* Turning 3D sheet: strictly isolated, Z-separated opaque faces driven by live progress */
.br-leaf {
  transform-style: preserve-3d;
  will-change: transform;
}


.br-flip-flat { background-color: #fcf8f0; opacity: 1; isolation: isolate; contain: paint; }
html.dark .br-flip-flat { background-color: #211c17; }
/* Opaque cylinder tangents; microscopic paper tooth on the curl only. */
.br-cylinder-band {
  background-color: #fcf8f0;
  background-image: linear-gradient(160deg,rgba(255,255,255,.32),rgba(197,162,110,.035));
  opacity: 1;
  backface-visibility: visible;
}
html.dark .br-cylinder-band { background-color:#211c17; background-image:linear-gradient(160deg,rgba(255,237,201,.025),rgba(0,0,0,.08)); }
.br-cylinder-band.br-leaf-back-blank { background-color:#f0e5d1; }
html.dark .br-cylinder-band.br-leaf-back-blank { background-color:#17130f; }
.br-curl-grain {
  background-image: repeating-linear-gradient(91deg,rgba(76,50,21,.035) 0 1px,transparent 1px 4px),
    radial-gradient(ellipse at 25% 35%,rgba(103,75,42,.055) 0 .6px,transparent .9px);
  background-size:auto,5px 4px;
}

.br-leaf-face {
  opacity: 1;
  position: absolute;
  inset: 0;
  overflow: hidden;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  isolation: isolate;
  contain: paint;
  background-color: #fcf8f0;
}
html.dark .br-leaf-face {
  background-color: #211c17;
}

.br-leaf-front {
  transform: translateZ(0.35px);
}

.br-leaf-back {
  transform: rotateY(180deg) translateZ(0.35px);
}

.br-leaf-back-blank {
  background-color: #f0e5d1;
}
html.dark .br-leaf-back-blank {
  background-color: #17130f;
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
      <svg viewBox="0 0 108 9" fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round">
        <path d="M3 4.5H43 M65 4.5H105 M25 7.5H41 M67 7.5H83" opacity=".76" />
        <path d="M54 .8L57.7 4.5 54 8.2 50.3 4.5Z" fill="none" strokeWidth="1" />
        <circle cx="54" cy="4.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    </div>
  );
}

function BackCoverQuote({ language, text }: { language: BookLanguage; text?: string }) {
  const original = language === 'id' ? 'Akhir sebuah bab, bukan akhir dari ceritaku.' : 'The end of a chapter, not the end of my story.';
  const phrase = text || original;
  const comma = phrase.indexOf(',');
  const primary = comma >= 0 ? phrase.slice(0, comma + 1) : phrase;
  const secondary = comma >= 0 ? phrase.slice(comma + 1).trim() : '';

  const arcId = useId().replace(/:/g, '');
  return (
    <div lang={language} data-testid="book-back-cover-line" aria-label={primary + ' ' + secondary} className="br-display-serif flex max-w-full flex-col items-center text-center font-normal italic opacity-[0.64]">
      <svg aria-hidden="true" viewBox="0 0 290 66" className="w-[min(250px,100%)] overflow-visible" fill="currentColor">
        <defs><path id={arcId} d="M 15 58 Q 145 3 275 58" /></defs>
        <text fontSize="18" letterSpacing="0.6" textAnchor="middle">
          <textPath href={'#' + arcId} startOffset="50%">{primary}</textPath>
        </text>
      </svg>
      <p className="mt-1 text-[clamp(0.95rem,1.65vw,1.12rem)] leading-relaxed">{secondary}</p>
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
  audioEntry,
}: {
  dateLabel: string;
  authorName: string;
  closingLine: string;
  statusNote: string;
  altPrefix: string;
  compact?: boolean;
  showSeal?: boolean;
  audioEntry?: string;
}) {
  return (
    <div
      data-testid="book-signature-block" data-book-audio-signature={audioEntry}
      className={
        compact
          ? 'br-subtle-rule relative mt-3 border-t pt-3 text-right'
          : 'liquid-glass-subcard relative mt-8 rounded-[18px] px-6 py-7 text-right sm:px-8'
      }
    >

      <div className="br-signature-credit ml-auto w-fit max-w-full text-center" data-testid="book-signature-alignment">
      <p
        data-book-audio-signature-field="dateLabel" className={`br-prose br-muted-ink italic ${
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
        data-book-audio-signature-field="authorName" className={`mt-2 font-ea-display font-bold tracking-[-0.01em] ${
          compact ? 'text-[12.5px]' : 'text-[16px]'
        }`}
      >
        {authorName}
      </p>
      <p
        data-book-audio-signature-field="closingLine" className={`br-prose br-muted-ink mt-0.5 italic ${
          compact ? 'text-[11px]' : 'text-[13.5px]'
        }`}
      >
        {closingLine}
      </p>
      <p
        data-book-audio-signature-field="statusNote" className={`br-muted-ink font-ea-mono mt-1.5 tracking-[0.03em] ${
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
  const [language, setLanguage] = useState<BookLanguage>(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('lang') === 'id' ? 'id' : 'en');
  const manager = usePortfolioManagement();
  const chapters = useMemo(() => getManagedBookChapters(language, manager.rows), [language, manager.rows]);
  const getReaderChapterLabel = (slug: string, _language: BookLanguage, fallbackLabel: string, fallbackTitle: string) => {
    const chapter = chapters.find(c => c.slug === slug);
    return { label: chapter?.label ?? fallbackLabel, title: chapter?.title ?? fallbackTitle };
  };
  const bookStrings = useMemo(() => getBookReaderStrings(language), [language]);
  const bookMeta = useMemo(() => getLocalizedBookMeta(language), [language]);
  const bookTagline = language === 'id' ? 'Tentang kehilangan, keberanian, dan perjalanan menemukan kembali diri sendiri.' : 'On loss, courage, and the journey of finding yourself again.';
  useEffect(() => {
    const previousTitle = document.title;
    const meta = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
    const previousOgTitle = meta?.content;
    document.title = CERITAKU_BOOK_META.title + ' | ' + CERITAKU_BOOK_META.author;
    if (meta) meta.content = CERITAKU_BOOK_META.title;
    return () => { document.title = previousTitle; if (meta && previousOgTitle !== undefined) meta.content = previousOgTitle; };
  }, []);

  const isPhone = useMediaQuery('(max-width: 767px), (pointer: coarse) and (max-height: 500px)');
  const isDesktopSpread = useMediaQuery('(min-width: 1024px)');
  const roomyFront = useMediaQuery('(min-width: 1440px)');
  const narrowMobile = useMediaQuery('(max-width: 359px)');
  const readerViewportHeight = useReaderViewportBand();
  const readerViewportWidth = useReaderWidthBand();
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const totalWords = useMemo(() => countBookWords(chapters), [chapters]);
  const estimatedMinutes = useMemo(() => estimateReadingMinutes(totalWords), [totalWords]);
  const initialLocation = useMemo(() => parseBookLocation(initialChapterSlug), [initialChapterSlug]);
  const initialChapter = useMemo(() => findBookChapterBySlug(initialLocation.slug), [initialLocation.slug]);

  const [showIntro, setShowIntro] = useState(!initialChapter);
  const [focusReading, setFocusReading] = useState(false);
  const [preferredReadMode, setReadMode] = useState<ReadMode>('book');
  const readMode: ReadMode = isPhone ? 'scroll' : preferredReadMode;
  const [scrollChapterSlug, setScrollChapterSlug] = useState(initialChapter?.slug ?? chapters[0].slug);
  const [bookmarkSlug, setBookmarkSlug] = useState<string | null>(() => parseBookLocation(readStoredBookmark()).slug || null);
  const [bookmarkOffset, setBookmarkOffset] = useState(() => parseBookLocation(readStoredBookmark()).offset);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => readStoredSoundEnabled());
  const [tocOpenMobile, setTocOpenMobile] = useState(false);
  const [introTocOpen, setIntroTocOpen] = useState(false);
  const [tocPage, setTocPage] = useState(0);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [copiedChapterSlug, setCopiedChapterSlug] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [leafMetrics, setLeafMetrics] = useState<LeafMetrics>();
  const [readingFontVersion, setReadingFontVersion] = useState(0);
  const measuredFontVersion = useRef(0);
  useEffect(() => {
    let live = true;
    if (typeof document !== 'undefined' && document.fonts) {
      Promise.all([document.fonts.load('400 16px \"EB Garamond\"'), document.fonts.load('italic 400 16px \"EB Garamond\"'), document.fonts.load('600 16px \"EB Garamond\"')]).then(() => { if (live) setReadingFontVersion(v => v + 1); }).catch(() => {});
    }
    return () => { live = false; };
  }, []);

  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const toggleFocusReading = async () => {
    if (focusReading) {
      setFocusReading(false);
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
    } else {
      if (!document.fullscreenEnabled || !document.documentElement.requestFullscreen) return;
      try { await document.documentElement.requestFullscreen(); setFocusReading(Boolean(document.fullscreenElement)); } catch { setFocusReading(false); }
    }
  };
  useEffect(() => {
    const onFullscreenChange = () => { if (!document.fullscreenElement) setFocusReading(false); };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const sidebarTocRef = useRef<HTMLDivElement | null>(null);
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
    () => paginateBook(chapters, isDesktopSpread, roomyFront, narrowMobile, readerViewportHeight, readerViewportWidth, language, leafMetrics),
    [chapters, isDesktopSpread, roomyFront, narrowMobile, readerViewportHeight, readerViewportWidth, language, leafMetrics]
  );
  const totalPages = pages.length;
  const tocPageNumbers = useMemo(() => buildTocPageNumbers(chapters, pages), [chapters, pages]);
  const tocTargets = useMemo(() => buildTocChapterTargets(chapters), [chapters]);
  const contentsText = (text: string, slug: string) => {
    if (slug !== 'daftar-isi') return renderKeyPassage(text, slug, language);
    const pageNumber = isPhone ? undefined : tocPageNumbers.get(text);
    const separator = text.indexOf(': ');
    const label = separator < 0 ? '' : text.slice(0, separator);
    const title = separator < 0 ? text : text.slice(separator + 2);
    const target = tocTargets.get(text);
    const entry = <>
      {label && <span className="br-toc-label">{sentenceHeading(label)}</span>}
      <span className={`br-toc-title ${!label ? 'br-toc-full' : ''}`}>{sentenceHeading(title)}</span>
      {pageNumber !== undefined && <span className="br-toc-page" data-testid="book-toc-page-number">{pageNumber}</span>}
    </>;
    const className = `br-toc-entry ${isPhone ? 'br-toc-scroll' : ''}`;
    return target ? (
      <a href={`${CERITAKU_BOOK_ROUTE}#${target}`}
        data-testid={`book-printed-toc-link-${target}`} data-book-interactive="true"
        className={className + ' br-toc-clickable'}
        onClick={event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          event.stopPropagation();
          selectChapter(target);
        }}>
        {entry}
      </a>
    ) : <span className={className}>{entry}</span>;
  };

  const findPageIndexForChapter = useCallback(
    (slug: string, spreadMode: boolean, offset = 0): number => {
      return resolveBookPage(pages, slug, spreadMode, offset);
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
      const indices = initialPages.flatMap((p, i) => pageContainsChapter(p, initialChapter.slug) ? [i] : []);
      const idx = indices[Math.min(initialLocation.offset, indices.length - 1)] ?? 0;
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

  useEffect(() => {
    if (showIntro || readMode !== 'book' || flipState) return;
    const shell = stageRef.current?.querySelector<HTMLElement>('.br-book-shell');
    if (!shell) return;
    const measure = () => {
      const body = shell.querySelector<HTMLElement>('[data-testid^="book-page-body-"]');
      if (!body || body.clientWidth < 120 || body.clientHeight < 120) return;
      const prose = body.querySelector<HTMLElement>('.br-reading-text');
      const fontSize = prose ? Number.parseFloat(window.getComputedStyle(prose).fontSize) : (isDesktopSpread ? 15.4 : 14.8);
      const next = { width: body.clientWidth, height: body.clientHeight, fontSize };
      if (measuredFontVersion.current === readingFontVersion && leafMetrics && Math.abs(leafMetrics.width - next.width) < 2 && Math.abs(leafMetrics.height - next.height) < 2 && Math.abs(leafMetrics.fontSize - next.fontSize) < .1) return;
      const current = pages[Math.min(pageCursor, pages.length - 1)];
      const anchorSlug = current?.chapterSlug;
      const nextPages = paginateBook(chapters, isDesktopSpread, roomyFront, narrowMobile, readerViewportHeight, readerViewportWidth, language, next);
      if (pageCursor > 0 && anchorSlug) {
        const oldStart = pages.findIndex(p => p.kind === 'chapter' && p.chapterSlug === anchorSlug);
        const nextStart = nextPages.findIndex(p => p.kind === 'chapter' && p.chapterSlug === anchorSlug);
        if (nextStart >= 0) {
          let end = nextStart;
          while (nextPages[end + 1]?.kind === 'chapter' && nextPages[end + 1]?.chapterSlug === anchorSlug) end += 1;
          const index = Math.min(end, nextStart + Math.max(0, pageCursor - oldStart));
          setPageCursor(isDesktopSpread ? index - index % 2 : index);
        }
      }
      measuredFontVersion.current = readingFontVersion;
      setLeafMetrics(next);
    };
    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : undefined;
    observer?.observe(shell);
    return () => observer?.disconnect();
  }, [showIntro, readMode, flipState, pageCursor, pages, leafMetrics, chapters, isDesktopSpread, roomyFront, narrowMobile, readerViewportHeight, readerViewportWidth, language, readingFontVersion]);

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

  useEffect(() => {
    const list = sidebarTocRef.current;
    const current = list?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!list || !current) return;
    const listRect = list.getBoundingClientRect();
    const currentRect = current.getBoundingClientRect();
    if (currentRect.top < listRect.top || currentRect.bottom > listRect.bottom) {
      list.scrollTop += currentRect.top - listRect.top - (list.clientHeight - current.clientHeight) / 2;
    }
  }, [activeSlug, showIntro, readMode, language, focusReading]);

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
            `${CERITAKU_BOOK_ROUTE}${window.location.search}#${targetPage.chapterSlug}`
          );
        }
      }
    },
    [isDesktopSpread, pages, totalPages]
  );

  useEffect(() => {
    const follow = (event: Event) => {
      const detail = (event as CustomEvent<{entryId:string;offset:number}>).detail;
      if (!detail || readMode !== 'book' || showIntro || typeof detail.entryId !== 'string') return;
      const split = detail.entryId.lastIndexOf(':');
      const slug = detail.entryId.slice(0, split), field = detail.entryId.slice(split + 1);
      const match = /^p(\d+)/.exec(field);
      const target = pages.findIndex(page => slug === '__title__' ? page.kind === 'title' :
        page.kind === 'chapter' && page.chapterSlug === slug &&
        (match ? page.blocks.some(b => b.audioBlockIndex === Number(match[1]) &&
          (b.kind === 'signature-space' || detail.offset >= (b.audioOffset ?? 0) &&
          detail.offset < (b.audioOffset ?? 0) + b.text.length)) :
        field === 'reflection' ? Boolean(page.reflectionQuote) : page.isChapterStart));
      if (target >= 0 && target !== pageCursor && !(isDesktopSpread && target === pageCursor + 1)) commitCursor(target);
    };
    window.addEventListener('book-audio:follow', follow);
    return () => window.removeEventListener('book-audio:follow', follow);
  }, [pages, commitCursor, pageCursor, isDesktopSpread, readMode, showIntro]);
  useEffect(() => {
    let cancelled = false;
    const value = JSON.stringify(chapters.map(ch => [ch.slug, ch.label, ch.title, ch.subtitle || '', ch.reflectionQuote || '',
      ch.paragraphs.map(b => b.kind === 'signature-space' ? [b.kind, b.dateLabel, b.authorName, b.closingLine, b.statusNote] :
        [b.kind, b.text, Boolean('italic' in b && b.italic), Boolean('bold' in b && b.bold)])]));
    window.crypto?.subtle?.digest('SHA-256', new TextEncoder().encode(value)).then(buf => {
      if (cancelled) return;
      const root = document.querySelector<HTMLElement>('[data-testid="book-reader-page"]');
      if (root?.lang === language) root.dataset.bookAudioContentSha = Array.from(new Uint8Array(buf), b=>b.toString(16).padStart(2,'0')).join('');
    }).catch(()=>{});
    return () => { cancelled = true; };
  }, [chapters, language]);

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
          ? rawT * rawT * rawT * (rawT * (rawT * 6 - 15) + 10)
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
          setFlipState({ direction, fromCursor, toCursor, progress: endProgress, isDragging: false, seq });
          settleRafRef.current = window.requestAnimationFrame(() => {
            settleRafRef.current = null;
            isSettlingRef.current = false;
            if (endProgress === 1) {
              commitCursor(toCursor);
              playPaperRustle(seq);
            }
            setFlipState(null);
          });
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
    (slug: string, opts?: { switchToBook?: boolean; pageOffset?: number }) => {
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
          `${CERITAKU_BOOK_ROUTE}${window.location.search}#${target.slug}${opts?.pageOffset ? '~' + opts.pageOffset : ''}`
        );
      }

      if (mode === 'book') {
        cancelSettleAnimation();
        dragSessionRef.current = null;
        setFlipState(null);
        setPageCursor(findPageIndexForChapter(target.slug, isDesktopSpread, opts?.pageOffset));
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
      const location = parseBookLocation(window.location.hash);
      const found = findBookChapterBySlug(location.slug);
      if (found) {
        setShowIntro(false);
        setPageCursor(findPageIndexForChapter(found.slug, isDesktopSpread, location.offset));
        setScrollChapterSlug(found.slug);
        if (readMode === 'scroll') window.requestAnimationFrame(() => document.getElementById(`chapter-${found.slug}`)?.scrollIntoView({ block: 'start', behavior: 'instant' }));
      }
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [findPageIndexForChapter, isDesktopSpread, readMode]);

  // Initial deep-link chapter jump
  useEffect(() => {
    if (initialChapter) {
      setShowIntro(false);
      setPageCursor(findPageIndexForChapter(initialChapter.slug, isDesktopSpread, initialLocation.offset));
      setScrollChapterSlug(initialChapter.slug);
      if (readMode === 'scroll') {
        let cancelled = false;
        let frame = 0;
        const jump = () => {
          if (cancelled) return;
          document.getElementById(`chapter-${initialChapter.slug}`)?.scrollIntoView({ block: 'start', behavior: 'instant' });
          setScrollChapterSlug(initialChapter.slug);
        };
        const cancel = () => { cancelled = true; };
        const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
        for (const event of events) window.addEventListener(event, cancel, { passive: true });
        frame = window.requestAnimationFrame(jump);
        // Fonts can alter the location of a far-away chapter after first paint.
        // Correct the initial deep link once settled, unless the reader moves.
        const timer = window.setTimeout(jump, 800);
        if (document.fonts) void document.fonts.ready.then(() => {
          if (!cancelled) window.requestAnimationFrame(jump);
        });
        return () => {
          cancelled = true;
          window.cancelAnimationFrame(frame);
          window.clearTimeout(timer);
          for (const event of events) window.removeEventListener(event, cancel);
        };
      } else window.scrollTo({ top: 0, behavior: 'auto' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialChapter, initialLocation.offset]);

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
      // Align the active chapter with scrollIntoView's actual sticky-nav
      // padding and chapter scroll margin, allowing minor font-layout shifts.
      const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const chapterMargin = current ? parseFloat(getComputedStyle(current).scrollMarginTop) || 0 : 0;
      const activeTop = Math.max(120, scrollPadding + chapterMargin + 8);
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= activeTop) current = section;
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

  const currentChapterOffset = (slug: string) => {
    if (readMode !== 'book') return 0;
    const indices = pages.flatMap((p, i) => pageContainsChapter(p, slug) ? [i] : []);
    const index = indices.findIndex(i => i === pageCursor || (isDesktopSpread && i === pageCursor + 1));
    return Math.max(0, index);
  };
  const handleToggleBookmark = (slug: string) => {
    const offset = currentChapterOffset(slug);
    if (bookmarkSlug === slug && bookmarkOffset === offset) {
      setBookmarkSlug(null);
      setBookmarkOffset(0);
      writeStoredBookmark(null);
    } else {
      setBookmarkSlug(slug);
      setBookmarkOffset(offset);
      writeStoredBookmark(offset ? `${slug}~${offset}` : slug);
    }
  };

  const handleCopyChapterLink = async (slug: string) => {
    if (typeof window === 'undefined') return;
    const offset = currentChapterOffset(slug);
    const url = `${window.location.origin}${CERITAKU_BOOK_ROUTE}#${slug}${offset ? '~' + offset : ''}`;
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
          <div data-book-audio-entry="__title__:edition" className="br-muted-ink text-center font-ea-mono text-[9px] tracking-[0.28em] uppercase">
            {CERITAKU_BOOK_META.storyPeriod} · {bookMeta.edition}
          </div>

          <div className="my-auto text-center">
            <div className="mx-auto mb-6 h-px w-10 bg-[var(--accent)]/80" />
            <h2 data-book-audio-entry="__title__:title" className="br-display-serif text-[32px] leading-[1.06] font-semibold tracking-[-0.015em] sm:text-[38px]">
              {CERITAKU_BOOK_META.title}
            </h2>
            <p data-book-audio-entry="__title__:englishTitle" className="br-prose br-muted-ink mt-2 text-[15px] italic">
              {CERITAKU_BOOK_META.englishTitle}
            </p>
            <p data-book-audio-entry="__title__:subtitle" className="br-prose br-muted-ink mx-auto mt-4 max-w-[30ch] text-[14px] leading-[1.62]">
              {bookMeta.subtitle}
            </p>
            <p data-book-audio-entry="__title__:tagline" className="br-prose br-muted-ink mx-auto mt-1.5 max-w-[32ch] text-[11.5px] leading-snug italic">{bookTagline}</p>
            <div className="br-subtle-rule mx-auto my-6 h-px w-14 border-t" />
            <p data-book-audio-entry="__title__:author" className="font-ea-mono text-[10.5px] font-semibold tracking-[0.18em] uppercase">
              {CERITAKU_BOOK_META.author}
            </p>
            <p data-book-audio-entry="__title__:location" className="br-muted-ink mt-1.5 font-ea-mono text-[9px] tracking-[0.18em] uppercase">
              {CERITAKU_BOOK_META.location} · {CERITAKU_BOOK_META.publicationYear}
            </p>
          </div>

          <div data-book-audio-entry="__title__:featuredQuote" data-book-audio-offset={-1} className="br-prose br-muted-ink mx-auto max-w-[36ch] text-center text-[13px] leading-[1.6] italic">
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
          <div className="flex flex-col items-center gap-3.5" data-testid="book-back-cover-design" data-book-audio-entry="sampul-belakang:p0">
            <span aria-hidden="true" className="flex items-center gap-2 text-current opacity-25">
              <span className="h-px w-6 bg-current" />
              <span className="h-1 w-1 rotate-45 bg-current" />
              <span className="h-px w-6 bg-current" />
            </span>
            <BackCoverQuote language={language} text={page.blocks.find(block => block.kind === 'text')?.text} />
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

        {/* Verso carries the book title; recto carries the current chapter. */}
        <div data-testid="book-running-header" className={`br-running-header relative flex shrink-0 items-center justify-between gap-2 ${page.isChapterStart || page.chapterSlug === 'daftar-isi' ? 'br-running-empty' : ''} ${side === 'single' ? 'pr-7' : ''}`}>
          {page.isChapterStart || page.chapterSlug === 'daftar-isi' ? <span /> : <>
            {side !== 'right' && <span className="br-running-title" title={CERITAKU_BOOK_META.title}>{CERITAKU_BOOK_META.title}</span>}
            {side !== 'left' && <span className="br-running-title ml-auto text-right" title={localizedChapter.title}>{localizedChapter.label}</span>}
          </>}
          {isBookmarked && <span className="shrink-0 ml-auto" title={bookStrings.saved}>★</span>}
        </div>

        {/* Fixed no-scroll literary page body (left-aligned editorial layout) */}
        <div
          data-testid={`book-page-body-${page.pageNumber}`}
          className="relative min-h-0 flex-1 overflow-hidden"
        >
          {page.isChapterStart && (
            <header data-testid="book-chapter-opener" className="br-chapter-grid-opener text-center" style={{ height: (page.headerGridLines ?? 5) * BOOK_BASELINE_PX }}>
              <p data-book-audio-entry={page.chapterSlug + ":label"} className="br-chapter-kicker text-[9px]" aria-hidden={page.chapterSlug === 'daftar-isi'}>{page.chapterSlug === 'daftar-isi' ? '\u00a0' : sentenceHeading(localizedChapter.label)}</p>
              <div className="br-chapter-title-area">
                <h2 data-book-audio-entry={page.chapterSlug + ":title"} className="br-chapter-title mx-auto max-w-[30ch] text-[24px]">{sentenceHeading(page.chapterTitle)}</h2>
                {page.chapterSubtitle && <p data-book-audio-entry={page.chapterSlug + ":subtitle"} className="br-prose br-interior-prose br-muted-ink mt-1 text-[13.5px] italic">{page.chapterSubtitle}</p>}
              </div>
              <ChapterOrnament className="mt-2" />
            </header>
          )}

          <div
            lang={language}
            className={`br-prose br-reading-text ${page.sectionType === 'chapter' ? 'br-page-chapter-prose' : ''} ${page.chapterSlug === 'daftar-isi' ? 'br-printed-contents' : 'space-y-0'} text-[14.8px] leading-[1.64] lg:text-[15.4px] lg:leading-[1.66] ${isBackCover ? 'text-center' : 'br-prose-left text-left'}`}
          >
            {page.blocks.map((block, idx) => {
              if (block.kind === 'question') {
                return (
                  <p
                    key={`${page.chapterSlug}-q-${idx}`} data-book-audio-entry={page.chapterSlug + ":p" + block.audioBlockIndex} data-book-audio-offset={block.audioOffset ?? 0}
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
                    showSeal={page.chapterSlug === 'catatan-penulis'} audioEntry={page.chapterSlug + ":p" + block.audioBlockIndex}
                    compact
                  />
                );
              }

              return (
                <p
                  key={`${page.chapterSlug}-p-${idx}`} data-book-audio-entry={page.chapterSlug + ":p" + block.audioBlockIndex} data-book-audio-offset={block.audioOffset ?? 0}
                  dir={isArabicVerse(block.text) ? 'rtl' : undefined}
                  lang={isArabicVerse(block.text) ? 'ar' : undefined}
                  className={`${block.continued ? '' : 'br-paragraph-start'} ${block.continues ? 'br-paragraph-continues' : ''} ${block.italic ? 'italic' : ''} ${
                    block.bold ? 'font-semibold' : ''
                  } ${page.chapterSlug === 'refleksi-tahunan' && /^\d{4}$/.test(block.text) ? 'br-year-heading' : ''} ${isArabicVerse(block.text) ? 'br-arabic-verse' : /^(Latin:|Transliteration:)/.test(block.text) ? 'br-verse-transliteration' : /^(Makna:|Meaning:)/.test(block.text) ? 'br-verse-meaning' : ''}`}
                >
                  {contentsText(block.text, page.chapterSlug)}
                </p>
              );
            })}

            {page.reflectionQuote && (
              <blockquote
                data-testid={`chapter-quote-${page.chapterSlug}`} data-book-audio-entry={page.chapterSlug + ":reflection"} data-book-audio-offset={-1}
                className="br-subtle-rule br-display-serif mt-0 border-t border-b py-3 text-left text-[15px] leading-[1.52] font-medium italic"
              >
                “{page.reflectionQuote}”
              </blockquote>
            )}
          </div>

        </div>

        {/* Subtle editorial folio number */}
        <div className="br-folio-number relative shrink-0 pt-2" data-testid="book-folio-number">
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
  const curlPageSize = useMemo(() => {
    const shell = stageRef.current?.querySelector<HTMLElement>('.br-book-shell');
    const width = shell?.clientWidth;
    return { width: width ? width / (isDesktopSpread ? 2 : 1) : 400, height: shell?.clientHeight || 600 };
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
          <div className="mb-5 flex flex-wrap items-center justify-end gap-2 sm:mb-6">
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

              <button type="button"
                data-book-audio-section={chapter.slug}
                data-book-audio-title={chapter.title}
                data-testid={`book-scroll-audio-${chapter.slug}`}
                aria-pressed="false"
                aria-label={`${language === 'id' ? 'Putar audio' : 'Play audio'}: ${chapter.title}`}
                onClick={() => window.dispatchEvent(new CustomEvent('book-audio:chapter-play', {detail:{slug:chapter.slug}}))}
                className="book-audio-section-button liquid-glass-pill-btn inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[10.5px] font-semibold tracking-[0.06em] uppercase transition-colors text-[var(--text-muted)] hover:text-[var(--text-ink)]">
                <span data-book-audio-section-icon aria-hidden="true" />
                <span data-book-audio-section-label>{language === 'id' ? 'Putar audio' : 'Play audio'}</span>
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

          <div className="br-chapter-grid-opener text-center" style={{ height: 6 * BOOK_BASELINE_PX }}>
            <p data-book-audio-entry={chapter.slug + ":label"} className="br-chapter-kicker text-[9px]" aria-hidden={chapter.slug === 'daftar-isi'}>{chapter.slug === 'daftar-isi' ? '\u00a0' : sentenceHeading(localized.label)}</p>
            <div className="br-chapter-title-area">
              <h2 data-book-audio-entry={chapter.slug + ":title"} className="br-chapter-title mx-auto max-w-[30ch] text-center text-[24px] text-[var(--text-ink)]">{sentenceHeading(chapter.title)}</h2>
              {chapter.subtitle && <p data-book-audio-entry={chapter.slug + ":subtitle"} className="br-prose br-interior-prose mt-1 text-center text-[13.5px] italic text-[var(--text-muted)]">{chapter.subtitle}</p>}
            </div>
            <ChapterOrnament className="mt-2" />
          </div>
        </header>

        <div
          lang={language}
          className={`br-prose br-reading-text ${chapter.slug === 'kata-yang-kupegang' ? 'br-scroll-maxims' : ''} ${chapter.slug === 'daftar-isi' ? 'br-printed-contents' : 'space-y-4 sm:space-y-5'} text-[17px] leading-[1.75] sm:text-[17.5px] sm:leading-[1.82] text-[var(--text-ink)] ${isBackCover ? 'text-center' : 'br-prose-left text-left'}`}
        >
          {chapter.paragraphs.map((block, idx) => {
            if (block.kind === 'question') {
              return (
                <p
                  key={`${chapter.slug}-q-${idx}`} data-book-audio-entry={chapter.slug + ":p" + idx} data-book-audio-offset={0}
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
                  showSeal={chapter.slug === 'catatan-penulis'} audioEntry={chapter.slug + ":p" + idx}
                />
              );
            }

            return (
              <p
                key={`${chapter.slug}-p-${idx}`} data-book-audio-entry={chapter.slug + ":p" + idx} data-book-audio-offset={0}
                dir={isArabicVerse(block.text) ? 'rtl' : undefined}
                lang={isArabicVerse(block.text) ? 'ar' : undefined}
                className={`br-paragraph-start ${block.italic ? 'italic' : ''} ${
                  block.bold ? 'font-semibold' : ''
                } ${chapter.slug === 'refleksi-tahunan' && /^\d{4}$/.test(block.text) ? 'br-year-heading' : ''} ${isArabicVerse(block.text) ? 'br-arabic-verse' : /^(Latin:|Transliteration:)/.test(block.text) ? 'br-verse-transliteration' : /^(Makna:|Meaning:)/.test(block.text) ? 'br-verse-meaning' : ''}`}
              >
                {contentsText(block.text, chapter.slug)}
              </p>
            );
          })}
        </div>

        {chapter.reflectionQuote && (
          <blockquote
            data-testid={`chapter-quote-${chapter.slug}`} data-book-audio-entry={chapter.slug + ":reflection"} data-book-audio-offset={-1}
            className="br-reading-text mt-5 border-t border-b border-[var(--border-line)] py-6 text-left text-[20px] leading-[1.58] font-medium italic text-[var(--text-ink)] sm:text-[22px]"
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
                  {sentenceHeading(localized.label)}
                </span>
                <span className="block truncate">{sentenceHeading(localized.title)}</span>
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
    <aside data-testid="book-reader-sidebar" className="br-no-print hidden min-h-0 min-w-0 self-stretch lg:col-span-3 lg:block">
      <div className={`mx-auto flex w-full min-h-0 flex-col gap-4 px-1 ${readMode === 'book' ? 'h-full max-h-[calc(100dvh-100px)] py-5' : 'sticky top-20 max-h-[calc(100dvh-110px)]'}`}>
        <div className="flex items-center gap-2.5">
          <div className="w-9 shrink-0 overflow-hidden rounded-[3px] shadow-sm">
            <CeritakuBookCover compact />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-ea-display text-[15px] font-semibold leading-snug text-[var(--text-ink)]">
              {CERITAKU_BOOK_META.title}
            </p>
            <p className="mt-1 text-[11px] tabular-nums text-[var(--text-muted)]">
              <span data-book-sidebar-contents-label>{bookStrings.toc}</span>
              <span data-book-sidebar-audio-label>Audiobook</span>
            </p>
          </div>
          <button
            type="button"
            data-testid={`copy-link-${activeSlug}`}
            title={bookStrings.copyChapterLinkAria}
            aria-label={bookStrings.copyChapterLinkAria}
            onClick={() => void handleCopyChapterLink(activeSlug)}
            className="liquid-glass-pill-btn grid h-8 w-8 shrink-0 place-items-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-ink)]"
          >
            {copiedChapterSlug === activeSlug ? <Check className="h-3.5 w-3.5 text-[#15803d]" /> : <Link2 className="h-3.5 w-3.5" />}
          </button>
        </div>

        <nav aria-label={bookStrings.toc} data-testid="book-toc-desktop" className="flex min-h-0 flex-1 flex-col border-y border-[var(--border-line)] py-2">
          <div ref={sidebarTocRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {chapters.map((ch) => {
              const active = ch.slug === activeSlug;
              const localized = getReaderChapterLabel(ch.slug, language, ch.label, ch.title);
              return (
                <button
                  key={ch.slug}
                  type="button"
                  data-testid={`toc-link-${ch.slug}`}
                  aria-current={active ? 'location' : undefined}
                  onClick={() => selectChapter(ch.slug)}
                  className={`flex w-full min-w-0 items-center justify-between gap-2 rounded-r-md border-l-2 px-3 py-2 text-left transition-colors ${active ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-ink)]' : 'border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-ink)]'}`}
                >
                  <span className="min-w-0">
                    <span className="block text-[10px] leading-snug opacity-75">{sentenceHeading(localized.label)}</span>
                    <span className={`block break-words text-[12px] leading-snug ${active ? 'font-semibold' : 'font-normal'}`}>{sentenceHeading(localized.title)}</span>
                  </span>
                  {bookmarkSlug === ch.slug && <Bookmark className="h-3 w-3 shrink-0 fill-current text-[var(--accent-text)]" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </nav>
        <div data-testid="book-audio-desktop-mount" className="book-audio-desktop-mount" />
        {readMode === 'book' && isDesktopSpread && (
          <div className="flex items-center justify-between gap-2">
            <button type="button" data-testid="book-prev-chapter" aria-label={bookStrings.previous} title={bookStrings.previous}
              disabled={!canTurnPrev} onClick={() => turnPage('prev')}
              className="liquid-glass-pill-btn grid h-9 w-9 shrink-0 place-items-center rounded-full text-[var(--text-ink)] transition-colors hover:text-[var(--accent-text)] disabled:opacity-30">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span data-testid="book-page-indicator" className="text-[12px] font-normal tabular-nums text-[var(--text-muted)]">
              {pageCursor + 1}{pageCursor + 1 < totalPages ? `–${pageCursor + 2}` : ''} / {totalPages}
            </span>
            <button type="button" data-testid="book-next-chapter" aria-label={bookStrings.next} title={bookStrings.next}
              disabled={!canTurnNext} onClick={() => turnPage('next')}
              className="liquid-glass-pill-btn grid h-9 w-9 shrink-0 place-items-center rounded-full text-[var(--text-ink)] transition-colors hover:text-[var(--accent-text)] disabled:opacity-30">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );

  return (
    <div
      data-testid="book-reader-page"
      data-book-audio-chapter={activeSlug}
      data-book-audio-mode={readMode}
      data-book-audio-flipping={flipState ? "true" : "false"}
      data-book-audio-intro={showIntro ? "true" : "false"}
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
          <a
            data-testid="book-back-to-archive"
            href="/#journal"
            className="liquid-glass-pill-btn inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-[10.5px] font-semibold tracking-[0.06em] text-[var(--text-ink)] uppercase transition-colors hover:text-[var(--accent-text)] sm:px-3.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{bookStrings.backToArchive}</span>
            <span className="sm:hidden">{bookStrings.archiveShort}</span>
          </a>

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
                          const translatedPages = paginateBook(getManagedBookChapters(nextLanguage, manager.rows), isDesktopSpread, roomyFront, narrowMobile, readerViewportHeight, readerViewportWidth, nextLanguage, leafMetrics);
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

            <button type="button" data-testid="book-audio-toggle" aria-expanded="false"
              aria-label={language === 'id' ? 'Pengaturan audiobook' : 'Audiobook settings'}
              title={language === 'id' ? 'Dengarkan buku' : 'Listen to book'}
              onClick={() => window.dispatchEvent(new CustomEvent('book-audio:toggle'))}
              className="liquid-glass-pill-btn grid h-9 w-9 place-items-center rounded-full text-[var(--text-ink)] hover:text-[var(--accent-text)]">
              <svg viewBox="0 0 24 24" width={17} height={17} fill="none" stroke="currentColor" strokeWidth={1.8}
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 14v-2a9 9 0 0 1 18 0v2M3 14a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm18 0a2 2 0 0 0-2-2h-1a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2z"/>
              </svg>
            </button>

            {!showIntro && (
              <>
                {<button
                  type="button"
                  data-testid="book-fullscreen-toggle"
                  onClick={() => void toggleFocusReading()}
                  aria-pressed={focusReading}
                  aria-label={language === 'id' ? (focusReading ? 'Keluar layar penuh' : 'Layar penuh') : (focusReading ? 'Exit fullscreen' : 'Fullscreen')}
                  title={language === 'id' ? (focusReading ? 'Keluar layar penuh' : 'Layar penuh') : (focusReading ? 'Exit fullscreen' : 'Fullscreen')}
                  className="liquid-glass-pill-btn grid h-9 w-9 place-items-center rounded-full text-[var(--text-ink)] hover:text-[var(--accent-text)] disabled:opacity-40"
                  disabled={!document.fullscreenEnabled}
                >
                  {focusReading ? <Minimize2 className="h-4 w-4" aria-hidden="true" /> : <Maximize2 className="h-4 w-4" aria-hidden="true" />}
                </button>}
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
        <div data-testid="book-audio-inline-mount" className="book-audio-inline-mount" />
      </header>

      {/* Mobile Paginated Table of Contents Drawer (ZERO inner scrollbar) */}
      {!showIntro && tocOpenMobile && (
        <div
          data-testid="book-toc-mobile-drawer"
          className="border-b border-[var(--border-line)] bg-[var(--bg-surface)] px-4 py-4 lg:hidden"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="font-ea-mono text-[10px] font-semibold tracking-[0.16em] text-[var(--text-muted)] uppercase">
              {bookStrings.toc}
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
              <p className="br-prose mt-1 max-w-[52ch] text-xs leading-snug text-[var(--text-muted)]">{bookTagline}</p>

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
                    onClick={() => selectChapter(bookmarkedChapter.slug, { switchToBook: true, pageOffset: bookmarkOffset })}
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
                      {bookStrings.toc}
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
                              {sentenceHeading(localized.label)}
                            </span>
                            <span className="block break-words text-[12.5px] font-medium leading-snug text-[var(--text-ink)] group-hover:text-[var(--accent-text)]">
                              {sentenceHeading(localized.title)}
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
                  aria-pressed={bookmarkSlug === activeSlug && bookmarkOffset === currentChapterOffset(activeSlug)}
                  aria-label={
                    bookmarkSlug === activeSlug && bookmarkOffset === currentChapterOffset(activeSlug)
                      ? bookStrings.removeBookmarkAria
                      : bookStrings.addBookmarkAria
                  }
                  onClick={() => handleToggleBookmark(activeSlug)}
                  className={`br-ribbon absolute top-0 z-30 h-10 w-3.5 cursor-pointer transition-transform duration-200 hover:translate-y-0.5 ${
                    isDesktopSpread ? 'left-1/2 -translate-x-1/2' : 'right-3'
                  } ${
                    bookmarkSlug === activeSlug && bookmarkOffset === currentChapterOffset(activeSlug)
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
                        width={curlPageSize.width}
                        height={curlPageSize.height}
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
                        width={curlPageSize.width}
                        height={curlPageSize.height}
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
                <a
                  data-testid="book-back-to-archive-footer"
                  href="/#journal"
                  className="liquid-glass-pill-btn inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-[12px] font-semibold tracking-[0.08em] text-[var(--text-ink)] uppercase hover:text-[var(--accent-text)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{bookStrings.backToArchive}</span>
                </a>
              </div>
            </div>
          </main>
        </div>
      )}
    </div>
  );
}
