import type { SupportedLanguage, WorkItem } from '@/src/utils/portfolio';

export const EXPERIENCE_RECORDS_STORAGE_KEY = 'daffa_portfolio_experience_records_v1';
export const EXPERIENCE_RECORDS_TABLE = 'experience_records';

export interface ExperienceBookPalette {
  id: string;
  label: string;
  cover: string;
  spine: string;
  type: string;
}

export const EXPERIENCE_BOOK_PALETTES: ExperienceBookPalette[] = [
  { id: 'obsidian', label: 'Obsidian', cover: '#22242a', spine: '#121318', type: '#f4f0e8' },
  { id: 'navy', label: 'Midnight Navy', cover: '#1e2a3b', spine: '#111927', type: '#f2efe7' },
  { id: 'plum', label: 'Deep Plum', cover: '#2f2738', spine: '#1d1624', type: '#f3efe9' },
  { id: 'forest', label: 'Forest Slate', cover: '#20302b', spine: '#111c19', type: '#f2efe8' },
  { id: 'espresso', label: 'Warm Espresso', cover: '#332823', spine: '#1d1613', type: '#f5efe6' },
  { id: 'graphite', label: 'Graphite Steel', cover: '#2e343d', spine: '#1b1f26', type: '#f4f1ea' },
];

export interface ExperienceRecordInput {
  id?: string;
  title: string;
  publisher: string;
  label: string;
  year: string;
  subtitle: string;
  coverLinesText: string;
  author: string;
  coverColor: string;
  spineColor: string;
  textColor: string;
  topicsText: string;
  chapterTitle: string;
  excerptText: string;
  takeawaysText: string;
  externalUrl: string;
  category: 'Monographs' | 'Essays';
}

export interface ExperienceRecordStore {
  overrides: Record<string, WorkItem>;
  deletedIds: string[];
}

export interface ExperienceRecordValidationResult {
  valid: boolean;
  error?: string;
}

export function sanitizeBookExternalUrl(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function sanitizeHexColor(raw: string, fallback: string): string {
  const trimmed = raw.trim();
  return /^#[0-9a-f]{6}$/i.test(trimmed) ? trimmed : fallback;
}

export function splitCleanLines(raw: string, maxItems = 20): string[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, maxItems);
}

export function splitTopics(raw: string): string[] {
  return raw
    .split(/[,·\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 10);
}

export function validateExperienceRecordInput(
  input: ExperienceRecordInput
): ExperienceRecordValidationResult {
  if (input.title.trim().length < 2) {
    return { valid: false, error: 'Title must be at least 2 characters.' };
  }
  if (input.subtitle.trim().length < 2) {
    return { valid: false, error: 'Description is required.' };
  }
  if (input.externalUrl.trim().length > 0 && !sanitizeBookExternalUrl(input.externalUrl)) {
    return { valid: false, error: 'External link must start with https:// or http://.' };
  }
  return { valid: true };
}

function generateExperienceId(): string {
  const slug = Math.random().toString(36).slice(2, 8);
  return `exp-${Date.now().toString(36)}-${slug}`;
}

export function buildWorkItemFromInput(input: ExperienceRecordInput): WorkItem {
  const title = input.title.trim();
  const subtitle = input.subtitle.trim();
  const publisher = input.publisher.trim();
  const label = input.label.trim() || 'Experience Record';
  const year = input.year.trim();
  const author = input.author.trim() || 'Daffa Zain';
  const rawCoverLines = splitCleanLines(input.coverLinesText, 4);
  const coverLines =
    rawCoverLines.length > 0
      ? rawCoverLines
      : title
          .toUpperCase()
          .split(/\s+/)
          .slice(0, 4);
  const topics = splitTopics(input.topicsText);
  const paragraphs = splitCleanLines(input.excerptText, 24);
  const takeaways = splitCleanLines(input.takeawaysText, 12);
  const externalUrl = sanitizeBookExternalUrl(input.externalUrl);

  return {
    id: input.id && input.id.trim().length > 0 ? input.id.trim() : generateExperienceId(),
    category: input.category === 'Essays' ? 'Essays' : 'Monographs',
    year: year || undefined,
    label,
    title,
    subtitle,
    coverLines,
    topics,
    art: 'path',
    colors: {
      cover: sanitizeHexColor(input.coverColor, '#22242a'),
      spine: sanitizeHexColor(input.spineColor, '#121318'),
      type: sanitizeHexColor(input.textColor, '#f4f0e8'),
    },
    publisher,
    chapter: author,
    chapterTitle: input.chapterTitle.trim() || label,
    excerpt: paragraphs[0] ?? subtitle,
    extendedExcerpt: paragraphs.length > 1 ? paragraphs.slice(1) : [],
    takeaways,
    externalUrl,
  };
}

export function workItemToEditorInput(work?: WorkItem | null): ExperienceRecordInput {
  if (!work) {
    const preset = EXPERIENCE_BOOK_PALETTES[0];
    return {
      title: '',
      publisher: '',
      label: 'Experience Record',
      year: String(new Date().getFullYear()),
      subtitle: '',
      coverLinesText: '',
      author: 'Daffa Zain',
      coverColor: preset.cover,
      spineColor: preset.spine,
      textColor: preset.type,
      topicsText: '',
      chapterTitle: 'Overview',
      excerptText: '',
      takeawaysText: '',
      externalUrl: '',
      category: 'Monographs',
    };
  }

  const allParagraphs = [work.excerpt, ...work.extendedExcerpt]
    .map((p) => p.trim())
    .filter(Boolean);
  const uniqueParagraphs = allParagraphs.filter(
    (p, idx) => idx === 0 || p !== allParagraphs[idx - 1]
  );

  return {
    id: work.id,
    title: work.title,
    publisher: work.publisher,
    label: work.label,
    year: work.year ?? '',
    subtitle: work.subtitle,
    coverLinesText: work.coverLines.join('\n'),
    author: work.chapter && work.chapter.length <= 28 ? work.chapter : 'Daffa Zain',
    coverColor: work.colors.cover,
    spineColor: work.colors.spine,
    textColor: work.colors.type,
    topicsText: work.topics.join(', '),
    chapterTitle: work.chapterTitle,
    excerptText: uniqueParagraphs.join('\n\n'),
    takeawaysText: work.takeaways.join('\n'),
    externalUrl: work.externalUrl ?? '',
    category: work.category === 'Essays' ? 'Essays' : 'Monographs',
  };
}

export function mergeExperienceRecords(
  baseWorks: WorkItem[],
  store: ExperienceRecordStore
): { merged: WorkItem[]; overriddenIds: Set<string> } {
  const deletedSet = new Set(store.deletedIds);
  const overriddenIds = new Set<string>();
  const result: WorkItem[] = [];
  const seenIds = new Set<string>();

  for (const work of baseWorks) {
    if (work.category !== 'Monographs' && work.category !== 'Essays') continue;
    if (deletedSet.has(work.id)) continue;
    seenIds.add(work.id);
    const override = store.overrides[work.id];
    if (override) {
      overriddenIds.add(work.id);
      result.push(override);
    } else {
      result.push(work);
    }
  }

  for (const [id, item] of Object.entries(store.overrides)) {
    if (deletedSet.has(id) || seenIds.has(id)) continue;
    overriddenIds.add(id);
    result.push(item);
  }

  return { merged: result, overriddenIds };
}

function getStorage(explicitStorage?: Storage): Storage | null {
  if (explicitStorage) return explicitStorage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

export function loadLocalExperienceStore(explicitStorage?: Storage): ExperienceRecordStore {
  const storage = getStorage(explicitStorage);
  if (!storage) return { overrides: {}, deletedIds: [] };
  try {
    const raw = storage.getItem(EXPERIENCE_RECORDS_STORAGE_KEY);
    if (!raw) return { overrides: {}, deletedIds: [] };
    const parsed = JSON.parse(raw) as Partial<ExperienceRecordStore>;
    const overrides: Record<string, WorkItem> = {};
    if (parsed.overrides && typeof parsed.overrides === 'object') {
      for (const [key, value] of Object.entries(parsed.overrides)) {
        if (value && typeof value === 'object' && typeof value.title === 'string') {
          overrides[key] = value as WorkItem;
        }
      }
    }
    const deletedIds = Array.isArray(parsed.deletedIds)
      ? parsed.deletedIds.filter((id): id is string => typeof id === 'string')
      : [];
    return { overrides, deletedIds };
  } catch {
    return { overrides: {}, deletedIds: [] };
  }
}

export function saveLocalExperienceStore(
  store: ExperienceRecordStore,
  explicitStorage?: Storage
): void {
  const storage = getStorage(explicitStorage);
  if (!storage) return;
  try {
    storage.setItem(EXPERIENCE_RECORDS_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore quota errors
  }
}

let experienceTableMissing = false;

export async function fetchExperienceRecordsFromSupabase(): Promise<ExperienceRecordStore | null> {
  if (experienceTableMissing) return null;
  const { getSupabaseClient } = await import('@/src/utils/supabaseComments');
  const client = getSupabaseClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from(EXPERIENCE_RECORDS_TABLE)
      .select('id, is_deleted, payload')
      .limit(100);
    if (error) {
      const code = String((error as { code?: string }).code ?? '');
      const msg = String(error.message ?? '').toLowerCase();
      if (code === '42P01' || code === 'PGRST205' || msg.includes('not find') || msg.includes('does not exist')) {
        experienceTableMissing = true;
      }
      return null;
    }
    if (!Array.isArray(data)) return null;

    const overrides: Record<string, WorkItem> = {};
    const deletedIds: string[] = [];
    for (const row of data) {
      const id = typeof row.id === 'string' ? row.id : '';
      if (!id) continue;
      if (row.is_deleted === true) {
        deletedIds.push(id);
      } else if (row.payload && typeof row.payload === 'object') {
        const candidate = row.payload as WorkItem;
        if (typeof candidate.title === 'string' && candidate.title.trim()) {
          overrides[id] = { ...candidate, id };
        }
      }
    }
    return { overrides, deletedIds };
  } catch {
    return null;
  }
}

export async function upsertExperienceRecordInSupabase(
  work: WorkItem
): Promise<'synced' | 'local-only'> {
  const { getSupabaseClient } = await import('@/src/utils/supabaseComments');
  const client = getSupabaseClient();
  if (!client) return 'local-only';
  try {
    const { error } = await client.from(EXPERIENCE_RECORDS_TABLE).upsert(
      {
        id: work.id,
        is_deleted: false,
        payload: work,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    return error ? 'local-only' : 'synced';
  } catch {
    return 'local-only';
  }
}

export async function deleteExperienceRecordInSupabase(
  id: string
): Promise<'synced' | 'local-only'> {
  const { getSupabaseClient } = await import('@/src/utils/supabaseComments');
  const client = getSupabaseClient();
  if (!client) return 'local-only';
  try {
    const { error } = await client.from(EXPERIENCE_RECORDS_TABLE).upsert(
      {
        id,
        is_deleted: true,
        payload: {},
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    return error ? 'local-only' : 'synced';
  } catch {
    return 'local-only';
  }
}

export interface ExperienceAdminLabels {
  addBook: string;
  editBook: string;
  modalAddTitle: string;
  modalEditTitle: string;
  subtitleHint: string;
  titleLabel: string;
  titlePh: string;
  publisherLabel: string;
  publisherPh: string;
  labelBadgeLabel: string;
  labelBadgePh: string;
  yearLabel: string;
  authorLabel: string;
  coverLinesLabel: string;
  coverLinesPh: string;
  paletteLabel: string;
  descriptionLabel: string;
  descriptionPh: string;
  topicsLabel: string;
  topicsPh: string;
  sectionTitleLabel: string;
  excerptLabel: string;
  excerptPh: string;
  takeawaysLabel: string;
  takeawaysPh: string;
  externalUrlLabel: string;
  saveBtn: string;
  cancelBtn: string;
  deleteBtn: string;
  deleteConfirmBtn: string;
  savedSynced: string;
  savedLocal: string;
  deletedNotice: string;
  previewLabel: string;
  filterAriaLabel: string;
}

const EXPERIENCE_ADMIN_LABELS: Record<SupportedLanguage, ExperienceAdminLabels> = {
  en: {
    addBook: 'Add Book',
    editBook: 'Edit',
    modalAddTitle: 'Add Experience Book',
    modalEditTitle: 'Edit Experience Book',
    subtitleHint: 'Plain luxury hardcover edition — update cover lines, details, and notes.',
    titleLabel: 'Book Title',
    titlePh: 'e.g. Refinery Piping Inspection Log',
    publisherLabel: 'Organization / Publisher',
    publisherPh: 'e.g. PT Kilang Pertamina Internasional',
    labelBadgeLabel: 'Top Spine / Cover Label',
    labelBadgePh: 'e.g. Industrial Internship',
    yearLabel: 'Year',
    authorLabel: 'Author Mark',
    coverLinesLabel: 'Cover Title Lines (max 4 lines)',
    coverLinesPh: 'REFINERY\nPIPING\nINSPECTION',
    paletteLabel: 'Hardcover Color',
    descriptionLabel: 'Short Description',
    descriptionPh: 'Concise overview displayed beside the book cover.',
    topicsLabel: 'Topics (comma-separated)',
    topicsPh: 'Piping, Inspection, Layout',
    sectionTitleLabel: 'Reader Heading',
    excerptLabel: 'Full Details / Paragraphs (one paragraph per line)',
    excerptPh: 'Write full experience details here...',
    takeawaysLabel: 'Key Highlights (one per line)',
    takeawaysPh: 'Highlight 1\nHighlight 2',
    externalUrlLabel: 'Optional Reference Link (https://...)',
    saveBtn: 'Save Book',
    cancelBtn: 'Cancel',
    deleteBtn: 'Delete Book',
    deleteConfirmBtn: 'Confirm Delete',
    savedSynced: 'Saved & synced.',
    savedLocal: 'Saved locally in this browser.',
    deletedNotice: 'Book removed.',
    previewLabel: 'Cover Preview',
    filterAriaLabel: 'Filter publications, experience, and project development by group',
  },
  id: {
    addBook: 'Tambah Buku',
    editBook: 'Edit',
    modalAddTitle: 'Tambah Buku Pengalaman',
    modalEditTitle: 'Edit Buku Pengalaman',
    subtitleHint: 'Edisi sampul keras polos mewah — ubah judul sampul, deskripsi, dan catatan.',
    titleLabel: 'Judul Buku',
    titlePh: 'mis. Laporan Inspeksi Perpipaan Kilang',
    publisherLabel: 'Instansi / Organisasi',
    publisherPh: 'mis. PT Kilang Pertamina Internasional',
    labelBadgeLabel: 'Label Sampul Atas',
    labelBadgePh: 'mis. Magang Industri',
    yearLabel: 'Tahun',
    authorLabel: 'Nama Penulis di Sampul',
    coverLinesLabel: 'Baris Judul Sampul (maks. 4 baris)',
    coverLinesPh: 'INSPEKSI\nPERPIPAAN\nKILANG',
    paletteLabel: 'Warna Sampul Polos',
    descriptionLabel: 'Deskripsi Singkat',
    descriptionPh: 'Ringkasan singkat yang tampil di samping buku.',
    topicsLabel: 'Topik (pisahkan dengan koma)',
    topicsPh: 'Perpipaan, Inspeksi, Tata Letak',
    sectionTitleLabel: 'Judul Bagian Reader',
    excerptLabel: 'Deskripsi Lengkap / Paragraf (pisahkan per baris)',
    excerptPh: 'Tuliskan rincian lengkap pengalaman di sini...',
    takeawaysLabel: 'Poin Utama (satu per baris)',
    takeawaysPh: 'Poin utama 1\nPoin utama 2',
    externalUrlLabel: 'Tautan Referensi Opsional (https://...)',
    saveBtn: 'Simpan Buku',
    cancelBtn: 'Batal',
    deleteBtn: 'Hapus Buku',
    deleteConfirmBtn: 'Konfirmasi Hapus',
    savedSynced: 'Tersimpan & tersinkron.',
    savedLocal: 'Tersimpan di browser ini.',
    deletedNotice: 'Buku dihapus.',
    previewLabel: 'Pratinjau Sampul',
    filterAriaLabel: 'Filter publikasi, pengalaman, dan proyek berdasarkan kategori',
  },
  'zh-CN': {
    addBook: '添加书籍',
    editBook: '编辑',
    modalAddTitle: '新增经历书籍',
    modalEditTitle: '编辑经历书籍',
    subtitleHint: '极简素色精装封面——自定义标题、描述与详细记录。',
    titleLabel: '书名标题',
    titlePh: '例如：炼厂管道检测记录',
    publisherLabel: '机构 / 出版方',
    publisherPh: '例如：印尼国家石油炼厂',
    labelBadgeLabel: '封面顶部标签',
    labelBadgePh: '例如：工业实习',
    yearLabel: '年份',
    authorLabel: '封面署名',
    coverLinesLabel: '封面标题行（最多 4 行）',
    coverLinesPh: 'REFINERY\nPIPING\nLOG',
    paletteLabel: '硬壳封面配色',
    descriptionLabel: '简短描述',
    descriptionPh: '显示在书封右侧的简要说明。',
    topicsLabel: '主题关键词（逗号分隔）',
    topicsPh: '管道, 检测, 布局',
    sectionTitleLabel: '阅读器小标题',
    excerptLabel: '详细内容（每行一段）',
    excerptPh: '在此填写完整经历说明...',
    takeawaysLabel: '核心要点（每行一条）',
    takeawaysPh: '要点 1\n要点 2',
    externalUrlLabel: '可选外部链接 (https://...)',
    saveBtn: '保存书籍',
    cancelBtn: '取消',
    deleteBtn: '删除书籍',
    deleteConfirmBtn: '确认删除',
    savedSynced: '已保存并同步。',
    savedLocal: '已保存在当前浏览器。',
    deletedNotice: '书籍已移除。',
    previewLabel: '封面预览',
    filterAriaLabel: '按类别筛选论文、经历与项目',
  },
  ja: {
    addBook: '書籍を追加',
    editBook: '編集',
    modalAddTitle: '経験ブックを追加',
    modalEditTitle: '経験ブックを編集',
    subtitleHint: '無地ハードカバー仕様 — 表紙タイトル・説明・詳細を編集できます。',
    titleLabel: 'タイトル',
    titlePh: '例：製油所配管点検記録',
    publisherLabel: '所属・発行元',
    publisherPh: '例：PT Kilang Pertamina Internasional',
    labelBadgeLabel: '表紙上部ラベル',
    labelBadgePh: '例：実務インターンシップ',
    yearLabel: '年',
    authorLabel: '著者表記',
    coverLinesLabel: '表紙タイトル行（最大 4 行）',
    coverLinesPh: 'PIPING\nINSPECTION\nRECORD',
    paletteLabel: 'ハードカバー色',
    descriptionLabel: '概要',
    descriptionPh: '表紙の横に表示される短い説明。',
    topicsLabel: 'トピック（カンマ区切り）',
    topicsPh: '配管, 点検, レイアウト',
    sectionTitleLabel: '詳細見出し',
    excerptLabel: '本文段落（1行につき1段落）',
    excerptPh: '経験の詳細を入力してください...',
    takeawaysLabel: '主なポイント（1行に1項目）',
    takeawaysPh: 'ポイント 1\nポイント 2',
    externalUrlLabel: '任意の参照リンク (https://...)',
    saveBtn: '保存',
    cancelBtn: 'キャンセル',
    deleteBtn: '削除',
    deleteConfirmBtn: '削除を確定',
    savedSynced: '保存・同期しました。',
    savedLocal: 'このブラウザに保存しました。',
    deletedNotice: '書籍を削除しました。',
    previewLabel: '表紙プレビュー',
    filterAriaLabel: '研究論文・経験・プロジェクトを分類で絞り込み',
  },
  ko: {
    addBook: '도서 추가',
    editBook: '편집',
    modalAddTitle: '경험 도서 추가',
    modalEditTitle: '경험 도서 편집',
    subtitleHint: '무지 양장본 커버 — 표지 문구, 설명, 상세 기록을 수정할 수 있습니다.',
    titleLabel: '도서 제목',
    titlePh: '예: 정유공장 배관 점검 기록',
    publisherLabel: '기관 / 출판사',
    publisherPh: '예: PT Kilang Pertamina Internasional',
    labelBadgeLabel: '표지 상단 라벨',
    labelBadgePh: '예: 산업 인턴십',
    yearLabel: '연도',
    authorLabel: '표지 저자 표기',
    coverLinesLabel: '표지 제목 줄 (최대 4줄)',
    coverLinesPh: 'PIPING\nINSPECTION\nRECORD',
    paletteLabel: '하드커버 색상',
    descriptionLabel: '간단한 설명',
    descriptionPh: '표지 옆에 표시되는 요약 설명입니다.',
    topicsLabel: '주제 (쉼표로 구분)',
    topicsPh: '배관, 점검, 레이아웃',
    sectionTitleLabel: '상세 제목',
    excerptLabel: '상세 본문 (한 줄에 한 단락)',
    excerptPh: '세부 경험 내용을 입력하세요...',
    takeawaysLabel: '핵심 요약 (한 줄에 한 항목)',
    takeawaysPh: '핵심 1\n핵심 2',
    externalUrlLabel: '선택적 외부 링크 (https://...)',
    saveBtn: '저장',
    cancelBtn: '취소',
    deleteBtn: '삭제',
    deleteConfirmBtn: '삭제 확인',
    savedSynced: '저장 및 동기화되었습니다.',
    savedLocal: '이 브라우저에 저장되었습니다.',
    deletedNotice: '도서가 삭제되었습니다.',
    previewLabel: '표지 미리보기',
    filterAriaLabel: '그룹별로 논문, 경험 및 프로젝트 필터링',
  },
  ru: {
    addBook: 'Добавить книгу',
    editBook: 'Изменить',
    modalAddTitle: 'Новая книга опыта',
    modalEditTitle: 'Редактировать книгу опыта',
    subtitleHint: 'Минималистичная твёрдая обложка — редактируйте заголовок, описание и детали.',
    titleLabel: 'Название книги',
    titlePh: 'напр. Журнал инспекции трубопроводов',
    publisherLabel: 'Организация / издатель',
    publisherPh: 'напр. PT Kilang Pertamina Internasional',
    labelBadgeLabel: 'Верхняя подпись на обложке',
    labelBadgePh: 'напр. Производственная практика',
    yearLabel: 'Год',
    authorLabel: 'Автор на обложке',
    coverLinesLabel: 'Строки на обложке (макс. 4)',
    coverLinesPh: 'PIPING\nINSPECTION\nRECORD',
    paletteLabel: 'Цвет обложки',
    descriptionLabel: 'Краткое описание',
    descriptionPh: 'Краткий обзор рядом с книгой.',
    topicsLabel: 'Темы (через запятую)',
    topicsPh: 'Трубопроводы, Инспекция, Схемы',
    sectionTitleLabel: 'Заголовок раздела',
    excerptLabel: 'Подробный текст (абзац на строку)',
    excerptPh: 'Опишите опыт подробно...',
    takeawaysLabel: 'Ключевые пункты (по одному на строку)',
    takeawaysPh: 'Пункт 1\nПункт 2',
    externalUrlLabel: 'Внешняя ссылка (необязательно, https://...)',
    saveBtn: 'Сохранить',
    cancelBtn: 'Отмена',
    deleteBtn: 'Удалить',
    deleteConfirmBtn: 'Подтвердить удаление',
    savedSynced: 'Сохранено и синхронизировано.',
    savedLocal: 'Сохранено в этом браузере.',
    deletedNotice: 'Книга удалена.',
    previewLabel: 'Превью обложки',
    filterAriaLabel: 'Фильтр публикаций, опыта и проектов по группам',
  },
};

export function getExperienceAdminLabels(language: SupportedLanguage): ExperienceAdminLabels {
  return EXPERIENCE_ADMIN_LABELS[language] ?? EXPERIENCE_ADMIN_LABELS.en;
}
