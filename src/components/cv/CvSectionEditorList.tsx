import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  createCustomSection,
  createEmptyEntry,
  createEntryId,
  duplicateStudioSection,
  moveArrayItem,
  reorderArrayItem,
  type CvSectionFormat,
  type CvStudioSection,
} from '@/src/data/customCv';
import type { CustomCvLocalePack } from '@/src/data/customCvTranslations';

interface CvSectionEditorListProps {
  sections: CvStudioSection[];
  allSourceSections: CvStudioSection[];
  isTranslatedView: boolean;
  manuallyEditedSectionIds: string[];
  labels: CustomCvLocalePack['sectionEditor'];
  commonLabels: {
    moveUp: string;
    moveDown: string;
    removeItem: string;
    manualEditedBadge: string;
  };
  onUpdateSourceSections: (nextSections: CvStudioSection[]) => void;
  onUpdateSectionContent: (
    sectionId: string,
    updater: (sec: CvStudioSection) => CvStudioSection
  ) => void;
}

const SECTION_FORMATS: CvSectionFormat[] = ['paragraph', 'bullets', 'skills', 'entries'];

export default function CvSectionEditorList({
  sections,
  allSourceSections,
  isTranslatedView,
  manuallyEditedSectionIds,
  labels,
  commonLabels,
  onUpdateSourceSections,
  onUpdateSectionContent,
}: CvSectionEditorListProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    sections.forEach((s, idx) => {
      map[s.id] = idx < 3;
    });
    return map;
  });

  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newFormat, setNewFormat] = useState<CvSectionFormat>('entries');

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreateCustomSection = () => {
    const created = createCustomSection(newTitle || 'Research', newFormat);
    onUpdateSourceSections([...allSourceSections, created]);
    setExpandedIds((prev) => ({ ...prev, [created.id]: true }));
    setNewTitle('');
    setNewFormat('entries');
    setAddOpen(false);
  };

  const handleMoveSection = (index: number, direction: -1 | 1) => {
    onUpdateSourceSections(moveArrayItem(allSourceSections, index, direction));
  };

  const handleDropSection = (targetIndex: number) => {
    if (dragIndex !== null && dragIndex !== targetIndex) {
      onUpdateSourceSections(reorderArrayItem(allSourceSections, dragIndex, targetIndex));
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDuplicateSection = (index: number) => {
    const target = allSourceSections[index];
    if (!target) return;
    const dup = duplicateStudioSection(target);
    const next = [...allSourceSections];
    next.splice(index + 1, 0, dup);
    onUpdateSourceSections(next);
    setExpandedIds((prev) => ({ ...prev, [dup.id]: true }));
  };

  const handleDeleteSection = (sectionId: string) => {
    onUpdateSourceSections(allSourceSections.filter((s) => s.id !== sectionId));
  };

  const handleToggleVisible = (sectionId: string) => {
    onUpdateSourceSections(
      allSourceSections.map((s) => (s.id === sectionId ? { ...s, visible: !s.visible } : s))
    );
  };

  const inputClass =
    'w-full rounded-xl border border-black/10 bg-white/80 px-3.5 py-2 text-[13px] text-[var(--text-ink)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] placeholder:text-[var(--text-muted)]/60 transition-colors focus:border-[var(--accent)] focus:bg-white focus:outline-none dark:border-white/12 dark:bg-black/30 dark:focus:bg-black/45';
  const labelClass = 'mb-1 block text-[11px] font-semibold text-[var(--text-muted)]';

  return (
    <div className="space-y-3" data-testid="cv-studio-sections-editor">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/8 pb-3 dark:border-white/10">
        <div>
          <h3 className="text-[14.5px] font-bold tracking-[-0.01em] text-[var(--text-ink)]">
            {labels.title}
          </h3>
          <p className="text-[11px] text-[var(--text-muted)]">{labels.dragHint}</p>
        </div>
        <button
          type="button"
          data-testid="custom-cv-open-add-section"
          onClick={() => setAddOpen((prev) => !prev)}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[var(--accent)]/12 px-3.5 text-[12px] font-semibold text-[var(--accent)] ring-1 ring-[var(--accent)]/35 transition-colors duration-150 hover:bg-[var(--accent)] hover:text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{labels.addSectionBtn}</span>
        </button>
      </div>

      {/* Add Custom Section Inline Creator */}
      {addOpen && (
        <div
          data-testid="custom-cv-add-section-panel"
          className="cv-liquid-subtle space-y-3 rounded-2xl p-4 ring-1 ring-[var(--accent)]/35"
        >
          <h4 className="text-[13px] font-bold text-[var(--text-ink)]">
            {labels.addSectionHeading}
          </h4>
          <div>
            <label htmlFor="new-section-title" className={labelClass}>
              {labels.newSectionTitleLabel}
            </label>
            <input
              id="new-section-title"
              data-testid="custom-cv-new-section-title"
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={labels.newSectionTitlePh}
              className={inputClass}
            />
          </div>

          <div>
            <p className={labelClass}>{labels.newSectionFormatLabel}</p>
            <div className="grid grid-cols-2 gap-1.5">
              {SECTION_FORMATS.map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  data-testid={`custom-cv-new-section-format-${fmt}`}
                  onClick={() => setNewFormat(fmt)}
                  className={`min-h-[38px] rounded-xl px-3 text-left text-[12px] font-semibold transition-colors duration-150 ${
                    newFormat === fmt
                      ? 'bg-[var(--accent)] text-white shadow-sm'
                      : 'border border-black/8 bg-white/75 text-[var(--text-ink)] hover:bg-white dark:border-white/10 dark:bg-white/6 dark:hover:bg-white/12'
                  }`}
                >
                  {labels.formats[fmt]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="h-9 rounded-full border border-black/10 bg-white/75 px-3.5 text-[12px] font-semibold text-[var(--text-ink)] dark:border-white/12 dark:bg-white/8"
            >
              {labels.cancelBtn}
            </button>
            <button
              type="button"
              data-testid="custom-cv-create-section-btn"
              onClick={handleCreateCustomSection}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 text-[12px] font-bold text-white shadow-sm hover:brightness-110"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{labels.createSectionBtn}</span>
            </button>
          </div>
        </div>
      )}

      {sections.map((sec, idx) => {
        const isExpanded = Boolean(expandedIds[sec.id]);
        const isDragTarget = dragOverIndex === idx && dragIndex !== idx;
        const isEditedManually = isTranslatedView && manuallyEditedSectionIds.includes(sec.id);

        return (
          <div
            key={sec.id}
            data-testid={`custom-cv-section-card-${sec.id}`}
            draggable
            onDragStart={() => setDragIndex(idx)}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverIndex(idx);
            }}
            onDrop={(e) => {
              e.preventDefault();
              handleDropSection(idx);
            }}
            onDragEnd={() => {
              setDragIndex(null);
              setDragOverIndex(null);
            }}
            className={`rounded-2xl transition-[border-color,background-color,box-shadow] duration-150 ${
              isDragTarget
                ? 'border border-[var(--accent)] bg-[var(--accent)]/8 shadow-sm'
                : sec.visible
                  ? 'cv-liquid-subtle'
                  : 'border border-dashed border-black/20 bg-white/30 opacity-75 dark:border-white/20 dark:bg-white/[0.02]'
            }`}
          >
            {/* Section Card Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-3.5">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span
                  aria-hidden="true"
                  title={labels.dragHint}
                  className="hidden cursor-grab text-[var(--text-muted)] sm:inline-flex"
                >
                  <GripVertical className="h-4 w-4" />
                </span>

                <input
                  type="text"
                  aria-label={`${labels.renameLabel}: ${sec.title}`}
                  data-testid={`section-title-input-${sec.id}`}
                  value={sec.title}
                  onChange={(e) =>
                    onUpdateSectionContent(sec.id, (prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 text-[13.5px] font-bold text-[var(--text-ink)] transition-colors hover:bg-white/60 focus:border-[var(--accent)] focus:bg-white focus:outline-none dark:hover:bg-white/8 dark:focus:bg-black/40"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {!sec.visible && (
                  <span className="font-ea-mono mr-1 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                    {labels.hiddenTag}
                  </span>
                )}
                {isEditedManually && (
                  <span className="font-ea-mono mr-1 text-[10px] font-semibold text-[var(--accent)]">
                    {commonLabels.manualEditedBadge}
                  </span>
                )}

                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveSection(idx, -1)}
                  data-testid={`section-move-up-${sec.id}`}
                  aria-label={`${commonLabels.moveUp} ${sec.title}`}
                  title={commonLabels.moveUp}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-black/10 bg-white/75 text-[var(--text-ink)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-30 dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8 sm:rounded-lg"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx >= sections.length - 1}
                  onClick={() => handleMoveSection(idx, 1)}
                  data-testid={`section-move-down-${sec.id}`}
                  aria-label={`${commonLabels.moveDown} ${sec.title}`}
                  title={commonLabels.moveDown}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-black/10 bg-white/75 text-[var(--text-ink)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-30 dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8 sm:rounded-lg"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleVisible(sec.id)}
                  data-testid={`section-toggle-visible-${sec.id}`}
                  aria-label={
                    sec.visible
                      ? `${labels.hideSection} ${sec.title}`
                      : `${labels.showSection} ${sec.title}`
                  }
                  title={sec.visible ? labels.hideSection : labels.showSection}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-black/10 bg-white/75 text-[var(--text-ink)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8 sm:rounded-lg"
                >
                  {sec.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => handleDuplicateSection(idx)}
                  data-testid={`section-duplicate-${sec.id}`}
                  aria-label={`${labels.duplicateSection} ${sec.title}`}
                  title={labels.duplicateSection}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-black/10 bg-white/75 text-[var(--text-ink)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8 sm:rounded-lg"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteSection(sec.id)}
                  data-testid={`section-delete-${sec.id}`}
                  aria-label={`${labels.deleteSection} ${sec.title}`}
                  title={labels.deleteSection}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-black/10 bg-white/75 text-[var(--text-muted)] transition-colors duration-150 hover:border-red-500/60 hover:text-red-500 dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8 sm:rounded-lg"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleExpand(sec.id)}
                  data-testid={`section-expand-${sec.id}`}
                  aria-expanded={isExpanded}
                  aria-label={`Toggle ${sec.title}`}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-black/10 bg-white/75 text-[var(--text-ink)] transition-colors duration-150 hover:border-[var(--accent)] dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8 sm:rounded-lg"
                >
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Section Content Body */}
            {isExpanded && (
              <div className="space-y-3 border-t border-[var(--border-line)] px-3.5 py-3.5 sm:px-4">
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>{labels.formats[sec.format]}</span>
                </div>

                {/* Format 1: Paragraph */}
                {sec.format === 'paragraph' && (
                  <textarea
                    rows={3}
                    data-testid={`section-paragraph-input-${sec.id}`}
                    value={sec.text}
                    onChange={(e) =>
                      onUpdateSectionContent(sec.id, (prev) => ({
                        ...prev,
                        text: e.target.value,
                      }))
                    }
                    placeholder={labels.paragraphPh}
                    className={inputClass}
                  />
                )}

                {/* Format 2: Individual Editable & Reorderable Bullets */}
                {sec.format === 'bullets' && (
                  <div className="space-y-2">
                    {sec.bullets.map((bul, bIdx) => (
                      <div key={bul.id} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={bul.text}
                          onChange={(e) =>
                            onUpdateSectionContent(sec.id, (prev) => ({
                              ...prev,
                              bullets: prev.bullets.map((x) =>
                                x.id === bul.id ? { ...x, text: e.target.value } : x
                              ),
                            }))
                          }
                          placeholder={labels.bulletPh}
                          className={inputClass}
                        />
                        <button
                          type="button"
                          disabled={bIdx === 0}
                          onClick={() =>
                            onUpdateSectionContent(sec.id, (prev) => ({
                              ...prev,
                              bullets: moveArrayItem(prev.bullets, bIdx, -1),
                            }))
                          }
                          aria-label={commonLabels.moveUp}
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-black/10 bg-white/75 disabled:opacity-30 dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={bIdx >= sec.bullets.length - 1}
                          onClick={() =>
                            onUpdateSectionContent(sec.id, (prev) => ({
                              ...prev,
                              bullets: moveArrayItem(prev.bullets, bIdx, 1),
                            }))
                          }
                          aria-label={commonLabels.moveDown}
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-black/10 bg-white/75 disabled:opacity-30 dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateSectionContent(sec.id, (prev) => ({
                              ...prev,
                              bullets: prev.bullets.filter((x) => x.id !== bul.id),
                            }))
                          }
                          aria-label={commonLabels.removeItem}
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-black/10 bg-white/75 text-[var(--text-muted)] hover:text-red-500 dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      data-testid={`section-add-bullet-${sec.id}`}
                      onClick={() =>
                        onUpdateSectionContent(sec.id, (prev) => ({
                          ...prev,
                          bullets: [...prev.bullets, { id: createEntryId('bul'), text: '' }],
                        }))
                      }
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-line)] bg-[var(--bg-page)] px-2.5 text-[11.5px] font-semibold text-[var(--text-ink)] hover:border-[var(--accent)]"
                    >
                      <Plus className="h-3 w-3 text-[var(--accent)]" />
                      <span>{labels.addBulletBtn}</span>
                    </button>
                  </div>
                )}

                {/* Format 3: Skills / Category List */}
                {sec.format === 'skills' && (
                  <div className="space-y-2.5">
                    {sec.skillGroups.map((sg, sIdx) => (
                      <div
                        key={sg.id}
                        className="space-y-2 rounded-lg border border-[var(--border-line)] bg-[var(--bg-page)]/55 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-ea-mono text-[10px] font-semibold text-[var(--text-muted)]">
                            #{sIdx + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={sIdx === 0}
                              onClick={() =>
                                onUpdateSectionContent(sec.id, (prev) => ({
                                  ...prev,
                                  skillGroups: moveArrayItem(prev.skillGroups, sIdx, -1),
                                }))
                              }
                              aria-label={commonLabels.moveUp}
                              className="grid h-10 w-10 place-items-center rounded-lg border border-black/10 bg-white/75 disabled:opacity-30 dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={sIdx >= sec.skillGroups.length - 1}
                              onClick={() =>
                                onUpdateSectionContent(sec.id, (prev) => ({
                                  ...prev,
                                  skillGroups: moveArrayItem(prev.skillGroups, sIdx, 1),
                                }))
                              }
                              aria-label={commonLabels.moveDown}
                              className="grid h-10 w-10 place-items-center rounded-lg border border-black/10 bg-white/75 disabled:opacity-30 dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateSectionContent(sec.id, (prev) => ({
                                  ...prev,
                                  skillGroups: prev.skillGroups.filter((x) => x.id !== sg.id),
                                }))
                              }
                              aria-label={commonLabels.removeItem}
                              className="grid h-10 w-10 place-items-center rounded-lg border border-black/10 bg-white/75 text-[var(--text-muted)] hover:text-red-500 dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            type="text"
                            value={sg.category}
                            onChange={(e) =>
                              onUpdateSectionContent(sec.id, (prev) => ({
                                ...prev,
                                skillGroups: prev.skillGroups.map((x) =>
                                  x.id === sg.id ? { ...x, category: e.target.value } : x
                                ),
                              }))
                            }
                            placeholder={labels.skillCategoryPh}
                            className={inputClass}
                          />
                          <input
                            type="text"
                            value={sg.items}
                            onChange={(e) =>
                              onUpdateSectionContent(sec.id, (prev) => ({
                                ...prev,
                                skillGroups: prev.skillGroups.map((x) =>
                                  x.id === sg.id ? { ...x, items: e.target.value } : x
                                ),
                              }))
                            }
                            placeholder={labels.skillItemsPh}
                            className={inputClass}
                          />
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      data-testid={`section-add-skill-${sec.id}`}
                      onClick={() =>
                        onUpdateSectionContent(sec.id, (prev) => ({
                          ...prev,
                          skillGroups: [
                            ...prev.skillGroups,
                            { id: createEntryId('sk'), category: '', items: '' },
                          ],
                        }))
                      }
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-line)] bg-[var(--bg-page)] px-2.5 text-[11.5px] font-semibold text-[var(--text-ink)] hover:border-[var(--accent)]"
                    >
                      <Plus className="h-3 w-3 text-[var(--accent)]" />
                      <span>{labels.addSkillBtn}</span>
                    </button>
                  </div>
                )}

                {/* Format 4: Dated Entries with Reorderable Bullets */}
                {sec.format === 'entries' && (
                  <div className="space-y-3">
                    {sec.entries.map((ent, eIdx) => (
                      <div
                        key={ent.id}
                        data-testid={`section-entry-${sec.id}-${eIdx}`}
                        className="space-y-2.5 rounded-lg border border-[var(--border-line)] bg-[var(--bg-page)]/55 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-ea-mono text-[10px] font-semibold text-[var(--text-muted)]">
                            #{eIdx + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={eIdx === 0}
                              onClick={() =>
                                onUpdateSectionContent(sec.id, (prev) => ({
                                  ...prev,
                                  entries: moveArrayItem(prev.entries, eIdx, -1),
                                }))
                              }
                              aria-label={commonLabels.moveUp}
                              className="grid h-10 w-10 place-items-center rounded-lg border border-black/10 bg-white/75 disabled:opacity-30 dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={eIdx >= sec.entries.length - 1}
                              onClick={() =>
                                onUpdateSectionContent(sec.id, (prev) => ({
                                  ...prev,
                                  entries: moveArrayItem(prev.entries, eIdx, 1),
                                }))
                              }
                              aria-label={commonLabels.moveDown}
                              className="grid h-10 w-10 place-items-center rounded-lg border border-black/10 bg-white/75 disabled:opacity-30 dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateSectionContent(sec.id, (prev) => ({
                                  ...prev,
                                  entries: prev.entries.filter((x) => x.id !== ent.id),
                                }))
                              }
                              aria-label={commonLabels.removeItem}
                              className="grid h-10 w-10 place-items-center rounded-lg border border-black/10 bg-white/75 text-[var(--text-muted)] hover:text-red-500 dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <div>
                            <label className={labelClass}>{labels.entryTitleLabel}</label>
                            <input
                              type="text"
                              data-testid={`entry-title-input-${sec.id}-${eIdx}`}
                              value={ent.title}
                              onChange={(e) =>
                                onUpdateSectionContent(sec.id, (prev) => ({
                                  ...prev,
                                  entries: prev.entries.map((x) =>
                                    x.id === ent.id ? { ...x, title: e.target.value } : x
                                  ),
                                }))
                              }
                              placeholder={labels.entryTitlePh}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>{labels.entryPeriodLabel}</label>
                            <input
                              type="text"
                              data-testid={`entry-period-input-${sec.id}-${eIdx}`}
                              value={ent.period}
                              onChange={(e) =>
                                onUpdateSectionContent(sec.id, (prev) => ({
                                  ...prev,
                                  entries: prev.entries.map((x) =>
                                    x.id === ent.id ? { ...x, period: e.target.value } : x
                                  ),
                                }))
                              }
                              placeholder={labels.entryPeriodPh}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>{labels.entrySubtitleLabel}</label>
                            <input
                              type="text"
                              data-testid={`entry-subtitle-input-${sec.id}-${eIdx}`}
                              value={ent.subtitle}
                              onChange={(e) =>
                                onUpdateSectionContent(sec.id, (prev) => ({
                                  ...prev,
                                  entries: prev.entries.map((x) =>
                                    x.id === ent.id ? { ...x, subtitle: e.target.value } : x
                                  ),
                                }))
                              }
                              placeholder={labels.entrySubtitlePh}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>{labels.entryLinkLabel}</label>
                            <input
                              type="text"
                              value={ent.link}
                              onChange={(e) =>
                                onUpdateSectionContent(sec.id, (prev) => ({
                                  ...prev,
                                  entries: prev.entries.map((x) =>
                                    x.id === ent.id ? { ...x, link: e.target.value } : x
                                  ),
                                }))
                              }
                              placeholder={labels.entryLinkPh}
                              className={inputClass}
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className={labelClass}>{labels.entryDescLabel}</label>
                            <textarea
                              rows={2}
                              value={ent.description}
                              onChange={(e) =>
                                onUpdateSectionContent(sec.id, (prev) => ({
                                  ...prev,
                                  entries: prev.entries.map((x) =>
                                    x.id === ent.id ? { ...x, description: e.target.value } : x
                                  ),
                                }))
                              }
                              placeholder={labels.entryDescPh}
                              className={inputClass}
                            />
                          </div>
                        </div>

                        {/* Nested Individual Editable & Reorderable Bullets per Entry */}
                        <div className="space-y-1.5 border-t border-[var(--border-line)] pt-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                              {labels.entryBulletsLabel}
                            </span>
                            <button
                              type="button"
                              data-testid={`entry-add-bullet-${sec.id}-${eIdx}`}
                              onClick={() =>
                                onUpdateSectionContent(sec.id, (prev) => ({
                                  ...prev,
                                  entries: prev.entries.map((x) =>
                                    x.id === ent.id
                                      ? {
                                          ...x,
                                          bullets: [
                                            ...x.bullets,
                                            { id: createEntryId('eb'), text: '' },
                                          ],
                                        }
                                      : x
                                  ),
                                }))
                              }
                              className="inline-flex h-7 items-center gap-1 rounded border border-[var(--border-line)] bg-[var(--bg-page)] px-2 text-[11px] font-semibold text-[var(--text-ink)] hover:border-[var(--accent)]"
                            >
                              <Plus className="h-3 w-3 text-[var(--accent)]" />
                              <span>{labels.addBulletBtn}</span>
                            </button>
                          </div>

                          {ent.bullets.map((b, bIdx) => (
                            <div key={b.id} className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={b.text}
                                onChange={(e) =>
                                  onUpdateSectionContent(sec.id, (prev) => ({
                                    ...prev,
                                    entries: prev.entries.map((x) =>
                                      x.id === ent.id
                                        ? {
                                            ...x,
                                            bullets: x.bullets.map((bx) =>
                                              bx.id === b.id
                                                ? { ...bx, text: e.target.value }
                                                : bx
                                            ),
                                          }
                                        : x
                                    ),
                                  }))
                                }
                                placeholder={labels.bulletPh}
                                className={inputClass}
                              />
                              <button
                                type="button"
                                disabled={bIdx === 0}
                                onClick={() =>
                                  onUpdateSectionContent(sec.id, (prev) => ({
                                    ...prev,
                                    entries: prev.entries.map((x) =>
                                      x.id === ent.id
                                        ? {
                                            ...x,
                                            bullets: moveArrayItem(x.bullets, bIdx, -1),
                                          }
                                        : x
                                    ),
                                  }))
                                }
                                aria-label={commonLabels.moveUp}
                                className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-black/10 bg-white/75 disabled:opacity-30 dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8"
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                disabled={bIdx >= ent.bullets.length - 1}
                                onClick={() =>
                                  onUpdateSectionContent(sec.id, (prev) => ({
                                    ...prev,
                                    entries: prev.entries.map((x) =>
                                      x.id === ent.id
                                        ? {
                                            ...x,
                                            bullets: moveArrayItem(x.bullets, bIdx, 1),
                                          }
                                        : x
                                    ),
                                  }))
                                }
                                aria-label={commonLabels.moveDown}
                                className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-black/10 bg-white/75 disabled:opacity-30 dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8"
                              >
                                <ArrowDown className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateSectionContent(sec.id, (prev) => ({
                                    ...prev,
                                    entries: prev.entries.map((x) =>
                                      x.id === ent.id
                                        ? {
                                            ...x,
                                            bullets: x.bullets.filter((bx) => bx.id !== b.id),
                                          }
                                        : x
                                    ),
                                  }))
                                }
                                aria-label={commonLabels.removeItem}
                                className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-black/10 bg-white/75 text-[var(--text-muted)] hover:text-red-500 dark:border-white/12 dark:bg-white/[0.06] sm:h-8 sm:w-8"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      data-testid={`section-add-entry-${sec.id}`}
                      onClick={() =>
                        onUpdateSectionContent(sec.id, (prev) => ({
                          ...prev,
                          entries: [...prev.entries, createEmptyEntry()],
                        }))
                      }
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-line)] bg-[var(--bg-page)] px-2.5 text-[11.5px] font-semibold text-[var(--text-ink)] hover:border-[var(--accent)]"
                    >
                      <Plus className="h-3 w-3 text-[var(--accent)]" />
                      <span>{labels.addEntryBtn}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
