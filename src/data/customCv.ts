import type { SupportedLanguage } from '@/src/utils/portfolio';
import {
  DEFAULT_CV_STUDIO_TEMPLATE_ID,
  getStudioTemplatePreset,
  type CvFontScale,
  type CvMarginPreset,
  type CvSpacingScale,
  type StudioTemplateId,
} from '@/src/data/cvStudioTemplates';

export const CUSTOM_CV_DRAFT_STORAGE_KEY = 'daffa_portfolio_custom_cv_draft_v1';

export const CV_CONTENT_LANGUAGES = ['id', 'en', 'zh-CN', 'ja', 'ko', 'ru'] as const;
export type CvContentLanguage = (typeof CV_CONTENT_LANGUAGES)[number];

export type CvSectionFormat = 'paragraph' | 'bullets' | 'skills' | 'entries';

export type CvBuiltInSectionKind =
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'languages';

export type CvSectionKind = CvBuiltInSectionKind | 'custom';

export interface CvBulletItem {
  id: string;
  text: string;
}

export interface CvSkillGroupItem {
  id: string;
  category: string;
  items: string;
}

export interface CvEntryItem {
  id: string;
  title: string;
  subtitle: string;
  period: string;
  link: string;
  description: string;
  bullets: CvBulletItem[];
}

export interface CvStudioSection {
  id: string;
  kind: CvSectionKind;
  format: CvSectionFormat;
  title: string;
  visible: boolean;
  text: string;
  bullets: CvBulletItem[];
  skillGroups: CvSkillGroupItem[];
  entries: CvEntryItem[];
}

export interface CvTranslatedSectionContent {
  title: string;
  text: string;
  bullets: CvBulletItem[];
  skillGroups: CvSkillGroupItem[];
  entries: CvEntryItem[];
}

export type TranslationMethodStatus = 'on-device' | 'external' | 'manual';

export interface CvTranslatedVersion {
  language: CvContentLanguage;
  targetRole: string;
  location: string;
  sectionOverrides: Record<string, CvTranslatedSectionContent>;
  manuallyEditedSectionIds: string[];
  method: TranslationMethodStatus;
  updatedAt: string;
}

export interface CvStudioIdentity {
  fullName: string;
  targetRole: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  portfolio: string;
}

export interface CvStudioPhoto {
  dataUrl: string;
  showPhoto: boolean;
  shape: 'circle' | 'rounded' | 'square';
}

export interface CvStudioStyleSettings {
  fontScale: CvFontScale;
  spacingScale: CvSpacingScale;
  marginPreset: CvMarginPreset;
  accentColor: string | null;
}

export interface CustomCvDraft {
  version: 2;
  template: StudioTemplateId;
  style: CvStudioStyleSettings;
  photo: CvStudioPhoto | null;
  sourceLanguage: CvContentLanguage;
  cvLanguage: CvContentLanguage;
  identity: CvStudioIdentity;
  sections: CvStudioSection[];
  translations: Partial<Record<CvContentLanguage, CvTranslatedVersion>>;
}

export type CustomCvStartMode = 'starter' | 'blank';

export const DEFAULT_SECTION_TITLES: Record<
  CvContentLanguage,
  Record<CvBuiltInSectionKind, string>
> = {
  en: {
    summary: 'Professional Summary',
    experience: 'Experience',
    education: 'Education',
    skills: 'Skills',
    projects: 'Projects',
    certifications: 'Certifications',
    languages: 'Languages',
  },
  id: {
    summary: 'Ringkasan Profesional',
    experience: 'Pengalaman',
    education: 'Pendidikan',
    skills: 'Keahlian',
    projects: 'Proyek',
    certifications: 'Sertifikasi',
    languages: 'Bahasa',
  },
  'zh-CN': {
    summary: '个人简介',
    experience: '工作经历',
    education: '教育背景',
    skills: '专业技能',
    projects: '项目经验',
    certifications: '证书资质',
    languages: '语言能力',
  },
  ja: {
    summary: '職務要約',
    experience: '職務経歴',
    education: '学歴',
    skills: 'スキル',
    projects: 'プロジェクト',
    certifications: '資格・認定',
    languages: '言語',
  },
  ko: {
    summary: '직무 요약',
    experience: '경력',
    education: '학력',
    skills: '보유 기술',
    projects: '프로젝트',
    certifications: '자격증',
    languages: '언어',
  },
  ru: {
    summary: 'О себе',
    experience: 'Опыт работы',
    education: 'Образование',
    skills: 'Навыки',
    projects: 'Проекты',
    certifications: 'Сертификаты',
    languages: 'Языки',
  },
};

const ALL_DEFAULT_SECTION_TITLES_BY_KIND: Record<CvBuiltInSectionKind, Set<string>> = (
  Object.keys(DEFAULT_SECTION_TITLES.en) as CvBuiltInSectionKind[]
).reduce(
  (acc, kind) => {
    const titles = new Set<string>();
    for (const lang of CV_CONTENT_LANGUAGES) {
      titles.add(DEFAULT_SECTION_TITLES[lang][kind].trim().toLowerCase());
    }
    acc[kind] = titles;
    return acc;
  },
  {} as Record<CvBuiltInSectionKind, Set<string>>
);

/**
 * Automatically updates the CV template language and any untouched built-in
 * starter section headings to match the active website language while leaving
 * user-written content and custom renamed headings untouched.
 */
export function syncStarterSectionTitlesForLanguage(
  draft: CustomCvDraft,
  nextLanguage: CvContentLanguage
): CustomCvDraft {
  let sectionChanged = false;
  const nextSections = draft.sections.map((section) => {
    if (section.kind === 'custom') return section;
    const targetTitle = DEFAULT_SECTION_TITLES[nextLanguage][section.kind];
    const currentNormalized = section.title.trim().toLowerCase();
    const isDefaultTitle =
      currentNormalized.length === 0 ||
      ALL_DEFAULT_SECTION_TITLES_BY_KIND[section.kind].has(currentNormalized);
    if (isDefaultTitle && section.title !== targetTitle) {
      sectionChanged = true;
      return { ...section, title: targetTitle };
    }
    return section;
  });

  if (
    !sectionChanged &&
    draft.sourceLanguage === nextLanguage &&
    draft.cvLanguage === nextLanguage
  ) {
    return draft;
  }

  return {
    ...draft,
    sourceLanguage: nextLanguage,
    cvLanguage: nextLanguage,
    sections: sectionChanged ? nextSections : draft.sections,
  };
}

export function createEntryId(prefix = 'item'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createBuiltInSection(
  kind: CvBuiltInSectionKind,
  lang: CvContentLanguage = 'en',
  customId?: string
): CvStudioSection {
  const title = DEFAULT_SECTION_TITLES[lang][kind];
  const id = customId ?? `sec-${kind}`;

  switch (kind) {
    case 'summary':
      return {
        id,
        kind,
        format: 'paragraph',
        title,
        visible: true,
        text: '',
        bullets: [],
        skillGroups: [],
        entries: [],
      };
    case 'skills':
      return {
        id,
        kind,
        format: 'skills',
        title,
        visible: true,
        text: '',
        bullets: [],
        skillGroups: [],
        entries: [],
      };
    case 'certifications':
    case 'languages':
      return {
        id,
        kind,
        format: kind === 'languages' ? 'skills' : 'entries',
        title,
        visible: true,
        text: '',
        bullets: [],
        skillGroups: [],
        entries: [],
      };
    case 'experience':
    case 'education':
    case 'projects':
    default:
      return {
        id,
        kind,
        format: 'entries',
        title,
        visible: true,
        text: '',
        bullets: [],
        skillGroups: [],
        entries: [],
      };
  }
}

export function createCustomSection(
  title: string,
  format: CvSectionFormat,
  id?: string
): CvStudioSection {
  const cleanTitle = title.trim() || 'Custom Section';
  return {
    id: id ?? createEntryId('sec-custom'),
    kind: 'custom',
    format,
    title: cleanTitle,
    visible: true,
    text: '',
    bullets: format === 'bullets' ? [{ id: createEntryId('bul'), text: '' }] : [],
    skillGroups:
      format === 'skills' ? [{ id: createEntryId('sk'), category: '', items: '' }] : [],
    entries:
      format === 'entries'
        ? [
            {
              id: createEntryId('ent'),
              title: '',
              subtitle: '',
              period: '',
              link: '',
              description: '',
              bullets: [],
            },
          ]
        : [],
  };
}

export function createStarterSections(
  template: StudioTemplateId = DEFAULT_CV_STUDIO_TEMPLATE_ID,
  lang: CvContentLanguage = 'en'
): CvStudioSection[] {
  const order: CvBuiltInSectionKind[] =
    template === 'harvard' || template === 'visual-academic'
      ? ['summary', 'education', 'experience', 'projects', 'skills', 'certifications', 'languages']
      : template === 'calpoly'
        ? ['summary', 'education', 'skills', 'experience', 'projects', 'certifications', 'languages']
        : ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'languages'];

  return order.map((kind) => createBuiltInSection(kind, lang));
}

export function createEmptyCustomCvDraft(
  template: StudioTemplateId = DEFAULT_CV_STUDIO_TEMPLATE_ID,
  startMode: CustomCvStartMode = 'starter',
  sourceLanguage: CvContentLanguage = 'en'
): CustomCvDraft {
  const preset = getStudioTemplatePreset(template);
  return {
    version: 2,
    template: preset.id,
    style: {
      fontScale: preset.defaultFontScale,
      spacingScale: preset.defaultSpacingScale,
      marginPreset: preset.defaultMarginPreset,
      accentColor: null,
    },
    photo: null,
    sourceLanguage,
    cvLanguage: sourceLanguage,
    identity: {
      fullName: '',
      targetRole: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      portfolio: '',
    },
    sections: startMode === 'starter' ? createStarterSections(preset.id, sourceLanguage) : [],
    translations: {},
  };
}

export function createEmptyEntry(): CvEntryItem {
  return {
    id: createEntryId('ent'),
    title: '',
    subtitle: '',
    period: '',
    link: '',
    description: '',
    bullets: [],
  };
}

export function moveArrayItem<T>(list: readonly T[], index: number, direction: -1 | 1): T[] {
  const targetIndex = index + direction;
  if (index < 0 || index >= list.length || targetIndex < 0 || targetIndex >= list.length) {
    return [...list];
  }
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(targetIndex, 0, item);
  return copy;
}

export function reorderArrayItem<T>(list: readonly T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    fromIndex >= list.length ||
    toIndex < 0 ||
    toIndex >= list.length ||
    fromIndex === toIndex
  ) {
    return [...list];
  }
  const copy = [...list];
  const [item] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, item);
  return copy;
}

export function duplicateStudioSection(section: CvStudioSection): CvStudioSection {
  const clonedEntries = section.entries.map((e) => ({
    ...e,
    id: createEntryId('ent'),
    bullets: e.bullets.map((b) => ({ ...b, id: createEntryId('bul') })),
  }));
  return {
    ...section,
    id: createEntryId('sec-dup'),
    kind: 'custom',
    title: `${section.title} (Copy)`,
    bullets: section.bullets.map((b) => ({ ...b, id: createEntryId('bul') })),
    skillGroups: section.skillGroups.map((s) => ({ ...s, id: createEntryId('sk') })),
    entries: clonedEntries,
  };
}

export function switchStudioTemplate(
  draft: CustomCvDraft,
  nextTemplateId: StudioTemplateId
): CustomCvDraft {
  const preset = getStudioTemplatePreset(nextTemplateId);
  return {
    ...draft,
    template: preset.id,
    // Keep all user data, renamed section titles, added sections, order, photo, and translations intact!
    style: {
      ...draft.style,
      fontScale: draft.style.fontScale || preset.defaultFontScale,
      spacingScale: draft.style.spacingScale || preset.defaultSpacingScale,
      marginPreset: draft.style.marginPreset || preset.defaultMarginPreset,
    },
  };
}

export function getResolvedStyleForDocument(draft: CustomCvDraft): {
  fontScale: CvFontScale;
  spacingScale: CvSpacingScale;
  marginPreset: CvMarginPreset;
  accentColor: string;
} {
  const preset = getStudioTemplatePreset(draft.template);
  return {
    fontScale: draft.style.fontScale,
    spacingScale: draft.style.spacingScale,
    marginPreset: draft.style.marginPreset,
    accentColor:
      preset.supportsAccent && draft.style.accentColor
        ? draft.style.accentColor
        : preset.defaultAccent,
  };
}

export function sanitizeExternalHref(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return undefined;
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return undefined;
}

export function getEditableContentForLanguage(
  draft: CustomCvDraft,
  lang: CvContentLanguage = draft.cvLanguage
): {
  targetRole: string;
  location: string;
  sections: CvStudioSection[];
  isTranslatedView: boolean;
  translationMeta: CvTranslatedVersion | null;
} {
  if (lang === draft.sourceLanguage) {
    return {
      targetRole: draft.identity.targetRole,
      location: draft.identity.location,
      sections: draft.sections,
      isTranslatedView: false,
      translationMeta: null,
    };
  }

  const version = draft.translations[lang] ?? null;
  if (!version) {
    return {
      targetRole: draft.identity.targetRole,
      location: draft.identity.location,
      sections: draft.sections,
      isTranslatedView: true,
      translationMeta: null,
    };
  }

  const resolvedSections = draft.sections.map((base) => {
    const ov = version.sectionOverrides[base.id];
    if (!ov) return base;
    return {
      ...base,
      title: ov.title,
      text: ov.text,
      bullets: ov.bullets,
      skillGroups: ov.skillGroups,
      entries: ov.entries,
    };
  });

  return {
    targetRole: version.targetRole ?? draft.identity.targetRole,
    location: version.location ?? draft.identity.location,
    sections: resolvedSections,
    isTranslatedView: true,
    translationMeta: version,
  };
}

export function updateEditableSectionInDraft(
  draft: CustomCvDraft,
  sectionId: string,
  updater: (section: CvStudioSection) => CvStudioSection
): CustomCvDraft {
  if (draft.cvLanguage === draft.sourceLanguage) {
    return {
      ...draft,
      sections: draft.sections.map((s) => (s.id === sectionId ? updater(s) : s)),
    };
  }

  const lang = draft.cvLanguage;
  const active = getEditableContentForLanguage(draft, lang);
  const currentSec = active.sections.find((s) => s.id === sectionId);
  if (!currentSec) return draft;
  const updatedSec = updater(currentSec);

  const existingVersion: CvTranslatedVersion = draft.translations[lang] ?? {
    language: lang,
    targetRole: draft.identity.targetRole,
    location: draft.identity.location,
    sectionOverrides: {},
    manuallyEditedSectionIds: [],
    method: 'manual',
    updatedAt: new Date().toISOString(),
  };

  const editedSet = new Set(existingVersion.manuallyEditedSectionIds);
  editedSet.add(sectionId);

  return {
    ...draft,
    translations: {
      ...draft.translations,
      [lang]: {
        ...existingVersion,
        updatedAt: new Date().toISOString(),
        manuallyEditedSectionIds: Array.from(editedSet),
        sectionOverrides: {
          ...existingVersion.sectionOverrides,
          [sectionId]: {
            title: updatedSec.title,
            text: updatedSec.text,
            bullets: updatedSec.bullets,
            skillGroups: updatedSec.skillGroups,
            entries: updatedSec.entries,
          },
        },
      },
    },
  };
}

export function updateEditableIdentityFieldInDraft(
  draft: CustomCvDraft,
  field: 'targetRole' | 'location',
  value: string
): CustomCvDraft {
  if (draft.cvLanguage === draft.sourceLanguage) {
    return {
      ...draft,
      identity: {
        ...draft.identity,
        [field]: value,
      },
    };
  }

  const lang = draft.cvLanguage;
  const existingVersion: CvTranslatedVersion = draft.translations[lang] ?? {
    language: lang,
    targetRole: draft.identity.targetRole,
    location: draft.identity.location,
    sectionOverrides: {},
    manuallyEditedSectionIds: [],
    method: 'manual',
    updatedAt: new Date().toISOString(),
  };

  return {
    ...draft,
    translations: {
      ...draft.translations,
      [lang]: {
        ...existingVersion,
        [field]: value,
        updatedAt: new Date().toISOString(),
      },
    },
  };
}

export interface NormalizedStudioBullet {
  id: string;
  text: string;
}

export interface NormalizedStudioSkillGroup {
  id: string;
  category: string;
  items: string;
}

export interface NormalizedStudioEntry {
  id: string;
  title: string;
  subtitle: string;
  period: string;
  link: string;
  linkHref?: string;
  description: string;
  bullets: string[];
}

export interface NormalizedStudioSection {
  id: string;
  kind: CvSectionKind;
  format: CvSectionFormat;
  title: string;
  text: string;
  bullets: string[];
  skillGroups: NormalizedStudioSkillGroup[];
  entries: NormalizedStudioEntry[];
}

export interface NormalizedCustomCvDocument {
  template: StudioTemplateId;
  templateName: string;
  category: 'ats-no-photo' | 'ats-with-photo' | 'visual';
  categoryBadge: string;
  uiLanguage: SupportedLanguage;
  cvLanguage: CvContentLanguage;
  filename: string;
  style: {
    fontScale: CvFontScale;
    spacingScale: CvSpacingScale;
    marginPreset: CvMarginPreset;
    accentColor: string;
  };
  activePhoto: CvStudioPhoto | null;
  identity: {
    fullName: string;
    targetRole: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    linkedinHref?: string;
    portfolio: string;
    portfolioHref?: string;
  };
  contactParts: Array<{ text: string; href?: string }>;
  sections: NormalizedStudioSection[];
  leftColumnSections: NormalizedStudioSection[];
  rightColumnSections: NormalizedStudioSection[];
  hasAnyContent: boolean;
}

export function isSectionEmpty(section: NormalizedStudioSection): boolean {
  switch (section.format) {
    case 'paragraph':
      return section.text.length === 0;
    case 'bullets':
      return section.bullets.length === 0;
    case 'skills':
      return section.skillGroups.length === 0;
    case 'entries':
      return section.entries.length === 0;
  }
}

export function getCustomCvFilename(
  fullName: string,
  template: StudioTemplateId,
  cvLanguage: CvContentLanguage = 'en'
): string {
  const cleanName = fullName
    .trim()
    .replace(/[^a-zA-Z0-9\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af\s_-]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 48);
  const slug = template.replace(/[^a-zA-Z0-9]+/g, '_');
  const langTag = cvLanguage.toUpperCase();
  return `${cleanName || 'My_CV'}_CV_${slug}_${langTag}.pdf`;
}

export function buildCustomCvDocument(
  draft: CustomCvDraft,
  uiLanguage: SupportedLanguage
): NormalizedCustomCvDocument {
  const preset = getStudioTemplatePreset(draft.template);
  const resolvedStyle = getResolvedStyleForDocument(draft);
  const content = getEditableContentForLanguage(draft, draft.cvLanguage);

  const fullName = draft.identity.fullName.trim();
  const targetRole = content.targetRole.trim();
  const email = draft.identity.email.trim();
  const phone = draft.identity.phone.trim();
  const location = content.location.trim();
  const linkedin = draft.identity.linkedin.trim();
  const portfolio = draft.identity.portfolio.trim();
  const linkedinHref = sanitizeExternalHref(linkedin);
  const portfolioHref = sanitizeExternalHref(portfolio);

  const contactParts: Array<{ text: string; href?: string }> = [];
  if (location) contactParts.push({ text: location });
  if (email) contactParts.push({ text: email, href: `mailto:${email}` });
  if (phone) {
    contactParts.push({ text: phone, href: `tel:${phone.replace(/\s+/g, '')}` });
  }
  if (linkedin) contactParts.push({ text: linkedin, href: linkedinHref });
  if (portfolio) contactParts.push({ text: portfolio, href: portfolioHref });

  const normalizedSections: NormalizedStudioSection[] = content.sections
    .filter((sec) => sec.visible)
    .map((sec) => {
      const title = sec.title.trim() || 'Untitled Section';
      const text = sec.text.trim();
      const bullets = sec.bullets.map((b) => b.text.trim()).filter(Boolean);
      const skillGroups = sec.skillGroups
        .map((sg) => ({
          id: sg.id,
          category: sg.category.trim(),
          items: sg.items.trim(),
        }))
        .filter((sg) => sg.category || sg.items);
      const entries = sec.entries
        .map((ent) => {
          const link = ent.link.trim();
          return {
            id: ent.id,
            title: ent.title.trim(),
            subtitle: ent.subtitle.trim(),
            period: ent.period.trim(),
            link,
            linkHref: sanitizeExternalHref(link),
            description: ent.description.trim(),
            bullets: ent.bullets.map((b) => b.text.trim()).filter(Boolean),
          };
        })
        .filter(
          (ent) =>
            ent.title ||
            ent.subtitle ||
            ent.period ||
            ent.link ||
            ent.description ||
            ent.bullets.length > 0
        );

      return {
        id: sec.id,
        kind: sec.kind,
        format: sec.format,
        title,
        text,
        bullets,
        skillGroups,
        entries,
      };
    })
    .filter((sec) => !isSectionEmpty(sec));

  // For 2-column visual layouts: place compact metadata/skills/languages/certs in left rail, main narrative in right rail
  const leftColumnSections: NormalizedStudioSection[] = [];
  const rightColumnSections: NormalizedStudioSection[] = [];

  if (preset.columns === 2) {
    for (const sec of normalizedSections) {
      if (
        sec.kind === 'skills' ||
        sec.kind === 'languages' ||
        sec.kind === 'certifications' ||
        sec.format === 'skills'
      ) {
        leftColumnSections.push(sec);
      } else {
        rightColumnSections.push(sec);
      }
    }
    // Fallback if user has only sidebar-type sections or only right-column sections
    if (rightColumnSections.length === 0 && leftColumnSections.length > 0) {
      rightColumnSections.push(...leftColumnSections.splice(0, leftColumnSections.length));
    }
  } else {
    rightColumnSections.push(...normalizedSections);
  }

  const activePhoto =
    preset.supportsPhoto && draft.photo && draft.photo.dataUrl && draft.photo.showPhoto
      ? draft.photo
      : null;

  const hasAnyContent =
    Boolean(fullName || targetRole || contactParts.length > 0 || activePhoto) ||
    normalizedSections.length > 0;

  return {
    template: preset.id,
    templateName: preset.name[uiLanguage] ?? preset.name.en,
    category: preset.category,
    categoryBadge: preset.badgeText[uiLanguage] ?? preset.badgeText.en,
    uiLanguage,
    cvLanguage: draft.cvLanguage,
    filename: getCustomCvFilename(fullName, preset.id, draft.cvLanguage),
    style: resolvedStyle,
    activePhoto,
    identity: {
      fullName,
      targetRole,
      email,
      phone,
      location,
      linkedin,
      linkedinHref,
      portfolio,
      portfolioHref,
    },
    contactParts,
    sections: normalizedSections,
    leftColumnSections,
    rightColumnSections,
    hasAnyContent,
  };
}

function getStorage(explicitStorage?: Storage): Storage | null {
  if (explicitStorage) return explicitStorage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

function isValidContentLanguage(val: unknown): val is CvContentLanguage {
  return (
    val === 'id' ||
    val === 'en' ||
    val === 'zh-CN' ||
    val === 'ja' ||
    val === 'ko' ||
    val === 'ru'
  );
}

function sanitizeBulletList(raw: unknown): CvBulletItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, idx) => {
      if (typeof item === 'string') {
        return { id: `bul-${idx}`, text: item };
      }
      if (item && typeof item === 'object') {
        const obj = item as Partial<CvBulletItem>;
        return {
          id: typeof obj.id === 'string' && obj.id ? obj.id : `bul-${idx}`,
          text: typeof obj.text === 'string' ? obj.text : '',
        };
      }
      return null;
    })
    .filter((x): x is CvBulletItem => x !== null);
}

function sanitizeSkillGroupList(raw: unknown): CvSkillGroupItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, idx) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Partial<CvSkillGroupItem>;
      return {
        id: typeof obj.id === 'string' && obj.id ? obj.id : `sk-${idx}`,
        category: typeof obj.category === 'string' ? obj.category : '',
        items: typeof obj.items === 'string' ? obj.items : '',
      };
    })
    .filter((x): x is CvSkillGroupItem => x !== null);
}

function sanitizeEntryList(raw: unknown): CvEntryItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, idx) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Partial<CvEntryItem>;
      return {
        id: typeof obj.id === 'string' && obj.id ? obj.id : `ent-${idx}`,
        title: typeof obj.title === 'string' ? obj.title : '',
        subtitle: typeof obj.subtitle === 'string' ? obj.subtitle : '',
        period: typeof obj.period === 'string' ? obj.period : '',
        link: typeof obj.link === 'string' ? obj.link : '',
        description: typeof obj.description === 'string' ? obj.description : '',
        bullets: sanitizeBulletList(obj.bullets),
      };
    })
    .filter((x): x is CvEntryItem => x !== null);
}

function sanitizeSection(raw: unknown, idx: number): CvStudioSection | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<CvStudioSection>;
  const format: CvSectionFormat =
    obj.format === 'paragraph' ||
    obj.format === 'bullets' ||
    obj.format === 'skills' ||
    obj.format === 'entries'
      ? obj.format
      : 'entries';
  const kind: CvSectionKind =
    obj.kind === 'summary' ||
    obj.kind === 'experience' ||
    obj.kind === 'education' ||
    obj.kind === 'skills' ||
    obj.kind === 'projects' ||
    obj.kind === 'certifications' ||
    obj.kind === 'languages'
      ? obj.kind
      : 'custom';

  return {
    id: typeof obj.id === 'string' && obj.id ? obj.id : `sec-${idx}`,
    kind,
    format,
    title: typeof obj.title === 'string' && obj.title ? obj.title : `Section ${idx + 1}`,
    visible: obj.visible !== false,
    text: typeof obj.text === 'string' ? obj.text : '',
    bullets: sanitizeBulletList(obj.bullets),
    skillGroups: sanitizeSkillGroupList(obj.skillGroups),
    entries: sanitizeEntryList(obj.entries),
  };
}

function migrateV1DraftToV2(obj: Record<string, unknown>): CustomCvDraft {
  const preset = getStudioTemplatePreset(
    typeof obj.template === 'string' ? obj.template : DEFAULT_CV_STUDIO_TEMPLATE_ID
  );
  const idObj = (obj.identity && typeof obj.identity === 'object' ? obj.identity : {}) as Partial<CvStudioIdentity>;
  const sections = createStarterSections(preset.id, 'en');

  const setSec = (kind: CvBuiltInSectionKind, mutate: (s: CvStudioSection) => CvStudioSection) => {
    const idx = sections.findIndex((s) => s.kind === kind);
    if (idx >= 0) sections[idx] = mutate(sections[idx]);
  };

  if (typeof obj.summary === 'string') {
    setSec('summary', (s) => ({ ...s, text: obj.summary as string }));
  }

  if (Array.isArray(obj.experience)) {
    setSec('experience', (s) => ({
      ...s,
      entries: (obj.experience as Array<Record<string, unknown>>).map((e, i) => ({
        id: typeof e?.id === 'string' ? e.id : `exp-${i}`,
        title: typeof e?.role === 'string' ? e.role : '',
        subtitle: typeof e?.company === 'string' ? e.company : '',
        period: typeof e?.period === 'string' ? e.period : '',
        link: '',
        description: '',
        bullets:
          typeof e?.bulletsText === 'string'
            ? e.bulletsText
                .split('\n')
                .map((b) => b.replace(/^\s*[•\-*]\s*/, '').trim())
                .filter(Boolean)
                .map((text, bIdx) => ({ id: `exp-${i}-b-${bIdx}`, text }))
            : [],
      })),
    }));
  }

  if (Array.isArray(obj.education)) {
    setSec('education', (s) => ({
      ...s,
      entries: (obj.education as Array<Record<string, unknown>>).map((e, i) => ({
        id: typeof e?.id === 'string' ? e.id : `edu-${i}`,
        title: typeof e?.institution === 'string' ? e.institution : '',
        subtitle: typeof e?.program === 'string' ? e.program : '',
        period: typeof e?.period === 'string' ? e.period : '',
        link: '',
        description: typeof e?.details === 'string' ? e.details : '',
        bullets: [],
      })),
    }));
  }

  if (Array.isArray(obj.skills)) {
    setSec('skills', (s) => ({
      ...s,
      skillGroups: (obj.skills as Array<Record<string, unknown>>).map((sk, i) => ({
        id: typeof sk?.id === 'string' ? sk.id : `sk-${i}`,
        category: typeof sk?.category === 'string' ? sk.category : '',
        items: typeof sk?.items === 'string' ? sk.items : '',
      })),
    }));
  }

  if (Array.isArray(obj.projects)) {
    setSec('projects', (s) => ({
      ...s,
      entries: (obj.projects as Array<Record<string, unknown>>).map((p, i) => ({
        id: typeof p?.id === 'string' ? p.id : `proj-${i}`,
        title: typeof p?.title === 'string' ? p.title : '',
        subtitle: '',
        period: typeof p?.period === 'string' ? p.period : '',
        link: typeof p?.link === 'string' ? p.link : '',
        description: typeof p?.description === 'string' ? p.description : '',
        bullets: [],
      })),
    }));
  }

  if (Array.isArray(obj.certifications)) {
    setSec('certifications', (s) => ({
      ...s,
      entries: (obj.certifications as Array<Record<string, unknown>>).map((c, i) => ({
        id: typeof c?.id === 'string' ? c.id : `cert-${i}`,
        title: typeof c?.title === 'string' ? c.title : '',
        subtitle: typeof c?.issuer === 'string' ? c.issuer : '',
        period: typeof c?.year === 'string' ? c.year : '',
        link: '',
        description: '',
        bullets: [],
      })),
    }));
  }

  if (Array.isArray(obj.languages)) {
    setSec('languages', (s) => ({
      ...s,
      skillGroups: (obj.languages as Array<Record<string, unknown>>).map((l, i) => ({
        id: typeof l?.id === 'string' ? l.id : `lang-${i}`,
        category: typeof l?.name === 'string' ? l.name : '',
        items: typeof l?.proficiency === 'string' ? l.proficiency : '',
      })),
    }));
  }

  return {
    version: 2,
    template: preset.id,
    style: {
      fontScale: preset.defaultFontScale,
      spacingScale: preset.defaultSpacingScale,
      marginPreset: preset.defaultMarginPreset,
      accentColor: null,
    },
    photo: null,
    sourceLanguage: 'en',
    cvLanguage: 'en',
    identity: {
      fullName: typeof idObj.fullName === 'string' ? idObj.fullName : '',
      targetRole: typeof idObj.targetRole === 'string' ? idObj.targetRole : '',
      email: typeof idObj.email === 'string' ? idObj.email : '',
      phone: typeof idObj.phone === 'string' ? idObj.phone : '',
      location: typeof idObj.location === 'string' ? idObj.location : '',
      linkedin: typeof idObj.linkedin === 'string' ? idObj.linkedin : '',
      portfolio: typeof idObj.portfolio === 'string' ? idObj.portfolio : '',
    },
    sections,
    translations: {},
  };
}

export function sanitizeDraftObject(raw: unknown): CustomCvDraft | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  if (obj.version !== 2 && !Array.isArray(obj.sections)) {
    return migrateV1DraftToV2(obj);
  }

  const preset = getStudioTemplatePreset(
    typeof obj.template === 'string' ? obj.template : DEFAULT_CV_STUDIO_TEMPLATE_ID
  );
  const idObj = (obj.identity && typeof obj.identity === 'object' ? obj.identity : {}) as Partial<CvStudioIdentity>;
  const styleObj = (obj.style && typeof obj.style === 'object' ? obj.style : {}) as Partial<CvStudioStyleSettings>;

  const rawPhoto = obj.photo && typeof obj.photo === 'object' ? (obj.photo as Partial<CvStudioPhoto>) : null;
  const photo: CvStudioPhoto | null =
    rawPhoto &&
    typeof rawPhoto.dataUrl === 'string' &&
    /^data:image\/(png|jpeg|jpg);base64,/i.test(rawPhoto.dataUrl)
      ? {
          dataUrl: rawPhoto.dataUrl,
          showPhoto: rawPhoto.showPhoto !== false,
          shape:
            rawPhoto.shape === 'circle' || rawPhoto.shape === 'square' || rawPhoto.shape === 'rounded'
              ? rawPhoto.shape
              : 'rounded',
        }
      : null;

  const sourceLanguage: CvContentLanguage = isValidContentLanguage(obj.sourceLanguage)
    ? obj.sourceLanguage
    : 'en';
  const cvLanguage: CvContentLanguage = isValidContentLanguage(obj.cvLanguage)
    ? obj.cvLanguage
    : sourceLanguage;

  const sections = Array.isArray(obj.sections)
    ? obj.sections.map((s, idx) => sanitizeSection(s, idx)).filter((x): x is CvStudioSection => x !== null)
    : createStarterSections(preset.id, sourceLanguage);

  const translations: Partial<Record<CvContentLanguage, CvTranslatedVersion>> = {};
  if (obj.translations && typeof obj.translations === 'object') {
    for (const [k, v] of Object.entries(obj.translations as Record<string, unknown>)) {
      if (!isValidContentLanguage(k) || !v || typeof v !== 'object') continue;
      const ver = v as Partial<CvTranslatedVersion>;
      const overrides: Record<string, CvTranslatedSectionContent> = {};
      if (ver.sectionOverrides && typeof ver.sectionOverrides === 'object') {
        for (const [secId, ovRaw] of Object.entries(ver.sectionOverrides)) {
          if (!ovRaw || typeof ovRaw !== 'object') continue;
          const ov = ovRaw as Partial<CvTranslatedSectionContent>;
          overrides[secId] = {
            title: typeof ov.title === 'string' ? ov.title : secId,
            text: typeof ov.text === 'string' ? ov.text : '',
            bullets: sanitizeBulletList(ov.bullets),
            skillGroups: sanitizeSkillGroupList(ov.skillGroups),
            entries: sanitizeEntryList(ov.entries),
          };
        }
      }
      translations[k] = {
        language: k,
        targetRole: typeof ver.targetRole === 'string' ? ver.targetRole : '',
        location: typeof ver.location === 'string' ? ver.location : '',
        sectionOverrides: overrides,
        manuallyEditedSectionIds: Array.isArray(ver.manuallyEditedSectionIds)
          ? ver.manuallyEditedSectionIds.filter((x): x is string => typeof x === 'string')
          : [],
        method:
          ver.method === 'on-device' || ver.method === 'external' || ver.method === 'manual'
            ? ver.method
            : 'manual',
        updatedAt: typeof ver.updatedAt === 'string' ? ver.updatedAt : new Date().toISOString(),
      };
    }
  }

  return {
    version: 2,
    template: preset.id,
    style: {
      fontScale:
        styleObj.fontScale === 'compact' || styleObj.fontScale === 'normal' || styleObj.fontScale === 'large'
          ? styleObj.fontScale
          : preset.defaultFontScale,
      spacingScale:
        styleObj.spacingScale === 'tight' || styleObj.spacingScale === 'normal' || styleObj.spacingScale === 'relaxed'
          ? styleObj.spacingScale
          : preset.defaultSpacingScale,
      marginPreset:
        styleObj.marginPreset === 'narrow' || styleObj.marginPreset === 'normal' || styleObj.marginPreset === 'wide'
          ? styleObj.marginPreset
          : preset.defaultMarginPreset,
      accentColor:
        typeof styleObj.accentColor === 'string' && /^#[0-9a-f]{6}$/i.test(styleObj.accentColor)
          ? styleObj.accentColor
          : null,
    },
    photo,
    sourceLanguage,
    cvLanguage,
    identity: {
      fullName: typeof idObj.fullName === 'string' ? idObj.fullName : '',
      targetRole: typeof idObj.targetRole === 'string' ? idObj.targetRole : '',
      email: typeof idObj.email === 'string' ? idObj.email : '',
      phone: typeof idObj.phone === 'string' ? idObj.phone : '',
      location: typeof idObj.location === 'string' ? idObj.location : '',
      linkedin: typeof idObj.linkedin === 'string' ? idObj.linkedin : '',
      portfolio: typeof idObj.portfolio === 'string' ? idObj.portfolio : '',
    },
    sections,
    translations,
  };
}

export function saveCustomCvDraftToStorage(
  draft: CustomCvDraft,
  explicitStorage?: Storage
): string {
  const savedAt = new Date().toISOString();
  const storage = getStorage(explicitStorage);
  if (storage) {
    try {
      storage.setItem(
        CUSTOM_CV_DRAFT_STORAGE_KEY,
        JSON.stringify({ savedAt, draft })
      );
    } catch {
      // ignore storage quota errors
    }
  }
  return savedAt;
}

export function loadCustomCvDraftFromStorage(
  explicitStorage?: Storage
): { draft: CustomCvDraft; savedAt: string | null } | null {
  const storage = getStorage(explicitStorage);
  if (!storage) return null;
  try {
    const raw = storage.getItem(CUSTOM_CV_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { savedAt?: string; draft?: unknown } | CustomCvDraft;
    if (parsed && typeof parsed === 'object' && 'draft' in parsed) {
      const sanitized = sanitizeDraftObject(parsed.draft);
      if (!sanitized) return null;
      return {
        draft: sanitized,
        savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : null,
      };
    }
    const sanitized = sanitizeDraftObject(parsed);
    return sanitized ? { draft: sanitized, savedAt: null } : null;
  } catch {
    return null;
  }
}

export function clearCustomCvDraftFromStorage(explicitStorage?: Storage): void {
  const storage = getStorage(explicitStorage);
  if (!storage) return;
  try {
    storage.removeItem(CUSTOM_CV_DRAFT_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
