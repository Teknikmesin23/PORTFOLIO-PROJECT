import type { SupportedLanguage } from '@/src/data/translations';
import type { ReactionKey } from '@/src/utils/comments';

export interface CommentsLocalePack {
  eyebrow: string;
  heading: string;
  lead: string;
  liveSyncBadge: string;
  formTitle: string;
  nameLabel: string;
  namePlaceholder: string;
  photoLabel: string;
  optionalTag: string;
  choosePhotoBtn: string;
  replacePhotoBtn: string;
  removePhotoBtn: string;
  photoHint: string;
  commentLabel: string;
  commentPlaceholder: string;
  charLimitLabel: string;
  emojiPickerBtnLabel: string;
  emojiPickerHeading: string;
  submitBtn: string;
  submittingBtn: string;
  submitSuccess: string;
  errorNameRequired: string;
  errorNameTooLong: string;
  errorMessageRequired: string;
  errorMessageTooLong: string;
  errorAvatarType: string;
  errorAvatarSize: string;
  errorSubmitFailed: string;
  errorLoadFailed: string;
  errorReactionFailed: string;
  notConfiguredBanner: string;
  loadingLabel: string;
  clickHint: string;
  previousLabel: string;
  nextLabel: string;
  cursorNextLabel: string;
  emptyTitle: string;
  emptySubtitle: string;
  justNowLabel: string;
  visitorRoleLabel: string;
  reactions: Record<ReactionKey, string>;
  reactionBarAria: string;
  addReactionLabel: string;
  closeReactionLabel: string;
  reactionSingular: string;
  reactionPlural: string;
  includingYoursLabel: string;
  replyBtnLabel: string;
  cancelReplyLabel: string;
  replyingToLabel: string;
  replyPlaceholder: string;
  sendReplyBtn: string;
  sendingReplyBtn: string;
  repliesCountSingle: string;
  repliesCountPlural: string;
  showRepliesLabel: string;
  hideRepliesLabel: string;
  noRepliesYetLabel: string;
  errorReplySchemaMissing: string;
  statsHeading: string;
  statsCommentsLabel: string;
  statsRepliesLabel: string;
  statsReactionsLabel: string;
  statsBreakdownLabel: string;
  replyShortcutHint: string;
}

export const COMMENTS_TRANSLATIONS: Record<SupportedLanguage, CommentsLocalePack> = {
  id: {
    eyebrow: 'BUKU TAMU PENGUNJUNG',
    heading: 'Catatan & Komentar',
    lead: 'Tinggalkan kesan, kritik membangun, atau pesan langsung. Komentar baru dan reaksi langsung tampil tanpa perlu memuat ulang halaman.',
    liveSyncBadge: 'Tersinkron Langsung',
    formTitle: 'Tulis Komentar',
    nameLabel: 'Nama tampilan',
    namePlaceholder: 'Masukkan nama kamu',
    photoLabel: 'Foto profil',
    optionalTag: 'Opsional',
    choosePhotoBtn: 'Pilih Foto',
    replacePhotoBtn: 'Ganti Foto',
    removePhotoBtn: 'Hapus Foto',
    photoHint: 'JPG, PNG, WEBP, atau GIF · maks. 2 MB',
    commentLabel: 'Isi komentar',
    commentPlaceholder: 'Tulis kesan atau masukanmu tentang portfolio ini…',
    charLimitLabel: 'karakter',
    emojiPickerBtnLabel: 'Sisipkan emoji di kursor',
    emojiPickerHeading: 'Pilih Emoji',
    submitBtn: 'Kirim Komentar',
    submittingBtn: 'Mengirim…',
    submitSuccess: 'Komentar kamu berhasil dikirim dan langsung tampil.',
    errorNameRequired: 'Nama tampilan wajib diisi.',
    errorNameTooLong: 'Nama tampilan maksimal 80 karakter.',
    errorMessageRequired: 'Isi komentar wajib diisi.',
    errorMessageTooLong: 'Isi komentar maksimal 1.000 karakter.',
    errorAvatarType: 'Format foto harus JPG, PNG, WEBP, atau GIF.',
    errorAvatarSize: 'Ukuran foto maksimal 2 MB.',
    errorSubmitFailed:
      'Komentar gagal dikirim ke server. Isian kamu tetap aman — silakan coba lagi.',
    errorLoadFailed: 'Gagal memuat komentar dari server.',
    errorReactionFailed: 'Gagal memperbarui reaksi. Silakan coba lagi.',
    notConfiguredBanner:
      'Koneksi Supabase belum aktif di lingkungan ini. Tambahkan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY untuk mengaktifkan buku tamu langsung.',
    loadingLabel: 'Memuat komentar…',
    clickHint: 'Klik kartu untuk lanjut · atau pakai tombol panah',
    previousLabel: 'Komentar sebelumnya',
    nextLabel: 'Komentar berikutnya',
    cursorNextLabel: 'Lanjut',
    emptyTitle: 'Belum ada komentar pengunjung',
    emptySubtitle: 'Jadilah yang pertama menulis kesan atau masukan pada formulir di atas.',
    justNowLabel: 'Baru saja',
    visitorRoleLabel: 'Pengunjung',
    reactions: {
      like: 'Suka',
      love: 'Suka Banget',
      party: 'Apresiasi',
    },
    reactionBarAria: 'Reaksi komentar',
    addReactionLabel: 'Tambah reaksi',
    closeReactionLabel: 'Tutup pemilih reaksi',
    reactionSingular: 'reaksi',
    reactionPlural: 'reaksi',
    includingYoursLabel: 'termasuk milikmu',
    replyBtnLabel: 'Balas',
    cancelReplyLabel: 'Batal',
    replyingToLabel: 'Membalas',
    replyPlaceholder: 'Tulis balasan di obrolan ini…',
    sendReplyBtn: 'Kirim Balasan',
    sendingReplyBtn: 'Mengirim…',
    repliesCountSingle: '1 balasan',
    repliesCountPlural: '{count} balasan',
    showRepliesLabel: 'Lihat balasan',
    hideRepliesLabel: 'Tutup balasan',
    noRepliesYetLabel: 'Belum ada balasan. Mulai percakapan sekarang.',
    errorReplySchemaMissing:
      'Kolom balasan di Supabase belum ditambahkan. Jalankan ulang skrip supabase/schema.sql di SQL Editor.',
    statsHeading: 'Statistik Interaksi Pengunjung',
    statsCommentsLabel: 'Komentar',
    statsRepliesLabel: 'Balasan',
    statsReactionsLabel: 'Total Reaksi',
    statsBreakdownLabel: 'Sebaran Reaksi',
    replyShortcutHint: 'Ctrl + Enter untuk kirim cepat',
  },
  en: {
    eyebrow: 'VISITOR GUESTBOOK',
    heading: 'Notes & Comments',
    lead: 'Leave an impression, feedback, or a quick note. New comments and reactions appear live across browsers without reloading.',
    liveSyncBadge: 'Live Sync',
    formTitle: 'Write a Comment',
    nameLabel: 'Display name',
    namePlaceholder: 'Enter your name',
    photoLabel: 'Profile photo',
    optionalTag: 'Optional',
    choosePhotoBtn: 'Choose Photo',
    replacePhotoBtn: 'Replace Photo',
    removePhotoBtn: 'Remove Photo',
    photoHint: 'JPG, PNG, WEBP, or GIF · max 2 MB',
    commentLabel: 'Comment',
    commentPlaceholder: 'Write your thoughts or feedback about this portfolio…',
    charLimitLabel: 'characters',
    emojiPickerBtnLabel: 'Insert emoji at cursor',
    emojiPickerHeading: 'Pick an Emoji',
    submitBtn: 'Post Comment',
    submittingBtn: 'Posting…',
    submitSuccess: 'Your comment has been published and is now live.',
    errorNameRequired: 'Display name is required.',
    errorNameTooLong: 'Display name must be 80 characters or fewer.',
    errorMessageRequired: 'Comment text is required.',
    errorMessageTooLong: 'Comment cannot exceed 1,000 characters.',
    errorAvatarType: 'Photo must be a JPG, PNG, WEBP, or GIF image.',
    errorAvatarSize: 'Photo file size must be 2 MB or less.',
    errorSubmitFailed:
      'Could not send comment. Your input is preserved — please try again.',
    errorLoadFailed: 'Unable to load comments right now.',
    errorReactionFailed: 'Could not update reaction. Please try again.',
    notConfiguredBanner:
      'Supabase connection is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable the live guestbook.',
    loadingLabel: 'Loading comments…',
    clickHint: 'Click card for next · or use arrow buttons',
    previousLabel: 'Previous comment',
    nextLabel: 'Next comment',
    cursorNextLabel: 'Next',
    emptyTitle: 'No visitor comments yet',
    emptySubtitle: 'Be the first to share your impression using the form above.',
    justNowLabel: 'Just now',
    visitorRoleLabel: 'Visitor',
    reactions: {
      like: 'Like',
      love: 'Love',
      party: 'Celebrate',
    },
    reactionBarAria: 'Comment reactions',
    addReactionLabel: 'Add reaction',
    closeReactionLabel: 'Close reaction picker',
    reactionSingular: 'reaction',
    reactionPlural: 'reactions',
    includingYoursLabel: 'including yours',
    replyBtnLabel: 'Reply',
    cancelReplyLabel: 'Cancel',
    replyingToLabel: 'Replying to',
    replyPlaceholder: 'Write a reply in this thread…',
    sendReplyBtn: 'Send Reply',
    sendingReplyBtn: 'Sending…',
    repliesCountSingle: '1 reply',
    repliesCountPlural: '{count} replies',
    showRepliesLabel: 'Show replies',
    hideRepliesLabel: 'Hide replies',
    noRepliesYetLabel: 'No replies yet. Start the conversation.',
    errorReplySchemaMissing:
      'Supabase reply columns are not enabled yet. Please run the updated supabase/schema.sql script in your SQL Editor.',
    statsHeading: 'Visitor Activity & Reactions',
    statsCommentsLabel: 'Comments',
    statsRepliesLabel: 'Replies',
    statsReactionsLabel: 'Reactions',
    statsBreakdownLabel: 'Reaction Breakdown',
    replyShortcutHint: 'Ctrl + Enter to send',
  },
  'zh-CN': {
    eyebrow: '访客留言簿',
    heading: '留言与评价',
    lead: '欢迎留下您的感想或建议。新留言与互动反应会在不同浏览器间实时同步显示，无需刷新页面。',
    liveSyncBadge: '实时同步',
    formTitle: '撰写留言',
    nameLabel: '显示名称',
    namePlaceholder: '请输入您的名字',
    photoLabel: '头像照片',
    optionalTag: '可选',
    choosePhotoBtn: '选择照片',
    replacePhotoBtn: '更换照片',
    removePhotoBtn: '移除照片',
    photoHint: 'JPG、PNG、WEBP 或 GIF · 最大 2 MB',
    commentLabel: '留言内容',
    commentPlaceholder: '写下您对本作品集的感想或建议…',
    charLimitLabel: '字符',
    emojiPickerBtnLabel: '在光标处插入表情',
    emojiPickerHeading: '选择表情',
    submitBtn: '发布留言',
    submittingBtn: '发送中…',
    submitSuccess: '您的留言已发布并实时显示。',
    errorNameRequired: '请填写显示名称。',
    errorNameTooLong: '显示名称最多 80 个字符。',
    errorMessageRequired: '请填写留言内容。',
    errorMessageTooLong: '留言内容不能超过 1,000 个字符。',
    errorAvatarType: '照片格式需为 JPG、PNG、WEBP 或 GIF。',
    errorAvatarSize: '照片大小不能超过 2 MB。',
    errorSubmitFailed: '发送失败，您的表单内容已保留，请重试。',
    errorLoadFailed: '无法加载访客留言。',
    errorReactionFailed: '更新反应失败，请重试。',
    notConfiguredBanner:
      '尚未配置 Supabase 连接。请设置 VITE_SUPABASE_URL 与 VITE_SUPABASE_ANON_KEY 以启用实时留言功能。',
    loadingLabel: '正在加载留言…',
    clickHint: '点击卡片查看下一条 · 或使用箭头按钮',
    previousLabel: '上一条留言',
    nextLabel: '下一条留言',
    cursorNextLabel: '下一条',
    emptyTitle: '暂无访客留言',
    emptySubtitle: '欢迎通过上方表单写下第一条感想或建议。',
    justNowLabel: '刚刚',
    visitorRoleLabel: '访客',
    reactions: {
      like: '赞',
      love: '喜欢',
      party: '祝贺',
    },
    reactionBarAria: '留言反应',
    addReactionLabel: '添加反应',
    closeReactionLabel: '关闭反应选择器',
    reactionSingular: '次反应',
    reactionPlural: '次反应',
    includingYoursLabel: '包含您的反应',
    replyBtnLabel: '回复',
    cancelReplyLabel: '取消',
    replyingToLabel: '回复',
    replyPlaceholder: '在此对话中写下回复…',
    sendReplyBtn: '发送回复',
    sendingReplyBtn: '发送中…',
    repliesCountSingle: '1 条回复',
    repliesCountPlural: '{count} 条回复',
    showRepliesLabel: '展开回复',
    hideRepliesLabel: '收起回复',
    noRepliesYetLabel: '暂无回复，来发起对话吧。',
    errorReplySchemaMissing:
      'Supabase 尚未启用回复字段，请在 SQL Editor 中运行更新后的 supabase/schema.sql。',
    statsHeading: '访客互动统计',
    statsCommentsLabel: '留言',
    statsRepliesLabel: '回复',
    statsReactionsLabel: '反应总数',
    statsBreakdownLabel: '反应分布',
    replyShortcutHint: 'Ctrl + Enter 快捷发送',
  },
  ja: {
    eyebrow: 'ビジターゲストブック',
    heading: 'コメント・ご感想',
    lead: 'ポートフォリオへのご感想やフィードバックをお寄せください。新しいコメントやリアクションはリロードなしでリアルタイムに反映されます。',
    liveSyncBadge: 'リアルタイム同期',
    formTitle: 'コメントを書く',
    nameLabel: '表示名',
    namePlaceholder: 'お名前を入力してください',
    photoLabel: 'プロフィール写真',
    optionalTag: '任意',
    choosePhotoBtn: '写真を選択',
    replacePhotoBtn: '写真を変更',
    removePhotoBtn: '写真を削除',
    photoHint: 'JPG・PNG・WEBP・GIF · 最大 2 MB',
    commentLabel: 'コメント内容',
    commentPlaceholder: 'このポートフォリオへのご感想やご意見をお書きください…',
    charLimitLabel: '文字',
    emojiPickerBtnLabel: 'カーソル位置に絵文字を挿入',
    emojiPickerHeading: '絵文字を選ぶ',
    submitBtn: 'コメントを送信',
    submittingBtn: '送信中…',
    submitSuccess: 'コメントが送信され、すぐに反映されました。',
    errorNameRequired: '表示名を入力してください。',
    errorNameTooLong: '表示名は80文字以内で入力してください。',
    errorMessageRequired: 'コメント内容を入力してください。',
    errorMessageTooLong: 'コメントは1,000文字以内で入力してください。',
    errorAvatarType: 'JPG・PNG・WEBP・GIF形式の画像を選択してください。',
    errorAvatarSize: '画像サイズは2 MB以下にしてください。',
    errorSubmitFailed: '送信に失敗しました。入力内容は保持されていますので再度お試しください。',
    errorLoadFailed: 'コメントの読み込みに失敗しました。',
    errorReactionFailed: 'リアクションの更新に失敗しました。もう一度お試しください。',
    notConfiguredBanner:
      'Supabase接続がまだ設定されていません。VITE_SUPABASE_URL と VITE_SUPABASE_ANON_KEY を設定するとライブ機能が有効になります。',
    loadingLabel: 'コメントを読み込み中…',
    clickHint: 'カードをクリックして次へ · または矢印ボタン',
    previousLabel: '前のコメント',
    nextLabel: '次のコメント',
    cursorNextLabel: '次へ',
    emptyTitle: 'まだコメントはありません',
    emptySubtitle: '上のフォームから最初のご感想をお寄せください。',
    justNowLabel: 'たった今',
    visitorRoleLabel: 'ビジター',
    reactions: {
      like: 'いいね',
      love: 'ハート',
      party: 'お祝い',
    },
    reactionBarAria: 'コメントのリアクション',
    addReactionLabel: 'リアクションを追加',
    closeReactionLabel: 'ピッカーを閉じる',
    reactionSingular: '件のリアクション',
    reactionPlural: '件のリアクション',
    includingYoursLabel: 'あなたを含む',
    replyBtnLabel: '返信',
    cancelReplyLabel: 'キャンセル',
    replyingToLabel: '返信先:',
    replyPlaceholder: 'スレッドに返信を書く…',
    sendReplyBtn: '返信を送信',
    sendingReplyBtn: '送信中…',
    repliesCountSingle: '1 件の返信',
    repliesCountPlural: '{count} 件の返信',
    showRepliesLabel: '返信を表示',
    hideRepliesLabel: '返信を閉じる',
    noRepliesYetLabel: 'まだ返信はありません。会話を始めましょう。',
    errorReplySchemaMissing:
      'Supabaseの返信カラムが未設定です。SQLエディターで最新の supabase/schema.sql を実行してください。',
    statsHeading: 'ビジター交流統計',
    statsCommentsLabel: 'コメント',
    statsRepliesLabel: '返信',
    statsReactionsLabel: '総リアクション',
    statsBreakdownLabel: 'リアクション内訳',
    replyShortcutHint: 'Ctrl + Enter で送信',
  },
  ko: {
    eyebrow: '방문자 방명록',
    heading: '방명록 & 댓글',
    lead: '포트폴리오에 대한 소감이나 피드백을 자유롭게 남겨주세요. 새 댓글과 반응은 새로고침 없이 실시간으로 공유됩니다.',
    liveSyncBadge: '실시간 동기화',
    formTitle: '댓글 작성',
    nameLabel: '표시 이름',
    namePlaceholder: '이름을 입력하세요',
    photoLabel: '프로필 사진',
    optionalTag: '선택 사항',
    choosePhotoBtn: '사진 선택',
    replacePhotoBtn: '사진 변경',
    removePhotoBtn: '사진 삭제',
    photoHint: 'JPG, PNG, WEBP, GIF · 최대 2 MB',
    commentLabel: '댓글 내용',
    commentPlaceholder: '이 포트폴리오에 대한 소감이나 의견을 작성해주세요…',
    charLimitLabel: '자',
    emojiPickerBtnLabel: '커서 위치에 이모지 삽입',
    emojiPickerHeading: '이모지 선택',
    submitBtn: '댓글 등록',
    submittingBtn: '등록 중…',
    submitSuccess: '댓글이 등록되어 실시간으로 표시되었습니다.',
    errorNameRequired: '표시 이름을 입력해주세요.',
    errorNameTooLong: '표시 이름은 80자 이하로 입력해주세요.',
    errorMessageRequired: '댓글 내용을 입력해주세요.',
    errorMessageTooLong: '댓글은 1,000자를 초과할 수 없습니다.',
    errorAvatarType: 'JPG, PNG, WEBP 또는 GIF 이미지만 업로드할 수 있습니다.',
    errorAvatarSize: '사진 크기는 2 MB 이하만 가능합니다.',
    errorSubmitFailed: '전송에 실패했습니다. 입력 내용은 유지되었으니 다시 시도해주세요.',
    errorLoadFailed: '댓글을 불러오지 못했습니다.',
    errorReactionFailed: '반응을 업데이트하지 못했습니다. 다시 시도해주세요.',
    notConfiguredBanner:
      'Supabase 연결이 아직 구성되지 않았습니다. VITE_SUPABASE_URL 및 VITE_SUPABASE_ANON_KEY를 설정해 주세요.',
    loadingLabel: '댓글 불러오는 중…',
    clickHint: '카드를 클릭해 다음 보기 · 또는 화살표 버튼 사용',
    previousLabel: '이전 댓글',
    nextLabel: '다음 댓글',
    cursorNextLabel: '다음',
    emptyTitle: '아직 방문자 댓글이 없습니다',
    emptySubtitle: '위 양식을 통해 첫 번째 소감을 남겨보세요.',
    justNowLabel: '방금 전',
    visitorRoleLabel: '방문자',
    reactions: {
      like: '좋아요',
      love: '최고예요',
      party: '축하해요',
    },
    reactionBarAria: '댓글 반응',
    addReactionLabel: '반응 추가',
    closeReactionLabel: '반응 선택기 닫기',
    reactionSingular: '개의 반응',
    reactionPlural: '개의 반응',
    includingYoursLabel: '내 반응 포함',
    replyBtnLabel: '답글',
    cancelReplyLabel: '취소',
    replyingToLabel: '답글 대상:',
    replyPlaceholder: '이 대화에 답글을 작성하세요…',
    sendReplyBtn: '답글 보내기',
    sendingReplyBtn: '전송 중…',
    repliesCountSingle: '답글 1개',
    repliesCountPlural: '답글 {count}개',
    showRepliesLabel: '답글 보기',
    hideRepliesLabel: '답글 접기',
    noRepliesYetLabel: '아직 답글이 없습니다. 대화를 시작해보세요.',
    errorReplySchemaMissing:
      'Supabase 답글 컬럼이 아직 적용되지 않았습니다. SQL Editor에서 업데이트된 supabase/schema.sql을 실행해주세요.',
    statsHeading: '방문자 소통 통계',
    statsCommentsLabel: '댓글',
    statsRepliesLabel: '답글',
    statsReactionsLabel: '총 반응',
    statsBreakdownLabel: '반응 비율',
    replyShortcutHint: 'Ctrl + Enter 빠른 전송',
  },
  ru: {
    eyebrow: 'ГОСТЕВАЯ КНИГА',
    heading: 'Отзывы и комментарии',
    lead: 'Оставьте впечатление или отзыв о портфолио. Новые комментарии и реакции появляются в реальном времени без перезагрузки страницы.',
    liveSyncBadge: 'В реальном времени',
    formTitle: 'Написать комментарий',
    nameLabel: 'Отображаемое имя',
    namePlaceholder: 'Введите ваше имя',
    photoLabel: 'Фото профиля',
    optionalTag: 'Необязательно',
    choosePhotoBtn: 'Выбрать фото',
    replacePhotoBtn: 'Заменить фото',
    removePhotoBtn: 'Удалить фото',
    photoHint: 'JPG, PNG, WEBP или GIF · макс. 2 МБ',
    commentLabel: 'Текст комментария',
    commentPlaceholder: 'Напишите ваши впечатления или отзыв об этом портфолио…',
    charLimitLabel: 'символов',
    emojiPickerBtnLabel: 'Вставить эмодзи в позицию курсора',
    emojiPickerHeading: 'Выбрать эмодзи',
    submitBtn: 'Отправить комментарий',
    submittingBtn: 'Отправка…',
    submitSuccess: 'Комментарий опубликован и отображается в ленте.',
    errorNameRequired: 'Укажите отображаемое имя.',
    errorNameTooLong: 'Имя не должно превышать 80 символов.',
    errorMessageRequired: 'Введите текст комментария.',
    errorMessageTooLong: 'Комментарий не должен превышать 1 000 символов.',
    errorAvatarType: 'Поддерживаются только изображения JPG, PNG, WEBP или GIF.',
    errorAvatarSize: 'Размер файла не должен превышать 2 МБ.',
    errorSubmitFailed:
      'Не удалось отправить комментарий. Ваши данные сохранены — попробуйте ещё раз.',
    errorLoadFailed: 'Не удалось загрузить комментарии.',
    errorReactionFailed: 'Не удалось обновить реакцию. Попробуйте снова.',
    notConfiguredBanner:
      'Подключение к Supabase не настроено. Добавьте VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY для запуска живой ленты.',
    loadingLabel: 'Загрузка комментариев…',
    clickHint: 'Нажмите на карточку для перехода · или используйте стрелки',
    previousLabel: 'Предыдущий комментарий',
    nextLabel: 'Следующий комментарий',
    cursorNextLabel: 'Далее',
    emptyTitle: 'Пока нет комментариев',
    emptySubtitle: 'Станьте первым, кто оставит отзыв с помощью формы выше.',
    justNowLabel: 'Только что',
    visitorRoleLabel: 'Посетитель',
    reactions: {
      like: 'Нравится',
      love: 'Супер',
      party: 'Браво',
    },
    reactionBarAria: 'Реакции на комментарий',
    addReactionLabel: 'Добавить реакцию',
    closeReactionLabel: 'Закрыть выбор реакций',
    reactionSingular: 'реакция',
    reactionPlural: 'реакций',
    includingYoursLabel: 'включая вашу',
    replyBtnLabel: 'Ответить',
    cancelReplyLabel: 'Отмена',
    replyingToLabel: 'Ответ для',
    replyPlaceholder: 'Напишите ответ в этом обсуждении…',
    sendReplyBtn: 'Отправить ответ',
    sendingReplyBtn: 'Отправка…',
    repliesCountSingle: '1 ответ',
    repliesCountPlural: 'Ответов: {count}',
    showRepliesLabel: 'Показать ответы',
    hideRepliesLabel: 'Скрыть ответы',
    noRepliesYetLabel: 'Пока нет ответов. Начните обсуждение.',
    errorReplySchemaMissing:
      'Столбцы ответов в Supabase ещё не добавлены. Выполните обновлённый supabase/schema.sql в SQL Editor.',
    statsHeading: 'Статистика активности гостей',
    statsCommentsLabel: 'Комментарии',
    statsRepliesLabel: 'Ответы',
    statsReactionsLabel: 'Реакции',
    statsBreakdownLabel: 'Распределение реакций',
    replyShortcutHint: 'Ctrl + Enter для отправки',
  },
};

export function getCommentsLocalePack(lang: SupportedLanguage): CommentsLocalePack {
  return COMMENTS_TRANSLATIONS[lang] ?? COMMENTS_TRANSLATIONS.en;
}
