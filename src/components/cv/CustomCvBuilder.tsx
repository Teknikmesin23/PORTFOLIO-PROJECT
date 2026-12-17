import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Download,
  Eye,
  EyeOff,
  FilePenLine,
  Globe,
  Languages,
  Layers,
  LayoutGrid,
  Palette,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UserRound,
} from 'lucide-react';
import CustomCvSheet from '@/src/components/cv/CustomCvSheet';
import CvPhotoCropModal from '@/src/components/cv/CvPhotoCropModal';
import CvSectionEditorList from '@/src/components/cv/CvSectionEditorList';
import { usePreferences } from '@/src/context/PreferencesContext';
import {
  ACCENT_SWATCHES,
  CV_STUDIO_CATEGORIES,
  CV_STUDIO_CATEGORY_META,
  CV_STUDIO_TEMPLATE_IDS,
  getStudioTemplatePreset,
  getTemplatesByCategory,
  type CvFontScale,
  type CvMarginPreset,
  type CvSpacingScale,
  type CvStudioCategoryId,
  type CvStudioTemplatePreset,
  type StudioTemplateId,
} from '@/src/data/cvStudioTemplates';
import {
  CV_CONTENT_LANGUAGES,
  buildCustomCvDocument,
  clearCustomCvDraftFromStorage,
  createEmptyCustomCvDraft,
  createStarterSections,
  getEditableContentForLanguage,
  loadCustomCvDraftFromStorage,
  saveCustomCvDraftToStorage,
  switchStudioTemplate,
  updateEditableIdentityFieldInDraft,
  updateEditableSectionInDraft,
  type CustomCvDraft,
  type CvContentLanguage,
} from '@/src/data/customCv';
import { CUSTOM_CV_TRANSLATIONS } from '@/src/data/customCvTranslations';
import { downloadCustomCvPdf } from '@/src/utils/customCvPdf';
import {
  createManualLanguageVersion,
  translateCvContent,
  type TranslationAttemptResult,
} from '@/src/utils/cvTranslation';
import type { SupportedLanguage } from '@/src/utils/portfolio';

type BuilderStep = 1 | 2 | 3;
type ToolDockTab = 'all' | 'identity' | 'sections' | 'style' | 'photo' | 'translation';
type TemplateCategoryFilter = 'all' | CvStudioCategoryId;

const STUDIO_DOCK_LABELS: Record<
  SupportedLanguage,
  {
    allTools: string;
    dockIdentity: string;
    dockSections: string;
    dockStyle: string;
    dockPhoto: string;
    dockTranslation: string;
    allTemplates: string;
    templatesCountSuffix: string;
    sectionsCountSuffix: string;
    workspaceLabel: string;
  }
> = {
  en: {
    allTools: 'All Tools',
    dockIdentity: 'Identity',
    dockSections: 'CV Sections',
    dockStyle: 'Style & Layout',
    dockPhoto: 'Profile Photo',
    dockTranslation: 'Languages',
    allTemplates: 'All Templates',
    templatesCountSuffix: 'templates',
    sectionsCountSuffix: 'active sections',
    workspaceLabel: 'Studio Workspace',
  },
  id: {
    allTools: 'Semua Alat',
    dockIdentity: 'Identitas',
    dockSections: 'Bagian CV',
    dockStyle: 'Tampilan',
    dockPhoto: 'Foto Profil',
    dockTranslation: 'Bahasa CV',
    allTemplates: 'Semua Template',
    templatesCountSuffix: 'template',
    sectionsCountSuffix: 'bagian aktif',
    workspaceLabel: 'Ruang Kerja Studio',
  },
  'zh-CN': {
    allTools: '全部工具',
    dockIdentity: '基本信息',
    dockSections: '简历模块',
    dockStyle: '版式样式',
    dockPhoto: '个人照片',
    dockTranslation: '多语言',
    allTemplates: '全部模板',
    templatesCountSuffix: '款模板',
    sectionsCountSuffix: '个已启用模块',
    workspaceLabel: '工作台',
  },
  ja: {
    allTools: 'すべて表示',
    dockIdentity: '基本情報',
    dockSections: 'セクション',
    dockStyle: 'デザイン設定',
    dockPhoto: '証明写真',
    dockTranslation: '言語と翻訳',
    allTemplates: '全テンプレート',
    templatesCountSuffix: '種類',
    sectionsCountSuffix: '有効セクション',
    workspaceLabel: 'スタジオ',
  },
  ko: {
    allTools: '전체 도구',
    dockIdentity: '기본 정보',
    dockSections: '항목 구성',
    dockStyle: '디자인 설정',
    dockPhoto: '프로필 사진',
    dockTranslation: '언어 설정',
    allTemplates: '전체 템플릿',
    templatesCountSuffix: '개 템플릿',
    sectionsCountSuffix: '개 활성 섹션',
    workspaceLabel: '스튜디오',
  },
  ru: {
    allTools: 'Все инструменты',
    dockIdentity: 'Профиль',
    dockSections: 'Разделы',
    dockStyle: 'Оформление',
    dockPhoto: 'Фото',
    dockTranslation: 'Языки',
    allTemplates: 'Все шаблоны',
    templatesCountSuffix: 'шабл.',
    sectionsCountSuffix: 'активных разделов',
    workspaceLabel: 'Инструменты',
  },
};

function TemplateMiniPreview({ preset }: { preset: CvStudioTemplatePreset }) {
  const isCentered = preset.headerStyle === 'centered';
  const isSidebar = preset.columns === 2 && preset.twoColumnStyle === 'tinted-sidebar';
  const isSplitCols = preset.columns === 2 && preset.twoColumnStyle !== 'tinted-sidebar';
  const isDarkBanner = preset.id === 'visual-portfolio';
  const isProfileBand = preset.id === 'ats-photo-profile';
  const isSerif = preset.fontFamily === 'serif';
  const isEditorial = preset.id === 'editorial' || preset.id === 'visual-editorial';
  const accent = preset.supportsAccent ? preset.defaultAccent : '#141414';

  if (isSidebar) {
    return (
      <div
        aria-hidden="true"
        className="mb-3 grid h-[126px] grid-cols-12 overflow-hidden rounded-lg border border-black/12 bg-white shadow-[0_6px_16px_-10px_rgba(15,23,42,0.22)]"
      >
        <div
          style={{ backgroundColor: `${accent}16`, borderColor: `${accent}35` }}
          className="col-span-4 border-r p-2"
        >
          <div
            style={{ borderColor: accent }}
            className="mx-auto mb-1.5 h-5 w-5 rounded-full border bg-black/15"
          />
          <div className="h-1.5 w-full rounded-[1px] bg-[#141414]/80" />
          <div style={{ backgroundColor: accent }} className="mt-1 h-1 w-2/3 rounded-[1px]" />
          <div className="mt-2.5 space-y-1">
            <div className="h-1 w-4/5 rounded-[1px] bg-black/25" />
            <div className="h-1 w-3/5 rounded-[1px] bg-black/15" />
            <div className="h-1 w-4/5 rounded-[1px] bg-black/15" />
          </div>
        </div>
        <div className="col-span-8 space-y-2 p-2.5">
          <div>
            <div
              style={{ backgroundColor: accent }}
              className="h-1.5 w-16 rounded-[1px]"
            />
            <div className="mt-1 h-1.5 w-full rounded-[1px] bg-black/15" />
            <div className="mt-1 h-1.5 w-5/6 rounded-[1px] bg-black/10" />
          </div>
          <div>
            <div
              style={{ backgroundColor: accent }}
              className="h-1.5 w-14 rounded-[1px]"
            />
            <div className="mt-1 h-1.5 w-full rounded-[1px] bg-black/15" />
            <div className="mt-1 h-1.5 w-2/3 rounded-[1px] bg-black/10" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      style={isEditorial ? { borderTopWidth: 3, borderTopColor: accent } : undefined}
      className={`mb-3 h-[126px] overflow-hidden rounded-lg border border-black/12 bg-white p-2.5 text-[#141414] shadow-[0_6px_16px_-10px_rgba(15,23,42,0.22)] ${
        isSerif ? 'font-cv-serif' : 'font-cv-sans'
      }`}
    >
      <div
        style={{
          backgroundColor: isDarkBanner
            ? accent
            : isProfileBand
              ? `${accent}10`
              : undefined,
          borderColor: isDarkBanner ? accent : preset.supportsAccent ? accent : '#141414',
        }}
        className={`flex items-center gap-2 pb-1.5 ${
          isDarkBanner
            ? '-mx-2.5 -mt-2.5 mb-2 px-2.5 py-2 text-white'
            : isProfileBand
              ? 'mb-1.5 rounded-[4px] border border-black/10 px-2 py-1.5'
              : 'border-b'
        } ${isCentered ? 'justify-center text-center' : 'justify-between text-left'}`}
      >
        {preset.supportsPhoto && preset.photoPosition === 'top-left' && (
          <div className="h-4.5 w-4.5 shrink-0 rounded-full border border-black/25 bg-black/12" />
        )}
        <div className="min-w-0 flex-1">
          <div
            className={`truncate text-[10.5px] leading-none font-bold ${
              preset.headerStyle === 'uppercase' ? 'uppercase tracking-tight' : ''
            }`}
          >
            Alex Rivera
          </div>
          <div
            style={{ color: isDarkBanner ? '#ffffffcc' : preset.supportsAccent ? accent : '#555555' }}
            className={`mt-1 truncate text-[7.5px] ${isSerif ? 'italic' : 'font-semibold'}`}
          >
            Mechanical Engineer · Jakarta
          </div>
        </div>
        {preset.supportsPhoto &&
          (preset.photoPosition === 'top-right' || preset.photoPosition === 'banner-right') && (
            <div
              className={`h-5 w-5 shrink-0 rounded-[3px] border ${
                isDarkBanner ? 'border-white/60 bg-white/25' : 'border-black/25 bg-black/12'
              }`}
            />
          )}
      </div>

      {isSplitCols ? (
        <div className="mt-2 grid grid-cols-12 gap-2">
          <div className="col-span-4 space-y-1 border-r border-black/10 pr-1.5">
            <div style={{ color: accent }} className="text-[7px] font-bold uppercase">
              Skills
            </div>
            <div className="h-1.5 w-full rounded-[1px] bg-black/15" />
            <div className="h-1.5 w-4/5 rounded-[1px] bg-black/10" />
            <div style={{ color: accent }} className="pt-1 text-[7px] font-bold uppercase">
              Langs
            </div>
            <div className="h-1.5 w-3/4 rounded-[1px] bg-black/12" />
          </div>
          <div className="col-span-8 space-y-1.5">
            <div>
              <div style={{ color: accent }} className="text-[7px] font-bold uppercase">
                Experience
              </div>
              <div className="mt-1 h-1.5 w-full rounded-[1px] bg-black/15" />
              <div className="mt-0.5 h-1.5 w-4/5 rounded-[1px] bg-black/10" />
            </div>
            <div>
              <div style={{ color: accent }} className="text-[7px] font-bold uppercase">
                Projects
              </div>
              <div className="mt-1 h-1.5 w-5/6 rounded-[1px] bg-black/15" />
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-2 space-y-1.5 text-[7px]">
          <div>
            <div
              style={{ color: preset.supportsAccent ? accent : '#141414' }}
              className="border-b border-black/15 pb-0.5 font-bold uppercase"
            >
              {preset.id === 'columbia' ? 'Experience' : 'Education'}
            </div>
            <div className="mt-1 h-1.5 w-4/5 rounded-[1px] bg-black/15" />
            <div className="mt-0.5 h-1.5 w-3/5 rounded-[1px] bg-black/10" />
          </div>
          <div>
            <div
              style={{ color: preset.supportsAccent ? accent : '#141414' }}
              className="border-b border-black/15 pb-0.5 font-bold uppercase"
            >
              {preset.id === 'columbia' ? 'Education' : preset.id === 'calpoly' ? 'Skills' : 'Experience'}
            </div>
            <div className="mt-1 h-1.5 w-5/6 rounded-[1px] bg-black/15" />
          </div>
        </div>
      )}
    </div>
  );
}

function PanelCard({
  children,
  testId,
}: {
  children: ReactNode;
  testId?: string;
}) {
  return (
    <section
      data-testid={testId}
      className="cv-liquid-card space-y-4 rounded-2xl p-4 sm:p-5"
    >
      {children}
    </section>
  );
}

export default function CustomCvBuilder() {
  const { language } = usePreferences();
  const copy = CUSTOM_CV_TRANSLATIONS[language];
  const dockCopy = STUDIO_DOCK_LABELS[language];

  const [step, setStep] = useState<BuilderStep>(1);
  const [categoryFilter, setCategoryFilter] = useState<TemplateCategoryFilter>('all');
  const [toolFilter, setToolFilter] = useState<ToolDockTab>('all');
  const [mobilePane, setMobilePane] = useState<'form' | 'preview'>('form');
  const [draft, setDraft] = useState<CustomCvDraft>(() => {
    const loaded = loadCustomCvDraftFromStorage();
    return loaded ? loaded.draft : createEmptyCustomCvDraft('editorial', 'starter', 'en');
  });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  // Photo crop modal state
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [cropSourceImage, setCropSourceImage] = useState<string | null>(null);

  // Translation state
  const [translateTargetLang, setTranslateTargetLang] = useState<CvContentLanguage>(() =>
    draft.sourceLanguage === 'en' ? 'id' : 'en'
  );
  const [translateScope, setTranslateScope] = useState<'all' | 'single'>('all');
  const [translateSectionId, setTranslateSectionId] = useState<string>(
    () => draft.sections[0]?.id ?? ''
  );
  const [translating, setTranslating] = useState(false);
  const [consentInfo, setConsentInfo] = useState<{
    onDeviceReason: 'unsupported' | 'pair-unavailable';
    segmentsCount: number;
    previewItems: string[];
    externalConfigured: boolean;
  } | null>(null);
  const [unconnectedAlert, setUnconnectedAlert] = useState(false);
  const [translationFeedback, setTranslationFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  useEffect(() => {
    if (draft.sections.length > 0 && !draft.sections.some((s) => s.id === translateSectionId)) {
      setTranslateSectionId(draft.sections[0].id);
    }
  }, [draft.sections, translateSectionId]);

  const activePreset = getStudioTemplatePreset(draft.template);
  const editableContent = useMemo(
    () => getEditableContentForLanguage(draft, draft.cvLanguage),
    [draft]
  );
  const cvDoc = useMemo(
    () => buildCustomCvDocument(draft, language),
    [draft, language]
  );

  const visibleSectionsCount = useMemo(
    () => draft.sections.filter((s) => s.visible).length,
    [draft.sections]
  );

  const visibleCategories = useMemo(
    () =>
      categoryFilter === 'all'
        ? CV_STUDIO_CATEGORIES
        : CV_STUDIO_CATEGORIES.filter((cat) => cat === categoryFilter),
    [categoryFilter]
  );

  const handleSaveDraft = () => {
    saveCustomCvDraftToStorage(draft);
    setConfirmDeleteOpen(false);
    setStatusMessage(copy.draftSavedLabel);
  };

  const handleRestoreDraft = () => {
    const loaded = loadCustomCvDraftFromStorage();
    setConfirmDeleteOpen(false);
    if (loaded) {
      setDraft(loaded.draft);
      setStatusMessage(copy.draftRestoredLabel);
    } else {
      setStatusMessage(copy.noDraftToRestore);
    }
  };

  const handleConfirmDeleteDraft = () => {
    clearCustomCvDraftFromStorage();
    setDraft((prev) => createEmptyCustomCvDraft(prev.template, 'starter', prev.sourceLanguage));
    setConfirmDeleteOpen(false);
    setConsentInfo(null);
    setUnconnectedAlert(false);
    setTranslationFeedback(null);
    setStatusMessage(copy.draftDeletedLabel);
  };

  const handleDownloadPdf = async () => {
    if (downloading) return;
    setDownloading(true);
    setDownloadError(null);
    try {
      await downloadCustomCvPdf(cvDoc);
    } catch (err) {
      setDownloadError(
        err instanceof Error ? err.message : 'Could not generate PDF. Please try again.'
      );
    } finally {
      setDownloading(false);
    }
  };

  const handlePhotoFileSelected = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCropSourceImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRunTranslation = async (consentExternal = false) => {
    if (translating) return;
    setTranslating(true);
    setTranslationFeedback(null);
    setUnconnectedAlert(false);

    const scopeArg =
      translateScope === 'single' && translateSectionId ? translateSectionId : 'all';

    const res: TranslationAttemptResult = await translateCvContent(draft, {
      targetLanguage: translateTargetLang,
      scopeSectionId: scopeArg,
      consentExternal,
    });

    setTranslating(false);

    if (res.status === 'same-language') {
      return;
    }
    if (res.status === 'needs-external-consent') {
      setConsentInfo({
        onDeviceReason: res.onDeviceReason,
        segmentsCount: res.segmentsCount,
        previewItems: res.previewItems,
        externalConfigured: res.externalConfigured,
      });
      return;
    }
    if (res.status === 'external-unconnected') {
      setConsentInfo(null);
      setUnconnectedAlert(true);
      return;
    }
    if (res.status === 'error') {
      setConsentInfo(null);
      setTranslationFeedback(res.message);
      return;
    }

    if (res.status === 'success') {
      setConsentInfo(null);
      setUnconnectedAlert(false);
      setDraft(res.nextDraft);
      setTranslationFeedback(
        res.method === 'on-device'
          ? copy.translationPanel.statusOnDeviceSuccess
          : copy.translationPanel.statusExternalSuccess
      );
    }
  };

  const handleOpenManualLanguageCopy = (lang: CvContentLanguage) => {
    setDraft((prev) => createManualLanguageVersion(prev, lang));
    setConsentInfo(null);
    setUnconnectedAlert(false);
    setTranslationFeedback(copy.translationPanel.statusManualCreated);
  };

  const handleSwitchContentLanguage = (nextLang: CvContentLanguage) => {
    setConsentInfo(null);
    setUnconnectedAlert(false);
    setTranslationFeedback(null);
    if (nextLang !== draft.sourceLanguage) {
      setTranslateTargetLang(nextLang);
    }
    setDraft((prev) => {
      if (nextLang === prev.sourceLanguage || prev.translations[nextLang]) {
        return { ...prev, cvLanguage: nextLang };
      }
      return createManualLanguageVersion(prev, nextLang);
    });
  };

  const inputClass =
    'w-full rounded-xl border border-black/10 bg-white/80 px-3.5 py-2 text-[13.5px] text-[var(--text-ink)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] placeholder:text-[var(--text-muted)]/60 transition-colors focus:border-[var(--accent)] focus:bg-white focus:outline-none dark:border-white/12 dark:bg-black/30 dark:focus:bg-black/45';
  const labelClass = 'mb-1.5 block text-[11.5px] font-semibold text-[var(--text-muted)]';

  const glassButtonClass =
    'inline-flex h-9 items-center gap-1.5 rounded-full border border-black/10 bg-white/75 px-3.5 text-[11.5px] font-semibold text-[var(--text-ink)] whitespace-nowrap shrink-0 transition-all hover:border-[var(--accent)]/60 hover:bg-white dark:border-white/14 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] sm:text-[12px]';

  const renderDraftActionBar = (includeDownload = false) => (
    <div className="cv-liquid-card flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 sm:px-4.5 sm:py-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-testid="custom-cv-save-draft"
          onClick={handleSaveDraft}
          className={glassButtonClass}
        >
          <Save className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>{copy.saveDraft}</span>
        </button>

        <button
          type="button"
          data-testid="custom-cv-restore-draft"
          onClick={handleRestoreDraft}
          className={glassButtonClass}
        >
          <RotateCcw className="h-3.5 w-3.5 opacity-80" />
          <span>{copy.restoreDraft}</span>
        </button>

        {!confirmDeleteOpen ? (
          <button
            type="button"
            data-testid="custom-cv-delete-draft"
            onClick={() => setConfirmDeleteOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/10 bg-white/60 px-3.5 text-[11.5px] font-semibold text-[var(--text-muted)] whitespace-nowrap shrink-0 transition-all hover:border-red-500/50 hover:text-red-500 dark:border-white/12 dark:bg-white/[0.05] sm:text-[12px]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{copy.deleteDraft}</span>
          </button>
        ) : (
          <div
            data-testid="custom-cv-delete-confirm"
            className="flex flex-wrap items-center gap-2 rounded-full border border-red-500/35 bg-red-500/10 px-3.5 py-1.5 backdrop-blur-sm"
          >
            <span className="text-[11.5px] font-medium text-[var(--text-ink)]">
              {copy.deleteConfirmTitle}
            </span>
            <button
              type="button"
              data-testid="custom-cv-delete-confirm-yes"
              onClick={handleConfirmDeleteDraft}
              className="rounded-full bg-red-600 px-3 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-red-700"
            >
              {copy.deleteConfirmYes}
            </button>
            <button
              type="button"
              data-testid="custom-cv-delete-confirm-cancel"
              onClick={() => setConfirmDeleteOpen(false)}
              className="rounded-full border border-black/10 bg-white/80 px-3 py-1 text-[11px] font-semibold text-[var(--text-ink)] dark:border-white/15 dark:bg-white/10"
            >
              {copy.deleteConfirmCancel}
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {statusMessage && (
          <span
            role="status"
            data-testid="custom-cv-status"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--accent)]"
          >
            <Check className="h-3.5 w-3.5" />
            <span>{statusMessage}</span>
          </span>
        )}
        {includeDownload && (
          <button
            type="button"
            data-testid="custom-cv-download-pdf"
            disabled={downloading}
            onClick={handleDownloadPdf}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--accent)] px-4.5 text-[12px] font-bold tracking-[0.04em] text-white whitespace-nowrap shrink-0 shadow-[0_8px_20px_-6px_rgba(255,72,41,0.55)] transition-all hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{downloading ? copy.generatingPdf : copy.downloadPdf}</span>
          </button>
        )}
      </div>
    </div>
  );

  const renderIdentityPanel = () => (
    <PanelCard testId="cv-studio-identity-panel">
      <div className="flex items-center justify-between gap-2 border-b border-black/8 pb-3 dark:border-white/10">
        <h3 className="flex items-center gap-2 text-[14.5px] font-bold text-[var(--text-ink)]">
          <UserRound className="h-4 w-4 text-[var(--accent)]" />
          <span>{copy.identity.title}</span>
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="custom-cv-fullName" className={labelClass}>
            {copy.identity.fullName}
          </label>
          <input
            id="custom-cv-fullName"
            data-testid="custom-cv-input-fullName"
            type="text"
            value={draft.identity.fullName}
            onChange={(e) =>
              setDraft((p) => ({
                ...p,
                identity: { ...p.identity, fullName: e.target.value },
              }))
            }
            placeholder={copy.identity.fullNamePh}
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="custom-cv-targetRole" className={labelClass}>
            {copy.identity.targetRole}
          </label>
          <input
            id="custom-cv-targetRole"
            data-testid="custom-cv-input-targetRole"
            type="text"
            value={editableContent.targetRole}
            onChange={(e) =>
              setDraft((p) =>
                updateEditableIdentityFieldInDraft(p, 'targetRole', e.target.value)
              )
            }
            placeholder={copy.identity.targetRolePh}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="custom-cv-email" className={labelClass}>
            {copy.identity.email}
          </label>
          <input
            id="custom-cv-email"
            data-testid="custom-cv-input-email"
            type="email"
            value={draft.identity.email}
            onChange={(e) =>
              setDraft((p) => ({
                ...p,
                identity: { ...p.identity, email: e.target.value },
              }))
            }
            placeholder={copy.identity.emailPh}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="custom-cv-phone" className={labelClass}>
            {copy.identity.phone}
          </label>
          <input
            id="custom-cv-phone"
            data-testid="custom-cv-input-phone"
            type="text"
            value={draft.identity.phone}
            onChange={(e) =>
              setDraft((p) => ({
                ...p,
                identity: { ...p.identity, phone: e.target.value },
              }))
            }
            placeholder={copy.identity.phonePh}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="custom-cv-location" className={labelClass}>
            {copy.identity.location}
          </label>
          <input
            id="custom-cv-location"
            data-testid="custom-cv-input-location"
            type="text"
            value={editableContent.location}
            onChange={(e) =>
              setDraft((p) =>
                updateEditableIdentityFieldInDraft(p, 'location', e.target.value)
              )
            }
            placeholder={copy.identity.locationPh}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="custom-cv-linkedin" className={labelClass}>
            {copy.identity.linkedin}
          </label>
          <input
            id="custom-cv-linkedin"
            data-testid="custom-cv-input-linkedin"
            type="text"
            value={draft.identity.linkedin}
            onChange={(e) =>
              setDraft((p) => ({
                ...p,
                identity: { ...p.identity, linkedin: e.target.value },
              }))
            }
            placeholder={copy.identity.linkedinPh}
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="custom-cv-portfolio" className={labelClass}>
            {copy.identity.portfolio}
          </label>
          <input
            id="custom-cv-portfolio"
            data-testid="custom-cv-input-portfolio"
            type="text"
            value={draft.identity.portfolio}
            onChange={(e) =>
              setDraft((p) => ({
                ...p,
                identity: { ...p.identity, portfolio: e.target.value },
              }))
            }
            placeholder={copy.identity.portfolioPh}
            className={inputClass}
          />
        </div>
      </div>
    </PanelCard>
  );

  const renderSectionsPanel = () => (
    <PanelCard testId="cv-studio-sections-panel">
      <CvSectionEditorList
        sections={editableContent.sections}
        allSourceSections={draft.sections}
        isTranslatedView={editableContent.isTranslatedView}
        manuallyEditedSectionIds={
          editableContent.translationMeta?.manuallyEditedSectionIds ?? []
        }
        labels={copy.sectionEditor}
        commonLabels={{
          moveUp: copy.moveUp,
          moveDown: copy.moveDown,
          removeItem: copy.removeItem,
          manualEditedBadge: copy.translationPanel.manualEditedBadge,
        }}
        onUpdateSourceSections={(nextSections) =>
          setDraft((p) => ({ ...p, sections: nextSections }))
        }
        onUpdateSectionContent={(sectionId, updater) =>
          setDraft((p) => updateEditableSectionInDraft(p, sectionId, updater))
        }
      />
    </PanelCard>
  );

  const renderStylePanel = () => (
    <PanelCard testId="cv-studio-style-panel">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/8 pb-3 dark:border-white/10">
        <h3 className="flex items-center gap-2 text-[14.5px] font-bold text-[var(--text-ink)]">
          <Palette className="h-4 w-4 text-[var(--accent)]" />
          <span>{copy.stylePanel.title}</span>
        </h3>
        <span className="font-ea-mono text-[11px] font-medium text-[var(--text-muted)]">
          {cvDoc.categoryBadge}
        </span>
      </div>

      {/* Quick Template Switcher */}
      <div>
        <label htmlFor="quick-template-select" className={labelClass}>
          {copy.steps.template}
        </label>
        <select
          id="quick-template-select"
          data-testid="custom-cv-quick-template-select"
          value={draft.template}
          onChange={(e) =>
            setDraft((p) => switchStudioTemplate(p, e.target.value as StudioTemplateId))
          }
          className={inputClass}
        >
          {CV_STUDIO_CATEGORIES.map((catId) => (
            <optgroup
              key={catId}
              label={CV_STUDIO_CATEGORY_META[catId].title[language]}
            >
              {getTemplatesByCategory(catId).map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.name[language]} — {tpl.styleTag[language]}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {/* 3 Frosted Segmented Controls: Font Size, Spacing, Margin */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <p className={labelClass}>{copy.stylePanel.fontSize}</p>
          <div className="cv-liquid-subtle grid grid-cols-3 gap-1 rounded-xl p-1">
            {(['compact', 'normal', 'large'] as CvFontScale[]).map((fs) => (
              <button
                key={fs}
                type="button"
                data-testid={`custom-cv-font-${fs}`}
                onClick={() =>
                  setDraft((p) => ({ ...p, style: { ...p.style, fontScale: fs } }))
                }
                className={`h-7.5 rounded-lg text-[11px] font-semibold transition-all ${
                  draft.style.fontScale === fs
                    ? 'bg-white text-[var(--text-ink)] shadow-sm dark:bg-white/18 dark:text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                }`}
              >
                {copy.stylePanel.fontOptions[fs]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className={labelClass}>{copy.stylePanel.spacing}</p>
          <div className="cv-liquid-subtle grid grid-cols-3 gap-1 rounded-xl p-1">
            {(['tight', 'normal', 'relaxed'] as CvSpacingScale[]).map((sp) => (
              <button
                key={sp}
                type="button"
                data-testid={`custom-cv-spacing-${sp}`}
                onClick={() =>
                  setDraft((p) => ({ ...p, style: { ...p.style, spacingScale: sp } }))
                }
                className={`h-7.5 rounded-lg text-[11px] font-semibold transition-all ${
                  draft.style.spacingScale === sp
                    ? 'bg-white text-[var(--text-ink)] shadow-sm dark:bg-white/18 dark:text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                }`}
              >
                {copy.stylePanel.spacingOptions[sp]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className={labelClass}>{copy.stylePanel.margin}</p>
          <div className="cv-liquid-subtle grid grid-cols-3 gap-1 rounded-xl p-1">
            {(['narrow', 'normal', 'wide'] as CvMarginPreset[]).map((mg) => (
              <button
                key={mg}
                type="button"
                data-testid={`custom-cv-margin-${mg}`}
                onClick={() =>
                  setDraft((p) => ({ ...p, style: { ...p.style, marginPreset: mg } }))
                }
                className={`h-7.5 rounded-lg text-[11px] font-semibold transition-all ${
                  draft.style.marginPreset === mg
                    ? 'bg-white text-[var(--text-ink)] shadow-sm dark:bg-white/18 dark:text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                }`}
              >
                {copy.stylePanel.marginOptions[mg]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Accent Swatches */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11.5px] font-semibold text-[var(--text-muted)]">
            {copy.stylePanel.accent}
          </span>
          {!activePreset.supportsAccent && (
            <span className="text-[11px] text-[var(--text-muted)]">Monochrome ATS</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!activePreset.supportsAccent}
            onClick={() =>
              setDraft((p) => ({ ...p, style: { ...p.style, accentColor: null } }))
            }
            className={`h-8 rounded-full border px-3 text-[11px] font-semibold transition-all disabled:opacity-45 ${
              draft.style.accentColor === null
                ? 'border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]'
                : 'border-black/10 bg-white/70 text-[var(--text-muted)] dark:border-white/12 dark:bg-white/[0.06]'
            }`}
          >
            {copy.stylePanel.accentAuto}
          </button>
          {ACCENT_SWATCHES.map((sw) => {
            const selected = draft.style.accentColor === sw.hex;
            return (
              <button
                key={sw.id}
                type="button"
                disabled={!activePreset.supportsAccent}
                aria-label={sw.label}
                title={sw.label}
                data-testid={`custom-cv-accent-${sw.id}`}
                onClick={() =>
                  setDraft((p) => ({ ...p, style: { ...p.style, accentColor: sw.hex } }))
                }
                style={{ backgroundColor: sw.hex }}
                className={`grid h-7.5 w-7.5 place-items-center rounded-full border-2 transition-transform disabled:opacity-35 ${
                  selected
                    ? 'scale-110 border-[var(--text-ink)] ring-2 ring-[var(--accent)]/35'
                    : 'border-white/80 dark:border-white/40'
                }`}
              >
                {selected && <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />}
              </button>
            );
          })}
        </div>
      </div>
    </PanelCard>
  );

  const renderPhotoPanel = () => (
    <PanelCard testId="cv-studio-photo-panel">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/8 pb-3 dark:border-white/10">
        <h3 className="flex items-center gap-2 text-[14.5px] font-bold text-[var(--text-ink)]">
          <Camera className="h-4 w-4 text-[var(--accent)]" />
          <span>{copy.photoPanel.title}</span>
        </h3>
        {!activePreset.supportsPhoto && (
          <span className="font-ea-mono text-[11px] font-semibold text-amber-600 dark:text-amber-400">
            {activePreset.badgeText[language]}
          </span>
        )}
      </div>

      <input
        ref={photoInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        data-testid="custom-cv-photo-input"
        onChange={handlePhotoFileSelected}
        className="hidden"
      />

      {!draft.photo ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            data-testid="custom-cv-photo-upload-btn"
            onClick={() => photoInputRef.current?.click()}
            className={glassButtonClass}
          >
            <Camera className="h-4 w-4 text-[var(--accent)]" />
            <span>{copy.photoPanel.uploadBtn}</span>
          </button>
          {!activePreset.supportsPhoto && (
            <p className="text-[11.5px] text-[var(--text-muted)]">
              {copy.photoPanel.unsupportedHint}
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3.5">
          <img
            src={draft.photo.dataUrl}
            alt="Uploaded profile preview"
            data-testid="custom-cv-editor-photo-thumb"
            className={`h-14 w-14 border border-black/15 object-cover shadow-sm dark:border-white/20 ${
              draft.photo.shape === 'circle'
                ? 'rounded-full'
                : draft.photo.shape === 'rounded'
                  ? 'rounded-xl'
                  : 'rounded-[4px]'
            } ${!draft.photo.showPhoto || !activePreset.supportsPhoto ? 'opacity-45 grayscale' : ''}`}
          />
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="custom-cv-photo-replace-btn"
              onClick={() => photoInputRef.current?.click()}
              className={glassButtonClass}
            >
              <Camera className="h-3.5 w-3.5" />
              <span>{copy.photoPanel.replaceBtn}</span>
            </button>

            <button
              type="button"
              data-testid="custom-cv-photo-toggle-btn"
              onClick={() =>
                setDraft((p) =>
                  p.photo
                    ? { ...p, photo: { ...p.photo, showPhoto: !p.photo.showPhoto } }
                    : p
                )
              }
              className={glassButtonClass}
            >
              {draft.photo.showPhoto ? (
                <>
                  <EyeOff className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  <span>{copy.photoPanel.hideBtn}</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>{copy.photoPanel.showBtn}</span>
                </>
              )}
            </button>

            <button
              type="button"
              data-testid="custom-cv-photo-delete-btn"
              onClick={() => setDraft((p) => ({ ...p, photo: null }))}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/10 bg-white/60 px-3.5 text-[11.5px] font-semibold text-[var(--text-muted)] transition-colors hover:border-red-500/60 hover:text-red-500 dark:border-white/12 dark:bg-white/[0.05]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{copy.photoPanel.deleteBtn}</span>
            </button>
          </div>
        </div>
      )}

      {draft.photo && !activePreset.supportsPhoto && (
        <p className="text-[11.5px] text-[var(--text-muted)]">
          {copy.photoPanel.unsupportedHint}
        </p>
      )}
      {draft.photo && activePreset.supportsPhoto && !draft.photo.showPhoto && (
        <p className="text-[11.5px] font-medium text-amber-600 dark:text-amber-400">
          {copy.photoPanel.hiddenNotice}
        </p>
      )}
    </PanelCard>
  );

  const renderTranslationPanel = () => (
    <PanelCard testId="cv-studio-translation-panel">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/8 pb-3 dark:border-white/10">
        <div>
          <h3 className="flex items-center gap-2 text-[14.5px] font-bold text-[var(--text-ink)]">
            <Languages className="h-4 w-4 text-[var(--accent)]" />
            <span>{copy.translationPanel.title}</span>
          </h3>
          <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">
            {copy.translationPanel.uiLanguageNote}
          </p>
        </div>

        <span
          data-testid="custom-cv-manuscript-badge"
          className={`font-ea-mono text-[11px] font-semibold ${
            editableContent.isTranslatedView
              ? 'text-[var(--accent)]'
              : 'text-[var(--text-muted)]'
          }`}
        >
          {editableContent.isTranslatedView
            ? copy.translationPanel.translatedVersionTag
            : copy.translationPanel.sourceManuscriptTag}
        </span>
      </div>

      {/* Active Content Language Switcher */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="cv-content-language" className={labelClass}>
            {copy.translationPanel.contentLanguageLabel}
          </label>
          <select
            id="cv-content-language"
            data-testid="custom-cv-content-language"
            value={draft.cvLanguage}
            onChange={(e) => handleSwitchContentLanguage(e.target.value as CvContentLanguage)}
            className={inputClass}
          >
            {CV_CONTENT_LANGUAGES.map((langCode) => {
              const hasVersion =
                langCode === draft.sourceLanguage || Boolean(draft.translations[langCode]);
              return (
                <option key={langCode} value={langCode}>
                  {copy.translationPanel.languageNames[langCode]}
                  {langCode === draft.sourceLanguage
                    ? ` (${copy.translationPanel.sourceManuscriptTag})`
                    : hasVersion
                      ? ' ✓'
                      : ''}
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <label htmlFor="cv-translate-target" className={labelClass}>
            {copy.translationPanel.translateActionBtn} →
          </label>
          <select
            id="cv-translate-target"
            data-testid="custom-cv-translate-target"
            value={translateTargetLang}
            onChange={(e) => setTranslateTargetLang(e.target.value as CvContentLanguage)}
            className={inputClass}
          >
            {CV_CONTENT_LANGUAGES.filter((l) => l !== draft.sourceLanguage).map((l) => (
              <option key={l} value={l}>
                {copy.translationPanel.languageNames[l]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Scope Selection + Action Button */}
      <div className="flex flex-wrap items-end gap-2.5">
        <div className="min-w-[180px] flex-1">
          <p className={labelClass}>{copy.translationPanel.scopeLabel}</p>
          <div className="cv-liquid-subtle grid grid-cols-2 gap-1 rounded-xl p-1">
            <button
              type="button"
              data-testid="custom-cv-translate-scope-all"
              onClick={() => setTranslateScope('all')}
              className={`h-7.5 rounded-lg text-[11px] font-semibold transition-all ${
                translateScope === 'all'
                  ? 'bg-white text-[var(--text-ink)] shadow-sm dark:bg-white/18 dark:text-white'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              {copy.translationPanel.scopeAll}
            </button>
            <button
              type="button"
              data-testid="custom-cv-translate-scope-single"
              onClick={() => setTranslateScope('single')}
              className={`h-7.5 rounded-lg text-[11px] font-semibold transition-all ${
                translateScope === 'single'
                  ? 'bg-white text-[var(--text-ink)] shadow-sm dark:bg-white/18 dark:text-white'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              {copy.translationPanel.scopeSingle}
            </button>
          </div>
        </div>

        {translateScope === 'single' && draft.sections.length > 0 && (
          <div className="min-w-[170px] flex-1">
            <label htmlFor="cv-translate-section-select" className={labelClass}>
              {copy.translationPanel.targetSectionSelectLabel}
            </label>
            <select
              id="cv-translate-section-select"
              data-testid="custom-cv-translate-section-select"
              value={translateSectionId}
              onChange={(e) => setTranslateSectionId(e.target.value)}
              className={inputClass}
            >
              {draft.sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <button
          type="button"
          data-testid="custom-cv-translate-btn"
          disabled={translating || translateTargetLang === draft.sourceLanguage}
          onClick={() => handleRunTranslation(false)}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 text-[12px] font-bold text-white whitespace-nowrap shadow-[0_6px_16px_-4px_rgba(255,72,41,0.45)] transition-all hover:brightness-110 disabled:opacity-50"
        >
          <Globe className="h-3.5 w-3.5" />
          <span>
            {translateScope === 'single'
              ? copy.translationPanel.translateSelectedNow
              : copy.translationPanel.translateAllNow}
          </span>
        </button>

        {editableContent.isTranslatedView && (
          <button
            type="button"
            data-testid="custom-cv-back-to-source"
            onClick={() => handleSwitchContentLanguage(draft.sourceLanguage)}
            className={glassButtonClass}
          >
            <span>{copy.translationPanel.backToSourceBtn}</span>
          </button>
        )}
      </div>

      {/* Explicit Consent Gate before sending text externally */}
      {consentInfo && (
        <div
          data-testid="custom-cv-translation-consent"
          className="cv-liquid-subtle space-y-2.5 rounded-2xl border-amber-500/40 bg-amber-500/8 p-3.5 text-[12px]"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <div className="space-y-1">
              <p className="font-bold text-[var(--text-ink)]">
                {copy.translationPanel.consentTitle}
              </p>
              <p className="leading-[1.45] text-[var(--text-muted)]">
                {copy.translationPanel.consentBody}
              </p>
              {consentInfo.previewItems.length > 0 && (
                <p className="font-medium text-[var(--text-ink)]">
                  {copy.translationPanel.consentPayloadLabel}{' '}
                  {consentInfo.previewItems.join(', ')} ({consentInfo.segmentsCount})
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              data-testid="custom-cv-consent-approve"
              onClick={() => handleRunTranslation(true)}
              className="h-8 rounded-full bg-[var(--accent)] px-3.5 text-[11.5px] font-bold text-white transition-all hover:brightness-110"
            >
              {copy.translationPanel.consentApproveBtn}
            </button>
            <button
              type="button"
              data-testid="custom-cv-consent-manual"
              onClick={() => handleOpenManualLanguageCopy(translateTargetLang)}
              className="h-8 rounded-full border border-black/15 bg-white/85 px-3.5 text-[11.5px] font-semibold text-[var(--text-ink)] hover:border-[var(--accent)] dark:border-white/15 dark:bg-white/10"
            >
              {copy.translationPanel.consentManualBtn}
            </button>
            <button
              type="button"
              onClick={() => setConsentInfo(null)}
              className="h-8 rounded-full px-3 text-[11.5px] font-medium text-[var(--text-muted)] hover:text-[var(--text-ink)]"
            >
              {copy.translationPanel.consentCancelBtn}
            </button>
          </div>
        </div>
      )}

      {/* Honest Unconnected Translation Alert — NEVER Fake / Simulate Translations */}
      {unconnectedAlert && (
        <div
          data-testid="custom-cv-translation-unconnected"
          className="cv-liquid-subtle space-y-2.5 rounded-2xl border-[var(--accent)]/40 bg-[var(--accent)]/8 p-3.5 text-[12px]"
        >
          <p className="font-bold text-[var(--text-ink)]">
            {copy.translationPanel.unconnectedTitle}
          </p>
          <p className="leading-[1.45] text-[var(--text-muted)]">
            {copy.translationPanel.unconnectedBody}
          </p>
          <button
            type="button"
            data-testid="custom-cv-open-manual-copy"
            onClick={() => handleOpenManualLanguageCopy(translateTargetLang)}
            className={glassButtonClass}
          >
            <FilePenLine className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>{copy.translationPanel.openManualCopyBtn}</span>
          </button>
        </div>
      )}

      {translationFeedback && (
        <p
          role="status"
          data-testid="custom-cv-translation-feedback"
          className="cv-liquid-subtle rounded-xl px-3.5 py-2.5 text-[12px] font-medium text-[var(--text-ink)]"
        >
          {translationFeedback}
        </p>
      )}
    </PanelCard>
  );

  const stepsMeta: Array<{ num: BuilderStep; label: string }> = [
    { num: 1, label: copy.steps.template },
    { num: 2, label: copy.steps.form },
    { num: 3, label: copy.steps.preview },
  ];

  const toolDockItems: Array<{
    id: ToolDockTab;
    label: string;
    icon: ReactNode;
    meta?: string;
  }> = [
    { id: 'all', label: dockCopy.allTools, icon: <LayoutGrid className="h-4 w-4" /> },
    { id: 'identity', label: dockCopy.dockIdentity, icon: <UserRound className="h-4 w-4" /> },
    {
      id: 'sections',
      label: dockCopy.dockSections,
      icon: <Layers className="h-4 w-4" />,
      meta: String(draft.sections.length),
    },
    {
      id: 'style',
      label: dockCopy.dockStyle,
      icon: <SlidersHorizontal className="h-4 w-4" />,
    },
    {
      id: 'photo',
      label: dockCopy.dockPhoto,
      icon: <Camera className="h-4 w-4" />,
      meta: draft.photo ? 'ON' : undefined,
    },
    {
      id: 'translation',
      label: dockCopy.dockTranslation,
      icon: <Languages className="h-4 w-4" />,
      meta: draft.cvLanguage.toUpperCase(),
    },
  ];

  return (
    <div
      data-testid="custom-cv-builder"
      className="cv-studio-stage min-h-[calc(100vh-76px)] px-3 py-4 sm:px-6 sm:py-6"
    >
      {/* MacBook / macOS Tahoe + iOS 26 Liquid Glass Window */}
      <div className="cv-liquid-window mx-auto max-w-[1460px] overflow-x-clip rounded-[26px]">
        {/* Authentic macOS Window Titlebar + Frosted Segmented Stepper */}
        <header className="flex flex-col gap-3 border-b border-black/8 bg-white/45 px-4 py-3 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.03] sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: Traffic Lights & Studio Window Title */}
          <div className="flex items-center justify-between gap-4 lg:min-w-[260px] lg:justify-start">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-3 w-3 rounded-full border border-black/10 bg-[#ff5f57]" />
                <span className="h-3 w-3 rounded-full border border-black/10 bg-[#febc2e]" />
                <span className="h-3 w-3 rounded-full border border-black/10 bg-[#28c840]" />
              </div>
              <div className="min-w-0">
                <h1 className="font-ea-display truncate text-[15px] font-bold tracking-tight text-[var(--text-ink)]">
                  {copy.studioTitle}
                </h1>
                <p className="hidden truncate text-[11px] text-[var(--text-muted)] sm:block">
                  {copy.badgeText}
                </p>
              </div>
            </div>

            <span className="font-ea-mono text-[10.5px] font-medium text-[var(--text-muted)] lg:hidden">
              {activePreset.name[language]}
            </span>
          </div>

          {/* Center: Frosted Segmented 3-Step Capsule */}
          <nav
            aria-label="CV Studio Steps"
            className="cv-liquid-subtle grid grid-cols-3 items-center gap-1 rounded-2xl p-1 sm:inline-flex sm:rounded-full"
          >
            {stepsMeta.map((s) => {
              const active = step === s.num;
              const completed = step > s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  data-testid={`custom-cv-step-${s.num}`}
                  aria-current={active ? 'step' : undefined}
                  onClick={() => setStep(s.num)}
                  className={`inline-flex min-w-0 items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition-all sm:h-8 sm:gap-1.5 sm:rounded-full sm:px-3.5 sm:py-0 sm:text-[12px] ${
                    active
                      ? 'bg-white text-[var(--text-ink)] shadow-sm dark:bg-white/18 dark:text-white'
                      : completed
                        ? 'text-[var(--text-ink)] hover:bg-white/50 dark:hover:bg-white/[0.08]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                  }`}
                >
                  <span
                    className={`font-ea-mono shrink-0 tabular-nums text-[10px] font-bold sm:text-[10.5px] ${
                      active ? 'text-[var(--accent)]' : ''
                    }`}
                  >
                    0{s.num}
                  </span>
                  <span className="truncate whitespace-nowrap">{s.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Live File & Section Summary */}
          <div className="hidden items-center justify-end gap-2 text-right lg:flex lg:min-w-[260px]">
            <span className="font-ea-mono truncate text-[11px] font-medium text-[var(--text-muted)]">
              {cvDoc.filename}
            </span>
            <span aria-hidden="true" className="text-[var(--text-muted)]/50">
              ·
            </span>
            <span className="font-ea-mono tabular-nums text-[11px] font-semibold text-[var(--text-ink)] whitespace-nowrap">
              {visibleSectionsCount} {dockCopy.sectionsCountSuffix}
            </span>
          </div>
        </header>

        {/* Studio Content Canvas */}
        <div className="p-4 sm:p-6 lg:p-7">
          {/* STEP 1: Categorized 13-Template Selector + Category Tabs + Start Mode */}
          {step === 1 && (
            <div data-testid="custom-cv-step-pane-1" className="space-y-6">
              <div className="cv-liquid-card flex flex-col gap-4 rounded-2xl p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl">
                  <h2 className="text-[18px] font-bold tracking-tight text-[var(--text-ink)]">
                    {copy.templateStepHeading}
                  </h2>
                  <p className="mt-1 text-[13px] leading-[1.5] text-[var(--text-muted)]">
                    {copy.templateStepHint}
                  </p>
                </div>

                {/* Start Mode Frosted Toggle */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[11.5px] font-semibold text-[var(--text-muted)]">
                    {copy.startModes.label}:
                  </span>
                  <div className="cv-liquid-subtle inline-flex items-center gap-1 rounded-full p-1">
                    <button
                      type="button"
                      data-testid="custom-cv-start-starter"
                      onClick={() => {
                        setDraft((p) => ({
                          ...p,
                          sections: createStarterSections(p.template, p.sourceLanguage),
                        }));
                        setStatusMessage(copy.startModes.starterConfirm);
                      }}
                      className={`h-8 rounded-full px-3.5 text-[11.5px] font-semibold whitespace-nowrap transition-all ${
                        draft.sections.length > 0
                          ? 'bg-white text-[var(--accent)] shadow-sm dark:bg-white/18'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                      }`}
                    >
                      {copy.startModes.starterBtn}
                    </button>
                    <button
                      type="button"
                      data-testid="custom-cv-start-blank"
                      onClick={() => {
                        setDraft((p) => ({ ...p, sections: [] }));
                        setStatusMessage(copy.startModes.blankConfirm);
                      }}
                      className={`h-8 rounded-full px-3.5 text-[11.5px] font-semibold whitespace-nowrap transition-all ${
                        draft.sections.length === 0
                          ? 'bg-white text-[var(--accent)] shadow-sm dark:bg-white/18'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                      }`}
                    >
                      {copy.startModes.blankBtn}
                    </button>
                  </div>
                </div>
              </div>

              {/* Category Quick Filter Bar + Status */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="tablist"
                  aria-label={copy.steps.template}
                  className="cv-liquid-subtle inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1 cv-no-scrollbar"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={categoryFilter === 'all'}
                    data-testid="custom-cv-cat-filter-all"
                    onClick={() => setCategoryFilter('all')}
                    className={`h-8 rounded-full px-3.5 text-[12px] font-semibold whitespace-nowrap transition-all ${
                      categoryFilter === 'all'
                        ? 'bg-white text-[var(--text-ink)] shadow-sm dark:bg-white/18 dark:text-white'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                    }`}
                  >
                    {dockCopy.allTemplates} ({CV_STUDIO_TEMPLATE_IDS.length})
                  </button>
                  {CV_STUDIO_CATEGORIES.map((catId) => {
                    const count = getTemplatesByCategory(catId).length;
                    const active = categoryFilter === catId;
                    return (
                      <button
                        key={catId}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        data-testid={`custom-cv-cat-filter-${catId}`}
                        onClick={() => setCategoryFilter(catId)}
                        className={`h-8 rounded-full px-3.5 text-[12px] font-semibold whitespace-nowrap transition-all ${
                          active
                            ? 'bg-white text-[var(--text-ink)] shadow-sm dark:bg-white/18 dark:text-white'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                        }`}
                      >
                        {CV_STUDIO_CATEGORY_META[catId].title[language]} ({count})
                      </button>
                    );
                  })}
                </div>

                {statusMessage && (
                  <div
                    role="status"
                    data-testid="custom-cv-step1-status"
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--accent)]"
                  >
                    <Check className="h-4 w-4" />
                    <span>{statusMessage}</span>
                  </div>
                )}
              </div>

              {/* Categorized Glass Template Grid */}
              <div className="space-y-8">
                {visibleCategories.map((catId) => {
                  const catMeta = CV_STUDIO_CATEGORY_META[catId];
                  const list = getTemplatesByCategory(catId);
                  return (
                    <section key={catId} data-testid={`cv-category-${catId}`} className="space-y-3.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-black/8 pb-2.5 dark:border-white/10">
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="text-[16px] font-bold text-[var(--text-ink)]">
                              {catMeta.title[language]}
                            </h3>
                            {catId === 'ats-no-photo' && (
                              <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[var(--accent)]">
                                <Sparkles className="h-3.5 w-3.5" />
                                <span>{copy.categoryLabels.defaultRecommended}</span>
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[12.5px] text-[var(--text-muted)]">
                            {catMeta.subtitle[language]}
                          </p>
                        </div>
                        <span className="font-ea-mono tabular-nums text-[11px] font-semibold text-[var(--text-muted)]">
                          {list.length} {dockCopy.templatesCountSuffix}
                        </span>
                      </div>

                      <div
                        role="radiogroup"
                        aria-label={catMeta.title[language]}
                        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
                      >
                        {list.map((preset) => {
                          const active = draft.template === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              data-testid={`custom-cv-template-${preset.id}`}
                              onClick={() => setDraft((p) => switchStudioTemplate(p, preset.id))}
                              className={`cv-liquid-card flex flex-col justify-between rounded-2xl p-3.5 text-left transition-all duration-150 ${
                                active
                                  ? 'border-[var(--accent)]/60 ring-2 ring-[var(--accent)] shadow-[0_14px_34px_-16px_rgba(255,72,41,0.45)]'
                                  : 'hover:-translate-y-0.5 hover:border-black/20 dark:hover:border-white/25'
                              }`}
                            >
                              <div>
                                <TemplateMiniPreview preset={preset} />
                                <div className="mb-1.5 flex items-center justify-between gap-2">
                                  <span className="font-ea-mono text-[10px] font-semibold text-[var(--text-muted)]">
                                    {preset.badgeText[language]}
                                  </span>
                                  <span
                                    className={`grid h-4.5 w-4.5 shrink-0 place-items-center rounded-full border ${
                                      active
                                        ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                                        : 'border-black/20 dark:border-white/25 text-transparent'
                                    }`}
                                    aria-hidden="true"
                                  >
                                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                                  </span>
                                </div>

                                <p
                                  className={`text-[14px] font-bold ${
                                    active ? 'text-[var(--accent)]' : 'text-[var(--text-ink)]'
                                  }`}
                                >
                                  {preset.name[language]}
                                </p>
                                <p className="font-ea-mono mt-0.5 text-[10.5px] font-medium text-[var(--text-muted)]">
                                  {preset.styleTag[language]}
                                </p>
                                <p className="mt-2 text-[11.5px] leading-[1.45] text-[var(--text-muted)]">
                                  {preset.difference[language]}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  data-testid="custom-cv-to-step-2"
                  onClick={() => setStep(2)}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--accent)] px-6 text-[12px] font-bold tracking-[0.06em] text-white uppercase shadow-[0_10px_24px_-8px_rgba(255,72,41,0.55)] transition-all hover:brightness-110"
                >
                  <span>{copy.nextStep}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: MacBook Pro-Style 3-Zone Workspace (Tool Dock + Frosted Inspector + Recessed Desk Preview) */}
          {step === 2 && (
            <div data-testid="custom-cv-step-pane-2" className="space-y-5">
              {renderDraftActionBar(true)}

              {/* Mobile Tab Switcher: Edit vs Pratinjau */}
              <div
                role="tablist"
                aria-label={copy.steps.form}
                className="cv-liquid-subtle grid grid-cols-2 gap-1 rounded-full p-1 lg:hidden"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mobilePane === 'form'}
                  data-testid="custom-cv-mobile-tab-form"
                  onClick={() => setMobilePane('form')}
                  className={`inline-flex h-9 items-center justify-center gap-2 rounded-full text-[12.5px] font-semibold transition-all ${
                    mobilePane === 'form'
                      ? 'bg-white text-[var(--text-ink)] shadow-sm dark:bg-white/18 dark:text-white'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <FilePenLine className="h-3.5 w-3.5" />
                  <span>{copy.mobileTabs.form}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mobilePane === 'preview'}
                  data-testid="custom-cv-mobile-tab-preview"
                  onClick={() => setMobilePane('preview')}
                  className={`inline-flex h-9 items-center justify-center gap-2 rounded-full text-[12.5px] font-semibold transition-all ${
                    mobilePane === 'preview'
                      ? 'bg-white text-[var(--text-ink)] shadow-sm dark:bg-white/18 dark:text-white'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{copy.mobileTabs.preview}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
                {/* Left Frosted Tool Dock Rail */}
                <aside
                  aria-label={dockCopy.workspaceLabel}
                  className={`lg:sticky lg:top-20 lg:col-span-2 ${
                    mobilePane === 'form' ? 'block' : 'hidden lg:block'
                  }`}
                >
                  <div className="cv-liquid-card rounded-2xl p-2">
                    <p className="mb-1.5 hidden px-2.5 pt-1 text-[10.5px] font-semibold tracking-wider text-[var(--text-muted)] uppercase lg:block">
                      {dockCopy.workspaceLabel}
                    </p>
                    <div className="cv-no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">
                      {toolDockItems.map((item) => {
                        const active = toolFilter === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            data-testid={`custom-cv-dock-${item.id}`}
                            onClick={() => setToolFilter(item.id)}
                            className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[12px] font-semibold whitespace-nowrap transition-all lg:w-full ${
                              active
                                ? 'bg-white text-[var(--text-ink)] shadow-sm dark:bg-white/16 dark:text-white'
                                : 'text-[var(--text-muted)] hover:bg-white/45 hover:text-[var(--text-ink)] dark:hover:bg-white/[0.06]'
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span className={active ? 'text-[var(--accent)]' : 'opacity-75'}>
                                {item.icon}
                              </span>
                              <span className="truncate">{item.label}</span>
                            </span>
                            {item.meta && (
                              <span className="font-ea-mono tabular-nums text-[10px] font-bold text-[var(--accent)]">
                                {item.meta}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </aside>

                {/* Center Frosted Inspector Stack */}
                <div
                  className={`space-y-4 lg:col-span-5 ${
                    mobilePane === 'form' ? 'block' : 'hidden lg:block'
                  }`}
                >
                  {(toolFilter === 'all' || toolFilter === 'identity') && renderIdentityPanel()}
                  {(toolFilter === 'all' || toolFilter === 'sections') && renderSectionsPanel()}
                  {(toolFilter === 'all' || toolFilter === 'style') && renderStylePanel()}
                  {(toolFilter === 'all' || toolFilter === 'photo') && renderPhotoPanel()}
                  {(toolFilter === 'all' || toolFilter === 'translation') &&
                    renderTranslationPanel()}
                </div>

                {/* Right Sticky Recessed Document Preview Desk */}
                <div
                  className={`lg:sticky lg:top-20 lg:col-span-5 ${
                    mobilePane === 'preview' ? 'block' : 'hidden lg:block'
                  }`}
                >
                  <div className="rounded-2xl border border-black/8 bg-[#e6e3db]/75 p-3 shadow-inner dark:border-white/10 dark:bg-[#0b0d13]/75 sm:p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
                      <span className="text-[11.5px] font-bold text-[var(--text-ink)]">
                        {activePreset.name[language]}
                      </span>
                      <span className="font-ea-mono truncate text-[10.5px] text-[var(--text-muted)]">
                        {cvDoc.filename}
                      </span>
                    </div>
                    <CustomCvSheet
                      cvDoc={cvDoc}
                      emptyTitle={copy.emptyPreviewTitle}
                      emptyDesc={copy.emptyPreviewDesc}
                      compact
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-black/12 bg-white/80 px-4.5 text-[12px] font-semibold text-[var(--text-ink)] shadow-sm transition-all hover:border-[var(--accent)] dark:border-white/15 dark:bg-white/[0.08]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{copy.prevStep}</span>
                </button>
                <button
                  type="button"
                  data-testid="custom-cv-to-step-3"
                  onClick={() => setStep(3)}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--accent)] px-6 text-[12px] font-bold tracking-[0.06em] text-white uppercase shadow-[0_10px_24px_-8px_rgba(255,72,41,0.55)] transition-all hover:brightness-110"
                >
                  <span>{copy.steps.preview}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Full A4 Preview & Quick Switcher & PDF Download */}
          {step === 3 && (
            <div data-testid="custom-cv-step-pane-3" className="space-y-5">
              {renderDraftActionBar(true)}

              {/* Quick Template Switcher in Preview (keeps all data intact) */}
              <div className="cv-liquid-card space-y-3 rounded-2xl px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[var(--text-ink)]">
                    {activePreset.name[language]}{' '}
                    <span className="font-normal text-[var(--text-muted)]">
                      · {activePreset.styleTag[language]}
                    </span>
                  </span>
                  <span className="font-ea-mono text-[11px] text-[var(--text-muted)]">
                    {cvDoc.filename}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {CV_STUDIO_TEMPLATE_IDS.map((tplId) => {
                    const tpl = getStudioTemplatePreset(tplId);
                    const active = draft.template === tplId;
                    return (
                      <button
                        key={tplId}
                        type="button"
                        data-testid={`custom-cv-step3-template-${tplId}`}
                        onClick={() => setDraft((p) => switchStudioTemplate(p, tplId))}
                        className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-all ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-sm'
                            : 'border-black/10 bg-white/70 text-[var(--text-ink)] hover:border-black/25 dark:border-white/12 dark:bg-white/[0.06] dark:hover:border-white/25'
                        }`}
                      >
                        {tpl.name[language]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {downloadError && (
                <div
                  role="alert"
                  className="mx-auto max-w-[794px] rounded-xl border border-[var(--accent)] bg-[var(--accent)]/10 px-4 py-2.5 text-[13px] text-[var(--text-ink)]"
                >
                  {downloadError}
                </div>
              )}

              <div className="rounded-2xl border border-black/8 bg-[#e6e3db]/75 p-3 shadow-inner dark:border-white/10 dark:bg-[#0b0d13]/75 sm:p-6">
                <CustomCvSheet
                  cvDoc={cvDoc}
                  emptyTitle={copy.emptyPreviewTitle}
                  emptyDesc={copy.emptyPreviewDesc}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-black/12 bg-white/80 px-4.5 text-[12px] font-semibold text-[var(--text-ink)] shadow-sm transition-all hover:border-[var(--accent)] dark:border-white/15 dark:bg-white/[0.08]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{copy.prevStep}</span>
                </button>
                <button
                  type="button"
                  disabled={downloading}
                  onClick={handleDownloadPdf}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--accent)] px-6 text-[12px] font-bold tracking-[0.06em] text-white uppercase shadow-[0_10px_24px_-8px_rgba(255,72,41,0.55)] transition-all hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  <span>{downloading ? copy.generatingPdf : copy.downloadPdf}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Photo Crop Modal */}
      {cropSourceImage && (
        <CvPhotoCropModal
          imageSrc={cropSourceImage}
          initialShape={draft.photo?.shape ?? 'rounded'}
          labels={copy.photoPanel}
          onCancel={() => setCropSourceImage(null)}
          onApply={(croppedDataUrl, shape) => {
            setDraft((p) => ({
              ...p,
              photo: {
                dataUrl: croppedDataUrl,
                showPhoto: true,
                shape,
              },
            }));
            setCropSourceImage(null);
          }}
        />
      )}
    </div>
  );
}
