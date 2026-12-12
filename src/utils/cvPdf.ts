import fontkit from '@pdf-lib/fontkit';
import {
  PDFArray,
  PDFDocument,
  PDFName,
  PDFString,
  rgb,
  type PDFFont,
  type PDFPage
} from 'pdf-lib';
import type { CvDocumentData, CvSectionKey } from '@/src/data/cvBuilder';
import type { CvTemplateId, SupportedLanguage } from '@/src/utils/portfolio';

export type FontBytesLoader = (fontFileName: string) => Promise<Uint8Array>;

// A4 portrait dimensions in pt (210mm × 297mm)
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
// 17mm horizontal & vertical margins (~48pt, strictly within 16-18 mm spec)
const MARGIN_X = 48.2;
const MARGIN_TOP = 46;
const MARGIN_BOTTOM = 45;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

const INK_BLACK = rgb(0.08, 0.08, 0.08);
const INK_BODY = rgb(0.16, 0.16, 0.16);
const INK_SECONDARY = rgb(0.28, 0.28, 0.28);
const INK_MUTED = rgb(0.4, 0.4, 0.4);
const RULE_DARK = rgb(0.14, 0.14, 0.14);
const RULE_LIGHT = rgb(0.76, 0.76, 0.76);
const LINK_INK = rgb(0.12, 0.24, 0.42);

// Portfolio theme palette for the Editorial ATS template (keeps white printable page)
const ACCENT_VERMILION = rgb(0.886, 0.239, 0.125);
const OBSIDIAN_INK = rgb(0.078, 0.071, 0.063);
const WARM_CREAM_BG = rgb(0.98, 0.973, 0.957);
const WARM_RULE = rgb(0.867, 0.839, 0.796);
const WARM_MUTED = rgb(0.31, 0.282, 0.251);

const fontBytesCache = new Map<string, Promise<Uint8Array>>();

export async function defaultBrowserFontLoader(fontFileName: string): Promise<Uint8Array> {
  let cached = fontBytesCache.get(fontFileName);
  if (!cached) {
    cached = fetch(`/fonts/${fontFileName}`).then(async (res) => {
      if (!res.ok) {
        throw new Error(`Failed to load PDF font ${fontFileName} (${res.status})`);
      }
      return new Uint8Array(await res.arrayBuffer());
    });
    fontBytesCache.set(fontFileName, cached);
  }
  return cached;
}

function getCjkFontFile(language: SupportedLanguage): string | null {
  switch (language) {
    case 'zh-CN':
      return 'NotoSansSC.ttf';
    case 'ja':
      return 'NotoSansJP.ttf';
    case 'ko':
      return 'NotoSansKR.ttf';
    default:
      return null;
  }
}

type FontVariant = 'regular' | 'bold' | 'italic';

interface FontRig {
  regular: PDFFont;
  bold: PDFFont;
  italic: PDFFont;
  cjk: PDFFont | null;
  canEncode: (font: PDFFont, ch: string) => boolean;
}

function createFontRig(
  regular: PDFFont,
  bold: PDFFont,
  italic: PDFFont,
  cjk: PDFFont | null
): FontRig {
  const supportCache = new WeakMap<PDFFont, Map<string, boolean>>();

  const canEncode = (font: PDFFont, ch: string): boolean => {
    let cache = supportCache.get(font);
    if (!cache) {
      cache = new Map();
      supportCache.set(font, cache);
    }
    const known = cache.get(ch);
    if (known !== undefined) return known;
    try {
      const cp = ch.codePointAt(0);
      const fkFont = (font as unknown as {
        embedder?: { font?: { glyphForCodePoint?: (codePoint: number) => { id?: number } | null } };
      }).embedder?.font;
      if (cp !== undefined && fkFont && typeof fkFont.glyphForCodePoint === 'function') {
        const glyph = fkFont.glyphForCodePoint(cp);
        if (!glyph || !glyph.id || glyph.id <= 0) {
          cache.set(ch, false);
          return false;
        }
      }
      font.encodeText(ch);
      cache.set(ch, true);
      return true;
    } catch {
      cache.set(ch, false);
      return false;
    }
  };

  return { regular, bold, italic, cjk, canEncode };
}

function isPreferCjkChar(ch: string): boolean {
  const cp = ch.codePointAt(0) ?? 0;
  return (
    (cp >= 0x1100 && cp <= 0x11ff) || // Hangul Jamo
    (cp >= 0x2e80 && cp <= 0x9fff) || // CJK Radicals, Symbols, Kana, Unified Ideographs
    (cp >= 0xa960 && cp <= 0xa97f) || // Hangul Jamo Extended-A
    (cp >= 0xac00 && cp <= 0xd7ff) || // Hangul Syllables
    (cp >= 0xf900 && cp <= 0xfaff) || // CJK Compatibility Ideographs
    (cp >= 0xff00 && cp <= 0xffef) // Halfwidth and Fullwidth Forms
  );
}

interface TextSegment {
  text: string;
  font: PDFFont;
}

function segmentText(text: string, variant: FontVariant, rig: FontRig): TextSegment[] {
  const primaryLatin =
    variant === 'bold' ? rig.bold : variant === 'italic' ? rig.italic : rig.regular;
  const segments: TextSegment[] = [];

  for (const ch of text) {
    let chosen: PDFFont;
    if (rig.cjk && isPreferCjkChar(ch) && rig.canEncode(rig.cjk, ch)) {
      chosen = rig.cjk;
    } else if (rig.canEncode(primaryLatin, ch)) {
      chosen = primaryLatin;
    } else if (rig.cjk && rig.canEncode(rig.cjk, ch)) {
      chosen = rig.cjk;
    } else if (rig.canEncode(rig.regular, ch)) {
      chosen = rig.regular;
    } else {
      chosen = primaryLatin;
    }

    const last = segments[segments.length - 1];
    if (last && last.font === chosen) {
      last.text += ch;
    } else {
      segments.push({ text: ch, font: chosen });
    }
  }

  return segments;
}

function measureTextWidth(
  text: string,
  size: number,
  variant: FontVariant,
  rig: FontRig
): number {
  const segments = segmentText(text, variant, rig);
  let width = 0;
  for (const seg of segments) {
    width += seg.font.widthOfTextAtSize(seg.text, size);
  }
  return width;
}

function tokenizeForWrap(text: string): string[] {
  const tokens: string[] = [];
  let buffer = '';

  const flush = () => {
    if (buffer) {
      tokens.push(buffer);
      buffer = '';
    }
  };

  for (const ch of text) {
    if (ch === ' ' || ch === '\t') {
      flush();
      tokens.push(' ');
    } else if (isPreferCjkChar(ch)) {
      flush();
      tokens.push(ch);
    } else {
      buffer += ch;
    }
  }
  flush();
  return tokens;
}

function wrapText(
  text: string,
  maxWidth: number,
  size: number,
  variant: FontVariant,
  rig: FontRig
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }

    const tokens = tokenizeForWrap(trimmed);
    let currentLine = '';

    for (const token of tokens) {
      if (token === ' ' && currentLine.length === 0) continue;

      const candidate = currentLine + token;
      if (measureTextWidth(candidate, size, variant, rig) <= maxWidth) {
        currentLine = candidate;
        continue;
      }

      if (currentLine.trim().length > 0) {
        lines.push(currentLine.trimEnd());
        currentLine = token === ' ' ? '' : token;
      } else {
        // Single long token (e.g. URL): break cleanly by character
        let chunk = '';
        for (const ch of token) {
          if (measureTextWidth(chunk + ch, size, variant, rig) <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        currentLine = chunk;
      }
    }

    if (currentLine.trim().length > 0) {
      lines.push(currentLine.trimEnd());
    }
  }

  return lines;
}

function addUriAnnotation(
  doc: PDFDocument,
  page: PDFPage,
  x: number,
  y: number,
  width: number,
  height: number,
  uri: string
) {
  if (
    !uri ||
    (!uri.startsWith('https://') && !uri.startsWith('http://') && !uri.startsWith('mailto:'))
  ) {
    return;
  }
  const annotation = doc.context.obj({
    Type: 'Annot',
    Subtype: 'Link',
    Rect: [x, y, x + width, y + height],
    Border: [0, 0, 0],
    A: {
      Type: 'Action',
      S: 'URI',
      URI: PDFString.of(uri)
    }
  });
  const annotsKey = PDFName.of('Annots');
  const existing = page.node.lookupMaybe(annotsKey, PDFArray);
  if (existing) {
    existing.push(annotation);
  } else {
    page.node.set(annotsKey, doc.context.obj([annotation]));
  }
}

interface TemplateTypographyConfig {
  bodySize: number;
  bodyLeading: number;
  headingSize: number;
  subHeadingSize: number;
  nameSize: number;
  sectionGapBefore: number;
  sectionGapAfter: number;
  entryGap: number;
}

function getTemplateConfig(template: CvTemplateId): TemplateTypographyConfig {
  switch (template) {
    case 'harvard':
      return {
        bodySize: 10.6,
        bodyLeading: 14.5,
        headingSize: 11.2,
        subHeadingSize: 10.8,
        nameSize: 18,
        sectionGapBefore: 12,
        sectionGapAfter: 16,
        entryGap: 7.5
      };
    case 'columbia':
      return {
        bodySize: 10.5,
        bodyLeading: 14.6,
        headingSize: 11,
        subHeadingSize: 10.8,
        nameSize: 18.5,
        sectionGapBefore: 12.5,
        sectionGapAfter: 16,
        entryGap: 10
      };
    case 'editorial':
      return {
        bodySize: 10.6,
        bodyLeading: 14.8,
        headingSize: 11,
        subHeadingSize: 10.8,
        nameSize: 19,
        sectionGapBefore: 12.5,
        sectionGapAfter: 16,
        entryGap: 9
      };
    case 'calpoly':
    default:
      return {
        bodySize: 10.5,
        bodyLeading: 14.5,
        headingSize: 11,
        subHeadingSize: 10.8,
        nameSize: 18.5,
        sectionGapBefore: 12,
        sectionGapAfter: 16,
        entryGap: 8.5
      };
  }
}

export async function generateCvPdf(
  cvDoc: CvDocumentData,
  loadFontBytes: FontBytesLoader = defaultBrowserFontLoader
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(`${cvDoc.fullName} - ${cvDoc.templateName} CV (${cvDoc.language.toUpperCase()})`);
  doc.setAuthor(cvDoc.fullName);
  doc.setSubject(`${cvDoc.roleSubtitle} · ${cvDoc.templateName}`);

  const isSerif = cvDoc.template === 'harvard';
  const cjkFile = getCjkFontFile(cvDoc.language);

  const [regularBytes, boldBytes, italicBytes, cjkBytes] = await Promise.all([
    loadFontBytes(isSerif ? 'LiberationSerif-Regular.ttf' : 'NotoSans-Regular.ttf'),
    loadFontBytes(isSerif ? 'LiberationSerif-Bold.ttf' : 'NotoSans-Bold.ttf'),
    isSerif
      ? loadFontBytes('LiberationSerif-Italic.ttf')
      : loadFontBytes('NotoSans-Regular.ttf'),
    cjkFile ? loadFontBytes(cjkFile) : Promise.resolve(null)
  ]);

  const regularFont = await doc.embedFont(regularBytes, { subset: true });
  const boldFont = await doc.embedFont(boldBytes, { subset: true });
  const italicFont = isSerif
    ? await doc.embedFont(italicBytes, { subset: true })
    : regularFont;
  // CJK fonts (NotoSansSC/JP/KR, 17k-30k glyphs) hit @pdf-lib/fontkit subsetter glyph corruption;
  // embed full CJK font tables (subset: false) so every Chinese, Japanese, and Korean glyph renders intact.
  const cjkFont = cjkBytes ? await doc.embedFont(cjkBytes, { subset: false }) : null;
  const rig = createFontRig(regularFont, boldFont, italicFont, cjkFont);
  const cfg = getTemplateConfig(cvDoc.template);

  const isEditorial = cvDoc.template === 'editorial';
  const primaryInk = isEditorial ? OBSIDIAN_INK : INK_BLACK;
  const secondaryInk = isEditorial ? WARM_MUTED : INK_SECONDARY;
  const bulletColor = isEditorial ? ACCENT_VERMILION : INK_BLACK;

  const drawEditorialPageTopBar = (targetPage: PDFPage) => {
    if (!isEditorial) return;
    targetPage.drawRectangle({
      x: 0,
      y: PAGE_HEIGHT - 4.5,
      width: PAGE_WIDTH,
      height: 4.5,
      color: ACCENT_VERMILION
    });
  };

  let page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  drawEditorialPageTopBar(page);
  let cursorY = PAGE_HEIGHT - (isEditorial ? MARGIN_TOP + 4 : MARGIN_TOP);

  const startNewPage = () => {
    page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    drawEditorialPageTopBar(page);
    cursorY = PAGE_HEIGHT - (isEditorial ? MARGIN_TOP + 4 : MARGIN_TOP);
  };

  const ensureSpace = (neededHeight: number) => {
    if (cursorY - neededHeight < MARGIN_BOTTOM) {
      startNewPage();
    }
  };

  const drawTextRunOnPage = (
    targetPage: PDFPage,
    text: string,
    x: number,
    y: number,
    size: number,
    variant: FontVariant = 'regular',
    color = INK_BODY
  ): number => {
    const segments = segmentText(text, variant, rig);
    let drawX = x;
    for (const seg of segments) {
      targetPage.drawText(seg.text, {
        x: drawX,
        y,
        size,
        font: seg.font,
        color
      });
      drawX += seg.font.widthOfTextAtSize(seg.text, size);
    }
    return drawX - x;
  };

  const drawTextRun = (
    text: string,
    x: number,
    y: number,
    size: number,
    variant: FontVariant = 'regular',
    color = INK_BODY
  ): number => drawTextRunOnPage(page, text, x, y, size, variant, color);

  const drawParagraph = (
    text: string,
    options: {
      x?: number;
      maxWidth?: number;
      size?: number;
      lineHeight?: number;
      variant?: FontVariant;
      color?: ReturnType<typeof rgb>;
      linkHref?: string;
      centered?: boolean;
    } = {}
  ) => {
    const size = options.size ?? cfg.bodySize;
    const lineHeight = options.lineHeight ?? cfg.bodyLeading;
    const variant = options.variant ?? 'regular';
    const color = options.color ?? INK_BODY;
    const x = options.x ?? MARGIN_X;
    const maxWidth = options.maxWidth ?? CONTENT_WIDTH;

    const lines = wrapText(text, maxWidth, size, variant, rig);
    for (const line of lines) {
      ensureSpace(lineHeight + 2);
      if (line.length > 0) {
        const lineWidth = measureTextWidth(line, size, variant, rig);
        const drawX = options.centered ? MARGIN_X + (CONTENT_WIDTH - lineWidth) / 2 : x;
        const renderedWidth = drawTextRun(line, drawX, cursorY, size, variant, color);
        if (options.linkHref) {
          addUriAnnotation(
            doc,
            page,
            drawX,
            cursorY - 2,
            renderedWidth,
            size + 3,
            options.linkHref
          );
        }
      }
      cursorY -= lineHeight;
    }
  };

  const drawBulletLine = (text: string, size = cfg.bodySize, lineHeight = cfg.bodyLeading) => {
    const bulletChar = '•';
    const bulletIndent = 11;
    const textWidth = CONTENT_WIDTH - bulletIndent;
    const lines = wrapText(text, textWidth, size, 'regular', rig);

    // Keep at least first 2 lines of a bullet together so bullet glyph isn't detached
    ensureSpace(Math.min(lines.length, 2) * lineHeight + 2);

    lines.forEach((line, idx) => {
      if (idx > 0) ensureSpace(lineHeight + 2);
      if (idx === 0) {
        drawTextRun(bulletChar, MARGIN_X + 1, cursorY, size, 'bold', bulletColor);
      }
      if (line.length > 0) {
        drawTextRun(line, MARGIN_X + bulletIndent, cursorY, size, 'regular', INK_BODY);
      }
      cursorY -= lineHeight;
    });
  };

  // Renders left title + right period on the same line when comfortably fitting;
  // automatically wraps period onto the next line if long text would cause collision.
  const measureTitleAndDateHeight = (
    leftText: string,
    rightText: string,
    leftSize: number,
    rightSize: number
  ): number => {
    const leftWidth = measureTextWidth(leftText, leftSize, 'bold', rig);
    const rightWidth = measureTextWidth(rightText, rightSize, 'bold', rig);
    const fitsSameLine = leftWidth + 16 + rightWidth <= CONTENT_WIDTH;
    if (fitsSameLine) {
      return Math.max(leftSize, rightSize) + 3.5;
    }
    const leftLines = wrapText(leftText, CONTENT_WIDTH, leftSize, 'bold', rig);
    return leftLines.length * (leftSize * 1.32) + rightSize * 1.35;
  };

  const drawTitleAndDateRow = (
    leftText: string,
    rightText: string,
    leftSize: number,
    rightSize: number,
    leftColor = INK_BLACK,
    rightColor = INK_SECONDARY
  ) => {
    const leftWidth = measureTextWidth(leftText, leftSize, 'bold', rig);
    const rightWidth = measureTextWidth(rightText, rightSize, 'bold', rig);
    const fitsSameLine = leftWidth + 16 + rightWidth <= CONTENT_WIDTH;

    if (fitsSameLine) {
      ensureSpace(leftSize + 5);
      drawTextRun(leftText, MARGIN_X, cursorY, leftSize, 'bold', leftColor);
      drawTextRun(
        rightText,
        PAGE_WIDTH - MARGIN_X - rightWidth,
        cursorY,
        rightSize,
        cvDoc.template === 'harvard' ? 'regular' : 'bold',
        rightColor
      );
      cursorY -= leftSize * 1.32;
    } else {
      drawParagraph(leftText, {
        size: leftSize,
        lineHeight: leftSize * 1.32,
        variant: 'bold',
        color: leftColor
      });
      drawParagraph(rightText, {
        size: rightSize,
        lineHeight: rightSize * 1.32,
        variant: cvDoc.template === 'harvard' ? 'regular' : 'bold',
        color: rightColor
      });
    }
  };

  const SECTION_HEADING_HEIGHT = cfg.sectionGapBefore + 17 + cfg.sectionGapAfter;

  const drawSectionHeading = (title: string, minFirstEntryHeight: number) => {
    // Critical keep-with-next rule: keep heading + first entry + opening description together
    ensureSpace(SECTION_HEADING_HEIGHT + minFirstEntryHeight);
    cursorY -= cfg.sectionGapBefore;

    if (cvDoc.template === 'harvard') {
      drawTextRun(title.toUpperCase(), MARGIN_X, cursorY, cfg.headingSize, 'bold', INK_BLACK);
      cursorY -= 5;
      page.drawLine({
        start: { x: MARGIN_X, y: cursorY },
        end: { x: PAGE_WIDTH - MARGIN_X, y: cursorY },
        thickness: 0.9,
        color: RULE_DARK
      });
    } else if (cvDoc.template === 'columbia') {
      drawTextRun(title.toUpperCase(), MARGIN_X, cursorY, cfg.headingSize, 'bold', INK_BLACK);
      cursorY -= 5.5;
      page.drawLine({
        start: { x: MARGIN_X, y: cursorY },
        end: { x: PAGE_WIDTH - MARGIN_X, y: cursorY },
        thickness: 0.75,
        color: RULE_LIGHT
      });
    } else if (cvDoc.template === 'editorial') {
      page.drawRectangle({
        x: MARGIN_X,
        y: cursorY + 1.5,
        width: 5.5,
        height: 5.5,
        color: ACCENT_VERMILION
      });
      drawTextRun(
        title.toUpperCase(),
        MARGIN_X + 10.5,
        cursorY,
        cfg.headingSize,
        'bold',
        OBSIDIAN_INK
      );
      cursorY -= 5.5;
      page.drawLine({
        start: { x: MARGIN_X, y: cursorY },
        end: { x: PAGE_WIDTH - MARGIN_X, y: cursorY },
        thickness: 0.85,
        color: WARM_RULE
      });
      page.drawLine({
        start: { x: MARGIN_X, y: cursorY },
        end: { x: MARGIN_X + 34, y: cursorY },
        thickness: 1.7,
        color: ACCENT_VERMILION
      });
    } else {
      // Cal Poly Engineering: square engineering marker + crisp bold heading
      page.drawRectangle({
        x: MARGIN_X,
        y: cursorY + 1.5,
        width: 5.5,
        height: 5.5,
        color: RULE_DARK
      });
      drawTextRun(
        title.toUpperCase(),
        MARGIN_X + 10.5,
        cursorY,
        cfg.headingSize,
        'bold',
        INK_BLACK
      );
      cursorY -= 5.5;
      page.drawLine({
        start: { x: MARGIN_X, y: cursorY },
        end: { x: PAGE_WIDTH - MARGIN_X, y: cursorY },
        thickness: 1.0,
        color: RULE_DARK
      });
    }

    cursorY -= cfg.sectionGapAfter;
  };

  // Helper to draw inline clickable link rows (either centered for Harvard or left-aligned)
  const drawHeaderLinksInline = (
    items: Array<{ text: string; href?: string }>,
    centered: boolean,
    size = 9.4
  ) => {
    const separator = '  ·  ';
    const sepWidth = measureTextWidth(separator, size, 'regular', rig);

    // Build wrapped rows of items
    const rows: Array<Array<{ text: string; width: number; href?: string }>> = [];
    let currentRow: Array<{ text: string; width: number; href?: string }> = [];
    let currentWidth = 0;

    for (const item of items) {
      const w = measureTextWidth(item.text, size, 'regular', rig);
      const extra = currentRow.length > 0 ? sepWidth + w : w;
      if (currentWidth + extra <= CONTENT_WIDTH || currentRow.length === 0) {
        currentRow.push({ text: item.text, width: w, href: item.href });
        currentWidth += extra;
      } else {
        rows.push(currentRow);
        currentRow = [{ text: item.text, width: w, href: item.href }];
        currentWidth = w;
      }
    }
    if (currentRow.length > 0) rows.push(currentRow);

    for (const row of rows) {
      ensureSpace(13);
      const totalRowWidth =
        row.reduce((acc, item) => acc + item.width, 0) +
        Math.max(0, row.length - 1) * sepWidth;
      let drawX = centered ? MARGIN_X + (CONTENT_WIDTH - totalRowWidth) / 2 : MARGIN_X;

      row.forEach((item, idx) => {
        if (idx > 0) {
          drawX += drawTextRun(separator, drawX, cursorY, size, 'regular', INK_MUTED);
        }
        const drawnW = drawTextRun(
          item.text,
          drawX,
          cursorY,
          size,
          'regular',
          item.href ? INK_BLACK : INK_SECONDARY
        );
        if (item.href) {
          addUriAnnotation(doc, page, drawX, cursorY - 2, drawnW, size + 3, item.href);
        }
        drawX += drawnW;
      });
      cursorY -= 13;
    }
  };

  // ========================
  // 1. HEADER (Name, Address, Email & Phone Only)
  // ========================
  const contactItems = [
    { text: cvDoc.email, href: `mailto:${cvDoc.email}` },
    { text: cvDoc.phone, href: `tel:${cvDoc.phone.replace(/\s+/g, '')}` }
  ];

  if (cvDoc.template === 'harvard') {
    drawParagraph(cvDoc.fullName, {
      size: cfg.nameSize,
      lineHeight: cfg.nameSize * 1.15,
      variant: 'bold',
      color: INK_BLACK,
      centered: true
    });
    drawParagraph(cvDoc.roleSubtitle, {
      size: 10.8,
      lineHeight: 14,
      variant: 'italic',
      color: INK_SECONDARY,
      centered: true
    });

    drawParagraph(cvDoc.address, {
      size: 9.3,
      lineHeight: 13,
      variant: 'regular',
      color: INK_SECONDARY,
      centered: true
    });
    drawHeaderLinksInline(contactItems, true, 9.3);
    cursorY -= 2;
    page.drawLine({
      start: { x: MARGIN_X, y: cursorY },
      end: { x: PAGE_WIDTH - MARGIN_X, y: cursorY },
      thickness: 1.1,
      color: RULE_DARK
    });
    cursorY -= 4;
  } else if (cvDoc.template === 'columbia') {
    drawParagraph(cvDoc.fullName, {
      size: cfg.nameSize,
      lineHeight: cfg.nameSize * 1.14,
      variant: 'bold',
      color: INK_BLACK,
      centered: false
    });
    drawParagraph(cvDoc.roleSubtitle, {
      size: 10.6,
      lineHeight: 14,
      variant: 'regular',
      color: INK_SECONDARY,
      centered: false
    });

    drawParagraph(cvDoc.address, {
      size: 9.3,
      lineHeight: 13,
      variant: 'regular',
      color: INK_SECONDARY,
      centered: false
    });
    drawHeaderLinksInline(contactItems, false, 9.3);
    cursorY -= 3;
    page.drawLine({
      start: { x: MARGIN_X, y: cursorY },
      end: { x: PAGE_WIDTH - MARGIN_X, y: cursorY },
      thickness: 1.2,
      color: RULE_DARK
    });
    cursorY -= 4;
  } else if (cvDoc.template === 'editorial') {
    drawParagraph(cvDoc.fullName, {
      size: cfg.nameSize,
      lineHeight: cfg.nameSize * 1.14,
      variant: 'bold',
      color: OBSIDIAN_INK,
      centered: false
    });
    drawParagraph(cvDoc.roleSubtitle, {
      size: 10.8,
      lineHeight: 14.5,
      variant: 'bold',
      color: ACCENT_VERMILION,
      centered: false
    });

    drawParagraph(cvDoc.address, {
      size: 9.4,
      lineHeight: 13.2,
      variant: 'regular',
      color: WARM_MUTED,
      centered: false
    });
    drawHeaderLinksInline(contactItems, false, 9.4);
    cursorY -= 3;
    page.drawLine({
      start: { x: MARGIN_X, y: cursorY },
      end: { x: PAGE_WIDTH - MARGIN_X, y: cursorY },
      thickness: 1.0,
      color: WARM_RULE
    });
    page.drawLine({
      start: { x: MARGIN_X, y: cursorY },
      end: { x: MARGIN_X + 76, y: cursorY },
      thickness: 2.0,
      color: ACCENT_VERMILION
    });
    cursorY -= 5;
  } else {
    // Cal Poly Engineering
    drawParagraph(cvDoc.fullName.toUpperCase(), {
      size: cfg.nameSize - 1,
      lineHeight: (cfg.nameSize - 1) * 1.15,
      variant: 'bold',
      color: INK_BLACK,
      centered: false
    });
    drawParagraph(cvDoc.roleSubtitle, {
      size: 10.8,
      lineHeight: 14,
      variant: 'bold',
      color: INK_SECONDARY,
      centered: false
    });

    drawParagraph(cvDoc.address, {
      size: 9.3,
      lineHeight: 13,
      variant: 'regular',
      color: INK_SECONDARY,
      centered: false
    });
    drawHeaderLinksInline(contactItems, false, 9.3);
    cursorY -= 3;
    page.drawLine({
      start: { x: MARGIN_X, y: cursorY },
      end: { x: PAGE_WIDTH - MARGIN_X, y: cursorY },
      thickness: 1.6,
      color: RULE_DARK
    });
    cursorY -= 4;
  }

  // ========================
  // 2. SECTION RENDERERS
  // ========================
  const measureEducationMinHeight = (idx: number) => {
    const edu = cvDoc.education[idx];
    if (!edu) return 24;
    const titleH = measureTitleAndDateHeight(
      edu.institution,
      edu.period,
      cfg.subHeadingSize,
      9.8
    );
    const degLines = wrapText(edu.degree, CONTENT_WIDTH, cfg.bodySize, 'bold', rig).length;
    const detLines = wrapText(edu.details, CONTENT_WIDTH, cfg.bodySize, 'regular', rig).length;
    return titleH + degLines * cfg.bodyLeading + Math.min(detLines, 2) * cfg.bodyLeading + 4;
  };

  const measureExperienceMinHeight = (idx: number) => {
    const exp = cvDoc.experience[idx];
    if (!exp) return 24;
    const primaryLine =
      cvDoc.template === 'columbia' ? `${exp.role} · ${exp.organization}` : exp.role;
    const titleH = measureTitleAndDateHeight(primaryLine, exp.period, cfg.subHeadingSize, 9.8);
    const orgLines = wrapText(
      `${exp.organization} · ${exp.location}`,
      CONTENT_WIDTH,
      cfg.bodySize,
      cvDoc.template === 'harvard' ? 'italic' : 'bold',
      rig
    ).length;
    return titleH + orgLines * cfg.bodyLeading + cfg.bodyLeading * 2 + 4;
  };

  const measurePublicationMinHeight = (idx: number) => {
    const pub = cvDoc.publications[idx];
    if (!pub) return 28;
    const titleLines = wrapText(pub.title, CONTENT_WIDTH, cfg.bodySize, 'bold', rig).length;
    return titleLines * cfg.bodyLeading + cfg.bodyLeading * 2.5 + 4;
  };

  const renderSection = (sectionKey: CvSectionKey) => {
    switch (sectionKey) {
      case 'summary': {
        if (isEditorial) {
          const innerWidth = CONTENT_WIDTH - 22;
          const lines = wrapText(cvDoc.summaryText, innerWidth, cfg.bodySize, 'regular', rig);
          const topPad = 9;
          const bottomPad = 9;
          const boxHeight =
            topPad +
            bottomPad +
            Math.max(lines.length - 1, 0) * cfg.bodyLeading +
            cfg.bodySize * 1.15;
          drawSectionHeading(cvDoc.labels.summary, boxHeight + 4);
          ensureSpace(boxHeight + 4);

          const boxTopY = cursorY + 9;
          const boxBottomY = boxTopY - boxHeight;
          page.drawRectangle({
            x: MARGIN_X,
            y: boxBottomY,
            width: CONTENT_WIDTH,
            height: boxHeight,
            color: WARM_CREAM_BG
          });
          page.drawRectangle({
            x: MARGIN_X,
            y: boxBottomY,
            width: 2.6,
            height: boxHeight,
            color: ACCENT_VERMILION
          });

          let textY = boxTopY - topPad - cfg.bodySize * 0.82;
          for (const line of lines) {
            if (line.length > 0) {
              drawTextRun(line, MARGIN_X + 12, textY, cfg.bodySize, 'regular', OBSIDIAN_INK);
            }
            textY -= cfg.bodyLeading;
          }
          cursorY = boxBottomY - 6;
        } else {
          const lines = wrapText(cvDoc.summaryText, CONTENT_WIDTH, cfg.bodySize, 'regular', rig);
          drawSectionHeading(
            cvDoc.labels.summary,
            Math.min(lines.length, 3) * cfg.bodyLeading + 4
          );
          drawParagraph(cvDoc.summaryText, {
            size: cfg.bodySize,
            lineHeight: cfg.bodyLeading,
            color: INK_BODY
          });
        }
        break;
      }

      case 'education': {
        drawSectionHeading(cvDoc.labels.education, measureEducationMinHeight(0));
        cvDoc.education.forEach((edu, idx) => {
          if (idx > 0) {
            ensureSpace(measureEducationMinHeight(idx));
          }
          drawTitleAndDateRow(
            edu.institution,
            edu.period,
            cfg.subHeadingSize,
            9.8,
            primaryInk,
            secondaryInk
          );
          drawParagraph(edu.degree, {
            size: cfg.bodySize,
            lineHeight: cfg.bodyLeading,
            variant: cvDoc.template === 'harvard' ? 'italic' : 'bold',
            color: isEditorial ? ACCENT_VERMILION : INK_SECONDARY
          });
          drawParagraph(edu.details, {
            size: cfg.bodySize,
            lineHeight: cfg.bodyLeading,
            color: INK_BODY
          });
          cursorY -= cfg.entryGap * 0.55;
        });
        break;
      }

      case 'experience':
      case 'engineeringExperience': {
        const headingLabel =
          sectionKey === 'engineeringExperience'
            ? cvDoc.labels.engineeringExperience
            : cvDoc.labels.experience;

        drawSectionHeading(headingLabel, measureExperienceMinHeight(0));
        cvDoc.experience.forEach((exp, idx) => {
          if (idx > 0) {
            ensureSpace(measureExperienceMinHeight(idx));
          }

          if (cvDoc.template === 'columbia') {
            const headline = `${exp.role} · ${exp.organization}`;
            drawTitleAndDateRow(
              headline,
              exp.period,
              cfg.subHeadingSize,
              9.8,
              INK_BLACK,
              INK_SECONDARY
            );
            drawParagraph(exp.location, {
              size: cfg.bodySize - 0.3,
              lineHeight: cfg.bodyLeading,
              variant: 'regular',
              color: INK_MUTED
            });
            drawParagraph(exp.details, {
              size: cfg.bodySize,
              lineHeight: cfg.bodyLeading,
              color: INK_BODY
            });
          } else if (cvDoc.template === 'harvard') {
            drawTitleAndDateRow(
              exp.role,
              exp.period,
              cfg.subHeadingSize,
              9.8,
              INK_BLACK,
              INK_SECONDARY
            );
            drawParagraph(`${exp.organization} · ${exp.location}`, {
              size: cfg.bodySize,
              lineHeight: cfg.bodyLeading,
              variant: 'italic',
              color: INK_SECONDARY
            });
            for (const bullet of exp.bullets) {
              drawBulletLine(bullet, cfg.bodySize, cfg.bodyLeading);
            }
          } else {
            // Cal Poly Engineering & Editorial ATS
            drawTitleAndDateRow(
              exp.role,
              exp.period,
              cfg.subHeadingSize,
              9.8,
              primaryInk,
              secondaryInk
            );
            drawParagraph(`${exp.organization} · ${exp.location}`, {
              size: cfg.bodySize,
              lineHeight: cfg.bodyLeading,
              variant: 'bold',
              color: isEditorial ? ACCENT_VERMILION : INK_SECONDARY
            });
            for (const bullet of exp.bullets) {
              drawBulletLine(bullet, cfg.bodySize, cfg.bodyLeading);
            }
          }

          cursorY -= cfg.entryGap * 0.7;
        });
        break;
      }

      case 'technicalSkills': {
        const firstSkill = cvDoc.skillCategories[0];
        const firstLineCount = firstSkill
          ? wrapText(
              `${firstSkill.title}: ${firstSkill.items.join(', ')}`,
              CONTENT_WIDTH - 10,
              cfg.bodySize,
              'regular',
              rig
            ).length
          : 1;
        drawSectionHeading(
          cvDoc.labels.technicalSkills,
          firstLineCount * cfg.bodyLeading + 6
        );

        cvDoc.skillCategories.forEach((cat) => {
          const prefix = `${cat.title}: `;
          const fullText = `${prefix}${cat.items.join(', ')}`;
          const lines = wrapText(fullText, CONTENT_WIDTH - 11, cfg.bodySize, 'regular', rig);

          ensureSpace(Math.min(lines.length, 2) * cfg.bodyLeading + 2);
          lines.forEach((line, lineIdx) => {
            if (lineIdx > 0) ensureSpace(cfg.bodyLeading + 2);
            if (lineIdx === 0) {
              drawTextRun('•', MARGIN_X + 1, cursorY, cfg.bodySize, 'bold', bulletColor);
              if (line.startsWith(prefix)) {
                const prefixW = drawTextRun(
                  prefix,
                  MARGIN_X + 11,
                  cursorY,
                  cfg.bodySize,
                  'bold',
                  primaryInk
                );
                drawTextRun(
                  line.slice(prefix.length),
                  MARGIN_X + 11 + prefixW,
                  cursorY,
                  cfg.bodySize,
                  'regular',
                  INK_BODY
                );
              } else {
                drawTextRun(line, MARGIN_X + 11, cursorY, cfg.bodySize, 'regular', INK_BODY);
              }
            } else {
              drawTextRun(line, MARGIN_X + 11, cursorY, cfg.bodySize, 'regular', INK_BODY);
            }
            cursorY -= cfg.bodyLeading;
          });
        });
        cursorY -= 2;
        break;
      }

      case 'publications': {
        drawSectionHeading(cvDoc.labels.publications, measurePublicationMinHeight(0));
        cvDoc.publications.forEach((pub, idx) => {
          if (idx > 0) {
            ensureSpace(measurePublicationMinHeight(idx));
          }
          drawParagraph(pub.title, {
            size: cfg.bodySize,
            lineHeight: cfg.bodyLeading,
            variant: 'bold',
            color: INK_BLACK
          });
          const journalLine = pub.accreditationNote
            ? `${pub.journal} (${pub.year}) · ${pub.accreditationNote}`
            : `${pub.journal} (${pub.year})`;
          drawParagraph(journalLine, {
            size: cfg.bodySize - 0.3,
            lineHeight: cfg.bodyLeading - 0.4,
            variant: cvDoc.template === 'harvard' ? 'italic' : 'regular',
            color: INK_SECONDARY
          });
          drawParagraph(pub.url, {
            size: 9.5,
            lineHeight: 13.2,
            variant: 'regular',
            color: LINK_INK,
            linkHref: pub.url
          });
          cursorY -= cvDoc.template === 'calpoly' ? 6 : 4;
        });
        break;
      }

      case 'certsAndLanguages': {
        const firstCert = cvDoc.certifications[0];
        const firstCertHeight = firstCert ? cfg.bodyLeading * 2 : cfg.bodyLeading;
        drawSectionHeading(cvDoc.labels.certsAndLanguages, firstCertHeight + 8);

        for (const cert of cvDoc.certifications) {
          const suffix = [cert.issuer, cert.year, cert.meta].filter(Boolean).join(' · ');
          drawBulletLine(`${cert.title} · ${suffix}`, cfg.bodySize, cfg.bodyLeading);
        }

        cursorY -= 3;
        const langPrefix = `${cvDoc.labels.languages}: `;
        const langFull = `${langPrefix}${cvDoc.languagesValue}`;
        const langLines = wrapText(langFull, CONTENT_WIDTH, cfg.bodySize, 'regular', rig);
        langLines.forEach((line, lineIdx) => {
          ensureSpace(cfg.bodyLeading + 2);
          if (lineIdx === 0 && line.startsWith(langPrefix)) {
            const prefixW = drawTextRun(
              langPrefix,
              MARGIN_X,
              cursorY,
              cfg.bodySize,
              'bold',
              INK_BLACK
            );
            drawTextRun(
              line.slice(langPrefix.length),
              MARGIN_X + prefixW,
              cursorY,
              cfg.bodySize,
              'regular',
              INK_BODY
            );
          } else {
            drawTextRun(line, MARGIN_X, cursorY, cfg.bodySize, 'regular', INK_BODY);
          }
          cursorY -= cfg.bodyLeading;
        });
        break;
      }
    }
  };

  for (const sectionKey of cvDoc.sectionOrder) {
    renderSection(sectionKey);
  }

  // Subtle bottom page indicator when CV spans multiple A4 pages
  const allPages = doc.getPages();
  if (allPages.length > 1) {
    allPages.forEach((p, pageIdx) => {
      p.drawLine({
        start: { x: MARGIN_X, y: 31 },
        end: { x: PAGE_WIDTH - MARGIN_X, y: 31 },
        thickness: 0.45,
        color: isEditorial ? WARM_RULE : RULE_LIGHT
      });
      drawTextRunOnPage(
        p,
        `${cvDoc.fullName} · CV`,
        MARGIN_X,
        20,
        8.2,
        'regular',
        INK_MUTED
      );
      const pageLabel = `${pageIdx + 1} / ${allPages.length}`;
      const labelW = measureTextWidth(pageLabel, 8.2, 'regular', rig);
      drawTextRunOnPage(
        p,
        pageLabel,
        PAGE_WIDTH - MARGIN_X - labelW,
        20,
        8.2,
        'bold',
        isEditorial ? ACCENT_VERMILION : INK_MUTED
      );
    });
  }

  return doc.save();
}

export async function downloadCvPdf(cvDoc: CvDocumentData): Promise<void> {
  const bytes = await generateCvPdf(cvDoc);
  const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = blobUrl;
  anchor.download = cvDoc.filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
}
