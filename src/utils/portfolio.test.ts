import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  buildComposedFormDrafts,
  buildMailtoUrl,
  buildWhatsAppUrl,
  filterEssays,
  filterWorks,
  formatCoordinates,
  formatCounter,
  getCvFilename,
  getNextTimelineIndex,
  isOpenableDocumentUrl,
  isValidCvUrl,
  isValidExternalUrl,
  resolveCvTemplate,
  resolveLanguage,
  resolveTemplateLanguageByCountry,
  stripPhoneSpaces,
  validateContactForm,
  validateEmail,
  type CvTemplateId,
  type SupportedLanguage
} from './portfolio';
import {
  TOTAL_WORLD_COUNTRIES,
  filterCountryOptions,
  getCountryDisplayName,
  getCountryOptions
} from '../data/countries';
import { area, clipRect, rng, shatter, strike } from './glassShatter';
import { ensureWritableFetch } from './browserCompat';
import {
  AUTHOR_PROFILE,
  CERTIFICATES,
  EDUCATION_MILESTONES,
  GALLERY_ARTWORKS,
  JOURNAL_ESSAYS,
  PORTFOLIO_WORKS,
  PROJECT_DEVELOPMENTS,
  RESEARCH_PUBLICATIONS
} from '../data/portfolioData';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../data/translations';
import {
  CV_TEMPLATE_IDS,
  buildCvDocument,
  getCvSectionOrder
} from '../data/cvBuilder';
import { generateCvPdf } from './cvPdf';
import {
  SPOTIFY_ICON_URL,
  SPOTIFY_PLAYLIST_ID,
  formatDurationMs,
  formatTotalDurationMs,
  isValidSpotifyId,
  normalizeSpotifyOEmbedPayload,
  normalizeSpotifyPlaylistPayload,
  parseSpotifyEmbedPlaybackUpdate,
  resolveTrackByUri,
  sanitizeHttpsUrl,
  sanitizeSpotifyOpenUrl,
  shouldPollMetadata,
} from './spotifyPlaylist';
import { PORTRAIT_DIMENSIONS, PORTRAIT_SRC } from '../styles/editorialAssets';
import {
  ADMIN_AVATAR_URL,
  ADMIN_DISPLAY_NAME,
  ADMIN_ROLE_LABEL,
  AVATAR_MAX_FILE_BYTES,
  COMMENT_MAX_LENGTH,
  DELETE_WINDOW_MS,
  appendStickerToken,
  applyReactionDelta,
  buildCommentThreads,
  buildVisitorHeatmapWeeks,
  canDeleteOwnComment,
  countActiveComments,
  getAuthorInitials,
  getRemainingDeleteWindowMs,
  insertEmojiAtCursor,
  loadVisitorAvatar,
  normalizeCommentRecord,
  parseMessageSegments,
  registerPresenceTab,
  removeCommentById,
  sanitizeAvatarUrl,
  saveVisitorAvatar,
  unregisterPresenceTab,
  upsertCommentSorted,
  validateAvatarFile,
  validateCommentInput
} from './comments';
import {
  ADMIN_LONG_PRESS_MS,
  ADMIN_SHORTCUT_WINDOW_MS,
  INITIAL_ADMIN_SHORTCUT_STATE,
  advanceAdminShortcut,
  hasLongPressMoved,
  isEditableEventTarget
} from './adminTriggers';
import { COMMENTS_TRANSLATIONS } from '../data/commentsTranslations';
import {
  AdminSessionExpiredError,
  SchemaMigrationPendingError,
  submitCommentWithClient,
} from './supabaseComments';
import {
  DEFAULT_SELECTED_REGION_ID,
  DUAL_REGION_VIEWPORT,
  LOCATION_BOUNDARY_SOURCE,
  LOCATION_REGIONS,
  buildRegionsFeatureCollection,
  getLocationRegionById,
} from '../data/locationRegions';
import {
  CUSTOM_CV_DRAFT_STORAGE_KEY,
  buildCustomCvDocument,
  clearCustomCvDraftFromStorage,
  createCustomSection,
  createEmptyCustomCvDraft,
  duplicateStudioSection,
  getEditableContentForLanguage,
  loadCustomCvDraftFromStorage,
  moveArrayItem,
  reorderArrayItem,
  sanitizeExternalHref,
  saveCustomCvDraftToStorage,
  DEFAULT_SECTION_TITLES,
  switchStudioTemplate,
  syncStarterSectionTitlesForLanguage,
  updateEditableSectionInDraft,
  type CustomCvDraft,
} from '../data/customCv';
import {
  buildWorkItemFromInput,
  getExperienceAdminLabels,
  mergeExperienceRecords,
  sanitizeBookExternalUrl,
  validateExperienceRecordInput,
  workItemToEditorInput,
} from './experienceRecords';
import {
  CV_STUDIO_CATEGORIES,
  CV_STUDIO_TEMPLATES,
  CV_STUDIO_TEMPLATE_IDS,
  getTemplatesByCategory,
} from '../data/cvStudioTemplates';
import { CUSTOM_CV_TRANSLATIONS } from '../data/customCvTranslations';
import {
  createManualLanguageVersion,
  protectTranslatableText,
  restoreProtectedText,
  translateCvContent,
} from './cvTranslation';
import { generateCustomCvPdf } from './customCvPdf';

const ALL_LANGUAGES: SupportedLanguage[] = ['en', 'id', 'zh-CN', 'ja', 'ko', 'ru'];

test('validateEmail accepts valid emails and rejects malformed ones', () => {
  assert.equal(validateEmail('zaindaffa2005@gmail.com'), true);
  assert.equal(validateEmail('  reader@press.co.uk  '), true);
  assert.equal(validateEmail('invalid-email'), false);
  assert.equal(validateEmail('missing@domain'), false);
  assert.equal(validateEmail(''), false);
});

test('validateContactForm requires name/message, makes reply email optional, and validates non-empty email', () => {
  const emptyErrors = validateContactForm({
    name: '',
    email: '',
    topic: 'Engineering Opportunity',
    message: ''
  });
  assert.ok(emptyErrors.name);
  assert.equal(emptyErrors.email, undefined);
  assert.ok(emptyErrors.message);

  const malformedEmailErrors = validateContactForm({
    name: 'Alex Rivera',
    email: 'not-an-email',
    topic: 'Engineering Opportunity',
    message: 'We would love to collaborate on a manufacturing and piping project.'
  });
  assert.equal(malformedEmailErrors.name, undefined);
  assert.ok(malformedEmailErrors.email);
  assert.equal(malformedEmailErrors.message, undefined);

  const okBlankEmail = validateContactForm({
    name: 'Alex Rivera',
    email: '',
    topic: 'Engineering Opportunity',
    message: 'We would love to collaborate on a manufacturing and piping project.'
  });
  assert.deepEqual(okBlankEmail, {});

  const okWithEmail = validateContactForm({
    name: 'Alex Rivera',
    email: 'alex@company.com',
    topic: 'Engineering Opportunity',
    message: 'We would love to collaborate on a manufacturing and piping project.'
  });
  assert.deepEqual(okWithEmail, {});
});

test('filterWorks returns all or category-matched works', () => {
  assert.equal(filterWorks(PORTFOLIO_WORKS, 'All').length, 4);
  assert.equal(filterWorks(PORTFOLIO_WORKS, 'Publications').length, 2);
  assert.equal(filterWorks(PORTFOLIO_WORKS, 'Monographs').length, 1);
  assert.equal(filterWorks(PORTFOLIO_WORKS, 'Essays').length, 1);
});

test('filterEssays filters by topic and search query accurately', () => {
  assert.equal(filterEssays(JOURNAL_ESSAYS, 'All', '').length, JOURNAL_ESSAYS.length);
  assert.equal(filterEssays(JOURNAL_ESSAYS, 'Work', '').length, 2);
  assert.equal(filterEssays(JOURNAL_ESSAYS, 'Attention', '').length, 1);
  assert.equal(filterEssays(JOURNAL_ESSAYS, 'All', 'thermal').length, 1);
  assert.equal(filterEssays(JOURNAL_ESSAYS, 'Work', 'thermal').length, 0);
});

test('formatCounter zero-pads indices cleanly', () => {
  assert.equal(formatCounter(0, 4), '01 / 04');
  assert.equal(formatCounter(3, 12), '04 / 12');
});

test('getNextTimelineIndex wraps forward and backward seamlessly', () => {
  assert.equal(EDUCATION_MILESTONES.length, 5);
  assert.equal(getNextTimelineIndex(0, 5), 1);
  assert.equal(getNextTimelineIndex(4, 5), 0);
  assert.equal(getNextTimelineIndex(0, 5, -1), 4);
  assert.equal(getNextTimelineIndex(2, 0), 0);
});

test('glassShatter rng and polygon clipping tile pane deterministically', () => {
  const r1 = rng(42);
  const r2 = rng(42);
  assert.equal(r1(), r2());
  assert.equal(r1(), r2());

  const clipped = clipRect(
    [
      [-1, -1],
      [4, -1],
      [4, 4],
      [-1, 4]
    ],
    2.7,
    3.5
  );
  assert.ok(Math.abs(area(clipped) - 2.7 * 3.5) < 1e-6);

  const shards = shatter(2.7, 3.5, 1.35, 1.75, 7);
  assert.ok(shards.length > 40);
  const totalArea = shards.reduce((acc, poly) => acc + area(poly), 0);
  assert.ok(Math.abs(totalArea - 2.7 * 3.5) < 1e-3);
});

test('glassShatter strike phases progress cleanly from crack to done', () => {
  assert.deepEqual(strike(-0.1), { crack: 0, burst: 0, reform: 0, done: false });
  assert.equal(strike(0.32).crack, 1);
  assert.equal(strike(0.32).burst, 0);
  assert.ok(strike(1.2).burst > 0 && strike(1.2).burst < 1);
  assert.ok(strike(2.2).reform > 0 && strike(2.2).reform < 1);
  assert.equal(strike(2.55).done, true);
});

test('language options, templates, urls, and filenames follow exact specifications', () => {
  assert.equal(resolveLanguage(undefined), 'en');
  assert.equal(resolveLanguage('fr'), 'en');
  assert.equal(resolveLanguage('id'), 'id');
  assert.equal(resolveLanguage('KO'), 'ko');
  assert.equal(resolveLanguage('ja'), 'ja');
  assert.equal(resolveLanguage('zh'), 'zh-CN');
  assert.equal(resolveLanguage('zh-CN'), 'zh-CN');
  assert.equal(resolveLanguage('ru'), 'ru');
  assert.equal(resolveLanguage('RUS'), 'ru');

  assert.equal(resolveCvTemplate(undefined), 'calpoly');
  assert.equal(resolveCvTemplate('unknown'), 'calpoly');
  assert.equal(resolveCvTemplate('harvard'), 'harvard');
  assert.equal(resolveCvTemplate('Columbia'), 'columbia');
  assert.equal(resolveCvTemplate('CALPOLY'), 'calpoly');
  assert.equal(resolveCvTemplate('editorial'), 'editorial');

  assert.deepEqual(CV_TEMPLATE_IDS, ['harvard', 'columbia', 'calpoly', 'editorial']);

  assert.deepEqual(
    LANGUAGE_OPTIONS.map((o) => ({ code: o.code, short: o.short, nativeName: o.nativeName })),
    [
      { code: 'en', short: 'ENG', nativeName: 'English' },
      { code: 'id', short: 'IDN', nativeName: 'Bahasa Indonesia' },
      { code: 'zh-CN', short: 'CHN', nativeName: '简体中文' },
      { code: 'ja', short: 'JPN', nativeName: '日本語' },
      { code: 'ko', short: 'KOR', nativeName: '한국어' },
      { code: 'ru', short: 'RUS', nativeName: 'Русский' }
    ]
  );

  assert.equal(getCvFilename('en'), 'Ananda_Nur_Daffa_Zain_CV_CalPoly_EN.pdf');
  assert.equal(getCvFilename('en', 'harvard'), 'Ananda_Nur_Daffa_Zain_CV_Harvard_EN.pdf');
  assert.equal(getCvFilename('id', 'columbia'), 'Ananda_Nur_Daffa_Zain_CV_Columbia_ID.pdf');
  assert.equal(getCvFilename('zh-CN', 'calpoly'), 'Ananda_Nur_Daffa_Zain_CV_CalPoly_ZH-CN.pdf');
  assert.equal(getCvFilename('ja', 'harvard'), 'Ananda_Nur_Daffa_Zain_CV_Harvard_JA.pdf');
  assert.equal(getCvFilename('ko', 'columbia'), 'Ananda_Nur_Daffa_Zain_CV_Columbia_KO.pdf');
  assert.equal(getCvFilename('ru', 'calpoly'), 'Ananda_Nur_Daffa_Zain_CV_CalPoly_RU.pdf');
  assert.equal(getCvFilename('en', 'editorial'), 'Ananda_Nur_Daffa_Zain_CV_EditorialATS_EN.pdf');

  assert.equal(AUTHOR_PROFILE.email, 'zaindaffa2005@gmail.com');
  assert.equal(buildWhatsAppUrl('+62 813 1313 206'), 'https://wa.me/628131313206');
  assert.equal(
    formatCoordinates(-7.542766441585907, 108.91948746975689),
    '7.54277° S, 108.91949° E'
  );
  assert.equal(isValidExternalUrl(''), false);
  assert.equal(isValidCvUrl('https://e-jurnal.pnl.ac.id/polimesin/article/viewFile/7558/5776'), true);
});

test('CV section orders and SINTA 2 vs SINTA 3 accreditations match exact requirements', () => {
  assert.deepEqual(getCvSectionOrder('harvard'), [
    'summary',
    'education',
    'experience',
    'publications',
    'technicalSkills',
    'certsAndLanguages'
  ]);
  assert.deepEqual(getCvSectionOrder('columbia'), [
    'summary',
    'experience',
    'education',
    'technicalSkills',
    'publications',
    'certsAndLanguages'
  ]);
  assert.deepEqual(getCvSectionOrder('calpoly'), [
    'summary',
    'education',
    'technicalSkills',
    'engineeringExperience',
    'publications',
    'certsAndLanguages'
  ]);
  assert.deepEqual(getCvSectionOrder('editorial'), [
    'summary',
    'education',
    'technicalSkills',
    'engineeringExperience',
    'publications',
    'certsAndLanguages'
  ]);

  const polimesin = RESEARCH_PUBLICATIONS.find((p) => p.id === 'pub-polimesin-2026');
  const jrm = RESEARCH_PUBLICATIONS.find((p) => p.id === 'pub-jrm-2025');
  assert.ok(polimesin?.accreditationNote?.includes('SINTA 2'));
  assert.ok(jrm?.accreditationNote?.includes('SINTA 3'));

  const workPolimesin = PORTFOLIO_WORKS.find((w) => w.id === 'polimesin-cnc-2026');
  const workJrm = PORTFOLIO_WORKS.find((w) => w.id === 'jrm-pca-kmeans-2025');
  const workPertamina = PORTFOLIO_WORKS.find((w) => w.id === 'pertamina-rla-wtp');
  const workUmyLab = PORTFOLIO_WORKS.find((w) => w.id === 'umy-lab-assistant');

  assert.ok(workPolimesin?.publisher.includes('SINTA 2'));
  assert.ok(workJrm?.publisher.includes('SINTA 3'));
  assert.equal(workPolimesin?.pages, undefined);
  assert.equal(workJrm?.pages, undefined);
  assert.ok(workPertamina);
  assert.equal(workPertamina?.pages, undefined);
  assert.equal(workPertamina?.year, undefined);
  assert.ok(workUmyLab);
  assert.equal(workUmyLab?.pages, undefined);
  assert.equal(workUmyLab?.year, undefined);
});

test('all 6 languages expose complete bio, 4 skill groups, 5 education links, 6 certificates, 4 works, 6 gallery plates, 5 essays, and 4 CV templates', () => {
  assert.equal(CERTIFICATES.length, 6);
  assert.equal(RESEARCH_PUBLICATIONS.length, 2);

  for (const lang of ALL_LANGUAGES) {
    const t = TRANSLATIONS[lang];
    assert.ok(t.about.bio.includes('Ananda Nur Daffa Zain'));
    assert.equal(t.about.skillGroups.length, 4);
    assert.equal(t.education.primaryEntries.length, 2);
    assert.equal(t.education.earlierEntries.length, 3);
    assert.equal(Object.keys(t.certificates.items).length, 6);
    assert.equal(Object.keys(t.cv.templates).length, 4);
    assert.equal(t.gallery.plates.length, 6);
    assert.equal(Object.keys(t.journal.essays).length, JOURNAL_ESSAYS.length);

    const pBook = t.books.items['pertamina-rla-wtp'];
    const uBook = t.books.items['umy-lab-assistant'];
    assert.ok(pBook);
    assert.ok(pBook.coverLines.join(' ').includes('RLA WTP 1 & 2'));
    assert.ok(pBook.extendedExcerpt.join(' ').includes('RLA'));
    assert.equal(pBook.takeaways.length, 3);
    assert.ok(uBook);
    assert.ok(uBook.extendedExcerpt.join(' ').includes('TS'));
    assert.ok(uBook.extendedExcerpt.join(' ').includes('YS'));
    assert.equal(uBook.takeaways.length, 3);
    assert.ok(!t.books.readExcerpt.toLowerCase().includes('abstract'));
    assert.ok(!t.hero.description.includes('\u2014') && !t.hero.description.includes('\u2013'));
    assert.ok(!t.about.bio.includes('\u2014') && !t.about.bio.includes('\u2013'));
    assert.ok(!t.cv.summaryText.includes('\u2014') && !t.cv.summaryText.includes('\u2013'));
    assert.ok(t.cv.summaryText.includes('Chang Gung University'), `Missing Chang Gung University in ${lang}`);
    assert.ok(t.cv.summaryText.includes('Water Treatment Plant'), `Missing Water Treatment Plant in ${lang}`);
    assert.ok(t.cv.summaryText.includes('RLA'), `Missing RLA in ${lang}`);
    assert.ok(t.education.chronicleHeading.length > 0, `Missing chronicleHeading in ${lang}`);
    assert.ok(t.education.viewSchoolDetail.length > 0, `Missing viewSchoolDetail in ${lang}`);
    assert.ok(!t.cv.languagesValue.includes('\u2014') && !t.cv.languagesValue.includes('\u2013'));
  }

  for (const milestone of EDUCATION_MILESTONES) {
    assert.ok(
      milestone.logoUrl.startsWith('https://res.cloudinary.com/df0razmlr/'),
      `Expected Cloudinary logo URL for ${milestone.id}`
    );
    assert.ok(milestone.badgeCode.length > 0, `Missing badgeCode for ${milestone.id}`);
  }

  assert.deepEqual(
    GALLERY_ARTWORKS.map((item) => item.src),
    [
      'https://res.cloudinary.com/df0razmlr/image/upload/v1771712564/PP_WEB_ianvph.jpg',
      'https://res.cloudinary.com/df0razmlr/image/upload/v1765529074/9cc8fb8d-03c1-4764-9b07-781023b94597_czkw89.jpg',
      'https://res.cloudinary.com/df0razmlr/image/upload/v1796932655/GAMBAR_1_spnwve.jpg',
      'https://res.cloudinary.com/df0razmlr/image/upload/v1796932655/GAMBAR_2_ss4wd0.jpg',
      'https://res.cloudinary.com/df0razmlr/image/upload/v1765529283/27bf9efc-e244-4b6f-9d65-886595ac3ff1_imkret.jpg',
      'https://res.cloudinary.com/df0razmlr/image/upload/v1765529073/116ab595-68f1-4f49-a073-a09924e731ae_zjdg9f.jpg'
    ]
  );
  for (const lang of ALL_LANGUAGES) {
    const gal = TRANSLATIONS[lang].gallery;
    assert.equal(gal.plates.length, 6);
    assert.ok(gal.inspectButton.length > 0, `Missing inspectButton in ${lang}`);
    assert.ok(gal.locationLabel.length > 0, `Missing locationLabel in ${lang}`);
    assert.ok(gal.categoryLabel.length > 0, `Missing categoryLabel in ${lang}`);
    for (const plate of gal.plates) {
      assert.ok(plate.title.length > 0);
      assert.ok(plate.meta.length > 0);
      assert.ok(plate.description.length > 0);
      assert.ok(!plate.title.includes('\u2014') && !plate.meta.includes('\u2014'));
    }
  }
});

test('all 24 CV template and language combinations generate valid selectable-text multi-page A4 PDFs with simplified header', async () => {
  const fontsDir = path.resolve(process.cwd(), 'public/fonts');
  const loadFromDisk = async (fileName: string) => {
    const buf = await fs.readFile(path.join(fontsDir, fileName));
    return new Uint8Array(buf);
  };

  const { PDFDocument } = await import('pdf-lib');

  for (const template of CV_TEMPLATE_IDS as CvTemplateId[]) {
    for (const lang of ALL_LANGUAGES) {
      const cvDoc = buildCvDocument(lang, template, 'http://localhost:3000');
      assert.equal(cvDoc.fullName, 'Ananda Nur Daffa Zain');
      assert.equal(cvDoc.template, template);
      assert.ok(cvDoc.address.includes('Cilacap, Jawa Tengah 53258'));
      assert.equal(cvDoc.email, 'zaindaffa2005@gmail.com');
      assert.equal(cvDoc.phone, '+62 813 1313 206');
      assert.equal('headerLinks' in cvDoc, false);
      assert.equal(cvDoc.education.length, 2);
      assert.equal(cvDoc.experience.length, 2);
      assert.equal(cvDoc.publications.length, 2);
      assert.equal(cvDoc.skillCategories.length, 4);
      assert.equal(cvDoc.certifications.length, 5);
      assert.ok(cvDoc.publications[0].accreditationNote?.includes('SINTA 2'));
      assert.ok(cvDoc.publications[1].accreditationNote?.includes('SINTA 3'));

      const pdfBytes = await generateCvPdf(cvDoc, loadFromDisk);
      assert.ok(
        pdfBytes.byteLength > 2000,
        `PDF too small for ${template}/${lang}: ${pdfBytes.byteLength}`
      );

      const header = Buffer.from(pdfBytes.slice(0, 8)).toString('latin1');
      assert.ok(
        header.startsWith('%PDF-1.'),
        `Invalid PDF header for ${template}/${lang}: ${header}`
      );

      const parsedPdf = await PDFDocument.load(pdfBytes);
      assert.ok(parsedPdf.getPageCount() >= 1, `Expected >=1 page for ${template}/${lang}`);
      assert.ok(parsedPdf.getPageCount() <= 3, `Expected <=3 pages for ${template}/${lang}`);

      const firstPage = parsedPdf.getPage(0);
      assert.ok(Math.abs(firstPage.getWidth() - 595.28) < 1, 'Expected A4 width');
      assert.ok(Math.abs(firstPage.getHeight() - 841.89) < 1, 'Expected A4 height');

      const objectStrings = parsedPdf.context
        .enumerateIndirectObjects()
        .map(([, obj]) => obj.toString());
      assert.ok(
        objectStrings.some((s) => s.includes('/ToUnicode')),
        `Missing /ToUnicode stream for selectable text in ${template}/${lang}`
      );
      assert.ok(
        objectStrings.some((s) => s.includes('/Subtype /Link') && s.includes('e-jurnal.pnl.ac.id')),
        `Missing Polimesin URI link annotation in ${template}/${lang}`
      );
      assert.ok(
        objectStrings.some((s) => s.includes('/Subtype /Link') && s.includes('doi.org/10.32497')),
        `Missing JRM DOI link annotation in ${template}/${lang}`
      );
    }
  }
});

test('direct contact URL builders, phone normalization, Cilacap address, and 5-language contact templates work accurately', () => {
  assert.equal(stripPhoneSpaces('+62 813 1313 206'), '+628131313206');
  assert.equal(AUTHOR_PROFILE.instagramUrl, 'https://www.instagram.com/daffazain_28/');

  assert.deepEqual(AUTHOR_PROFILE.addressLines, [
    'Jalan Kedung Borang RT03/RW03',
    'Dusun Sidamulya, Desa Binangun',
    'Kecamatan Bantarsari, Kabupaten Cilacap',
    'Jawa Tengah 53258'
  ]);
  assert.equal(
    AUTHOR_PROFILE.coordinates.mapsUrl,
    'https://www.google.com/maps/search/?api=1&query=Jalan%20Kedung%20Borang%20RT03%2FRW03%2C%20Dusun%20Sidamulya%2C%20Desa%20Binangun%2C%20Kecamatan%20Bantarsari%2C%20Kabupaten%20Cilacap%2C%20Jawa%20Tengah%2053258'
  );

  const mailto = buildMailtoUrl(
    AUTHOR_PROFILE.email,
    TRANSLATIONS.id.contact.directEmailSubject,
    TRANSLATIONS.id.contact.directEmailBody
  );
  assert.ok(mailto.startsWith('mailto:zaindaffa2005@gmail.com?'));
  assert.ok(mailto.includes('subject=Pertanyaan%20melalui%20portofolio'));
  assert.ok(mailto.includes('Halo%20Daffa%20Zain%2C%0A%0ASaya%20%5BNama%5D.'));

  const waUrl = buildWhatsAppUrl(AUTHOR_PROFILE.phone, TRANSLATIONS.id.contact.directWhatsappBody);
  assert.ok(waUrl.startsWith('https://wa.me/628131313206?text='));
  assert.ok(waUrl.includes('Halo%20Daffa%20Zain'));

  // Verbatim visitor message preserved without reply email
  const verbatimMsg = 'Saya ingin berdiskusi soal perpipaan kilang & SolidWorks.';
  const draftWithoutEmail = buildComposedFormDrafts(
    {
      name: 'Rafi Pratama',
      email: '   ',
      topic: TRANSLATIONS.id.contact.topics[1],
      message: verbatimMsg
    },
    TRANSLATIONS.id.contact.templates
  );
  assert.equal(draftWithoutEmail.subject, TRANSLATIONS.id.contact.topics[1]);
  assert.ok(draftWithoutEmail.emailBody.includes(verbatimMsg));
  assert.ok(draftWithoutEmail.emailBody.startsWith('Halo Daffa Zain,\n\nPerkenalkan, saya Rafi Pratama.'));
  assert.ok(!draftWithoutEmail.emailBody.includes('Email balasan:'));
  assert.ok(draftWithoutEmail.whatsappBody.includes(verbatimMsg));

  // Reply email included cleanly when provided
  const draftWithEmail = buildComposedFormDrafts(
    {
      name: 'Rafi Pratama',
      email: 'rafi@example.com',
      topic: TRANSLATIONS.en.contact.topics[0],
      message: verbatimMsg
    },
    TRANSLATIONS.en.contact.templates
  );
  assert.ok(draftWithEmail.emailBody.includes('Reply email: rafi@example.com'));
  assert.ok(draftWithEmail.emailBody.includes(verbatimMsg));

  assert.equal(DEFAULT_SELECTED_REGION_ID, 'cilacap');
  assert.equal(LOCATION_REGIONS.length, 2);
  assert.ok(LOCATION_BOUNDARY_SOURCE.includes('geoBoundaries'));
  assert.equal(getLocationRegionById('cilacap').pinLabel, 'Cilacap');
  assert.equal(getLocationRegionById('yogyakarta').pinLabel, 'D.I. Yogyakarta');
  assert.equal(getLocationRegionById('cilacap').mapsUrl, 'https://maps.app.goo.gl/biJfEmqCoL2NFZCC7');
  assert.equal(
    getLocationRegionById('yogyakarta').mapsUrl,
    'https://maps.app.goo.gl/uruBH2PaYnoFYKgN6'
  );
  assert.equal(getLocationRegionById('cilacap').landmark.name, 'Titik Nol Cilacap');
  assert.equal(getLocationRegionById('yogyakarta').landmark.name, 'Tugu Yogyakarta');
  assert.deepEqual(getLocationRegionById('cilacap').landmark.coordinates, [109.00941689899318, -7.740902773101695]);
  assert.deepEqual(getLocationRegionById('yogyakarta').landmark.coordinates, [110.36708225347915, -7.782747312087866]);
  assert.equal(getLocationRegionById('cilacap').landmark.mapsUrl, 'https://maps.app.goo.gl/biJfEmqCoL2NFZCC7');
  assert.equal(getLocationRegionById('yogyakarta').landmark.mapsUrl, 'https://maps.app.goo.gl/uruBH2PaYnoFYKgN6');
  assert.equal(getLocationRegionById('cilacap').geometry.type, 'Polygon');
  assert.equal(getLocationRegionById('yogyakarta').geometry.type, 'Polygon');
  assert.ok(getLocationRegionById('cilacap').geometry.coordinates[0].length > 100);
  assert.ok(getLocationRegionById('yogyakarta').geometry.coordinates[0].length > 300);
  assert.equal(buildRegionsFeatureCollection().features.length, 2);
  assert.ok(DUAL_REGION_VIEWPORT.bounds.length === 2);

  assert.equal(TRANSLATIONS.en.map.addressHeading, 'Location');
  assert.equal(TRANSLATIONS.en.map.address1Label, 'Address 1');
  assert.equal(TRANSLATIONS.en.map.address1Value, 'Cilacap, Central Java, Indonesia');
  assert.equal(TRANSLATIONS.en.map.address2Label, 'Address 2');
  assert.equal(TRANSLATIONS.en.map.address2Value, 'Special Region of Yogyakarta, Indonesia');

  assert.equal(TRANSLATIONS.id.map.addressHeading, 'Location');
  assert.equal(TRANSLATIONS.id.map.address1Label, 'Alamat 1');
  assert.equal(TRANSLATIONS.id.map.address1Value, 'Cilacap, Jawa Tengah, Indonesia');
  assert.equal(TRANSLATIONS.id.map.address2Label, 'Alamat 2');
  assert.equal(TRANSLATIONS.id.map.address2Value, 'Daerah Istimewa Yogyakarta, Indonesia');

  for (const lang of ALL_LANGUAGES) {
    const tr = TRANSLATIONS[lang];
    assert.ok(tr.map.baseBadge.length > 0, `Missing baseBadge in ${lang}`);
    assert.equal(tr.map.addressHeading, 'Location', `Expected Location heading in ${lang}`);
    assert.ok(tr.map.address1Label.length > 0, `Missing address1Label in ${lang}`);
    assert.ok(tr.map.address1Value.includes('Cilacap'), `Missing Cilacap in ${lang}`);
    assert.ok(tr.map.address2Label.length > 0, `Missing address2Label in ${lang}`);
    assert.ok(!tr.map.address2Value.includes('Bantul'), `Removed Bantul must not remain in ${lang}`);
    assert.ok(tr.map.recenterMap.length > 0, `Missing recenterMap in ${lang}`);
    assert.ok(tr.map.cilacapTooltip.length > 0, `Missing cilacapTooltip in ${lang}`);
    assert.ok(tr.map.yogyakartaTooltip.length > 0, `Missing yogyakartaTooltip in ${lang}`);
    assert.equal('streetValue' in tr.map, false);
    assert.equal('villageValue' in tr.map, false);
    assert.equal('districtValue' in tr.map, false);
    assert.equal('provinceValue' in tr.map, false);
    assert.equal('copyAddress' in tr.map, false);
    assert.equal('timezoneValue' in tr.map, false);
    assert.equal('campusValue' in tr.map, false);
    assert.ok(tr.map.openGoogleMaps.length > 0, `Missing openGoogleMaps in ${lang}`);
    assert.ok(tr.contact.directEmailSubject.length > 0, `Missing directEmailSubject in ${lang}`);
    assert.ok(tr.contact.directEmailBody.length > 0, `Missing directEmailBody in ${lang}`);
    assert.ok(tr.contact.directWhatsappBody.length > 0, `Missing directWhatsappBody in ${lang}`);
    assert.ok(tr.contact.emailCopied.length > 0, `Missing emailCopied in ${lang}`);
    assert.ok(tr.contact.phoneCopied.length > 0, `Missing phoneCopied in ${lang}`);
    assert.equal(Object.keys(tr.contact.socialLabels).length, 5);
    assert.ok(tr.contact.templates.emailGreeting.length > 0);
    assert.ok(tr.contact.countryLabel.length > 0);
    assert.ok(tr.contact.templateAutoIdBadge.length > 0);
    assert.ok(tr.contact.templateAutoEnBadge.length > 0);
  }
});

test('world countries dataset and country-based deterministic template routing work cleanly', () => {
  assert.equal(TOTAL_WORLD_COUNTRIES, 198);
  const enCountries = getCountryOptions('en');
  const idCountries = getCountryOptions('id');
  assert.equal(enCountries.length, 198);
  assert.equal(idCountries.length, 198);
  assert.equal(getCountryDisplayName('ID', 'en'), 'Indonesia');
  assert.equal(getCountryDisplayName('JP', 'id'), 'Jepang');

  assert.ok(filterCountryOptions(enCountries, 'indonesia').some((c) => c.code === 'ID'));
  assert.ok(filterCountryOptions(enCountries, 'japan').some((c) => c.code === 'JP'));
  assert.equal(filterCountryOptions(enCountries, 'zz-nonexistent').length, 0);

  // Strict ID -> Indonesian, any non-ID -> English
  assert.equal(resolveTemplateLanguageByCountry('ID'), 'id');
  assert.equal(resolveTemplateLanguageByCountry('id'), 'id');
  assert.equal(resolveTemplateLanguageByCountry('US'), 'en');
  assert.equal(resolveTemplateLanguageByCountry('JP'), 'en');
  assert.equal(resolveTemplateLanguageByCountry('TW'), 'en');
  assert.equal(resolveTemplateLanguageByCountry('SG'), 'en');
  assert.equal(resolveTemplateLanguageByCountry(''), 'en');

  // validateContactForm requireCountry check
  const missingCountryErr = validateContactForm(
    {
      name: 'Sinta',
      email: '',
      countryCode: '',
      topic: 'Engineering Opportunity',
      message: 'SAYA MAU KOLAB GIMANA?'
    },
    { requireCountry: true }
  );
  assert.ok(missingCountryErr.countryCode);

  const validWithCountry = validateContactForm(
    {
      name: 'Sinta',
      email: '',
      countryCode: 'JP',
      topic: 'Engineering Opportunity',
      message: 'SAYA MAU KOLAB GIMANA?'
    },
    { requireCountry: true }
  );
  assert.deepEqual(validWithCountry, {});
});

test('ensureWritableFetch makes getter-only configurable fetch descriptors assignable without throwing', () => {
  const originalFn = () => 'native-fetch';
  const mockWin: Record<string, unknown> = {};
  Object.defineProperty(mockWin, 'fetch', {
    configurable: true,
    enumerable: true,
    get: () => originalFn
  });

  assert.throws(() => {
    mockWin.fetch = () => 'patched';
  }, /only a getter/);

  ensureWritableFetch(mockWin);
  assert.equal(mockWin.fetch, originalFn);

  const patchedFn = () => 'patched-fetch';
  mockWin.fetch = patchedFn;
  assert.equal(mockWin.fetch, patchedFn);

  // Also test getter-only inherited from prototype
  const mockProto: Record<string, unknown> = {};
  Object.defineProperty(mockProto, 'fetch', {
    configurable: true,
    enumerable: true,
    get: () => originalFn
  });
  const childWin = Object.create(mockProto) as Record<string, unknown>;
  ensureWritableFetch(childWin, mockProto);
  childWin.fetch = patchedFn;
  assert.equal(childWin.fetch, patchedFn);
});

test('hero portrait uses Cloudinary transparent PNG with natural dimensions and localized alt across all 6 languages', () => {
  assert.equal(
    PORTRAIT_SRC,
    'https://res.cloudinary.com/df0razmlr/image/upload/v1796963388/FOTO_DAFFA_ZAIN_PP_en2kxc.png'
  );
  assert.deepEqual(PORTRAIT_DIMENSIONS, { width: 2560, height: 3196 });
  assert.equal(TRANSLATIONS.id.hero.portraitAlt, 'Potret Ananda Nur Daffa Zain');
  for (const lang of ALL_LANGUAGES) {
    const alt = TRANSLATIONS[lang].hero.portraitAlt;
    assert.ok(alt.includes('Ananda Nur Daffa Zain'), `Expected full name in portraitAlt for ${lang}`);
  }
});

test('all 6 languages include Berkshire Field Journal category and reader UI translations', () => {
  for (const lang of ALL_LANGUAGES) {
    const journal = TRANSLATIONS[lang].journal;
    assert.equal(journal.topics.Berkshire, 'Berkshire');
    assert.ok(journal.berkshireUi.showAllLetters.length > 0);
    assert.ok(journal.berkshireUi.originalSourceBtn.length > 0);
    assert.ok(journal.berkshireUi.downloadPdfBtn.length > 0);
    assert.ok(journal.berkshireUi.previousLetterBtn.length > 0);
    assert.ok(journal.berkshireUi.nextLetterBtn.length > 0);
    assert.ok(journal.berkshireUi.permissionBadgeDigest.length > 0);
  }
});

test('Berkshire catalog contains exactly 48 unique validated letters from 2024 to 1977', async () => {
  const { BERKSHIRE_LETTERS } = await import('../data/berkshireLetters.ts');
  const {
    calculateReadingTimeMinutes,
    filterBerkshireLetters,
    formatReadingTimeLabel,
    parseBerkshireIndexLinks,
    sanitizeStructuredBlocks,
    validateBerkshireCatalog
  } = await import('./berkshire.ts');
  const { ARCHIVE_CATEGORY_ORDER, ARCHIVE_STATIC_DOCUMENTS } = await import(
    '../data/readingArchive.ts'
  );

  const report = validateBerkshireCatalog(BERKSHIRE_LETTERS);
  assert.equal(report.valid, true, `Catalog errors: ${report.errors.join('; ')}`);
  assert.equal(BERKSHIRE_LETTERS.length, 48);
  assert.equal(BERKSHIRE_LETTERS[0].fiscalYear, 2024);
  assert.equal(BERKSHIRE_LETTERS[0].entryNumber, 'BH-48');
  assert.equal(BERKSHIRE_LETTERS[0].sourceUrl, 'https://www.berkshirehathaway.com/letters/2024ltr.pdf');
  assert.equal(BERKSHIRE_LETTERS[47].fiscalYear, 1977);
  assert.equal(BERKSHIRE_LETTERS[47].entryNumber, 'BH-01');
  assert.equal(BERKSHIRE_LETTERS[47].sourceUrl, 'https://www.berkshirehathaway.com/letters/1977.html');

  // Verify official-source-only catalog records contain valid metadata and zero copied prose
  for (const entry of BERKSHIRE_LETTERS) {
    assert.equal(entry.permissionStatus, 'official-source-only');
    assert.equal(entry.en.blocks.length, 0);
    assert.equal(entry.idLocale.blocks.length, 0);
    assert.ok(/^https:\/\/www\.berkshirehathaway\.com\//i.test(entry.sourceUrl));
    assert.equal(entry.wordCount, 0);
    assert.equal(entry.readTimeMinutes, 0);
  }
  assert.equal(calculateReadingTimeMinutes(2200), 10);

  // Decade and query filters
  assert.equal(filterBerkshireLetters(BERKSHIRE_LETTERS, '', 'en', 'all').length, 48);
  assert.equal(filterBerkshireLetters(BERKSHIRE_LETTERS, '', 'en', '2020s').length, 5);
  assert.equal(filterBerkshireLetters(BERKSHIRE_LETTERS, '', 'en', '2010s').length, 10);
  assert.equal(filterBerkshireLetters(BERKSHIRE_LETTERS, '', 'en', '2000s').length, 10);
  assert.equal(filterBerkshireLetters(BERKSHIRE_LETTERS, '', 'en', '1990s').length, 10);
  assert.equal(filterBerkshireLetters(BERKSHIRE_LETTERS, '', 'en', '1970s-80s').length, 13);
  assert.ok(filterBerkshireLetters(BERKSHIRE_LETTERS, '1987', 'en', 'all').some((l) => l.fiscalYear === 1987));
  assert.equal(filterBerkshireLetters(BERKSHIRE_LETTERS, 'pemegang saham', 'id', 'all').length, 48);

  // Reading & Notes Archive keeps journal, books, letters, and notes (essays & documents removed)
  assert.ok(ARCHIVE_STATIC_DOCUMENTS.some((d) => d.category === 'journal'));
  assert.ok(!ARCHIVE_STATIC_DOCUMENTS.some((d) => d.category === 'documents'));
  assert.ok(!ARCHIVE_CATEGORY_ORDER.includes('essays'));
  assert.ok(!ARCHIVE_CATEGORY_ORDER.includes('documents'));
  assert.ok(ARCHIVE_CATEGORY_ORDER.includes('books'));
  assert.ok(ARCHIVE_CATEGORY_ORDER.includes('journal'));
  assert.ok(ARCHIVE_CATEGORY_ORDER.includes('berkshire'));
  assert.ok(ARCHIVE_CATEGORY_ORDER.includes('notes'));

  // Reading time labels for all 6 languages
  for (const lang of ALL_LANGUAGES) {
    assert.ok(formatReadingTimeLabel(25, lang).includes('25'));
  }

  // Official index parser handles relative HTML and PDF hrefs properly
  const sampleHtml = `
    <a href="2024ltr.pdf">2024</a>
    <a href="2000.html">2000</a>
    <a href="1977.html">1977</a>
    <a href="https://ingramspark.example">Book 2024</a>
  `;
  const parsed = parseBerkshireIndexLinks(sampleHtml);
  assert.equal(parsed.length, 3);
  assert.equal(parsed[0].fiscalYear, 2024);
  assert.equal(parsed[0].indexUrl, 'https://www.berkshirehathaway.com/letters/2024ltr.pdf');
  assert.equal(parsed[1].documentFormat, 'html+pdf');
  assert.equal(parsed[2].documentFormat, 'html');

  // Structured block sanitization strips HTML & script injections across all 9 block types
  const dirtyBlocks = sanitizeStructuredBlocks([
    { type: 'heading', text: '<b>Heading</b><script>alert(1)</script>' },
    { type: 'subheading', text: 'Subheading <i>Clean</i>' },
    { type: 'paragraph', text: 'Body javascript:alert(1) text' },
    { type: 'quotation', text: '<blockquote>Note</blockquote>', citation: '<a>Citation</a>' },
    { type: 'table', caption: 'Cap', headers: ['Col 1', 'Col 2'], rows: [['A', '10%']] },
    { type: 'ordered-list', items: ['One', '   '] },
    { type: 'unordered-list', items: ['Bullet <script>x</script>1'] },
    { type: 'footnote', marker: '[1]', text: 'Verified note' },
    { type: 'signature', lines: ['Warren E. Buffett'] }
  ]);
  assert.equal(dirtyBlocks.length, 9);
  assert.equal((dirtyBlocks[0] as { text: string }).text, 'Heading');
  assert.ok(!(dirtyBlocks[2] as { text: string }).text.includes('javascript:'));
});

test('portfolio section ordering 01-08, Mech Lab removal, and Section 03 grouping are consistent across all 6 languages', () => {
  assert.ok(Array.isArray(PROJECT_DEVELOPMENTS));
  assert.equal(TRANSLATIONS.en.nav.home, 'Home');
  assert.equal(TRANSLATIONS.en.nav.about, 'Bio & Skills');
  assert.equal(TRANSLATIONS.en.nav.education, 'Education');
  assert.equal(TRANSLATIONS.en.nav.works, 'Publications & Experience');
  assert.equal(TRANSLATIONS.en.nav.certificates, 'Certificates');
  assert.equal(TRANSLATIONS.en.nav.gallery, 'Gallery');
  assert.equal(TRANSLATIONS.en.nav.journal, 'Reading & Notes Archive');
  assert.equal(TRANSLATIONS.en.nav.location, 'Location');
  assert.equal(TRANSLATIONS.en.nav.contact, 'Contact');

  for (const lang of ALL_LANGUAGES) {
    const tr = TRANSLATIONS[lang];
    assert.equal('engineering' in tr.nav, false, `Unexpected nav.engineering in ${lang}`);
    assert.equal('mechanical' in tr, false, `Unexpected mechanical section in ${lang}`);
    assert.ok(tr.about.eyebrow.startsWith('01 ·'), `Expected 01 eyebrow in ${lang}`);
    assert.ok(tr.education.eyebrow.startsWith('02 ·'), `Expected 02 eyebrow in ${lang}`);
    assert.ok(tr.books.eyebrow.startsWith('03 ·'), `Expected 03 eyebrow in ${lang}`);
    assert.ok(tr.certificates.eyebrow.startsWith('04 ·'), `Expected 04 eyebrow in ${lang}`);
    assert.ok(tr.gallery.eyebrow.startsWith('05 ·'), `Expected 05 eyebrow in ${lang}`);
    assert.ok(tr.journal.eyebrow.startsWith('06 ·'), `Expected 06 eyebrow in ${lang}`);
    assert.ok(tr.map.eyebrow.startsWith('07 ·'), `Expected 07 eyebrow in ${lang}`);
    assert.ok(tr.contact.eyebrow.startsWith('08 ·'), `Expected 08 eyebrow in ${lang}`);

    assert.ok(tr.books.groups.publicationsTitle.length > 0);
    assert.ok(tr.books.groups.experienceTitle.length > 0);
    assert.ok(tr.books.groups.projectsTitle.length > 0);
    assert.ok(!/^\d{2}\s*[·.-]/.test(tr.books.groups.publicationsTitle));
    assert.ok(!/^\d{2}\s*[·.-]/.test(tr.books.groups.experienceTitle));
    assert.ok(!/^\d{2}\s*[·.-]/.test(tr.books.groups.projectsTitle));
    assert.ok(tr.books.groups.projectsSlotTitleLabel.length > 0);
    assert.ok(tr.books.groups.projectsSlotDescLabel.length > 0);
    assert.ok(tr.books.groups.projectsSlotLinkLabel.length > 0);
    assert.ok(tr.certificates.openOriginalBtn.length > 0);
    assert.ok(tr.certificates.openDocumentShort.length > 0);
    assert.ok(tr.certificates.zoomResetLabel.length > 0);
    assert.ok(tr.certificates.keyboardHint.length > 0);
  }
});

test('all 6 live certificates reference existing preview & document assets and valid openable URLs', async () => {
  assert.equal(isOpenableDocumentUrl('/assets/aistudio/TOEFL_ITP_3205ed78.png'), true);
  assert.equal(isOpenableDocumentUrl('https://mechengineering.netlify.app/'), true);
  assert.equal(isOpenableDocumentUrl(''), false);
  assert.equal(isOpenableDocumentUrl('javascript:alert(1)'), false);

  assert.equal(CERTIFICATES.length, 6);
  const publicDir = path.resolve(process.cwd(), 'public');
  for (const cert of CERTIFICATES) {
    assert.equal(isOpenableDocumentUrl(cert.previewSrc), true, `Invalid previewSrc for ${cert.id}`);
    assert.equal(isOpenableDocumentUrl(cert.url), true, `Invalid url for ${cert.id}`);
    const previewFile = path.join(publicDir, cert.previewSrc.replace(/^\/+/, ''));
    const docFile = path.join(publicDir, cert.url.replace(/^\/+/, ''));
    await fs.access(previewFile);
    await fs.access(docFile);
  }
});

test('Section 03 Project Development exposes exactly 4 verified apps with localized descriptions across all 6 languages', () => {
  assert.deepEqual(
    PROJECT_DEVELOPMENTS.map((p) => ({ title: p.title, url: p.url })),
    [
      { title: 'MECH AI Engineer', url: 'https://mechengineering.netlify.app/' },
      { title: 'ZENN Markets', url: 'https://zennmarkets.live/' },
      { title: 'RamaPlus by Zain', url: 'https://ramaplusbyzain.lovable.app/' },
      { title: 'MyClass Engineering', url: 'https://myclassengineering.lovable.app/' }
    ]
  );

  assert.equal(TRANSLATIONS.en.books.groups.viewProjectLink, 'View Project');
  assert.equal(TRANSLATIONS.id.books.groups.viewProjectLink, 'Lihat Proyek');

  for (const lang of ALL_LANGUAGES) {
    const groups = TRANSLATIONS[lang].books.groups;
    assert.ok(groups.viewProjectLink.length > 0, `Missing viewProjectLink in ${lang}`);
    for (const project of PROJECT_DEVELOPMENTS) {
      const desc = groups.projects[project.id]?.description;
      assert.ok(desc && desc.length > 20, `Missing localized description for ${project.id} in ${lang}`);
      assert.equal(isValidExternalUrl(project.url), true);
    }
  }
});

test('visitor comments utilities validate inputs, parse stickers, organize threads, and guard 30s self-delete', () => {
  assert.equal(getAuthorInitials('Ananda Daffa Zain'), 'AZ');
  assert.equal(getAuthorInitials('Sarah'), 'SA');
  assert.equal(getAuthorInitials('  '), '?');
  assert.equal(getAuthorInitials('佐藤 健'), '佐健');

  assert.deepEqual(validateCommentInput('   ', '   '), {
    authorName: 'required',
    message: 'required'
  });
  assert.deepEqual(validateCommentInput('Budi', 'Baris 1\nBaris 2 😊'), {});
  assert.deepEqual(
    validateCommentInput('Budi', 'x'.repeat(COMMENT_MAX_LENGTH + 1)),
    { message: 'too_long' }
  );

  const midInsert = insertEmojiAtCursor('Halo dunia!', ' 🚀', 4, 4);
  assert.equal(midInsert.value, 'Halo 🚀 dunia!');
  assert.equal(midInsert.caretPos, 4 + ' 🚀'.length);
  assert.equal(midInsert.truncated, false);

  const replaceInsert = insertEmojiAtCursor('Halo [pilih]!', '✨', 5, 12);
  assert.equal(replaceInsert.value, 'Halo ✨!');
  assert.equal(replaceInsert.caretPos, 6);

  const withSticker = appendStickerToken('Halo', 'rocket', 4, 4);
  assert.equal(withSticker.value, 'Halo [[sticker:rocket]] ');
  const parsedSegments = parseMessageSegments(withSticker.value);
  assert.deepEqual(parsedSegments, [
    { type: 'text', value: 'Halo ' },
    { type: 'sticker', id: 'rocket' },
    { type: 'text', value: ' ' }
  ]);

  assert.equal(sanitizeAvatarUrl('https://proj.supabase.co/storage/v1/object/public/comment-avatars/a.png')?.startsWith('https://'), true);
  assert.equal(sanitizeAvatarUrl('javascript:alert(1)'), null);

  const c1 = normalizeCommentRecord({
    id: 'c-1',
    parent_id: null,
    author_name: 'Rina',
    message: 'Bagus sekali!',
    avatar_url: null,
    reactions: { like: 1, love: 0, party: 0 },
    created_at: '2026-12-10T10:00:00.000Z'
  });
  const c2 = normalizeCommentRecord({
    id: 'c-2',
    parent_id: null,
    author_name: 'Dodi',
    message: 'Keren!\nDetailnya rapi.',
    avatar_url: 'https://example.com/a.png',
    reactions: { like: 0, love: 2, party: 1 },
    created_at: '2026-12-11T10:00:00.000Z'
  });
  const reply1 = normalizeCommentRecord({
    id: 'r-1',
    parent_id: 'c-1',
    reply_to_author: 'Rina',
    author_name: 'Andi',
    message: 'Setuju banget [[sticker:gears]]',
    avatar_url: null,
    reactions: { like: 1, love: 0, party: 0 },
    created_at: '2026-12-11T12:00:00.000Z'
  });

  // Deduplicate Realtime record updates and organize threads cleanly
  let feed = upsertCommentSorted([], c1);
  feed = upsertCommentSorted(feed, c2);
  feed = upsertCommentSorted(feed, reply1);
  feed = upsertCommentSorted(feed, { ...c2, reactions: { like: 1, love: 2, party: 1 } });
  assert.equal(feed.length, 3);
  assert.equal(countActiveComments(feed), 3);

  const threads = buildCommentThreads(feed);
  assert.equal(threads.length, 2);
  assert.equal(threads[0].root.id, 'c-2');
  assert.equal(threads[1].root.id, 'c-1');
  assert.equal(threads[1].replies.length, 1);
  assert.equal(threads[1].replies[0].id, 'r-1');

  // A deleted root hides the entire thread in every public and staff view
  const softThreads = buildCommentThreads([
    { ...c1, isDeleted: true, authorName: '[deleted]', message: '' },
    reply1
  ]);
  assert.equal(softThreads.length, 0);
  assert.equal(countActiveComments([{ ...c1, isDeleted: true, authorName: '[deleted]', message: '' }, reply1]), 0);
  assert.deepEqual(buildCommentThreads([{ ...c1, isDeleted: true }, reply1, c2]).map(t => t.root.id), ['c-2']);
  assert.equal(countActiveComments([{ ...c1, isDeleted: true }, reply1, c2]), 1);
  assert.equal(countActiveComments([reply1]), 0);

  // Removing leaf reply removes tombstone parent if parent_id passed
  assert.equal(removeCommentById([{ ...c1, isDeleted: true }, reply1], 'r-1', 'c-1').length, 0);

  // 30s server-anchored self-delete ownership checks
  const createdAt = '2026-12-13T10:00:00.000Z';
  const createdMs = Date.parse(createdAt);
  const ownedComment = { id: 'c-own', isDeleted: false, createdAt };
  const ownershipMap = {
    'c-own': { profileId: 'prof-aaa', ownerToken: 'tok-123', createdAtMs: createdMs }
  };

  assert.equal(canDeleteOwnComment(ownedComment, ownershipMap, 'prof-aaa', 0, createdMs + 10_000), true);
  assert.equal(getRemainingDeleteWindowMs(ownedComment, ownershipMap, 'prof-aaa', 0, createdMs + 10_000), DELETE_WINDOW_MS - 10_000);
  assert.equal(canDeleteOwnComment(ownedComment, ownershipMap, 'prof-bbb', 0, createdMs + 10_000), false);
  assert.equal(canDeleteOwnComment(ownedComment, ownershipMap, 'prof-aaa', 0, createdMs + 30_000), false);
  assert.equal(canDeleteOwnComment(ownedComment, ownershipMap, 'prof-aaa', 20_000, createdMs + 10_000), false);

  assert.deepEqual(applyReactionDelta({ like: 2, love: 1, party: 0 }, 'like', 1), {
    like: 3,
    love: 1,
    party: 0
  });
  assert.deepEqual(applyReactionDelta({ like: 0, love: 1, party: 0 }, 'like', -1), {
    like: 0,
    love: 1,
    party: 0
  });
});

test('multi-tab presence registry and 84-day visitor heatmap produce deterministic output', () => {
  const mem = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
    removeItem: (k: string) => {
      mem.delete(k);
    },
    clear: () => mem.clear(),
    key: () => null,
    length: 0
  } as Storage;

  const t1 = registerPresenceTab('tab-a', 1000, mockStorage);
  assert.equal(t1.activeTabIds.length, 1);
  assert.equal(t1.isLeader, true);

  const t2 = registerPresenceTab('tab-b', 2000, mockStorage);
  assert.deepEqual(t2.activeTabIds, ['tab-a', 'tab-b']);
  assert.equal(t2.isLeader, false);

  const afterA = unregisterPresenceTab('tab-a', 3000, mockStorage);
  assert.equal(afterA.remainingCount, 1);
  const afterB = unregisterPresenceTab('tab-b', 4000, mockStorage);
  assert.equal(afterB.remainingCount, 0);

  const weeks = buildVisitorHeatmapWeeks(
    [
      { date: '2026-12-12', count: 4 },
      { date: '2026-12-13', count: 12 }
    ],
    '2026-12-13',
    12
  );
  assert.equal(weeks.length, 12);
  assert.equal(weeks.every((col) => col.length === 7), true);
  assert.equal(weeks[11][6].date, '2026-12-13');
  assert.equal(weeks[11][6].count, 12);
  assert.equal(weeks[11][6].level, 4);
  assert.equal(weeks[11][5].level, 2);
});

test('comments & statistics localized strings cover all 6 languages with exact Indonesian UI copy', () => {
  assert.equal(COMMENTS_TRANSLATIONS.id.formTitle, 'Tulis Komentar');
  assert.equal(COMMENTS_TRANSLATIONS.id.namePlaceholder, 'Masukkan nama kamu');
  assert.equal(
    COMMENTS_TRANSLATIONS.id.commentPlaceholder,
    'Tulis kesan atau masukanmu tentang portfolio ini…'
  );
  assert.equal(COMMENTS_TRANSLATIONS.id.submitBtn, 'Kirim Komentar');
  assert.equal(COMMENTS_TRANSLATIONS.id.replyBtn, 'Balas');
  assert.equal(COMMENTS_TRANSLATIONS.id.deleteBtn, 'Hapus komentar');
  assert.equal(COMMENTS_TRANSLATIONS.id.deleteConfirmTitle, 'Hapus komentar ini?');
  assert.equal(COMMENTS_TRANSLATIONS.id.statsToggleLabel, 'Statistik');

  for (const lang of ALL_LANGUAGES) {
    const pack = COMMENTS_TRANSLATIONS[lang];
    assert.ok(pack.formTitle.length > 0);
    assert.ok(pack.namePlaceholder.length > 0);
    assert.ok(pack.commentPlaceholder.length > 0);
    assert.ok(pack.submitBtn.length > 0);
    assert.ok(pack.replyBtn.length > 0);
    assert.ok(pack.deleteBtn.length > 0);
    assert.ok(pack.deleteConfirmTitle.length > 0);
    assert.ok(pack.statsToggleLabel.length > 0);
    assert.ok(pack.summaryCommentsLabel.length > 0);
    assert.ok(pack.summaryRepliesLabel.length > 0);
    assert.ok(pack.summaryReactionsLabel.length > 0);
    assert.ok(pack.reactionBreakdownLabel.length > 0);
    assert.ok(pack.noRepliesYetLabel.length > 0);
    assert.ok(pack.clickHint.length > 0);
    assert.ok(pack.previousLabel.length > 0);
    assert.ok(pack.nextLabel.length > 0);
    assert.ok(pack.emojiPickerBtnLabel.length > 0);
    assert.ok(pack.emojiPickerHeading.length > 0);
    assert.ok(pack.emojiSearchPlaceholder.length > 0);
    assert.ok(pack.reactions.like.length > 0);
    assert.ok(pack.reactions.love.length > 0);
    assert.ok(pack.reactions.party.length > 0);
    assert.equal('choosePhotoBtn' in pack, false);
  }
});

test('title, Cloudinary PNG favicon, empty metadata description, and Netlify /api/* priority are enforced', async () => {
  const rootDir = process.cwd();
  const indexHtml = await fs.readFile(path.join(rootDir, 'index.html'), 'utf8');
  const metadataRaw = await fs.readFile(path.join(rootDir, 'metadata.json'), 'utf8');
  const netlifyToml = await fs.readFile(path.join(rootDir, 'netlify.toml'), 'utf8');
  const appTsx = await fs.readFile(path.join(rootDir, 'src/App.tsx'), 'utf8');

  assert.match(indexHtml, /<title>Ananda Nur Daffa Zain<\/title>/);
  assert.ok(indexHtml.includes('https://res.cloudinary.com/df0razmlr/image/upload/v1786723366/PORTFOLIO_LOGO_pn7hho.png'));
  assert.equal(/name=["']description["']/i.test(indexHtml), false);
  assert.equal(/property=["']og:description["']/i.test(indexHtml), false);

  const metadata = JSON.parse(metadataRaw) as { description?: string };
  assert.equal(metadata.description, '');

  const apiIdx = netlifyToml.indexOf('from = "/api/*"');
  const cvIdx = netlifyToml.indexOf('from = "/cv"');
  const catchAllIdx = netlifyToml.indexOf('from = "/*"');
  assert.ok(apiIdx >= 0 && cvIdx > apiIdx && catchAllIdx > cvIdx);

  assert.equal(/document\.title\s*=/.test(appTsx), false);
});

test('hidden admin triggers (Shift+D->Z and 5s footer hold guards) enforce timing, focus, and movement rules', () => {
  assert.equal(ADMIN_SHORTCUT_WINDOW_MS, 3000);
  assert.equal(ADMIN_LONG_PRESS_MS, 5000);

  // Full Shift + D -> Z within 3s triggers cleanly
  let state = INITIAL_ADMIN_SHORTCUT_STATE;
  for (const [idx, key] of (['d', 'z'] as const).entries()) {
    const res = advanceAdminShortcut(state, {
      key,
      shiftKey: true,
      nowMs: 1000 + idx * 400,
      isEditableTarget: false,
    });
    state = res.nextState;
    assert.equal(res.triggered, idx === 1);
  }
  assert.deepEqual(state, INITIAL_ADMIN_SHORTCUT_STATE);

  // Holding Shift without D->Z or using old Ctrl+A->N->D->Z does not trigger
  let ctrlState = INITIAL_ADMIN_SHORTCUT_STATE;
  for (const key of ['a', 'n', 'd', 'z'] as const) {
    const res = advanceAdminShortcut(ctrlState, {
      key,
      shiftKey: false,
      ctrlKey: true,
      nowMs: 1000,
      isEditableTarget: false,
    });
    ctrlState = res.nextState;
    assert.equal(res.triggered, false);
  }

  // Exceeding 3000ms cancels sequence
  state = INITIAL_ADMIN_SHORTCUT_STATE;
  state = advanceAdminShortcut(state, {
    key: 'd',
    shiftKey: true,
    nowMs: 1000,
    isEditableTarget: false,
  }).nextState;
  assert.equal(state.step, 1);
  const expired = advanceAdminShortcut(state, {
    key: 'z',
    shiftKey: true,
    nowMs: 4001,
    isEditableTarget: false,
  });
  assert.equal(expired.triggered, false);
  assert.equal(expired.nextState.step, 0);

  // Editable target cancels immediately
  state = advanceAdminShortcut(INITIAL_ADMIN_SHORTCUT_STATE, {
    key: 'd',
    shiftKey: true,
    nowMs: 1000,
    isEditableTarget: false,
  }).nextState;
  const editableBlocked = advanceAdminShortcut(state, {
    key: 'z',
    shiftKey: true,
    nowMs: 1100,
    isEditableTarget: true,
  });
  assert.equal(editableBlocked.triggered, false);
  assert.equal(editableBlocked.nextState.step, 0);
  assert.equal(
    isEditableEventTarget({ tagName: 'TEXTAREA' } as unknown as EventTarget),
    true
  );
  assert.equal(
    isEditableEventTarget({ tagName: 'SPAN', isContentEditable: false } as unknown as EventTarget),
    false
  );

  // Mobile pointer movement > 10px cancels 5s hold
  assert.equal(hasLongPressMoved(100, 100, 106, 106), false);
  assert.equal(hasLongPressMoved(100, 100, 112, 100), true);
});

test('server-verified admin identity, pinned sorting, non-spoofable visitor roles, and 6-locale admin labels work cleanly', () => {
  // Spoofed visitor using exact same name/avatar cannot acquire ADMIN status without server is_admin=true
  const spoofedVisitor = normalizeCommentRecord({
    id: 'v-spoof',
    parent_id: null,
    is_admin: false,
    is_pinned: false,
    author_name: ADMIN_DISPLAY_NAME,
    message: 'Trying to impersonate',
    avatar_url: ADMIN_AVATAR_URL,
    reactions: { like: 0, love: 0, party: 0 },
    created_at: '2026-12-13T10:00:00.000Z',
  });
  assert.equal(spoofedVisitor.isAdmin, false);
  assert.equal(spoofedVisitor.isPinned, false);

  // Server-verified admin root comment & older/newer pinned ordering
  const olderPin = normalizeCommentRecord({
    id: 'pin-old',
    parent_id: null,
    is_admin: true,
    is_pinned: true,
    pinned_at: '2026-12-13T09:00:00.000Z',
    author_name: ADMIN_DISPLAY_NAME,
    message: 'Older pinned note',
    avatar_url: ADMIN_AVATAR_URL,
    reactions: { like: 1, love: 0, party: 0 },
    created_at: '2026-12-13T09:00:00.000Z',
  });
  const newerPin = normalizeCommentRecord({
    id: 'pin-new',
    parent_id: null,
    is_admin: true,
    is_pinned: true,
    pinned_at: '2026-12-13T11:00:00.000Z',
    author_name: ADMIN_DISPLAY_NAME,
    message: 'Newer pinned note',
    avatar_url: ADMIN_AVATAR_URL,
    reactions: { like: 0, love: 2, party: 0 },
    created_at: '2026-12-13T11:00:00.000Z',
  });
  const regularNewest = normalizeCommentRecord({
    id: 'vis-latest',
    parent_id: null,
    is_admin: false,
    is_pinned: false,
    author_name: 'Rafi',
    message: 'Unpinned newest visitor note',
    avatar_url: null,
    reactions: { like: 0, love: 0, party: 0 },
    created_at: '2026-12-13T12:00:00.000Z',
  });
  const adminReply = normalizeCommentRecord({
    id: 'rep-admin',
    parent_id: 'vis-latest',
    reply_to_author: 'Rafi',
    is_admin: true,
    is_pinned: true, // Replies must never be root-pinned even if payload lies
    author_name: ADMIN_DISPLAY_NAME,
    message: 'Thanks Rafi!',
    avatar_url: ADMIN_AVATAR_URL,
    reactions: { like: 0, love: 1, party: 0 },
    created_at: '2026-12-13T12:05:00.000Z',
  });
  assert.equal(adminReply.isAdmin, true);
  assert.equal(adminReply.isPinned, false);

  const threads = buildCommentThreads([spoofedVisitor, olderPin, regularNewest, newerPin, adminReply]);
  assert.deepEqual(
    threads.map((t) => t.root.id),
    ['pin-old', 'pin-new', 'vis-latest', 'v-spoof']
  );
  assert.equal(threads[2].replies.length, 1);
  assert.equal(threads[2].replies[0].isAdmin, true);

  for (const lang of ALL_LANGUAGES) {
    const pack = COMMENTS_TRANSLATIONS[lang];
    assert.equal(pack.adminRoleLabel, ADMIN_ROLE_LABEL);
    assert.equal(pack.visitorRoleLabel, 'VISITOR');
    assert.ok(pack.adminDialogTitle.length > 0);
    assert.ok(pack.adminPasswordLabel.length > 0);
    assert.ok(pack.adminLoginBtn.length > 0);
    assert.ok(pack.adminPinAction.length > 0);
    assert.ok(pack.adminUnpinAction.length > 0);
    assert.ok(pack.adminDeleteAction.length > 0);
  }
});

test('visitor profile avatar validation, data-URL sanitization, storage roundtrip, and 6-locale copy work cleanly', () => {
  // File type and size checks
  assert.equal(validateAvatarFile({ type: 'image/png', size: 2048, name: 'photo.png' }), null);
  assert.equal(validateAvatarFile({ type: 'image/webp', size: 4096, name: 'portrait.webp' }), null);
  assert.equal(validateAvatarFile({ type: '', size: 1024, name: 'selfie.jpg' }), null);
  assert.equal(validateAvatarFile({ type: 'image/svg+xml', size: 512, name: 'icon.svg' }), 'invalid_type');
  assert.equal(validateAvatarFile({ type: 'application/pdf', size: 1024, name: 'doc.pdf' }), 'invalid_type');
  assert.equal(validateAvatarFile({ type: 'image/jpeg', size: 0, name: 'empty.jpg' }), 'invalid_type');
  assert.equal(
    validateAvatarFile({ type: 'image/jpeg', size: AVATAR_MAX_FILE_BYTES + 1, name: 'huge.jpg' }),
    'too_large'
  );

  // Raster data URLs accepted within cap; SVG / script URLs strictly rejected
  const smallPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  assert.equal(sanitizeAvatarUrl(smallPng), smallPng);
  assert.equal(sanitizeAvatarUrl('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4='), null);
  assert.equal(sanitizeAvatarUrl(`data:image/png;base64,${'A'.repeat(100_000)}`), null);
  assert.equal(sanitizeAvatarUrl('javascript:alert(1)'), null);

  // localStorage persistence roundtrip & sanitization
  const mem = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
    removeItem: (k: string) => {
      mem.delete(k);
    },
    clear: () => mem.clear(),
    key: () => null,
    length: 0,
  } as Storage;

  assert.equal(saveVisitorAvatar(smallPng, mockStorage), smallPng);
  assert.equal(loadVisitorAvatar(mockStorage), smallPng);
  assert.equal(saveVisitorAvatar(null, mockStorage), null);
  assert.equal(loadVisitorAvatar(mockStorage), null);
  assert.equal(saveVisitorAvatar('javascript:evil()', mockStorage), null);

  for (const lang of ALL_LANGUAGES) {
    const pack = COMMENTS_TRANSLATIONS[lang];
    assert.ok(pack.addPhotoLabel.length > 0);
    assert.ok(pack.changePhotoLabel.length > 0);
    assert.ok(pack.removePhotoLabel.length > 0);
    assert.ok(pack.avatarUploadBtnAria.length > 0);
    assert.ok(pack.avatarRemoveAria.length > 0);
    assert.ok(pack.errorAvatarType.length > 0);
    assert.ok(pack.errorAvatarSize.length > 0);
    assert.ok(pack.errorAvatarProcess.length > 0);
    assert.ok(pack.adminErrorSessionExpired.length > 0);
    assert.ok(pack.adminErrorMigrationPending.length > 0);
  }
});

test('admin comment and reply submission routes strictly through admin_create_comment and never downgrades to visitor', async () => {
  // 1. Missing session throws AdminSessionExpiredError without hitting any RPC or table insert
  const callsWhenExpired: string[] = [];
  const expiredClient = {
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      refreshSession: async () => ({ data: { session: null, user: null }, error: null }),
    },
    rpc: async (fn: string) => {
      callsWhenExpired.push(fn);
      return { data: null, error: null };
    },
    from: () => {
      callsWhenExpired.push('from');
      throw new Error('Must not call table insert');
    },
  } as unknown as Parameters<typeof submitCommentWithClient>[0];

  await assert.rejects(
    () =>
      submitCommentWithClient(expiredClient, {
        authorName: ADMIN_DISPLAY_NAME,
        message: 'Admin note',
        profileId: 'prof-12345678',
        avatarUrl: ADMIN_AVATAR_URL,
        isAdminMode: true,
      }),
    AdminSessionExpiredError
  );
  assert.deepEqual(callsWhenExpired, []);

  // 2. Missing admin_create_comment RPC throws SchemaMigrationPendingError without falling back to create_visitor_comment
  const callsWhenMigrationMissing: string[] = [];
  const unmigratedClient = {
    auth: {
      getSession: async () => ({ data: { session: { access_token: 'tok' } }, error: null }),
      refreshSession: async () => ({ data: { session: null, user: null }, error: null }),
    },
    rpc: async (fn: string) => {
      callsWhenMigrationMissing.push(fn);
      return {
        data: null,
        error: { code: 'PGRST202', message: 'Could not find the function public.admin_create_comment' },
      };
    },
    from: () => {
      callsWhenMigrationMissing.push('from');
      throw new Error('Must not fall back to table insert');
    },
  } as unknown as Parameters<typeof submitCommentWithClient>[0];

  await assert.rejects(
    () =>
      submitCommentWithClient(unmigratedClient, {
        authorName: ADMIN_DISPLAY_NAME,
        message: 'Admin note',
        profileId: 'prof-12345678',
        avatarUrl: ADMIN_AVATAR_URL,
        isAdminMode: true,
      }),
    SchemaMigrationPendingError
  );
  assert.deepEqual(callsWhenMigrationMissing, ['admin_create_comment']);

  // 3. Valid admin root comment and admin reply preserve isAdmin=true, avatar, and reply parent attribution
  const rpcLog: Array<{ fn: string; args: Record<string, unknown> }> = [];
  const okAdminClient = {
    auth: {
      getSession: async () => ({ data: { session: { access_token: 'tok-valid' } }, error: null }),
      refreshSession: async () => ({ data: { session: null, user: null }, error: null }),
    },
    rpc: async (fn: string, args: Record<string, unknown>) => {
      rpcLog.push({ fn, args });
      const isReply = Boolean(args.p_parent_id);
      return {
        data: {
          comment: {
            id: isReply ? 'admin-rep-1' : 'admin-root-1',
            parent_id: args.p_parent_id ?? null,
            reply_to_author: isReply ? 'Visitor' : null,
            is_deleted: false,
            is_admin: true,
            is_pinned: !isReply,
            pinned_at: !isReply ? '2026-12-16T10:00:00.000Z' : null,
            author_name: ADMIN_DISPLAY_NAME,
            message: String(args.p_message),
            avatar_url: ADMIN_AVATAR_URL,
            reactions: { like: 0, love: 0, party: 0 },
            created_at: '2026-12-16T10:00:00.000Z',
          },
          owner_token: 'tok-own',
          server_now: '2026-12-16T10:00:00.000Z',
        },
        error: null,
      };
    },
    from: () => {
      throw new Error('Must not call table insert');
    },
  } as unknown as Parameters<typeof submitCommentWithClient>[0];

  const rootRes = await submitCommentWithClient(okAdminClient, {
    authorName: ADMIN_DISPLAY_NAME,
    message: 'Welcome everyone!',
    parentId: null,
    profileId: 'prof-12345678',
    avatarUrl: ADMIN_AVATAR_URL,
    isAdminMode: true,
  });
  assert.equal(rootRes.comment.isAdmin, true);
  assert.equal(rootRes.comment.isPinned, true);
  assert.equal(rootRes.comment.authorName, ADMIN_DISPLAY_NAME);
  assert.equal(rootRes.comment.avatarUrl, ADMIN_AVATAR_URL);

  const replyRes = await submitCommentWithClient(okAdminClient, {
    authorName: ADMIN_DISPLAY_NAME,
    message: 'Thanks for visiting!',
    parentId: 'visitor-root-9',
    profileId: 'prof-12345678',
    avatarUrl: ADMIN_AVATAR_URL,
    isAdminMode: true,
  });
  assert.equal(replyRes.comment.isAdmin, true);
  assert.equal(replyRes.comment.isPinned, false);
  assert.equal(replyRes.comment.parentId, 'visitor-root-9');
  assert.equal(replyRes.comment.authorName, ADMIN_DISPLAY_NAME);
  assert.equal(replyRes.comment.avatarUrl, ADMIN_AVATAR_URL);
  assert.deepEqual(
    rpcLog.map((r) => r.fn),
    ['admin_create_comment', 'admin_create_comment']
  );

  // 4. Visitor mode uses create_visitor_comment cleanly
  const visitorRpcCalls: string[] = [];
  const visitorClient = {
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      refreshSession: async () => ({ data: { session: null, user: null }, error: null }),
    },
    rpc: async (fn: string, args: Record<string, unknown>) => {
      visitorRpcCalls.push(fn);
      return {
        data: {
          comment: {
            id: 'vis-1',
            parent_id: null,
            is_deleted: false,
            is_admin: false,
            is_pinned: false,
            author_name: String(args.p_author_name),
            message: String(args.p_message),
            avatar_url: null,
            reactions: { like: 0, love: 0, party: 0 },
            created_at: '2026-12-16T10:05:00.000Z',
          },
          owner_token: 'vis-tok',
          server_now: '2026-12-16T10:05:00.000Z',
        },
        error: null,
      };
    },
    from: () => {
      throw new Error('Unexpected table insert');
    },
  } as unknown as Parameters<typeof submitCommentWithClient>[0];

  const visitorRes = await submitCommentWithClient(visitorClient, {
    authorName: 'Rafi',
    message: 'Awesome portfolio!',
    profileId: 'prof-visitor-1',
    isAdminMode: false,
  });
  assert.equal(visitorRes.comment.isAdmin, false);
  assert.deepEqual(visitorRpcCalls, ['create_visitor_comment']);
});

test('CV Studio provides 13 templates in 3 categories, decoupled sections/templates, localStorage drafts, translation protection, and A4 PDFs', async () => {
  // 1. At least 12 templates organized into 3 categories (5 + 3 + 5 = 13)
  assert.ok(CV_STUDIO_TEMPLATE_IDS.length >= 12);
  assert.equal(CV_STUDIO_TEMPLATE_IDS.length, 13);
  assert.deepEqual(CV_STUDIO_CATEGORIES, ['ats-no-photo', 'ats-with-photo', 'visual']);
  assert.equal(getTemplatesByCategory('ats-no-photo').length, 5);
  assert.equal(getTemplatesByCategory('ats-with-photo').length, 3);
  assert.equal(getTemplatesByCategory('visual').length, 5);
  for (const id of CV_STUDIO_TEMPLATE_IDS) {
    assert.ok(CV_STUDIO_TEMPLATES[id].badgeText.id.length > 0);
    assert.ok(CV_STUDIO_TEMPLATES[id].name.en.length > 0);
  }

  // 2. Empty initial starter draft hides empty sections; blank mode starts empty
  const starterEmpty = createEmptyCustomCvDraft('editorial', 'starter', 'en');
  const starterDoc = buildCustomCvDocument(starterEmpty, 'id');
  assert.equal(starterDoc.hasAnyContent, false);
  assert.equal(starterDoc.sections.length, 0);

  const blankDraft = createEmptyCustomCvDraft('editorial', 'blank', 'en');
  assert.equal(blankDraft.sections.length, 0);

  // 3. Sanitize external href & reorder helpers
  assert.equal(sanitizeExternalHref('javascript:alert(1)'), undefined);
  assert.equal(sanitizeExternalHref('linkedin.com/in/nadia'), 'https://linkedin.com/in/nadia');
  assert.deepEqual(moveArrayItem(['a', 'b', 'c'], 2, -1), ['a', 'c', 'b']);
  assert.deepEqual(reorderArrayItem(['a', 'b', 'c'], 0, 2), ['b', 'c', 'a']);

  // 4. All 6 UI languages provide CV Studio labels
  for (const lang of ALL_LANGUAGES) {
    const pack = CUSTOM_CV_TRANSLATIONS[lang];
    assert.equal(pack.entryButton, 'CV Studio');
    assert.ok(pack.ownerCvButton.length > 0);
    assert.ok(pack.restoreDraft.length > 0);
    assert.ok(pack.sectionEditor.addSectionBtn.length > 0);
  }

  // 5. Decoupled templates: rename Professional Summary -> Biography, add custom section Research, duplicate & reorder, add photo
  // Tiny valid 1x1 PNG encoded as base64 for photo persistence & PDF embed tests
  const TINY_PNG_DATA_URL =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADUlEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC';

  let draft = createEmptyCustomCvDraft('harvard', 'starter', 'en');
  draft = {
    ...draft,
    identity: {
      fullName: 'Nadia Kusuma',
      targetRole: 'Process Safety & Reliability Engineer',
      email: 'nadia.kusuma@example.com',
      phone: '+62 812 5550 1020',
      location: 'Yogyakarta, Indonesia',
      linkedin: 'linkedin.com/in/nadiakusuma',
      portfolio: 'https://nadiakusuma.dev',
    },
    photo: { dataUrl: TINY_PNG_DATA_URL, showPhoto: true, shape: 'circle' },
  };
  draft = updateEditableSectionInDraft(draft, 'sec-summary', (s) => ({
    ...s,
    title: 'Biography',
    text: 'Reliability engineer specializing in HAZOP analysis and predictive diagnostics.',
  }));
  draft = updateEditableSectionInDraft(draft, 'sec-experience', (s) => ({
    ...s,
    entries: [
      {
        id: 'exp-1',
        title: 'Reliability Engineer Intern',
        subtitle: 'PT Kilang Nusantara',
        period: '2024 – 2025',
        link: '',
        description: '',
        bullets: [
          {
            id: 'b-1',
            text: 'Audited 18 centrifugal pumps and reduced downtime by 14% across utilities.',
          },
        ],
      },
    ],
  }));
  draft = updateEditableSectionInDraft(draft, 'sec-education', (s) => ({
    ...s,
    entries: [
      {
        id: 'edu-1',
        title: 'B.Eng. Mechanical Engineering (GPA 3.81)',
        subtitle: 'Universitas Gadjah Mada',
        period: '2021 – 2025',
        link: '',
        description: 'Thesis on high-pressure boiler feed pump fatigue diagnostics.',
        bullets: [],
      },
    ],
  }));
  draft = updateEditableSectionInDraft(draft, 'sec-skills', (s) => ({
    ...s,
    skillGroups: [
      {
        id: 'sk-1',
        category: 'Engineering & Reliability',
        items: 'HAZOP, FMEA, ANSYS Fluent, SolidWorks, Python',
      },
    ],
  }));

  const researchSec = createCustomSection('Research', 'entries', 'sec-research');
  researchSec.entries[0] = {
    id: 'res-1',
    title: 'Acoustic Cavitation Classifier',
    subtitle: 'Fluids Lab UGM',
    period: '2024 – Present',
    link: 'https://github.com/example/cavitation-study',
    description: 'Benchtop valve cavitation classification.',
    bullets: [{ id: 'rb-1', text: 'Achieved 95.8% precision across 3 operating pressures.' }],
  };
  draft = {
    ...draft,
    sections: [...draft.sections, researchSec],
  };

  // Duplicate and hide a copy to prove hidden sections do not leak into output
  const dupResearch = duplicateStudioSection(researchSec);
  dupResearch.visible = false;
  draft = { ...draft, sections: [...draft.sections, dupResearch] };

  // Switch across categories & verify user data, renamed title, custom section, and photo persist
  const withPhotoTemplate = switchStudioTemplate(draft, 'ats-photo-classic');
  const photoDoc = buildCustomCvDocument(withPhotoTemplate, 'en');
  assert.ok(photoDoc.activePhoto !== null);
  assert.equal(photoDoc.sections[0].title, 'Biography');
  assert.ok(photoDoc.sections.some((s) => s.title === 'Research'));
  assert.ok(!photoDoc.sections.some((s) => s.id === dupResearch.id));

  // Strict no-photo template omits activePhoto while keeping draft.photo intact
  const noPhotoTemplate = switchStudioTemplate(withPhotoTemplate, 'ats-minimal');
  assert.ok(noPhotoTemplate.photo !== null);
  assert.equal(buildCustomCvDocument(noPhotoTemplate, 'en').activePhoto, null);

  // Tinted sidebar splits Skills to leftColumnSections and Experience/Research to rightColumnSections
  const sidebarDraft = switchStudioTemplate(withPhotoTemplate, 'visual-sidebar-skills');
  const sidebarDoc = buildCustomCvDocument(sidebarDraft, 'en');
  assert.ok(sidebarDoc.leftColumnSections.some((s) => s.kind === 'skills'));
  assert.ok(sidebarDoc.rightColumnSections.some((s) => s.title === 'Biography'));
  assert.ok(sidebarDoc.rightColumnSections.some((s) => s.title === 'Research'));

  // 6. V1 localStorage backward-compatible migration + isolated save/restore/delete
  const mem = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => mem.set(k, v),
    removeItem: (k: string) => mem.delete(k),
    clear: () => mem.clear(),
    key: () => null,
    length: 0,
  } as Storage;

  mem.set(
    CUSTOM_CV_DRAFT_STORAGE_KEY,
    JSON.stringify({
      savedAt: '2026-01-01T00:00:00.000Z',
      draft: {
        version: 1,
        template: 'harvard',
        identity: { fullName: 'Legacy User', targetRole: 'Engineer', email: '', phone: '', location: '', linkedin: '', portfolio: '' },
        summary: 'Migrated summary text.',
        experience: [],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
        languages: [],
        achievements: [],
      },
    })
  );
  const migrated = loadCustomCvDraftFromStorage(mockStorage);
  assert.equal(migrated?.draft.version, 2);
  assert.equal(migrated?.draft.identity.fullName, 'Legacy User');
  assert.equal(migrated?.draft.sections.find((s) => s.kind === 'summary')?.text, 'Migrated summary text.');

  saveCustomCvDraftToStorage(sidebarDraft, mockStorage);
  const reloaded = loadCustomCvDraftFromStorage(mockStorage);
  assert.equal(reloaded?.draft.sections[0].title, 'Biography');
  assert.equal(reloaded?.draft.photo?.shape, 'circle');

  const ownerDocBefore = buildCvDocument('en', 'editorial', 'http://localhost:3000');
  clearCustomCvDraftFromStorage(mockStorage);
  assert.equal(loadCustomCvDraftFromStorage(mockStorage), null);
  const ownerDocAfter = buildCvDocument('en', 'editorial', 'http://localhost:3000');
  assert.equal(ownerDocBefore.fullName, 'Ananda Nur Daffa Zain');
  assert.equal(ownerDocAfter.address, ownerDocBefore.address);

  // 7. Translation safeguards: token protection, consent gate, honest unconnected error, on-device single-section update
  const sampleText = 'Improved efficiency by 14.5% during 2024 – 2025 at https://example.com';
  const protectedPayload = protectTranslatableText(sampleText);
  assert.ok(!protectedPayload.masked.includes('https://example.com'));
  assert.ok(!protectedPayload.masked.includes('14.5%'));
  assert.equal(restoreProtectedText(protectedPayload.masked, protectedPayload.tokens), sampleText);

  // Without on-device Translator API: first requests external consent
  const consentRes = await translateCvContent(sidebarDraft, {
    targetLanguage: 'id',
    onDeviceApi: null,
    externalEndpoint: null,
  });
  assert.equal(consentRes.status, 'needs-external-consent');

  // With consent approved but zero external endpoint: returns honest external-unconnected (never faked!)
  const unconnectedRes = await translateCvContent(sidebarDraft, {
    targetLanguage: 'id',
    consentExternal: true,
    onDeviceApi: null,
    externalEndpoint: null,
  });
  assert.equal(unconnectedRes.status, 'external-unconnected');

  // Manual isolated copy keeps source manuscript completely untouched
  let zhDraft = createManualLanguageVersion(sidebarDraft, 'zh-CN');
  zhDraft = updateEditableSectionInDraft(zhDraft, 'sec-summary', (s) => ({
    ...s,
    title: '个人简介',
    text: '专注于旋转机械故障诊断与可靠性的工程师。',
  }));
  const sourceAfterZh = getEditableContentForLanguage(zhDraft, 'en');
  assert.equal(sourceAfterZh.sections[0].title, 'Biography');
  assert.equal(
    getEditableContentForLanguage(zhDraft, 'zh-CN').sections[0].title,
    '个人简介'
  );

  // Mock on-device browser Translator translates single selected section without clobbering manual summary edit
  const mockOnDevice = {
    availability: async () => 'available',
    create: async () => ({
      translate: async (txt: string) => `[ID] ${txt}`,
    }),
  };
  let idDraft = createManualLanguageVersion(sidebarDraft, 'id');
  idDraft = updateEditableSectionInDraft(idDraft, 'sec-summary', (s) => ({
    ...s,
    title: 'Profil Manual',
    text: 'Ringkasan manual yang tidak boleh tertimpa.',
  }));
  const singleSecRes = await translateCvContent(idDraft, {
    targetLanguage: 'id',
    scopeSectionId: 'sec-experience',
    onDeviceApi: mockOnDevice,
  });
  assert.equal(singleSecRes.status, 'success');
  if (singleSecRes.status === 'success') {
    const idView = getEditableContentForLanguage(singleSecRes.nextDraft, 'id');
    assert.equal(idView.sections.find((s) => s.id === 'sec-summary')?.title, 'Profil Manual');
    assert.ok(
      idView.sections.find((s) => s.id === 'sec-experience')?.title.startsWith('[ID] ')
    );
    // Company name & dates preserved verbatim!
    const expEntry = idView.sections.find((s) => s.id === 'sec-experience')?.entries[0];
    assert.equal(expEntry?.subtitle, 'PT Kilang Nusantara');
    assert.equal(expEntry?.period, '2024 – 2025');
  }

  // 8. Exported PDF tests across all 13 templates + multi-page + photo + CJK fonts
  const fontsDir = path.resolve(process.cwd(), 'public/fonts');
  const loadFromDisk = async (fileName: string) => {
    const buf = await fs.readFile(path.join(fontsDir, fileName));
    return new Uint8Array(buf);
  };
  const { PDFDocument } = await import('pdf-lib');

  for (const tpl of CV_STUDIO_TEMPLATE_IDS) {
    const switched = switchStudioTemplate(withPhotoTemplate, tpl);
    const normDoc = buildCustomCvDocument(switched, 'en');
    const bytes = await generateCustomCvPdf(normDoc, loadFromDisk);
    const parsed = await PDFDocument.load(bytes);
    assert.equal(parsed.getPageCount(), 1, `Expected 1 page for ${tpl}`);
    assert.ok(Math.abs(parsed.getPage(0).getWidth() - 595.28) < 1);
    assert.ok(Math.abs(parsed.getPage(0).getHeight() - 841.89) < 1);

    const objs = parsed.context.enumerateIndirectObjects().map(([, o]) => o.toString());
    assert.ok(objs.some((s) => s.includes('/ToUnicode')), `Missing /ToUnicode on ${tpl}`);
    // Photo image XObject exists ONLY when template supports photo and showPhoto is true
    const hasEmbeddedImage = objs.some((s) => s.includes('/Subtype /Image'));
    assert.equal(
      hasEmbeddedImage,
      CV_STUDIO_TEMPLATES[tpl].supportsPhoto,
      `Photo embedding mismatch for ${tpl}`
    );
  }

  // CJK PDF check (zh-CN)
  const zhDoc = buildCustomCvDocument(zhDraft, 'zh-CN');
  const zhPdfBytes = await generateCustomCvPdf(zhDoc, loadFromDisk);
  const zhParsed = await PDFDocument.load(zhPdfBytes);
  assert.equal(zhParsed.getPageCount(), 1);
  assert.ok(
    zhParsed.context.enumerateIndirectObjects().some(([, o]) => o.toString().includes('/ToUnicode'))
  );

  // Multi-page sidebar layout check (with lots of entries pushing past 1 page)
  let longSidebarDraft = switchStudioTemplate(withPhotoTemplate, 'visual-sidebar-skills');
  longSidebarDraft = updateEditableSectionInDraft(longSidebarDraft, 'sec-experience', (s) => ({
    ...s,
    entries: Array.from({ length: 7 }, (_, i) => ({
      id: `long-exp-${i}`,
      title: `Reliability & Thermal Engineer — Plant ${i + 1}`,
      subtitle: `Energy Operations Division ${i + 1}`,
      period: `202${i % 6} – 202${(i % 6) + 1}`,
      link: 'https://github.com/example/reliability-report',
      description: 'Comprehensive inspection of steam headers and rotating turbo-compressors.',
      bullets: [
        { id: `lb-1-${i}`, text: 'Executed FFT spectrum diagnostics and reduced unscheduled downtime by 14%.' },
        { id: `lb-2-${i}`, text: 'Authored API 510 pressure vessel inspection plans and metallurgy reports.' },
      ],
    })),
  }));
  const longSidebarDoc = buildCustomCvDocument(longSidebarDraft, 'en');
  const longSidebarBytes = await generateCustomCvPdf(longSidebarDoc, loadFromDisk);
  const longSidebarParsed = await PDFDocument.load(longSidebarBytes);
  assert.ok(
    longSidebarParsed.getPageCount() >= 2,
    `Expected >=2 pages for long sidebar CV, got ${longSidebarParsed.getPageCount()}`
  );
});

test('AboutSection uses wide minimalist Bio and redesigned Core Practice without companion or gear boxes', async () => {
  const aboutSource = await fs.readFile(path.resolve(process.cwd(), 'src/components/AboutSection.tsx'), 'utf8');
  assert.ok(aboutSource.includes('data-testid="about-bio"'), 'AboutSection must render bio monograph');
  assert.ok(aboutSource.includes('data-testid="core-practice"'), 'AboutSection must render redesigned Core Practice');
  assert.ok(!aboutSource.includes('bio-companion-frame'), 'Photo Stack and Fav Songs tab box must be removed');
  assert.ok(!aboutSource.includes('tab-photo-stack'), 'Photo Stack tab must be removed');
  assert.ok(!aboutSource.includes('tab-fav-songs'), 'Fav Songs tab must be removed');
  assert.ok(!aboutSource.includes('MusicPlayer'), 'Inline MusicPlayer must be removed from AboutSection');
  assert.ok(!aboutSource.includes('bio-mechanical-animation'), 'Mechanical gear animation box must be removed');
  assert.ok(!aboutSource.includes('mech_lab_workbench'), 'Removed stock lab workbench image must not return');
  assert.ok(!aboutSource.includes('mech_piping_refinery'), 'Removed stock piping refinery image must not return');
  assert.ok(!aboutSource.includes('bio-publication-link'), 'Removed Jurnal Polimesin link must not return inside bio');
  assert.ok(!aboutSource.includes('publicationUrl'), 'Removed external publicationUrl link must not return inside bio');
});

test('spotifyPlaylist helpers validate URLs/IDs, format durations, normalize live renames/reorders, parse playback events, and guard polling', () => {
  assert.equal(isValidSpotifyId(SPOTIFY_PLAYLIST_ID), true);
  assert.equal(isValidSpotifyId('short'), false);
  assert.equal(sanitizeHttpsUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeHttpsUrl('http://insecure.example.com/a.jpg'), null);
  assert.equal(sanitizeHttpsUrl('https://i.scdn.co/image/abc'), 'https://i.scdn.co/image/abc');
  assert.equal(sanitizeSpotifyOpenUrl('https://evil.example.com/playlist/123'), null);
  assert.equal(
    sanitizeSpotifyOpenUrl('https://open.spotify.com/playlist/3DQEQis2vFIQQRT4VLHa3r'),
    'https://open.spotify.com/playlist/3DQEQis2vFIQQRT4VLHa3r'
  );

  assert.equal(formatDurationMs(0), '0:00');
  assert.equal(formatDurationMs(185_000), '3:05');
  assert.equal(formatDurationMs(3_725_000), '1:02:05');

  const apiPayload = normalizeSpotifyPlaylistPayload({
    mode: 'api',
    playlistId: SPOTIFY_PLAYLIST_ID,
    name: 'Renamed Dynamic Mix',
    coverUrl: 'https://i.scdn.co/image/cover1',
    owner: { displayName: 'Real Owner', avatarUrl: 'https://i.scdn.co/image/avatar1', profileUrl: 'https://open.spotify.com/user/test' },
    totalTracks: 2,
    tracks: [
      { id: 'trackA', uri: 'spotify:track:trackA', index: 0, title: 'First Track', artists: 'Artist A', albumName: 'Album A', albumCoverUrl: 'https://i.scdn.co/image/a', durationMs: 210_000, spotifyUrl: 'https://open.spotify.com/track/trackA', previewUrl: null },
      { id: 'trackB', uri: 'spotify:track:trackB', index: 1, title: 'Second Track', artists: 'Artist B', albumName: 'Album B', albumCoverUrl: 'https://i.scdn.co/image/b', durationMs: 180_000, spotifyUrl: 'https://open.spotify.com/track/trackB', previewUrl: null },
    ],
  });
  assert.ok(apiPayload);
  assert.equal(apiPayload.mode, 'api');
  assert.equal(apiPayload.name, 'Renamed Dynamic Mix');
  assert.equal(apiPayload.owner?.displayName, 'Real Owner');
  assert.equal(apiPayload.tracks[0].title, 'First Track');
  assert.equal(formatTotalDurationMs(apiPayload.tracks), '7 min');
  assert.equal(resolveTrackByUri(apiPayload.tracks, 'spotify:track:trackB')?.title, 'Second Track');

  const oembedPayload = normalizeSpotifyOEmbedPayload({
    title: 'Dynamic OEmbed Title',
    thumbnail_url: 'https://image-cdn-ak.spotifycdn.com/image/sample',
  });
  assert.equal(oembedPayload.mode, 'embed');
  assert.equal(oembedPayload.name, 'Dynamic OEmbed Title');
  assert.equal(oembedPayload.tracks.length, 0);

  const pb = parseSpotifyEmbedPlaybackUpdate({
    data: { isPaused: false, isBuffering: false, position: 12_000, duration: 30_000, playingURI: 'spotify:track:trackB' },
  });
  assert.deepEqual(pb, {
    isPaused: false,
    isBuffering: false,
    positionMs: 12_000,
    durationMs: 30_000,
    playingUri: 'spotify:track:trackB',
  });

  assert.equal(shouldPollMetadata({ isVisible: false, isTabActive: true, lastFetchedAt: 0, now: 1000, minIntervalMs: 60_000 }), false);
  assert.equal(shouldPollMetadata({ isVisible: true, isTabActive: false, lastFetchedAt: 0, now: 1000, minIntervalMs: 60_000 }), false);
  assert.equal(shouldPollMetadata({ isVisible: true, isTabActive: true, lastFetchedAt: 1000, now: 30_000, minIntervalMs: 60_000 }), false);
  assert.equal(shouldPollMetadata({ isVisible: true, isTabActive: true, lastFetchedAt: 1000, now: 65_000, minIntervalMs: 60_000 }), true);
});

test('PlaylistSection uses a single unified Spotify panel without demo audio, bottom duplicate box, or hardcoded names', async () => {
  const playlistSource = await fs.readFile(path.resolve(process.cwd(), 'src/components/PlaylistSection.tsx'), 'utf8');
  const appSource = await fs.readFile(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
  const fnSource = await fs.readFile(path.resolve(process.cwd(), 'netlify/functions/spotify-playlist.mjs'), 'utf8');

  assert.ok(playlistSource.includes('activePlaylistId'), 'PlaylistSection must derive playlist URLs dynamically from activePlaylistId');
  assert.ok(playlistSource.includes('SPOTIFY_ICON_URL'), 'PlaylistSection must use requested Spotify SVG icon constant');
  assert.equal(SPOTIFY_ICON_URL, 'https://thesvg.org/icons/spotify/default.svg');
  assert.ok(playlistSource.includes('/api/spotify-playlist'), 'PlaylistSection must sync metadata via /api/spotify-playlist');
  assert.ok(playlistSource.includes('data-testid="spotify-playlist-panel"'), 'PlaylistSection must expose single unified panel');
  assert.ok(!playlistSource.includes('zain-trade-fx-embed-frame'), 'Separate bottom Spotify box must be removed');
  assert.ok(!playlistSource.includes('favSongs'), 'Demo favSongs module must be removed');
  assert.ok(!/\.mp3|\/audio\//i.test(playlistSource), 'Legacy local demo audio files must remain removed');
  assert.ok(!playlistSource.includes('audio.src = track.previewUrl'), 'HTML5 preview_url playback fallback must be completely removed');
  assert.ok(!/<audio\b/i.test(playlistSource), 'HTML5 <audio> preview element must be removed');
  assert.ok(!/30s Preview|30S PREVIEW|Cuplikan 30 dtk|CUPLIKAN 30 DTK/i.test(playlistSource), 'All 30s preview labels must be removed');
  assert.ok(playlistSource.includes('PORTFOLIO_LOGO_pn7hho.png'), 'Header avatar must use the requested portfolio logo URL');
  assert.ok(playlistSource.includes('object-contain'), 'Header logo must render with object-fit: contain');
  assert.ok(playlistSource.includes('encrypted-media'), 'Spotify Embed fallback iframe must include encrypted-media permission');
  assert.ok(!/ZAIN TRADE FX|MY FAV SONGS|Curated by Daffa Zain|DAFFA ZAIN|Starboy|Get Lucky|Black Hole/i.test(playlistSource), 'PlaylistSection must NOT hardcode playlist, owner, or demo track names');
  assert.ok(playlistSource.includes('(audioError || !isSdkActive) && (selectedTrack ?? activeTrack)'), 'Selected-track Open in Spotify is available only when native playback is unavailable');
  assert.ok(playlistSource.includes('spotify:track:[A-Za-z0-9]{22}') && playlistSource.includes('https://open.spotify.com/track/'), 'Fallback must validate and link the exact selected official Spotify track');
  assert.equal((playlistSource.match(/href={`https:\/\/open\.spotify\.com\/track\//g)||[]).length,1,'Only one selected-track fallback link');
  assert.ok(!/VITE_SPOTIFY_CLIENT_SECRET/i.test(fnSource) && !/VITE_SPOTIFY_CLIENT_SECRET/i.test(playlistSource), 'Spotify client secret must stay strictly server-side without VITE_ prefix');
  assert.ok(appSource.indexOf('<PlaylistSection') > appSource.indexOf('<CommentsSection'), 'PlaylistSection must remain placed below CommentsSection');
});

test('CUSTOM_CV_TRANSLATIONS provides compact actionBar and 3 mobile tabs across all 6 languages', () => {
  for (const lang of ALL_LANGUAGES) {
    const pack = CUSTOM_CV_TRANSLATIONS[lang];
    assert.ok(pack.mobileTabs.form.length > 0, `Missing mobileTabs.form in ${lang}`);
    assert.ok(pack.mobileTabs.design.length > 0, `Missing mobileTabs.design in ${lang}`);
    assert.ok(pack.mobileTabs.preview.length > 0, `Missing mobileTabs.preview in ${lang}`);
    assert.ok(pack.actionBar.template.length > 0, `Missing actionBar.template in ${lang}`);
    assert.ok(pack.actionBar.design.length > 0, `Missing actionBar.design in ${lang}`);
    assert.ok(pack.actionBar.language.length > 0, `Missing actionBar.language in ${lang}`);
    assert.ok(pack.actionBar.saveDraft.length > 0, `Missing actionBar.saveDraft in ${lang}`);
    assert.ok(pack.actionBar.downloadPdf.length > 0, `Missing actionBar.downloadPdf in ${lang}`);
  }
});

test('CV Studio removes standalone language menu and auto-syncs starter headings to active website language', async () => {
  const builderSource = await fs.readFile(path.resolve(process.cwd(), 'src/components/cv/CustomCvBuilder.tsx'), 'utf8');
  assert.ok(!builderSource.includes('cv-studio-translation-panel'), 'Translation panel must be removed from CustomCvBuilder');
  assert.ok(!builderSource.includes('custom-cv-action-language'), 'Language action bar button must be removed');
  assert.ok(!builderSource.includes('id: \'translation\''), 'Translation dock item must be removed');
  assert.ok(builderSource.includes('syncStarterSectionTitlesForLanguage'), 'CustomCvBuilder must auto-sync headings with site language');

  // DEFAULT_SECTION_TITLES must be properly localized in Indonesian and Russian
  assert.equal(DEFAULT_SECTION_TITLES.id.summary, 'Ringkasan Profesional');
  assert.equal(DEFAULT_SECTION_TITLES.id.experience, 'Pengalaman');
  assert.equal(DEFAULT_SECTION_TITLES.ru.summary, 'О себе');
  assert.equal(DEFAULT_SECTION_TITLES.ru.experience, 'Опыт работы');

  let draft = createEmptyCustomCvDraft('editorial', 'starter', 'en');
  // Rename one heading manually — auto-sync must preserve user-renamed headings!
  draft = {
    ...draft,
    sections: draft.sections.map((s) =>
      s.kind === 'projects' ? { ...s, title: 'My Custom Portfolio Works' } : s
    ),
  };

  const idSynced = syncStarterSectionTitlesForLanguage(draft, 'id');
  assert.equal(idSynced.cvLanguage, 'id');
  assert.equal(idSynced.sections.find((s) => s.kind === 'summary')?.title, 'Ringkasan Profesional');
  assert.equal(idSynced.sections.find((s) => s.kind === 'projects')?.title, 'My Custom Portfolio Works');

  const ruSynced = syncStarterSectionTitlesForLanguage(idSynced, 'ru');
  assert.equal(ruSynced.cvLanguage, 'ru');
  assert.equal(ruSynced.sections.find((s) => s.kind === 'education')?.title, 'Образование');
  assert.equal(ruSynced.sections.find((s) => s.kind === 'projects')?.title, 'My Custom Portfolio Works');
});

test('Experience Records use plain hardcover books, support CRUD merge/validation, and ship 6-language admin labels', async () => {
  const booksSource = await fs.readFile(path.resolve(process.cwd(), 'src/components/BooksSection.tsx'), 'utf8');
  assert.ok(booksSource.includes('plain-book-cover-'), 'Experience Records must render plain luxury hardcover');
  assert.ok(booksSource.includes('rotateY(-26deg)'), 'Experience Records must include smooth read-book hover swing');
  assert.ok(booksSource.includes('experience-add-book-btn'), 'Verified admin Add Book button must exist');
  assert.ok(booksSource.includes('work-edit-btn-'), 'Verified admin Edit button must exist');

  assert.equal(sanitizeBookExternalUrl('javascript:alert(1)'), undefined);
  assert.equal(sanitizeBookExternalUrl('https://example.com/report'), 'https://example.com/report');

  const invalid = validateExperienceRecordInput({
    ...workItemToEditorInput(null),
    title: 'A',
    subtitle: '',
  });
  assert.equal(invalid.valid, false);

  const created = buildWorkItemFromInput({
    ...workItemToEditorInput(null),
    title: 'Refinery Valve Audit',
    publisher: 'PT Pertamina RU V',
    subtitle: 'Comprehensive shutdown audit of steam control valves.',
    coverLinesText: 'REFINERY\nVALVE\nAUDIT',
    topicsText: 'Valves, Steam, Maintenance',
    excerptText: 'First paragraph.\n\nSecond paragraph.',
    takeawaysText: 'Zero leak rate\nUpdated isometric tags',
    externalUrl: 'https://example.com/valve-audit',
  });
  assert.equal(created.coverLines.length, 3);
  assert.equal(created.topics.length, 3);
  assert.equal(created.extendedExcerpt.length, 1);

  const baseExp = PORTFOLIO_WORKS.filter((w) => w.category === 'Monographs' || w.category === 'Essays');
  const firstId = baseExp[0].id;
  const merged = mergeExperienceRecords(PORTFOLIO_WORKS, {
    overrides: { [created.id]: created },
    deletedIds: [firstId],
  });
  assert.ok(merged.merged.some((w) => w.id === created.id));
  assert.ok(!merged.merged.some((w) => w.id === firstId));
  assert.ok(merged.overriddenIds.has(created.id));

  for (const lang of ALL_LANGUAGES) {
    const labels = getExperienceAdminLabels(lang);
    assert.ok(labels.addBook.length > 0);
    assert.ok(labels.editBook.length > 0);
    assert.ok(labels.filterAriaLabel.length > 0);
  }
});

test('Berkshire proxy allowlists official years, sanitizes HTML safely, and ReaderModal prevents overlap', async () => {
  const mod = await import('../../netlify/functions/berkshire-letter.mjs');
  assert.equal(mod.resolveBerkshireEntry('1977')?.url, 'https://www.berkshirehathaway.com/letters/1977.html');
  assert.equal(mod.resolveBerkshireEntry('2024')?.type, 'pdf');
  assert.equal(mod.resolveBerkshireEntry('1999', 'pdf')?.url, 'https://www.berkshirehathaway.com/letters/final1999pdf.pdf');
  assert.equal(mod.resolveBerkshireEntry('1977/../../etc/passwd'), null);
  assert.equal(mod.resolveBerkshireEntry('2099'), null);
  assert.equal(mod.resolveBerkshireEntry('http://evil.com'), null);

  const dirty = '<html><body><script>alert(1)</script><p onclick="evil()">Safe text</p><a href="javascript:alert(2)">Bad</a><a href="1978.html">Next</a><img src="chart.gif" /></body></html>';
  const cleanDark = mod.sanitizeBerkshireHtml(dirty, 'https://www.berkshirehathaway.com/letters/1977.html', 'dark', '1977');
  assert.ok(!cleanDark.includes('<script'));
  assert.ok(!cleanDark.includes('onclick='));
  assert.ok(!cleanDark.includes('javascript:'));
  assert.ok(cleanDark.includes('href="https://www.berkshirehathaway.com/letters/1978.html"'));
  assert.ok(cleanDark.includes('src="https://www.berkshirehathaway.com/letters/chart.gif"'));
  assert.ok(cleanDark.includes('#141519'), 'Dark mode reader CSS must apply dark canvas');

  const readerSource = await fs.readFile(path.resolve(process.cwd(), 'src/components/ReaderModal.tsx'), 'utf8');
  assert.ok(readerSource.includes('/api/berkshire-letter?year='), 'ReaderModal must proxy Berkshire letters through /api/berkshire-letter');
  assert.ok(readerSource.includes('archive.berkshireAuthorLabel'), 'ReaderModal must localize Author label');
  assert.ok(!readerSource.includes('min-h-[55vh] h-[64vh]'), 'Conflicting fixed frame height that caused footer overlap must be removed');
});

test('footer brand uses lowercase zainproject. and Apple Maps style helpers cover light, dark, satellite, and 6 languages', async () => {
  const appSource = await fs.readFile(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
  assert.ok(appSource.includes('brand="zainproject."'), 'Footer brand must be lowercase zainproject.');
  assert.ok(!appSource.includes('brand="ZainProject."'));

  const {
    buildSatelliteHybridStyle,
    formatRegionCoordinates,
    getAppleMapControlLabels,
    transformLibertyToAppleMapsStyle,
  } = await import('./appleMapStyles');

  const sampleSpec = {
    version: 8 as const,
    sources: {},
    layers: [
      { id: 'background', type: 'background' as const, paint: { 'background-color': '#ffffff' } },
      { id: 'water', type: 'fill' as const, source: 's', paint: { 'fill-color': '#0000ff' } },
      { id: 'park', type: 'fill' as const, source: 's', paint: { 'fill-color': '#00ff00' } },
      {
        id: 'place_city',
        type: 'symbol' as const,
        source: 's',
        layout: { 'text-field': '{name}' },
        paint: { 'text-color': '#333' },
      },
    ],
  };

  const light = transformLibertyToAppleMapsStyle(sampleSpec, 'light');
  const dark = transformLibertyToAppleMapsStyle(sampleSpec, 'dark');
  assert.equal((light.layers.find((l) => l.id === 'water')?.paint as Record<string, unknown>)['fill-color'], '#a5d6ff');
  assert.equal((dark.layers.find((l) => l.id === 'water')?.paint as Record<string, unknown>)['fill-color'], '#15283e');
  assert.equal((sampleSpec.layers.find((l) => l.id === 'water')?.paint as Record<string, unknown>)['fill-color'], '#0000ff', 'Must not mutate source spec');

  const sat = buildSatelliteHybridStyle();
  assert.equal(sat.layers.length, 3);
  assert.ok(sat.sources['esri-imagery']);
  assert.ok(sat.sources['esri-labels']);

  assert.equal(formatRegionCoordinates([109.005, -7.73]), '7.73° S, 109.00° E');

  for (const lang of ALL_LANGUAGES) {
    const labels = getAppleMapControlLabels(lang);
    assert.ok(labels.standard.length > 0);
    assert.ok(labels.satellite.length > 0);
    assert.ok(labels.recenter.length > 0);
  }
});

test('localized menu-header theme ripple computes icon origins cleanly and preserves fast theme switching', async () => {
  const {
    computeLocalRippleGeometry,
    computeMaxRevealRadius,
    THEME_HEADER_RIPPLE_DURATION_MS,
  } = await import('./themeTransition');
  assert.ok(THEME_HEADER_RIPPLE_DURATION_MS >= 240 && THEME_HEADER_RIPPLE_DURATION_MS <= 300);

  assert.equal(computeMaxRevealRadius(0, 0, 300, 400), 500);
  const host = { left: 880, top: 0, width: 560, height: 132 };
  const btn = { left: 1020, top: 76, width: 74, height: 40 };
  const darkRipple = computeLocalRippleGeometry(host, btn, { detail: 0 }, 'dark');
  const lightRipple = computeLocalRippleGeometry(host, btn, { detail: 0 }, 'light');
  assert.ok(darkRipple.x < lightRipple.x, 'Dark mode ripple originates from left moon slot; light mode from right sun slot');
  assert.ok(darkRipple.radius > 0 && lightRipple.radius > 0);

  const indexHtml = await fs.readFile(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('prefers-color-scheme: dark'), 'index.html must respect system theme before first paint');
  assert.ok(indexHtml.includes('daffa_portfolio_theme'));

  const navSource = await fs.readFile(
    path.resolve(process.cwd(), 'src/components/ui/sterling-gate-kinetic-navigation.tsx'),
    'utf8'
  );
  assert.ok(navSource.includes('data-theme-ripple-host="true"'), 'Menu header must host localized theme ripple');
  assert.ok(navSource.includes('data-theme-ripple-layer="true"'), 'Menu header must clip ripple behind controls');

  const css = await fs.readFile(path.resolve(process.cwd(), 'src/index.css'), 'utf8');
  assert.ok(css.includes('.theme-ripple-circle'), 'CSS must define lightweight .theme-ripple-circle');
  assert.ok(css.includes('prefers-reduced-motion: reduce'));
  assert.ok(!css.includes('transition: all'), 'Avoid transition: all on theme transitions');
});

test('Spotify music panel removes volume UI, integrates Web Playback SDK full playback, adds unified profile header, and keeps PhosphorCrt404 engineering theme', async () => {
  const { SPOTIFY_FIXED_LOCAL_VOLUME, computeEffectivePlayableDurationMs } = await import(
    './spotifyWebPlayback'
  );
  assert.equal(SPOTIFY_FIXED_LOCAL_VOLUME, 1, 'Internal local player volume must stay fixed at 100% (1.0)');
  assert.equal(
    computeEffectivePlayableDurationMs({
      isSdkActive: true,
      reportedDurationMs: 247_614,
      trackDurationMs: 247_614,
    }),
    247_614,
    'SDK active playback must expose full track duration (4:07)'
  );
  assert.equal(
    computeEffectivePlayableDurationMs({
      isSdkActive: false,
      reportedDurationMs: 0,
      trackDurationMs: 331_000,
    }),
    331_000,
    'Inactive SDK state must keep honest full track metadata duration (never faked 30_000 preview cap)'
  );

  const playlistSource = await fs.readFile(path.resolve(process.cwd(), 'src/components/PlaylistSection.tsx'), 'utf8');
  assert.ok(!playlistSource.includes('spotify-volume-slider'), 'Volume slider must be removed from panel');
  assert.ok(!playlistSource.includes('spotify-volume-control'), 'Volume box must be removed from panel');
  assert.ok(!playlistSource.includes('spotify-mute-btn'), 'Mute button must be removed from panel');
  assert.ok(playlistSource.includes('spotify-profile-header'), 'Unified Spotify profile header must be rendered');
  assert.ok(playlistSource.includes('SpotifyOwnerAvatar'), 'Profile header must separate owner avatar from playlist cover');
  assert.ok(playlistSource.includes('spotify-full-playback-notice'), 'Concise full-playback status notice must appear when SDK is unavailable');
  assert.ok(!playlistSource.includes('getOwnerInitials'), 'DZ initials box fallback must be removed in favor of portfolio logo');
  assert.ok(
    playlistSource.includes(
      'Musik menemani saya saat bekerja, mengerjakan proyek, dan bersantai. Di playlist ini, saya mengumpulkan lagu-lagu favorit yang sering saya putar kembali.'
    ),
    'Indonesian profile header description must match requested copy verbatim'
  );
  assert.ok(playlistSource.includes('TrackArtworkThumb'), 'Every track row must render a resilient artwork thumbnail');
  assert.ok(playlistSource.includes('spotify-ios-shell'), 'Music panel must use luxury iOS glass shell class');

  const fnSource = await fs.readFile(path.resolve(process.cwd(), 'netlify/functions/spotify-playlist.mjs'), 'utf8');
  assert.ok(fnSource.includes('fetchEmbedHydratedPlaylist'), 'Netlify function must hydrate real Spotify embed tracks when API creds are absent');
  assert.ok(!fnSource.includes('avatarUrl: playlistCover'), 'Owner avatar must NEVER reuse playlist cover');

  const mapSource = await fs.readFile(path.resolve(process.cwd(), 'src/components/LocationMapSection.tsx'), 'utf8');
  assert.ok(mapSource.includes('const [selectedRegion, setSelectedRegion]'), 'LocationMapSection must keep selectedRegion state');
  assert.ok(mapSource.includes('const [activePopup, setActivePopup]'), 'LocationMapSection must keep separate activePopup state');
  assert.ok(mapSource.includes('const [mapView, setMapView]'), 'LocationMapSection must keep separate mapView state');
  assert.ok(mapSource.includes('map.stop()'), 'LocationMapSection must cancel active camera animation before starting a new one');
  assert.ok(!mapSource.includes('MarkerTooltip'), 'Hover MarkerTooltip must be removed to prevent flicker and stacked boxes');
  const selectAddressBlock = mapSource.slice(
    mapSource.indexOf('const handleSelectAddress'),
    mapSource.indexOf('const handleTogglePinPopup')
  );
  assert.ok(selectAddressBlock.includes('closePopup()'), 'Address selection must close any open card');
  assert.ok(!selectAddressBlock.includes('setActivePopup('), 'Address selection must NEVER open a landmark popup');

  const { computeClampedCardPosition, getLocationRegionById } = await import('../data/locationRegions');
  const pos = computeClampedCardPosition({
    anchorX: 500,
    anchorY: 220,
    containerWidth: 740,
    containerHeight: 470,
    cardWidth: 272,
    cardHeight: 332,
  });
  assert.ok(pos.left >= 12 && pos.left + 272 <= 728, 'Floating landmark card must clamp horizontally inside map');
  assert.ok(pos.top >= 56 && pos.top + 332 <= 434, 'Floating landmark card must stay clear of top controls and bottom attribution');
  assert.ok(
    getLocationRegionById('yogyakarta').landmark.history.id.includes('3 Oktober 1889'),
    'Tugu Yogyakarta history must preserve exact verified Indonesian text'
  );
  assert.ok(
    getLocationRegionById('cilacap').landmark.history.id.includes('31 Desember 2025'),
    'Titik Nol Cilacap history must preserve exact verified Indonesian text'
  );

  const crt = await import('../components/ui/phosphor-crt-404');
  const [cols, rows] = crt.gridSize(1440, 900);
  assert.ok(cols >= 200 && rows === 150, 'Desktop CRT grid should widen cleanly at 150 rows');
  const ramp = crt.toneRamp('#ff5c3d');
  assert.equal(ramp.tones.length, 5);
  assert.equal(crt.osdLabel(4), 'CH 04');
  assert.equal(crt.normalizeText('sinyal hilang!', 24), 'SINYAL HILANG!');

  const crtSource = await fs.readFile(path.resolve(process.cwd(), 'src/components/ui/phosphor-crt-404.tsx'), 'utf8');
  assert.ok(!/HEART|CLEF|drawPalm|drawClouds|GEAR_LG|drawTower|drawTurbine/.test(crtSource), 'CRT screen must keep minimal clean artwork without cluttered sprites');
  assert.ok(crtSource.includes('drawHorizon'), 'CRT screen must render clean minimal horizon');
  assert.ok(crtSource.includes('#3b82f6'), 'CRT screen default phosphor must be blue');

  const boundarySource = await fs.readFile(path.resolve(process.cwd(), 'src/components/SignalLostBoundary.tsx'), 'utf8');
  assert.ok(boundarySource.includes('code="ERROR"'), 'SignalLostBoundary must spell out ERROR completely');

  const appSource = await fs.readFile(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
  assert.ok(appSource.includes('SignalLostErrorBoundary'), 'App must wrap root in SignalLostErrorBoundary');
  assert.ok(appSource.includes('isNotFoundRoute'), 'App must render CRT 404 on unknown routes');
  assert.ok(appSource.includes("addEventListener('offline'"), 'App must show CRT Signal Lost screen when browser goes offline');
});
