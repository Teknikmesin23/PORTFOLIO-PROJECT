import type { SupportedLanguage } from '@/src/utils/portfolio';

export type CvStudioCategoryId = 'ats-no-photo' | 'ats-with-photo' | 'visual';

export const CV_STUDIO_CATEGORIES: readonly CvStudioCategoryId[] = [
  'ats-no-photo',
  'ats-with-photo',
  'visual',
] as const;

export const CV_STUDIO_TEMPLATE_IDS = [
  // Category 1: ATS tanpa foto (Default for online applications)
  'ats-minimal',
  'harvard',
  'calpoly',
  'columbia',
  'editorial',
  // Category 2: ATS dengan foto opsional (Strict linear single-column reading order)
  'ats-photo-classic',
  'ats-photo-compact',
  'ats-photo-profile',
  // Category 3: CV visual (Multi-column, sidebar, editorial, portfolio, academic)
  'visual-two-column',
  'visual-sidebar-skills',
  'visual-editorial',
  'visual-portfolio',
  'visual-academic',
] as const;

export type StudioTemplateId = (typeof CV_STUDIO_TEMPLATE_IDS)[number];

export type CvFontScale = 'compact' | 'normal' | 'large';
export type CvSpacingScale = 'tight' | 'normal' | 'relaxed';
export type CvMarginPreset = 'narrow' | 'normal' | 'wide';

export type CvTemplateFontFamily = 'sans' | 'serif' | 'editorial-pair';
export type CvTemplateHeaderStyle =
  | 'centered'
  | 'left'
  | 'uppercase'
  | 'editorial'
  | 'banner'
  | 'split';
export type CvPhotoPosition =
  | 'none'
  | 'top-right'
  | 'top-left'
  | 'sidebar-top'
  | 'banner-right';

export interface CvStudioTemplatePreset {
  id: StudioTemplateId;
  category: CvStudioCategoryId;
  columns: 1 | 2;
  twoColumnStyle?: 'split' | 'tinted-sidebar';
  fontFamily: CvTemplateFontFamily;
  headerStyle: CvTemplateHeaderStyle;
  supportsPhoto: boolean;
  photoPosition: CvPhotoPosition;
  supportsAccent: boolean;
  defaultAccent: string;
  defaultFontScale: CvFontScale;
  defaultSpacingScale: CvSpacingScale;
  defaultMarginPreset: CvMarginPreset;
  badgeText: Record<SupportedLanguage, string>;
  name: Record<SupportedLanguage, string>;
  styleTag: Record<SupportedLanguage, string>;
  difference: Record<SupportedLanguage, string>;
}

export const DEFAULT_CV_STUDIO_TEMPLATE_ID: StudioTemplateId = 'editorial';

export const ACCENT_SWATCHES = [
  { id: 'vermilion', hex: '#e23d20', label: 'Vermilion' },
  { id: 'ink', hex: '#141414', label: 'Obsidian' },
  { id: 'navy', hex: '#1e3a5f', label: 'Executive Navy' },
  { id: 'teal', hex: '#0d7377', label: 'Engineering Teal' },
  { id: 'cobalt', hex: '#1d4ed8', label: 'Academic Blue' },
  { id: 'forest', hex: '#166534', label: 'Pine' },
  { id: 'burgundy', hex: '#881337', label: 'Burgundy' },
] as const;

export const CV_STUDIO_CATEGORY_META: Record<
  CvStudioCategoryId,
  {
    title: Record<SupportedLanguage, string>;
    subtitle: Record<SupportedLanguage, string>;
    badge: Record<SupportedLanguage, string>;
  }
> = {
  'ats-no-photo': {
    title: {
      en: 'ATS Without Photo',
      id: 'ATS Tanpa Foto',
      'zh-CN': '无照片 ATS 模板',
      ja: '写真なし ATS テンプレート',
      ko: '사진 없는 ATS 템플릿',
      ru: 'ATS без фото',
    },
    subtitle: {
      en: 'Recommended default for online portals: single-column linear order and clean machine-readable text.',
      id: 'Pilihan awal untuk lamaran online: satu kolom, urutan teks linear, dan tipografi bersih.',
      'zh-CN': '网申首选：单栏线性排版与清晰的机器可读文本结构。',
      ja: 'オンライン応募の基本推奨：1カラムの直線的な読み順と明確なタイポグラフィ。',
      ko: '온라인 지원 기본 권장: 단일 컬럼 선형 읽기 순서와 깔끔한 타이포그래피.',
      ru: 'Базовый выбор для онлайн-откликов: одна колонка и линейный порядок чтения.',
    },
    badge: {
      en: 'ATS Standard · No Photo',
      id: 'ATS Standar · Tanpa Foto',
      'zh-CN': 'ATS 标准 · 无照片',
      ja: 'ATS標準・写真なし',
      ko: 'ATS 표준 · 사진 없음',
      ru: 'ATS Стандарт · Без фото',
    },
  },
  'ats-with-photo': {
    title: {
      en: 'ATS With Optional Photo',
      id: 'ATS dengan Foto Opsional',
      'zh-CN': '可选照片 ATS 模板',
      ja: '任意写真付き ATS テンプレート',
      ko: '선택적 사진 포함 ATS 템플릿',
      ru: 'ATS с опциональным фото',
    },
    subtitle: {
      en: 'Single-column ATS flow with an optional top-header photo that you can hide or remove anytime.',
      id: 'Urutan baca teks tetap satu kolom linear dengan posisi foto opsional di header yang bisa disembunyikan.',
      'zh-CN': '保持单栏正文阅读顺序，页眉可选放置个人照片并支持随时隐藏。',
      ja: 'テキストの読み順を崩さずヘッダーに任意写真を配置（非表示切替可能）。',
      ko: '텍스트 읽기 순서를 해치지 않으면서 헤더에 선택적으로 사진을 배치합니다.',
      ru: 'Линейный одноколоночный порядок чтения с опциональным фото в шапке.',
    },
    badge: {
      en: 'ATS · Optional Photo',
      id: 'ATS · Foto Opsional',
      'zh-CN': 'ATS · 可选照片',
      ja: 'ATS・写真任意',
      ko: 'ATS · 사진 선택',
      ru: 'ATS · Опциональное фото',
    },
  },
  visual: {
    title: {
      en: 'Visual CV Layouts',
      id: 'CV Visual',
      'zh-CN': '视觉版式简历',
      ja: 'ビジュアル CV レイアウト',
      ko: '비주얼 CV 레이아웃',
      ru: 'Визуальные резюме',
    },
    subtitle: {
      en: 'Structured 2-column, sidebar, editorial, portfolio, and academic layouts for direct sharing.',
      id: 'Tata letak dua kolom, sidebar keahlian, editorial, portfolio, dan akademik dengan hierarki visual kuat.',
      'zh-CN': '双栏、侧边栏技能、杂志编辑、作品集及学术风格的精细视觉版式。',
      ja: '2カラム・スキルサイドバー・エディトリアル・ポートフォリオ・学術向けレイアウト。',
      ko: '2컬럼, 스킬 사이드바, 에디토리얼, 포트폴리오 및 학술용 시각 레이아웃.',
      ru: 'Двухколоночные, с боковой панелью, редакционные, портфолио и академические макеты.',
    },
    badge: {
      en: 'Visual CV Layout',
      id: 'Desain CV Visual',
      'zh-CN': '视觉设计版式',
      ja: 'ビジュアルレイアウト',
      ko: '비주얼 레이아웃',
      ru: 'Визуальный дизайн',
    },
  },
};

function makeNames(en: string, id: string, zh?: string, ja?: string, ko?: string, ru?: string) {
  return {
    en,
    id,
    'zh-CN': zh ?? en,
    ja: ja ?? en,
    ko: ko ?? en,
    ru: ru ?? en,
  };
}

export const CV_STUDIO_TEMPLATES: Record<StudioTemplateId, CvStudioTemplatePreset> = {
  'ats-minimal': {
    id: 'ats-minimal',
    category: 'ats-no-photo',
    columns: 1,
    fontFamily: 'sans',
    headerStyle: 'left',
    supportsPhoto: false,
    photoPosition: 'none',
    supportsAccent: false,
    defaultAccent: '#141414',
    defaultFontScale: 'normal',
    defaultSpacingScale: 'normal',
    defaultMarginPreset: 'normal',
    badgeText: makeNames('ATS Minimalist', 'ATS Minimalis', '极简 ATS', 'ミニマル ATS', '미니멀 ATS', 'Минимализм ATS'),
    name: makeNames('Minimalist ATS', 'Minimalis ATS', '极简 ATS', 'ミニマル ATS', '미니멀 ATS', 'Минималист ATS'),
    styleTag: makeNames(
      'Single Column · Pure Monochrome',
      'Satu Kolom · Tipografi Polos',
      '单栏 · 纯净黑白排版',
      '1カラム・純粋モノクロ',
      '단일 컬럼 · 순수 모노크롬',
      'Одна колонка · Монохром'
    ),
    difference: makeNames(
      'Stripped-back hierarchy with hairline rules and generous breathing room for high-volume ATS parsers.',
      'Hierarki bersih monokrom dengan garis tipis agar pemindaian sistem ATS berjalan maksimal.',
      '极简无干扰结构，高可读性单栏排版，专为网申系统打造。',
      '装飾を抑えたシンプルな単一カラムで、ATS解析に最適化されています。',
      '군더더기 없는 깔끔한 흑백 단컬럼 구조로 ATS 파싱에 최적화되었습니다.',
      'Чистая монохромная иерархия без лишних рамок для любых ATS-систем.'
    ),
  },
  harvard: {
    id: 'harvard',
    category: 'ats-no-photo',
    columns: 1,
    fontFamily: 'serif',
    headerStyle: 'centered',
    supportsPhoto: false,
    photoPosition: 'none',
    supportsAccent: false,
    defaultAccent: '#141414',
    defaultFontScale: 'normal',
    defaultSpacingScale: 'normal',
    defaultMarginPreset: 'normal',
    badgeText: makeNames('ATS Classic Serif', 'ATS Klasik Serif', '经典衬线 ATS', 'クラシック ATS', '클래식 ATS', 'Классика ATS'),
    name: makeNames('Harvard Classic', 'Klasik (Harvard)', '哈佛经典', 'ハーバード・クラシック', '하버드 클래식', 'Гарвард Классик'),
    styleTag: makeNames(
      'Centered Serif · Academic Classic',
      'Serif Rata Tengah · Klasik',
      '居中衬线 · 经典学术',
      '中央揃えセリフ・定番',
      '중앙 정렬 세리프 · 클래식',
      'Антиква по центру'
    ),
    difference: makeNames(
      'Timeless centered serif header paired with disciplined horizontal section rules.',
      'Tipografi serif klasik dengan header rata tengah dan garis pembatas tegas.',
      '经典居中衬线标题配合规范水平分割线，适合商科与学术申请。',
      '伝統的な中央揃えセリフ体の見出しと明確な罫線を採用。',
      '전통적인 중앙 정렬 세리프 헤더와 깔끔한 가로 구분선 구성입니다.',
      'Классическая антиква с выравниванием шапки по центру.'
    ),
  },
  calpoly: {
    id: 'calpoly',
    category: 'ats-no-photo',
    columns: 1,
    fontFamily: 'sans',
    headerStyle: 'uppercase',
    supportsPhoto: false,
    photoPosition: 'none',
    supportsAccent: false,
    defaultAccent: '#141414',
    defaultFontScale: 'normal',
    defaultSpacingScale: 'normal',
    defaultMarginPreset: 'normal',
    badgeText: makeNames('ATS Engineering', 'ATS Teknik', '工程技术 ATS', 'エンジニアリング ATS', '엔지니어링 ATS', 'Инженерный ATS'),
    name: makeNames('Cal Poly Engineering', 'Teknik (Cal Poly)', '工程技术规范', '工学テクニカル', '엔지니어링 테크', 'Инженерный'),
    styleTag: makeNames(
      'Uppercase Header · Bold Dividers',
      'Header Kapital · Teknis Tegas',
      '大写姓名栏 · 粗细分隔线',
      '大文字ヘッダー・太線構成',
      '대문자 헤더 · 강조 구분선',
      'Заглавный заголовок'
    ),
    difference: makeNames(
      'Crisp uppercase candidate name and bold structural rules built for engineering & R&D applications.',
      'Header nama huruf kapital yang tegas untuk peran teknik, manufaktur, dan riset terapan.',
      '醒目的大写姓名抬头与扎实线条，突出工科、研发与项目能力。',
      '工学・研究開発職向けの力強い大文字ヘッダーと構造化されたセクション。',
      '공학 및 R&D 지원에 적합한 대문자 이름 헤더와 선명한 섹션 구분선입니다.',
      'Четкий инженерный стиль с выразительным заголовком и строгими линиями.'
    ),
  },
  columbia: {
    id: 'columbia',
    category: 'ats-no-photo',
    columns: 1,
    fontFamily: 'sans',
    headerStyle: 'left',
    supportsPhoto: false,
    photoPosition: 'none',
    supportsAccent: true,
    defaultAccent: '#1e3a5f',
    defaultFontScale: 'normal',
    defaultSpacingScale: 'relaxed',
    defaultMarginPreset: 'normal',
    badgeText: makeNames('ATS Experience-First', 'ATS Pengalaman Utama', '履历优先 ATS', '実務重視 ATS', '경력 중심 ATS', 'ATS Опыт в фокусе'),
    name: makeNames('Columbia Professional', 'Pengalaman Utama (Columbia)', '哥伦比亚职场', '実務中心プロフェッショナル', '경력 중심 프로페셔널', 'Коламбия Профи'),
    styleTag: makeNames(
      'Left Sans · Experience Priority',
      'Sans Rata Kiri · Fokus Pengalaman',
      '左对齐无衬线 · 突出经历',
      '左揃えサンセリフ・実務優先',
      '좌측 정렬 산세리프 · 경력 우선',
      'Акцент на опыте работы'
    ),
    difference: makeNames(
      'Executive left-aligned sans typography with generous entry spacing to spotlight work history.',
      'Tipografi sans bersih dengan jarak antar entri lapang yang menonjolkan riwayat pengalaman.',
      '现代职场无衬线排版与宽松行距，清晰凸显工作经验与职责成果。',
      '余白を活かしたモダンなサンセリフ体で職務経歴を際立たせます。',
      '여유로운 항목 간격과 모던한 산세리프로 실무 경력을 돋보이게 합니다.',
      'Современный деловой стиль с просторным интервалом для блоков опыта.'
    ),
  },
  editorial: {
    id: 'editorial',
    category: 'ats-no-photo',
    columns: 1,
    fontFamily: 'sans',
    headerStyle: 'editorial',
    supportsPhoto: false,
    photoPosition: 'none',
    supportsAccent: true,
    defaultAccent: '#e23d20',
    defaultFontScale: 'normal',
    defaultSpacingScale: 'normal',
    defaultMarginPreset: 'normal',
    badgeText: makeNames('ATS Editorial Accent', 'ATS Aksen Editorial', '现代编辑 ATS', 'エディトリアル ATS', '에디토리얼 ATS', 'Редакционный ATS'),
    name: makeNames('Editorial ATS', 'Editorial ATS', '现代编辑 ATS', 'エディトリアル ATS', '에디토리얼 ATS', 'Редакционный ATS'),
    styleTag: makeNames(
      'Single Column · Refined Accent Line',
      'Satu Kolom · Garis Aksen Halus',
      '单栏 · 精致顶部强调线',
      '1カラム・洗練アクセント',
      '단일 컬럼 · 세련된 포인트 라인',
      'Одна колонка · Акцентная линия'
    ),
    difference: makeNames(
      'Clean single-column ATS architecture pairing neutral prose with a subtle top accent stripe.',
      'Struktur ATS satu kolom yang memadukan keterbacaan tinggi dengan aksen warna profesional.',
      '兼顾高解析度与现代辨识度，保留单栏阅读顺序并支持自定义强调色。',
      '単一カラムのATS互換性を保ちつつ、控えめなカラーアクセントを添えます。',
      '단일 컬럼 ATS 호환성을 유지하면서 세련된 상단 포인트 컬러를 적용합니다.',
      'Одноколоночный ATS-формат с аккуратным верхним акцентом.'
    ),
  },

  // Category 2: ATS with optional photo
  'ats-photo-classic': {
    id: 'ats-photo-classic',
    category: 'ats-with-photo',
    columns: 1,
    fontFamily: 'serif',
    headerStyle: 'split',
    supportsPhoto: true,
    photoPosition: 'top-right',
    supportsAccent: true,
    defaultAccent: '#1c1c1c',
    defaultFontScale: 'normal',
    defaultSpacingScale: 'normal',
    defaultMarginPreset: 'normal',
    badgeText: makeNames('ATS · Optional Photo', 'ATS · Foto Opsional', 'ATS · 可选照片', 'ATS・任意写真', 'ATS · 선택 사진', 'ATS · Фото'),
    name: makeNames('Classic with Photo', 'Klasik dengan Foto', '经典照片版', 'クラシック（写真付き）', '클래식 (사진 포함)', 'Классика с фото'),
    styleTag: makeNames(
      'Top-Right Portrait · Linear ATS Body',
      'Foto Kanan Atas · Alur Teks Linear',
      '右上角头像 · 单栏线性正文',
      '右上写真・直線ATS本文',
      '우측 상단 사진 · 선형 본문',
      'Фото справа сверху · ATS-текст'
    ),
    difference: makeNames(
      'Pairs classic serif headings with a clean top-right headshot that leaves single-column reading untouched.',
      'Judul serif klasik dengan foto rapi di kanan atas tanpa memutus urutan baca satu kolom.',
      '右上角证件照不打断主栏从上到下的线性解析顺序，可随时隐藏照片。',
      '右上の証明写真と1カラム線形本文を両立し、読み順を崩しません。',
      '우측 상단 증명사진을 깔끔하게 배치하면서 단일 컬럼 읽기 순서를 유지합니다.',
      'Классический серфиный стиль с портретом справа вверху и линейным текстом.'
    ),
  },
  'ats-photo-compact': {
    id: 'ats-photo-compact',
    category: 'ats-with-photo',
    columns: 1,
    fontFamily: 'sans',
    headerStyle: 'left',
    supportsPhoto: true,
    photoPosition: 'top-left',
    supportsAccent: true,
    defaultAccent: '#0d7377',
    defaultFontScale: 'compact',
    defaultSpacingScale: 'tight',
    defaultMarginPreset: 'narrow',
    badgeText: makeNames('ATS · Compact Photo', 'ATS · Foto Ringkas', 'ATS · 紧凑页眉', 'ATS・コンパクト写真', 'ATS · 콤팩트 사진', 'ATS · Компактное фото'),
    name: makeNames('Compact Header', 'Header Ringkas', '紧凑信息栏', 'コンパクトヘッダー', '콤팩트 헤더', 'Компактный заголовок'),
    styleTag: makeNames(
      'Top-Left Avatar · Space-Efficient ATS',
      'Foto Kiri Header · Padat & Rapi',
      '左上角紧凑头像 · 高信息密度',
      '左上写真・高密度ATS',
      '좌측 상단 사진 · 고밀도 1페이지',
      'Фото слева · Компактный макет'
    ),
    difference: makeNames(
      'Tucks a small optional portrait beside contact details to save vertical room for 1-page applications.',
      'Menempatkan foto ringkas di samping identitas agar isi CV muat padat dalam 1–2 halaman.',
      '紧凑的抬头高度非常适合希望将丰富经历浓缩为一页的高效求职。',
      '連絡先横に省スペースで写真を配置し、1枚に収めやすい設計です。',
      '연락처 옆에 작은 사진을 배치해 한 페이지에 핵심 경력을 꽉 채우기 좋습니다.',
      'Компактная шапка с фото слева экономит место для основного текста.'
    ),
  },
  'ats-photo-profile': {
    id: 'ats-photo-profile',
    category: 'ats-with-photo',
    columns: 1,
    fontFamily: 'sans',
    headerStyle: 'banner',
    supportsPhoto: true,
    photoPosition: 'top-right',
    supportsAccent: true,
    defaultAccent: '#1e3a5f',
    defaultFontScale: 'normal',
    defaultSpacingScale: 'normal',
    defaultMarginPreset: 'normal',
    badgeText: makeNames('ATS · Profile Header', 'ATS · Profil Profesional', 'ATS · 专业档案', 'ATS・プロファイル', 'ATS · 프로페셔널 프로필', 'ATS · Профиль'),
    name: makeNames('Professional Profile', 'Profil Profesional', '专业档案版', 'プロフェッショナル・プロフィール', '프로페셔널 프로필', 'Профессиональный профиль'),
    styleTag: makeNames(
      'Tinted Top Identity · Linear Flow',
      'Header Berbingkai · Satu Kolom',
      '浅色抬头横幅 · 线性正文',
      'フレームヘッダー・直線構成',
      '프로필 상단 바 · 선형 본문',
      'Выделенная шапка · Линейный текст'
    ),
    difference: makeNames(
      'Framed executive header with accent border and optional photo above clean single-column sections.',
      'Area identitas profesional dengan bingkai halus di atas susunan bagian satu kolom standar ATS.',
      '带有柔和底色的个人档案抬头，既体面大方又保留标准 ATS 线性结构。',
      '落ち着いたアクセントバー付きヘッダーと完全1カラム本文の組み合わせ。',
      '은은한 포인트 헤더와 직선형 ATS 섹션 구성이 조화를 이룹니다.',
      'Четкий деловой заголовок с опциональным фото над одноколоночным текстом.'
    ),
  },

  // Category 3: CV Visual
  'visual-two-column': {
    id: 'visual-two-column',
    category: 'visual',
    columns: 2,
    twoColumnStyle: 'split',
    fontFamily: 'sans',
    headerStyle: 'left',
    supportsPhoto: true,
    photoPosition: 'top-right',
    supportsAccent: true,
    defaultAccent: '#1e3a5f',
    defaultFontScale: 'normal',
    defaultSpacingScale: 'normal',
    defaultMarginPreset: 'normal',
    badgeText: makeNames('Visual · Two-Column', 'CV Visual · Dua Kolom', '视觉双栏', 'ビジュアル・2カラム', '비주얼 · 2컬럼', 'Визуальный · 2 колонки'),
    name: makeNames('Two-Column Modern', 'Dua Kolom', '现代双栏', 'モダン2カラム', '모던 2컬럼', 'Две колонки'),
    styleTag: makeNames(
      'Balanced Split Grid · Clean Alignment',
      'Grid Dua Kolom Seimbang',
      '平衡左右双栏 · 清晰对齐',
      'バランス2カラム設計',
      '균형 잡힌 좌우 2단 분할',
      'Сбалансированная сетка'
    ),
    difference: makeNames(
      'Places Skills, Languages, and Certifications cleanly in a narrower left rail beside primary experience.',
      'Menata Keahlian, Bahasa, dan Sertifikasi di kolom kiri samping agar pengalaman utama lebih lapang.',
      '主栏展示工作与教育经历，左侧窄栏收纳技能、语言与证书，版面清爽。',
      '左列にスキルや資格、右列に職歴・学歴を配置して一覧性を高めます。',
      '좌측 좁은 열에 역량과 어학, 우측 주열에 경력과 프로젝트를 배치합니다.',
      'Навыки и языки вынесены в левую колонку рядом с основным опытом.'
    ),
  },
  'visual-sidebar-skills': {
    id: 'visual-sidebar-skills',
    category: 'visual',
    columns: 2,
    twoColumnStyle: 'tinted-sidebar',
    fontFamily: 'sans',
    headerStyle: 'split',
    supportsPhoto: true,
    photoPosition: 'sidebar-top',
    supportsAccent: true,
    defaultAccent: '#0d7377',
    defaultFontScale: 'normal',
    defaultSpacingScale: 'normal',
    defaultMarginPreset: 'narrow',
    badgeText: makeNames('Visual · Skills Sidebar', 'CV Visual · Sidebar Keahlian', '视觉侧边栏', 'ビジュアル・サイドバー', '비주얼 · 사이드바', 'Визуальный · Сайдбар'),
    name: makeNames('Skills Sidebar', 'Sidebar Keahlian', '侧边技能栏', 'スキルサイドバー', '스킬 사이드바', 'Боковая панель навыков'),
    styleTag: makeNames(
      'Tinted Left Sidebar · Photo & Skills',
      'Panel Samping Berwarna · Keahlian',
      '浅色左侧边栏 · 头像与技能',
      'カラーサイドバー・スキル強調',
      '컬러 사이드바 · 역량 중심',
      'Тонированная боковая панель'
    ),
    difference: makeNames(
      'Dedicated full-height tinted sidebar anchoring portrait, contact info, and technical stack.',
      'Panel sisi kiri berwarna lembut untuk menampung foto, kontak, serta daftar keahlian dan bahasa.',
      '整高浅色侧边栏整合个人头像、联系方式及核心技能模块，视觉层次分明。',
      '全面カラーサイドバーに写真・連絡先・スキルを整理したデザイン。',
      '전체 높이 컬러 사이드바에 사진, 연락처, 핵심 기술 스택을 한눈에 정리합니다.',
      'Полновысотная боковая панель с фото, контактами и стеком навыков.'
    ),
  },
  'visual-editorial': {
    id: 'visual-editorial',
    category: 'visual',
    columns: 2,
    twoColumnStyle: 'split',
    fontFamily: 'editorial-pair',
    headerStyle: 'editorial',
    supportsPhoto: true,
    photoPosition: 'top-right',
    supportsAccent: true,
    defaultAccent: '#e23d20',
    defaultFontScale: 'normal',
    defaultSpacingScale: 'relaxed',
    defaultMarginPreset: 'normal',
    badgeText: makeNames('Visual · Editorial', 'CV Visual · Editorial', '视觉杂志编辑', 'ビジュアル・エディトリアル', '비주얼 · 에디토리얼', 'Визуальный · Редакционный'),
    name: makeNames('Editorial Studio', 'Editorial', '编辑画报风', 'エディトリアル', '에디토리얼', 'Редакционный'),
    styleTag: makeNames(
      'Serif Display + Sans · Magazine Rules',
      'Judul Serif + Isi Sans · Editorial',
      '衬线大标题配无衬线正文',
      'セリフ見出し×サンセリフ本文',
      '세리프 제목 + 산세리프 본문',
      'Журнальная типографика'
    ),
    difference: makeNames(
      'Architectural pairing of editorial serif headings with crisp sans prose and asymmetric accent dividers.',
      'Perpaduan judul serif bergaya majalah dengan isi sans modern dan garis pembatas editorial.',
      '杂志级衬线标题搭配清晰无衬线正文与精致分割线，适合设计与管理岗。',
      '雑誌のような洗練されたセリフ見出しと軽やかな本文のコントラスト。',
      '매거진 감성의 세리프 제목과 선명한 산세리프 본문이 어우러진 레이아웃입니다.',
      'Выразительная пара антиквенных заголовков и современного гротеска.'
    ),
  },
  'visual-portfolio': {
    id: 'visual-portfolio',
    category: 'visual',
    columns: 2,
    twoColumnStyle: 'split',
    fontFamily: 'sans',
    headerStyle: 'banner',
    supportsPhoto: true,
    photoPosition: 'banner-right',
    supportsAccent: true,
    defaultAccent: '#1d4ed8',
    defaultFontScale: 'normal',
    defaultSpacingScale: 'normal',
    defaultMarginPreset: 'normal',
    badgeText: makeNames('Visual · Portfolio', 'CV Visual · Portfolio', '视觉作品集', 'ビジュアル・ポートフォリオ', '비주얼 · 포트폴리오', 'Визуальный · Портфолио'),
    name: makeNames('Portfolio Showcase', 'Portfolio', '创意作品集', 'ポートフォリオ', '포트폴리오 쇼케이스', 'Портфолио'),
    styleTag: makeNames(
      'Bold Header Band · Project Emphasis',
      'Header Banner Tegas · Sorotan Karya',
      '高对比横幅页眉 · 突出项目作品',
      '強調バナー・プロジェクト重視',
      '강조 배너 헤더 · 프로젝트 중심',
      'Акцентная шапка · Проекты'
    ),
    difference: makeNames(
      'High-contrast colored header banner showcasing role positioning, optional portrait, and links cleanly.',
      'Header banner berwarna berkarakter yang menonjolkan profil diri, foto opsional, dan tautan karya.',
      '醒目彩色顶部横幅展现职业定位与作品链接，适合产品、工程与创意展示。',
      '存在感のあるカラーバナーヘッダーで役割と作品リンクを印象づけます。',
      '강렬한 상단 배너 헤더로 직무 포지셔닝과 포트폴리오 링크를 돋보이게 합니다.',
      'Контрастная цветная шапка, акцентирующая роль, фото и ссылки на проекты.'
    ),
  },
  'visual-academic': {
    id: 'visual-academic',
    category: 'visual',
    columns: 1,
    fontFamily: 'serif',
    headerStyle: 'editorial',
    supportsPhoto: true,
    photoPosition: 'top-right',
    supportsAccent: true,
    defaultAccent: '#881337',
    defaultFontScale: 'normal',
    defaultSpacingScale: 'relaxed',
    defaultMarginPreset: 'wide',
    badgeText: makeNames('Visual · Academic', 'CV Visual · Akademik', '视觉学术研究', 'ビジュアル・学術研究', '비주얼 · 아카데믹', 'Визуальный · Академический'),
    name: makeNames('Academic & Research', 'Akademik', '学术研究版', 'アカデミック・研究', '아카데믹 · 연구', 'Академический'),
    styleTag: makeNames(
      'Scholarly Serif · Wide Margins & Accents',
      'Serif Akademik · Margin Lapang',
      '学术衬线 · 宽边距与研究结构',
      '学術セリフ・ゆったり余白',
      '학술용 세리프 · 넉넉한 여백',
      'Академическая антиква · Широкие поля'
    ),
    difference: makeNames(
      'Scholarly monograph proportions designed for research CVs, publications, fellowships, and grad school.',
      'Proporsi monograf akademis untuk CV riset, publikasi ilmiah, beasiswa, dan lamaran pascasarjana.',
      '专为科研履历、论文发表与研究生申请打造的宽边距学术衬线排版。',
      '研究職・論文実績・大学院出願向けの格調高いワイドマージン構成。',
      '연구 실적, 논문 목록, 대학원 및 펠로우십 지원에 맞춘 학술용 레이아웃입니다.',
      'Академические пропорции для научных резюме, публикаций и грантов.'
    ),
  },
};

export function getStudioTemplatePreset(id: string | undefined | null): CvStudioTemplatePreset {
  if (id && id in CV_STUDIO_TEMPLATES) {
    return CV_STUDIO_TEMPLATES[id as StudioTemplateId];
  }
  return CV_STUDIO_TEMPLATES[DEFAULT_CV_STUDIO_TEMPLATE_ID];
}

export function getTemplatesByCategory(
  category: CvStudioCategoryId
): CvStudioTemplatePreset[] {
  return CV_STUDIO_TEMPLATE_IDS.map((id) => CV_STUDIO_TEMPLATES[id]).filter(
    (tpl) => tpl.category === category
  );
}
