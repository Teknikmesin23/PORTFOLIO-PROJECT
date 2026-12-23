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

export interface PortfolioLegalSection { heading: string; body: string }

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
  privacySections: PortfolioLegalSection[];
  termsTitle: string;
  termsSubtitle: string;
  termsSections: PortfolioLegalSection[];
  legalUpdated: string;
  legalContact: string;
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
  'notes',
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
      'Curated archive featuring Ceritaku Belum Selesai, published journal articles, official Berkshire Hathaway shareholder letters, and 5 personal reflections.',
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
      privacyTitle: "Privacy Policy",
      privacySubtitle: "Legal · Portfolio information",
      privacySections: [
        { heading: "Browser data & statistics", body: "Language, theme, a random browser identifier, avatar preferences, reactions and comment ownership information may be stored locally. Visitor statistics use that identifier and visit/activity events to estimate visits and active users; the statistics code does not request precise location. Clearing browser storage may remove preferences or the ability to manage your own comments." },
        { heading: "Public comments", body: "Your chosen display name, optional profile photo, comment, replies, reactions and posting time may be visible to anyone. Supabase supports comment storage and related moderation; a browser ownership token enables the limited self-delete window. Do not post sensitive or confidential information." },
        { heading: "Correspondence & newsletter", body: "The contact form prepares a draft in your browser; you can open your email or WhatsApp service to review and send it yourself. Correspondence is handled for academic, engineering and collaboration enquiries. The current newsletter field is a local interface; it does not register a mailing-list subscription." },
        { heading: "External services", body: "Hosting, database, image and mapping providers (including Netlify, Supabase and Cloudinary) may receive technical request data when their resources load. Spotify connection is optional: authorized playback and account permissions are handled by Spotify, and session tokens are stored in your browser. Disconnect or revoke access through Spotify. External services have their own policies." },
        { heading: "Retention, rights & contact", body: "Public posts and correspondence may be retained for their intended purpose, moderation and applicable obligations; no fixed retention schedule is currently published. Where applicable, you may request access, correction, deletion or restrictions on processing. Contact the portfolio owner using the address below; do not send passwords or other sensitive credentials." },
      ],
      termsTitle: "Terms of Use",
      termsSubtitle: "Legal · Portfolio information",
      termsSections: [
        { heading: "Purpose of this portfolio", body: "This site presents academic work, projects, experience, notes and selected media for information. Content is not a substitute for qualified engineering, financial, legal or other professional advice. Verify important information before relying on it." },
        { heading: "Copyright & attribution", body: "Original materials are credited to Ananda Nur Daffa Zain. Publications, photographs, logos, music and other third-party materials remain subject to their respective owners’ rights and licences. Cite the original author and source; obtain permission where required." },
        { heading: "Community conduct", body: "Post only content you are entitled to share. Do not publish personal information without permission, spam, threats, harassment, illegal material or misleading impersonation. Public visitor comments are limited to 150 characters; authorized staff have a 300-character limit. Moderators may remove inappropriate content, and visitor self-deletion is available for a limited time." },
        { heading: "External links & services", body: "External publications, maps, tools and Spotify operate under the relevant providers’ terms. Access, account requirements and availability may change. Do not attempt unauthorized access, disrupt the service or bypass safeguards." },
        { heading: "Changes & responsibility", body: "The portfolio and these terms may change as the site evolves. Reasonable care is taken, but information and availability are not guaranteed. Nothing here removes rights that cannot lawfully be excluded; applicable law remains in effect. For questions, contact the owner." },
      ],
      legalUpdated: "Last updated",
      legalContact: "Privacy & enquiries",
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
      'Arsip pilihan yang memuat buku Ceritaku Belum Selesai, artikel jurnal ilmiah, surat resmi pemegang saham Berkshire Hathaway, serta 5 catatan pribadi.',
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
      privacyTitle: "Kebijakan Privasi",
      privacySubtitle: "Legal · Informasi portofolio",
      privacySections: [
        { heading: "Data browser & statistik", body: "Pilihan bahasa, tema, identitas browser acak, preferensi foto profil, reaksi, dan informasi kepemilikan komentar dapat tersimpan secara lokal. Statistik menggunakan identitas tersebut serta aktivitas kunjungan untuk menghitung pengunjung dan pengguna aktif; kode statistik tidak meminta lokasi presisi. Menghapus penyimpanan browser dapat menghilangkan preferensi atau akses untuk mengelola komentar sendiri." },
        { heading: "Komentar publik", body: "Nama tampilan, foto profil opsional, isi komentar, balasan, reaksi, dan waktu pengiriman dapat dilihat publik. Supabase mendukung penyimpanan serta moderasi komentar, dan token kepemilikan browser memungkinkan penghapusan sendiri dalam waktu terbatas. Jangan mengunggah informasi sensitif atau rahasia." },
        { heading: "Korespondensi & newsletter", body: "Formulir kontak menyiapkan draf di browser; Anda dapat membuka layanan email atau WhatsApp untuk meninjau dan mengirim pesan sendiri. Korespondensi digunakan untuk keperluan akademik, teknik, dan kolaborasi. Kolom newsletter saat ini hanya antarmuka lokal dan belum mendaftarkan email ke daftar langganan." },
        { heading: "Layanan eksternal", body: "Penyedia hosting, database, gambar dan peta (termasuk Netlify, Supabase, serta Cloudinary) dapat menerima data teknis permintaan ketika aset dimuat. Koneksi Spotify bersifat opsional: izin akun dan pemutaran dikelola Spotify, sementara token sesi disimpan di browser. Putuskan koneksi atau cabut akses melalui Spotify. Masing-masing layanan memiliki kebijakan sendiri." },
        { heading: "Penyimpanan, hak & kontak", body: "Komentar publik dan korespondensi dapat disimpan sesuai tujuan, kebutuhan moderasi, serta kewajiban yang berlaku; jangka waktu retensi tetap belum dipublikasikan. Sesuai ketentuan yang berlaku, Anda dapat meminta akses, perbaikan, penghapusan, atau pembatasan pemrosesan data. Hubungi pemilik portofolio melalui email di bawah; jangan mengirim kata sandi atau kredensial sensitif." },
      ],
      termsTitle: "Ketentuan Penggunaan",
      termsSubtitle: "Legal · Informasi portofolio",
      termsSections: [
        { heading: "Tujuan portofolio", body: "Situs ini menyajikan karya akademik, proyek, pengalaman, catatan, dan media pilihan untuk informasi. Konten bukan pengganti saran teknik, keuangan, hukum, atau profesional lain yang berkualifikasi. Verifikasi informasi penting sebelum menggunakannya." },
        { heading: "Hak cipta & atribusi", body: "Materi orisinal dikreditkan kepada Ananda Nur Daffa Zain. Publikasi, foto, logo, musik, serta materi pihak ketiga tetap tunduk pada hak dan lisensi pemilik masing-masing. Cantumkan penulis dan sumber asli; mintalah izin bila diperlukan." },
        { heading: "Etika komunitas", body: "Bagikan hanya konten yang berhak Anda sebarkan. Dilarang memublikasikan data pribadi tanpa izin, spam, ancaman, pelecehan, materi ilegal, atau penyamaran identitas yang menyesatkan. Komentar Visitor dibatasi 150 karakter; petugas berwenang 300 karakter. Moderator dapat menghapus konten yang tidak sesuai, dan Visitor dapat menghapus komentar sendiri dalam waktu terbatas." },
        { heading: "Tautan & layanan eksternal", body: "Publikasi, peta, alat, dan Spotify mengikuti ketentuan masing-masing penyedia. Akses, persyaratan akun, dan ketersediaannya dapat berubah. Jangan mengakses sistem tanpa izin, mengganggu layanan, atau melewati perlindungannya." },
        { heading: "Perubahan & tanggung jawab", body: "Portofolio dan ketentuan ini dapat diperbarui seiring perkembangan situs. Informasi disusun dengan itikad baik, tetapi akurasi dan ketersediaannya tidak dijamin. Hak yang wajib dilindungi tidak dikesampingkan; hukum yang berlaku tetap berlaku. Untuk pertanyaan, hubungi pemilik." },
      ],
      legalUpdated: "Terakhir diperbarui",
      legalContact: "Privasi & pertanyaan",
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
      '精选档案收录《Ceritaku Belum Selesai》、已发表期刊论文、伯克希尔·哈撒韦官方致股东信以及 5 篇个人随笔笔记。',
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
      privacyTitle: "隐私政策",
      privacySubtitle: "法律 · 作品集信息",
      privacySections: [
        { heading: "浏览器数据与统计", body: "语言、主题、随机浏览器标识、头像偏好、互动和评论归属信息可能保存在本地。访客统计利用该标识和访问活动估算访问量与活跃人数，不请求精确位置。清除浏览器存储可能丢失偏好或评论管理权限。" },
        { heading: "公开评论", body: "您选择的显示名称、可选头像、评论、回复、互动及发布时间可能向公众展示。Supabase 支持评论存储与管理，浏览器归属令牌用于有限时间内自行删除。请勿发布敏感或保密信息。" },
        { heading: "联系与订阅", body: "联系表单在浏览器中生成草稿，您可打开电子邮件或 WhatsApp，审核后自行发送。来信用于学术、工程及合作咨询。当前订阅栏仅为本地界面，尚未注册邮件订阅。" },
        { heading: "外部服务", body: "托管、数据库、图片及地图提供商（包括 Netlify、Supabase 和 Cloudinary）在加载资源时可能收到技术请求数据。Spotify 连接为可选功能，账户与播放权限由 Spotify 管理，会话令牌保存在浏览器中；可断开连接或在 Spotify 撤销授权。外部服务有各自的政策。" },
        { heading: "保留、权利与联系", body: "公开评论和通信可能因原定用途、管理及适用义务而保留，尚未公布固定保留期限。在适用法律允许的范围内，您可请求访问、更正、删除或限制处理。请通过下方邮箱联系作品集所有者，切勿发送密码或敏感凭据。" },
      ],
      termsTitle: "使用条款",
      termsSubtitle: "法律 · 作品集信息",
      termsSections: [
        { heading: "作品集用途", body: "本网站展示学术成果、项目、经历、笔记及精选媒体，仅供参考。内容不能替代合格的工程、财务、法律或其他专业建议；使用前请核实重要信息。" },
        { heading: "版权与署名", body: "原创材料署名 Ananda Nur Daffa Zain。出版物、照片、标识、音乐及第三方材料受各权利人及许可条款约束。引用请注明原作者和来源，必要时取得许可。" },
        { heading: "社区规范", body: "仅发布您有权分享的内容。禁止未经许可公开个人信息、垃圾信息、威胁、骚扰、违法内容或冒充。访客评论上限为 150 字符，授权工作人员为 300 字符；管理员可删除不当内容，访客可在有限时间内自行删除。" },
        { heading: "外部链接与服务", body: "外部出版物、地图、工具与 Spotify 适用各提供方条款。访问、账户要求及可用性可能变化。禁止未经授权访问、干扰服务或绕过保护措施。" },
        { heading: "更新与责任", body: "网站及条款可能随发展更新。内容以合理谨慎方式编制，但不保证准确性或可用性，不排除依法不得排除的权利。有关问题请联系所有者。" },
      ],
      legalUpdated: "最后更新",
      legalContact: "隐私与咨询",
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
      '『Ceritaku Belum Selesai』、学術論文、バークシャー・ハサウェイ公式株主書簡、そして 5 編の個人メモを収録したアーカイブです。',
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
      privacyTitle: "プライバシーポリシー",
      privacySubtitle: "法的情報 · ポートフォリオ",
      privacySections: [
        { heading: "ブラウザデータと統計", body: "言語、テーマ、ランダムなブラウザ識別子、アバター設定、リアクション、コメント所有情報が端末に保存される場合があります。訪問統計は識別子とアクセス・活動情報から集計し、正確な位置情報は要求しません。保存データを削除すると設定やコメント管理権限が失われることがあります。" },
        { heading: "公開コメント", body: "表示名、任意のプロフィール画像、コメント、返信、リアクション、投稿日時は公開される場合があります。Supabase がコメントの保存と管理を支え、所有トークンで一定時間内の自己削除が可能です。機密情報やセンシティブな情報を投稿しないでください。" },
        { heading: "連絡・ニュースレター", body: "お問い合わせフォームはブラウザで下書きを作成し、メールまたは WhatsApp を開き、ご自身で確認して送信できます。連絡は学術・技術・共同活動のために扱います。現在のニュースレター欄はローカルの画面のみで、購読登録は行われません。" },
        { heading: "外部サービス", body: "Netlify、Supabase、Cloudinary などのホスティング、データベース、画像、地図サービスは、読み込み時に技術的なリクエスト情報を受け取る場合があります。Spotify 接続は任意で、再生・アカウント権限は Spotify が管理し、トークンはブラウザに保存されます。接続解除や Spotify での許可取消しが可能です。外部サービスには独自の方針があります。" },
        { heading: "保存・権利・問い合わせ", body: "公開投稿や連絡は目的、管理上の必要性、適用される義務に応じて保存される場合があり、固定の保持期間は現在公表していません。適用法に従い、開示、訂正、削除、処理制限を求めることができます。下記メールで所有者へお問い合わせください。パスワード等は送らないでください。" },
      ],
      termsTitle: "利用規約",
      termsSubtitle: "法的情報 · ポートフォリオ",
      termsSections: [
        { heading: "サイトの目的", body: "学術成果、プロジェクト、経験、ノート、メディアを情報提供目的で掲載しています。専門的な技術・金融・法律その他の助言の代わりにはなりません。重要な情報は利用前に確認してください。" },
        { heading: "著作権・出典", body: "オリジナル資料は Ananda Nur Daffa Zain に帰属します。論文、写真、ロゴ、音楽、第三者資料は各権利者の権利・ライセンスに従います。原著者と出典を明示し、必要な許可を得てください。" },
        { heading: "コミュニティ規範", body: "共有する権利のある内容のみ投稿してください。無断の個人情報公開、スパム、脅迫、嫌がらせ、違法内容、なりすましは禁止です。訪問者は150文字、権限のある担当者は300文字まで投稿できます。不適切な内容は管理者が削除でき、訪問者の自己削除は時間制限があります。" },
        { heading: "外部リンク・サービス", body: "外部論文、地図、ツール、Spotify は各提供者の規約に従います。利用条件や可用性は変わる場合があります。不正アクセス、サービス妨害、保護機能の回避は禁止です。" },
        { heading: "変更・責任", body: "サイトと規約は更新される場合があります。情報は合理的な注意を払って作成しますが、正確性や可用性を保証しません。法律上除外できない権利は制限しません。お問い合わせは所有者へご連絡ください。" },
      ],
      legalUpdated: "最終更新",
      legalContact: "プライバシー・お問い合わせ",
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
      '《Ceritaku Belum Selesai》, 학술 논문, 버크셔 해서웨이 공식 주주서한, 그리고 5편의 개인 노트를 담은 아카이브입니다.',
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
      privacyTitle: "개인정보 처리 안내",
      privacySubtitle: "법적 정보 · 포트폴리오",
      privacySections: [
        { heading: "브라우저 데이터 및 통계", body: "언어, 테마, 무작위 브라우저 식별자, 아바타 설정, 반응 및 댓글 소유 정보가 로컬에 저장될 수 있습니다. 방문 통계는 식별자와 방문·활동 이벤트로 집계하며 정확한 위치 정보는 요청하지 않습니다. 브라우저 저장소를 지우면 설정이나 댓글 관리 권한을 잃을 수 있습니다." },
        { heading: "공개 댓글", body: "표시 이름, 선택적 프로필 사진, 댓글, 답글, 반응 및 작성 시간이 공개될 수 있습니다. Supabase는 댓글 저장과 관리를 지원하며 소유권 토큰으로 제한된 시간에 직접 삭제할 수 있습니다. 민감하거나 기밀인 정보를 게시하지 마세요." },
        { heading: "연락 및 뉴스레터", body: "연락 양식은 브라우저에서 초안을 만들며 이메일 또는 WhatsApp을 열어 검토한 뒤 직접 전송할 수 있습니다. 문의는 학술, 엔지니어링, 협업을 위해 처리됩니다. 현재 뉴스레터 입력란은 로컬 인터페이스이며 실제 구독을 등록하지 않습니다." },
        { heading: "외부 서비스", body: "Netlify, Supabase, Cloudinary 등 호스팅·데이터베이스·이미지·지도 서비스는 리소스 로딩 시 기술적 요청 데이터를 받을 수 있습니다. Spotify 연결은 선택 사항이며 계정 및 재생 권한은 Spotify가 처리하고 세션 토큰은 브라우저에 저장됩니다. 연결 해제 또는 Spotify에서 권한을 취소할 수 있습니다. 각 서비스의 정책이 적용됩니다." },
        { heading: "보관, 권리 및 문의", body: "공개 게시물과 서신은 목적, 관리 및 적용되는 의무에 따라 보관될 수 있으며 고정 보관 기간은 아직 공표되지 않았습니다. 관련 법률에 따라 열람, 정정, 삭제 또는 처리 제한을 요청할 수 있습니다. 아래 이메일로 소유자에게 문의하고 암호나 민감한 인증 정보는 보내지 마세요." },
      ],
      termsTitle: "이용 약관",
      termsSubtitle: "법적 정보 · 포트폴리오",
      termsSections: [
        { heading: "포트폴리오 목적", body: "학술 성과, 프로젝트, 경험, 노트 및 미디어를 정보 제공 목적으로 전시합니다. 전문적인 공학·금융·법률 등의 조언을 대체하지 않습니다. 중요한 정보는 사용 전 확인하세요." },
        { heading: "저작권 및 출처", body: "원본 자료의 저작자는 Ananda Nur Daffa Zain입니다. 출판물, 사진, 로고, 음악 및 제3자 자료는 각 권리자의 권리와 라이선스를 따릅니다. 원저자와 출처를 명시하고 필요한 허가를 받으세요." },
        { heading: "커뮤니티 규칙", body: "공유할 권리가 있는 콘텐츠만 게시하세요. 무단 개인정보 공개, 스팸, 위협, 괴롭힘, 불법 콘텐츠 또는 사칭은 금지됩니다. 방문자는 150자, 권한 있는 운영자는 300자로 제한됩니다. 운영자는 부적절한 콘텐츠를 삭제할 수 있으며 방문자의 직접 삭제는 시간 제한이 있습니다." },
        { heading: "외부 링크 및 서비스", body: "외부 출판물, 지도, 도구 및 Spotify는 해당 제공자의 약관을 따릅니다. 접근, 계정 요건 및 가용성은 변경될 수 있습니다. 무단 접근, 서비스 방해 또는 보호 조치 우회는 금지됩니다." },
        { heading: "변경 및 책임", body: "사이트와 약관은 변경될 수 있습니다. 정보는 합리적인 주의를 기울여 작성하지만 정확성이나 가용성을 보장하지 않습니다. 법적으로 배제할 수 없는 권리는 제한하지 않습니다. 문의는 소유자에게 연락하세요." },
      ],
      legalUpdated: "최종 업데이트",
      legalContact: "개인정보 및 문의",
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
      'Избранный архив: книга Ceritaku Belum Selesai, научные публикации, официальные письма акционерам Berkshire Hathaway и 5 личных заметок.',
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
      privacyTitle: "Политика конфиденциальности",
      privacySubtitle: "Правовая информация · Портфолио",
      privacySections: [
        { heading: "Данные браузера и статистика", body: "Язык, тема, случайный идентификатор браузера, настройки аватара, реакции и сведения о владении комментариями могут храниться локально. Статистика использует идентификатор и события посещений и активности, не запрашивая точное местоположение. Очистка хранилища может удалить настройки или возможность управлять своими комментариями." },
        { heading: "Публичные комментарии", body: "Выбранное имя, необязательное фото, комментарии, ответы, реакции и время публикации могут быть видны всем. Supabase поддерживает хранение и модерацию, а токен владения позволяет удалить собственный комментарий в течение ограниченного времени. Не публикуйте чувствительные и конфиденциальные сведения." },
        { heading: "Переписка и рассылка", body: "Форма создаёт черновик в браузере; вы можете открыть почту или WhatsApp, проверить черновик и отправить его самостоятельно. Переписка используется для академических, инженерных и совместных проектов. Поле рассылки сейчас работает локально и не регистрирует подписку." },
        { heading: "Внешние сервисы", body: "Провайдеры хостинга, базы данных, изображений и карт (включая Netlify, Supabase и Cloudinary) могут получать технические данные запросов при загрузке. Подключение Spotify необязательно: разрешения аккаунта и воспроизведения обрабатывает Spotify, а токены сессии сохраняются в браузере. Доступ можно отозвать в Spotify. У внешних сервисов свои политики." },
        { heading: "Хранение, права и контакт", body: "Публичные сообщения и переписка могут храниться для заявленных целей, модерации и выполнения применимых обязательств; фиксированный срок пока не опубликован. В пределах применимого права можно запросить доступ, исправление, удаление или ограничение обработки. Свяжитесь с владельцем по адресу ниже; не отправляйте пароли и другие конфиденциальные данные." },
      ],
      termsTitle: "Условия использования",
      termsSubtitle: "Правовая информация · Портфолио",
      termsSections: [
        { heading: "Назначение портфолио", body: "Сайт представляет академические работы, проекты, опыт, заметки и медиа в информационных целях. Материалы не заменяют квалифицированную инженерную, финансовую, юридическую или иную профессиональную консультацию. Проверяйте важную информацию перед использованием." },
        { heading: "Авторские права и ссылки", body: "Оригинальные материалы принадлежат Ananda Nur Daffa Zain. Публикации, фотографии, логотипы, музыка и материалы третьих лиц регулируются правами и лицензиями соответствующих владельцев. Указывайте автора и первоисточник, получайте разрешение при необходимости." },
        { heading: "Правила сообщества", body: "Размещайте только материалы, которыми вправе делиться. Запрещены разглашение личных данных без разрешения, спам, угрозы, преследование, незаконный контент и выдача себя за другого. Лимит посетителя — 150 символов, уполномоченного сотрудника — 300. Модераторы могут удалять нарушения, а самостоятельное удаление ограничено по времени." },
        { heading: "Внешние ссылки и сервисы", body: "Внешние публикации, карты, инструменты и Spotify действуют по условиям их поставщиков. Доступ, требования к аккаунту и доступность могут меняться. Запрещён несанкционированный доступ, нарушение работы сервиса и обход защиты." },
        { heading: "Изменения и ответственность", body: "Сайт и условия могут обновляться. Информация подготовлена с разумной тщательностью, но её точность и доступность не гарантируются. Права, которые нельзя ограничить законом, сохраняются. Вопросы направляйте владельцу." },
      ],
      legalUpdated: "Последнее обновление",
      legalContact: "Конфиденциальность и вопросы",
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
