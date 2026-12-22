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
    personalNotesTitle: 'Fragments of Becoming',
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
    personalNotesTitle: 'Fragments of Becoming',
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
    personalNotesTitle: 'Fragments of Becoming',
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
    personalNotesTitle: 'Fragments of Becoming',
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
    personalNotesTitle: 'Fragments of Becoming',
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

export const LOCALIZED_NOTES: Record<
  string,
  Partial<Record<SupportedLanguage, LocalizedNoteText>>
> = {
  'fragment-01': {
    en: {
      title: 'The Unfinished Self',
      subtitle: 'Notes for a self still learning',
      quote:
        'This book is not about someone who has conquered life. It is a record of a human still learning to understand himself, accept his past, and find the courage to continue the journey.',
      reflection:
        'An honest opening reminder that growth does not demand perfection, only the courage to keep walking and understanding yourself.',
      sourceLabel: 'Prologue — Before I Became Who I Am',
      tags: ['Self-Discovery', 'Honesty', 'Journey'],
    },
    'zh-CN': {
      title: '未完成的自我',
      subtitle: '给仍在学习的自己',
      quote: '这本书不是关于某个已经征服生活的人，而是记录一个仍在学习理解自己、接纳过去、并寻找继续前行勇气的人。',
      reflection: '诚实的开篇提醒我们：成长从不要求完美，真正重要的是继续前行的勇气。',
      sourceLabel: '序章 — 成为今天的我之前',
      tags: ['自我探索', '诚实', '旅程'],
    },
    ja: {
      title: '未完成の自分',
      subtitle: 'まだ学び続ける自分への記録',
      quote: 'この本は人生を征服した誰かの話ではない。自分自身を理解し、過去を受け入れ、前へ進む勇気を見つけようと学び続ける一人の人間の記録だ。',
      reflection: '成長に完璧さは必要ない。大切なのは歩み続け、自分自身と向き合う勇気だ。',
      sourceLabel: '序章 — 今の私になる前に',
      tags: ['自己発見', '誠実さ', '旅路'],
    },
    ko: {
      title: '미완성의 나',
      subtitle: '여전히 배우고 있는 나를 위한 기록',
      quote: '이 책은 삶을 정복한 누군가에 대한 이야기가 아니다. 자신을 이해하고 과거를 받아들이며 계속 걸어갈 용기를 배우는 한 사람의 기록이다.',
      reflection: '성장은 완벽을 요구하지 않는다. 중요한 것은 자신을 이해하며 계속 나아가는 용기다.',
      sourceLabel: '프롤로그 — 오늘의 내가 되기 전에',
      tags: ['자기발견', '정직', '여정'],
    },
    ru: {
      title: 'Незавершённое «я»',
      subtitle: 'Заметки для того, кто всё ещё учится',
      quote: 'Эта книга не о том, кто покорил жизнь. Это записи человека, который всё ещё учится понимать себя, принимать прошлое и находить смелость идти дальше.',
      reflection: 'Честное напоминание в начале пути: рост не требует совершенства, нужна лишь смелость идти дальше.',
      sourceLabel: 'Пролог — Прежде чем стать собой',
      tags: ['Самопознание', 'Честность', 'Путь'],
    },
  },
  'fragment-02': {
    en: {
      title: 'The Meaning of Loss',
      subtitle: 'What remains after goodbye',
      quote:
        'Some losses are never truly finished. We simply learn to keep living while carrying the love they left behind.',
      reflection:
        'Time does not need to erase the loss of Mother. It becomes part of how you step forward, keep praying, and treasure what remains.',
      sourceLabel: 'Chapter I — The January That Changed Everything',
      tags: ['Loss', 'Love', 'Acceptance'],
    },
    'zh-CN': {
      title: '失去的意义',
      subtitle: '告别之后留下的爱',
      quote: '有些失去永远不会真正结束，我们只是学会带着它留下的爱继续生活。',
      reflection: '时间不必抹去失去母亲的思念，它会成为前行、祈祷与珍惜当下的力量。',
      sourceLabel: '第一章 — 改变一切的那个一月',
      tags: ['失去', '爱', '接纳'],
    },
    ja: {
      title: '喪失の意味',
      subtitle: '別れのあとに残るもの',
      quote: '本当に終わることのない喪失がある。私たちはただ、その人が残してくれた愛を胸に生き続けることを学ぶだけだ。',
      reflection: '母を失った想いは時間が消す必要はない。祈りを守り、残された機会を大切にする力になる。',
      sourceLabel: '第1章 — すべてを変えた一月',
      tags: ['喪失', '愛', '受容'],
    },
    ko: {
      title: '상실의 의미',
      subtitle: '이별 뒤에 남는 사랑',
      quote: '결코 완전히 끝나지 않는 상실이 있다. 우리는 그저 남겨진 사랑을 품은 채 살아가는 법을 배울 뿐이다.',
      reflection: '어머니를 잃은 기억은 지울 필요가 없다. 그것은 기도하고 남은 기회를 소중히 여기는 힘이 된다.',
      sourceLabel: '1장 — 모든 것을 바꾼 1월',
      tags: ['상실', '사랑', '수용'],
    },
    ru: {
      title: 'Смысл утраты',
      subtitle: 'То, что остаётся после прощания',
      quote: 'Некоторые потери никогда не заканчиваются по-настоящему. Мы просто учимся жить дальше, бережно неся любовь, которую они оставили.',
      reflection: 'Времени не нужно стирать боль утраты: она становится частью молитвы и уважения к жизни.',
      sourceLabel: 'Гл. I — Январь, изменивший всё',
      tags: ['Утрата', 'Любовь', 'Принятие'],
    },
  },
  'fragment-03': {
    en: {
      title: 'A Different Path',
      subtitle: 'When one door redirects the dream',
      quote:
        'Not every rejection ends a dream. Some of them simply change the road that leads toward it.',
      reflection:
        'A closed door often redirects us toward an unexpected space where a stronger version of ourselves begins to take shape.',
      sourceLabel: 'Chapter II — The Door That Finally Opened',
      tags: ['Rejection', 'Hope', 'Opportunity'],
    },
    'zh-CN': {
      title: '另一条道路',
      subtitle: '被改道的梦想',
      quote: '并非所有拒绝都会终结梦想，有些只是改变了通往梦想的道路。',
      reflection: '一扇门关闭，往往会引导我们走向更意想不到的空间，塑造更坚强的自己。',
      sourceLabel: '第二章 — 终于敞开的大门',
      tags: ['拒绝', '希望', '机会'],
    },
    ja: {
      title: '別の道',
      subtitle: '夢へと続く回り道',
      quote: 'すべての拒絶が夢を終わらせるわけではない。ただ、そこへ至る道を変えるだけのこともある。',
      reflection: '閉ざされた扉は、より強い自分が育まれる新しい場所へと導くことがある。',
      sourceLabel: '第2章 — ついに開かれた扉',
      tags: ['拒絶', '希望', '機会'],
    },
    ko: {
      title: '다른 길',
      subtitle: '꿈으로 향하는 새로운 방향',
      quote: '모든 거절이 꿈을 끝내는 것은 아니다. 어떤 거절은 그 꿈으로 가는 길만 바꿀 뿐이다.',
      reflection: '닫힌 문은 종종 더 단단한 내가 만들어지는 예상치 못한 공간으로 발걸음을 이끈다.',
      sourceLabel: '2장 — 마침내 열린 문',
      tags: ['거절', '희망', '기회'],
    },
    ru: {
      title: 'Другой путь',
      subtitle: 'Когда отказ меняет маршрут',
      quote: 'Не каждый отказ завершает мечту. Некоторые из них лишь меняют дорогу, ведущую к ней.',
      reflection: 'Закрытая дверь нередко направляет нас туда, где формируется более сильная версия нас самих.',
      sourceLabel: 'Гл. II — Дверь, которая открылась',
      tags: ['Отказ', 'Надежда', 'Возможность'],
    },
  },
  'fragment-04': {
    en: {
      title: 'The Courage to Return',
      subtitle: 'Redirecting without losing purpose',
      quote:
        'Changing direction does not mean losing your purpose. Sometimes we need a different road to find ourselves again.',
      reflection:
        'Re-evaluating choices and reshaping a plan takes just as much humility and courage as leaving home to chase opportunity.',
      sourceLabel: 'Chapter III — When Life Changed the Plan',
      tags: ['Courage', 'Education', 'Self-Discovery'],
    },
    'zh-CN': {
      title: '返回的勇气',
      subtitle: '改变方向但不迷失目标',
      quote: '改变方向并不意味着迷失目标。有时我们需要走另一条路，才能重新找回自己。',
      reflection: '敢于重新评估选择并调整计划，需要与出发追梦同样大的谦卑与勇气。',
      sourceLabel: '第三章 — 当生活改变计划',
      tags: ['勇气', '教育', '自我探索'],
    },
    ja: {
      title: '戻る勇気',
      subtitle: '目的を見失わない方向転換',
      quote: '進路を変えることは目的を失うことではない。自分自身を取り戻すために別の道を選ぶ時もある。',
      reflection: '選択を見直し計画を練り直すことにも、夢を追って旅立つのと同じだけの勇気がいる。',
      sourceLabel: '第3章 — 人生が計画を変えたとき',
      tags: ['勇気', '学び', '自己発見'],
    },
    ko: {
      title: '돌아갈 용기',
      subtitle: '목적을 잃지 않는 방향 전환',
      quote: '방향을 바꾸는 것이 목적을 잃는 뜻은 아니다. 때로는 자신을 다시 찾기 위해 다른 길이 필요하다.',
      reflection: '선택을 돌아보고 계획을 다시 세우는 일에도 떠날 때만큼의 겸손과 용기가 필요하다.',
      sourceLabel: '3장 — 삶이 계획을 바꾸었을 때',
      tags: ['용기', '배움', '자기발견'],
    },
    ru: {
      title: 'Смелость вернуться',
      subtitle: 'Сменить путь, не теряя цели',
      quote: 'Сменить направление не значит потерять цель. Иногда нужен другой путь, чтобы снова найти себя.',
      reflection: 'Пересмотреть решения и заново выстроить план требует не меньшей смелости, чем шаг в неизвестность.',
      sourceLabel: 'Гл. III — Когда жизнь меняет план',
      tags: ['Смелость', 'Обучение', 'Самопознание'],
    },
  },
  'fragment-05': {
    en: {
      title: 'The Price of Ambition',
      subtitle: 'When discipline falls behind desire',
      quote:
        'Success without self-control can become the beginning of ruin. Not every opportunity must be taken, and not every desire must be fulfilled.',
      reflection:
        'The line between boldness and recklessness is thin. Knowing when to pause is a form of maturity often learned only after falling.',
      sourceLabel: 'Chapter IV — The Price of Ambition',
      tags: ['Ambition', 'Discipline', 'Self-Control'],
    },
    'zh-CN': {
      title: '野心的代价',
      subtitle: '当自律跟不上欲望',
      quote: '没有自制力的成功可能成为毁灭的开始。不是每个机会都要抓住，也不是每个欲望都要满足。',
      reflection: '勇敢与鲁莽之间往往只有一线之隔，懂得何时停下是一种成熟的智慧。',
      sourceLabel: '第四章 — 野心的代价',
      tags: ['野心', '自律', '自制'],
    },
    ja: {
      title: '野心の代償',
      subtitle: '自制心のない成功の危うさ',
      quote: '自制心のない成功は崩壊の始まりになりうる。すべての機会を掴む必要はなく、すべての欲望を満たす必要もない。',
      reflection: '勇気と無謀の境界は薄い。立ち止まるべき時を知ることは、経験が教えてくれる成熟だ。',
      sourceLabel: '第4章 — 野心の代償',
      tags: ['野心', '規律', '自制心'],
    },
    ko: {
      title: '야망의 대가',
      subtitle: '절제가 빠진 욕망의 경계',
      quote: '절제 없는 성공은 무너짐의 시작이 될 수 있다. 모든 기회를 잡아야 하는 것도, 모든 욕망을 채워야 하는 것도 아니다.',
      reflection: '용기와 무모함의 경계는 얇다. 멈출 때를 아는 것이 성숙이다.',
      sourceLabel: '4장 — 야망의 대가',
      tags: ['야망', '절제', '자기통제'],
    },
    ru: {
      title: 'Цена амбиций',
      subtitle: 'Когда желания обгоняют дисциплину',
      quote: 'Успех без самоконтроля может стать началом падения. Не каждую возможность нужно брать, и не каждое желание нужно исполнять.',
      reflection: 'Грань между смелостью и безрассудством тонка. Умение остановиться приходит с опытом.',
      sourceLabel: 'Гл. IV — Цена амбиций',
      tags: ['Амбиции', 'Дисциплина', 'Самоконтроль'],
    },
  },
  'fragment-06': {
    en: {
      title: 'Getting and Keeping',
      subtitle: 'Two very different skills',
      quote:
        'I learned that the ability to obtain something is completely different from the ability to keep it.',
      reflection:
        'Results that arrive quickly can vanish just as fast when discipline, patience, and responsibility have not grown alongside them.',
      sourceLabel: 'Chapter IV — The Price of Ambition',
      tags: ['Wisdom', 'Responsibility', 'Discipline'],
    },
    'zh-CN': {
      title: '获得与守护',
      subtitle: '两种截然不同的能力',
      quote: '我学会了：获得某样东西的能力，与守护它的能力是完全不同的。',
      reflection: '来得很快的成果，如果缺少自律、耐心与责任感，也可能同样迅速地流失。',
      sourceLabel: '第四章 — 野心的代价',
      tags: ['智慧', '责任', '自律'],
    },
    ja: {
      title: '得ることと守ること',
      subtitle: 'まったく異なる二つの力',
      quote: '何かを手に入れる能力と、それを守り続ける能力は別物だと学んだ。',
      reflection: '早く手に入った成果は、規律と忍耐が育っていなければ同じ速さで消えてしまう。',
      sourceLabel: '第4章 — 野心の代償',
      tags: ['知恵', '責任', '規律'],
    },
    ko: {
      title: '얻는 것과 지키는 것',
      subtitle: '서로 다른 두 가지 능력',
      quote: '무언가를 얻는 능력과 그것을 지키는 능력은 다르다는 것을 배웠다.',
      reflection: '규율과 인내가 함께 자라지 않으면 빨리 얻은 것도 빨리 사라진다.',
      sourceLabel: '4장 — 야망의 대가',
      tags: ['지혜', '책임', '규율'],
    },
    ru: {
      title: 'Получить и сохранить',
      subtitle: 'Два разных навыка',
      quote: 'Я понял, что умение получить что-либо сильно отличается от умения это сохранить.',
      reflection: 'То, что приходит быстро, так же быстро уходит без дисциплины, терпения и ответственности.',
      sourceLabel: 'Гл. IV — Цена амбиций',
      tags: ['Мудрость', 'Ответственность', 'Дисциплина'],
    },
  },
  'fragment-07': {
    en: {
      title: 'Love Without Possession',
      subtitle: 'Praying from afar with peace',
      quote:
        'Perhaps the most mature form of love is still praying for someone, even when we are no longer part of their happiness.',
      reflection:
        'Pain does not have to harden into bitterness. Letting someone go while wishing them well is the calmest way to close a chapter.',
      sourceLabel: 'Chapter V — September & All That Left',
      tags: ['Love', 'Letting Go', 'Maturity'],
    },
    'zh-CN': {
      title: '不占有的爱',
      subtitle: '安静地祝福',
      quote: '或许最成熟的爱，是在我们不再是对方幸福的一部分时，依然为他祈祷。',
      reflection: '痛苦不必变成怨恨。放下并真诚祝福，是合上一章最平静的方式。',
      sourceLabel: '第五章 — 九月与一切离去之物',
      tags: ['爱', '放手', '成熟'],
    },
    ja: {
      title: '所有しない愛',
      subtitle: '離れても祈り続けること',
      quote: 'おそらく最も成熟した愛とは、その人の幸せの一部でなくなっても祈り続けることだ。',
      reflection: '痛みは憎しみに変える必要はない。手放しながら相手の幸せを願うことが、静かな区切りになる。',
      sourceLabel: '第5章 — 九月と去っていったもの',
      tags: ['愛', '手放すこと', '成熟'],
    },
    ko: {
      title: '소유 없는 사랑',
      subtitle: '멀리서도 건네는 기도',
      quote: '아마 가장 성숙한 사랑은 우리가 더 이상 상대의 행복의 일부가 아니더라도 여전히 기도해주는 것일지 모른다.',
      reflection: '아픔이 미움으로 변할 필요는 없다. 놓아주며 행복을 비는 것이 가장 평온한 마무리다.',
      sourceLabel: '5장 — 9월과 떠나간 모든 것',
      tags: ['사랑', '놓아줌', '성숙'],
    },
    ru: {
      title: 'Любовь без обладания',
      subtitle: 'Тихая молитва о добре',
      quote: 'Возможно, самая зрелая форма любви заключается в том, чтобы продолжать молиться о человеке, даже когда мы больше не часть его счастья.',
      reflection: 'Боль не обязана превращаться в горечь. Отпустить с добрым пожеланием есть самый спокойный способ закрыть главу.',
      sourceLabel: 'Гл. V — Сентябрь и всё, что ушло',
      tags: ['Любовь', 'Отпускание', 'Зрелость'],
    },
  },
  'fragment-08': {
    en: {
      title: 'Chapters That Stay Beautiful',
      subtitle: 'Gratitude without forcing return',
      quote:
        'I want to learn to accept that some people hold a beautiful place in our story, even if they were never meant to stay until the final page.',
      reflection:
        'The end of a shared season does not erase its meaning. Good memories deserve honor without forcing them back.',
      sourceLabel: 'Chapter V — September & All That Left',
      tags: ['Memory', 'Grace', 'Acceptance'],
    },
    'zh-CN': {
      title: '依然美好的篇章',
      subtitle: '感恩而不强求',
      quote: '我想学会接受：有些人注定在我们的故事中拥有美好的位置，尽管并非注定留到最后一页。',
      reflection: '一段同行的结束不会抹去它的意义，美好记忆值得温柔珍藏。',
      sourceLabel: '第五章 — 九月与一切离去之物',
      tags: ['记忆', '宽容', '接纳'],
    },
    ja: {
      title: '美しいままの章',
      subtitle: '無理に引き止めない感謝',
      quote: '最後のページまで一緒にはいられなくても、物語の中に美しい場所を持つ人がいると受け入れたい。',
      reflection: '共に過ごした時間の終わりは、その意味を消しはしない。',
      sourceLabel: '第5章 — 九月と去っていったもの',
      tags: ['記憶', '寛容', '受容'],
    },
    ko: {
      title: '아름답게 남는 장',
      subtitle: '붙잡지 않고 간직하는 감사',
      quote: '마지막 페이지까지 함께 머물 운명은 아니어도, 내 이야기에 아름다운 자리를 남기는 사람이 있음을 받아들이고 싶다.',
      reflection: '함께한 시간의 끝이 그 의미를 지우지는 않는다.',
      sourceLabel: '5장 — 9월과 떠나간 모든 것',
      tags: ['기억', '은혜', '수용'],
    },
    ru: {
      title: 'Главы, остающиеся прекрасными',
      subtitle: 'Благодарность без принуждения',
      quote: 'Я хочу научиться принимать, что некоторые люди занимают прекрасное место в нашей истории, даже если им не суждено остаться до последней страницы.',
      reflection: 'Конец общего пути не стирает его ценности, ведь добрые воспоминания достойны уважения.',
      sourceLabel: 'Гл. V — Сентябрь и всё, что ушло',
      tags: ['Память', 'Милосердие', 'Принятие'],
    },
  },
  'fragment-09': {
    en: {
      title: 'The Courage to Begin Again',
      subtitle: 'Owning mistakes to move forward',
      quote:
        'Starting over is nothing to be ashamed of. What is truly sad is recognizing a mistake and choosing never to change.',
      reflection:
        'A lowest point becomes a turning point the moment you honestly face your own mistakes and choose steadier steps.',
      sourceLabel: 'Chapter VI — A City, a Lowest Point',
      tags: ['Resilience', 'Growth', 'Accountability'],
    },
    'zh-CN': {
      title: '重新开始的勇气',
      subtitle: '直面错误才是转折',
      quote: '重新开始并不可耻。真正令人难过的，是明知错误却选择从不改变。',
      reflection: '当你诚实面对自身失误并选择更稳健的步伐，低谷就会成为转折点。',
      sourceLabel: '第六章 — 一座城市，一个低谷',
      tags: ['韧性', '成长', '担当'],
    },
    ja: {
      title: 'やり直す勇気',
      subtitle: '過ちを認めた時が始まり',
      quote: 'やり直すことは恥ずかしいことではない。本当に悲しいのは、過ちに気づきながら変わらないと選ぶことだ。',
      reflection: '自分の誤りを誠実に認めて歩み直したとき、どん底は転機へ変わる。',
      sourceLabel: '第6章 — ひとつの街、どん底の日々',
      tags: ['回復力', '成長', '責任'],
    },
    ko: {
      title: '다시 시작할 용기',
      subtitle: '실수를 인정하는 전환점',
      quote: '다시 시작하는 것은 부끄러운 일이 아니다. 정말 슬픈 것은 잘못을 알면서도 변하지 않기로 선택하는 일이다.',
      reflection: '스스로의 실수를 솔직히 마주할 때 가장 낮았던 순간은 전환점이 된다.',
      sourceLabel: '6장 — 한 도시, 가장 낮았던 순간',
      tags: ['회복력', '성장', '책임'],
    },
    ru: {
      title: 'Смелость начать сначала',
      subtitle: 'Признание ошибок как поворот',
      quote: 'Начинать сначала не стыдно. По-настоящему грустно видеть ошибку и выбирать никогда не меняться.',
      reflection: 'Низшая точка становится поворотной, когда хватает честности признать свои ошибки.',
      sourceLabel: 'Гл. VI — Город и самая низкая точка',
      tags: ['Стойкость', 'Рост', 'Ответственность'],
    },
  },
  'fragment-10': {
    en: {
      title: 'Finding Myself Again',
      subtitle: 'Rebuilding principles over possessions',
      quote:
        'I do not need to win back everything that was lost. I need to win back myself.',
      reflection:
        'Healing rarely means restoring yesterday exactly as it was; it means rebuilding calm, principles, and self-responsibility.',
      sourceLabel: 'Chapter VI — A City, a Lowest Point',
      tags: ['Self-Discovery', 'Healing', 'Reflection'],
    },
    'zh-CN': {
      title: '重新找回自己',
      subtitle: '重建内心秩序',
      quote: '我不必赢回所有失去的东西，我需要赢回的是我自己。',
      reflection: '疗愈未必是回到从前，而是重新建立平静、原则与自我担当。',
      sourceLabel: '第六章 — 一座城市，一个低谷',
      tags: ['自我探索', '疗愈', '反思'],
    },
    ja: {
      title: '自分自身を取り戻す',
      subtitle: '失ったものではなく軸を戻す',
      quote: '失ったすべてを取り戻す必要はない。取り戻すべきは自分自身だ。',
      reflection: '回復とは過去をそのまま再現することではなく、静けさと原則を築き直すことだ。',
      sourceLabel: '第6章 — ひとつの街、どん底の日々',
      tags: ['自己発見', '癒やし', '省察'],
    },
    ko: {
      title: '다시 나를 찾는 일',
      subtitle: '소유보다 원칙을 세우며',
      quote: '잃어버린 모든 것을 되찾을 필요는 없다. 되찾아야 할 것은 나 자신이다.',
      reflection: '회복은 어제를 그대로 되돌리는 것이 아니라 평온과 원칙을 다시 세우는 일이다.',
      sourceLabel: '6장 — 한 도시, 가장 낮았던 순간',
      tags: ['자기발견', '치유', '성찰'],
    },
    ru: {
      title: 'Снова найти себя',
      subtitle: 'Опора на принципы, а не потери',
      quote: 'Мне не нужно возвращать всё потерянное. Мне нужно вернуть самого себя.',
      reflection: 'Исцеление означает не возврат к прошлому, а восстановление спокойствия, принципов и ответственности.',
      sourceLabel: 'Гл. VI — Город и самая низкая точка',
      tags: ['Самопознание', 'Исцеление', 'Размышление'],
    },
  },
  'fragment-11': {
    en: {
      title: 'Mastering Yourself',
      subtitle: 'The quietest and hardest battle',
      quote:
        'The greatest struggle in life is not defeating others, but controlling yourself when you have the chance to cross the line.',
      reflection:
        'Before trying to steer the world outside, your own thoughts, feelings, and actions need honest boundaries and direction.',
      sourceLabel: 'Chapter VII — Before Becoming Someone',
      tags: ['Self-Control', 'Discipline', 'Personal Growth'],
    },
    'zh-CN': {
      title: '掌控自己',
      subtitle: '最安静也最难的战斗',
      quote: '人生最大的考验不是战胜别人，而是在有机会越界时依然能够克制自己。',
      reflection: '在尝试掌控外界之前，先为自己的想法、情绪与行动建立诚实的边界。',
      sourceLabel: '第七章 — 成为某个人之前',
      tags: ['自制', '自律', '成长'],
    },
    ja: {
      title: '自分自身を律する',
      subtitle: '最も静かで難しい戦い',
      quote: '人生最大の戦いは他者に勝つことではなく、一線を越えられる瞬間に自分を律することだ。',
      reflection: '外の世界を動かす前に、まず自分の思考と行動に誠実な境界を引くことが大切だ。',
      sourceLabel: '第7章 — 何者かになる前に',
      tags: ['自制心', '規律', '成長'],
    },
    ko: {
      title: '자신을 다스리는 일',
      subtitle: '가장 조용하고 어려운 싸움',
      quote: '인생에서 가장 큰 싸움은 남을 이기는 것이 아니라, 선을 넘을 수 있는 순간 자신을 통제하는 일이다.',
      reflection: '외부를 바꾸기 전에 먼저 자신의 생각과 감정에 정직한 경계를 세워야 한다.',
      sourceLabel: '7장 — 누군가가 되기 전에',
      tags: ['자기통제', '규율', '성장'],
    },
    ru: {
      title: 'Владеть собой',
      subtitle: 'Самая тихая и трудная битва',
      quote: 'Величайшая борьба в жизни состоит не в том, чтобы победить других, а в том, чтобы сдержать себя тогда, когда есть возможность перейти черту.',
      reflection: 'Прежде чем управлять внешним миром, нужно выстроить честные границы для собственных мыслей и поступков.',
      sourceLabel: 'Гл. VII — Прежде чем стать кем-то',
      tags: ['Самоконтроль', 'Дисциплина', 'Рост'],
    },
  },
  'fragment-12': {
    en: {
      title: 'Three Essential Questions',
      subtitle: 'Anchor points for identity',
      quote:
        'Who am I truly? What do I genuinely want to fight for? And what can I give back to this life?',
      reflection:
        'Three anchoring questions so identity is measured not merely by titles or possessions, but by principles and kindness.',
      sourceLabel: 'Chapter VII — Before Becoming Someone',
      tags: ['Purpose', 'Identity', 'Contribution'],
    },
    'zh-CN': {
      title: '三个核心问题',
      subtitle: '定位人生的锚点',
      quote: '我究竟是谁？我真正想为之奋斗的是什么？我又能为这个世界带来什么？',
      reflection: '这三个问题提醒我们：身份不应只靠头衔与拥有衡量，更取决于坚守的原则与善意。',
      sourceLabel: '第七章 — 成为某个人之前',
      tags: ['目标', '身份', '贡献'],
    },
    ja: {
      title: '三つの本質的な問い',
      subtitle: '生き方を支える碇',
      quote: '私は本当は何者か。心から守りたいものは何か。そしてこの人生に何を返せるか。',
      reflection: '肩書きや所有物ではなく、信条と優しさで自分を測るための三つの問い。',
      sourceLabel: '第7章 — 何者かになる前に',
      tags: ['目的', 'アイデンティティ', '貢献'],
    },
    ko: {
      title: '세 가지 본질적 질문',
      subtitle: '삶의 닻이 되는 물음',
      quote: '나는 진정 누구인가? 진심으로 지켜내고 싶은 것은 무엇인가? 그리고 이 삶에 무엇을 돌려줄 수 있는가?',
      reflection: '직함과 소유가 아닌 원칙과 선의로 나를 정의하기 위한 세 가지 기준이다.',
      sourceLabel: '7장 — 누군가가 되기 전에',
      tags: ['목적', '정체성', '기여'],
    },
    ru: {
      title: 'Три главных вопроса',
      subtitle: 'Точки опоры для личности',
      quote: 'Кто я на самом деле? За что я искренне хочу бороться? И что я могу отдать этой жизни?',
      reflection: 'Три вопроса, чтобы измерять себя не титулами и вещами, а принципами и добротой.',
      sourceLabel: 'Гл. VII — Прежде чем стать кем-то',
      tags: ['Смысл', 'Личность', 'Вклад'],
    },
  },
  'fragment-13': {
    en: {
      title: 'The Art of Becoming',
      subtitle: 'Growing into who you aim to be',
      quote:
        'May this time I succeed not only in achieving something, but also in becoming someone.',
      reflection:
        'The lasting measure of success is not only how fast a goal is reached, but whether your character, wisdom, and blessings endure.',
      sourceLabel: 'Chapter VIII — For the Years Ahead',
      tags: ['Becoming', 'Success', 'Personal Growth'],
    },
    'zh-CN': {
      title: '成为的艺术',
      subtitle: '不止达成目标，更成为更好的人',
      quote: '愿这一次，我不仅成功达成某些目标，也真正成长为一个值得尊敬的人。',
      reflection: '更长久的成功衡量标准，不只是抵达速度，而是品格、智慧与初心能否延续。',
      sourceLabel: '第八章 — 致即将到来的岁月',
      tags: ['成长', '成功', '自我提升'],
    },
    ja: {
      title: '何者かになること',
      subtitle: '達成よりも在り方を磨く',
      quote: '今度こそ何かを成し遂げるだけでなく、確かな人間へと成長できますように。',
      reflection: '真の成功とは速さではなく、知識と品格を保ち続けられるかどうかにある。',
      sourceLabel: '第8章 — これからの年へ向けて',
      tags: ['成長', '成功', '自己研鑽'],
    },
    ko: {
      title: '되어감의 기술',
      subtitle: '성취를 넘어 어떤 사람이 되는가',
      quote: '이번에는 무언가를 이루는 데 그치지 않고, 진정한 한 사람으로 성장할 수 있기를.',
      reflection: '오래가는 성공은 속도가 아니라 태도와 지혜를 지켜낼 수 있는가에 달려 있다.',
      sourceLabel: '8장 — 다가올 날들을 위하여',
      tags: ['성장', '성공', '자기계발'],
    },
    ru: {
      title: 'Искусство становления',
      subtitle: 'Расти не только к целям, но и внутри',
      quote: 'Пусть на этот раз мне удастся не только чего-то достичь, но и стать достойным человеком.',
      reflection: 'Подлинная мера успеха определяется не скоростью достижения, а умением сохранить характер и мудрость.',
      sourceLabel: 'Гл. VIII — Для будущих лет',
      tags: ['Становление', 'Успех', 'Рост'],
    },
  },
  'fragment-14': {
    en: {
      title: 'My Story Is Not Over Yet',
      subtitle: 'The next page stays open',
      quote:
        'I have lost some of the most beautiful chapters of my life. Yet as long as God allows me to keep stepping forward, my story is not over yet.',
      reflection:
        'One collapsed plan is never the final page. As long as there is a chance to improve, the next page remains open.',
      sourceLabel: 'Epilogue — My Story Is Not Over Yet',
      tags: ['Hope', 'Faith', 'Life Journey'],
    },
    'zh-CN': {
      title: '我的故事尚未结束',
      subtitle: '下一页永远敞开',
      quote: '我曾失去生命中最美好的一些篇章。但只要上天仍允许我继续前行，我的故事就尚未结束。',
      reflection: '一个计划的崩塌从来不是整本书的终章，只要仍有机会改变，下一页就依然敞开。',
      sourceLabel: '尾声 — 我的故事尚未结束',
      tags: ['希望', '信念', '人生旅程'],
    },
    ja: {
      title: '私の物語はまだ終わらない',
      subtitle: '次のページはいつも開かれている',
      quote: '人生で最も美しいいくつかの章を失った。それでも前へ進める限り、私の物語はまだ終わっていない。',
      reflection: '一つの計画が崩れても本の終わりではない。学び直せる限り、次のページは開いている。',
      sourceLabel: '終章 — 私の物語はまだ終わらない',
      tags: ['希望', '信仰', '人生の旅'],
    },
    ko: {
      title: '나의 이야기는 끝나지 않았다',
      subtitle: '다음 페이지는 늘 열려 있다',
      quote: '삶의 가장 아름다운 몇몇 장을 잃었다. 하지만 계속 걸어갈 수 있는 한 나의 이야기는 아직 끝나지 않았다.',
      reflection: '한 계획의 무너짐은 책의 마지막이 아니다. 다시 배울 기회가 있는 한 다음 장은 열려 있다.',
      sourceLabel: '에필로그 — 나의 이야기는 끝나지 않았다',
      tags: ['희망', '신념', '삶의 여정'],
    },
    ru: {
      title: 'Моя история ещё не окончена',
      subtitle: 'Следующая страница открыта',
      quote: 'Я потерял несколько самых прекрасных глав своей жизни. Но пока Бог позволяет мне идти вперёд, моя история ещё не окончена.',
      reflection: 'Рухнувший план не означает конец книги. Пока есть шанс стать лучше, следующая страница открыта.',
      sourceLabel: 'Эпилог — Моя история не окончена',
      tags: ['Надежда', 'Вера', 'Жизненный путь'],
    },
  },
  'fragment-15': {
    en: {
      title: 'A Quiet Prayer',
      subtitle: 'Strength, clarity, and steady faith',
      quote:
        'I do not ask for a perfect life. I ask for a strong heart when tested, a clear mind when making decisions, and steady faith when things do not go as hoped.',
      reflection:
        'The simplest closing prayer: steadiness of heart, clarity of thought, and faith that endures through every season of change.',
      sourceLabel: 'Closing Prayer — To You I Entrust Everything',
      tags: ['Faith', 'Prayer', 'Strength'],
    },
    'zh-CN': {
      title: '静默的祈祷',
      subtitle: '坚定、清醒与信仰',
      quote: '我不祈求完美的人生，只祈求在考验中拥有坚定的心、做决定时拥有清醒的头脑，并在不如意时保持不变的信念。',
      reflection: '最朴素的结尾祈祷：心志坚定、思路清明，在变化中守护信仰。',
      sourceLabel: '祈祷 — 我将一切托付于您',
      tags: ['信念', '祈祷', '力量'],
    },
    ja: {
      title: '静かな祈り',
      subtitle: '強さと澄んだ心と揺るがない信仰',
      quote: '完璧な人生は求めない。試練に耐える強い心、決断する時の澄んだ思考、そして期待通りに進まない時にも揺るがない信仰を願う。',
      reflection: '最も穏やかな結びの祈り。心の強さと冷静さ、そして変わらぬ誠実さ。',
      sourceLabel: '祈り — すべてを委ねる祈り',
      tags: ['信仰', '祈り', '強さ'],
    },
    ko: {
      title: '고요한 기도',
      subtitle: '단단한 마음과 맑은 생각',
      quote: '완벽한 삶을 바라지 않는다. 시험 앞에서 강한 마음, 결정 앞에서 맑은 생각, 뜻대로 되지 않을 때도 흔들리지 않는 믿음을 구한다.',
      reflection: '가장 단순한 맺음의 기도: 흔들리지 않는 마음, 명료한 판단, 지켜내는 신념.',
      sourceLabel: '기도 — 모든 것을 맡기는 기도',
      tags: ['믿음', '기도', '힘'],
    },
    ru: {
      title: 'Тихая молитва',
      subtitle: 'Крепкое сердце и ясный ум',
      quote: 'Я не прошу идеальной жизни. Я прошу крепкого сердца в испытаниях, ясного ума в решениях и твёрдой веры, когда всё идёт не так, как хотелось.',
      reflection: 'Самая простая молитва в финале: стойкость сердца, ясность мыслей и верность себе.',
      sourceLabel: 'Молитва — Тебе я вверяю всё',
      tags: ['Вера', 'Молитва', 'Сила'],
    },
  },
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
      title: note.englishTitle,
      subtitle: note.indonesianTitle,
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
