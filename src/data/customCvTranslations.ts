import type { CvContentLanguage, CvSectionFormat } from '@/src/data/customCv';
import type { SupportedLanguage } from '@/src/utils/portfolio';

export interface CustomCvLocalePack {
  entryButton: string;
  ownerCvButton: string;
  badgeText: string;
  studioTitle: string;
  studioLead: string;
  steps: {
    template: string;
    form: string;
    preview: string;
  };
  mobileTabs: {
    form: string;
    design: string;
    preview: string;
  };
  actionBar: {
    template: string;
    design: string;
    language: string;
    saveDraft: string;
    downloadPdf: string;
  };
  startModes: {
    label: string;
    starterBtn: string;
    blankBtn: string;
    starterConfirm: string;
    blankConfirm: string;
  };
  nextStep: string;
  prevStep: string;
  downloadPdf: string;
  generatingPdf: string;
  saveDraft: string;
  restoreDraft: string;
  draftRestoredLabel: string;
  noDraftToRestore: string;
  draftSavedLabel: string;
  deleteDraft: string;
  deleteConfirmTitle: string;
  deleteConfirmYes: string;
  deleteConfirmCancel: string;
  draftDeletedLabel: string;
  moveUp: string;
  moveDown: string;
  removeItem: string;
  emptyPreviewTitle: string;
  emptyPreviewDesc: string;
  templateStepHeading: string;
  templateStepHint: string;
  categoryLabels: {
    defaultRecommended: string;
  };
  stylePanel: {
    title: string;
    fontSize: string;
    fontOptions: { compact: string; normal: string; large: string };
    spacing: string;
    spacingOptions: { tight: string; normal: string; relaxed: string };
    margin: string;
    marginOptions: { narrow: string; normal: string; wide: string };
    accent: string;
    accentAuto: string;
  };
  photoPanel: {
    title: string;
    uploadBtn: string;
    replaceBtn: string;
    hideBtn: string;
    showBtn: string;
    deleteBtn: string;
    unsupportedHint: string;
    hiddenNotice: string;
    cropModalTitle: string;
    zoomLabel: string;
    shapeLabel: string;
    shapes: { rounded: string; circle: string; square: string };
    applyCropBtn: string;
    cancelCropBtn: string;
    dragHint: string;
  };
  sectionEditor: {
    title: string;
    addSectionBtn: string;
    addSectionHeading: string;
    newSectionTitleLabel: string;
    newSectionTitlePh: string;
    newSectionFormatLabel: string;
    createSectionBtn: string;
    cancelBtn: string;
    formats: Record<CvSectionFormat, string>;
    renameLabel: string;
    hideSection: string;
    showSection: string;
    duplicateSection: string;
    deleteSection: string;
    dragHint: string;
    hiddenTag: string;
    emptyTag: string;
    addBulletBtn: string;
    addSkillBtn: string;
    addEntryBtn: string;
    paragraphPh: string;
    bulletPh: string;
    skillCategoryPh: string;
    skillItemsPh: string;
    entryTitleLabel: string;
    entryTitlePh: string;
    entrySubtitleLabel: string;
    entrySubtitlePh: string;
    entryPeriodLabel: string;
    entryPeriodPh: string;
    entryLinkLabel: string;
    entryLinkPh: string;
    entryDescLabel: string;
    entryDescPh: string;
    entryBulletsLabel: string;
  };
  translationPanel: {
    title: string;
    uiLanguageNote: string;
    contentLanguageLabel: string;
    sourceManuscriptTag: string;
    translatedVersionTag: string;
    languageNames: Record<CvContentLanguage, string>;
    translateActionBtn: string;
    scopeLabel: string;
    scopeAll: string;
    scopeSingle: string;
    targetSectionSelectLabel: string;
    translateAllNow: string;
    translateSelectedNow: string;
    backToSourceBtn: string;
    statusOnDeviceSuccess: string;
    statusExternalSuccess: string;
    statusManualCreated: string;
    manualEditedBadge: string;
    consentTitle: string;
    consentBody: string;
    consentPayloadLabel: string;
    consentApproveBtn: string;
    consentManualBtn: string;
    consentCancelBtn: string;
    unconnectedTitle: string;
    unconnectedBody: string;
    openManualCopyBtn: string;
  };
  identity: {
    title: string;
    fullName: string;
    fullNamePh: string;
    targetRole: string;
    targetRolePh: string;
    email: string;
    emailPh: string;
    phone: string;
    phonePh: string;
    location: string;
    locationPh: string;
    linkedin: string;
    linkedinPh: string;
    portfolio: string;
    portfolioPh: string;
  };
}

const EN_PACK: CustomCvLocalePack = {
  entryButton: 'CV Studio',
  ownerCvButton: 'Owner CV',
  badgeText: 'CV Studio · Browser-Only Private Workspace',
  studioTitle: 'CV Studio',
  studioLead:
    'Design your resume with decoupled templates, custom reorderable sections, optional photo crop, multi-language drafts, and selectable A4 PDF export.',
  steps: {
    template: 'Choose Template',
    form: 'Edit & Design',
    preview: 'Preview & PDF',
  },
  mobileTabs: {
    form: 'Edit',
    design: 'Design',
    preview: 'Preview',
  },
  actionBar: {
    template: 'Template',
    design: 'Design',
    language: 'Language',
    saveDraft: 'Save Draft',
    downloadPdf: 'Download PDF',
  },
  startModes: {
    label: 'Start Mode',
    starterBtn: 'Use Default Sections',
    blankBtn: 'Start Blank CV',
    starterConfirm: 'Loaded default CV sections.',
    blankConfirm: 'Switched to a blank CV canvas.',
  },
  nextStep: 'Continue to Editor',
  prevStep: 'Back',
  downloadPdf: 'Download PDF',
  generatingPdf: 'Preparing PDF...',
  saveDraft: 'Save Draft on This Device',
  restoreDraft: 'Restore Draft',
  draftRestoredLabel: 'Saved draft restored from this device',
  noDraftToRestore: 'No saved draft found on this device yet',
  draftSavedLabel: 'Draft saved locally on this device',
  deleteDraft: 'Delete Draft',
  deleteConfirmTitle: 'Clear all fields and remove the saved draft from this device?',
  deleteConfirmYes: 'Yes, Delete Draft',
  deleteConfirmCancel: 'Cancel',
  draftDeletedLabel: 'Draft deleted',
  moveUp: 'Move up',
  moveDown: 'Move down',
  removeItem: 'Remove',
  emptyPreviewTitle: 'Your CV preview appears here',
  emptyPreviewDesc:
    'Fill in your identity or add sections to preview. Hidden or empty sections are omitted from the preview and PDF.',
  templateStepHeading: '1. Choose a Professional Template',
  templateStepHint:
    'Switching templates keeps all your content, renamed titles, custom sections, photo, and language versions intact.',
  categoryLabels: {
    defaultRecommended: 'Recommended for Online Applications',
  },
  stylePanel: {
    title: 'Typography & Layout Controls',
    fontSize: 'Font Size',
    fontOptions: { compact: 'Compact', normal: 'Normal', large: 'Large' },
    spacing: 'Spacing',
    spacingOptions: { tight: 'Tight', normal: 'Normal', relaxed: 'Relaxed' },
    margin: 'Margins',
    marginOptions: { narrow: 'Narrow', normal: 'Standard', wide: 'Wide' },
    accent: 'Accent Color',
    accentAuto: 'Template Default',
  },
  photoPanel: {
    title: 'Profile Photo',
    uploadBtn: 'Upload Photo',
    replaceBtn: 'Change Photo',
    hideBtn: 'Hide Photo',
    showBtn: 'Show Photo',
    deleteBtn: 'Delete Photo',
    unsupportedHint: 'Selected ATS template omits photos automatically. Your uploaded photo stays saved.',
    hiddenNotice: 'Photo hidden from CV & PDF (file remains saved in draft).',
    cropModalTitle: 'Crop Profile Photo',
    zoomLabel: 'Zoom',
    shapeLabel: 'Frame Shape',
    shapes: { rounded: 'Rounded', circle: 'Circle', square: 'Square' },
    applyCropBtn: 'Use Cropped Photo',
    cancelCropBtn: 'Cancel',
    dragHint: 'Drag image inside frame to reposition.',
  },
  sectionEditor: {
    title: 'CV Sections',
    addSectionBtn: 'Add Section',
    addSectionHeading: 'Create New Section',
    newSectionTitleLabel: 'Section Title',
    newSectionTitlePh: 'e.g. Research, Volunteer Work, Publications',
    newSectionFormatLabel: 'Section Format',
    createSectionBtn: 'Create Section',
    cancelBtn: 'Cancel',
    formats: {
      paragraph: 'Paragraph',
      bullets: 'Bullet Points',
      skills: 'Skills / Tag List',
      entries: 'Dated Entries',
    },
    renameLabel: 'Section Heading',
    hideSection: 'Hide section',
    showSection: 'Show section',
    duplicateSection: 'Duplicate section',
    deleteSection: 'Delete section',
    dragHint: 'Drag or use Up / Down buttons',
    hiddenTag: 'Hidden',
    emptyTag: 'Empty',
    addBulletBtn: 'Add Bullet',
    addSkillBtn: 'Add Row',
    addEntryBtn: 'Add Entry',
    paragraphPh: 'Write concise summary or narrative paragraph...',
    bulletPh: 'Describe an accomplishment or key point...',
    skillCategoryPh: 'Category (e.g. CAD & FEA)',
    skillItemsPh: 'Comma-separated skills (e.g. SolidWorks, ANSYS, Python)',
    entryTitleLabel: 'Title / Role / Degree',
    entryTitlePh: 'e.g. Process Engineer / Thesis Study',
    entrySubtitleLabel: 'Organization / Institution',
    entrySubtitlePh: 'e.g. PT Nusantara Energi / Universitas Gadjah Mada',
    entryPeriodLabel: 'Date / Period',
    entryPeriodPh: 'e.g. 2024 – 2025',
    entryLinkLabel: 'Link (Optional)',
    entryLinkPh: 'https://...',
    entryDescLabel: 'Summary / Description (Optional)',
    entryDescPh: 'Short overview or context...',
    entryBulletsLabel: 'Bullet Points',
  },
  translationPanel: {
    title: 'CV Content Language & Translation',
    uiLanguageNote: 'Separate from interface language in top bar.',
    contentLanguageLabel: 'CV Content Language',
    sourceManuscriptTag: 'Original Manuscript',
    translatedVersionTag: 'Translated Version (Editable)',
    languageNames: {
      id: 'Indonesian (Bahasa Indonesia)',
      en: 'English',
      'zh-CN': 'Simplified Chinese (简体中文)',
      ja: 'Japanese (日本語)',
      ko: 'Korean (한국어)',
      ru: 'Russian (Русский)',
    },
    translateActionBtn: 'Translate CV',
    scopeLabel: 'Translation Scope',
    scopeAll: 'All Sections',
    scopeSingle: 'Selected Section Only',
    targetSectionSelectLabel: 'Select Section',
    translateAllNow: 'Translate All Sections',
    translateSelectedNow: 'Re-translate Selected Section',
    backToSourceBtn: 'Edit Original Manuscript',
    statusOnDeviceSuccess: 'Translated on-device directly in your browser. Review and refine any text below.',
    statusExternalSuccess: 'Translated via external service. Review and refine any text below.',
    statusManualCreated: 'Created isolated language copy preserving dates, contacts, names, and links for manual editing.',
    manualEditedBadge: 'Manually Edited',
    consentTitle: 'External Translation Permission Needed',
    consentBody:
      'On-device translation is unavailable for this language pair in your browser. Sending text externally requires your approval. Personal contact details, links, dates, and company names are excluded.',
    consentPayloadLabel: 'Sections queued to translate:',
    consentApproveBtn: 'Approve & Translate',
    consentManualBtn: 'Copy to Manual Language Editor Instead',
    consentCancelBtn: 'Cancel',
    unconnectedTitle: 'Translation Service Not Connected',
    unconnectedBody:
      'Neither on-device browser translation nor an external translation endpoint is connected in this environment. No simulated text was generated. You can create an isolated copy for this language and edit it manually.',
    openManualCopyBtn: 'Open Isolated Language Editor (Manual)',
  },
  identity: {
    title: 'Identity & Contact',
    fullName: 'Full Name',
    fullNamePh: 'e.g. Nadia Kusuma',
    targetRole: 'Target Position / Role',
    targetRolePh: 'e.g. Mechanical Engineer / Researcher',
    email: 'Email',
    emailPh: 'name@example.com',
    phone: 'Phone',
    phonePh: '+62 812 0000 0000',
    location: 'Domicile / City',
    locationPh: 'e.g. Yogyakarta, Indonesia',
    linkedin: 'LinkedIn',
    linkedinPh: 'linkedin.com/in/username',
    portfolio: 'Portfolio / Website',
    portfolioPh: 'https://yourportfolio.com',
  },
};

const ID_PACK: CustomCvLocalePack = {
  entryButton: 'CV Studio',
  ownerCvButton: 'CV Pemilik Portfolio',
  badgeText: 'CV Studio · Editor Lokal Tanpa Server',
  studioTitle: 'CV Studio',
  studioLead:
    'Rancang CV profesional dengan pemisahan data dan desain, bagian yang bebas diatur, crop foto opsional, versi multibahasa yang dapat diedit, serta unduhan PDF A4.',
  steps: {
    template: 'Pilih Template',
    form: 'Edit & Rancang',
    preview: 'Pratinjau & PDF',
  },
  mobileTabs: {
    form: 'Edit',
    design: 'Desain',
    preview: 'Pratinjau',
  },
  actionBar: {
    template: 'Template',
    design: 'Desain',
    language: 'Bahasa',
    saveDraft: 'Simpan Draf',
    downloadPdf: 'Unduh PDF',
  },
  startModes: {
    label: 'Mode Awal',
    starterBtn: 'Bagian Bawaan Template',
    blankBtn: 'Mulai dari CV Kosong',
    starterConfirm: 'Bagian bawaan CV dimuat.',
    blankConfirm: 'Memulai dengan kanvas CV kosong.',
  },
  nextStep: 'Lanjut ke Editor',
  prevStep: 'Kembali',
  downloadPdf: 'Unduh PDF',
  generatingPdf: 'Menyiapkan PDF...',
  saveDraft: 'Simpan Draf di Perangkat Ini',
  restoreDraft: 'Pulihkan Draf',
  draftRestoredLabel: 'Draf tersimpan berhasil dipulihkan',
  noDraftToRestore: 'Belum ada draf tersimpan di perangkat ini',
  draftSavedLabel: 'Draf tersimpan di perangkat ini',
  deleteDraft: 'Hapus Draf',
  deleteConfirmTitle: 'Kosongkan semua data dan hapus draf yang tersimpan di perangkat ini?',
  deleteConfirmYes: 'Ya, Hapus Draf',
  deleteConfirmCancel: 'Batal',
  draftDeletedLabel: 'Draf berhasil dihapus',
  moveUp: 'Naikkan urutan',
  moveDown: 'Turunkan urutan',
  removeItem: 'Hapus',
  emptyPreviewTitle: 'Pratinjau CV Anda muncul di sini',
  emptyPreviewDesc:
    'Isi identitas atau tambahkan bagian di editor. Bagian yang kosong atau disembunyikan tidak masuk ke pratinjau maupun PDF.',
  templateStepHeading: '1. Pilih Template Desain CV',
  templateStepHint:
    'Mengganti template mempertahankan seluruh data, judul bagian buatan Anda, bagian tambahan, foto, dan versi terjemahan.',
  categoryLabels: {
    defaultRecommended: 'Pilihan Awal untuk Lamaran Online',
  },
  stylePanel: {
    title: 'Pengaturan Tampilan & Tata Letak',
    fontSize: 'Ukuran Huruf',
    fontOptions: { compact: 'Ringkas', normal: 'Normal', large: 'Besar' },
    spacing: 'Jarak',
    spacingOptions: { tight: 'Rapat', normal: 'Normal', relaxed: 'Lega' },
    margin: 'Margin',
    marginOptions: { narrow: 'Sempit', normal: 'Standar', wide: 'Lebar' },
    accent: 'Warna Aksen',
    accentAuto: 'Bawaan Template',
  },
  photoPanel: {
    title: 'Foto Profil',
    uploadBtn: 'Unggah Foto',
    replaceBtn: 'Ganti Foto',
    hideBtn: 'Sembunyikan Foto',
    showBtn: 'Tampilkan Foto',
    deleteBtn: 'Hapus Foto',
    unsupportedHint: 'Template ATS tanpa foto tidak menampilkan gambar. Foto unggahan Anda tetap tersimpan.',
    hiddenNotice: 'Foto sedang disembunyikan dari CV & PDF.',
    cropModalTitle: 'Atur Crop Foto Profil',
    zoomLabel: 'Perbesaran',
    shapeLabel: 'Bentuk Bingkai',
    shapes: { rounded: 'Sudut Halus', circle: 'Lingkaran', square: 'Persegi' },
    applyCropBtn: 'Gunakan Foto Ini',
    cancelCropBtn: 'Batal',
    dragHint: 'Geser foto di dalam bingkai untuk memposisikan wajah.',
  },
  sectionEditor: {
    title: 'Susunan Bagian CV',
    addSectionBtn: 'Tambah Bagian',
    addSectionHeading: 'Tambah Bagian Baru',
    newSectionTitleLabel: 'Judul Bagian',
    newSectionTitlePh: 'mis. Research, Publikasi, Organisasi',
    newSectionFormatLabel: 'Pilih Format Bagian',
    createSectionBtn: 'Tambahkan Bagian',
    cancelBtn: 'Batal',
    formats: {
      paragraph: 'Paragraf',
      bullets: 'Poin-Poin',
      skills: 'Daftar Keterampilan',
      entries: 'Daftar Entri dengan Tanggal',
    },
    renameLabel: 'Judul Bagian',
    hideSection: 'Sembunyikan bagian',
    showSection: 'Tampilkan bagian',
    duplicateSection: 'Gandakan bagian',
    deleteSection: 'Hapus bagian',
    dragHint: 'Seret atau gunakan tombol Naik / Turun',
    hiddenTag: 'Disembunyikan',
    emptyTag: 'Kosong',
    addBulletBtn: 'Tambah Poin',
    addSkillBtn: 'Tambah Baris',
    addEntryBtn: 'Tambah Entri',
    paragraphPh: 'Tulis ringkasan atau uraian paragraf yang padat...',
    bulletPh: 'Tulis poin pencapaian atau tanggung jawab...',
    skillCategoryPh: 'Kategori (mis. Simulasi & CAD)',
    skillItemsPh: 'Daftar keahlian dipisah koma (mis. SolidWorks, ANSYS, Python)',
    entryTitleLabel: 'Judul / Posisi / Gelar',
    entryTitlePh: 'mis. Asisten Peneliti / S1 Teknik Mesin',
    entrySubtitleLabel: 'Institusi / Perusahaan',
    entrySubtitlePh: 'mis. Universitas Gadjah Mada / PT Pertamina',
    entryPeriodLabel: 'Periode / Tanggal',
    entryPeriodPh: 'mis. 2024 – 2025',
    entryLinkLabel: 'Tautan (Opsional)',
    entryLinkPh: 'https://...',
    entryDescLabel: 'Ringkasan / Deskripsi (Opsional)',
    entryDescPh: 'Keterangan singkat atau konteks...',
    entryBulletsLabel: 'Poin Detail',
  },
  translationPanel: {
    title: 'Bahasa Isi CV & Terjemahan',
    uiLanguageNote: 'Terpisah dari bahasa antarmuka menu website.',
    contentLanguageLabel: 'Bahasa Isi CV',
    sourceManuscriptTag: 'Naskah Asli',
    translatedVersionTag: 'Versi Bahasa Terpisah (Dapat Diedit)',
    languageNames: {
      id: 'Indonesia',
      en: 'Inggris (English)',
      'zh-CN': 'Mandarin Sederhana (简体中文)',
      ja: 'Jepang (日本語)',
      ko: 'Korea (한국어)',
      ru: 'Rusia (Русский)',
    },
    translateActionBtn: 'Terjemahkan CV',
    scopeLabel: 'Cakupan Terjemahan',
    scopeAll: 'Seluruh Bagian',
    scopeSingle: 'Satu Bagian Terpilih',
    targetSectionSelectLabel: 'Pilih Bagian',
    translateAllNow: 'Terjemahkan Seluruh Bagian',
    translateSelectedNow: 'Terjemahkan Bagian Ini Saja',
    backToSourceBtn: 'Kembali ke Naskah Asli',
    statusOnDeviceSuccess: 'Berhasil diterjemahkan di perangkat Anda. Periksa dan perbaiki hasilnya sebelum mengunduh PDF.',
    statusExternalSuccess: 'Berhasil diterjemahkan melalui layanan terjemahan. Silakan tinjau hasilnya sebelum mengunduh PDF.',
    statusManualCreated: 'Versi bahasa terpisah disiapkan untuk penyuntingan manual tanpa mengubah naskah asli, kontak, tanggal, atau tautan.',
    manualEditedBadge: 'Diedit Manual',
    consentTitle: 'Izin Pengiriman ke Layanan Terjemahan Eksternal',
    consentBody:
      'Penerjemahan di perangkat untuk pasangan bahasa ini belum tersedia di browser Anda. Sebelum mengirim ke layanan eksternal, harap konfirmasi bagian berikut yang akan diterjemahkan (kontak, nama, institusi, tanggal, dan tautan tetap tidak dikirim):',
    consentPayloadLabel: 'Bagian yang akan dikirim:',
    consentApproveBtn: 'Izinkan & Terjemahkan',
    consentManualBtn: 'Salin ke Editor Manual Saja',
    consentCancelBtn: 'Batal',
    unconnectedTitle: 'Layanan Terjemahan Belum Terhubung',
    unconnectedBody:
      'Penerjemahan di perangkat belum tersedia untuk pasangan bahasa ini dan layanan terjemahan eksternal belum terhubung. Sistem tidak menampilkan terjemahan simulasi palsu. Silakan gunakan editor manual pada versi bahasa terpisah.',
    openManualCopyBtn: 'Buka Versi Bahasa untuk Edit Manual',
  },
  identity: {
    title: 'Identitas & Kontak',
    fullName: 'Nama Lengkap',
    fullNamePh: 'mis. Nadia Kusuma',
    targetRole: 'Posisi / Fokus Peran',
    targetRolePh: 'mis. Mechanical Engineer / Researcher',
    email: 'Email',
    emailPh: 'nama@email.com',
    phone: 'Telepon',
    phonePh: '+62 812 0000 0000',
    location: 'Domisili',
    locationPh: 'mis. Yogyakarta, Indonesia',
    linkedin: 'LinkedIn',
    linkedinPh: 'linkedin.com/in/username',
    portfolio: 'Portfolio / Website',
    portfolioPh: 'https://portfolioanda.com',
  },
};

const ZH_PACK: CustomCvLocalePack = {
  ...EN_PACK,
  entryButton: 'CV Studio',
  ownerCvButton: '作品集简历',
  badgeText: 'CV Studio · 本地隐私工作台',
  studioTitle: 'CV Studio 简历工作台',
  studioLead: '分离简历内容与模板设计，支持自定义模块、可选照片裁剪、多语言独立版本编辑以及 A4 PDF 导出。',
  steps: { template: '选择模板', form: '编辑与设计', preview: '预览与下载' },
  mobileTabs: { form: '编辑', design: '设计', preview: '预览' },
  actionBar: {
    template: '模板',
    design: '设计设置',
    language: '语言',
    saveDraft: '保存草稿',
    downloadPdf: '下载 PDF',
  },
  nextStep: '继续编辑',
  prevStep: '返回',
  downloadPdf: '下载 PDF',
  generatingPdf: '正在生成 PDF...',
  saveDraft: '保存草稿到此设备',
  restoreDraft: '恢复草稿',
  draftRestoredLabel: '已从本设备恢复草稿',
  noDraftToRestore: '此设备上暂无已保存的草稿',
  draftSavedLabel: '草稿已保存至本设备',
  deleteDraft: '删除草稿',
  deleteConfirmTitle: '确认清空所有内容并删除本地保存的草稿吗？',
  deleteConfirmYes: '确认删除',
  deleteConfirmCancel: '取消',
  draftDeletedLabel: '草稿已删除',
};

const JA_PACK: CustomCvLocalePack = {
  ...EN_PACK,
  entryButton: 'CV Studio',
  ownerCvButton: 'ポートフォリオCV',
  badgeText: 'CV Studio · ローカル専用ワークスペース',
  studioTitle: 'CV Studio',
  studioLead: 'データとデザインを分離し、自由なセクション編集、写真トリミング、複数言語バージョン管理、A4 PDF出力に対応。',
  steps: { template: 'テンプレート選択', form: '編集・デザイン', preview: 'プレビュー・PDF' },
  mobileTabs: { form: '編集', design: 'デザイン', preview: 'プレビュー' },
  actionBar: {
    template: 'テンプレート',
    design: 'デザイン設定',
    language: '言語',
    saveDraft: '下書き保存',
    downloadPdf: 'PDF出力',
  },
  nextStep: 'エディタへ進む',
  prevStep: '戻る',
  downloadPdf: 'PDFをダウンロード',
  generatingPdf: 'PDF生成中...',
  saveDraft: 'この端末に下書き保存',
  restoreDraft: '下書きを復元',
  draftRestoredLabel: '端末の下書きを復元しました',
  noDraftToRestore: '保存された下書きが見つかりません',
  draftSavedLabel: 'この端末に下書きを保存しました',
  deleteDraft: '下書きを削除',
  deleteConfirmTitle: 'すべての内容と保存済みの下書きを削除しますか？',
  deleteConfirmYes: '削除する',
  deleteConfirmCancel: 'キャンセル',
  draftDeletedLabel: '下書きを削除しました',
};

const KO_PACK: CustomCvLocalePack = {
  ...EN_PACK,
  entryButton: 'CV Studio',
  ownerCvButton: '포트폴리오 CV',
  badgeText: 'CV Studio · 브라우저 전용 작업실',
  studioTitle: 'CV Studio',
  studioLead: '이력서 데이터와 템플릿을 분리해 자유롭게 섹션을 구성하고, 사진 자르기 및 다국어 버전을 편집해 A4 PDF로 저장하세요.',
  steps: { template: '템플릿 선택', form: '편집 및 디자인', preview: '미리보기 및 PDF' },
  mobileTabs: { form: '편집', design: '디자인', preview: '미리보기' },
  actionBar: {
    template: '템플릿',
    design: '디자인 설정',
    language: '언어',
    saveDraft: '임시저장',
    downloadPdf: 'PDF 다운로드',
  },
  nextStep: '편집으로 계속',
  prevStep: '이전',
  downloadPdf: 'PDF 다운로드',
  generatingPdf: 'PDF 생성 중...',
  saveDraft: '이 기기에 임시저장',
  restoreDraft: '임시저장 복원',
  draftRestoredLabel: '저장된 임시저장본을 복원했습니다',
  noDraftToRestore: '이 기기에 저장된 임시저장이 없습니다',
  draftSavedLabel: '이 기기에 임시저장되었습니다',
  deleteDraft: '임시저장 삭제',
  deleteConfirmTitle: '입력한 내용과 이 기기의 임시저장본을 모두 삭제하시겠습니까?',
  deleteConfirmYes: '삭제',
  deleteConfirmCancel: '취소',
  draftDeletedLabel: '임시저장이 삭제되었습니다',
};

const RU_PACK: CustomCvLocalePack = {
  ...EN_PACK,
  entryButton: 'CV Studio',
  ownerCvButton: 'Резюме автора',
  badgeText: 'CV Studio · Локальный редактор без сервера',
  studioTitle: 'CV Studio',
  studioLead: 'Разделяйте данные и дизайн, добавляйте свои разделы, редактируйте языковые версии и экспортируйте резюме в PDF формата A4.',
  steps: { template: 'Выбор шаблона', form: 'Редактор', preview: 'Просмотр и PDF' },
  mobileTabs: { form: 'Редактор', design: 'Дизайн', preview: 'Просмотр' },
  actionBar: {
    template: 'Шаблон',
    design: 'Дизайн',
    language: 'Язык',
    saveDraft: 'Сохранить',
    downloadPdf: 'Скачать PDF',
  },
  nextStep: 'Перейти к редактированию',
  prevStep: 'Назад',
  downloadPdf: 'Скачать PDF',
  generatingPdf: 'Создание PDF...',
  saveDraft: 'Сохранить черновик на устройстве',
  restoreDraft: 'Восстановить черновик',
  draftRestoredLabel: 'Черновик восстановлен с этого устройства',
  noDraftToRestore: 'На устройстве нет сохранённого черновика',
  draftSavedLabel: 'Черновик сохранён на устройстве',
  deleteDraft: 'Удалить черновик',
  deleteConfirmTitle: 'Очистить все поля и удалить черновик с этого устройства?',
  deleteConfirmYes: 'Удалить',
  deleteConfirmCancel: 'Отмена',
  draftDeletedLabel: 'Черновик удалён',
};

export const CUSTOM_CV_TRANSLATIONS: Record<SupportedLanguage, CustomCvLocalePack> = {
  en: EN_PACK,
  id: ID_PACK,
  'zh-CN': ZH_PACK,
  ja: JA_PACK,
  ko: KO_PACK,
  ru: RU_PACK,
};
