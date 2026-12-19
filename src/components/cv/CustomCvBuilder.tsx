import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Download,
  Eye,
  EyeOff,
  FilePenLine,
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
import { useLocale } from '@/src/context/PreferencesContext';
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
  buildCustomCvDocument,
  clearCustomCvDraftFromStorage,
  createEmptyCustomCvDraft,
  createStarterSections,
  getEditableContentForLanguage,
  loadCustomCvDraftFromStorage,
  saveCustomCvDraftToStorage,
  switchStudioTemplate,
  syncStarterSectionTitlesForLanguage,
  updateEditableIdentityFieldInDraft,
  updateEditableSectionInDraft,
  type CustomCvDraft,
} from '@/src/data/customCv';
import { CUSTOM_CV_TRANSLATIONS } from '@/src/data/customCvTranslations';
import { downloadCustomCvPdf } from '@/src/utils/customCvPdf';
import type { SupportedLanguage } from '@/src/utils/portfolio';

type BuilderStep = 1 | 2 | 3;
type ToolDockTab = 'all' | 'design' | 'identity' | 'sections' | 'style' | 'photo';
type TemplateCategoryFilter = 'all' | CvStudioCategoryId;

const STUDIO_DOCK_LABELS: Record<
  SupportedLanguage,
  {
    allTools: string;
    dockDesign: string;
    dockIdentity: string;
    dockSections: string;
    dockStyle: string;
    dockPhoto: string;
    allTemplates: string;
    templatesCountSuffix: string;
    sectionsCountSuffix: string;
    workspaceLabel: string;
    monochromeHint: string;
  }
> = {
  en: {
    allTools: 'All Tools',
    dockDesign: 'Design',
    dockIdentity: 'Identity',
    dockSections: 'CV Sections',
    dockStyle: 'Style & Layout',
    dockPhoto: 'Profile Photo',
    allTemplates: 'All Templates',
    templatesCountSuffix: 'templates',
    sectionsCountSuffix: 'active sections',
    workspaceLabel: 'Studio Workspace',
    monochromeHint: 'Monochrome ATS',
  },
  id: {
    allTools: 'Semua Alat',
    dockDesign: 'Desain',
    dockIdentity: 'Identitas',
    dockSections: 'Bagian CV',
    dockStyle: 'Tampilan',
    dockPhoto: 'Foto Profil',
    allTemplates: 'Semua Template',
    templatesCountSuffix: 'template',
    sectionsCountSuffix: 'bagian aktif',
    workspaceLabel: 'Ruang Kerja Studio',
    monochromeHint: 'ATS Monokrom',
  },
  'zh-CN': {
    allTools: '全部工具',
    dockDesign: '设计',
    dockIdentity: '基本信息',
    dockSections: '简历模块',
    dockStyle: '版式样式',
    dockPhoto: '个人照片',
    allTemplates: '全部模板',
    templatesCountSuffix: '款模板',
    sectionsCountSuffix: '个已启用模块',
    workspaceLabel: '工作台',
    monochromeHint: '单色 ATS',
  },
  ja: {
    allTools: 'すべて表示',
    dockDesign: 'デザイン',
    dockIdentity: '基本情報',
    dockSections: 'セクション',
    dockStyle: 'デザイン設定',
    dockPhoto: '証明写真',
    allTemplates: '全テンプレート',
    templatesCountSuffix: '種類',
    sectionsCountSuffix: '有効セクション',
    workspaceLabel: 'スタジオ',
    monochromeHint: 'モノクロ ATS',
  },
  ko: {
    allTools: '전체 도구',
    dockDesign: '디자인',
    dockIdentity: '기본 정보',
    dockSections: '항목 구성',
    dockStyle: '디자인 설정',
    dockPhoto: '프로필 사진',
    allTemplates: '전체 템플릿',
    templatesCountSuffix: '개 템플릿',
    sectionsCountSuffix: '개 활성 섹션',
    workspaceLabel: '스튜디오',
    monochromeHint: '모노크롬 ATS',
  },
  ru: {
    allTools: 'Все инструменты',
    dockDesign: 'Дизайн',
    dockIdentity: 'Профиль',
    dockSections: 'Разделы',
    dockStyle: 'Оформление',
    dockPhoto: 'Фото',
    allTemplates: 'Все шаблоны',
    templatesCountSuffix: 'шабл.',
    sectionsCountSuffix: 'активных разделов',
    workspaceLabel: 'Инструменты',
    monochromeHint: 'Ч/б ATS',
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
  const { language } = useLocale();
  const copy = CUSTOM_CV_TRANSLATIONS[language];
  const dockCopy = STUDIO_DOCK_LABELS[language];

  const [step, setStep] = useState<BuilderStep>(1);
  const [categoryFilter, setCategoryFilter] = useState<TemplateCategoryFilter>('all');
  const [toolFilter, setToolFilter] = useState<ToolDockTab>('all');
  const [mobilePane, setMobilePane] = useState<'form' | 'design' | 'preview'>('form');
  const [draft, setDraft] = useState<CustomCvDraft>(() => {
    const loaded = loadCustomCvDraftFromStorage();
    if (loaded) {
      return syncStarterSectionTitlesForLanguage(loaded.draft, language);
    }
    return createEmptyCustomCvDraft('editorial', 'starter', language);
  });
  const deferredDraft = useDeferredValue(draft);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  // Photo crop modal state
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [cropSourceImage, setCropSourceImage] = useState<string | null>(null);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  // Automatically align untouched CV template headings with the active website language
  useEffect(() => {
    setDraft((prev) => syncStarterSectionTitlesForLanguage(prev, language));
  }, [language]);

  const activePreset = getStudioTemplatePreset(draft.template);
  const editableContent = useMemo(
    () => getEditableContentForLanguage(draft, language),
    [draft, language]
  );
  const cvDoc = useMemo(
    () => buildCustomCvDocument(deferredDraft, language),
    [deferredDraft, language]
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
    setDraft((prev) => createEmptyCustomCvDraft(prev.template, 'starter', language));
    setConfirmDeleteOpen(false);
    setStatusMessage(copy.draftDeletedLabel);
  };

  const handleDownloadPdf = async () => {
    if (downloading) return;
    setDownloading(true);
    setDownloadError(null);
    try {
      const immediateDoc = buildCustomCvDocument(draft, language);
      await downloadCustomCvPdf(immediateDoc);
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

  const inputClass =
    'w-full rounded-xl border border-black/10 bg-white/80 px-3.5 py-2 text-[13.5px] text-[var(--text-ink)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] placeholder:text-[var(--text-muted)]/60 transition-colors focus:border-[var(--accent)] focus:bg-white focus:outline-none dark:border-white/12 dark:bg-black/30 dark:focus:bg-black/45';
  const labelClass = 'mb-1.5 block text-[11.5px] font-semibold text-[var(--text-muted)]';

  const glassButtonClass =
    'inline-flex h-9 items-center gap-1.5 rounded-full border border-black/10 bg-white/75 px-3 text-[11.5px] font-semibold text-[var(--text-ink)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[var(--accent)]/60 hover:bg-white dark:border-white/14 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] sm:px-3.5 sm:text-[12px]';

  const openDesignWorkspace = () => {
    setStep(2);
    setToolFilter('design');
    setMobilePane('design');
  };

  const renderDraftActionBar = (includeDownload = false) => (
    <div
      data-testid="custom-cv-action-bar"
      className="cv-liquid-card flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3"
    >
      {/* Compact Action Strip: Template, Design, Save Draft, Restore, Delete (+ Download on right) */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          data-testid="custom-cv-action-template"
          onClick={() => setStep(1)}
          className={glassButtonClass}
        >
          <LayoutGrid className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>{copy.actionBar.template}</span>
        </button>

        <button
          type="button"
          data-testid="custom-cv-action-design"
          onClick={openDesignWorkspace}
          className={`${glassButtonClass} ${
            step === 2 && (toolFilter === 'design' || mobilePane === 'design')
              ? 'border-[var(--accent)]/65 bg-[var(--accent)]/12 text-[var(--accent)]'
              : ''
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>{copy.actionBar.design}</span>
        </button>

        <button
          type="button"
          data-testid="custom-cv-save-draft"
          onClick={handleSaveDraft}
          className={glassButtonClass}
        >
          <Save className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>{copy.actionBar.saveDraft}</span>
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
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/10 bg-white/60 px-3 text-[11.5px] font-semibold text-[var(--text-muted)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-red-500/50 hover:text-red-500 dark:border-white/12 dark:bg-white/[0.05] sm:text-[12px]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{copy.deleteDraft}</span>
          </button>
        ) : (
          <div
            data-testid="custom-cv-delete-confirm"
            className="flex flex-wrap items-center gap-2 rounded-full border border-red-500/35 bg-red-500/10 px-3.5 py-1.5"
          >
            <span className="text-[11.5px] font-medium text-[var(--text-ink)]">
              {copy.deleteConfirmTitle}
            </span>
            <button
              type="button"
              data-testid="custom-cv-delete-confirm-yes"
              onClick={handleConfirmDeleteDraft}
              className="rounded-full bg-red-600 px-3 py-1 text-[11px] font-semibold text-white transition-colors duration-150 hover:bg-red-700"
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

      <div className="flex flex-wrap items-center gap-2.5">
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
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 text-[12px] font-bold tracking-[0.03em] text-white whitespace-nowrap shrink-0 shadow-[0_8px_20px_-6px_rgba(255,72,41,0.55)] transition-[filter,opacity] duration-150 hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{downloading ? copy.generatingPdf : copy.actionBar.downloadPdf}</span>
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
        isTranslatedView={false}
        manuallyEditedSectionIds={[]}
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
                className={`h-7.5 rounded-lg text-[11px] font-semibold transition-colors duration-150 ${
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
                className={`h-7.5 rounded-lg text-[11px] font-semibold transition-colors duration-150 ${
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
                className={`h-7.5 rounded-lg text-[11px] font-semibold transition-colors duration-150 ${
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
            <span className="text-[11px] text-[var(--text-muted)]">{dockCopy.monochromeHint}</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!activePreset.supportsAccent}
            onClick={() =>
              setDraft((p) => ({ ...p, style: { ...p.style, accentColor: null } }))
            }
            className={`h-8 rounded-full border px-3 text-[11px] font-semibold transition-colors duration-150 disabled:opacity-45 ${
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
    {
      id: 'design',
      label: dockCopy.dockDesign,
      icon: <Palette className="h-4 w-4" />,
    },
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
  ];

  return (
    <div
      data-testid="custom-cv-builder"
      className="cv-studio-stage min-h-[calc(100vh-76px)] px-3 py-4 sm:px-6 sm:py-6"
    >
      {/* MacBook / macOS Tahoe + iOS 26 Liquid Glass Window */}
      <div className="cv-liquid-window mx-auto max-w-[1460px] overflow-x-clip rounded-[26px]">
        {/* Authentic macOS Window Titlebar + Frosted Segmented Stepper */}
        <header className="flex flex-col gap-3 rounded-t-[25px] border-b border-black/8 bg-white/45 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03] sm:px-6 lg:flex-row lg:items-center lg:justify-between">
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
                  className={`inline-flex min-w-0 items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition-colors duration-150 sm:h-8 sm:gap-1.5 sm:rounded-full sm:px-3.5 sm:py-0 sm:text-[12px] ${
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
                      className={`h-8 rounded-full px-3.5 text-[11.5px] font-semibold whitespace-nowrap transition-colors duration-150 ${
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
                      className={`h-8 rounded-full px-3.5 text-[11.5px] font-semibold whitespace-nowrap transition-colors duration-150 ${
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
                    className={`h-8 rounded-full px-3.5 text-[12px] font-semibold whitespace-nowrap transition-colors duration-150 ${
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
                        className={`h-8 rounded-full px-3.5 text-[12px] font-semibold whitespace-nowrap transition-colors duration-150 ${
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
                              className={`cv-liquid-card flex flex-col justify-between rounded-2xl p-3.5 text-left transition-[transform,border-color,box-shadow] duration-150 ${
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
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--accent)] px-6 text-[12px] font-bold tracking-[0.06em] text-white uppercase shadow-[0_10px_24px_-8px_rgba(255,72,41,0.55)] transition-[filter] duration-150 hover:brightness-110"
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

              {/* Mobile 3-Tab Switcher: Edit vs Design vs Preview */}
              <div
                role="tablist"
                aria-label={copy.steps.form}
                className="cv-liquid-subtle grid grid-cols-3 gap-1 rounded-full p-1 lg:hidden"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mobilePane === 'form'}
                  data-testid="custom-cv-mobile-tab-form"
                  onClick={() => {
                    setMobilePane('form');
                    if (toolFilter === 'design') setToolFilter('all');
                  }}
                  className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full text-[12px] font-semibold transition-colors duration-150 ${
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
                  aria-selected={mobilePane === 'design'}
                  data-testid="custom-cv-mobile-tab-design"
                  onClick={() => setMobilePane('design')}
                  className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full text-[12px] font-semibold transition-colors duration-150 ${
                    mobilePane === 'design'
                      ? 'bg-white text-[var(--text-ink)] shadow-sm dark:bg-white/18 dark:text-white'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <Palette className="h-3.5 w-3.5" />
                  <span>{copy.mobileTabs.design}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mobilePane === 'preview'}
                  data-testid="custom-cv-mobile-tab-preview"
                  onClick={() => setMobilePane('preview')}
                  className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full text-[12px] font-semibold transition-colors duration-150 ${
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
                {/* Left Frosted Tool Dock Rail (Desktop) */}
                <aside
                  aria-label={dockCopy.workspaceLabel}
                  className="hidden lg:sticky lg:top-20 lg:col-span-2 lg:block"
                >
                  <div className="cv-liquid-card rounded-2xl p-2">
                    <p className="mb-1.5 px-2.5 pt-1 text-[10.5px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                      {dockCopy.workspaceLabel}
                    </p>
                    <div className="flex flex-col gap-1">
                      {toolDockItems.map((item) => {
                        const active = toolFilter === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            data-testid={`custom-cv-dock-${item.id}`}
                            onClick={() => setToolFilter(item.id)}
                            className={`flex w-full shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[12px] font-semibold whitespace-nowrap transition-colors duration-150 ${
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

                {/* Center Frosted Inspector Stack (Responsive Mobile Tabs + Desktop Tool Filter) */}
                <div
                  className={`space-y-4 lg:col-span-5 ${
                    mobilePane === 'preview' ? 'hidden lg:block' : 'block'
                  }`}
                >
                  {(mobilePane === 'form' || toolFilter === 'all' || toolFilter === 'identity') && (
                    <div
                      className={
                        mobilePane === 'form'
                          ? toolFilter === 'all' || toolFilter === 'identity'
                            ? 'block'
                            : 'block lg:hidden'
                          : toolFilter === 'all' || toolFilter === 'identity'
                            ? 'hidden lg:block'
                            : 'hidden'
                      }
                    >
                      {renderIdentityPanel()}
                    </div>
                  )}

                  {(mobilePane === 'form' || toolFilter === 'all' || toolFilter === 'sections') && (
                    <div
                      className={
                        mobilePane === 'form'
                          ? toolFilter === 'all' || toolFilter === 'sections'
                            ? 'block'
                            : 'block lg:hidden'
                          : toolFilter === 'all' || toolFilter === 'sections'
                            ? 'hidden lg:block'
                            : 'hidden'
                      }
                    >
                      {renderSectionsPanel()}
                    </div>
                  )}

                  {(mobilePane === 'design' || toolFilter === 'all' || toolFilter === 'design' || toolFilter === 'style') && (
                    <div
                      className={
                        mobilePane === 'design'
                          ? toolFilter === 'all' || toolFilter === 'design' || toolFilter === 'style'
                            ? 'block'
                            : 'block lg:hidden'
                          : toolFilter === 'all' || toolFilter === 'design' || toolFilter === 'style'
                            ? 'hidden lg:block'
                            : 'hidden'
                      }
                    >
                      {renderStylePanel()}
                    </div>
                  )}

                  {(mobilePane === 'design' || toolFilter === 'all' || toolFilter === 'design' || toolFilter === 'photo') && (
                    <div
                      className={
                        mobilePane === 'design'
                          ? toolFilter === 'all' || toolFilter === 'design' || toolFilter === 'photo'
                            ? 'block'
                            : 'block lg:hidden'
                          : toolFilter === 'all' || toolFilter === 'design' || toolFilter === 'photo'
                            ? 'hidden lg:block'
                            : 'hidden'
                      }
                    >
                      {renderPhotoPanel()}
                    </div>
                  )}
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
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-black/12 bg-white/80 px-4.5 text-[12px] font-semibold text-[var(--text-ink)] shadow-sm transition-colors duration-150 hover:border-[var(--accent)] dark:border-white/15 dark:bg-white/[0.08]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{copy.prevStep}</span>
                </button>
                <button
                  type="button"
                  data-testid="custom-cv-to-step-3"
                  onClick={() => setStep(3)}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--accent)] px-6 text-[12px] font-bold tracking-[0.06em] text-white uppercase shadow-[0_10px_24px_-8px_rgba(255,72,41,0.55)] transition-[filter] duration-150 hover:brightness-110"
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
                        className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors duration-150 ${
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
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-black/12 bg-white/80 px-4.5 text-[12px] font-semibold text-[var(--text-ink)] shadow-sm transition-colors duration-150 hover:border-[var(--accent)] dark:border-white/15 dark:bg-white/[0.08]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{copy.prevStep}</span>
                </button>
                <button
                  type="button"
                  disabled={downloading}
                  onClick={handleDownloadPdf}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--accent)] px-6 text-[12px] font-bold tracking-[0.06em] text-white uppercase shadow-[0_10px_24px_-8px_rgba(255,72,41,0.55)] transition-[filter,opacity] duration-150 hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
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
