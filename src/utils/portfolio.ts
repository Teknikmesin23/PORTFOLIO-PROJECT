export type SupportedLanguage = 'en' | 'id' | 'zh-CN' | 'ja' | 'ko' | 'ru';
export type CvTemplateId = 'harvard' | 'columbia' | 'calpoly' | 'editorial';

export interface WorkItem {
  id: string;
  category: 'Books' | 'Monographs' | 'Essays' | 'Publications';
  year?: string;
  label: string;
  title: string;
  subtitle: string;
  coverLines: string[];
  topics: string[];
  art: 'sunrise' | 'lamp' | 'path' | 'days';
  colors: { cover: string; type: string; spine: string };
  publisher: string;
  pages?: number;
  chapter: string;
  chapterTitle: string;
  excerpt: string;
  extendedExcerpt: string[];
  takeaways: string[];
  externalUrl?: string;
}

export interface EssayItem {
  id: string;
  issue: string;
  date: string;
  title: string;
  topic: 'Behavior' | 'Work' | 'Attention' | 'Time';
  readTime: string;
  summary: string;
  body: string[];
  pullQuote: string;
}

export interface EducationMilestone {
  id: string;
  date: string;
  period: string;
  stage: string;
  title: string;
  institution: string;
  location: string;
  locationUrl: string;
  locationType: 'university' | 'school';
  logoUrl: string;
  badgeCode: string;
  focus: string;
  honors: string;
  summary: string;
  visual: 'foundation' | 'olympiad' | 'informatics' | 'thesis' | 'studio' | 'research';
}

export interface ResearchPublication {
  id: string;
  title: string;
  journal: string;
  year: string;
  url: string;
  summary?: string;
  accreditationNote?: string;
}

export interface CertificateItem {
  id: string;
  officialTitle: string;
  issuer: string;
  year: string;
  issuedDate?: string;
  score?: string;
  certificateNo?: string;
  category: 'credential' | 'accreditation';
  previewSrc: string;
  url: string;
}

export interface ProjectDevelopmentItem {
  iconSrc?: string;
  id: string;
  title: string;
  description: string;
  url: string;
  year?: string;
  tags?: string[];
  linkLabel?: string;
}

export interface ContactFormValues {
  name: string;
  email: string;
  countryCode?: string;
  topic: string;
  message: string;
}

export interface ContactFormErrors {
  name?: string;
  email?: string;
  countryCode?: string;
  message?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim());
}

export function validateContactForm(
  values: ContactFormValues,
  options: { requireCountry?: boolean } = {}
): ContactFormErrors {
  const errors: ContactFormErrors = {};
  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  const trimmedEmail = values.email.trim();
  if (trimmedEmail.length > 0 && !validateEmail(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (options.requireCountry && (!values.countryCode || values.countryCode.trim().length !== 2)) {
    errors.countryCode = 'Please select your country or location.';
  }
  if (values.message.trim().length < 12) {
    errors.message = 'Please write a short note (at least 12 characters).';
  }
  return errors;
}

export function resolveTemplateLanguageByCountry(countryCode?: string): 'id' | 'en' {
  return ['ID', 'MY', 'BN'].includes(countryCode?.trim().toUpperCase() ?? '') ? 'id' : 'en';
}

export function filterWorks(
  works: WorkItem[],
  category: 'All' | WorkItem['category']
): WorkItem[] {
  if (category === 'All') return works;
  return works.filter((w) => w.category === category);
}

export function filterEssays(
  essays: EssayItem[],
  topic: 'All' | EssayItem['topic'],
  query: string
): EssayItem[] {
  const q = query.trim().toLowerCase();
  return essays.filter((essay) => {
    const matchesTopic = topic === 'All' || essay.topic === topic;
    if (!matchesTopic) return false;
    if (!q) return true;
    return (
      essay.title.toLowerCase().includes(q) ||
      essay.summary.toLowerCase().includes(q) ||
      essay.topic.toLowerCase().includes(q)
    );
  });
}

export function formatCounter(index: number, total: number): string {
  const cur = String(index + 1).padStart(2, '0');
  const max = String(total).padStart(2, '0');
  return `${cur} / ${max}`;
}

export function getNextTimelineIndex(
  currentIndex: number,
  total: number,
  step = 1
): number {
  if (total <= 0) return 0;
  return (((currentIndex + step) % total) + total) % total;
}

export function resolveLanguage(code?: string): SupportedLanguage {
  const normalized = code?.trim().toLowerCase();
  switch (normalized) {
    case 'id':
      return 'id';
    case 'zh':
    case 'zh-cn':
    case 'zh_cn':
      return 'zh-CN';
    case 'ja':
      return 'ja';
    case 'ko':
      return 'ko';
    case 'ru':
    case 'rus':
      return 'ru';
    default:
      return 'en';
  }
}

export function resolveCvTemplate(template?: string): CvTemplateId {
  const normalized = template?.trim().toLowerCase();
  switch (normalized) {
    case 'harvard':
      return 'harvard';
    case 'columbia':
      return 'columbia';
    case 'editorial':
      return 'editorial';
    case 'calpoly':
    default:
      return 'calpoly';
  }
}

export function getCvFilename(
  language: SupportedLanguage,
  template: CvTemplateId = 'calpoly'
): string {
  const templateSlugMap: Record<CvTemplateId, string> = {
    harvard: 'Harvard',
    columbia: 'Columbia',
    calpoly: 'CalPoly',
    editorial: 'EditorialATS'
  };
  const suffixMap: Record<SupportedLanguage, string> = {
    en: 'EN',
    id: 'ID',
    'zh-CN': 'ZH-CN',
    ja: 'JA',
    ko: 'KO',
    ru: 'RU'
  };
  return `Ananda_Nur_Daffa_Zain_CV_${templateSlugMap[template]}_${suffixMap[language]}.pdf`;
}

export function stripPhoneSpaces(phone: string): string {
  return phone.replace(/\s+/g, '');
}

export function buildMailtoUrl(email: string, subject?: string, body?: string): string {
  const params: string[] = [];
  if (subject && subject.length > 0) {
    params.push(`subject=${encodeURIComponent(subject)}`);
  }
  if (body && body.length > 0) {
    params.push(`body=${encodeURIComponent(body.replace(/\r\n/g, '\n'))}`);
  }
  return params.length > 0 ? `mailto:${email}?${params.join('&')}` : `mailto:${email}`;
}

export function buildWhatsAppUrl(phone: string, prefill?: string): string {
  const digits = phone.replace(/[^0-9]/g, '');
  const base = `https://wa.me/${digits}`;
  return prefill
    ? `${base}?text=${encodeURIComponent(prefill.replace(/\r\n/g, '\n'))}`
    : base;
}

/** Desktop opens a browser composer; mobile retains the native application route. */
export function normalizeContactRecipients(raw = ''): string | null {
  const addresses = raw.split(/[,;]/).map(item => item.trim()).filter(Boolean);
  if (addresses.some(address => !validateEmail(address))) return null;
  return [...new Set(addresses)].join(',');
}

export function buildContactEmailUrl(email: string, subject: string, body: string, web: boolean, ccRaw = '', bccRaw = ''): string {
  const cc = normalizeContactRecipients(ccRaw);
  const bcc = normalizeContactRecipients(bccRaw);
  if (cc === null || bcc === null) return '';
  if (!web) {
    const url = buildMailtoUrl(email, subject, body);
    const extras = [cc && 'cc=' + encodeURIComponent(cc), bcc && 'bcc=' + encodeURIComponent(bcc)].filter(Boolean).join('&');
    return extras ? url + (url.includes('?') ? '&' : '?') + extras : url;
  }
  const params = new URLSearchParams({ view: 'cm', fs: '1', to: email, su: subject, body: body.replace(/\r\n/g, '\n') });
  if (cc) params.set('cc', cc);
  if (bcc) params.set('bcc', bcc);
  return 'https://mail.google.com/mail/?' + params.toString();
}

export function buildContactWhatsAppUrl(phone: string, body: string, web: boolean): string {
  if (!web) return buildWhatsAppUrl(phone, body);
  const params = new URLSearchParams({ phone: phone.replace(/[^0-9]/g, ''), text: body.replace(/\r\n/g, '\n') });
  return 'https://web.whatsapp.com/send?' + params.toString();
}

export interface ContactTemplateLocaleStrings {
  emailGreeting: string;
  emailIntroPrefix: string;
  emailIntroSuffix: string;
  emailClosingThanks: string;
  emailSignOff: string;
  replyEmailPrefix: string;
  whatsappGreetingPrefix: string;
  whatsappGreetingSuffix: string;
  whatsappClosingThanks: string;
}

export interface ComposedFormDrafts {
  subject: string;
  emailBody: string;
  whatsappBody: string;
}

export function buildComposedFormDrafts(
  input: ContactFormValues,
  tpl: ContactTemplateLocaleStrings
): ComposedFormDrafts {
  const trimmedName = input.name.trim();
  const trimmedReplyEmail = input.email.trim();
  // Keep visitor's written message verbatim without altering language or internal wording
  const verbatimMessage = input.message.replace(/\r\n/g, '\n');

  const emailLines = [
    tpl.emailGreeting,
    '',
    `${tpl.emailIntroPrefix}${trimmedName}${tpl.emailIntroSuffix}`,
    '',
    verbatimMessage,
    '',
    tpl.emailClosingThanks,
    '',
    tpl.emailSignOff,
    trimmedName
  ];

  if (trimmedReplyEmail.length > 0) {
    emailLines.push(`${tpl.replyEmailPrefix}${trimmedReplyEmail}`);
  }

  const whatsappLines = [
    `${tpl.whatsappGreetingPrefix}${trimmedName}${tpl.whatsappGreetingSuffix}`,
    '',
    verbatimMessage,
    '',
    tpl.whatsappClosingThanks
  ];

  return {
    subject: input.topic.trim(),
    emailBody: emailLines.join('\n'),
    whatsappBody: whatsappLines.join('\n')
  };
}

/** A direct-contact draft is intentionally editable, even with partially filled form fields. */
export function buildQuickContactDrafts(
  input: ContactFormValues,
  tpl: ContactTemplateLocaleStrings,
  language: 'en' | 'id',
  countryName?: string
): ComposedFormDrafts {
  const isIndonesian = language === 'id';
  const name = input.name.trim() || (isIndonesian ? '[Nama Anda]' : '[Your name]');
  const topic = input.topic.trim() || (isIndonesian ? 'Pertanyaan melalui portofolio' : 'Inquiry via portfolio');
  const detail = input.message.trim().length > 0
    ? input.message
    : isIndonesian
      ? '[Tuliskan tujuan atau detail kolaborasi Anda di sini.]'
      : '[Add your inquiry or collaboration details here.]';
  const email = validateEmail(input.email) ? input.email.trim() : '';
  const greeting = isIndonesian ? 'Yth. Daffa Zain,' : 'Dear Daffa Zain,';
  const introduction = isIndonesian
    ? `Perkenalkan, saya ${name}. Melalui portofolio ini, saya ingin menghubungi Anda terkait “${topic}”.`
    : `My name is ${name}. I am reaching out through your portfolio regarding “${topic}”.`;
  const country = countryName?.trim();
  const englishCountry = country && ['US', 'GB', 'NL', 'PH', 'AE', 'CZ', 'DO', 'CF', 'CD', 'CG', 'BS', 'MV', 'SC', 'KM'].includes(input.countryCode) && !/^the /i.test(country)
    ? 'the ' + country : country;
  const location = country ? (isIndonesian ? `Salam hangat dari ${country}.` : `Warm greetings from ${englishCountry}.`) : '';
  const reply = email ? tpl.replyEmailPrefix + email : '';
  const signature = [tpl.emailSignOff, name, reply].filter(Boolean).join('\n');
  const thanks = isIndonesian
    ? 'Terima kasih atas waktu dan perhatian Anda. Saya berharap pesan ini dapat menjadi awal komunikasi yang baik.'
    : 'Thank you for your time and consideration. I hope this message opens the way for a meaningful conversation.';
  const chatIntro = isIndonesian
    ? `Halo Daffa Zain, perkenalkan saya ${name}. Saya ingin menghubungi Anda melalui portofolio terkait *${topic}*.`
    : `Hello Daffa Zain, my name is ${name}. I am reaching out through your portfolio regarding *${topic}*.`;
  const chatThanks = isIndonesian
    ? 'Terima kasih atas waktu dan perhatian Anda. Saya berharap kita dapat menjalin komunikasi yang baik.'
    : 'Thank you for your time and consideration. I hope we can connect further.';
  return {
    subject: topic,
    emailBody: [greeting, introduction, detail, thanks, location, signature].filter(Boolean).join('\n\n'),
    whatsappBody: [chatIntro, detail, chatThanks, location ? `_${location}_` : '', [name, reply].filter(Boolean).join('\n')].filter(Boolean).join('\n\n')
  };
}

/** Safe rich clipboard version for Gmail, which accepts plain text via compose URLs. */
export function formatContactEmailHtml(body: string): string {
  const escape = (value: string) => value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char] ?? char));
  return body.split(/\n\n+/).map((paragraph, index) => {
    const lines = paragraph.split('\n').map(escape);
    if (index === 0) return `<p><strong>${lines.join('<br>')}</strong></p>`;
    if (/^(Perkenalkan, saya |My name is )/.test(paragraph)) {
      return `<p>${lines.join('<br>').replace(/(terkait |regarding )“([^”]+)”/g, '$1<strong>“$2”</strong>')}</p>`;
    }
    if (/^(Salam hangat dari |Warm greetings from )/.test(paragraph)) {
      return `<p><em>${lines.join('<br>')}</em></p>`;
    }
    if (/^(Hormat saya,|Sincerely,)/.test(paragraph) && lines.length > 1) {
      lines[1] = `<strong>${lines[1]}</strong>`;
      for (let i = 2; i < lines.length; i++) {
        lines[i] = lines[i].replace(/^(Email balasan: |Reply email: )(.+)$/, '$1<u>$2</u>');
      }
    }
    return `<p>${lines.join('<br>')}</p>`;
  }).join('');
}

export function formatCoordinates(lat: number, lng: number): string {
  const latHem = lat < 0 ? 'S' : 'N';
  const lngHem = lng < 0 ? 'W' : 'E';
  return `${Math.abs(lat).toFixed(5)}° ${latHem}, ${Math.abs(lng).toFixed(5)}° ${lngHem}`;
}

export function isValidExternalUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return /^https:\/\/[^\s]+/i.test(trimmed);
}

export function isOpenableDocumentUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return /^https:\/\/[^\s]+|^\/assets\/[^\s]+/i.test(trimmed);
}

export function isValidCvUrl(url?: string): boolean {
  return isValidExternalUrl(url);
}
