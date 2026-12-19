import { memo } from 'react';
import { FileText } from 'lucide-react';
import {
  getStudioTemplatePreset,
  type CvStudioTemplatePreset,
} from '@/src/data/cvStudioTemplates';
import type {
  CvContentLanguage,
  CvStudioPhoto,
  NormalizedCustomCvDocument,
  NormalizedStudioSection,
} from '@/src/data/customCv';

interface CustomCvSheetProps {
  cvDoc: NormalizedCustomCvDocument;
  emptyTitle: string;
  emptyDesc: string;
  compact?: boolean;
}

function resolveFontClass(
  preset: CvStudioTemplatePreset,
  cvLanguage: CvContentLanguage
): string {
  const base = preset.fontFamily === 'serif' ? 'font-cv-serif' : 'font-cv-sans';
  if (cvLanguage === 'zh-CN') {
    return `${base} [font-family:"CV_Sans","Noto_Sans_SC","Noto_Sans_JP","Noto_Sans_KR",sans-serif]`;
  }
  if (cvLanguage === 'ja') {
    return `${base} [font-family:"CV_Sans","Noto_Sans_JP","Noto_Sans_SC","Noto_Sans_KR",sans-serif]`;
  }
  if (cvLanguage === 'ko') {
    return `${base} [font-family:"CV_Sans","Noto_Sans_KR","Noto_Sans_JP","Noto_Sans_SC",sans-serif]`;
  }
  return base;
}

function renderProfilePhoto(
  photo: CvStudioPhoto,
  sizePx: number,
  borderColor = '#d6d3cd',
  extraClass = ''
) {
  const shapeClass =
    photo.shape === 'circle'
      ? 'rounded-full'
      : photo.shape === 'rounded'
        ? 'rounded-lg'
        : 'rounded-[2px]';
  return (
    <img
      src={photo.dataUrl}
      alt="CV profile"
      data-testid="custom-cv-sheet-photo"
      style={{ width: sizePx, height: sizePx, borderColor }}
      className={`shrink-0 border object-cover ${shapeClass} ${extraClass}`}
    />
  );
}

function CustomCvSheet({
  cvDoc,
  emptyTitle,
  emptyDesc,
  compact = false,
}: CustomCvSheetProps) {
  const preset = getStudioTemplatePreset(cvDoc.template);
  const accent = cvDoc.style.accentColor;

  const fontScaleMult =
    cvDoc.style.fontScale === 'compact'
      ? 0.93
      : cvDoc.style.fontScale === 'large'
        ? 1.07
        : 1;
  const pt = (base: number) => `${(base * fontScaleMult).toFixed(2)}pt`;

  const sectionGapClass =
    cvDoc.style.spacingScale === 'tight'
      ? 'mt-3'
      : cvDoc.style.spacingScale === 'relaxed'
        ? 'mt-5'
        : 'mt-4';
  const entryGapClass =
    cvDoc.style.spacingScale === 'tight'
      ? 'space-y-2'
      : cvDoc.style.spacingScale === 'relaxed'
        ? 'space-y-3.5'
        : 'space-y-2.5';

  const sheetPadding = compact
    ? cvDoc.style.marginPreset === 'narrow'
      ? 'px-4 py-5 sm:px-6 sm:py-7'
      : cvDoc.style.marginPreset === 'wide'
        ? 'px-6 py-7 sm:px-10 sm:py-10'
        : 'px-5 py-6 sm:px-8 sm:py-8'
    : cvDoc.style.marginPreset === 'narrow'
      ? 'px-4 py-5 sm:px-[38px] sm:py-[36px]'
      : cvDoc.style.marginPreset === 'wide'
        ? 'px-5 py-7 sm:px-[68px] sm:py-[60px]'
        : 'px-4 py-6 sm:px-[52px] sm:py-[48px]';

  const baseFontClass = resolveFontClass(preset, cvDoc.cvLanguage);
  const headingFontClass =
    preset.fontFamily === 'editorial-pair' || preset.fontFamily === 'serif'
      ? 'font-cv-serif'
      : 'font-cv-sans';

  if (!cvDoc.hasAnyContent) {
    return (
      <article
        data-testid="custom-cv-sheet"
        data-empty="true"
        data-template={cvDoc.template}
        className={`mx-auto flex min-h-[420px] max-w-[794px] flex-col items-center justify-center rounded-[2px] border border-black/15 bg-white text-center text-[#141414] shadow-[0_22px_54px_-22px_rgba(0,0,0,0.36)] ${sheetPadding}`}
      >
        <div className="mb-3 grid h-11 w-11 place-items-center rounded-full border border-black/12 bg-[#f7f5f0] text-[#524c45]">
          <FileText className="h-5 w-5" />
        </div>
        <h3 className="text-[15px] font-bold text-[#141414]">{emptyTitle}</h3>
        <p className="mt-1.5 max-w-sm text-[12.5px] leading-[1.5] text-[#5c5650]">
          {emptyDesc}
        </p>
      </article>
    );
  }

  const renderSectionHeading = (title: string, inSidebar = false) => {
    const isDarkMinimal =
      preset.id === 'ats-minimal' ||
      preset.id === 'harvard' ||
      preset.id === 'calpoly';
    const headingColor = inSidebar
      ? accent
      : preset.supportsAccent
        ? accent
        : '#141414';
    const borderCol =
      preset.id === 'columbia'
        ? '#c8c5bf'
        : preset.id === 'editorial' || preset.id === 'visual-editorial'
          ? '#ddd6cb'
          : isDarkMinimal
            ? '#1c1c1c'
            : accent;

    if (preset.id === 'visual-editorial') {
      return (
        <div
          className="relative border-b pb-1"
          style={{ borderColor: '#ddd6cb' }}
        >
          <h2
            style={{ fontSize: pt(10.3), color: '#141210' }}
            className={`${headingFontClass} font-bold tracking-[0.09em] uppercase`}
          >
            {title}
          </h2>
          <span
            aria-hidden="true"
            style={{ backgroundColor: accent }}
            className="absolute bottom-[-1px] left-0 h-[2px] w-10"
          />
        </div>
      );
    }

    if (preset.id === 'editorial') {
      return (
        <h2
          style={{
            fontSize: pt(10.1),
            color: accent,
            borderColor: '#ddd6cb',
          }}
          className="flex items-center gap-2 border-b pb-1 font-bold tracking-[0.11em] uppercase"
        >
          <span
            aria-hidden="true"
            style={{ backgroundColor: accent }}
            className="inline-block h-[5px] w-[5px] shrink-0"
          />
          <span>{title}</span>
        </h2>
      );
    }

    return (
      <h2
        style={{
          fontSize: pt(10.1),
          color: headingColor,
          borderColor: borderCol,
        }}
        className={`${headingFontClass} border-b pb-1 font-bold tracking-[0.08em] uppercase ${
          preset.id === 'calpoly' ? 'border-b-[1.5px]' : ''
        }`}
      >
        {title}
      </h2>
    );
  };

  const renderSection = (sec: NormalizedStudioSection, inSidebar = false) => {
    const textSize = pt(inSidebar ? 9.2 : 9.8);
    const subSize = pt(inSidebar ? 9.4 : 10.1);
    const metaSize = pt(inSidebar ? 8.6 : 9.1);
    const isSerif = preset.fontFamily === 'serif';
    const isEditorialHighlight =
      (preset.id === 'editorial' || preset.id === 'visual-editorial') &&
      sec.kind === 'summary' &&
      !inSidebar;

    return (
      <section
        key={sec.id}
        data-custom-section={sec.id}
        data-section-format={sec.format}
        className={sectionGapClass}
      >
        {renderSectionHeading(sec.title, inSidebar)}

        {sec.format === 'paragraph' && (
          <p
            style={{
              fontSize: textSize,
              borderLeftColor: isEditorialHighlight ? accent : undefined,
            }}
            className={`mt-2 whitespace-pre-line leading-[1.52] text-[#242424] ${
              isEditorialHighlight ? 'border-l-[3px] bg-[#faf8f4] px-3.5 py-2' : ''
            }`}
          >
            {sec.text}
          </p>
        )}

        {sec.format === 'bullets' && (
          <ul
            style={{ fontSize: textSize }}
            className="mt-2 space-y-1 pl-4 leading-[1.48] text-[#242424]"
          >
            {sec.bullets.map((b, i) => (
              <li key={`${sec.id}-b-${i}`} className="list-disc pl-0.5">
                {b}
              </li>
            ))}
          </ul>
        )}

        {sec.format === 'skills' && (
          <ul
            style={{ fontSize: textSize }}
            className={`mt-2 space-y-1.5 leading-[1.48] text-[#242424] ${
              inSidebar ? 'pl-0' : 'pl-4'
            }`}
          >
            {sec.skillGroups.map((sg) => (
              <li
                key={sg.id}
                className={inSidebar ? 'list-none' : 'list-disc pl-0.5'}
              >
                {sg.category && sg.items ? (
                  <>
                    <span className="font-bold text-[#141414]">{sg.category}: </span>
                    <span>{sg.items}</span>
                  </>
                ) : (
                  <span className="font-medium text-[#141414]">
                    {sg.category || sg.items}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}

        {sec.format === 'entries' && (
          <div className={`mt-2 ${entryGapClass}`}>
            {sec.entries.map((ent) => (
              <div key={ent.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <h3
                    style={{ fontSize: subSize }}
                    className="font-bold text-[#141414]"
                  >
                    {ent.title || ent.subtitle}
                  </h3>
                  {ent.period && (
                    <span
                      style={{ fontSize: metaSize }}
                      className={`tabular-nums text-[#4e4a45] ${
                        isSerif ? 'font-normal' : 'font-semibold'
                      }`}
                    >
                      {ent.period}
                    </span>
                  )}
                </div>
                {ent.subtitle && ent.title && (
                  <p
                    style={{
                      fontSize: textSize,
                      color: preset.supportsAccent && !inSidebar ? accent : '#444444',
                    }}
                    className={`mt-0.5 ${
                      isSerif ? 'italic' : 'font-semibold'
                    }`}
                  >
                    {ent.subtitle}
                  </p>
                )}
                {ent.link && (
                  <p
                    style={{ fontSize: metaSize }}
                    className="mt-0.5 break-all text-[#1c3d6e] underline"
                  >
                    {ent.link}
                  </p>
                )}
                {ent.description && (
                  <p
                    style={{ fontSize: textSize }}
                    className="mt-1 whitespace-pre-line leading-[1.48] text-[#282828]"
                  >
                    {ent.description}
                  </p>
                )}
                {ent.bullets.length > 0 && (
                  <ul
                    style={{ fontSize: textSize }}
                    className="mt-1 space-y-1 pl-4 leading-[1.48] text-[#242424]"
                  >
                    {ent.bullets.map((b, bIdx) => (
                      <li key={`${ent.id}-b-${bIdx}`} className="list-disc pl-0.5">
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    );
  };

  const photo = cvDoc.activePhoto;
  const hasHeader = Boolean(
    cvDoc.identity.fullName ||
      cvDoc.identity.targetRole ||
      cvDoc.contactParts.length > 0 ||
      photo
  );

  // ==========================
  // VISUAL SIDEBAR TEMPLATE (Tinted Full Left Rail)
  // ==========================
  if (preset.columns === 2 && preset.twoColumnStyle === 'tinted-sidebar') {
    const sidebarTint = `${accent}12`;
    return (
      <article
        data-testid="custom-cv-sheet"
        data-empty="false"
        data-template={cvDoc.template}
        className={`mx-auto max-w-[794px] overflow-hidden rounded-[2px] border border-black/15 bg-white text-[#141414] shadow-[0_24px_64px_-22px_rgba(0,0,0,0.42)] ${baseFontClass}`}
      >
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Tinted Sidebar */}
          <aside
            style={{ backgroundColor: sidebarTint, borderColor: `${accent}30` }}
            className="border-b px-5 py-6 md:col-span-4 md:border-r md:border-b-0 md:px-6 md:py-9"
          >
            {photo && (
              <div className="mb-4 flex justify-center">
                {renderProfilePhoto(photo, compact ? 74 : 92, accent)}
              </div>
            )}
            <div className="text-left">
              {cvDoc.identity.fullName && (
                <h1
                  style={{ fontSize: pt(15.5) }}
                  className={`${headingFontClass} leading-[1.12] font-bold text-[#111111]`}
                >
                  {cvDoc.identity.fullName}
                </h1>
              )}
              {cvDoc.identity.targetRole && (
                <p
                  style={{ fontSize: pt(9.8), color: accent }}
                  className="mt-1 font-semibold"
                >
                  {cvDoc.identity.targetRole}
                </p>
              )}
            </div>

            {cvDoc.contactParts.length > 0 && (
              <div className="mt-4 space-y-1 border-t border-black/10 pt-3 text-[8.8pt] leading-[1.4] text-[#262626]">
                {cvDoc.contactParts.map((part, idx) => (
                  <p key={`sb-c-${idx}`} className="break-all">
                    {part.text}
                  </p>
                ))}
              </div>
            )}

            <div className="mt-3">
              {cvDoc.leftColumnSections.map((sec) => renderSection(sec, true))}
            </div>
          </aside>

          {/* Right Main Canvas */}
          <div className="px-5 py-6 md:col-span-8 md:px-8 md:py-9">
            {cvDoc.rightColumnSections.map((sec) => renderSection(sec, false))}
          </div>
        </div>
      </article>
    );
  }

  // ==========================
  // BANNER HEADER (Visual Portfolio & Profile Header)
  // ==========================
  const isBannerDark = preset.id === 'visual-portfolio';
  const isProfileBand = preset.id === 'ats-photo-profile';

  const renderStandardHeader = () => {
    if (!hasHeader) return null;

    if (isBannerDark) {
      return (
        <header
          data-testid="custom-cv-sheet-header"
          style={{ backgroundColor: accent }}
          className="-mx-4 -mt-6 mb-4 flex items-center justify-between gap-4 px-5 py-5 text-white sm:-mx-[52px] sm:-mt-[48px] sm:px-[52px] sm:py-7"
        >
          <div className="min-w-0 flex-1">
            {cvDoc.identity.fullName && (
              <h1
                style={{ fontSize: pt(19) }}
                className={`${headingFontClass} leading-[1.08] font-bold`}
              >
                {cvDoc.identity.fullName}
              </h1>
            )}
            {cvDoc.identity.targetRole && (
              <p
                style={{ fontSize: pt(10.5) }}
                className="mt-1 font-medium text-white/90"
              >
                {cvDoc.identity.targetRole}
              </p>
            )}
            {cvDoc.contactParts.length > 0 && (
              <p className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[8.8pt] text-white/85">
                {cvDoc.contactParts.map((part, idx) => (
                  <span key={`${part.text}-${idx}`} className="inline-flex items-center gap-2">
                    {idx > 0 && <span className="text-white/50">|</span>}
                    <span>{part.text}</span>
                  </span>
                ))}
              </p>
            )}
          </div>
          {photo && renderProfilePhoto(photo, compact ? 64 : 80, '#ffffff')}
        </header>
      );
    }

    const isCentered = preset.headerStyle === 'centered';
    const photoLeft = photo && preset.photoPosition === 'top-left';
    const photoRight =
      photo &&
      (preset.photoPosition === 'top-right' || preset.photoPosition === 'banner-right');

    return (
      <header
        data-testid="custom-cv-sheet-header"
        style={{
          borderBottomColor: preset.supportsAccent ? accent : '#141414',
          backgroundColor: isProfileBand ? `${accent}0d` : undefined,
        }}
        className={`pb-3.5 ${
          isProfileBand ? 'rounded-[3px] border border-black/10 px-4 pt-3.5' : 'border-b'
        } ${preset.id === 'calpoly' ? 'border-b-2' : ''}`}
      >
        <div
          className={`flex items-center gap-4 ${
            isCentered ? 'flex-col text-center' : 'justify-between text-left'
          }`}
        >
          {photoLeft && renderProfilePhoto(photo, compact ? 54 : 66, '#d6d3cd')}

          <div className="min-w-0 flex-1">
            {cvDoc.identity.fullName && (
              <h1
                style={{ fontSize: pt(preset.id === 'editorial' ? 18.5 : 17.8) }}
                className={`${headingFontClass} leading-[1.1] font-bold text-[#111111] ${
                  preset.headerStyle === 'uppercase' ? 'tracking-[-0.02em] uppercase' : ''
                }`}
              >
                {cvDoc.identity.fullName}
              </h1>
            )}
            {cvDoc.identity.targetRole && (
              <p
                style={{
                  fontSize: pt(10.2),
                  color: preset.supportsAccent ? accent : '#444444',
                }}
                className={`mt-1 ${
                  preset.fontFamily === 'serif' ? 'italic' : 'font-semibold'
                }`}
              >
                {cvDoc.identity.targetRole}
              </p>
            )}
            {cvDoc.contactParts.length > 0 && (
              <p
                className={`mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9pt] leading-[1.4] text-[#282828] ${
                  isCentered ? 'justify-center' : 'justify-start'
                }`}
              >
                {cvDoc.contactParts.map((part, idx) => (
                  <span key={`${part.text}-${idx}`} className="inline-flex items-center gap-2">
                    {idx > 0 && (
                      <span className="text-[#857d73]" aria-hidden="true">
                        |
                      </span>
                    )}
                    <span className={part.href ? 'font-medium text-[#141210]' : undefined}>
                      {part.text}
                    </span>
                  </span>
                ))}
              </p>
            )}
          </div>

          {photoRight && renderProfilePhoto(photo, compact ? 60 : 76, '#d6d3cd')}
        </div>
      </header>
    );
  };

  // ==========================
  // 2-COLUMN SPLIT (Visual Two-Column, Editorial, Portfolio) vs 1-COLUMN ATS
  // ==========================
  return (
    <article
      data-testid="custom-cv-sheet"
      data-empty="false"
      data-template={cvDoc.template}
      style={
        preset.id === 'editorial' || preset.id === 'visual-editorial'
          ? { borderTopWidth: 4, borderTopColor: accent }
          : undefined
      }
      className={`mx-auto max-w-[794px] overflow-x-hidden rounded-[2px] border border-black/15 bg-white text-[#141414] shadow-[0_24px_64px_-22px_rgba(0,0,0,0.42)] ${sheetPadding} ${baseFontClass}`}
    >
      {renderStandardHeader()}

      {preset.columns === 2 && cvDoc.leftColumnSections.length > 0 ? (
        <div className="mt-2 grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="border-[#ece8e0] md:col-span-4 md:border-r md:pr-5">
            {cvDoc.leftColumnSections.map((sec) => renderSection(sec, true))}
          </div>
          <div className="md:col-span-8">
            {cvDoc.rightColumnSections.map((sec) => renderSection(sec, false))}
          </div>
        </div>
      ) : (
        cvDoc.sections.map((sec) => renderSection(sec, false))
      )}
    </article>
  );
}

export default memo(CustomCvSheet);
