import {
  AUTHOR_PROFILE,
  CERTIFICATES,
  RESEARCH_PUBLICATIONS
} from '@/src/data/portfolioData';
import { TRANSLATIONS, type SupportedLanguage } from '@/src/data/translations';
import {
  getCvFilename,
  isValidExternalUrl,
  type CvTemplateId
} from '@/src/utils/portfolio';

export type CvSectionKey =
  | 'summary'
  | 'education'
  | 'experience'
  | 'engineeringExperience'
  | 'publications'
  | 'technicalSkills'
  | 'certsAndLanguages';

export const CV_TEMPLATE_IDS: CvTemplateId[] = ['harvard', 'columbia', 'calpoly', 'editorial'];

export function getCvSectionOrder(template: CvTemplateId): CvSectionKey[] {
  switch (template) {
    case 'harvard':
      return [
        'summary',
        'education',
        'experience',
        'publications',
        'technicalSkills',
        'certsAndLanguages'
      ];
    case 'columbia':
      return [
        'summary',
        'experience',
        'education',
        'technicalSkills',
        'publications',
        'certsAndLanguages'
      ];
    case 'editorial':
      return [
        'summary',
        'education',
        'technicalSkills',
        'engineeringExperience',
        'publications',
        'certsAndLanguages'
      ];
    case 'calpoly':
    default:
      return [
        'summary',
        'education',
        'technicalSkills',
        'engineeringExperience',
        'publications',
        'certsAndLanguages'
      ];
  }
}

export interface CvEducationItem {
  id: string;
  institution: string;
  degree: string;
  period: string;
  details: string;
}

export interface CvExperienceItem {
  role: string;
  organization: string;
  period: string;
  location: string;
  details: string;
  bullets: string[];
}

export interface CvPublicationItem {
  id: string;
  title: string;
  journal: string;
  year: string;
  url: string;
  accreditationNote?: string;
}

export interface CvSkillCategory {
  title: string;
  items: string[];
}

export interface CvCertificateEntry {
  id: string;
  title: string;
  issuer: string;
  year: string;
  meta?: string;
}

export interface CvDocumentData {
  template: CvTemplateId;
  templateName: string;
  sectionOrder: CvSectionKey[];
  language: SupportedLanguage;
  filename: string;
  fullName: string;
  roleSubtitle: string;
  address: string;
  email: string;
  phone: string;
  labels: {
    summary: string;
    education: string;
    experience: string;
    engineeringExperience: string;
    publications: string;
    technicalSkills: string;
    certsAndLanguages: string;
    certifications: string;
    languages: string;
    viewPublication: string;
  };
  summaryText: string;
  education: CvEducationItem[];
  experience: CvExperienceItem[];
  publications: CvPublicationItem[];
  skillCategories: CvSkillCategory[];
  certifications: CvCertificateEntry[];
  languagesValue: string;
}

export function buildCvDocument(
  language: SupportedLanguage,
  template: CvTemplateId = 'calpoly',
  _originUrl = 'https://daffazain.portfolio'
): CvDocumentData {
  const t = TRANSLATIONS[language];

  const sintaCert = CERTIFICATES.find((c) => c.id === 'cert-sinta3-2024');
  const sintaTrans = sintaCert ? t.certificates.items[sintaCert.id] : undefined;
  const sintaLabel = sintaTrans
    ? `${sintaTrans.displayTitle}, ${sintaCert?.issuer} (${sintaCert?.year})`
    : t.cv.accreditationDocLabel;

  const certifications: CvCertificateEntry[] = CERTIFICATES.filter(
    (c) => c.category !== 'accreditation'
  ).map((cert) => {
    const localized = t.certificates.items[cert.id];
    const parts: string[] = [];
    if (cert.score) {
      parts.push(`${t.certificates.scoreLabel}: ${cert.score}`);
    }
    if (cert.certificateNo) {
      parts.push(`${t.certificates.certNoLabel}: ${cert.certificateNo}`);
    }
    return {
      id: cert.id,
      title: localized?.displayTitle ?? cert.officialTitle,
      issuer: cert.issuer,
      year: cert.year,
      meta: parts.length > 0 ? parts.join(' · ') : undefined
    };
  });

  return {
    template,
    templateName: t.cv.templates[template].name,
    sectionOrder: getCvSectionOrder(template),
    language,
    filename: getCvFilename(language, template),
    fullName: AUTHOR_PROFILE.fullName,
    roleSubtitle: t.cv.roleSubtitle,
    address: t.cv.addressValue,
    email: AUTHOR_PROFILE.email,
    phone: AUTHOR_PROFILE.phone,
    labels: {
      summary: t.cv.sections.summary,
      education: t.cv.sections.education,
      experience: t.cv.sections.experience,
      engineeringExperience: t.cv.sections.engineeringExperience,
      publications: t.cv.sections.publications,
      technicalSkills: t.cv.sections.technicalSkills,
      certsAndLanguages: t.cv.sections.certsAndLanguages,
      certifications: t.cv.certificationsLabel,
      languages: t.cv.languagesLabel,
      viewPublication: t.cv.viewPublicationLabel
    },
    summaryText: t.cv.summaryText,
    education: t.education.primaryEntries.map((entry) => ({
      id: entry.id,
      institution: entry.institution,
      degree: entry.degree,
      period: entry.period,
      details: entry.description
    })),
    experience: t.cv.experience,
    publications: RESEARCH_PUBLICATIONS.map((pub) => ({
      id: pub.id,
      title: pub.title,
      journal: pub.journal,
      year: pub.year,
      url: pub.url,
      accreditationNote:
        pub.id === 'pub-polimesin-2026'
          ? t.cv.sinta2AccreditationLabel
          : pub.id === 'pub-jrm-2025'
            ? `${t.cv.accreditationDocLabel}: ${sintaLabel}`
            : undefined
    })),
    skillCategories: t.about.skillGroups.map((group) => ({
      title: group.title,
      items: group.items
    })),
    certifications,
    languagesValue: t.cv.languagesValue
  };
}

export function getPublicPortfolioOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'https://daffazain.portfolio';
}

export function isDownloadableHttpLink(url: string): boolean {
  return isValidExternalUrl(url) || url.startsWith('mailto:');
}
