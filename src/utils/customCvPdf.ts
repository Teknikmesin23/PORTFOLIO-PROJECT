import fontkit from '@pdf-lib/fontkit';
import {
  PDFArray,
  PDFDocument,
  PDFName,
  PDFString,
  rgb,
  type PDFFont,
  type PDFImage,
  type PDFPage,
  type RGB,
} from 'pdf-lib';
import {
  getStudioTemplatePreset,
  type CvStudioTemplatePreset,
} from '@/src/data/cvStudioTemplates';
import type {
  NormalizedCustomCvDocument,
  NormalizedStudioSection,
} from '@/src/data/customCv';
import { defaultBrowserFontLoader, type FontBytesLoader } from '@/src/utils/cvPdf';

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;

const INK_BLACK = rgb(0.08, 0.08, 0.08);
const INK_BODY = rgb(0.16, 0.16, 0.16);
const INK_SECONDARY = rgb(0.3, 0.3, 0.3);
const INK_MUTED = rgb(0.44, 0.44, 0.44);
const RULE_DARK = rgb(0.14, 0.14, 0.14);
const RULE_LIGHT = rgb(0.8, 0.8, 0.8);
const WARM_RULE = rgb(0.867, 0.839, 0.796);
const LINK_INK = rgb(0.12, 0.24, 0.44);
const WHITE = rgb(1, 1, 1);

type FontVariant = 'regular' | 'bold' | 'italic' | 'heading-serif';

interface FontRig {
  regular: PDFFont;
  bold: PDFFont;
  italic: PDFFont;
  headingSerif: PDFFont;
  cjk: PDFFont | null;
  canEncode: (font: PDFFont, ch: string) => boolean;
}

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return INK_BLACK;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return INK_BLACK;
  return rgb(r, g, b);
}

function blendWithWhite(hex: string, amount: number): RGB {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return rgb(0.95, 0.95, 0.95);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return rgb(
    1 - (1 - r) * amount,
    1 - (1 - g) * amount,
    1 - (1 - b) * amount
  );
}

function isPreferCjkChar(ch: string): boolean {
  const cp = ch.codePointAt(0) ?? 0;
  return (
    (cp >= 0x1100 && cp <= 0x11ff) ||
    (cp >= 0x2e80 && cp <= 0x9fff) ||
    (cp >= 0xa960 && cp <= 0xa97f) ||
    (cp >= 0xac00 && cp <= 0xd7ff) ||
    (cp >= 0xf900 && cp <= 0xfaff) ||
    (cp >= 0xff00 && cp <= 0xffef)
  );
}

function detectNeededCjkFont(doc: NormalizedCustomCvDocument): string | null {
  const allText = [
    doc.identity.fullName,
    doc.identity.targetRole,
    doc.identity.location,
    ...doc.sections.flatMap((sec) => [
      sec.title,
      sec.text,
      ...sec.bullets,
      ...sec.skillGroups.flatMap((sg) => [sg.category, sg.items]),
      ...sec.entries.flatMap((ent) => [
        ent.title,
        ent.subtitle,
        ent.period,
        ent.description,
        ...ent.bullets,
      ]),
    ]),
  ].join('');

  let hasHangul = false;
  let hasKana = false;
  let hasHan = false;

  for (const ch of allText) {
    const cp = ch.codePointAt(0) ?? 0;
    if ((cp >= 0x1100 && cp <= 0x11ff) || (cp >= 0xac00 && cp <= 0xd7ff)) {
      hasHangul = true;
    } else if ((cp >= 0x3040 && cp <= 0x30ff) || (cp >= 0x31f0 && cp <= 0x31ff)) {
      hasKana = true;
    } else if (cp >= 0x4e00 && cp <= 0x9fff) {
      hasHan = true;
    }
  }

  if (hasHangul || doc.cvLanguage === 'ko' || doc.uiLanguage === 'ko') {
    return 'NotoSansKR.ttf';
  }
  if (hasKana || doc.cvLanguage === 'ja' || doc.uiLanguage === 'ja') {
    return 'NotoSansJP.ttf';
  }
  if (hasHan || doc.cvLanguage === 'zh-CN' || doc.uiLanguage === 'zh-CN') {
    return 'NotoSansSC.ttf';
  }
  return null;
}

function createFontRig(
  regular: PDFFont,
  bold: PDFFont,
  italic: PDFFont,
  headingSerif: PDFFont,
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

  return { regular, bold, italic, headingSerif, cjk, canEncode };
}

interface TextSegment {
  text: string;
  font: PDFFont;
}

function segmentText(text: string, variant: FontVariant, rig: FontRig): TextSegment[] {
  const primary =
    variant === 'heading-serif'
      ? rig.headingSerif
      : variant === 'bold'
        ? rig.bold
        : variant === 'italic'
          ? rig.italic
          : rig.regular;
  const segments: TextSegment[] = [];

  for (const ch of text) {
    let chosen: PDFFont;
    if (rig.cjk && isPreferCjkChar(ch) && rig.canEncode(rig.cjk, ch)) {
      chosen = rig.cjk;
    } else if (rig.canEncode(primary, ch)) {
      chosen = primary;
    } else if (rig.cjk && rig.canEncode(rig.cjk, ch)) {
      chosen = rig.cjk;
    } else if (rig.canEncode(rig.regular, ch)) {
      chosen = rig.regular;
    } else {
      chosen = primary;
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
    (!uri.startsWith('https://') &&
      !uri.startsWith('http://') &&
      !uri.startsWith('mailto:') &&
      !uri.startsWith('tel:'))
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
      URI: PDFString.of(uri),
    },
  });
  const annotsKey = PDFName.of('Annots');
  const existing = page.node.lookupMaybe(annotsKey, PDFArray);
  if (existing) {
    existing.push(annotation);
  } else {
    page.node.set(annotsKey, doc.context.obj([annotation]));
  }
}

function base64DataUrlToBytes(dataUrl: string): { kind: 'jpg' | 'png'; bytes: Uint8Array } | null {
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg);base64,(.+)$/i);
  if (!match) return null;
  const kind = match[1].toLowerCase() === 'png' ? 'png' : 'jpg';
  const b64 = match[2];
  try {
    if (typeof Buffer !== 'undefined') {
      return { kind, bytes: new Uint8Array(Buffer.from(b64, 'base64')) };
    }
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return { kind, bytes };
  } catch {
    return null;
  }
}

interface ResolvedMetrics {
  marginX: number;
  marginTop: number;
  marginBottom: number;
  bodySize: number;
  bodyLeading: number;
  headingSize: number;
  subHeadingSize: number;
  nameSize: number;
  sectionGapBefore: number;
  sectionGapAfter: number;
  entryGap: number;
}

function computeMetrics(doc: NormalizedCustomCvDocument): ResolvedMetrics {
  const fontMult =
    doc.style.fontScale === 'compact'
      ? 0.92
      : doc.style.fontScale === 'large'
        ? 1.08
        : 1;
  const spaceMult =
    doc.style.spacingScale === 'tight'
      ? 0.8
      : doc.style.spacingScale === 'relaxed'
        ? 1.2
        : 1;
  const marginX =
    doc.style.marginPreset === 'narrow'
      ? 36
      : doc.style.marginPreset === 'wide'
        ? 64
        : 48.2;
  const marginTop = doc.style.marginPreset === 'narrow' ? 36 : doc.style.marginPreset === 'wide' ? 54 : 45;
  const marginBottom = doc.style.marginPreset === 'narrow' ? 36 : doc.style.marginPreset === 'wide' ? 48 : 42;

  return {
    marginX,
    marginTop,
    marginBottom,
    bodySize: 10.1 * fontMult,
    bodyLeading: 14 * fontMult * (0.94 + spaceMult * 0.06),
    headingSize: 10.6 * fontMult,
    subHeadingSize: 10.4 * fontMult,
    nameSize: 18.2 * fontMult,
    sectionGapBefore: 11.5 * spaceMult,
    sectionGapAfter: 13.5 * spaceMult,
    entryGap: 8.5 * spaceMult,
  };
}

interface ColumnCursor {
  pageIndex: number;
  y: number;
}

export async function generateCustomCvPdf(
  cvDoc: NormalizedCustomCvDocument,
  loadFontBytes: FontBytesLoader = defaultBrowserFontLoader
): Promise<Uint8Array> {
  const preset: CvStudioTemplatePreset = getStudioTemplatePreset(cvDoc.template);
  const metrics = computeMetrics(cvDoc);
  const accentHex = cvDoc.style.accentColor;
  const accentRgb = preset.supportsAccent ? hexToRgb(accentHex) : INK_BLACK;
  const sidebarTint = blendWithWhite(accentHex, 0.075);
  const profileBandTint = blendWithWhite(accentHex, 0.06);

  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const titleName = cvDoc.identity.fullName || 'Curriculum Vitae';
  doc.setTitle(`${titleName} - ${cvDoc.templateName} CV`);
  doc.setAuthor(titleName);

  const isSerifBody = preset.fontFamily === 'serif';
  const needHeadingSerif = isSerifBody || preset.fontFamily === 'editorial-pair';
  const cjkFile = detectNeededCjkFont(cvDoc);

  const [regularBytes, boldBytes, italicBytes, headingSerifBytes, cjkBytes] = await Promise.all([
    loadFontBytes(isSerifBody ? 'LiberationSerif-Regular.ttf' : 'NotoSans-Regular.ttf'),
    loadFontBytes(isSerifBody ? 'LiberationSerif-Bold.ttf' : 'NotoSans-Bold.ttf'),
    isSerifBody
      ? loadFontBytes('LiberationSerif-Italic.ttf')
      : loadFontBytes('NotoSans-Regular.ttf'),
    needHeadingSerif
      ? loadFontBytes('LiberationSerif-Bold.ttf')
      : Promise.resolve(null),
    cjkFile ? loadFontBytes(cjkFile) : Promise.resolve(null),
  ]);

  const regularFont = await doc.embedFont(regularBytes, { subset: true });
  const boldFont = await doc.embedFont(boldBytes, { subset: true });
  const italicFont = isSerifBody
    ? await doc.embedFont(italicBytes, { subset: true })
    : regularFont;
  const headingSerifFont = headingSerifBytes
    ? await doc.embedFont(headingSerifBytes, { subset: true })
    : boldFont;
  const cjkFont = cjkBytes ? await doc.embedFont(cjkBytes, { subset: false }) : null;
  const rig = createFontRig(regularFont, boldFont, italicFont, headingSerifFont, cjkFont);

  // Embed optional photo if present & supported
  let embeddedPhoto: PDFImage | null = null;
  if (cvDoc.activePhoto) {
    const decoded = base64DataUrlToBytes(cvDoc.activePhoto.dataUrl);
    if (decoded) {
      try {
        embeddedPhoto =
          decoded.kind === 'png'
            ? await doc.embedPng(decoded.bytes)
            : await doc.embedJpg(decoded.bytes);
      } catch {
        embeddedPhoto = null;
      }
    }
  }

  const isSidebarTemplate = preset.columns === 2 && preset.twoColumnStyle === 'tinted-sidebar';
  const sidebarWidth = 196;

  const pages: PDFPage[] = [];
  const createPageWithChrome = (pageIdx: number): PDFPage => {
    const newPage = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    pages.push(newPage);

    if (isSidebarTemplate) {
      newPage.drawRectangle({
        x: 0,
        y: 0,
        width: sidebarWidth,
        height: PAGE_HEIGHT,
        color: sidebarTint,
      });
      newPage.drawLine({
        start: { x: sidebarWidth, y: 0 },
        end: { x: sidebarWidth, y: PAGE_HEIGHT },
        thickness: 0.65,
        color: blendWithWhite(accentHex, 0.25),
      });
    } else if (pageIdx === 0 && (preset.id === 'editorial' || preset.id === 'visual-editorial')) {
      newPage.drawRectangle({
        x: 0,
        y: PAGE_HEIGHT - 4,
        width: PAGE_WIDTH,
        height: 4,
        color: accentRgb,
      });
    }
    return newPage;
  };

  createPageWithChrome(0);

  const ensurePageIndex = (idx: number): PDFPage => {
    while (pages.length <= idx) {
      createPageWithChrome(pages.length);
    }
    return pages[idx];
  };

  const drawTextRunOnPage = (
    targetPage: PDFPage,
    text: string,
    x: number,
    y: number,
    size: number,
    variant: FontVariant = 'regular',
    color: RGB = INK_BODY
  ): number => {
    const segments = segmentText(text, variant, rig);
    let drawX = x;
    for (const seg of segments) {
      targetPage.drawText(seg.text, {
        x: drawX,
        y,
        size,
        font: seg.font,
        color,
      });
      drawX += seg.font.widthOfTextAtSize(seg.text, size);
    }
    return drawX - x;
  };

  const headingVariant: FontVariant =
    preset.fontFamily === 'editorial-pair' || preset.fontFamily === 'serif'
      ? 'heading-serif'
      : 'bold';

  const ensureColSpace = (cursor: ColumnCursor, neededHeight: number, topYOnNewPage: number) => {
    if (cursor.y - neededHeight < metrics.marginBottom) {
      cursor.pageIndex += 1;
      ensurePageIndex(cursor.pageIndex);
      cursor.y = topYOnNewPage;
    }
  };

  const drawColParagraph = (
    cursor: ColumnCursor,
    colX: number,
    colWidth: number,
    topYOnNewPage: number,
    text: string,
    options: {
      size?: number;
      lineHeight?: number;
      variant?: FontVariant;
      color?: RGB;
      linkHref?: string;
      centered?: boolean;
      accentBar?: RGB;
    } = {}
  ) => {
    if (!text.trim()) return;
    const size = options.size ?? metrics.bodySize;
    const lineHeight = options.lineHeight ?? metrics.bodyLeading;
    const variant = options.variant ?? 'regular';
    const color = options.color ?? INK_BODY;
    const innerPad = options.accentBar ? 8 : 0;
    const lines = wrapText(text, colWidth - innerPad, size, variant, rig);

    for (const line of lines) {
      ensureColSpace(cursor, lineHeight + 2, topYOnNewPage);
      const p = ensurePageIndex(cursor.pageIndex);
      if (options.accentBar) {
        p.drawLine({
          start: { x: colX + 1, y: cursor.y + size * 0.85 },
          end: { x: colX + 1, y: cursor.y - lineHeight * 0.25 },
          thickness: 2.2,
          color: options.accentBar,
        });
      }
      if (line.length > 0) {
        const lineWidth = measureTextWidth(line, size, variant, rig);
        const drawX = options.centered
          ? colX + (colWidth - lineWidth) / 2
          : colX + innerPad;
        const renderedWidth = drawTextRunOnPage(p, line, drawX, cursor.y, size, variant, color);
        if (options.linkHref) {
          addUriAnnotation(doc, p, drawX, cursor.y - 2, renderedWidth, size + 3, options.linkHref);
        }
      }
      cursor.y -= lineHeight;
    }
  };

  const drawColBullet = (
    cursor: ColumnCursor,
    colX: number,
    colWidth: number,
    topYOnNewPage: number,
    text: string,
    size = metrics.bodySize,
    lineHeight = metrics.bodyLeading
  ) => {
    if (!text.trim()) return;
    const bulletIndent = 10;
    const lines = wrapText(text, colWidth - bulletIndent, size, 'regular', rig);
    ensureColSpace(cursor, Math.min(lines.length, 2) * lineHeight + 2, topYOnNewPage);

    lines.forEach((line, idx) => {
      if (idx > 0) ensureColSpace(cursor, lineHeight + 2, topYOnNewPage);
      const p = ensurePageIndex(cursor.pageIndex);
      if (idx === 0) {
        drawTextRunOnPage(p, '•', colX + 1, cursor.y, size, 'bold', accentRgb);
      }
      if (line.length > 0) {
        drawTextRunOnPage(p, line, colX + bulletIndent, cursor.y, size, 'regular', INK_BODY);
      }
      cursor.y -= lineHeight;
    });
  };

  const drawColTitleAndPeriod = (
    cursor: ColumnCursor,
    colX: number,
    colWidth: number,
    topYOnNewPage: number,
    leftText: string,
    rightText: string,
    leftSize: number,
    rightSize: number
  ) => {
    const cleanLeft = leftText.trim();
    const cleanRight = rightText.trim();
    if (!cleanLeft && !cleanRight) return;

    if (!cleanRight) {
      drawColParagraph(cursor, colX, colWidth, topYOnNewPage, cleanLeft, {
        size: leftSize,
        lineHeight: leftSize * 1.32,
        variant: 'bold',
        color: INK_BLACK,
      });
      return;
    }
    if (!cleanLeft) {
      drawColParagraph(cursor, colX, colWidth, topYOnNewPage, cleanRight, {
        size: rightSize,
        lineHeight: rightSize * 1.32,
        variant: isSerifBody ? 'regular' : 'bold',
        color: INK_SECONDARY,
      });
      return;
    }

    const leftWidth = measureTextWidth(cleanLeft, leftSize, 'bold', rig);
    const rightWidth = measureTextWidth(cleanRight, rightSize, isSerifBody ? 'regular' : 'bold', rig);
    if (leftWidth + 12 + rightWidth <= colWidth) {
      ensureColSpace(cursor, leftSize + 5, topYOnNewPage);
      const p = ensurePageIndex(cursor.pageIndex);
      drawTextRunOnPage(p, cleanLeft, colX, cursor.y, leftSize, 'bold', INK_BLACK);
      drawTextRunOnPage(
        p,
        cleanRight,
        colX + colWidth - rightWidth,
        cursor.y,
        rightSize,
        isSerifBody ? 'regular' : 'bold',
        INK_SECONDARY
      );
      cursor.y -= leftSize * 1.32;
    } else {
      drawColParagraph(cursor, colX, colWidth, topYOnNewPage, cleanLeft, {
        size: leftSize,
        lineHeight: leftSize * 1.32,
        variant: 'bold',
        color: INK_BLACK,
      });
      drawColParagraph(cursor, colX, colWidth, topYOnNewPage, cleanRight, {
        size: rightSize,
        lineHeight: rightSize * 1.32,
        variant: isSerifBody ? 'regular' : 'bold',
        color: INK_SECONDARY,
      });
    }
  };

  const drawColSectionHeading = (
    cursor: ColumnCursor,
    colX: number,
    colWidth: number,
    topYOnNewPage: number,
    title: string,
    minFollowHeight: number,
    inSidebar: boolean
  ) => {
    const headingH = metrics.sectionGapBefore + 17 + metrics.sectionGapAfter;
    ensureColSpace(cursor, headingH + minFollowHeight, topYOnNewPage);
    cursor.y -= metrics.sectionGapBefore;

    const p = ensurePageIndex(cursor.pageIndex);
    const hSize = inSidebar ? metrics.headingSize * 0.92 : metrics.headingSize;
    const headingCol = preset.supportsAccent ? accentRgb : INK_BLACK;
    const ruleCol =
      preset.id === 'columbia'
        ? RULE_LIGHT
        : preset.id === 'editorial' || preset.id === 'visual-editorial'
          ? WARM_RULE
          : preset.supportsAccent
            ? accentRgb
            : RULE_DARK;

    drawTextRunOnPage(p, title.toUpperCase(), colX, cursor.y, hSize, headingVariant, headingCol);
    cursor.y -= 5.2;
    p.drawLine({
      start: { x: colX, y: cursor.y },
      end: { x: colX + colWidth, y: cursor.y },
      thickness: preset.id === 'calpoly' ? 1.3 : 0.85,
      color: ruleCol,
    });
    if (preset.id === 'visual-editorial') {
      p.drawLine({
        start: { x: colX, y: cursor.y },
        end: { x: colX + Math.min(34, colWidth * 0.3), y: cursor.y },
        thickness: 2,
        color: accentRgb,
      });
    }
    cursor.y -= metrics.sectionGapAfter;
  };

  const drawColumnSections = (
    sections: NormalizedStudioSection[],
    cursor: ColumnCursor,
    colX: number,
    colWidth: number,
    topYOnNewPage: number,
    inSidebar: boolean
  ) => {
    const textSize = inSidebar ? metrics.bodySize * 0.92 : metrics.bodySize;
    const lineH = inSidebar ? metrics.bodyLeading * 0.93 : metrics.bodyLeading;
    const subSize = inSidebar ? metrics.subHeadingSize * 0.92 : metrics.subHeadingSize;

    for (const sec of sections) {
      if (sec.format === 'paragraph') {
        const lines = wrapText(sec.text, colWidth, textSize, 'regular', rig);
        drawColSectionHeading(
          cursor,
          colX,
          colWidth,
          topYOnNewPage,
          sec.title,
          Math.min(lines.length, 2) * lineH + 4,
          inSidebar
        );
        const isEditorialCallout =
          (preset.id === 'editorial' || preset.id === 'visual-editorial') &&
          sec.kind === 'summary' &&
          !inSidebar;
        drawColParagraph(cursor, colX, colWidth, topYOnNewPage, sec.text, {
          size: textSize,
          lineHeight: lineH,
          color: INK_BODY,
          accentBar: isEditorialCallout ? accentRgb : undefined,
        });
      } else if (sec.format === 'bullets') {
        drawColSectionHeading(cursor, colX, colWidth, topYOnNewPage, sec.title, lineH * 2, inSidebar);
        for (const bul of sec.bullets) {
          drawColBullet(cursor, colX, colWidth, topYOnNewPage, bul, textSize, lineH);
        }
        cursor.y -= 2;
      } else if (sec.format === 'skills') {
        drawColSectionHeading(cursor, colX, colWidth, topYOnNewPage, sec.title, lineH * 2, inSidebar);
        for (const sg of sec.skillGroups) {
          const lineText =
            sg.category && sg.items ? `${sg.category}: ${sg.items}` : sg.category || sg.items;
          if (!lineText) continue;

          if (sg.category && sg.items) {
            const prefix = `${sg.category}: `;
            const indent = inSidebar ? 0 : 10;
            const lines = wrapText(`${prefix}${sg.items}`, colWidth - indent, textSize, 'regular', rig);
            ensureColSpace(cursor, Math.min(lines.length, 2) * lineH + 2, topYOnNewPage);
            lines.forEach((line, lIdx) => {
              if (lIdx > 0) ensureColSpace(cursor, lineH + 2, topYOnNewPage);
              const p = ensurePageIndex(cursor.pageIndex);
              if (lIdx === 0) {
                if (!inSidebar) {
                  drawTextRunOnPage(p, '•', colX + 1, cursor.y, textSize, 'bold', accentRgb);
                }
                if (line.startsWith(prefix)) {
                  const pw = drawTextRunOnPage(
                    p,
                    prefix,
                    colX + indent,
                    cursor.y,
                    textSize,
                    'bold',
                    INK_BLACK
                  );
                  drawTextRunOnPage(
                    p,
                    line.slice(prefix.length),
                    colX + indent + pw,
                    cursor.y,
                    textSize,
                    'regular',
                    INK_BODY
                  );
                } else {
                  drawTextRunOnPage(p, line, colX + indent, cursor.y, textSize, 'regular', INK_BODY);
                }
              } else {
                drawTextRunOnPage(p, line, colX + indent, cursor.y, textSize, 'regular', INK_BODY);
              }
              cursor.y -= lineH;
            });
          } else {
            drawColBullet(cursor, colX, colWidth, topYOnNewPage, lineText, textSize, lineH);
          }
        }
        cursor.y -= 2;
      } else if (sec.format === 'entries') {
        drawColSectionHeading(cursor, colX, colWidth, topYOnNewPage, sec.title, lineH * 2.5, inSidebar);
        sec.entries.forEach((ent, eIdx) => {
          if (eIdx > 0) {
            ensureColSpace(cursor, lineH * 2.4, topYOnNewPage);
          }
          drawColTitleAndPeriod(
            cursor,
            colX,
            colWidth,
            topYOnNewPage,
            ent.title || ent.subtitle,
            ent.period,
            subSize,
            textSize * 0.9
          );
          if (ent.subtitle && ent.title) {
            drawColParagraph(cursor, colX, colWidth, topYOnNewPage, ent.subtitle, {
              size: textSize,
              lineHeight: lineH,
              variant: isSerifBody ? 'italic' : 'bold',
              color: preset.supportsAccent && !inSidebar ? accentRgb : INK_SECONDARY,
            });
          }
          if (ent.link) {
            drawColParagraph(cursor, colX, colWidth, topYOnNewPage, ent.link, {
              size: textSize * 0.9,
              lineHeight: lineH * 0.92,
              color: LINK_INK,
              linkHref: ent.linkHref,
            });
          }
          if (ent.description) {
            drawColParagraph(cursor, colX, colWidth, topYOnNewPage, ent.description, {
              size: textSize,
              lineHeight: lineH,
              color: INK_BODY,
            });
          }
          for (const b of ent.bullets) {
            drawColBullet(cursor, colX, colWidth, topYOnNewPage, b, textSize, lineH);
          }
          cursor.y -= metrics.entryGap * 0.65;
        });
      }
    }
  };

  // ========================
  // RENDER HEADER + BODY BY LAYOUT TYPE
  // ========================
  const pageTopY = PAGE_HEIGHT - metrics.marginTop;

  if (isSidebarTemplate) {
    // Left Tinted Sidebar (width = 196pt) + Right Main Column
    const leftPad = 20;
    const leftW = sidebarWidth - leftPad * 2;
    const leftCursor: ColumnCursor = { pageIndex: 0, y: PAGE_HEIGHT - 36 };
    const p0 = pages[0];

    if (embeddedPhoto) {
      const photoSize = 72;
      const px = (sidebarWidth - photoSize) / 2;
      const py = leftCursor.y - photoSize;
      p0.drawImage(embeddedPhoto, { x: px, y: py, width: photoSize, height: photoSize });
      p0.drawRectangle({
        x: px,
        y: py,
        width: photoSize,
        height: photoSize,
        borderColor: accentRgb,
        borderWidth: 1.1,
      });
      leftCursor.y = py - 16;
    }

    if (cvDoc.identity.fullName) {
      drawColParagraph(leftCursor, leftPad, leftW, pageTopY, cvDoc.identity.fullName, {
        size: metrics.nameSize * 0.85,
        lineHeight: metrics.nameSize * 0.96,
        variant: 'bold',
        color: INK_BLACK,
      });
    }
    if (cvDoc.identity.targetRole) {
      drawColParagraph(leftCursor, leftPad, leftW, pageTopY, cvDoc.identity.targetRole, {
        size: metrics.bodySize * 0.98,
        lineHeight: metrics.bodyLeading * 0.96,
        variant: 'bold',
        color: accentRgb,
      });
    }

    if (cvDoc.contactParts.length > 0) {
      leftCursor.y -= 4;
      p0.drawLine({
        start: { x: leftPad, y: leftCursor.y },
        end: { x: leftPad + leftW, y: leftCursor.y },
        thickness: 0.6,
        color: RULE_LIGHT,
      });
      leftCursor.y -= 11;

      for (const part of cvDoc.contactParts) {
        drawColParagraph(leftCursor, leftPad, leftW, pageTopY, part.text, {
          size: 8.6,
          lineHeight: 11.8,
          color: part.href ? LINK_INK : INK_SECONDARY,
          linkHref: part.href,
        });
      }
    }

    drawColumnSections(
      cvDoc.leftColumnSections,
      leftCursor,
      leftPad,
      leftW,
      pageTopY,
      true
    );

    const rightX = sidebarWidth + 24;
    const rightW = PAGE_WIDTH - rightX - metrics.marginX;
    const rightCursor: ColumnCursor = { pageIndex: 0, y: PAGE_HEIGHT - 38 };
    drawColumnSections(
      cvDoc.rightColumnSections,
      rightCursor,
      rightX,
      rightW,
      pageTopY,
      false
    );
  } else {
    // Full-width top header (Single-column ATS, Profile Band, Dark Portfolio Banner, 2-Column Split)
    const contentX = metrics.marginX;
    const contentW = PAGE_WIDTH - metrics.marginX * 2;
    const headerCursor: ColumnCursor = { pageIndex: 0, y: pageTopY };
    const p0 = pages[0];

    const isBannerDark = preset.id === 'visual-portfolio';
    const isProfileBand = preset.id === 'ats-photo-profile';
    const isCentered = preset.headerStyle === 'centered';

    const photoBox = embeddedPhoto
      ? preset.photoPosition === 'top-left'
        ? 56
        : preset.photoPosition === 'top-right' || preset.photoPosition === 'banner-right'
          ? 64
          : 0
      : 0;

    if (isBannerDark) {
      const bannerH = 92;
      const bannerBottomY = PAGE_HEIGHT - bannerH;
      p0.drawRectangle({
        x: 0,
        y: bannerBottomY,
        width: PAGE_WIDTH,
        height: bannerH,
        color: accentRgb,
      });

      headerCursor.y = PAGE_HEIGHT - 28;
      const textW = embeddedPhoto ? contentW - photoBox - 16 : contentW;

      if (embeddedPhoto) {
        const px = PAGE_WIDTH - metrics.marginX - photoBox;
        const py = bannerBottomY + (bannerH - photoBox) / 2;
        p0.drawImage(embeddedPhoto, { x: px, y: py, width: photoBox, height: photoBox });
        p0.drawRectangle({
          x: px,
          y: py,
          width: photoBox,
          height: photoBox,
          borderColor: WHITE,
          borderWidth: 1.2,
        });
      }

      if (cvDoc.identity.fullName) {
        drawColParagraph(headerCursor, contentX, textW, pageTopY, cvDoc.identity.fullName, {
          size: metrics.nameSize * 1.04,
          lineHeight: metrics.nameSize * 1.15,
          variant: 'bold',
          color: WHITE,
        });
      }
      if (cvDoc.identity.targetRole) {
        drawColParagraph(headerCursor, contentX, textW, pageTopY, cvDoc.identity.targetRole, {
          size: 10.6,
          lineHeight: 14,
          variant: 'bold',
          color: rgb(0.94, 0.94, 0.96),
        });
      }
      if (cvDoc.contactParts.length > 0) {
        const contactLine = cvDoc.contactParts.map((c) => c.text).join('  |  ');
        drawColParagraph(headerCursor, contentX, textW, pageTopY, contactLine, {
          size: 8.8,
          lineHeight: 12.2,
          color: rgb(0.9, 0.92, 0.96),
        });
      }

      headerCursor.y = Math.min(headerCursor.y, bannerBottomY - 12);
    } else {
      const startHeaderY = headerCursor.y;
      const hasTopLeftPhoto = Boolean(embeddedPhoto && preset.photoPosition === 'top-left');
      const hasTopRightPhoto = Boolean(
        embeddedPhoto &&
          (preset.photoPosition === 'top-right' || preset.photoPosition === 'banner-right')
      );
      const padInsideBand = isProfileBand ? 10 : 0;
      const textX =
        contentX + padInsideBand + (hasTopLeftPhoto ? photoBox + 14 : 0);
      const textW =
        contentW -
        padInsideBand * 2 -
        (hasTopLeftPhoto || hasTopRightPhoto ? photoBox + 14 : 0);

      if (isProfileBand) {
        // Reserve soft background card behind top header once height is known
        const estLines =
          (cvDoc.identity.fullName ? 24 : 0) +
          (cvDoc.identity.targetRole ? 16 : 0) +
          (cvDoc.contactParts.length > 0 ? 18 : 0);
        const boxH = Math.max(hasTopRightPhoto ? photoBox + 18 : 54, estLines + 20);
        p0.drawRectangle({
          x: contentX,
          y: startHeaderY - boxH + 12,
          width: contentW,
          height: boxH,
          color: profileBandTint,
          borderColor: RULE_LIGHT,
          borderWidth: 0.7,
        });
        headerCursor.y -= 6;
      }

      if (embeddedPhoto && (hasTopLeftPhoto || hasTopRightPhoto)) {
        const px = hasTopLeftPhoto
          ? contentX + padInsideBand
          : contentX + contentW - padInsideBand - photoBox;
        const py = headerCursor.y - photoBox + 10;
        p0.drawImage(embeddedPhoto, { x: px, y: py, width: photoBox, height: photoBox });
        p0.drawRectangle({
          x: px,
          y: py,
          width: photoBox,
          height: photoBox,
          borderColor: RULE_LIGHT,
          borderWidth: 0.8,
        });
      }

      const displayName =
        preset.headerStyle === 'uppercase'
          ? cvDoc.identity.fullName.toUpperCase()
          : cvDoc.identity.fullName;

      if (displayName) {
        drawColParagraph(headerCursor, textX, textW, pageTopY, displayName, {
          size: metrics.nameSize,
          lineHeight: metrics.nameSize * 1.15,
          variant: headingVariant,
          color: INK_BLACK,
          centered: isCentered && !hasTopLeftPhoto && !hasTopRightPhoto,
        });
      }

      if (cvDoc.identity.targetRole) {
        drawColParagraph(headerCursor, textX, textW, pageTopY, cvDoc.identity.targetRole, {
          size: 10.4,
          lineHeight: 14,
          variant: isSerifBody ? 'italic' : 'bold',
          color: preset.supportsAccent ? accentRgb : INK_SECONDARY,
          centered: isCentered && !hasTopLeftPhoto && !hasTopRightPhoto,
        });
      }

      // Render contact items inline with wrap + clickable link annotations
      if (cvDoc.contactParts.length > 0) {
        const size = 9;
        const sep = '  |  ';
        const sepW = measureTextWidth(sep, size, 'regular', rig);
        const rows: Array<Array<{ text: string; width: number; href?: string }>> = [];
        let curRow: Array<{ text: string; width: number; href?: string }> = [];
        let curW = 0;

        for (const item of cvDoc.contactParts) {
          const w = measureTextWidth(item.text, size, 'regular', rig);
          const extra = curRow.length > 0 ? sepW + w : w;
          if (curW + extra <= textW || curRow.length === 0) {
            curRow.push({ text: item.text, width: w, href: item.href });
            curW += extra;
          } else {
            rows.push(curRow);
            curRow = [{ text: item.text, width: w, href: item.href }];
            curW = w;
          }
        }
        if (curRow.length > 0) rows.push(curRow);

        for (const row of rows) {
          ensureColSpace(headerCursor, 13, pageTopY);
          const targetP = ensurePageIndex(headerCursor.pageIndex);
          const totalW =
            row.reduce((acc, r) => acc + r.width, 0) +
            Math.max(0, row.length - 1) * sepW;
          let drawX =
            isCentered && !hasTopLeftPhoto && !hasTopRightPhoto
              ? textX + (textW - totalW) / 2
              : textX;

          row.forEach((item, rIdx) => {
            if (rIdx > 0) {
              drawX += drawTextRunOnPage(targetP, sep, drawX, headerCursor.y, size, 'regular', INK_MUTED);
            }
            const drawnW = drawTextRunOnPage(
              targetP,
              item.text,
              drawX,
              headerCursor.y,
              size,
              'regular',
              item.href ? INK_BLACK : INK_SECONDARY
            );
            if (item.href) {
              addUriAnnotation(doc, targetP, drawX, headerCursor.y - 2, drawnW, size + 3, item.href);
            }
            drawX += drawnW;
          });
          headerCursor.y -= 13;
        }
      }

      if (embeddedPhoto && (hasTopLeftPhoto || hasTopRightPhoto)) {
        const photoBottomY = startHeaderY - photoBox + 4;
        if (headerCursor.y > photoBottomY) {
          headerCursor.y = photoBottomY;
        }
      }

      if (
        !isProfileBand &&
        (displayName || cvDoc.identity.targetRole || cvDoc.contactParts.length > 0)
      ) {
        headerCursor.y -= 2;
        const p = ensurePageIndex(headerCursor.pageIndex);
        p.drawLine({
          start: { x: contentX, y: headerCursor.y },
          end: { x: contentX + contentW, y: headerCursor.y },
          thickness: preset.id === 'calpoly' ? 1.5 : 0.95,
          color: preset.supportsAccent ? accentRgb : RULE_DARK,
        });
        headerCursor.y -= 6;
      } else if (isProfileBand) {
        headerCursor.y -= 12;
      }
    }

    // Body columns below header
    if (preset.columns === 2 && cvDoc.leftColumnSections.length > 0) {
      const gap = 18;
      const leftW = Math.round(contentW * 0.32);
      const rightX = contentX + leftW + gap;
      const rightW = contentW - leftW - gap;
      const bodyStartY = headerCursor.y;
      const bodyStartPage = headerCursor.pageIndex;

      const dividerBottom = Math.max(metrics.marginBottom + 8, bodyStartY - 360);
      ensurePageIndex(bodyStartPage).drawLine({
        start: { x: contentX + leftW + gap / 2, y: bodyStartY },
        end: { x: contentX + leftW + gap / 2, y: dividerBottom },
        thickness: 0.55,
        color: RULE_LIGHT,
      });

      const leftCursor: ColumnCursor = { pageIndex: bodyStartPage, y: bodyStartY };
      const rightCursor: ColumnCursor = { pageIndex: bodyStartPage, y: bodyStartY };

      drawColumnSections(
        cvDoc.leftColumnSections,
        leftCursor,
        contentX,
        leftW,
        pageTopY,
        true
      );
      drawColumnSections(
        cvDoc.rightColumnSections,
        rightCursor,
        rightX,
        rightW,
        pageTopY,
        false
      );
    } else {
      drawColumnSections(
        cvDoc.sections,
        headerCursor,
        contentX,
        contentW,
        pageTopY,
        false
      );
    }
  }

  // Page footer for multi-page documents
  const allPages = doc.getPages();
  if (allPages.length > 1) {
    const fStartX = isSidebarTemplate ? sidebarWidth + 24 : metrics.marginX;
    allPages.forEach((p, idx) => {
      p.drawLine({
        start: { x: fStartX, y: 28 },
        end: { x: PAGE_WIDTH - metrics.marginX, y: 28 },
        thickness: 0.45,
        color: RULE_LIGHT,
      });
      drawTextRunOnPage(p, titleName, fStartX, 17, 8, 'regular', INK_MUTED);
      const pageLabel = `${idx + 1} / ${allPages.length}`;
      const labelW = measureTextWidth(pageLabel, 8, 'regular', rig);
      drawTextRunOnPage(
        p,
        pageLabel,
        PAGE_WIDTH - metrics.marginX - labelW,
        17,
        8,
        'bold',
        preset.supportsAccent ? accentRgb : INK_MUTED
      );
    });
  }

  return doc.save();
}

export async function downloadCustomCvPdf(cvDoc: NormalizedCustomCvDocument): Promise<void> {
  const bytes = await generateCustomCvPdf(cvDoc);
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
