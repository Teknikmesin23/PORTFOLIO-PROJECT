import type { SupportedLanguage } from '@/src/utils/portfolio';
import type { PersonalNoteEntry } from '@/src/data/ceritakuBook';

export interface BookReaderStrings {
  backToArchive: string;
  archiveShort: string;
  openBook: string;
  continueLabel: string;
  scrollMode: string;
  bookMode: string;
  scrollShort: string;
  toc: string;
  previous: string;
  next: string;
  saved: string;
  bookmark: string;
  link: string;
  copied: string;
  copy: string;
  share: string;
  shared: string;
  close: string;
  readBook: string;
  viewDetails: string;
  openSourceChapter: string;
  soundOn: string;
  soundOff: string;
  pageShort: string;
  pagesWord: string;
  minReadWord: string;
  wordsWord: string;
  pubYear: string;
  storyPeriod: string;
  languageLabel: string;
  readingTime: string;
  publisher: string;
  location: string;
  plannedSigning: string;
  genreLabel: string;
  sourceLabel: string;
  personalNotesEyebrow: string;
  notesWord: string;
  noteWord: string;
  endOfChapterLine: string;
  signatureStatusNote: string;
  signatureAltPrefix: string;
  tocOfParts: (count: number) => string;
  tocPageLabel: (current: number, total: number) => string;
  prevPageAria: string;
  nextPageAria: string;
  openBookAria: string;
  addBookmarkAria: string;
  removeBookmarkAria: string;
  copyChapterLinkAria: string;
  closeNoteAria: string;
  closeDetailsAria: string;
  themeLightAria: string;
  themeDarkAria: string;
  bookDetailsBadge: string;
  personalNotesTitle: string;
  personalNotesSubtitle: string;
  copyrightTitle: string;
}

export interface LocalizedBookMeta {
  subtitle: string;
  description: string;
  featuredQuote: string;
  genre: string;
  languageName: string;
  plannedSigningDate: string;
  edition: string;
  publisher: string;
}

export interface LocalizedNoteText {
  title: string;
  subtitle: string;
  quote: string;
  reflection: string;
  sourceLabel: string;
  tags: string[];
}

export interface LocalizedChapterLabel {
  label: string;
  title: string;
}

export const BOOK_READER_STRINGS: Record<SupportedLanguage, BookReaderStrings> = {
  en: {
    backToArchive: 'Back to Archive',
    archiveShort: 'Archive',
    openBook: 'Open Book',
    continueLabel: 'Continue',
    scrollMode: 'Scroll Mode',
    bookMode: 'Book Mode',
    scrollShort: 'Scroll',
    toc: 'Contents',
    previous: 'Previous',
    next: 'Next',
    saved: 'Saved',
    bookmark: 'Bookmark',
    link: 'Link',
    copied: 'Copied',
    copy: 'Copy',
    share: 'Share',
    shared: 'Ready to Share',
    close: 'Close',
    readBook: 'Read Book',
    viewDetails: 'View Details',
    openSourceChapter: 'Open Source Chapter',
    soundOn: 'Sound On',
    soundOff: 'Sound Off',
    pageShort: 'P.',
    pagesWord: 'pages',
    minReadWord: 'min read',
    wordsWord: 'words',
    pubYear: 'Published',
    storyPeriod: 'Story Period',
    languageLabel: 'Language',
    readingTime: 'Reading Time',
    publisher: 'Publisher',
    location: 'Location',
    plannedSigning: 'Planned Signing',
    genreLabel: 'Genre',
    sourceLabel: 'Source',
    personalNotesEyebrow: 'Personal Notes',
    notesWord: 'Notes',
    noteWord: 'Note',
    endOfChapterLine: 'The end of a chapter, not the end of my story.',
    signatureStatusNote: 'Author digital signature · planned first-edition signing.',
    signatureAltPrefix: 'Digital signature of',
    tocOfParts: (count) => `Contents (${count} parts)`,
    tocPageLabel: (curr, total) => `${curr} / ${total}`,
    prevPageAria: 'Previous page',
    nextPageAria: 'Next page',
    openBookAria: 'Open book',
    addBookmarkAria: 'Bookmark this page',
    removeBookmarkAria: 'Remove bookmark',
    copyChapterLinkAria: 'Copy link to active chapter',
    closeNoteAria: 'Close note',
    closeDetailsAria: 'Close book details',
    themeLightAria: 'Switch to light mode',
    themeDarkAria: 'Switch to dark mode',
    bookDetailsBadge: 'Books / E-books',
    personalNotesTitle: 'Fragments of Becoming',
    personalNotesSubtitle: 'Lessons, reflections, and quiet reminders from a life still unfolding.',
    copyrightTitle: 'Copyright & Publication Information',
  },
  id: {
    backToArchive: 'Kembali ke Arsip',
    archiveShort: 'Arsip',
    openBook: 'Buka Buku',
    continueLabel: 'Lanjutkan',
    scrollMode: 'Mode Gulir',
    bookMode: 'Mode Buku',
    scrollShort: 'Gulir',
    toc: 'Daftar Isi',
    previous: 'Sebelumnya',
    next: 'Berikutnya',
    saved: 'Tersimpan',
    bookmark: 'Tandai',
    link: 'Tautan',
    copied: 'Disalin',
    copy: 'Salin',
    share: 'Bagikan',
    shared: 'Siap Dibagikan',
    close: 'Tutup',
    readBook: 'Baca Buku',
    viewDetails: 'Lihat Detail',
    openSourceChapter: 'Buka Bab Asal',
    soundOn: 'Suara Aktif',
    soundOff: 'Suara Mati',
    pageShort: 'Hal',
    pagesWord: 'halaman',
    minReadWord: 'menit baca',
    wordsWord: 'kata',
    pubYear: 'Tahun Terbit',
    storyPeriod: 'Periode Kisah',
    languageLabel: 'Bahasa',
    readingTime: 'Estimasi Baca',
    publisher: 'Penerbit',
    location: 'Lokasi',
    plannedSigning: 'Rencana Tanda Tangan',
    genreLabel: 'Genre',
    sourceLabel: 'Sumber',
    personalNotesEyebrow: 'Catatan Pribadi',
    notesWord: 'Catatan',
    noteWord: 'Catatan',
    endOfChapterLine: 'Akhir sebuah bab, bukan akhir dari ceritaku.',
    signatureStatusNote: 'Tanda tangan digital penulis · rencana penandatanganan edisi pertama.',
    signatureAltPrefix: 'Tanda tangan digital',
    tocOfParts: (count) => `Daftar Isi (${count} bagian)`,
    tocPageLabel: (curr, total) => `${curr} / ${total}`,
    prevPageAria: 'Halaman sebelumnya',
    nextPageAria: 'Halaman berikutnya',
    openBookAria: 'Buka buku',
    addBookmarkAria: 'Tandai halaman ini',
    removeBookmarkAria: 'Hapus penanda buku',
    copyChapterLinkAria: 'Salin tautan bab aktif',
    closeNoteAria: 'Tutup catatan',
    closeDetailsAria: 'Tutup detail buku',
    themeLightAria: 'Ganti ke mode terang',
    themeDarkAria: 'Ganti ke mode gelap',
    bookDetailsBadge: 'Buku / E-book',
    personalNotesTitle: 'Fragmen Pertumbuhan',
    personalNotesSubtitle: 'Pelajaran, perenungan, dan pengingat tenang dari hidup yang masih berjalan.',
    copyrightTitle: 'Informasi Hak Cipta & Penerbitan',
  },
  'zh-CN': {
    backToArchive: '返回档案',
    archiveShort: '档案',
    openBook: '打开书籍',
    continueLabel: '继续阅读',
    scrollMode: '滚动模式',
    bookMode: '书本模式',
    scrollShort: '滚动',
    toc: '目录',
    previous: '上一页',
    next: '下一页',
    saved: '已保存',
    bookmark: '书签',
    link: '链接',
    copied: '已复制',
    copy: '复制',
    share: '分享',
    shared: '已准备好分享',
    close: '关闭',
    readBook: '阅读书籍',
    viewDetails: '查看详情',
    openSourceChapter: '打开原章节',
    soundOn: '翻页声开',
    soundOff: '翻页声关',
    pageShort: '第',
    pagesWord: '页',
    minReadWord: '分钟阅读',
    wordsWord: '字',
    pubYear: '出版年份',
    storyPeriod: '故事时期',
    languageLabel: '语言',
    readingTime: '预计阅读',
    publisher: '出版方',
    location: '地点',
    plannedSigning: '计划签署日期',
    genreLabel: '类别',
    sourceLabel: '来源',
    personalNotesEyebrow: '个人笔记',
    notesWord: '篇笔记',
    noteWord: '笔记',
    endOfChapterLine: '一章的结束，并非我故事的终点。',
    signatureStatusNote: '作者数字签名 · 首版计划签署日期。',
    signatureAltPrefix: '数字签名：',
    tocOfParts: (count) => `目录（共 ${count} 部分）`,
    tocPageLabel: (curr, total) => `${curr} / ${total}`,
    prevPageAria: '上一页',
    nextPageAria: '下一页',
    openBookAria: '打开书籍',
    addBookmarkAria: '收藏此页',
    removeBookmarkAria: '取消书签',
    copyChapterLinkAria: '复制当前章节链接',
    closeNoteAria: '关闭笔记',
    closeDetailsAria: '关闭书籍详情',
    themeLightAria: '切换到浅色模式',
    themeDarkAria: '切换到深色模式',
    bookDetailsBadge: '书籍 / 电子书',
    personalNotesTitle: '成长的片段',
    personalNotesSubtitle: '在仍在展开的人生中，关于成长、反思与温柔的提醒。',
    copyrightTitle: '版权与出版信息',
  },
  ja: {
    backToArchive: 'アーカイブへ戻る',
    archiveShort: 'アーカイブ',
    openBook: '本を開く',
    continueLabel: '続きを読む',
    scrollMode: 'スクロール',
    bookMode: 'ブック',
    scrollShort: 'スクロール',
    toc: '目次',
    previous: '前へ',
    next: '次へ',
    saved: '保存済み',
    bookmark: 'しおり',
    link: 'リンク',
    copied: 'コピー済み',
    copy: 'コピー',
    share: '共有',
    shared: '共有できます',
    close: '閉じる',
    readBook: '本を読む',
    viewDetails: '詳細を見る',
    openSourceChapter: '元の章を開く',
    soundOn: '効果音オン',
    soundOff: '効果音オフ',
    pageShort: 'P.',
    pagesWord: 'ページ',
    minReadWord: '分で読了',
    wordsWord: '語',
    pubYear: '発行年',
    storyPeriod: '時代背景',
    languageLabel: '言語',
    readingTime: '読了目安',
    publisher: '発行元',
    location: '場所',
    plannedSigning: '署名予定日',
    genreLabel: 'ジャンル',
    sourceLabel: '出典',
    personalNotesEyebrow: '個人ノート',
    notesWord: '件のノート',
    noteWord: 'ノート',
    endOfChapterLine: '一つの章の終わりは、物語の終わりではない。',
    signatureStatusNote: '著者のデジタル署名 · 初版署名予定。',
    signatureAltPrefix: 'デジタル署名：',
    tocOfParts: (count) => `目次（全 ${count} 部）`,
    tocPageLabel: (curr, total) => `${curr} / ${total}`,
    prevPageAria: '前のページ',
    nextPageAria: '次のページ',
    openBookAria: '本を開く',
    addBookmarkAria: 'このページをしおりに保存',
    removeBookmarkAria: 'しおりを外す',
    copyChapterLinkAria: '現在の章リンクをコピー',
    closeNoteAria: 'ノートを閉じる',
    closeDetailsAria: '本の詳細を閉じる',
    themeLightAria: 'ライトモードへ切替',
    themeDarkAria: 'ダークモードへ切替',
    bookDetailsBadge: '書籍 / 電子書籍',
    personalNotesTitle: '成長の断片',
    personalNotesSubtitle: '今も続く人生の中で見つけた、静かな学びと省察の記録。',
    copyrightTitle: '著作権・発行情報',
  },
  ko: {
    backToArchive: '아카이브로 돌아가기',
    archiveShort: '아카이브',
    openBook: '책 열기',
    continueLabel: '이어 읽기',
    scrollMode: '스크롤 모드',
    bookMode: '책 모드',
    scrollShort: '스크롤',
    toc: '목차',
    previous: '이전',
    next: '다음',
    saved: '저장됨',
    bookmark: '북마크',
    link: '링크',
    copied: '복사됨',
    copy: '복사',
    share: '공유',
    shared: '공유 준비됨',
    close: '닫기',
    readBook: '책 읽기',
    viewDetails: '상세 보기',
    openSourceChapter: '원본 장 열기',
    soundOn: '소리 켜짐',
    soundOff: '소리 꺼짐',
    pageShort: '쪽',
    pagesWord: '쪽',
    minReadWord: '분 소요',
    wordsWord: '단어',
    pubYear: '출판 연도',
    storyPeriod: '이야기 기간',
    languageLabel: '언어',
    readingTime: '예상 독서 시간',
    publisher: '출판사',
    location: '지역',
    plannedSigning: '서명 예정일',
    genreLabel: '장르',
    sourceLabel: '출처',
    personalNotesEyebrow: '개인 노트',
    notesWord: '개의 노트',
    noteWord: '노트',
    endOfChapterLine: '한 장의 끝은 내 이야기의 끝이 아니다.',
    signatureStatusNote: '저자 디지털 서명 · 초판 서명 예정.',
    signatureAltPrefix: '디지털 서명:',
    tocOfParts: (count) => `목차 (${count}부)`,
    tocPageLabel: (curr, total) => `${curr} / ${total}`,
    prevPageAria: '이전 페이지',
    nextPageAria: '다음 페이지',
    openBookAria: '책 열기',
    addBookmarkAria: '이 페이지 북마크',
    removeBookmarkAria: '북마크 제거',
    copyChapterLinkAria: '현재 장 링크 복사',
    closeNoteAria: '노트 닫기',
    closeDetailsAria: '도서 정보 닫기',
    themeLightAria: '라이트 모드로 전환',
    themeDarkAria: '다크 모드로 전환',
    bookDetailsBadge: '도서 / 전자책',
    personalNotesTitle: '성장의 조각들',
    personalNotesSubtitle: '여전히 펼쳐지고 있는 삶에서 얻은 배움과 고요한 성찰.',
    copyrightTitle: '저작권 및 출판 정보',
  },
  ru: {
    backToArchive: 'Назад к архиву',
    archiveShort: 'Архив',
    openBook: 'Открыть книгу',
    continueLabel: 'Продолжить',
    scrollMode: 'Лента',
    bookMode: 'Книга',
    scrollShort: 'Лента',
    toc: 'Содержание',
    previous: 'Назад',
    next: 'Далее',
    saved: 'Сохранено',
    bookmark: 'Закладка',
    link: 'Ссылка',
    copied: 'Скопировано',
    copy: 'Копировать',
    share: 'Поделиться',
    shared: 'Готово к отправке',
    close: 'Закрыть',
    readBook: 'Читать книгу',
    viewDetails: 'Подробнее',
    openSourceChapter: 'Открыть главу',
    soundOn: 'Звук вкл',
    soundOff: 'Звук выкл',
    pageShort: 'Стр.',
    pagesWord: 'стр.',
    minReadWord: 'мин чтения',
    wordsWord: 'слов',
    pubYear: 'Год издания',
    storyPeriod: 'Период истории',
    languageLabel: 'Язык',
    readingTime: 'Время чтения',
    publisher: 'Издатель',
    location: 'Город',
    plannedSigning: 'План подписания',
    genreLabel: 'Жанр',
    sourceLabel: 'Источник',
    personalNotesEyebrow: 'Личные заметки',
    notesWord: 'заметок',
    noteWord: 'Заметка',
    endOfChapterLine: 'Конец главы, но не конец моей истории.',
    signatureStatusNote: 'Цифровая подпись автора · план подписания первого издания.',
    signatureAltPrefix: 'Цифровая подпись:',
    tocOfParts: (count) => `Содержание (${count} ч.)`,
    tocPageLabel: (curr, total) => `${curr} / ${total}`,
    prevPageAria: 'Предыдущая страница',
    nextPageAria: 'Следующая страница',
    openBookAria: 'Открыть книгу',
    addBookmarkAria: 'Добавить закладку',
    removeBookmarkAria: 'Убрать закладку',
    copyChapterLinkAria: 'Скопировать ссылку на главу',
    closeNoteAria: 'Закрыть заметку',
    closeDetailsAria: 'Закрыть сведения о книге',
    themeLightAria: 'Светлая тема',
    themeDarkAria: 'Тёмная тема',
    bookDetailsBadge: 'Книги / E-books',
    personalNotesTitle: 'Фрагменты становления',
    personalNotesSubtitle: 'Уроки, размышления и тихие напоминания из жизни, которая всё ещё продолжается.',
    copyrightTitle: 'Авторские права и сведения об издании',
  },
};

export const LOCALIZED_BOOK_META: Record<SupportedLanguage, LocalizedBookMeta> = {
  en: {
    subtitle: 'On loss, courage, and the journey of finding yourself again.',
    description:
      'Ceritaku Belum Selesai is an autobiographical reflection on learning to understand life through loss, ambition, failure, love, and the courage to begin again. Starting from a moment of grief in January 2022, it traces education, financial struggles, shifting plans, and a quiet search for what real success means. It is a reminder that life does not need to be perfect to be worth fighting for.',
    featuredQuote:
      'I have lost some of the most beautiful chapters of my life. Yet as long as God allows me to keep stepping forward, my story is not over yet.',
    genre: 'Autobiographical Literature, Personal Reflection, Self-Development, Spirituality',
    languageName: 'English / Indonesian',
    plannedSigningDate: '31 December 2026',
    edition: 'First Edition',
    publisher: 'Independent Personal Publication',
  },
  id: {
    subtitle: 'Tentang kehilangan, keberanian, dan perjalanan menemukan kembali diri sendiri.',
    description:
      'Ceritaku Belum Selesai merupakan sebuah perjalanan autobiografis tentang seorang pemuda yang berusaha memahami kehidupan melalui kehilangan, ambisi, kegagalan, cinta, dan keberanian untuk memulai kembali. Berawal dari sebuah kabar duka pada Januari 2022, kisah ini menelusuri perjalanan pendidikan, perjuangan finansial, perubahan arah hidup, hingga perenungan tentang arti keberhasilan yang sesungguhnya.',
    featuredQuote:
      'Aku telah kehilangan beberapa bab yang paling indah dalam hidupku. Namun, selama Allah masih mengizinkanku melangkah, ceritaku belum selesai.',
    genre: 'Sastra Autobiografi, Refleksi Pribadi, Pengembangan Diri, Spiritualitas',
    languageName: 'Inggris / Indonesia',
    plannedSigningDate: '31 Desember 2026',
    edition: 'Edisi Pertama',
    publisher: 'Penerbitan Pribadi Independen',
  },
  'zh-CN': {
    subtitle: '关于失去、勇气，以及重新找回自我的旅程。',
    description:
      '《Ceritaku Belum Selesai》是一部自传体反思随笔，记录了在失去、野心、挫折与爱之中学习理解人生，并鼓起勇气重新出发的历程。故事始于2022年1月的一段哀痛，回顾求学、财务挑战、人生转折与对真正成功含义的思考。',
    featuredQuote:
      '我曾失去生命中最美好的一些篇章。但只要上天仍允许我继续前行，我的故事就尚未结束。',
    genre: '自传文学、个人反思、自我成长、精神沉思',
    languageName: '印度尼西亚语（中文界面）',
    plannedSigningDate: '2026年12月31日',
    edition: '第一版',
    publisher: '独立个人出版',
  },
  ja: {
    subtitle: '喪失、勇気、そして自分自身を取り戻す旅について。',
    description:
      '『Ceritaku Belum Selesai』は、喪失・野心・失敗・愛を通して人生を理解し、もう一度歩き出す勇気を綴った自伝的エッセイです。2022年1月の悲しみから始まり、学び、経済的な試練、進路の変化、そして本当の成功とは何かを見つめ直します。',
    featuredQuote:
      '人生で最も美しいいくつかの章を失った。それでも神が前へ進むことを許してくれる限り、私の物語はまだ終わっていない。',
    genre: '自伝文学・個人エッセイ・自己成長・精神性',
    languageName: 'インドネシア語（日本語 UI）',
    plannedSigningDate: '2026年12月31日',
    edition: '初版',
    publisher: '自主個人出版',
  },
  ko: {
    subtitle: '상실과 용기, 그리고 자신을 다시 찾아가는 여정에 대하여.',
    description:
      '『Ceritaku Belum Selesai』는 상실, 야망, 실패, 사랑을 통과하며 삶을 이해하고 다시 시작할 용기를 배우는 자전적 에세이입니다. 2022년 1월의 슬픔에서 출발해 학업, 경제적 도전, 방향 전환, 진정한 성공의 의미를 성찰합니다.',
    featuredQuote:
      '삶의 가장 아름다운 몇몇 장을 잃었다. 하지만 신께서 계속 걸어갈 수 있게 허락하시는 한, 나의 이야기는 아직 끝나지 않았다.',
    genre: '자전적 문학 · 개인 성찰 · 자기계발 · 영성',
    languageName: '인도네시아어 (한국어 UI)',
    plannedSigningDate: '2026년 12월 31일',
    edition: '초판',
    publisher: '독립 개인 출판',
  },
  ru: {
    subtitle: 'О потере, смелости и пути к возвращению к самому себе.',
    description:
      '«Ceritaku Belum Selesai» это автобиографическое размышление о том, как учиться понимать жизнь через утрату, амбиции, неудачи, любовь и смелость начать заново. Начиная с января 2022 года, книга охватывает учёбу, финансовые трудности, смену курса и поиск настоящего смысла успеха.',
    featuredQuote:
      'Я потерял несколько самых прекрасных глав своей жизни. Но пока Бог позволяет мне идти вперёд, моя история ещё не окончена.',
    genre: 'Автобиографическая проза, личные размышления, саморазвитие, духовность',
    languageName: 'Индонезийский (интерфейс RU)',
    plannedSigningDate: '31 декабря 2026',
    edition: 'Первое издание',
    publisher: 'Независимое личное издание',
  },
};

export const LOCALIZED_CHAPTER_LABELS: Record<
  SupportedLanguage,
  Record<string, LocalizedChapterLabel>
> = {
  en: {
    persembahan: { label: 'Dedication', title: 'Dedication' },
    prolog: { label: 'Prologue', title: 'Before I Became Who I Am' },
    'bab-1': { label: 'Ch. I', title: 'The January That Changed Everything' },
    'bab-2': { label: 'Ch. II', title: 'The Door That Finally Opened' },
    'bab-3': { label: 'Ch. III', title: 'When Life Changed the Plan' },
    'bab-4': { label: 'Ch. IV', title: 'The Price of Ambition' },
    'bab-5': { label: 'Ch. V', title: 'September & All That Left' },
    'bab-6': { label: 'Ch. VI', title: 'A City, a Lowest Point' },
    'bab-7': { label: 'Ch. VII', title: 'Before Becoming Someone' },
    'bab-8': { label: 'Ch. VIII', title: 'For the Years Ahead' },
    epilog: { label: 'Epilogue', title: 'My Story Is Not Over Yet' },
    doa: { label: 'Prayer', title: 'To You I Entrust Everything' },
    'catatan-penulis': { label: 'Closing', title: "Author's Closing Note" },
    'hak-cipta': { label: 'Colophon', title: 'Copyright & Edition' },
  },
  id: {
    persembahan: { label: 'Persembahan', title: 'Persembahan' },
    prolog: { label: 'Prolog', title: 'Sebelum Aku Menjadi Diriku' },
    'bab-1': { label: 'Bab I', title: 'Januari yang Mengubah Segalanya' },
    'bab-2': { label: 'Bab II', title: 'Pintu yang Akhirnya Terbuka' },
    'bab-3': { label: 'Bab III', title: 'Ketika Hidup Mengubah Rencana' },
    'bab-4': { label: 'Bab IV', title: 'Harga dari Sebuah Ambisi' },
    'bab-5': { label: 'Bab V', title: 'September & Segalanya yang Pergi' },
    'bab-6': { label: 'Bab VI', title: 'Sebuah Kota, Titik Terendah' },
    'bab-7': { label: 'Bab VII', title: 'Sebelum Menjadi Seseorang' },
    'bab-8': { label: 'Bab VIII', title: 'Untuk Tahun yang Akan Datang' },
    epilog: { label: 'Epilog', title: 'Ceritaku Belum Selesai' },
    doa: { label: 'Doa', title: 'Kepada-Mu Aku Menitipkan Segalanya' },
    'catatan-penulis': { label: 'Penutup', title: 'Catatan Penutup Penulis' },
    'hak-cipta': { label: 'Kolofon', title: 'Hak Cipta & Publikasi' },
  },
  'zh-CN': {
    persembahan: { label: '献词', title: '献词' },
    prolog: { label: '序章', title: '成为今天的我之前' },
    'bab-1': { label: '第一章', title: '改变一切的那个一月' },
    'bab-2': { label: '第二章', title: '终于敞开的大门' },
    'bab-3': { label: '第三章', title: '当生活改变计划' },
    'bab-4': { label: '第四章', title: '野心的代价' },
    'bab-5': { label: '第五章', title: '九月与一切离去之物' },
    'bab-6': { label: '第六章', title: '一座城市，一个低谷' },
    'bab-7': { label: '第七章', title: '成为某个人之前' },
    'bab-8': { label: '第八章', title: '致即将到来的岁月' },
    epilog: { label: '尾声', title: '我的故事尚未结束' },
    doa: { label: '祈祷', title: '我将一切托付于您' },
    'catatan-penulis': { label: '结语', title: '作者结语' },
    'hak-cipta': { label: '版权页', title: '版权与版本信息' },
  },
  ja: {
    persembahan: { label: '献辞', title: '献辞' },
    prolog: { label: '序章', title: '今の私になる前に' },
    'bab-1': { label: '第1章', title: 'すべてを変えた一月' },
    'bab-2': { label: '第2章', title: 'ついに開かれた扉' },
    'bab-3': { label: '第3章', title: '人生が計画を変えたとき' },
    'bab-4': { label: '第4章', title: '野心の代償' },
    'bab-5': { label: '第5章', title: '九月と去っていったもの' },
    'bab-6': { label: '第6章', title: 'ひとつの街、どん底の日々' },
    'bab-7': { label: '第7章', title: '何者かになる前に' },
    'bab-8': { label: '第8章', title: 'これからの年へ向けて' },
    epilog: { label: '終章', title: '私の物語はまだ終わらない' },
    doa: { label: '祈り', title: 'すべてを委ねる祈り' },
    'catatan-penulis': { label: 'あとがき', title: '著者の結びの言葉' },
    'hak-cipta': { label: '奥付', title: '著作権・発行情報' },
  },
  ko: {
    persembahan: { label: '헌사', title: '헌사' },
    prolog: { label: '프롤로그', title: '오늘의 내가 되기 전에' },
    'bab-1': { label: '1장', title: '모든 것을 바꾼 1월' },
    'bab-2': { label: '2장', title: '마침내 열린 문' },
    'bab-3': { label: '3장', title: '삶이 계획을 바꾸었을 때' },
    'bab-4': { label: '4장', title: '야망의 대가' },
    'bab-5': { label: '5장', title: '9월과 떠나간 모든 것' },
    'bab-6': { label: '6장', title: '한 도시, 가장 낮았던 순간' },
    'bab-7': { label: '7장', title: '누군가가 되기 전에' },
    'bab-8': { label: '8장', title: '다가올 날들을 위하여' },
    epilog: { label: '에필로그', title: '나의 이야기는 끝나지 않았다' },
    doa: { label: '기도', title: '모든 것을 맡기는 기도' },
    'catatan-penulis': { label: '맺음말', title: '저자의 맺음말' },
    'hak-cipta': { label: '판권', title: '저작권 및 출판 정보' },
  },
  ru: {
    persembahan: { label: 'Посвящение', title: 'Посвящение' },
    prolog: { label: 'Пролог', title: 'Прежде чем стать собой' },
    'bab-1': { label: 'Гл. I', title: 'Январь, изменивший всё' },
    'bab-2': { label: 'Гл. II', title: 'Дверь, которая открылась' },
    'bab-3': { label: 'Гл. III', title: 'Когда жизнь меняет план' },
    'bab-4': { label: 'Гл. IV', title: 'Цена амбиций' },
    'bab-5': { label: 'Гл. V', title: 'Сентябрь и всё, что ушло' },
    'bab-6': { label: 'Гл. VI', title: 'Город и самая низкая точка' },
    'bab-7': { label: 'Гл. VII', title: 'Прежде чем стать кем-то' },
    'bab-8': { label: 'Гл. VIII', title: 'Для будущих лет' },
    epilog: { label: 'Эпилог', title: 'Моя история не окончена' },
    doa: { label: 'Молитва', title: 'Тебе я вверяю всё' },
    'catatan-penulis': { label: 'Послесл.', title: 'Заключительное слово' },
    'hak-cipta': { label: 'Выходные', title: 'Авторские права' },
  },
};

export const LOCALIZED_NOTES: Record<string, Partial<Record<SupportedLanguage, LocalizedNoteText>>> = {
  "fragment-01": {
    "en": {
      "title": "Time and the People Who Matter",
      "subtitle": "",
      "quote": "I used to spend too much time thinking about the future and everything I wanted to achieve to make the people I love happy. After losing Mother, I began to understand that not everything can wait until I succeed. There is time together that I can never buy back, and there is love I can now express only in prayer. Since then, I have wanted to learn to value the presence of the people who are still with me and not put off the good I can do today.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "Family",
        "Gratitude"
      ]
    },
    "id": {
      "title": "Waktu dan Orang-Orang yang Berarti",
      "subtitle": "",
      "quote": "Dahulu aku terlalu sering berpikir tentang masa depan, tentang segala sesuatu yang ingin kucapai untuk membahagiakan orang-orang yang kusayangi. Setelah kehilangan Ibu, aku mulai memahami bahwa tidak semua hal dapat menunggu sampai aku berhasil. Ada kebersamaan yang tidak bisa dibeli kembali, dan ada kasih sayang yang kini hanya dapat kusampaikan melalui doa. Sejak itu, aku ingin belajar lebih menghargai kehadiran orang-orang yang masih bersamaku dan tidak menunda hal-hal baik yang dapat kulakukan hari ini.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "Keluarga",
        "Syukur"
      ]
    },
    "zh-CN": {
      "title": "时间与那些重要的人",
      "subtitle": "",
      "quote": "从前，我总是想得太远，想着自己要做到些什么，才能让所爱的人幸福。失去母亲之后，我渐渐明白，不是所有事都能等到我有所成就再去做。有些相伴的时光再也买不回来，有些爱如今也只能寄托在祈祷里。从那以后，我想学着更加珍惜仍在我身边的人，不再把今天就能做的好事留到以后。",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "家庭",
        "感恩"
      ]
    },
    "ja": {
      "title": "時間と、大切な人たち",
      "subtitle": "",
      "quote": "以前の私は、未来のことばかり考えていた。大切な人たちを幸せにするために、何を成し遂げたいかということばかり。母を亡くしてから、私が何かを成し遂げるまで待ってはくれないものもあるのだと、少しずつわかってきた。いくらお金を出しても取り戻せない時間があり、今は祈りに託すことでしか届けられない愛情がある。それ以来、今もそばにいてくれる人たちをもっと大切にし、今日できることを先延ばしにしないようになりたいと思っている。",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "家族",
        "感謝"
      ]
    },
    "ko": {
      "title": "시간과 소중한 사람들",
      "subtitle": "",
      "quote": "예전에는 미래를 너무 자주 생각했다. 사랑하는 사람들을 행복하게 해 주려면 무엇을 이루어야 할지 생각하곤 했다. 어머니를 잃고 나서야 모든 일이 내가 성공할 때까지 기다려 주는 것은 아니라는 사실을 조금씩 깨달았다. 아무리 돈을 주어도 되살 수 없는 시간이 있고, 이제는 기도로만 전할 수 있는 사랑이 있다. 그때부터 나는 아직 내 곁에 있는 사람들의 존재를 더 소중히 여기고, 오늘 할 수 있는 좋은 일을 미루지 않는 법을 배우고 싶어졌다.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "가족",
        "감사"
      ]
    },
    "ru": {
      "title": "Время и люди, которые для меня важны",
      "subtitle": "",
      "quote": "Раньше я слишком часто думал о будущем и обо всём, чего хотел добиться, чтобы порадовать близких. Потеряв маму, я начал понимать, что не всё может ждать до тех пор, пока я добьюсь успеха. Время, проведённое вместе, не купишь заново, а свою любовь я теперь могу выразить только в молитве. С тех пор я хочу научиться больше ценить тех, кто ещё рядом, и не откладывать доброе, что могу сделать сегодня.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "Семья",
        "Благодарность"
      ]
    }
  },
  "fragment-02": {
    "en": {
      "title": "Love, Sincerity, and Letting Go",
      "subtitle": "",
      "quote": "Someone was once a beautiful part of my life and of the future I imagined. Not all those plans could come true, but I don't want our parting to erase my gratitude that we met. I've learned that loving someone also means respecting their choices, honoring boundaries, and accepting that not everything we hope for can be ours. I hope I can keep praying for good things for her without losing the courage to go on with my own life.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "Love",
        "Acceptance"
      ]
    },
    "id": {
      "title": "Cinta, Ketulusan, dan Keikhlasan",
      "subtitle": "",
      "quote": "Ada seseorang yang pernah menjadi bagian indah dalam hidupku dan dalam masa depan yang kubayangkan. Tidak semua rencana itu dapat terwujud, tetapi aku tidak ingin perpisahan menghapus rasa syukur atas pertemuan kami. Aku belajar bahwa mencintai juga berarti menghormati pilihan seseorang, menjaga batas, dan menerima bahwa tidak semua yang kita harapkan dapat menjadi milik kita. Semoga aku tetap mampu mendoakan kebaikan untuknya tanpa kehilangan keberanian untuk melanjutkan hidupku sendiri.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "Cinta",
        "Keikhlasan"
      ]
    },
    "zh-CN": {
      "title": "爱、真诚与放下",
      "subtitle": "",
      "quote": "有一个人，曾是我生命中美好的一部分，也曾在我想象的未来里。并非所有打算都能实现，但我不愿让离别抹去因相遇而有的感激。我渐渐懂得，爱也意味着尊重对方的选择，懂得分寸，并接受所盼望的并不都能成为自己的。愿我仍能为对方祈求福祉，也不失去继续走自己人生道路的勇气。",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "爱",
        "接纳"
      ]
    },
    "ja": {
      "title": "愛すること、誠実であること、そして手放すこと",
      "subtitle": "",
      "quote": "私の人生にも、思い描いていた未来にも、かつて美しい一部を占めていた人がいる。思い描いたことがすべて叶うわけではない。それでも、別れによって、出会えたことへの感謝まで失いたくはない。愛するとは、相手の選択を尊重し、踏み越えてはいけない一線を守り、望んだものすべてが手に入るわけではないと受け入れることでもあると学んだ。その人の幸せを祈りながら、自分の人生を歩き続ける勇気も失わずにいられますように。",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "愛",
        "受容"
      ]
    },
    "ko": {
      "title": "사랑과 진심, 그리고 놓아 보내는 일",
      "subtitle": "",
      "quote": "한때 내 삶의 아름다운 일부였고, 내가 그리던 미래에도 함께 있던 사람이 있다. 그때의 계획을 모두 이루지는 못했지만, 이별이 그 사람을 만난 데 대한 감사까지 지워 버리지는 않았으면 한다. 사랑한다는 건 상대의 선택을 존중하고, 넘지 말아야 할 선을 지키며, 바라는 모든 것이 내 것이 될 수는 없음을 받아들이는 일이기도 하다는 걸 배웠다. 그 사람에게 좋은 일이 있기를 기도하면서도, 내 삶을 계속 살아갈 용기를 잃지 않기를 바란다.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "사랑",
        "수용"
      ]
    },
    "ru": {
      "title": "Любовь, искренность и умение отпустить",
      "subtitle": "",
      "quote": "В моей жизни был человек, который стал её прекрасной частью. Я видел её и в будущем, которое себе представлял. Не всем этим планам суждено было сбыться, но я не хочу, чтобы расставание лишило меня благодарности за нашу встречу. Я понял: любить значит ещё и уважать выбор человека, не нарушать его границ и принимать, что не всё, на что мы надеемся, может стать нашим. Надеюсь, я и впредь смогу молиться о её благополучии, не теряя мужества жить дальше своей жизнью.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "Любовь",
        "Принятие"
      ]
    }
  },
  "fragment-03": {
    "en": {
      "title": "Failure, Lessons, and Change",
      "subtitle": "",
      "quote": "I have pursued many things in earnest, but I haven't always thought them through. There were chances I missed, decisions I regret, and failures that taught me the importance of self-control. I don't want to spend my life looking back. Now I want to take responsibility for my mistakes, learn to accept help, and rebuild my life with more patient, deliberate steps.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "Growth",
        "Responsibility"
      ]
    },
    "id": {
      "title": "Kegagalan, Pelajaran, dan Perubahan",
      "subtitle": "",
      "quote": "Aku pernah mengejar banyak hal dengan begitu sungguh-sungguh, tetapi tidak selalu dengan pertimbangan yang matang. Ada kesempatan yang kulewatkan, keputusan yang kusesali, dan kegagalan yang mengajarkanku pentingnya mengendalikan diri. Aku tidak ingin menghabiskan hidup dengan terus melihat ke belakang. Kini aku ingin mengambil tanggung jawab atas kesalahanku, belajar menerima pertolongan, serta membangun kembali kehidupan melalui langkah-langkah yang lebih sabar dan terarah.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "Pertumbuhan",
        "Tanggung Jawab"
      ]
    },
    "zh-CN": {
      "title": "失败、教训与改变",
      "subtitle": "",
      "quote": "我曾很认真地追求许多东西，却并非每次都考虑周全。我曾错过机会，也曾为一些决定后悔；有些失败让我懂得了自我克制的重要。我不想一辈子都在回望过去。如今，我想为自己的错误负责，学着接受帮助，再以更耐心、更有方向的脚步，一点点重建自己的生活。",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "成长",
        "责任"
      ]
    },
    "ja": {
      "title": "失敗から学び、変わっていくこと",
      "subtitle": "",
      "quote": "私は多くのことを懸命に追い求めてきたけれど、いつもよく考えていたわけではなかった。逃した機会があり、悔やんだ決断があり、自分を律する大切さを教えてくれた失敗がある。過去を振り返ってばかりの人生にはしたくない。今は、自分の過ちに責任を持ち、人の助けを受け入れることを学びながら、焦らず、進む方向を見定めて、少しずつ人生を立て直していきたい。",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "成長",
        "責任"
      ]
    },
    "ko": {
      "title": "실패와 배움, 그리고 변화",
      "subtitle": "",
      "quote": "나는 많은 것을 진지하게 좇았지만, 늘 충분히 생각한 뒤에 행동했던 것은 아니다. 놓친 기회가 있고, 후회하는 결정이 있으며, 스스로를 다스리는 일이 얼마나 중요한지 알려 준 실패도 있다. 평생 뒤만 돌아보며 살고 싶지는 않다. 이제는 내 잘못에 책임을 지고, 도움을 받아들이는 법을 배우며, 조급해하지 않고 방향을 살피면서 한 걸음씩 삶을 다시 세워 가고 싶다.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "성장",
        "책임"
      ]
    },
    "ru": {
      "title": "Неудачи, уроки и перемены",
      "subtitle": "",
      "quote": "Ко многому я стремился всерьёз, но не всегда хорошо обдумывал свои шаги. Были возможности, которые я упустил, решения, о которых жалею, и неудачи, которые научили меня владеть собой. Я не хочу провести всю жизнь, оглядываясь назад. Теперь я хочу взять на себя ответственность за свои ошибки, научиться принимать помощь и заново выстроить свою жизнь, продвигаясь вперёд терпеливо и осознанно.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "Рост",
        "Ответственность"
      ]
    }
  },
  "fragment-04": {
    "en": {
      "title": "Becoming a Better Person",
      "subtitle": "",
      "quote": "The farther I go, the more often I ask myself: Who am I, really? What do I want to fight for? What can I give? I want to finish my education, work hard, make my family happy, and one day build a peaceful home. But before any of that, I want to become more responsible and humble, someone who can be there for others wholeheartedly. I hope my eventual success will be about more than what I have. I hope it will also be about who I have become.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "Purpose",
        "Future"
      ]
    },
    "id": {
      "title": "Menjadi Seseorang yang Lebih Baik",
      "subtitle": "",
      "quote": "Semakin jauh aku melangkah, semakin sering aku bertanya kepada diriku sendiri: siapa sebenarnya aku, apa yang ingin kuperjuangkan, dan apa yang dapat kuberikan? Aku ingin menyelesaikan pendidikan, bekerja dengan sungguh-sungguh, membahagiakan keluarga, dan membangun rumah yang penuh ketenangan suatu hari nanti. Namun, sebelum mewujudkan semua itu, aku ingin menjadi pribadi yang lebih bertanggung jawab, rendah hati, dan mampu hadir dengan tulus bagi orang lain. Semoga keberhasilanku kelak bukan hanya tentang apa yang kumiliki, tetapi juga tentang siapa diriku nantinya.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "Tujuan",
        "Masa Depan"
      ]
    },
    "zh-CN": {
      "title": "成为更好的人",
      "subtitle": "",
      "quote": "走得越远，我就越常问自己：我究竟是谁？我想为什么而努力？我又能付出什么？我想完成学业，认真工作，让家人幸福，也想有朝一日建立一个安宁的家。但在实现这些愿望之前，我想先成为一个更有担当、更谦逊，也能真心陪伴他人的人。愿我将来的成就，不只在于拥有了什么，也在于成为了怎样的人。",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "目标",
        "未来"
      ]
    },
    "ja": {
      "title": "よりよい自分になるために",
      "subtitle": "",
      "quote": "歩みを進めるほど、自分に問いかけることが増えた。私はいったい何者なのか。何のために力を尽くしたいのか。そして、私には何ができるのか。学業を終え、真剣に働き、家族を幸せにし、いつか安らぎのある家庭を築きたい。でも、その前に、もっと責任を持ち、謙虚で、人に心から寄り添える人間になりたい。いつか何かを成し遂げたとき、手にしたものだけでなく、どんな人間になれたかにも意味を見いだせますように。",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "目標",
        "未来"
      ]
    },
    "ko": {
      "title": "더 나은 사람이 되는 일",
      "subtitle": "",
      "quote": "앞으로 걸어갈수록 내게 묻는 일이 잦아진다. 나는 과연 누구인가? 무엇을 위해 애쓰고 싶은가? 그리고 내가 내어 줄 수 있는 것은 무엇인가? 학업을 마치고 성실하게 일하며, 가족을 행복하게 해 주고, 언젠가는 평온이 깃든 집을 꾸리고 싶다. 하지만 그 모든 것을 이루기 전에, 더 큰 책임감을 지닌 겸손한 사람, 다른 이의 곁에 진심으로 있어 줄 수 있는 사람이 되고 싶다. 훗날의 성공이 내가 무엇을 가졌는지에만 달려 있지 않고, 내가 어떤 사람이 되었는지에도 의미가 있기를 바란다.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "목표",
        "미래"
      ]
    },
    "ru": {
      "title": "Стать лучше",
      "subtitle": "",
      "quote": "Чем дальше я иду, тем чаще спрашиваю себя: кто я на самом деле, за что хочу бороться и что могу дать другим? Я хочу закончить учёбу, усердно работать, радовать семью и однажды создать дом, где будет царить покой. Но прежде я хочу стать ответственнее и скромнее, научиться быть рядом с другими искренне и от всего сердца. Надеюсь, мой будущий успех будет определяться не только тем, что у меня есть, но и тем, каким человеком я стану.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "Цель",
        "Будущее"
      ]
    }
  },
  "fragment-05": {
    "en": {
      "title": "Faith, Hope, and a Journey Not Yet Over",
      "subtitle": "",
      "quote": "I don't yet know what my future will look like. Not every dream has come true, and not every question has found an answer. But I want to keep trying, to be grateful when I succeed and learn when I fail, and to entrust to Allah everything beyond my control. As long as I have the chance to keep going, I want to better myself and live with stronger faith and hope. My story is not over yet.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "Faith",
        "Hope"
      ]
    },
    "id": {
      "title": "Iman, Harapan, dan Perjalanan yang Belum Selesai",
      "subtitle": "",
      "quote": "Aku belum mengetahui seperti apa masa depanku. Tidak semua impian telah terwujud dan tidak semua pertanyaan telah menemukan jawabannya. Namun, aku ingin tetap berusaha, bersyukur ketika berhasil, dan belajar ketika gagal, sembari menyerahkan kepada Allah segala sesuatu yang berada di luar kendaliku. Selama masih diberikan kesempatan untuk melangkah, aku ingin memperbaiki diri dan menjalani kehidupan dengan iman serta harapan yang lebih kuat. Sebab ceritaku belum selesai.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "Iman",
        "Harapan"
      ]
    },
    "zh-CN": {
      "title": "信仰、希望与未完的旅程",
      "subtitle": "",
      "quote": "我还不知道未来会是什么模样。并非所有梦想都已实现，也并非所有问题都找到了答案。但我想继续努力，在成功时心怀感恩，在失败时汲取教训，把力所不及的一切交托给真主。只要还有机会向前走，我就想不断完善自己，带着更坚定的信仰和更深的希望生活下去。因为我的故事还没有结束。",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "信仰",
        "希望"
      ]
    },
    "ja": {
      "title": "信仰と希望、そしてまだ終わらない旅",
      "subtitle": "",
      "quote": "この先、どんな未来が待っているのか、私にはまだわからない。叶っていない夢もあれば、答えの出ていない問いもある。それでも努力を続け、うまくいったときは感謝し、失敗したときは学び、自分ではどうにもならないことはアッラーに委ねたい。まだ先へ進む機会を与えられているかぎり、自分を磨き、より確かな信仰と希望を胸に生きていきたい。私の物語は、まだ終わっていないから。",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "信仰",
        "希望"
      ]
    },
    "ko": {
      "title": "믿음과 희망, 그리고 아직 끝나지 않은 여정",
      "subtitle": "",
      "quote": "앞으로 내 삶이 어떤 모습일지는 아직 모른다. 모든 꿈을 이룬 것도, 모든 물음에 답을 찾은 것도 아니다. 그래도 계속 애쓰고, 성공할 때는 감사하고, 실패할 때는 배우고 싶다. 내 힘으로 어쩔 수 없는 일은 알라께 맡기면서 말이다. 앞으로 나아갈 기회가 주어지는 한, 나 자신을 가다듬고 더 굳건한 믿음과 희망을 품고 살아가고 싶다. 내 이야기는 아직 끝나지 않았으니까.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "믿음",
        "희망"
      ]
    },
    "ru": {
      "title": "Вера, надежда и незавершённый путь",
      "subtitle": "",
      "quote": "Я пока не знаю, каким будет моё будущее. Не все мечты сбылись и не на все вопросы нашлись ответы. Но я хочу и дальше стараться, быть благодарным, когда у меня получается, учиться на неудачах и вверять Аллаху всё, что от меня не зависит. Пока у меня есть возможность идти вперёд, я хочу работать над собой и жить с более крепкой верой и надеждой. Ведь моя история ещё не закончена.",
      "reflection": "",
      "sourceLabel": "",
      "tags": [
        "Вера",
        "Надежда"
      ]
    }
  }
};

export function getBookReaderStrings(language: SupportedLanguage): BookReaderStrings {
  return BOOK_READER_STRINGS[language] ?? BOOK_READER_STRINGS.en;
}

export function getLocalizedBookMeta(language: SupportedLanguage): LocalizedBookMeta {
  return LOCALIZED_BOOK_META[language] ?? LOCALIZED_BOOK_META.en;
}

export function getLocalizedChapterLabel(
  slug: string,
  language: SupportedLanguage,
  fallbackLabel: string,
  fallbackTitle: string
): LocalizedChapterLabel {
  return (
    LOCALIZED_CHAPTER_LABELS[language]?.[slug] ??
    LOCALIZED_CHAPTER_LABELS.en[slug] ?? { label: fallbackLabel, title: fallbackTitle }
  );
}

export function getLocalizedNote(
  note: PersonalNoteEntry,
  language: SupportedLanguage
): LocalizedNoteText {
  const localized = LOCALIZED_NOTES[note.id]?.[language];
  if (localized) return localized;
  if (language === 'id') {
    return {
      title: note.indonesianTitle,
      subtitle: '',
      quote: note.quote,
      reflection: note.reflection,
      sourceLabel: note.sourceLabel,
      tags: note.tags,
    };
  }
  const en = LOCALIZED_NOTES[note.id]?.en;
  if (en) return en;
  return {
    title: note.englishTitle,
    subtitle: note.indonesianTitle,
    quote: note.quote,
    reflection: note.reflection,
    sourceLabel: note.sourceLabel,
    tags: note.tags,
  };
}
