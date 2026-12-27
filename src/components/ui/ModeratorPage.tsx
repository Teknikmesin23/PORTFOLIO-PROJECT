import {getCommentUi} from '@/src/data/commentUiTranslations';
import {useTypewriterPlaceholder} from '@/src/utils/useTypewriterPlaceholder';
import {AdminAvatar} from './AdminIdentityBadge';
import './portfolio-admin.css';
import './moderator-studio.css';
import './moderator-identity.css';
import './admin-login-dialog.css';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type CSSProperties } from 'react';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { ArrowLeft, CheckCircle2, KeyRound, Loader2, LogOut, MessageCircle, RefreshCw, Send, ShieldCheck, Settings2, Monitor, LockKeyhole, UserRound, MessagesSquare, FileCheck2, Sun, Moon, BadgeCheck, PanelLeftClose, PanelLeftOpen, Lock, Eye, EyeOff, X, AlertCircle, ArrowRight, Check, ArrowUp, Maximize, Minimize, Reply, Search, Pencil, Trash2, Pin, PinOff, MoreHorizontal, ChevronDown, Smile, ThumbsUp, Heart, PartyPopper } from 'lucide-react';
import * as Popover from '@radix-ui/react-popover';
import Reactions,{type Reaction, type ReactionOption} from './reactions';
import {getCommentsLocalePack} from '@/src/data/commentsTranslations';
import PrivateModeratorChat from './PrivateModeratorChat';
const EmojiPicker=lazy(()=>import('./IosEmojiPicker'));
import StudioNavGlyph from './StudioNavGlyph';
import {CERITAKU_BOOK_ROUTE} from '@/src/data/ceritakuBook';
import ModeratorShortcutSettings from './ModeratorShortcutSettings';
import StudioPinSettings from './StudioPinSettings';
import ModeratorAvatarEditor,{validAvatarDraft,resolveModeratorAvatar} from './ModeratorAvatarEditor';
import {isModeratorScreenEligible} from '@/src/utils/studioDevice';
import { useLocale } from '@/src/context/PreferencesContext';
import {
  buildCommentThreads,
  COMMENT_MAX_LENGTH,
  STAFF_COMMENT_MAX_CHARACTERS,
  countCommentCharacters,
  limitCommentCharacters,
  getAuthorInitials,
  getInitialsHueClass,
  normalizeCommentRecord,
  normalizeReactions,
  REACTION_KEYS,
  loadViewerReactionsMap,
  saveViewerReactionChoice,
  insertEmojiAtCursor,
  type ReactionKey,
  type CommentRow,
  type VisitorComment,
} from '@/src/utils/comments';

const COPY = {
  en: { title:'Moderator workspace', subtitle:'Reply to public comments with your verified moderator identity.', password:'Password', signIn:'Sign in', signOut:'Sign out', back:'Back to portfolio', refresh:'Refresh', threads:'Public discussions', replies:'Replies', reply:'Reply', replyTo:'Replying to', comment:'Write a reply…', send:'Send reply', empty:'No public discussions yet.', noSelection:'Select a discussion to review its comments.', loading:'Loading…', deleted:'Comment removed', admin:'Admin', moderator:'Moderator', loginFailed:'Sign-in failed. Check your moderator password.', unauthorized:'Moderator access could not be verified. Sign in again.', loadFailed:'Could not load discussions. Please refresh.', replyFailed:'The reply could not be sent. Please try again.', sent:'Reply published.', unavailable:'Moderator access is unavailable.', restricted:'Manage your own messages and visitor comments. Admin comments are protected.', noTarget:'No active comment is available to reply to.' },
  id: { title:'Ruang moderator', subtitle:'Balas komentar publik dengan identitas moderator terverifikasi.', password:'Kata sandi', signIn:'Masuk', signOut:'Keluar', back:'Kembali ke portofolio', refresh:'Muat ulang', threads:'Diskusi publik', replies:'Balasan', reply:'Balas', replyTo:'Membalas', comment:'Tulis balasan…', send:'Kirim balasan', empty:'Belum ada diskusi publik.', noSelection:'Pilih diskusi untuk melihat komentarnya.', loading:'Memuat…', deleted:'Komentar dihapus', admin:'Admin', moderator:'Moderator', loginFailed:'Gagal masuk. Periksa kata sandi moderator.', unauthorized:'Akses moderator tidak dapat diverifikasi. Masuk kembali.', loadFailed:'Diskusi gagal dimuat. Silakan muat ulang.', replyFailed:'Balasan gagal dikirim. Silakan coba lagi.', sent:'Balasan dipublikasikan.', unavailable:'Akses moderator tidak tersedia.', restricted:'Kelola pesan sendiri dan pengunjung. Komentar admin dilindungi.', noTarget:'Tidak ada komentar aktif untuk dibalas.' },
  'zh-CN': { title:'版主工作区', subtitle:'使用已验证的版主身份回复公开评论。', password:'密码', signIn:'登录', signOut:'退出', back:'返回作品集', refresh:'刷新', threads:'公开讨论', replies:'回复', reply:'回复', replyTo:'正在回复', comment:'撰写回复…', send:'发送回复', empty:'暂无公开讨论。', noSelection:'选择讨论以查看评论。', loading:'加载中…', deleted:'评论已删除', admin:'管理员', moderator:'版主', loginFailed:'登录失败。请检查版主密码。', unauthorized:'无法验证版主权限，请重新登录。', loadFailed:'无法加载讨论，请刷新。', replyFailed:'发送失败，请重试。', sent:'回复已发布。', unavailable:'版主入口不可用。', restricted:'仅回复 · 无编辑、删除或所有者权限。', noTarget:'没有可回复的有效评论。' },
  ja: { title:'モデレーター作業画面', subtitle:'認証済みモデレーターとして公開コメントに返信します。', password:'パスワード', signIn:'ログイン', signOut:'ログアウト', back:'ポートフォリオに戻る', refresh:'更新', threads:'公開ディスカッション', replies:'返信', reply:'返信', replyTo:'返信先', comment:'返信を書く…', send:'返信を送信', empty:'公開ディスカッションはまだありません。', noSelection:'ディスカッションを選択してください。', loading:'読み込み中…', deleted:'削除されたコメント', admin:'管理者', moderator:'モデレーター', loginFailed:'ログインできませんでした。モデレーターのパスワードを確認してください。', unauthorized:'権限を確認できません。再ログインしてください。', loadFailed:'読み込めませんでした。更新してください。', replyFailed:'送信できませんでした。もう一度お試しください。', sent:'返信を公開しました。', unavailable:'モデレーター機能は利用できません。', restricted:'返信のみ · 編集、削除、所有者権限なし。', noTarget:'返信できるコメントがありません。' },
  ko: { title:'모더레이터 작업 공간', subtitle:'인증된 모더레이터로 공개 댓글에 답변합니다.', password:'비밀번호', signIn:'로그인', signOut:'로그아웃', back:'포트폴리오로 돌아가기', refresh:'새로 고침', threads:'공개 토론', replies:'답글', reply:'답글', replyTo:'답변 대상', comment:'답글 작성…', send:'답글 보내기', empty:'공개 토론이 없습니다.', noSelection:'토론을 선택하여 댓글을 확인하세요.', loading:'불러오는 중…', deleted:'삭제된 댓글', admin:'관리자', moderator:'모더레이터', loginFailed:'로그인할 수 없습니다. 모더레이터 비밀번호를 확인하세요.', unauthorized:'권한을 확인할 수 없습니다. 다시 로그인하세요.', loadFailed:'토론을 불러올 수 없습니다. 새로 고침하세요.', replyFailed:'답글 전송에 실패했습니다. 다시 시도하세요.', sent:'답글이 게시되었습니다.', unavailable:'모더레이터 기능을 이용할 수 없습니다.', restricted:'답글만 작성 가능 · 수정, 삭제, 소유자 권한 없음.', noTarget:'답글을 달 수 있는 댓글이 없습니다.' },
  ru: { title:'Рабочая область модератора', subtitle:'Отвечайте на открытые комментарии от имени проверенного модератора.', password:'Пароль', signIn:'Войти', signOut:'Выйти', back:'Вернуться к портфолио', refresh:'Обновить', threads:'Открытые обсуждения', replies:'Ответы', reply:'Ответить', replyTo:'Ответ для', comment:'Напишите ответ…', send:'Отправить ответ', empty:'Открытых обсуждений пока нет.', noSelection:'Выберите обсуждение для просмотра комментариев.', loading:'Загрузка…', deleted:'Комментарий удалён', admin:'Администратор', moderator:'Модератор', loginFailed:'Не удалось войти. Проверьте пароль модератора.', unauthorized:'Не удалось подтвердить права модератора. Войдите снова.', loadFailed:'Не удалось загрузить обсуждения. Обновите страницу.', replyFailed:'Не удалось отправить ответ. Повторите попытку.', sent:'Ответ опубликован.', unavailable:'Рабочая область модератора недоступна.', restricted:'Только ответы · без редактирования, удаления и прав владельца.', noTarget:'Нет активного комментария для ответа.' },
} as const;

const PIN_COPY = {
  en: { invalid:"Enter exactly six digits (0–9), with no letters or spaces.", label:'Six-digit PIN', hint:'Enter your six-digit moderator PIN.', recovery:'Recovery password', usePin:'Use PIN instead', failed:'Incorrect password. Please try again.', changeRecovery:'Change recovery password' },
  id: { invalid:"Masukkan tepat enam digit (0–9), tanpa huruf atau spasi.", label:'PIN enam digit', hint:'Masukkan PIN moderator enam digit Anda.', recovery:'Kata sandi pemulihan', usePin:'Gunakan PIN', failed:'Kata sandi salah. Silakan coba lagi.', changeRecovery:'Ganti kata sandi pemulihan' },
  'zh-CN': { invalid:"请输入恰好六位数字（0–9），不含字母或空格。", label:'六位 PIN', hint:'请输入六位版主 PIN。', recovery:'恢复密码', usePin:'改用 PIN', failed:'密码错误，请重试。', changeRecovery:'更改恢复密码' },
  ja: { invalid:"数字（0–9）をちょうど6桁入力してください。文字や空白は使用できません。", label:'6桁のPIN', hint:'6桁のモデレーターPINを入力してください。', recovery:'復旧用パスワード', usePin:'PINを使用', failed:'パスワードが正しくありません。もう一度お試しください。', changeRecovery:'復旧用パスワードの変更' },
  ko: { invalid:"문자나 공백 없이 숫자(0–9) 6자리를 입력하세요.", label:'6자리 PIN', hint:'6자리 모더레이터 PIN을 입력하세요.', recovery:'복구 비밀번호', usePin:'PIN 사용', failed:'비밀번호가 올바르지 않습니다. 다시 시도하세요.', changeRecovery:'복구 비밀번호 변경' },
  ru: { invalid:"Введите ровно шесть цифр (0–9), без букв и пробелов.", label:'Шестизначный PIN', hint:'Введите шестизначный PIN модератора.', recovery:'Пароль восстановления', usePin:'Использовать PIN', failed:'Неверный пароль. Попробуйте снова.', changeRecovery:'Сменить пароль восстановления' },
} as const;

const PASSWORD_COPY = {
  en: { settings:'Change password', current:'Current password', next:'New password', confirm:'Confirm new password', requirements:'At least 12 characters with uppercase and lowercase letters, a number and a symbol.', save:'Update password', cancel:'Cancel', weak:'Choose a stronger password that meets the requirements.', mismatch:'The new passwords do not match.', same:'Choose a password different from the current one.', currentFailed:'The current password could not be verified.', updateFailed:'The password could not be changed. Please try again.', success:'Password changed. Sign in again with your new password.' },
  id: { settings:'Ganti kata sandi', current:'Kata sandi saat ini', next:'Kata sandi baru', confirm:'Konfirmasi kata sandi baru', requirements:'Minimal 12 karakter dengan huruf besar, huruf kecil, angka, dan simbol.', save:'Perbarui kata sandi', cancel:'Batal', weak:'Gunakan kata sandi yang lebih kuat sesuai persyaratan.', mismatch:'Konfirmasi kata sandi baru tidak cocok.', same:'Gunakan kata sandi yang berbeda dari kata sandi saat ini.', currentFailed:'Kata sandi saat ini tidak dapat diverifikasi.', updateFailed:'Kata sandi gagal diperbarui. Silakan coba lagi.', success:'Kata sandi berhasil diubah. Masuk kembali dengan kata sandi baru.' },
  'zh-CN': { settings:'更改密码', current:'当前密码', next:'新密码', confirm:'确认新密码', requirements:'至少12个字符，包含大写字母、小写字母、数字和符号。', save:'更新密码', cancel:'取消', weak:'请选择符合要求的更强密码。', mismatch:'两次输入的新密码不一致。', same:'新密码必须不同于当前密码。', currentFailed:'无法验证当前密码。', updateFailed:'无法更改密码，请重试。', success:'密码已更改，请使用新密码重新登录。' },
  ja: { settings:'パスワード変更', current:'現在のパスワード', next:'新しいパスワード', confirm:'新しいパスワードの確認', requirements:'大文字、小文字、数字、記号を含む12文字以上。', save:'パスワードを更新', cancel:'キャンセル', weak:'要件を満たす強力なパスワードを選んでください。', mismatch:'新しいパスワードが一致しません。', same:'現在のパスワードとは異なるものを選んでください。', currentFailed:'現在のパスワードを確認できません。', updateFailed:'パスワードを変更できませんでした。再試行してください。', success:'パスワードが変更されました。新しいパスワードで再ログインしてください。' },
  ko: { settings:'비밀번호 변경', current:'현재 비밀번호', next:'새 비밀번호', confirm:'새 비밀번호 확인', requirements:'대문자, 소문자, 숫자 및 기호를 포함한 12자 이상.', save:'비밀번호 업데이트', cancel:'취소', weak:'요구 사항을 충족하는 강력한 비밀번호를 사용하세요.', mismatch:'새 비밀번호가 일치하지 않습니다.', same:'현재 비밀번호와 다른 비밀번호를 선택하세요.', currentFailed:'현재 비밀번호를 확인할 수 없습니다.', updateFailed:'비밀번호를 변경할 수 없습니다. 다시 시도하세요.', success:'비밀번호가 변경되었습니다. 새 비밀번호로 다시 로그인하세요.' },
  ru: { settings:'Сменить пароль', current:'Текущий пароль', next:'Новый пароль', confirm:'Подтвердите новый пароль', requirements:'Не менее 12 символов, включая заглавные и строчные буквы, цифру и специальный символ.', save:'Обновить пароль', cancel:'Отмена', weak:'Выберите надёжный пароль, отвечающий требованиям.', mismatch:'Новые пароли не совпадают.', same:'Выберите пароль, отличный от текущего.', currentFailed:'Не удалось подтвердить текущий пароль.', updateFailed:'Не удалось изменить пароль. Повторите попытку.', success:'Пароль изменён. Войдите снова с новым паролем.' },
} as const;
type PasswordError = 'weak' | 'mismatch' | 'same' | 'currentFailed' | 'updateFailed';

function strongPassword(value: string): boolean {
  return Array.from(value).length >= 12 && /\p{Lu}/u.test(value)
    && /\p{Ll}/u.test(value) && /\p{N}/u.test(value) && /[^\p{L}\p{N}\s]/u.test(value);
}

const STUDIO_COPY = {
  en: { workspace:'Public comments', privateRoom:'Private room', settings:'Settings', verified:'Verified moderator', signInHint:'Enter the password assigned to your moderator account.', deviceTitle:'Open on a larger screen', deviceBody:'Moderator Studio is available on desktop and tablet screens (768 px or wider).', name:'Display name', avatar:'Avatar image URL (HTTPS)', profileTitle:'Your profile', profileHint:'Your name and avatar appear on your moderator replies. An optional external avatar host can see requests for that image; never put credentials or private email addresses in its URL.', saveProfile:'Save profile', profileSaved:'Profile updated.', profileInvalid:'Enter a valid display name and optional HTTPS image URL.', profileFailed:'Your profile could not be saved.', account:'Account', dashboard:'Workspace', conversation:'Conversation' },
  id: { workspace:'Komentar publik', privateRoom:'Ruang privat', settings:'Pengaturan', verified:'Moderator terverifikasi', signInHint:'Masukkan kata sandi yang ditetapkan untuk akun moderator Anda.', deviceTitle:'Buka di layar yang lebih besar', deviceBody:'Moderator Studio tersedia di desktop dan tablet (lebar minimal 768 px).', name:'Nama tampilan', avatar:'URL foto profil (HTTPS)', profileTitle:'Profil Anda', profileHint:'Nama dan foto Anda tampil pada balasan moderator. Host foto eksternal opsional dapat melihat permintaan gambar; jangan masukkan kredensial atau email pribadi dalam URL.', saveProfile:'Simpan profil', profileSaved:'Profil diperbarui.', profileInvalid:'Masukkan nama tampilan yang valid dan URL HTTPS opsional.', profileFailed:'Profil gagal disimpan.', account:'Akun', dashboard:'Ruang kerja', conversation:'Percakapan' },
  'zh-CN': { workspace:'公开评论', privateRoom:'私人房间', settings:'设置', verified:'已验证版主', signInHint:'请输入为您的版主账户设置的密码。', deviceTitle:'请使用更大的屏幕', deviceBody:'版主工作室适用于桌面和平板屏幕（宽度至少768像素）。', name:'显示名称', avatar:'头像图片网址（HTTPS）', profileTitle:'您的个人资料', profileHint:'您的名称和头像会显示在版主回复中。可选的外部图片服务可以看到图片请求；请勿在网址中放入凭据或私人邮箱。', saveProfile:'保存个人资料', profileSaved:'个人资料已更新。', profileInvalid:'请输入有效的显示名称和可选的HTTPS图片网址。', profileFailed:'无法保存个人资料。', account:'账户', dashboard:'工作区', conversation:'对话' },
  ja: { workspace:'公開コメント', privateRoom:'プライベートルーム', settings:'設定', verified:'認証済みモデレーター', signInHint:'モデレーターアカウントに設定されたパスワードを入力してください。', deviceTitle:'大きな画面で開いてください', deviceBody:'モデレータースタジオはデスクトップとタブレット（幅768px以上）で利用できます。', name:'表示名', avatar:'アバター画像URL（HTTPS）', profileTitle:'プロフィール', profileHint:'モデレーターの返信に名前とアバターが表示されます。外部画像ホストは画像リクエストを確認できるため、URLに認証情報や個人のメールを含めないでください。', saveProfile:'プロフィールを保存', profileSaved:'プロフィールを更新しました。', profileInvalid:'有効な表示名と任意のHTTPS画像URLを入力してください。', profileFailed:'プロフィールを保存できませんでした。', account:'アカウント', dashboard:'作業画面', conversation:'会話' },
  ko: { workspace:'공개 댓글', privateRoom:'비공개 대화방', settings:'설정', verified:'인증된 모더레이터', signInHint:'모더레이터 계정에 설정된 비밀번호를 입력하세요.', deviceTitle:'더 큰 화면에서 열어 주세요', deviceBody:'모더레이터 스튜디오는 데스크톱 및 태블릿(너비 768px 이상)에서 사용할 수 있습니다.', name:'표시 이름', avatar:'프로필 이미지 URL(HTTPS)', profileTitle:'내 프로필', profileHint:'내 이름과 프로필 이미지가 모더레이터 답글에 표시됩니다. 외부 이미지 호스트는 이미지 요청을 볼 수 있으므로 URL에 자격 증명이나 개인 이메일을 넣지 마세요.', saveProfile:'프로필 저장', profileSaved:'프로필이 업데이트되었습니다.', profileInvalid:'유효한 표시 이름과 선택적 HTTPS 이미지 URL을 입력하세요.', profileFailed:'프로필을 저장할 수 없습니다.', account:'계정', dashboard:'작업 공간', conversation:'대화' },
  ru: { workspace:'Открытые комментарии', privateRoom:'Личная комната', settings:'Настройки', verified:'Проверенный модератор', signInHint:'Введите пароль, назначенный вашей учётной записи модератора.', deviceTitle:'Откройте на большом экране', deviceBody:'Студия модератора доступна на компьютерах и планшетах (ширина от 768 px).', name:'Отображаемое имя', avatar:'URL изображения аватара (HTTPS)', profileTitle:'Ваш профиль', profileHint:'Ваше имя и аватар будут видны в ответах модератора. Внешний хост изображения может видеть запросы к нему; не указывайте в URL учётные данные или личную почту.', saveProfile:'Сохранить профиль', profileSaved:'Профиль обновлён.', profileInvalid:'Укажите допустимое имя и необязательный HTTPS URL изображения.', profileFailed:'Не удалось сохранить профиль.', account:'Учётная запись', dashboard:'Рабочая область', conversation:'Разговор' },
} as const;
type StudioView = 'comments' | 'private' | 'settings';

function safeModeratorAvatar(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const url = value.trim();
  if (!/^https:\/\//i.test(url) || url.length > 2048 || /[\s<>"']/u.test(url)) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && !!parsed.hostname && !parsed.username && !parsed.password ? url : null;
  } catch { return null; }
}

function StudioAvatar({ name, url, className = '' }: { name: string; url: string | null; className?: string }) {
  const safeUrl = safeModeratorAvatar(url);
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [safeUrl]);
  return <span className={`moderator-studio-avatar ${className}`} aria-hidden="true">
    {safeUrl && !failed ? <img src={safeUrl} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} /> : <span className={`ea-studio-initials ${getInitialsHueClass(name)}`}>{getAuthorInitials(name)}</span>}
  </span>;
}

type PublicCommentRow = CommentRow & { is_moderator?: boolean | null };
type ModeratorIdentity = { displayName: string; avatarUrl: string | null; userId: string };
type MessageKey = 'loginFailed' | 'unauthorized' | 'loadFailed' | 'replyFailed';

const PUBLIC_COLUMNS = 'id,parent_id,reply_to_author,reply_target_id,is_deleted,is_admin,is_moderator,is_pinned,pinned_at,author_name,message,avatar_url,created_at';

function createModeratorClient(): SupabaseClient | null {
  const url = String(import.meta.env.VITE_SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
  const key = String(import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();
  if (!/^https?:\/\//i.test(url) || !key) return null;
  try {
    return createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        storageKey: 'portfolio-moderator-isolated',
      },
    });
  } catch {
    return null;
  }
}

async function verifyModerator(client: SupabaseClient): Promise<ModeratorIdentity | null> {
  try {
    const { data: session, error: sessionError } = await client.auth.getSession();
    if (sessionError || !session.session?.access_token) return null;
    const { data, error } = await client.rpc('verify_moderator_status');
    if (error || !data || typeof data !== 'object' || Array.isArray(data)) return null;
    const payload = data as { is_moderator?: unknown; display_name?: unknown; avatar_url?: unknown };
    const displayName = typeof payload.display_name === 'string' ? payload.display_name.trim() : '';
    if (payload.is_moderator !== true || !displayName) return null;
    return { displayName, avatarUrl: safeModeratorAvatar(payload.avatar_url), userId: session.session.user.id };
  } catch {
    return null;
  }
}

async function readPublicComments(client: SupabaseClient): Promise<PublicCommentRow[]> {
  const rows: PublicCommentRow[] = [];
  const pageSize = 200;
  for (let page = 0; page < 50; page += 1) {
    const offset = page * pageSize;
    const { data, error } = await client.from('comments')
      .select(PUBLIC_COLUMNS)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(offset, offset + pageSize - 1);
    if (error) throw new Error('public_comments_unavailable');
    const batch = (data ?? []) as PublicCommentRow[];
    rows.push(...batch);
    if (batch.length < pageSize) break;
  }
  return rows;
}

export default function ModeratorPage() {
  const { language } = useLocale();
  const ui=getCommentUi(language);
  const [studioTheme,setStudioTheme]=useState<'light'|'dark'>(()=>{try{const v=localStorage.getItem('daffa_studio_theme');if(v==='dark'||v==='light')return v;}catch{}return document.documentElement.dataset.theme==='dark'?'dark':'light';});
  useEffect(()=>{const root=document.documentElement;const previous={theme:root.dataset.theme,dark:root.classList.contains('dark'),light:root.classList.contains('light'),scheme:root.style.colorScheme};root.dataset.theme=studioTheme;root.classList.toggle('dark',studioTheme==='dark');root.classList.toggle('light',studioTheme==='light');root.style.colorScheme=studioTheme;try{localStorage.setItem('daffa_studio_theme',studioTheme);}catch{}return()=>{if(previous.theme===undefined)delete root.dataset.theme;else root.dataset.theme=previous.theme;root.classList.toggle('dark',previous.dark);root.classList.toggle('light',previous.light);root.style.colorScheme=previous.scheme;};},[studioTheme]);
  const [compactNav,setCompactNav]=useState(true);
  const [listWidth,setListWidth]=useState(29);
  const [resizing,setResizing]=useState(false);
  const [fullScreen,setFullScreen]=useState(Boolean(document.fullscreenElement));
  const studioRoot=useRef<HTMLElement|null>(null);
  useEffect(()=>{const update=()=>setFullScreen(Boolean(document.fullscreenElement));document.addEventListener('fullscreenchange',update);return()=>document.removeEventListener('fullscreenchange',update);},[]);
  const toggleFullscreen=()=>{if(document.fullscreenElement){void document.exitFullscreen().catch(()=>{});}else if(studioRoot.current?.requestFullscreen){void studioRoot.current.requestFullscreen().catch(()=>{});}};
  const splitRef=useRef<HTMLDivElement|null>(null);
  const moveSplit=(clientX:number)=>{const box=splitRef.current?.getBoundingClientRect();if(box&&box.width>0)setListWidth(Math.max(21,Math.min(55,100*(clientX-box.left)/box.width)));};
  const copy = COPY[language] ?? COPY.en;
  const passwordCopy = PASSWORD_COPY[language] ?? PASSWORD_COPY.en;
  const pinCopy = PIN_COPY[language] ?? PIN_COPY.en;
  const studioCopy = STUDIO_COPY[language] ?? STUDIO_COPY.en;
  const client = useMemo(createModeratorClient, []);
  const [identity, setIdentity] = useState<ModeratorIdentity | null>(null);
  const [password, setPassword] = useState('');
  const [showPassword,setShowPassword]=useState(false);
  const [loginVerified,setLoginVerified]=useState(false);
  const loginInputRef=useRef<HTMLInputElement>(null);
  const loginCopy=({en:['Moderator Verification','Identity verified','Opening Moderator Studio…','Show password','Hide password','Close'],id:['Verifikasi Moderator','Identitas terverifikasi','Membuka Moderator Studio…','Tampilkan sandi','Sembunyikan sandi','Tutup'],'zh-CN':['版主入口','身份已验证','正在打开版主工作室…','显示密码','隐藏密码','取消'],ja:['モデレーターアクセス','本人確認が完了しました','モデレーター画面を開いています…','パスワード表示','パスワード非表示','キャンセル'],ko:['모더레이터 접근','본인 확인 완료','모더레이터 스튜디오를 여는 중…','비밀번호 표시','비밀번호 숨기기','취소'],ru:['Доступ модератора','Личность подтверждена','Открываем студию модератора…','Показать пароль','Скрыть пароль','Отмена']} as const)[language];
  useEffect(()=>{if(!loginVerified)return;const timer=window.setTimeout(()=>setLoginVerified(false),650);return()=>window.clearTimeout(timer);},[loginVerified]);
  const [recoveryMode,setRecoveryMode]=useState(false);
  const [failedLogins,setFailedLogins]=useState(0);
  const failedLogin=()=>setFailedLogins(v=>Math.min(3,v+1));
  const resetFailedLogins=()=>setFailedLogins(0);
  const [pinError,setPinError]=useState(false);
  const [pinShort,setPinShort]=useState(false);
  const pinLengthText=({en:['Password is too short.','Maximum 6 digits.'],id:['Kata sandi kurang dari 6 angka.','Maksimal 6 angka.'],'zh-CN':['PIN 不足六位。','最多六位数字。'],ja:['PIN が6桁未満です。','最大6桁です。'],ko:['PIN이 6자리 미만입니다.','최대 6자리입니다.'],ru:['PIN короче 6 цифр.','Максимум 6 цифр.']} as const)[language];
  const pinValid = /^[0-9]{6}$/.test(password);
  const canSubmit = recoveryMode ? !!password : pinValid;
  const [rows, setRows] = useState<PublicCommentRow[]>([]);
  const reactionCopy=useMemo(()=>getCommentsLocalePack(language),[language]);
  const [viewerReactions,setViewerReactions]=useState(()=>loadViewerReactionsMap());
  const reactionPending=useRef(new Set<string>());
  const [emojiOpen,setEmojiOpen]=useState(false);
  const conversationRef=useRef<HTMLElement|null>(null);
  const reactionOptions:ReactionOption[]=useMemo(()=>[{id:'like',label:reactionCopy.reactions.like,icon:ThumbsUp},{id:'love',label:reactionCopy.reactions.love,icon:Heart},{id:'party',label:reactionCopy.reactions.party,icon:PartyPopper}],[reactionCopy.reactions]);
  const [ownedCommentIds,setOwnedCommentIds]=useState<Set<string>>(new Set());
  const [actionMenu,setActionMenu]=useState<string|null>(null);
  const [confirmDelete,setConfirmDelete]=useState<string|null>(null);
  const [editTarget,setEditTarget]=useState<string|null>(null);
  const [editDraft,setEditDraft]=useState('');
  const [moderationStatus,setModerationStatus]=useState<{kind:'error'|'ok';text:string}|null>(null);
  const manageCopy=({en:['More actions','Edit message','Delete message','Pin comment','Unpin comment','Delete this message? Replies will remain.','Cancel','Save','Message updated.','Message deleted.','Comment order updated.','Action failed or protected comment.'],id:['Opsi lainnya','Edit pesan','Hapus pesan','Sematkan komentar','Lepas sematan','Hapus pesan ini? Balasan tetap tersimpan.','Batal','Simpan','Pesan diperbarui.','Pesan dihapus.','Urutan komentar diperbarui.','Tindakan gagal atau komentar dilindungi.'],'zh-CN':['更多操作','编辑消息','删除消息','置顶评论','取消置顶','删除此消息？回复将保留。','取消','保存','消息已更新。','消息已删除。','评论顺序已更新。','操作失败或评论受保护。'],ja:['その他の操作','メッセージを編集','メッセージを削除','コメントを固定','固定を解除','メッセージを削除しますか？返信は残ります。','キャンセル','保存','更新しました。','削除しました。','表示順を更新しました。','操作できないコメントです。'],ko:['더 많은 작업','메시지 수정','메시지 삭제','댓글 고정','고정 해제','메시지를 삭제할까요? 답글은 유지됩니다.','취소','저장','수정되었습니다.','삭제되었습니다.','댓글 순서가 변경되었습니다.','작업이 실패했거나 보호된 댓글입니다.'],ru:['Другие действия','Изменить сообщение','Удалить сообщение','Закрепить комментарий','Открепить комментарий','Удалить сообщение? Ответы сохранятся.','Отмена','Сохранить','Сообщение обновлено.','Сообщение удалено.','Порядок изменён.','Действие недоступно или комментарий защищён.']} as const)[language];
  const readOwnedIds=async()=>{if(!client)return new Set<string>();const {data,error}=await client.rpc('moderator_owned_comment_ids');if(error||!Array.isArray(data))throw Error('moderation_unavailable');return new Set<string>(data.filter((id:unknown):id is string=>typeof id==='string'));};
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const replyInputRef=useRef<HTMLTextAreaElement|null>(null);
  useEffect(()=>{const input=replyInputRef.current;if(input){input.style.height='auto';input.style.height=Math.min(100,input.scrollHeight)+'px';}},[draft]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);
  const [notice, setNotice] = useState(false);
  const [wideEnough, setWideEnough] = useState(() => isModeratorScreenEligible());
  const [view, setView] = useState<StudioView>('comments');
  useEffect(()=>{if(identity||!wideEnough)return;const timer=window.setTimeout(()=>loginInputRef.current?.focus(),25);return()=>window.clearTimeout(timer);},[identity,wideEnough,recoveryMode]);
  const [threadSearch,setThreadSearch]=useState('');
  const [threadFilter,setThreadFilter]=useState<'all'|'admin'|'visitor'|'needs'>('all');
  const [profileName, setProfileName] = useState('');
  const [profileAvatar, setProfileAvatar] = useState('');
  const [avatarPreparing,setAvatarPreparing]=useState(false);
  const [profileError, setProfileError] = useState<'profileInvalid' | 'profileFailed' | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<PasswordError | null>(null);
  const [passwordChanged, setPasswordChanged] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const mounted = useRef(false);
  const locked = useRef(false);
  const sequence = useRef(0);

  useEffect(() => {
    mounted.current = true;
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const previous = robots?.getAttribute('content');
    const created = !robots;
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.append(robots);
    }
    robots.content = 'noindex, nofollow';
    return () => {
      mounted.current = false;
      sequence.current += 1;
      void client?.auth.signOut({ scope: 'local' }).catch(() => undefined);
      if (created) robots?.remove();
      else if (robots) {
        if (previous === null || previous === undefined) robots.removeAttribute('content');
        else robots.setAttribute('content', previous);
      }
    };
  }, [client]);

  const comments = useMemo(() => rows.map(normalizeCommentRecord), [rows]);
  const threads = useMemo(() => [...buildCommentThreads(comments)].sort((a,b)=>Number(b.root.isAdmin&&!b.root.isDeleted)-Number(a.root.isAdmin&&!a.root.isDeleted)||(!a.root.isAdmin&&!b.root.isAdmin?Number(b.root.isPinned)-Number(a.root.isPinned):0)||Date.parse(b.root.createdAt)-Date.parse(a.root.createdAt)), [comments]);
  const moderatorIds = useMemo(() => new Set(rows.filter((row) => row.is_moderator === true && !row.is_deleted).map((row) => row.id)), [rows]);
  const filters=({en:['Search discussions','All','Admin','Visitors','Needs reply','No matching discussions'],id:['Cari diskusi','Semua','Admin','Pengunjung','Perlu balasan','Tidak ada diskusi yang cocok'],'zh-CN':['搜索讨论','全部','管理员','访客','待回复','无匹配讨论'],ja:['ディスカッションを検索','すべて','管理者','訪問者','要返信','一致する議論なし'],ko:['토론 검색','전체','관리자','방문자','답변 필요','일치하는 토론 없음'],ru:['Поиск обсуждений','Все','Админ','Посетители','Нужен ответ','Нет совпадений']} as const)[language];
  const visibleThreads=useMemo(()=>threads.filter(thread=>{
    const all=[thread.root,...thread.replies];
    const last=[...all].filter(m=>!m.isDeleted).sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt))[0];
    if(threadFilter==='admin'&&!thread.root.isAdmin)return false;
    if(threadFilter==='visitor'&&thread.root.isAdmin)return false;
    if(threadFilter==='needs'&&(!last||last.isAdmin||last.isModerator||thread.root.isDeleted))return false;
    const q=threadSearch.trim().toLowerCase();
    return !q||all.some(m=>[m.authorName,m.message,m.replyToAuthor||''].join(' ').toLowerCase().includes(q));
  }),[threads,threadFilter,threadSearch]);
  const selected = visibleThreads.find((thread) => thread.root.id === selectedId) ?? visibleThreads[0] ?? null;
  const selectedComments = selected ? [selected.root, ...selected.replies] : [];
  const replyTarget = selected?.root.isDeleted ? null : (selectedComments.find((comment) => comment.id === targetId && !comment.isDeleted) ?? selectedComments.find((comment) => !comment.isDeleted) ?? null);
  useTypewriterPlaceholder(replyInputRef,copy.comment,Boolean(identity&&wideEnough&&view==='comments'&&replyTarget&&!draft&&!busy));

  useEffect(() => {
    // Never carry a draft to a different reply target after a public comment is removed or reordered.
    setDraft('');
    setNotice(false);setEmojiOpen(false);
  }, [selected?.root.id, replyTarget?.id]);

  const endSession = useCallback(async (reason: MessageKey | null = null) => {
    sequence.current += 1;
    if (mounted.current) {
      setIdentity(null);
      setLoginVerified(false);
      setShowPassword(false);
      setRows([]);setEmojiOpen(false);setOwnedCommentIds(new Set());setActionMenu(null);setConfirmDelete(null);setEditTarget(null);setEditDraft('');setModerationStatus(null);
      setSelectedId(null);
      setTargetId(null);
      setPassword('');
      setPinError(false);setPinShort(false);
      setDraft('');
      setNotice(false);
      setError(reason);
      setView('comments');
      setProfileName('');
      setProfileAvatar('');
      setProfileError(null);
      setProfileSaved(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordError(null);
      setPasswordChanged(false);
    }
    await client?.auth.signOut({ scope: 'local' }).catch(() => undefined);
  }, [client]);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 768px)');
    const listener = () => setWideEnough(isModeratorScreenEligible());
    listener();
    query.addEventListener('change', listener);
    window.addEventListener('resize',listener);
    return () => {query.removeEventListener('change', listener);window.removeEventListener('resize',listener);};
  }, []);
  useEffect(() => {
    if (!wideEnough && (identity || locked.current)) {
      void endSession();
    }
  }, [wideEnough, identity, endSession]);

  const refresh = useCallback(async () => {
    if (!client || locked.current) return;
    locked.current = true;
    const version = ++sequence.current;
    setBusy(true);
    setError(null);
    try {
      const verified = await verifyModerator(client);
      if (!mounted.current || version !== sequence.current) return;
      if (!verified) { await endSession('unauthorized'); return; }
      setIdentity(verified);
      const [current,owned]=await Promise.all([readPublicComments(client),readOwnedIds()]);
      if (!mounted.current || version !== sequence.current) return;
      setRows(current);setOwnedCommentIds(owned);
    } catch {
      if (mounted.current && version === sequence.current) setError('loadFailed');
    } finally {
      locked.current = false;
      if (mounted.current) setBusy(false);
    }
  }, [client, endSession]);

  useEffect(() => {
    if (!client || !identity) return;
    // Verify privileges periodically while this private workspace is visible, without fetching comment pages.
    const timer = window.setInterval(async () => {
      if (document.visibilityState !== 'visible' || locked.current) return;
      locked.current = true;
      const version = sequence.current;
      try {
        const verified = await verifyModerator(client);
        if (mounted.current && version === sequence.current) {
          if (!verified) await endSession('unauthorized');
          else setIdentity(verified);
        }
      } finally {
        locked.current = false;
      }
    }, 60000);
    return () => window.clearInterval(timer);
  }, [client, identity?.displayName, endSession]);

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!client || !wideEnough || !isModeratorScreenEligible() || locked.current) return;
    if(!canSubmit){if(!recoveryMode)setPinShort(true);return;}
    setPinShort(false);setPinError(false);
    locked.current = true;
    const version = ++sequence.current;
    setBusy(true);
    setError(null);
    setNotice(false);
    setPasswordChanged(false);
    const secret = password;
    setShowPassword(false);
    setPassword('');
    try {
      const { data, error: authError } = await client.functions.invoke(recoveryMode ? 'moderator-password-login' : 'studio-pin-login', {
        body: recoveryMode ? { password: secret } : { role:'moderator', pin:secret },
      });
      if (!mounted.current || version !== sequence.current) return;
      const session = data && typeof data === 'object' ? data as { ok?: unknown; access_token?: unknown; refresh_token?: unknown } : null;
      if (authError || session?.ok !== true || typeof session.access_token !== 'string' || typeof session.refresh_token !== 'string'
          || !session.access_token || !session.refresh_token) {
        // Recovery visibility counts rejected credential requests, not partial input or transport errors.
        const response=(authError as {context?:Response}|null)?.context;
        if(!recoveryMode&&(response?.status===401||(!authError&&session?.ok===false)))failedLogin();
        await endSession('loginFailed');
        return;
      }
      const { data: established, error: sessionError } = await client.auth.setSession({
        access_token: session.access_token,
        refresh_token: session.refresh_token,
      });
      if (!mounted.current || version !== sequence.current || !isModeratorScreenEligible()) {
        await client.auth.signOut({ scope: 'local' }).catch(() => undefined);
        return;
      }
      if (sessionError || !established.session || !established.user) { await endSession('loginFailed'); return; }
      // Never trust the gateway response alone; authorize using the existing guarded server RPC.
      const verified = await verifyModerator(client);
      if (!mounted.current || version !== sequence.current) {
        await client.auth.signOut({ scope: 'local' }).catch(() => undefined);
        return;
      }
      if (!verified || verified.userId !== established.user.id) { await endSession('unauthorized'); return; }
      setView('comments');
      resetFailedLogins();
      setRecoveryMode(false);
      if(!window.matchMedia('(prefers-reduced-motion:reduce)').matches)setLoginVerified(true);
      setIdentity(verified);
      try {
        const [current,owned]=await Promise.all([readPublicComments(client),readOwnedIds()]);
        if (mounted.current && version === sequence.current){setRows(current);setOwnedCommentIds(owned);}
      } catch {
        if (mounted.current && version === sequence.current) setError('loadFailed');
      }
    } catch {
      if (mounted.current && version === sequence.current) await endSession('loginFailed');
    } finally {
      locked.current = false;
      if (mounted.current) setBusy(false);
    }
  };

  const closePasswordSettings = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError(null);
  };

  const handlePasswordChange = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!client || !wideEnough || !identity || locked.current || !currentPassword) return;
    setPasswordError(null);
    if (!strongPassword(newPassword)) { setPasswordError('weak'); return; }
    if (newPassword !== confirmPassword) { setPasswordError('mismatch'); return; }
    if (newPassword === currentPassword) { setPasswordError('same'); return; }

    locked.current = true;
    const version = ++sequence.current;
    setBusy(true);
    setChangingPassword(true);
    setError(null);
    // Keep passwords only in this request's memory and clear all input fields immediately.
    const previous = currentPassword;
    const updated = newPassword;
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    const active = () => mounted.current && sequence.current === version;
    try {
      // Retrieve the currently authenticated moderator's own canonical identity.
      const { data: { user }, error: userError } = await client.auth.getUser();
      if (!active()) return;
      if (userError || !user?.id || !user.email || user.id !== identity.userId) { await endSession('unauthorized'); return; }
      const uid = user.id;
      const verifiedBefore = await verifyModerator(client);
      if (!active()) return;
      if (!verifiedBefore || verifiedBefore.userId !== uid) { await endSession('unauthorized'); return; }

      // Reauthenticate only this same email on the isolated moderator client.
      const { data: reauth, error: reauthError } = await client.auth.signInWithPassword({
        email: user.email,
        password: previous,
      });
      if (!active()) {
        await client.auth.signOut({ scope: 'local' }).catch(() => undefined);
        return;
      }
      if (reauthError || !reauth.user || !reauth.session) {
        const verified = await verifyModerator(client);
        if (!active()) return;
        if (!verified) await endSession('unauthorized');
        else setPasswordError('currentFailed');
        return;
      }
      if (reauth.user.id !== uid) { await endSession('unauthorized'); return; }
      const { data: { user: confirmed }, error: confirmError } = await client.auth.getUser();
      if (!active()) return;
      if (confirmError || confirmed?.id !== uid) { await endSession('unauthorized'); return; }
      const verifiedAfter = await verifyModerator(client);
      if (!active()) return;
      if (!verifiedAfter || verifiedAfter.userId !== uid) { await endSession('unauthorized'); return; }

      const { data: changed, error: updateError } = await client.auth.updateUser({ password: updated });
      if (!active()) return;
      if (updateError || !changed.user) {
        const verified = await verifyModerator(client);
        if (!active()) return;
        if (!verified) await endSession('unauthorized');
        else setPasswordError('updateFailed');
        return;
      }
      if (changed.user.id !== uid) { await endSession('unauthorized'); return; }

      // Force a new login after changing the password; no owner session or credentials are involved.
      await endSession();
      if (mounted.current) { setPasswordChanged(true); setRecoveryMode(true); }
    } catch {
      if (!active()) return;
      const verified = await verifyModerator(client);
      if (!active()) return;
      if (!verified) await endSession('unauthorized');
      else setPasswordError('updateFailed');
    } finally {
      locked.current = false;
      if (mounted.current) {
        setBusy(false);
        setChangingPassword(false);
      }
    }
  };

  const openView = (next: StudioView) => {
    if (busy) return;
    closePasswordSettings();
    setProfileError(null);
    setProfileSaved(false);
    if (next === 'settings' && identity) {
      setProfileName(identity.displayName);
      setProfileAvatar(identity.avatarUrl ?? '');
    }
    setView(next);
  };

  const handleProfileSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!client || !identity || !wideEnough || locked.current || avatarPreparing) return;
    const name = profileName.trim();
    const avatarInput = profileAvatar.trim();
    const avatarValid = validAvatarDraft(avatarInput);
    setProfileError(null);
    setProfileSaved(false);
    if (!name || Array.from(name).length > 80 || ['developer project','admin','owner','moderator'].includes(name.toLowerCase()) || !avatarValid) {
      setProfileError('profileInvalid');
      return;
    }
    locked.current = true;
    const version = ++sequence.current;
    setBusy(true);
    try {
      const verified = await verifyModerator(client);
      if (!mounted.current || version !== sequence.current) return;
      if (!verified || verified.userId !== identity.userId) { await endSession('unauthorized'); return; }
      const avatar=await resolveModeratorAvatar(client,avatarInput);
      if (!mounted.current || version !== sequence.current) return;
      const { error: updateError } = await client.rpc('moderator_update_own_profile', {
        p_display_name: name,
        p_avatar_url: avatar,
      });
      if (!mounted.current || version !== sequence.current) return;
      const refreshed = await verifyModerator(client);
      if (!mounted.current || version !== sequence.current) return;
      if (!refreshed || refreshed.userId !== identity.userId) { await endSession('unauthorized'); return; }
      setIdentity(refreshed);
      if (updateError) { setProfileError('profileFailed'); return; }
      setProfileName(refreshed.displayName);
      setProfileAvatar(refreshed.avatarUrl ?? '');
      setProfileSaved(true);
    } catch {
      if (mounted.current && version === sequence.current) setProfileError('profileFailed');
    } finally {
      locked.current = false;
      if (mounted.current) setBusy(false);
    }
  };

  const handleReply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = draft.trim();
    if (!client || !wideEnough || !identity || !replyTarget || replyTarget.isDeleted || !message || message.length > COMMENT_MAX_LENGTH || countCommentCharacters(message)>STAFF_COMMENT_MAX_CHARACTERS || locked.current) return;
    locked.current = true;
    const version = ++sequence.current;
    setBusy(true);
    setError(null);
    setNotice(false);
    const parentId = replyTarget.id;
    try {
      const verified = await verifyModerator(client);
      if (!mounted.current || version !== sequence.current) return;
      if (!verified || verified.userId !== identity.userId) { await endSession('unauthorized'); return; }
      // The dedicated RPC is the only write path. No direct insert or owner/visitor fallback.
      const { error: replyError } = await client.rpc('moderator_reply_comment', {
        p_message: message,
        p_parent_id: parentId,
      });
      if (!mounted.current || version !== sequence.current) return;
      if (replyError) {
        const stillAuthorized = await verifyModerator(client);
        if (!mounted.current || version !== sequence.current) return;
        if (!stillAuthorized) await endSession('unauthorized');
        else setError('replyFailed');
        return;
      }
      setDraft('');
      setNotice(true);
      try {
        const [current,owned]=await Promise.all([readPublicComments(client),readOwnedIds()]);
        if (mounted.current && version === sequence.current){setRows(current);setOwnedCommentIds(owned);}
      } catch {
        if (mounted.current && version === sequence.current) setError('loadFailed');
      }
    } catch {
      if (mounted.current && version === sequence.current) setError('replyFailed');
    } finally {
      locked.current = false;
      if (mounted.current) setBusy(false);
    }
  };

  const handleManage=async(comment:VisitorComment,action:'delete'|'edit'|'pin')=>{
    if(!client||!identity||!wideEnough||locked.current||comment.isDeleted||comment.isAdmin)return;
    const own=comment.isModerator===true&&ownedCommentIds.has(comment.id);
    if(comment.isModerator===true&&!own||action==='edit'&&!own||action==='pin'&&comment.parentId)return;
    const newMessage=editDraft.trim();
    if(action==='edit'&&(!newMessage||newMessage.length>COMMENT_MAX_LENGTH||countCommentCharacters(newMessage)>STAFF_COMMENT_MAX_CHARACTERS))return;
    locked.current=true;const version=++sequence.current;setBusy(true);setModerationStatus(null);setActionMenu(null);
    try{
      const {error}=await client.rpc('moderator_manage_comment',{p_comment_id:comment.id,p_action:action,p_message:action==='edit'?newMessage:null,p_pinned:action==='pin'?!comment.isPinned:null});
      if(!mounted.current||version!==sequence.current)return;
      if(error){setModerationStatus({kind:'error',text:manageCopy[11]});return;}
      setConfirmDelete(null);setEditTarget(null);setEditDraft('');
      const [current,owned]=await Promise.all([readPublicComments(client),readOwnedIds()]);
      if(mounted.current&&version===sequence.current){setRows(current);setOwnedCommentIds(owned);setModerationStatus({kind:'ok',text:manageCopy[action==='edit'?8:action==='delete'?9:10]});}
    }catch{if(mounted.current&&version===sequence.current)setModerationStatus({kind:'error',text:manageCopy[11]});}
    finally{locked.current=false;if(mounted.current)setBusy(false);}
  };
  const verifiedBadge=(isAdmin:boolean)=> <span className="pc-verified-check ms-exact-verified" data-verified-role={isAdmin?"admin":"moderator"} role="img" title={isAdmin?ui.t('verifiedAdmin'):ui.t('verifiedModerator')} aria-label={isAdmin?ui.t('verifiedAdmin'):ui.t('verifiedModerator')}><BadgeCheck size={16} aria-hidden="true" fill={isAdmin?"#168af4":"#dc2626"} stroke="#fff" strokeWidth={2}/></span>;
  const selectDiscussion = (rootId: string) => {
    setSelectedId(rootId);
    setActionMenu(null);setConfirmDelete(null);setEditTarget(null);setEditDraft('');setModerationStatus(null);
    setTargetId(rootId);
    setDraft('');
    setNotice(false);
  };

  const selectReply = (comment: VisitorComment) => {
    if (comment.isDeleted) return;
    setTargetId(comment.id);
    setDraft('');
    setNotice(false);
  };

  const formatDate = (value: string) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleString(language, { dateStyle: 'medium', timeStyle: 'short' });
  };

  const addEmoji=(emoji:string)=>{
    const el=replyInputRef.current;
    const result=insertEmojiAtCursor(draft,emoji,el?.selectionStart??draft.length,el?.selectionEnd??draft.length,COMMENT_MAX_LENGTH);
    setEmojiOpen(false);
    if(result.truncated){setModerationStatus({kind:'error',text:reactionCopy.errorMessageTooLong});return;}
    const limited=limitCommentCharacters(result.value,draft,STAFF_COMMENT_MAX_CHARACTERS);
    setDraft(limited);
    window.requestAnimationFrame(()=>{const input=replyInputRef.current;if(input){input.focus();const caret=Math.min(result.caretPos,limited.length);input.setSelectionRange(caret,caret);}});
  };
  const handleReaction=async(comment:VisitorComment,change:{id:string;reacted:boolean})=>{
    if(!client||!identity||!wideEnough||comment.isDeleted||busy||reactionPending.current.has(comment.id))return;
    const key=change.id as ReactionKey;if(!REACTION_KEYS.includes(key))return;
    const existing=loadViewerReactionsMap();
    if(Boolean(existing[comment.id]?.[key])===change.reacted){setViewerReactions(existing);return;}
    reactionPending.current.add(comment.id);setModerationStatus(null);
    try{
      const {data,error}=await client.rpc('increment_comment_reaction',{target_comment_id:comment.id,reaction_key:key,delta:change.reacted?1:-1});
      if(error||!data||typeof data!=='object')throw Error();
      const map=saveViewerReactionChoice(comment.id,key,change.reacted);
      if(mounted.current){setViewerReactions(map);setRows(prev=>prev.map(row=>row.id===comment.id?{...row,reactions:normalizeReactions(data)}:row));}
    }catch{if(mounted.current)setModerationStatus({kind:'error',text:reactionCopy.errorReactionFailed});}
    finally{reactionPending.current.delete(comment.id);}
  };
  const renderReactions=(comment:VisitorComment)=>{
    const viewer=viewerReactions[comment.id]??{};
    const list:Reaction[]=REACTION_KEYS.map(id=>({id,count:comment.reactions[id]??0,reacted:Boolean(viewer[id])})).filter(r=>r.count>0);
    return <Reactions options={reactionOptions} value={list} label={reactionCopy.reactionBarAria} addLabel={reactionCopy.addReactionLabel} closeLabel={reactionCopy.closeReactionLabel} reactionSingular={reactionCopy.reactionSingular} reactionPlural={reactionCopy.reactionPlural} includingYoursLabel={reactionCopy.includingYoursLabel} onOpenChange={open=>{if(open){setActionMenu(null);setEmojiOpen(false);}}} portalContainer={fullScreen?studioRoot.current??undefined:undefined} onValueChange={(_,change)=>void handleReaction(comment,change)}/>;
  };
  const renderComment = (comment: VisitorComment) => {
    const moderator = !comment.isDeleted && moderatorIds.has(comment.id);
    const isOwnModeratorComment = moderator && ownedCommentIds.has(comment.id);
    const canManage=!comment.isDeleted&&!comment.isAdmin&&(!moderator||isOwnModeratorComment);
    return (
      <article key={comment.id} className={`moderator-studio-message ${!comment.isDeleted&&comment.isAdmin ? 'ms-owner-message' : moderator ? 'moderator-studio-message-verified' : ''}`}>
        {comment.isAdmin&&!comment.isDeleted?<AdminAvatar sizeClass="moderator-studio-avatar-sm" alt={comment.authorName}/>:<StudioAvatar name={comment.authorName} url={isOwnModeratorComment?identity?.avatarUrl??null:comment.avatarUrl} className={'moderator-studio-avatar-sm'+(moderator?' ms-moderator-avatar ea-moderator-avatar':'')} />}
        <div className="ms-message-body">
          <div className="ms-message-meta">
            <span className={'ms-message-author '+(!comment.isDeleted&&comment.isAdmin?'ea-admin-shimmer-text ms-owner-name':moderator?'ms-moderator-name':'')}>{comment.authorName}</span>
            {!comment.isDeleted && (comment.isAdmin || moderator) && (
              verifiedBadge(comment.isAdmin)
            )}
            <span className="ea-status-line"><time dateTime={comment.createdAt} className="ms-message-time">{formatDate(comment.createdAt)}</time></span>
          </div>
          {comment.replyToAuthor && !comment.isDeleted && <p className="mt-1.5 text-xs text-[var(--text-muted)]">{copy.replyTo} {comment.replyToAuthor}</p>}
          {editTarget===comment.id&&isOwnModeratorComment?<div className="ms-message-edit"><textarea aria-label={manageCopy[1]} rows={3} maxLength={COMMENT_MAX_LENGTH} value={editDraft} onChange={e=>setEditDraft((e.nativeEvent as InputEvent).isComposing?e.target.value:limitCommentCharacters(e.target.value,editDraft,STAFF_COMMENT_MAX_CHARACTERS))} onCompositionEnd={e=>setEditDraft(limitCommentCharacters(e.currentTarget.value,'',STAFF_COMMENT_MAX_CHARACTERS))} className="moderator-studio-input"/><div><button type="button" className="moderator-studio-chip" onClick={()=>{setEditTarget(null);setEditDraft('');}}>{manageCopy[6]}</button><button type="button" disabled={busy||!editDraft.trim()||countCommentCharacters(editDraft)>STAFF_COMMENT_MAX_CHARACTERS} className="moderator-studio-primary" onClick={()=>void handleManage(comment,'edit')}>{manageCopy[7]}</button></div></div>:<p className="ms-chat-bubble mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed">{comment.isDeleted ? copy.deleted : comment.message}</p>}
          <div className="ms-message-actions">
          {!comment.isDeleted && !selected?.root.isDeleted && (
            <button type="button" disabled={busy} aria-pressed={replyTarget?.id === comment.id} onClick={() => selectReply(comment)} className="ms-reply-action" title={copy.reply} aria-label={copy.reply+' '+comment.authorName}><Reply size={15} aria-hidden="true" /></button>
          )}
          {!comment.isDeleted&&<div className="ms-inline-reactions">{renderReactions(comment)}</div>}
          {canManage&&<button type="button" disabled={busy} className="ms-reply-action" aria-expanded={actionMenu===comment.id} aria-label={manageCopy[0]} title={manageCopy[0]} onClick={()=>{setConfirmDelete(null);setEmojiOpen(false);setActionMenu(v=>v===comment.id?null:comment.id);}}><MoreHorizontal size={17}/></button>}
          </div>
          {canManage&&actionMenu===comment.id&&<div className="ms-action-menu">
            {isOwnModeratorComment&&<button type="button" disabled={busy} onClick={()=>{setActionMenu(null);setEditTarget(comment.id);setEditDraft(comment.message);}}><Pencil size={15}/>{manageCopy[1]}</button>}
            {!comment.parentId&&<button type="button" disabled={busy} onClick={()=>void handleManage(comment,'pin')}>{comment.isPinned?<PinOff size={15}/>:<Pin size={15}/>} {manageCopy[comment.isPinned?4:3]}</button>}
            <button type="button" className="ms-action-danger" disabled={busy} onClick={()=>{setActionMenu(null);setConfirmDelete(comment.id);}}><Trash2 size={15}/>{manageCopy[2]}</button>
          </div>}
          {canManage&&confirmDelete===comment.id&&<div className="ms-message-confirm"><p>{manageCopy[5]}</p><div><button type="button" className="moderator-studio-chip" disabled={busy} onClick={()=>setConfirmDelete(null)}>{manageCopy[6]}</button><button type="button" className="ms-action-danger" disabled={busy} onClick={()=>void handleManage(comment,'delete')}><Trash2 size={14}/>{manageCopy[2]}</button></div></div>}
        </div>
      </article>
    );
  };

  return (
    <main ref={studioRoot} data-testid="moderator-page" className="moderator-studio pa-shell cv-studio-stage">
      <div className="moderator-studio-shell">
        <header className="pa-header liquid-glass-chrome ms-header">
          <div className="pa-brand">
            <span className="pa-logo"><img src="https://res.cloudinary.com/df0razmlr/image/upload/v1786723366/PORTFOLIO_LOGO_pn7hho.png" width="44" height="44" alt="DAFFA ZAIN" /></span>
            <h1 className="ms-brand-title">{ui.t('moderatorStudio').toUpperCase()}</h1>
          </div>
          <div className="pa-header-actions">
            {identity&&wideEnough&&document.fullscreenEnabled&&<button type="button" className="pa-button ms-fullscreen-toggle" title={fullScreen?ui.t('exitFullScreen'):ui.t('fullScreen')} aria-label={fullScreen?ui.t('exitFullScreen'):ui.t('fullScreen')} onClick={toggleFullscreen}>{fullScreen?<Minimize size={17}/>:<Maximize size={17}/>}</button>}
            <button type="button" className="pa-button pa-theme-toggle" aria-label={studioTheme==='dark'?ui.t('switchLight'):ui.t('switchDark')} title={studioTheme==='dark'?ui.t('lightMode'):ui.t('darkMode')} onClick={()=>setStudioTheme(v=>v==='dark'?'light':'dark')}>{studioTheme==='dark'?<Sun size={17}/>:<Moon size={17}/>}</button>
            {identity&&wideEnough&&<span className="pa-verified">{verifiedBadge(false)}{studioCopy.verified}</span>}
            <a href="/" className="pa-button ms-header-back"><ArrowLeft size={14}/><span>{copy.back}</span></a>
            {identity && wideEnough && <button type="button" disabled={busy} onClick={() => void endSession()} className="pa-button">{copy.signOut}</button>}
          </div>
        </header>

        {!wideEnough ? (
          <section className="moderator-studio-auth moderator-studio-panel" data-testid="moderator-device-gate">
            <div className="moderator-studio-auth-icon"><Monitor size={32} aria-hidden="true" /></div>
            <h2 className="text-2xl font-bold tracking-tight">{studioCopy.deviceTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{studioCopy.deviceBody}</p>
            <a href="/" className="moderator-studio-primary mt-5"><ArrowLeft size={16} aria-hidden="true" />{copy.back}</a>
          </section>
        ) : !identity || loginVerified ? (
          <section className="av-overlay ms-login-overlay" data-testid="moderator-login-panel"><div className="av-backdrop" aria-hidden="true"/>
            <div className="av-card liquid-glass-card ms-login-card" aria-busy={busy} aria-labelledby="moderator-login-title">
              <div className="av-chrome liquid-glass-chrome"><span className="av-window-dots" aria-hidden="true"><i/><i/><i/></span><span className="av-chrome-label"><Lock size={12}/> {ui.t('moderatorStudio').toUpperCase()}</span><button type="button" className="av-close" aria-label={loginCopy[5]} title={loginCopy[5]} disabled={busy||loginVerified} onClick={()=>{window.location.assign('/');}}><X size={17}/></button></div>
              {loginVerified?<div className="av-success" role="status" aria-live="polite"><div className="av-success-icon"><Check size={43} strokeWidth={2.5}/></div><h2 id="moderator-login-title">{loginCopy[1]}</h2><p>{loginCopy[2]}</p><div className="av-success-progress" aria-hidden="true"><i/></div></div>:
              <form onSubmit={handleSignIn} className="av-body" noValidate>
                <div className="av-mark"><img src="https://res.cloudinary.com/df0razmlr/image/upload/v1786723366/PORTFOLIO_LOGO_pn7hho.png" width="60" height="60" alt="DAFFA ZAIN"/><span aria-hidden="true"><ShieldCheck size={16}/></span></div>
                <h2 id="moderator-login-title">{loginCopy[0]}</h2>
                <p className="av-description">{language==="id"?(recoveryMode?"Masukkan kata sandi pemulihan moderator.":"Masukkan kata sandi moderator untuk mengelola komentar publik."):language==="en"?(recoveryMode?"Enter your moderator recovery password.":"Enter the moderator password to manage public comments."):studioCopy.signInHint}</p>
                <label className="av-label" htmlFor="moderator-password-input">{recoveryMode?pinCopy.recovery:copy.password}</label>
                <div className={'av-password liquid-glass-well'+((error||(!recoveryMode&&(pinError||pinShort)))?' is-error':'')}>
                  <Lock size={16} aria-hidden="true"/>
                  <input ref={loginInputRef} id="moderator-password-input" type={showPassword?"text":"password"} name={recoveryMode ? "moderator-password" : "moderator-pin"} autoComplete={recoveryMode ? "current-password" : "off"} inputMode={recoveryMode ? "text" : "numeric"} maxLength={recoveryMode ? undefined : 6} pattern={recoveryMode ? undefined : "[0-9]{6}"} required value={password} aria-invalid={Boolean(error)||(!recoveryMode && (pinError || pinShort))} onChange={(event) => { const next=event.target.value; if(error)setError(null); if (recoveryMode) {setPassword(next);return;} if (!/^[0-9]*$/.test(next))return;if(next.length>6){setPinError(true);return;} setPassword(next);setPinError(false);setPinShort(false); }} onKeyDown={event=>{if(recoveryMode||event.ctrlKey||event.metaKey||event.altKey||event.nativeEvent.isComposing)return;if(event.key.length===1&&!/^[0-9]$/.test(event.key))event.preventDefault();}} onBeforeInput={event=>{if(recoveryMode)return;const data=(event.nativeEvent as InputEvent).data;if(!data)return;const input=event.currentTarget;const selected=(input.selectionEnd??input.value.length)-(input.selectionStart??input.value.length);if(!/^[0-9]+$/.test(data)){event.preventDefault();return;}if(input.value.length-selected+data.length>6){event.preventDefault();setPinError(true);}}} onPaste={event=>{if(recoveryMode)return;const value=event.clipboardData.getData('text');const input=event.currentTarget;const selected=(input.selectionEnd??input.value.length)-(input.selectionStart??input.value.length);if(!/^[0-9]+$/.test(value)){event.preventDefault();return;}if(input.value.length-selected+value.length>6){event.preventDefault();setPinError(true);}}} disabled={busy || !client} placeholder={copy.password} className={!showPassword&&password?"av-masked":""} />
                  <button type="button" className="av-eye" aria-label={showPassword?loginCopy[4]:loginCopy[3]} title={showPassword?loginCopy[4]:loginCopy[3]} aria-pressed={showPassword} disabled={busy} onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button>
                </div>
                {!recoveryMode && (pinError || pinShort) && <div role="alert" className="av-error"><AlertCircle size={16}/><span>{pinError?pinLengthText[1]:pinLengthText[0]}</span></div>}
                {passwordChanged && <p role="status" className="moderator-studio-status mt-3">{passwordCopy.success}</p>}
                {(!client || error) && <div role="alert" className="av-error"><AlertCircle size={16}/><span>{!client ? copy.unavailable : error === 'loginFailed' ? (recoveryMode?copy.loginFailed:pinCopy.failed) : copy[error!]}</span></div>}
                <button type="submit" disabled={busy||!client} className="av-submit">{busy?<><Loader2 size={17} className="av-spinner" aria-hidden="true"/>{copy.loading}</>:<>{copy.signIn}<ArrowRight size={17} aria-hidden="true"/></>}</button>
                {(failedLogins>=3||recoveryMode)&&<button type="button" disabled={busy} className="av-cancel ms-recovery-inline" onClick={()=>{setPassword('');setShowPassword(false);setPinError(false);setPinShort(false);setError(null);setPasswordChanged(false);setRecoveryMode(v=>!v);}}>{recoveryMode?(language==='id'?'Kembali ke kata sandi':language==='en'?'Back to password':pinCopy.usePin):pinCopy.recovery}</button>}
                <button type="button" disabled={busy} className="av-cancel" onClick={()=>window.location.assign('/')}>{loginCopy[5]}</button>
              </form>}
            </div>

          </section>
        ) : (
          <div className={"moderator-studio-workspace"+(compactNav?" ms-compact":"")}>
            <aside className="moderator-studio-sidebar moderator-studio-panel">
              <div className="ms-sidebar-heading">
                <button type="button" className="ms-dashboard-toggle" aria-label={compactNav?ui.t('expandSidebar'):ui.t('collapseSidebar')} title={compactNav?ui.t('expandSidebar'):ui.t('collapseSidebar')} aria-expanded={!compactNav} onClick={()=>setCompactNav(v=>!v)}>
                  <div className="ms-dashboard-avatar"><StudioAvatar name={identity.displayName} url={identity.avatarUrl}/></div>
                  <span>{ui.t('dashboard')}</span>{compactNav?<PanelLeftOpen size={14}/>:<PanelLeftClose size={14}/>}
                </button>
              </div>
              <nav aria-label={studioCopy.dashboard} className="moderator-studio-nav pa-quicknav pa-unified-nav">
                <button type="button" disabled={busy} title={studioCopy.workspace} aria-label={studioCopy.workspace} aria-current={view === 'comments' ? 'page' : undefined} aria-pressed={view === 'comments'} onClick={() => openView('comments')}><StudioNavGlyph name="legacy-comments"/><span>{studioCopy.workspace}</span><span className="moderator-studio-count">{threads.length}</span></button>
                <button type="button" disabled={busy} title={studioCopy.privateRoom} aria-label={studioCopy.privateRoom} aria-current={view === 'private' ? 'page' : undefined} aria-pressed={view === 'private'} onClick={() => openView('private')}><StudioNavGlyph name="private-room"/><span>{studioCopy.privateRoom}</span></button>
                <button type="button" title="Kisahku Belum Usai" aria-label="Kisahku Belum Usai" onClick={() => window.open(CERITAKU_BOOK_ROUTE, '_blank', 'noopener,noreferrer')}><StudioNavGlyph name="publications"/><span>Kisahku Belum Usai</span></button>
                <button type="button" title={language==='id'?'Galeri':'Gallery'} aria-label={language==='id'?'Galeri':'Gallery'} onClick={() => window.open('/#gallery', '_blank', 'noopener,noreferrer')}><StudioNavGlyph name="gallery"/><span>{language==='id'?'Galeri':'Gallery'}</span></button>
                <button type="button" disabled={busy} title={studioCopy.settings} aria-label={studioCopy.settings} aria-current={view === 'settings' ? 'page' : undefined} aria-pressed={view === 'settings'} onClick={() => openView('settings')}><StudioNavGlyph name="legacy-settings"/><span>{studioCopy.settings}</span></button>
              </nav>
              <div className="ms-account-footer"><div className="moderator-studio-verified-avatar"><StudioAvatar name={identity.displayName} url={identity.avatarUrl}/></div><div className="min-w-0"><strong className="ms-moderator-name">{identity.displayName}</strong>{verifiedBadge(false)}<small>{copy.moderator}</small></div></div>
            </aside>

            <section className="moderator-studio-content moderator-studio-panel">
              <div className="moderator-studio-content-header">
                <div className="min-w-0">
                  <h2 className="ms-page-title">{view === 'comments' ? studioCopy.workspace : view === 'private' ? studioCopy.privateRoom : studioCopy.settings}</h2>
                </div>
                {view === 'comments' && <button type="button" disabled={busy} onClick={() => void refresh()} className="moderator-studio-chip"><RefreshCw size={15} className={busy ? 'animate-spin' : ''} aria-hidden="true" />{copy.refresh}</button>}
              </div>

              {error && <p role="alert" className="moderator-studio-error mx-4 mt-3">{copy[error]}</p>}
              {notice && view === 'comments' && <p role="status" className="moderator-studio-status mx-4 mt-3">{copy.sent}</p>}{moderationStatus&&view==='comments'&&<p role={moderationStatus.kind==='error'?'alert':'status'} className={moderationStatus.kind==='error'?'moderator-studio-error mx-2 mb-2':'moderator-studio-status mx-2 mb-2'}>{moderationStatus.text}</p>}

              {view === 'comments' && (
                <div ref={splitRef} className={"moderator-studio-discussions"+(resizing?" ms-resizing":"")} style={{"--ms-list-width":listWidth+"%"} as CSSProperties}>
                  <section aria-labelledby="moderator-discussions-title" className="moderator-studio-thread-list">
                    <header id="moderator-discussions-title" className="moderator-studio-panel-label ms-list-heading"><div><strong>{ui.t('comments')}</strong><small>{visibleThreads.length} {copy.threads.toLowerCase()}</small></div></header>
                    <div className="moderator-studio-filters"><label className="ms-search"><Search size={14} aria-hidden="true"/><input type="search" aria-label={filters[0]} placeholder={filters[0]} value={threadSearch} onChange={event=>setThreadSearch(event.target.value)} className="moderator-studio-input"/></label><select title={filters[1]} aria-label={filters[1]} value={threadFilter} onChange={event=>setThreadFilter(event.target.value as typeof threadFilter)} className="moderator-studio-input">{(['all','admin','visitor','needs'] as const).map((v,i)=><option key={v} value={v}>{filters[i+1]}</option>)}</select></div>
                    <div className="moderator-studio-scroll moderator-studio-thread-scroll">
                      {visibleThreads.length === 0 && <p className="py-5 text-sm text-[var(--text-muted)]">{busy ? copy.loading : threads.length?filters[5]:copy.empty}</p>}
                      {visibleThreads.map((thread) => (
                        <button type="button" key={thread.root.id} disabled={busy} onClick={() => selectDiscussion(thread.root.id)}
                          aria-pressed={selected?.root.id === thread.root.id} className={"moderator-studio-thread"+(thread.root.isAdmin&&!thread.root.isDeleted?" ms-owner-thread":"")}>
                          {thread.root.isAdmin&&!thread.root.isDeleted?<AdminAvatar sizeClass="moderator-studio-avatar-sm" alt={thread.root.authorName}/>:<StudioAvatar name={thread.root.authorName} url={thread.root.avatarUrl} className={'moderator-studio-avatar-sm'+(thread.root.isModerator&&!thread.root.isDeleted?' ea-moderator-avatar':'')} />}
                          <span className="min-w-0 flex-1">
                            <span className="ms-thread-name"><span className={'truncate font-bold '+(thread.root.isAdmin&&!thread.root.isDeleted?'ea-admin-shimmer-text ms-owner-name':thread.root.isModerator&&!thread.root.isDeleted?'ea-moderator-name':'')}>{thread.root.authorName}</span>{!thread.root.isDeleted&&(thread.root.isAdmin||thread.root.isModerator)&&verifiedBadge(thread.root.isAdmin)}</span>
                            <span className="ms-thread-preview">{thread.root.isDeleted ? copy.deleted : thread.root.message}</span>
                            <span className="ms-thread-meta">{ui.count('replyCount',thread.replies.length)} <span>·</span> {formatDate(thread.root.createdAt)}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                  <div className="ms-list-splitter" role="separator" aria-label={ui.t('resizeDiscussion')} aria-orientation="vertical" aria-valuemin={21} aria-valuemax={55} aria-valuenow={Math.round(listWidth)} tabIndex={0} onPointerDown={e=>{if(e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);setResizing(true);moveSplit(e.clientX);}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))moveSplit(e.clientX);}} onPointerUp={()=>setResizing(false)} onPointerCancel={()=>setResizing(false)} onLostPointerCapture={()=>setResizing(false)} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setListWidth(v=>Math.max(21,Math.min(55,v+(e.key==='ArrowLeft'?-3:3))));}else if(e.key==='Home'||e.key==='End'){e.preventDefault();setListWidth(e.key==='Home'?21:55);}}} onDoubleClick={()=>setListWidth(29)}><span/></div>
                  <section ref={conversationRef} aria-label={studioCopy.conversation} className="moderator-studio-conversation">
                    <div className="ms-conversation-heading">{selected?<>{selected.root.isAdmin&&!selected.root.isDeleted?<AdminAvatar sizeClass="moderator-studio-avatar-sm" alt={selected.root.authorName}/>:<StudioAvatar name={selected.root.authorName} url={selected.root.avatarUrl} className={'moderator-studio-avatar-sm'+(selected.root.isModerator&&!selected.root.isDeleted?' ea-moderator-avatar':'')}/>}<div className="min-w-0"><strong className="ms-thread-name"><span className={!selected.root.isDeleted?(selected.root.isAdmin?'ea-admin-shimmer-text ms-owner-name':selected.root.isModerator?'ea-moderator-name':undefined):undefined}>{selected.root.authorName}</span>{!selected.root.isDeleted&&(selected.root.isAdmin||selected.root.isModerator)&&verifiedBadge(selected.root.isAdmin)}</strong><small>{ui.t('publicThread')} · {ui.count('replyCount',selected.replies.length)}</small></div></>:<strong>{studioCopy.conversation}</strong>}</div>
                    {!selected ? <p className="px-4 py-5 text-sm text-[var(--text-muted)]">{copy.noSelection}</p> : (
                      <>
                        <div className="moderator-studio-scroll moderator-studio-message-scroll">
                          {renderComment(selected.root)}
                          {selected.replies.length > 0 && <div className="moderator-studio-replies">{selected.replies.map(renderComment)}</div>}
                        </div>
                        {replyTarget ? (
                          <form onSubmit={handleReply} className="moderator-studio-composer">
                            <label className="ms-reply-label" htmlFor="moderator-reply-input">{copy.replyTo} <strong>{replyTarget.authorName}</strong></label>
                            <div className="ms-composer-row">
                              <textarea ref={replyInputRef} id="moderator-reply-input" value={draft} onChange={(event)=>setDraft((event.nativeEvent as InputEvent).isComposing?event.target.value:limitCommentCharacters(event.target.value,draft,STAFF_COMMENT_MAX_CHARACTERS))} onCompositionEnd={event=>setDraft(limitCommentCharacters(event.currentTarget.value,'',STAFF_COMMENT_MAX_CHARACTERS))} placeholder={copy.comment} maxLength={COMMENT_MAX_LENGTH} rows={1} disabled={busy} onKeyDown={event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.nativeEvent.isComposing&&event.keyCode!==229){event.preventDefault();if(draft.trim()&&!busy)event.currentTarget.form?.requestSubmit();}}} className="ms-reply-input"/>
                              <span className="ms-draft-count">{countCommentCharacters(draft)} / {STAFF_COMMENT_MAX_CHARACTERS}</span>
                              <Popover.Root open={emojiOpen} onOpenChange={v=>{setEmojiOpen(v);if(v)setActionMenu(null);}}><Popover.Trigger asChild><button type="button" disabled={busy} className="ms-emoji-trigger" title={ui.t('emoji')} aria-label={ui.t('emoji')}><Smile size={18}/></button></Popover.Trigger><Popover.Portal container={fullScreen?studioRoot.current??undefined:undefined}><Popover.Content className="pc-emoji-popover" side="top" align="end" sideOffset={10} collisionBoundary={conversationRef.current??undefined} collisionPadding={12} avoidCollisions sticky="always"><Suspense fallback={<Loader2 size={16} className="animate-spin"/>}><EmojiPicker onSelectEmoji={addEmoji} searchPlaceholder={reactionCopy.emojiSearchPlaceholder} height={320} themeOverride={studioTheme}/></Suspense></Popover.Content></Popover.Portal></Popover.Root>
                              <button type="submit" disabled={busy||!draft.trim()||countCommentCharacters(draft)>STAFF_COMMENT_MAX_CHARACTERS} className="ms-send" aria-label={copy.send} title={copy.send}>{busy?<Loader2 size={17} className="animate-spin"/>:<ArrowUp size={18} aria-hidden="true"/>}</button>
                            </div>
                          </form>
                        ) : <p className="moderator-studio-composer text-sm text-[var(--text-muted)]">{copy.noTarget}</p>}
                      </>
                    )}
                  </section>
                </div>
              )}

              {view === 'private' && client && (
                <section className="moderator-studio-private-room" aria-label={studioCopy.privateRoom}>
                  <PrivateModeratorChat client={client} />
                </section>
              )}

              {view === 'settings' && (
                <div className="moderator-studio-settings">
                  <section aria-labelledby="mod-profile-title" className="moderator-studio-settings-card ms-profile-card">
                    <div className="ms-settings-heading"><h3 id="mod-profile-title" className="moderator-studio-settings-title"><UserRound size={18} aria-hidden="true" />{studioCopy.profileTitle}</h3><span className="moderator-studio-badge">{verifiedBadge(false)}{studioCopy.verified}</span></div>
                    <p className="ms-settings-note">{language==='id'?'Profil otomatis tampil pada komentar dan balasan.':language==='en'?'Your profile automatically appears on comments and replies.':studioCopy.profileHint}</p>
                    <form onSubmit={handleProfileSave} className="ms-profile-form">
                      <label className="block space-y-1.5 text-xs font-semibold"><span>{studioCopy.name}</span>
                        <input type="text" name="moderator-display-name" required maxLength={80} value={profileName} onChange={(event) => { setProfileName(event.target.value); setProfileSaved(false); setProfileError(null); }} disabled={busy} className="moderator-studio-input" />
                      </label>
                      <ModeratorAvatarEditor name={profileName} value={profileAvatar} onChange={v=>{setProfileAvatar(v);setProfileSaved(false);setProfileError(null);}} onProcessing={setAvatarPreparing} disabled={busy}/>
                      {profileError && <p role="alert" className="moderator-studio-error">{studioCopy[profileError]}</p>}
                      {profileSaved && <p role="status" className="moderator-studio-status">{studioCopy.profileSaved}</p>}
                      <button type="submit" disabled={busy || avatarPreparing || !profileName.trim()} className="moderator-studio-primary studio-profile-primary">{studioCopy.saveProfile}</button>
                    </form>
                  </section>
                  {client && <section className="moderator-studio-settings-card ms-password-card"><StudioPinSettings client={client} role="moderator" onSignOut={() => void endSession()}/>
                  <details className="ms-advanced-recovery">
                    <summary><KeyRound size={15} aria-hidden="true"/><span>{pinCopy.changeRecovery}</span><ChevronDown size={14} aria-hidden="true"/></summary>
                    <form onSubmit={handlePasswordChange} className="ms-recovery-form" data-testid="moderator-password-change-form">
                      <label className="block min-w-0 space-y-1.5 text-xs font-semibold"><span>{passwordCopy.current}</span>
                        <input type="password" name="current-password" autoComplete="current-password" required value={currentPassword} onChange={(event) => { setCurrentPassword(event.target.value); setPasswordError(null); }} disabled={busy} className="moderator-studio-input" /></label>
                      <label className="block min-w-0 space-y-1.5 text-xs font-semibold"><span>{passwordCopy.next}</span>
                        <input type="password" name="new-password" autoComplete="new-password" required minLength={12} value={newPassword} onChange={(event) => { setNewPassword(event.target.value); setPasswordError(null); }} aria-describedby="moderator-password-requirements" disabled={busy} className="moderator-studio-input" /></label>
                      <label className="block min-w-0 space-y-1.5 text-xs font-semibold"><span>{passwordCopy.confirm}</span>
                        <input type="password" name="confirm-new-password" autoComplete="new-password" required minLength={12} value={confirmPassword} onChange={(event) => { setConfirmPassword(event.target.value); setPasswordError(null); }} disabled={busy} className="moderator-studio-input" /></label>
                      <p id="moderator-password-requirements" className="text-xs leading-relaxed text-[var(--text-muted)]">{passwordCopy.requirements}</p>
                      {passwordError && <p role="alert" className="moderator-studio-error">{passwordCopy[passwordError]}</p>}
                      <div className="flex flex-wrap items-center gap-2">
                        <button type="submit" disabled={busy || !currentPassword || !newPassword || !confirmPassword} className="moderator-studio-primary">{changingPassword && <Loader2 size={16} className="animate-spin" aria-hidden="true"/>}{changingPassword ? copy.loading : passwordCopy.save}</button>
                        <button type="button" disabled={busy} onClick={closePasswordSettings} className="moderator-studio-chip">{passwordCopy.cancel}</button>
                      </div>
                    </form>
                  </details></section>}
                  <div className="moderator-studio-settings-shortcuts"><ModeratorShortcutSettings roles={['moderator']}/></div>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
