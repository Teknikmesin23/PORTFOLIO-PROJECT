import { useEffect, useState, type FormEvent } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import {
  EXPERIENCE_BOOK_PALETTES,
  buildWorkItemFromInput,
  getExperienceAdminLabels,
  splitCleanLines,
  validateExperienceRecordInput,
  workItemToEditorInput,
  type ExperienceRecordInput,
} from '@/src/utils/experienceRecords';
import type { SupportedLanguage, WorkItem } from '@/src/utils/portfolio';

interface ExperienceRecordEditorModalProps {
  isOpen: boolean;
  embedded?:boolean;
  editingWork: WorkItem | null;
  language: SupportedLanguage;
  onClose: () => void;
  onSave: (work: WorkItem) => Promise<'synced' | 'local-only'>;
  onDelete?: (id: string) => Promise<void>;
}

export default function ExperienceRecordEditorModal({
  isOpen,embedded=false,
  editingWork,
  language,
  onClose,
  onSave,
  onDelete,
}: ExperienceRecordEditorModalProps) {
  const labels = getExperienceAdminLabels(language);
  const [form, setForm] = useState<ExperienceRecordInput>(() => workItemToEditorInput(editingWork));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setForm(workItemToEditorInput(editingWork));
    setError(null);
    setConfirmDelete(false);
  }, [isOpen, editingWork]);

  useEffect(() => {
    if (!isOpen || embedded || typeof document === 'undefined') return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose,embedded]);

  if (!isOpen) return null;

  const previewLines = splitCleanLines(form.coverLinesText, 4);
  const effectiveLines =
    previewLines.length > 0
      ? previewLines
      : (form.title || 'UNTITLED')
          .toUpperCase()
          .split(/\s+/)
          .slice(0, 4);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateExperienceRecordInput(form);
    if (!validation.valid) {
      setError(validation.error ?? 'Invalid input.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const nextWork = buildWorkItemFromInput(form);
      await onSave(nextWork);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editingWork || !onDelete) return;
    setSaving(true);
    try {
      await onDelete(editingWork.id);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-black/12 bg-white/85 px-3.5 py-2 text-[13.5px] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent)] focus:bg-white focus:outline-none dark:border-white/14 dark:bg-black/35 dark:focus:bg-black/50';
  const labelClass =
    'font-ea-mono mb-1.5 block text-[10.5px] font-semibold tracking-[0.12em] text-[var(--text-muted)] uppercase';

  return (
    <div
      role={embedded?undefined:"dialog"}
      aria-modal={embedded?undefined:true}
      aria-labelledby="exp-editor-title"
      className={embedded?"pa-record-editor":"fixed inset-0 z-[98] flex items-center justify-center bg-black/75 p-3.5 backdrop-blur-[4px] sm:p-6"}
      onClick={embedded?undefined:onClose}
    >
      <div
        data-testid="experience-editor-modal"
        className={embedded?"pa-record-editor-card":"liquid-glass-card relative flex max-h-[92svh] w-full max-w-3xl flex-col overflow-hidden rounded-[24px] text-[var(--text-ink)]"}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="liquid-glass-chrome flex shrink-0 items-start justify-between gap-4 border-b border-[var(--border-line)] px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <h2
              id="exp-editor-title"
              className="font-ea-display text-lg font-black tracking-[-0.02em] uppercase sm:text-xl"
            >
              {editingWork ? labels.modalEditTitle : labels.modalAddTitle}
            </h2>
            {!embedded&&<p className="mt-0.5 text-[12px] text-[var(--text-muted)]">{labels.subtitleHint}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.cancelBtn}
            className="liquid-glass-pill-btn grid h-9 w-9 shrink-0 place-items-center rounded-full text-[var(--text-ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className={embedded?"pa-record-form":"flex min-h-0 flex-1 flex-col overflow-hidden"}>
          <div className={embedded?"pa-record-fields":"min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7"}>
            {/* Live Plain Hardcover Preview + Palette Picker */}
            <details className={embedded?"pa-record-cover-details":"liquid-glass-subcard rounded-[18px] p-4"} open={!embedded}><summary>{labels.previewLabel} · {labels.paletteLabel}</summary><div className="flex flex-wrap items-center gap-4 pt-3">
              <div className="flex shrink-0 flex-col items-center">
                <div
                  className="relative aspect-[100/140] w-[112px] overflow-hidden rounded-[2px_7px_7px_2px]"
                  style={{
                    backgroundColor: form.coverColor,
                    backgroundImage:
                      'repeating-linear-gradient(90deg, rgba(255,255,255,0.018) 0 1px, transparent 1px 3px), linear-gradient(150deg, rgba(255,255,255,0.08) 0%, transparent 45%, rgba(0,0,0,0.28) 100%)',
                    borderLeft: `7px solid ${form.spineColor}`,
                    boxShadow:
                      '3px 0 0 #ebe5da, 5px 0 0 #cfc6b5, 0 14px 24px -10px rgba(0,0,0,0.52)',
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-[5px] bg-gradient-to-r from-black/45 via-white/14 to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[6px] left-[8px] rounded-[1px_3px_3px_1px] border border-[#f5f1ea]/22"
                  />
                  <div
                    className="relative z-10 flex h-full flex-col justify-between p-3 pl-[14px]"
                    style={{ color: form.textColor }}
                  >
                    <div className="min-w-0">
                      <span className="font-ea-mono block truncate text-[5.5px] font-semibold tracking-[0.18em] uppercase opacity-70">
                        {form.year || form.label}
                      </span>
                      <p className="font-ea-display mt-2 flex flex-col gap-[2px] text-[9.5px] leading-[1.06] font-black tracking-[-0.02em] uppercase">
                        {effectiveLines.map((line, i) => (
                          <span key={`${line}-${i}`} className="block truncate">
                            {line}
                          </span>
                        ))}
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#f5f1ea]/22 pt-1.5">
                      <span className="font-ea-mono truncate text-[5.5px] font-semibold tracking-[0.16em] uppercase opacity-80">
                        {form.author || 'Daffa Zain'}
                      </span>
                    </div>
                  </div>
                </div>
                <span className="font-ea-mono mt-2 text-[9.5px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                  {labels.previewLabel}
                </span>
              </div>

              <div className="w-full flex-1 space-y-3">
                <p className={labelClass}>{labels.paletteLabel}</p>
                <div className="flex flex-wrap gap-2">
                  {EXPERIENCE_BOOK_PALETTES.map((palette) => {
                    const selected =
                      form.coverColor.toLowerCase() === palette.cover.toLowerCase();
                    return (
                      <button
                        key={palette.id}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            coverColor: palette.cover,
                            spineColor: palette.spine,
                            textColor: palette.type,
                          }))
                        }
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition-colors ${
                          selected
                            ? 'border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--text-ink)]'
                            : 'border-[var(--border-line)] bg-[var(--bg-page)]/60 text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                        }`}
                      >
                        <span
                          className="grid h-4 w-4 place-items-center rounded-full border border-white/25"
                          style={{ backgroundColor: palette.cover }}
                        >
                          {selected && <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />}
                        </span>
                        <span>{palette.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div></details>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-[12.5px] font-medium text-red-600 dark:text-red-300"
              >
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="exp-title" className={labelClass}>
                  {labels.titleLabel} *
                </label>
                <input
                  id="exp-title"
                  data-testid="exp-editor-title"
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder={labels.titlePh}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="exp-publisher" className={labelClass}>
                  {labels.publisherLabel}
                </label>
                <input
                  id="exp-publisher"
                  data-testid="exp-editor-publisher"
                  type="text"
                  value={form.publisher}
                  onChange={(e) => setForm((p) => ({ ...p, publisher: e.target.value }))}
                  placeholder={labels.publisherPh}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="exp-label" className={labelClass}>
                  {labels.labelBadgeLabel}
                </label>
                <input
                  id="exp-label"
                  type="text"
                  value={form.label}
                  onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))}
                  placeholder={labels.labelBadgePh}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="exp-year" className={labelClass}>
                  {labels.yearLabel}
                </label>
                <input
                  id="exp-year"
                  type="text"
                  value={form.year}
                  onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))}
                  placeholder="2026"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="exp-author" className={labelClass}>
                  {labels.authorLabel}
                </label>
                <input
                  id="exp-author"
                  type="text"
                  value={form.author}
                  onChange={(e) => setForm((p) => ({ ...p, author: e.target.value }))}
                  placeholder="Daffa Zain"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="exp-subtitle" className={labelClass}>
                  {labels.descriptionLabel} *
                </label>
                <textarea
                  id="exp-subtitle"
                  data-testid="exp-editor-subtitle"
                  rows={2}
                  required
                  value={form.subtitle}
                  onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
                  placeholder={labels.descriptionPh}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="exp-cover-lines" className={labelClass}>
                  {labels.coverLinesLabel}
                </label>
                <textarea
                  id="exp-cover-lines"
                  rows={3}
                  value={form.coverLinesText}
                  onChange={(e) => setForm((p) => ({ ...p, coverLinesText: e.target.value }))}
                  placeholder={labels.coverLinesPh}
                  className={inputClass}
                />
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="exp-topics" className={labelClass}>
                    {labels.topicsLabel}
                  </label>
                  <input
                    id="exp-topics"
                    type="text"
                    value={form.topicsText}
                    onChange={(e) => setForm((p) => ({ ...p, topicsText: e.target.value }))}
                    placeholder={labels.topicsPh}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="exp-chapter-title" className={labelClass}>
                    {labels.sectionTitleLabel}
                  </label>
                  <input
                    id="exp-chapter-title"
                    type="text"
                    value={form.chapterTitle}
                    onChange={(e) => setForm((p) => ({ ...p, chapterTitle: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="exp-excerpt" className={labelClass}>
                  {labels.excerptLabel}
                </label>
                <textarea
                  id="exp-excerpt"
                  rows={4}
                  value={form.excerptText}
                  onChange={(e) => setForm((p) => ({ ...p, excerptText: e.target.value }))}
                  placeholder={labels.excerptPh}
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="exp-takeaways" className={labelClass}>
                  {labels.takeawaysLabel}
                </label>
                <textarea
                  id="exp-takeaways"
                  rows={3}
                  value={form.takeawaysText}
                  onChange={(e) => setForm((p) => ({ ...p, takeawaysText: e.target.value }))}
                  placeholder={labels.takeawaysPh}
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="exp-url" className={labelClass}>
                  {labels.externalUrlLabel}
                </label>
                <input
                  id="exp-url"
                  type="url"
                  value={form.externalUrl}
                  onChange={(e) => setForm((p) => ({ ...p, externalUrl: e.target.value }))}
                  placeholder="https://..."
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <footer className={embedded?"pa-record-footer":"flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-line)] px-5 py-3.5 sm:px-7"}>
            <div>
              {editingWork && onDelete && (
                !confirmDelete ? (
                  <button
                    type="button"
                    data-testid="exp-editor-delete"
                    disabled={saving}
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-red-500/35 px-3.5 text-[11.5px] font-semibold text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{labels.deleteBtn}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="exp-editor-delete-confirm"
                    disabled={saving}
                    onClick={handleDelete}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-red-600 px-4 text-[11.5px] font-semibold text-white transition-colors hover:bg-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{labels.deleteConfirmBtn}</span>
                  </button>
                )
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="liquid-glass-pill-btn inline-flex h-9 items-center rounded-full px-4 text-[12px] font-semibold text-[var(--text-ink)]"
              >
                {labels.cancelBtn}
              </button>
              <button
                type="submit"
                data-testid="exp-editor-save"
                disabled={saving}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 text-[12px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(255,72,41,0.5)] transition-[filter,opacity] hover:brightness-110 disabled:opacity-60"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{labels.saveBtn}</span>
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
}
