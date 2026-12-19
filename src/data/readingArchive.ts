import type { BerkshireDocumentFormat } from '@/src/utils/berkshire';
import type { SupportedLanguage } from '@/src/utils/portfolio';

export type ArchiveCategory =
  | 'all'
  | 'books'
  | 'journal'
  | 'berkshire'
  | 'essays'
  | 'notes'
  | 'documents';

export interface ArchiveStaticDocument {
  id: string;
  code: string;
  year: string;
  category: Exclude<ArchiveCategory, 'all' | 'berkshire'>;
  title: string;
  source: string;
  fileName: string;
  url: string;
  formatLabel: string;
}

export interface FooterMicroLabels {
  indexHeading: string;
  archiveHeading: string;
  certsCta: string;
  writeCta: string;
  backToTop: string;
  copyEmail: string;
  copiedEmail: string;
  subscribe: string;
  subscribed: string;
  repinAria: string;
  newsletterPlaceholder: string;
  privacyTitle: string;
  privacySubtitle: string;
  privacyParagraphs: [string, string];
  termsTitle: string;
  termsSubtitle: string;
  termsParagraphs: [string, string];
}

export interface ProjectModalLabels {
  inspectLive: string;
  modalKicker: string;
  desktop: string;
  tablet: string;
  mobile: string;
  openNewTab: string;
  previous: string;
  next: string;
  embedHint: string;
}

export interface ArchiveStrings {
  menuLabel: string;
  menuAriaLabel: string;
  closeMenuAria: string;
  languageLabel: string;
  themeLabel: string;
  lightMode: string;
  darkMode: string;
  backToTopNameAria: string;
  sectionKicker: string;
  sectionTitle: string;
  sectionSubtitle: string;
  searchPlaceholder: string;
  clearSearch: string;
  emptyTitle: string;
  emptyReset: string;
  categories: Record<ArchiveCategory, string>;
  countSuffix: string;
  berkshireTitlePrefix: string;
  berkshireAuthor: string;
  berkshireOfficialNote: string;
  berkshireOfficialRange: (count: number) => string;
  berkshireShowAll: (count: number) => string;
  berkshireShowFewer: string;
  berkshireReadOriginal: string;
  berkshireOfficialPdf: string;
  berkshireOfficialIndex: string;
  berkshireEmbedNote: string;
  berkshireAuthorLabel: string;
  berkshireLoading: string;
  berkshireOpenPdfMobile: string;
  berkshireFallbackTitle: string;
  berkshireFallbackBody: string;
  berkshirePrev: string;
  berkshireNext: string;
  berkshireFiscalYear: string;
  berkshireLetterDate: string;
  berkshireFormat: string;
  berkshireSourceFile: string;
  openDocument: string;
  readNote: string;
  footer: FooterMicroLabels;
  projectModal: ProjectModalLabels;
}

export const BERKSHIRE_OFFICIAL_INDEX_URL = 'https://www.berkshirehathaway.com/letters/letters.html';

export const ARCHIVE_CATEGORY_ORDER: ArchiveCategory[] = [
  'all',
  'books',
  'journal',
  'berkshire',
  'essays',
  'notes',
  'documents',
];

export const ESSAY_ARCHIVE_CATEGORY: Record<string, 'essays' | 'notes'> = {
  'architecture-of-unclaimed-time': 'essays',
  'friction-as-a-design-ally': 'essays',
  'against-performative-output': 'notes',
  'grammar-of-attention': 'notes',
  'typewriters-and-second-drafts': 'essays',
};

export const ARCHIVE_STATIC_DOCUMENTS: ArchiveStaticDocument[] = [
  {
    id: 'doc-polimesin-cnc-h13',
    code: 'JRN-01',
    year: '2026',
    category: 'journal',
    title:
      'Predictive modeling of surface roughness and resultant force in CNC turning of AISI H13 using optimized artificial neural networks',
    source: 'Jurnal Polimesin · SINTA 2',
    fileName: 'viewFile/7558/5776',
    url: 'https://e-jurnal.pnl.ac.id/polimesin/article/viewFile/7558/5776',
    formatLabel: 'PDF',
  },
  {
    id: 'doc-jrm-pca-kmeans',
    code: 'JRN-02',
    year: '2025',
    category: 'journal',
    title:
      'Clustering-Based Analysis of Fuel Efficiency and Emissions in Automotive Data Using PCA and K-Means',
    source: 'Jurnal Rekayasa Mesin · SINTA 3',
    fileName: '10.32497/jrm.v20i2.6709',
    url: 'https://doi.org/10.32497/jrm.v20i2.6709',
    formatLabel: 'DOI',
  },
  {
    id: 'doc-jrm-sinta3-pdf',
    code: 'REF-01',
    year: '2025',
    category: 'documents',
    title: 'Jurnal Rekayasa Mesin — SINTA 3 Publication Record',
    source: 'Politeknik Negeri Semarang',
    fileName: 'Sinta_3_JRM_b2a57d2d.pdf',
    url: '/assets/aistudio/Sinta_3_JRM_b2a57d2d.pdf',
    formatLabel: 'PDF',
  },
  {
    id: 'doc-umy-grace-pub',
    code: 'REF-02',
    year: '2024',
    category: 'documents',
    title: 'Pendampingan Publikasi UMY Grace — Ananda Nur Daffa Zain',
    source: 'Universitas Muhammadiyah Yogyakarta',
    fileName: 'Pendampingan_Publikasi_UMY_Grace_-_Ananda_Nur_Daffa_Zain_7096b662.pdf',
    url: '/assets/aistudio/Pendampingan_Publikasi_UMY_Grace_-_Ananda_Nur_Daffa_Zain_7096b662.pdf',
    formatLabel: 'PDF',
  },
  {
    id: 'doc-materials-cert',
    code: 'REF-03',
    year: '2024',
    category: 'documents',
    title: 'Structure and Properties of Materials — Certificate Record',
    source: 'Mechanical Engineering, Universitas Muhammadiyah Yogyakarta',
    fileName: 'Sertifikat-Ananda_Nur_Daffa_Zain__890c2af5.pdf',
    url: '/assets/aistudio/Sertifikat-Ananda_Nur_Daffa_Zain__890c2af5.pdf',
    formatLabel: 'PDF',
  },
];

const ARCHIVE_STRINGS: Record<SupportedLanguage, ArchiveStrings> = {
  en: {
    menuLabel: 'Reading & Notes Archive',
    menuAriaLabel: 'Site navigation menu',
    closeMenuAria: 'Close navigation menu',
    languageLabel: 'Language',
    themeLabel: 'Theme',
    lightMode: 'Light',
    darkMode: 'Dark',
    backToTopNameAria: 'Back to top of page',
    sectionKicker: '06 · Curated Index & Source Shelf',
    sectionTitle: 'Reading & Notes Archive',
    sectionSubtitle:
      'Static client-side archive of published articles, official Berkshire Hathaway shareholder letters, engineering essays, personal notes, and reference documents.',
    searchPlaceholder: 'Search titles, authors, years, filenames...',
    clearSearch: 'Clear',
    emptyTitle: 'No archive entries match your current filter.',
    emptyReset: 'Reset filters',
    categories: {
      all: 'All',
      books: 'Books / E-books',
      journal: 'Journal Articles',
      berkshire: 'Berkshire Letters',
      essays: 'Articles & Essays',
      notes: 'Personal Notes',
      documents: 'Documents & References',
    },
    countSuffix: 'entries',
    berkshireTitlePrefix: 'Berkshire Hathaway Shareholder Letter',
    berkshireAuthor: 'Warren E. Buffett',
    berkshireOfficialNote: 'Official Berkshire Hathaway archive links (English original).',
    berkshireOfficialRange: (count) => `1977–2024 · ${count} official letters`,
    berkshireShowAll: (count) => `Show all ${count} letters`,
    berkshireShowFewer: 'Show fewer',
    berkshireReadOriginal: 'Read Original Letter',
    berkshireOfficialPdf: 'Official PDF',
    berkshireOfficialIndex: 'Official Index',
    berkshireEmbedNote:
      'Loaded through the secure portfolio reader proxy in original English for desktop and mobile viewing.',
    berkshireAuthorLabel: 'Author',
    berkshireLoading: 'Connecting to official Berkshire archive…',
    berkshireOpenPdfMobile: 'Open PDF Fullscreen',
    berkshireFallbackTitle: 'Inline preview unavailable',
    berkshireFallbackBody:
      'You can still read this official Berkshire Hathaway shareholder letter directly in a new tab on desktop or mobile.',
    berkshirePrev: 'Previous Letter',
    berkshireNext: 'Next Letter',
    berkshireFiscalYear: 'Fiscal Year',
    berkshireLetterDate: 'Letter Date',
    berkshireFormat: 'Format',
    berkshireSourceFile: 'File',
    openDocument: 'Open',
    readNote: 'Read',
    footer: {
      indexHeading: 'index',
      archiveHeading: 'archive',
      certsCta: 'certs.',
      writeCta: 'write.',
      backToTop: 'Back to top',
      copyEmail: 'Copy email',
      copiedEmail: 'copied',
      subscribe: 'Subscribe',
      subscribed: 'subscribed',
      repinAria: 'Re-pin to tear a new paper edge',
      newsletterPlaceholder: 'your@email.com',
      privacyTitle: 'Privacy & Correspondence',
      privacySubtitle: 'Colophon · Portfolio Record',
      privacyParagraphs: [
        'This portfolio runs statically in your browser and stores only your language and theme selection locally, with no tracking cookies or external accounts.',
        'Messages sent to zaindaffa2005@gmail.com are used strictly for engineering opportunities, project collaborations, and academic correspondence.',
      ],
      termsTitle: 'Editorial & Academic Attribution',
      termsSubtitle: 'Colophon · Portfolio Record',
      termsParagraphs: [
        'Portfolio layout, notes, and project documentation © 2026 Ananda Nur Daffa Zain.',
        'Published papers and Berkshire Hathaway shareholder letters link directly to their original official hosts.',
      ],
    },
    projectModal: {
      inspectLive: 'Inspect Live',
      modalKicker: 'Live Project Preview',
      desktop: 'Desktop',
      tablet: 'Tablet',
      mobile: 'Mobile',
      openNewTab: 'Open Live Site',
      previous: 'Previous',
      next: 'Next',
      embedHint: 'Interactive preview framed inside the portfolio. Open in a new tab for full-screen navigation.',
    },
  },
  id: {
    menuLabel: 'Arsip Bacaan & Catatan',
    menuAriaLabel: 'Menu navigasi situs',
    closeMenuAria: 'Tutup menu navigasi',
    languageLabel: 'Bahasa',
    themeLabel: 'Tema',
    lightMode: 'Terang',
    darkMode: 'Gelap',
    backToTopNameAria: 'Kembali ke awal halaman',
    sectionKicker: '06 · Indeks Bacaan & Sumber Resmi',
    sectionTitle: 'Arsip Bacaan & Catatan',
    sectionSubtitle:
      'Arsip statis di browser yang memuat artikel jurnal, surat pemegang saham Berkshire Hathaway resmi, artikel & esai, catatan pribadi, serta dokumen referensi.',
    searchPlaceholder: 'Cari judul, penulis, tahun, nama file...',
    clearSearch: 'Hapus',
    emptyTitle: 'Tidak ada entri arsip yang cocok dengan filter saat ini.',
    emptyReset: 'Reset filter',
    categories: {
      all: 'Semua',
      books: 'Buku / E-book',
      journal: 'Artikel Jurnal',
      berkshire: 'Surat Berkshire',
      essays: 'Artikel & Esai',
      notes: 'Catatan Pribadi',
      documents: 'Dokumen & Referensi',
    },
    countSuffix: 'entri',
    berkshireTitlePrefix: 'Surat Pemegang Saham Berkshire Hathaway',
    berkshireAuthor: 'Warren E. Buffett',
    berkshireOfficialNote: 'Tautan langsung ke arsip resmi Berkshire Hathaway (bahasa Inggris asli).',
    berkshireOfficialRange: (count) => `1977–2024 · ${count} surat resmi`,
    berkshireShowAll: (count) => `Tampilkan semua ${count} surat`,
    berkshireShowFewer: 'Tampilkan lebih sedikit',
    berkshireReadOriginal: 'Baca Surat Asli',
    berkshireOfficialPdf: 'PDF Resmi',
    berkshireOfficialIndex: 'Indeks Resmi',
    berkshireEmbedNote:
      'Dimuat melalui proxy pembaca portofolio yang aman dalam bahasa Inggris asli agar dapat dibuka lancar di laptop maupun ponsel.',
    berkshireAuthorLabel: 'Penulis',
    berkshireLoading: 'Menghubungkan ke arsip resmi Berkshire…',
    berkshireOpenPdfMobile: 'Buka PDF Layar Penuh',
    berkshireFallbackTitle: 'Pratinjau langsung tidak tersedia',
    berkshireFallbackBody:
      'Anda tetap dapat membuka surat pemegang saham resmi Berkshire Hathaway ini di tab baru pada laptop atau ponsel.',
    berkshirePrev: 'Surat Sebelumnya',
    berkshireNext: 'Surat Berikutnya',
    berkshireFiscalYear: 'Tahun Fiskal',
    berkshireLetterDate: 'Tanggal Surat',
    berkshireFormat: 'Format',
    berkshireSourceFile: 'Berkas',
    openDocument: 'Buka',
    readNote: 'Baca',
    footer: {
      indexHeading: 'indeks',
      archiveHeading: 'arsip',
      certsCta: 'sertifikat.',
      writeCta: 'tulis.',
      backToTop: 'Kembali ke atas',
      copyEmail: 'Salin email',
      copiedEmail: 'tersalin',
      subscribe: 'Langganan',
      subscribed: 'terdaftar',
      repinAria: 'Pasang ulang pin untuk tepi kertas baru',
      newsletterPlaceholder: 'email@anda.com',
      privacyTitle: 'Privasi & Korespondensi',
      privacySubtitle: 'Kolofon · Catatan Portofolio',
      privacyParagraphs: [
        'Portofolio ini berjalan statis di browser dan hanya menyimpan pilihan bahasa serta tema secara lokal tanpa cookie pelacak.',
        'Pesan yang dikirim ke zaindaffa2005@gmail.com digunakan khusus untuk peluang teknik, kolaborasi proyek, dan korespondensi akademik.',
      ],
      termsTitle: 'Atribusi Editorial & Akademik',
      termsSubtitle: 'Kolofon · Catatan Portofolio',
      termsParagraphs: [
        'Konten portofolio, catatan, dan dokumentasi proyek © 2026 Ananda Nur Daffa Zain.',
        'Artikel jurnal ilmiah dan surat pemegang saham Berkshire Hathaway merujuk langsung ke situs resmi penerbitnya.',
      ],
    },
    projectModal: {
      inspectLive: 'Pratinjau Langsung',
      modalKicker: 'Pratinjau Situs Proyek',
      desktop: 'Desktop',
      tablet: 'Tablet',
      mobile: 'Ponsel',
      openNewTab: 'Buka Situs Asli',
      previous: 'Sebelumnya',
      next: 'Berikutnya',
      embedHint: 'Pratinjau interaktif langsung di dalam portofolio. Buka di tab baru untuk navigasi layar penuh.',
    },
  },
  'zh-CN': {
    menuLabel: '阅读与笔记档案',
    menuAriaLabel: '网站导航菜单',
    closeMenuAria: '关闭导航菜单',
    languageLabel: '语言',
    themeLabel: '主题',
    lightMode: '浅色',
    darkMode: '深色',
    backToTopNameAria: '返回页面顶部',
    sectionKicker: '06 · 阅读索引与官方资料',
    sectionTitle: '阅读与笔记档案',
    sectionSubtitle:
      '纯浏览器端静态档案，收录学术论文、伯克希尔·哈撒韦官方致股东信、工程文章与随笔、个人笔记及参考文档。',
    searchPlaceholder: '搜索标题、作者、年份、文件名...',
    clearSearch: '清除',
    emptyTitle: '当前筛选条件下没有匹配的档案条目。',
    emptyReset: '重置筛选',
    categories: {
      all: '全部',
      books: '书籍 / 电子书',
      journal: '期刊论文',
      berkshire: '伯克希尔股东信',
      essays: '文章与随笔',
      notes: '个人笔记',
      documents: '文档与参考',
    },
    countSuffix: '条记录',
    berkshireTitlePrefix: '伯克希尔·哈撒韦致股东信',
    berkshireAuthor: 'Warren E. Buffett',
    berkshireOfficialNote: '直连伯克希尔·哈撒韦官方档案（英文原文）。',
    berkshireOfficialRange: (count) => `1977–2024 · 共 ${count} 封官方信件`,
    berkshireShowAll: (count) => `展开全部 ${count} 封信件`,
    berkshireShowFewer: '收起列表',
    berkshireReadOriginal: '阅读官方原文',
    berkshireOfficialPdf: '官方 PDF',
    berkshireOfficialIndex: '官方索引页',
    berkshireEmbedNote:
      '通过安全阅读代理加载伯克希尔·哈撒韦英文原文，兼容桌面端与手机端浏览。',
    berkshireAuthorLabel: '作者',
    berkshireLoading: '正在连接伯克希尔官方档案…',
    berkshireOpenPdfMobile: '全屏打开 PDF',
    berkshireFallbackTitle: '暂时无法内嵌预览',
    berkshireFallbackBody:
      '您仍可在桌面或手机浏览器的新标签页中直接阅读此官方股东信。',
    berkshirePrev: '上一封信',
    berkshireNext: '下一封信',
    berkshireFiscalYear: '财年',
    berkshireLetterDate: '发布日期',
    berkshireFormat: '格式',
    berkshireSourceFile: '文件',
    openDocument: '打开',
    readNote: '阅读',
    footer: {
      indexHeading: '索引',
      archiveHeading: '档案',
      certsCta: '证书.',
      writeCta: '联系.',
      backToTop: '返回顶部',
      copyEmail: '复制邮箱',
      copiedEmail: '已复制',
      subscribe: '订阅',
      subscribed: '已订阅',
      repinAria: '重新固定以生成新的纸边撕裂效果',
      newsletterPlaceholder: 'your@email.com',
      privacyTitle: '隐私与通信说明',
      privacySubtitle: '版权信息 · 作品集记录',
      privacyParagraphs: [
        '本作品集完全在浏览器端静态运行，仅在本地保存您的语言与主题偏好，不使用追踪 Cookie。',
        '发送至 zaindaffa2005@gmail.com 的邮件仅用于工程机会、项目合作与学术交流。',
      ],
      termsTitle: '编辑与学术署名',
      termsSubtitle: '版权信息 · 作品集记录',
      termsParagraphs: [
        '作品集内容、笔记与项目资料版权归 © 2026 Ananda Nur Daffa Zain 所有。',
        '已发表论文与伯克希尔·哈撒韦致股东信均直接链接至原始官方站点。',
      ],
    },
    projectModal: {
      inspectLive: '实时预览',
      modalKicker: '项目实时预览',
      desktop: '桌面',
      tablet: '平板',
      mobile: '手机',
      openNewTab: '在新标签页打开',
      previous: '上一个',
      next: '下一个',
      embedHint: '页面内嵌实时交互预览；如需完整全屏体验，请在新标签页中打开。',
    },
  },
  ja: {
    menuLabel: '読書・ノートアーカイブ',
    menuAriaLabel: 'サイトナビゲーションメニュー',
    closeMenuAria: 'ナビゲーションメニューを閉じる',
    languageLabel: '言語',
    themeLabel: 'テーマ',
    lightMode: 'ライト',
    darkMode: 'ダーク',
    backToTopNameAria: 'ページの先頭に戻る',
    sectionKicker: '06 · 資料索引・公式アーカイブ',
    sectionTitle: '読書・ノートアーカイブ',
    sectionSubtitle:
      '学術論文、バークシャー・ハサウェイ公式株主書簡、技術エッセイ、個人メモ、参考資料をブラウザ上で静的に検索・絞り込みできます。',
    searchPlaceholder: 'タイトル、著者、年、ファイル名を検索...',
    clearSearch: 'クリア',
    emptyTitle: '現在の条件に一致する項目はありません。',
    emptyReset: 'フィルターをリセット',
    categories: {
      all: 'すべて',
      books: '書籍 / 電子書籍',
      journal: '学術論文',
      berkshire: 'バークシャー書簡',
      essays: '記事・エッセイ',
      notes: '個人メモ',
      documents: '資料・リファレンス',
    },
    countSuffix: '件',
    berkshireTitlePrefix: 'バークシャー・ハサウェイ株主書簡',
    berkshireAuthor: 'Warren E. Buffett',
    berkshireOfficialNote: 'バークシャー・ハサウェイ公式アーカイブへの直接リンク（英語原文）。',
    berkshireOfficialRange: (count) => `1977–2024 · 公式書簡 ${count} 通`,
    berkshireShowAll: (count) => `全 ${count} 通を表示`,
    berkshireShowFewer: '折りたたむ',
    berkshireReadOriginal: '公式原文を読む',
    berkshireOfficialPdf: '公式 PDF',
    berkshireOfficialIndex: '公式一覧ページ',
    berkshireEmbedNote:
      '安全なリーダープロキシ経由で英語原文を読み込み、PC・スマートフォンの両方で快適に閲覧できます。',
    berkshireAuthorLabel: '著者',
    berkshireLoading: 'バークシャー公式アーカイブに接続中…',
    berkshireOpenPdfMobile: 'PDF を全画面で開く',
    berkshireFallbackTitle: '埋め込みプレビューを利用できません',
    berkshireFallbackBody:
      'PC またはスマートフォンの新しいタブで公式の株主書簡をそのまま開けます。',
    berkshirePrev: '前の書簡',
    berkshireNext: '次の書簡',
    berkshireFiscalYear: '会計年度',
    berkshireLetterDate: '書簡日付',
    berkshireFormat: '形式',
    berkshireSourceFile: 'ファイル',
    openDocument: '開く',
    readNote: '読む',
    footer: {
      indexHeading: '目次',
      archiveHeading: '書庫',
      certsCta: '資格.',
      writeCta: '連絡.',
      backToTop: '先頭へ戻る',
      copyEmail: 'メールをコピー',
      copiedEmail: 'コピー済み',
      subscribe: '購読',
      subscribed: '登録済み',
      repinAria: 'ピンを留め直して紙の縁を再生成',
      newsletterPlaceholder: 'your@email.com',
      privacyTitle: 'プライバシーと連絡について',
      privacySubtitle: '奥付 · ポートフォリオ記録',
      privacyParagraphs: [
        '本サイトはブラウザ上で静的に動作し、言語とテーマ設定のみをローカルに保存します。追跡 Cookie は使用しません。',
        'zaindaffa2005@gmail.com 宛の連絡は、技術機会・共同プロジェクト・学術交流の目的にのみ使用されます。',
      ],
      termsTitle: '編集および学術クレジット',
      termsSubtitle: '奥付 · ポートフォリオ記録',
      termsParagraphs: [
        'ポートフォリオの構成、記録、資料の著作権は © 2026 Ananda Nur Daffa Zain に帰属します。',
        '学術論文およびバークシャー・ハサウェイ株主書簡は公式公開先へ直接リンクしています。',
      ],
    },
    projectModal: {
      inspectLive: 'ライブプレビュー',
      modalKicker: 'ライブプロジェクト表示',
      desktop: 'デスクトップ',
      tablet: 'タブレット',
      mobile: 'モバイル',
      openNewTab: '新しいタブで開く',
      previous: '前へ',
      next: '次へ',
      embedHint: 'ポートフォリオ内のインタラクティブ表示です。全画面で見る場合は新しいタブで開いてください。',
    },
  },
  ko: {
    menuLabel: '독서 및 노트 아카이브',
    menuAriaLabel: '사이트 내비게이션 메뉴',
    closeMenuAria: '내비게이션 메뉴 닫기',
    languageLabel: '언어',
    themeLabel: '테마',
    lightMode: '라이트',
    darkMode: '다크',
    backToTopNameAria: '페이지 상단으로 이동',
    sectionKicker: '06 · 큐레이션 인덱스 & 공식 자료',
    sectionTitle: '독서 및 노트 아카이브',
    sectionSubtitle:
      '학술 논문, 버크셔 해서웨이 공식 주주서한, 공학 에세이, 개인 노트, 참고 문서를 브라우저에서 바로 검색·필터링할 수 있는 정적 아카이브입니다.',
    searchPlaceholder: '제목, 저자, 연도, 파일명 검색...',
    clearSearch: '지우기',
    emptyTitle: '현재 필터 조건에 일치하는 아카이브 항목이 없습니다.',
    emptyReset: '필터 초기화',
    categories: {
      all: '전체',
      books: '도서 / 전자책',
      journal: '학술 논문',
      berkshire: '버크셔 주주서한',
      essays: '아티클 & 에세이',
      notes: '개인 노트',
      documents: '문서 & 참고자료',
    },
    countSuffix: '건',
    berkshireTitlePrefix: '버크셔 해서웨이 주주서한',
    berkshireAuthor: 'Warren E. Buffett',
    berkshireOfficialNote: '버크셔 해서웨이 공식 아카이브 직접 링크 (영문 원본).',
    berkshireOfficialRange: (count) => `1977–2024 · 공식 서한 ${count}편`,
    berkshireShowAll: (count) => `전체 ${count}편 보기`,
    berkshireShowFewer: '접기',
    berkshireReadOriginal: '공식 원문 읽기',
    berkshireOfficialPdf: '공식 PDF',
    berkshireOfficialIndex: '공식 목록',
    berkshireEmbedNote:
      '안전한 리더 프록시를 통해 영문 원본을 불러와 데스크톱과 모바일 모두에서 편하게 읽을 수 있습니다.',
    berkshireAuthorLabel: '작성자',
    berkshireLoading: '버크셔 공식 아카이브에 연결 중…',
    berkshireOpenPdfMobile: 'PDF 전체 화면 열기',
    berkshireFallbackTitle: '내장 미리보기를 사용할 수 없습니다',
    berkshireFallbackBody:
      '데스크톱 또는 모바일의 새 탭에서 버크셔 해서웨이 공식 주주서한을 바로 열 수 있습니다.',
    berkshirePrev: '이전 서한',
    berkshireNext: '다음 서한',
    berkshireFiscalYear: '회계연도',
    berkshireLetterDate: '발행일',
    berkshireFormat: '형식',
    berkshireSourceFile: '파일',
    openDocument: '열기',
    readNote: '읽기',
    footer: {
      indexHeading: '인덱스',
      archiveHeading: '아카이브',
      certsCta: '자격증.',
      writeCta: '문의.',
      backToTop: '맨 위로',
      copyEmail: '이메일 복사',
      copiedEmail: '복사됨',
      subscribe: '구독',
      subscribed: '구독됨',
      repinAria: '핀을 다시 꽂아 새 종이 테두리 생성',
      newsletterPlaceholder: 'your@email.com',
      privacyTitle: '개인정보 및 연락 안내',
      privacySubtitle: '판권 · 포트폴리오 기록',
      privacyParagraphs: [
        '이 포트폴리오는 브라우저에서 정적으로 동작하며 추적 쿠키 없이 언어와 테마 설정만 로컬에 저장합니다.',
        'zaindaffa2005@gmail.com 으로 보낸 메시지는 엔지니어링 기회, 프로젝트 협업, 학술 교류 목적으로만 사용됩니다.',
      ],
      termsTitle: '편집 및 학술 출처 표기',
      termsSubtitle: '판권 · 포트폴리오 기록',
      termsParagraphs: [
        '포트폴리오 구성, 노트, 프로젝트 자료 저작권 © 2026 Ananda Nur Daffa Zain.',
        '학술 논문과 버크셔 해서웨이 주주서한은 각 공식 호스트로 직접 연결됩니다.',
      ],
    },
    projectModal: {
      inspectLive: '라이브 미리보기',
      modalKicker: '실시간 프로젝트 미리보기',
      desktop: '데스크톱',
      tablet: '태블릿',
      mobile: '모바일',
      openNewTab: '새 탭에서 열기',
      previous: '이전',
      next: '다음',
      embedHint: '포트폴리오 내부 인터랙티브 미리보기입니다. 전체 화면으로 보려면 새 탭에서 여세요.',
    },
  },
  ru: {
    menuLabel: 'Архив чтения и заметок',
    menuAriaLabel: 'Меню навигации по сайту',
    closeMenuAria: 'Закрыть меню навигации',
    languageLabel: 'Язык',
    themeLabel: 'Тема',
    lightMode: 'Светлая',
    darkMode: 'Тёмная',
    backToTopNameAria: 'Вернуться в начало страницы',
    sectionKicker: '06 · Индекс чтения и первоисточники',
    sectionTitle: 'Архив чтения и заметок',
    sectionSubtitle:
      'Статический архив в браузере: научные публикации, официальные письма акционерам Berkshire Hathaway, статьи и эссе, личные заметки и справочные документы.',
    searchPlaceholder: 'Поиск по названию, автору, году, файлу...',
    clearSearch: 'Сбросить',
    emptyTitle: 'Нет записей, соответствующих выбранному фильтру.',
    emptyReset: 'Сбросить фильтры',
    categories: {
      all: 'Все',
      books: 'Книги / E-book',
      journal: 'Научные статьи',
      berkshire: 'Письма Berkshire',
      essays: 'Статьи и эссе',
      notes: 'Личные заметки',
      documents: 'Документы и ссылки',
    },
    countSuffix: 'записей',
    berkshireTitlePrefix: 'Письмо акционерам Berkshire Hathaway',
    berkshireAuthor: 'Warren E. Buffett',
    berkshireOfficialNote: 'Прямые ссылки на официальный архив Berkshire Hathaway (оригинал на английском).',
    berkshireOfficialRange: (count) => `1977–2024 · ${count} официальных писем`,
    berkshireShowAll: (count) => `Показать все ${count} писем`,
    berkshireShowFewer: 'Свернуть',
    berkshireReadOriginal: 'Читать оригинал',
    berkshireOfficialPdf: 'Официальный PDF',
    berkshireOfficialIndex: 'Официальный индекс',
    berkshireEmbedNote:
      'Загружается через безопасный прокси-просмотрщик на английском языке — удобно читать на ноутбуке и телефоне.',
    berkshireAuthorLabel: 'Автор',
    berkshireLoading: 'Подключение к официальному архиву Berkshire…',
    berkshireOpenPdfMobile: 'Открыть PDF на весь экран',
    berkshireFallbackTitle: 'Встроенный просмотр недоступен',
    berkshireFallbackBody:
      'Вы можете открыть официальное письмо акционерам Berkshire Hathaway в новой вкладке на компьютере или телефоне.',
    berkshirePrev: 'Предыдущее письмо',
    berkshireNext: 'Следующее письмо',
    berkshireFiscalYear: 'Финансовый год',
    berkshireLetterDate: 'Дата письма',
    berkshireFormat: 'Формат',
    berkshireSourceFile: 'Файл',
    openDocument: 'Открыть',
    readNote: 'Читать',
    footer: {
      indexHeading: 'индекс',
      archiveHeading: 'архив',
      certsCta: 'серт.',
      writeCta: 'написать.',
      backToTop: 'Наверх',
      copyEmail: 'Копировать email',
      copiedEmail: 'скопировано',
      subscribe: 'Подписаться',
      subscribed: 'готово',
      repinAria: 'Переколоть булавку для новой линии отрыва',
      newsletterPlaceholder: 'your@email.com',
      privacyTitle: 'Конфиденциальность и переписка',
      privacySubtitle: 'Колофон · Запись портфолио',
      privacyParagraphs: [
        'Портфолио работает статически в браузере и хранит локально только выбранный язык и тему, без отслеживающих cookie.',
        'Сообщения на zaindaffa2005@gmail.com используются исключительно для инженерных возможностей, совместных проектов и научной переписки.',
      ],
      termsTitle: 'Авторство и ссылки',
      termsSubtitle: 'Колофон · Запись портфолио',
      termsParagraphs: [
        'Оформление портфолио, заметки и документация проектов © 2026 Ananda Nur Daffa Zain.',
        'Опубликованные статьи и письма акционерам Berkshire Hathaway ведут напрямую на официальные источники.',
      ],
    },
    projectModal: {
      inspectLive: 'Живой просмотр',
      modalKicker: 'Интерактивный просмотр проекта',
      desktop: 'Десктоп',
      tablet: 'Планшет',
      mobile: 'Смартфон',
      openNewTab: 'Открыть сайт',
      previous: 'Назад',
      next: 'Далее',
      embedHint: 'Интерактивный предпросмотр внутри портфолио. Откройте в новой вкладке для полноэкранного режима.',
    },
  },
};

export function getArchiveStrings(language: SupportedLanguage): ArchiveStrings {
  return ARCHIVE_STRINGS[language] ?? ARCHIVE_STRINGS.en;
}

export function formatBerkshireTitle(language: SupportedLanguage, fiscalYear: number): string {
  return `${getArchiveStrings(language).berkshireTitlePrefix} — ${fiscalYear}`;
}

export function formatBerkshireFormatLabel(format: BerkshireDocumentFormat): string {
  return format === 'pdf' ? 'PDF' : 'HTML';
}

export function extractBerkshireFileName(url: string): string {
  try {
    const seg = new URL(url).pathname.split('/').filter(Boolean).pop();
    return seg || url;
  } catch {
    return url;
  }
}
