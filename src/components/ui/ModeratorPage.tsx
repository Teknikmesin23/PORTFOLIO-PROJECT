import './portfolio-admin.css';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { ArrowLeft, CheckCircle2, KeyRound, Loader2, LogOut, Mail, MessageCircle, RefreshCw, Send, ShieldCheck } from 'lucide-react';
import { useLocale } from '@/src/context/PreferencesContext';
import {
  buildCommentThreads,
  COMMENT_MAX_LENGTH,
  getAuthorInitials,
  normalizeCommentRecord,
  type CommentRow,
  type VisitorComment,
} from '@/src/utils/comments';

const COPY = {
  en: { title:'Moderator workspace', subtitle:'Reply to public comments with your verified moderator identity.', email:'Moderator email', password:'Password', signIn:'Sign in', signOut:'Sign out', back:'Back to portfolio', refresh:'Refresh', threads:'Public discussions', replies:'Replies', reply:'Reply', replyTo:'Replying to', comment:'Write a reply…', send:'Send reply', empty:'No public discussions yet.', noSelection:'Select a discussion to review its comments.', loading:'Loading…', deleted:'Comment removed', admin:'Admin', moderator:'Moderator', loginFailed:'Sign-in failed. Check your moderator email and password.', unauthorized:'Moderator access could not be verified. Sign in again.', loadFailed:'Could not load discussions. Please refresh.', replyFailed:'The reply could not be sent. Please try again.', sent:'Reply published.', unavailable:'Moderator access is unavailable.', restricted:'Reply-only access · no editing, deletion, or owner privileges.', noTarget:'No active comment is available to reply to.' },
  id: { title:'Ruang moderator', subtitle:'Balas komentar publik dengan identitas moderator terverifikasi.', email:'Email moderator', password:'Kata sandi', signIn:'Masuk', signOut:'Keluar', back:'Kembali ke portofolio', refresh:'Muat ulang', threads:'Diskusi publik', replies:'Balasan', reply:'Balas', replyTo:'Membalas', comment:'Tulis balasan…', send:'Kirim balasan', empty:'Belum ada diskusi publik.', noSelection:'Pilih diskusi untuk melihat komentarnya.', loading:'Memuat…', deleted:'Komentar dihapus', admin:'Admin', moderator:'Moderator', loginFailed:'Gagal masuk. Periksa email dan kata sandi moderator.', unauthorized:'Akses moderator tidak dapat diverifikasi. Masuk kembali.', loadFailed:'Diskusi gagal dimuat. Silakan muat ulang.', replyFailed:'Balasan gagal dikirim. Silakan coba lagi.', sent:'Balasan dipublikasikan.', unavailable:'Akses moderator tidak tersedia.', restricted:'Hanya membalas · tidak dapat mengedit, menghapus, atau mengakses hak pemilik.', noTarget:'Tidak ada komentar aktif untuk dibalas.' },
  'zh-CN': { title:'版主工作区', subtitle:'使用已验证的版主身份回复公开评论。', email:'版主邮箱', password:'密码', signIn:'登录', signOut:'退出', back:'返回作品集', refresh:'刷新', threads:'公开讨论', replies:'回复', reply:'回复', replyTo:'正在回复', comment:'撰写回复…', send:'发送回复', empty:'暂无公开讨论。', noSelection:'选择讨论以查看评论。', loading:'加载中…', deleted:'评论已删除', admin:'管理员', moderator:'版主', loginFailed:'登录失败。请检查邮箱和密码。', unauthorized:'无法验证版主权限，请重新登录。', loadFailed:'无法加载讨论，请刷新。', replyFailed:'发送失败，请重试。', sent:'回复已发布。', unavailable:'版主入口不可用。', restricted:'仅回复 · 无编辑、删除或所有者权限。', noTarget:'没有可回复的有效评论。' },
  ja: { title:'モデレーター作業画面', subtitle:'認証済みモデレーターとして公開コメントに返信します。', email:'モデレーターのメール', password:'パスワード', signIn:'ログイン', signOut:'ログアウト', back:'ポートフォリオに戻る', refresh:'更新', threads:'公開ディスカッション', replies:'返信', reply:'返信', replyTo:'返信先', comment:'返信を書く…', send:'返信を送信', empty:'公開ディスカッションはまだありません。', noSelection:'ディスカッションを選択してください。', loading:'読み込み中…', deleted:'削除されたコメント', admin:'管理者', moderator:'モデレーター', loginFailed:'ログインできませんでした。メールとパスワードを確認してください。', unauthorized:'権限を確認できません。再ログインしてください。', loadFailed:'読み込めませんでした。更新してください。', replyFailed:'送信できませんでした。もう一度お試しください。', sent:'返信を公開しました。', unavailable:'モデレーター機能は利用できません。', restricted:'返信のみ · 編集、削除、所有者権限なし。', noTarget:'返信できるコメントがありません。' },
  ko: { title:'모더레이터 작업 공간', subtitle:'인증된 모더레이터로 공개 댓글에 답변합니다.', email:'모더레이터 이메일', password:'비밀번호', signIn:'로그인', signOut:'로그아웃', back:'포트폴리오로 돌아가기', refresh:'새로 고침', threads:'공개 토론', replies:'답글', reply:'답글', replyTo:'답변 대상', comment:'답글 작성…', send:'답글 보내기', empty:'공개 토론이 없습니다.', noSelection:'토론을 선택하여 댓글을 확인하세요.', loading:'불러오는 중…', deleted:'삭제된 댓글', admin:'관리자', moderator:'모더레이터', loginFailed:'로그인할 수 없습니다. 이메일과 비밀번호를 확인하세요.', unauthorized:'권한을 확인할 수 없습니다. 다시 로그인하세요.', loadFailed:'토론을 불러올 수 없습니다. 새로 고침하세요.', replyFailed:'답글 전송에 실패했습니다. 다시 시도하세요.', sent:'답글이 게시되었습니다.', unavailable:'모더레이터 기능을 이용할 수 없습니다.', restricted:'답글만 작성 가능 · 수정, 삭제, 소유자 권한 없음.', noTarget:'답글을 달 수 있는 댓글이 없습니다.' },
  ru: { title:'Рабочая область модератора', subtitle:'Отвечайте на открытые комментарии от имени проверенного модератора.', email:'Почта модератора', password:'Пароль', signIn:'Войти', signOut:'Выйти', back:'Вернуться к портфолио', refresh:'Обновить', threads:'Открытые обсуждения', replies:'Ответы', reply:'Ответить', replyTo:'Ответ для', comment:'Напишите ответ…', send:'Отправить ответ', empty:'Открытых обсуждений пока нет.', noSelection:'Выберите обсуждение для просмотра комментариев.', loading:'Загрузка…', deleted:'Комментарий удалён', admin:'Администратор', moderator:'Модератор', loginFailed:'Не удалось войти. Проверьте почту и пароль.', unauthorized:'Не удалось подтвердить права модератора. Войдите снова.', loadFailed:'Не удалось загрузить обсуждения. Обновите страницу.', replyFailed:'Не удалось отправить ответ. Повторите попытку.', sent:'Ответ опубликован.', unavailable:'Рабочая область модератора недоступна.', restricted:'Только ответы · без редактирования, удаления и прав владельца.', noTarget:'Нет активного комментария для ответа.' },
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

type PublicCommentRow = Omit<CommentRow, 'avatar_url'> & { is_moderator?: boolean | null };
type ModeratorIdentity = { displayName: string };
type MessageKey = 'loginFailed' | 'unauthorized' | 'loadFailed' | 'replyFailed';

const PUBLIC_COLUMNS = 'id,parent_id,reply_to_author,is_deleted,is_admin,is_moderator,is_pinned,pinned_at,author_name,message,created_at';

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
    const payload = data as { is_moderator?: unknown; display_name?: unknown };
    const displayName = typeof payload.display_name === 'string' ? payload.display_name.trim() : '';
    if (payload.is_moderator !== true || !displayName) return null;
    return { displayName };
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
  const copy = COPY[language] ?? COPY.en;
  const passwordCopy = PASSWORD_COPY[language] ?? PASSWORD_COPY.en;
  const client = useMemo(createModeratorClient, []);
  const [identity, setIdentity] = useState<ModeratorIdentity | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rows, setRows] = useState<PublicCommentRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);
  const [notice, setNotice] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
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

  const comments = useMemo(() => rows.map((row) => normalizeCommentRecord({ ...row, avatar_url: null })), [rows]);
  const threads = useMemo(() => buildCommentThreads(comments), [comments]);
  const moderatorIds = useMemo(() => new Set(rows.filter((row) => row.is_moderator === true && !row.is_deleted).map((row) => row.id)), [rows]);
  const selected = threads.find((thread) => thread.root.id === selectedId) ?? threads[0] ?? null;
  const selectedComments = selected ? [selected.root, ...selected.replies] : [];
  const replyTarget = selected?.root.isDeleted ? null : (selectedComments.find((comment) => comment.id === targetId && !comment.isDeleted) ?? selectedComments.find((comment) => !comment.isDeleted) ?? null);

  useEffect(() => {
    // Never carry a draft to a different reply target after a public comment is removed or reordered.
    setDraft('');
    setNotice(false);
  }, [selected?.root.id, replyTarget?.id]);

  const endSession = useCallback(async (reason: MessageKey | null = null) => {
    sequence.current += 1;
    if (mounted.current) {
      setIdentity(null);
      setRows([]);
      setSelectedId(null);
      setTargetId(null);
      setPassword('');
      setEmail('');
      setDraft('');
      setNotice(false);
      setError(reason);
      setSettingsOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordError(null);
      setPasswordChanged(false);
    }
    await client?.auth.signOut({ scope: 'local' }).catch(() => undefined);
  }, [client]);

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
      const current = await readPublicComments(client);
      if (!mounted.current || version !== sequence.current) return;
      setRows(current);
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
    if (!client || locked.current || !email.trim() || !password) return;
    locked.current = true;
    const version = ++sequence.current;
    setBusy(true);
    setError(null);
    setNotice(false);
    setPasswordChanged(false);
    const credentials = { email: email.trim(), password };
    setPassword('');
    try {
      const { data, error: authError } = await client.auth.signInWithPassword(credentials);
      if (!mounted.current || version !== sequence.current) {
        await client.auth.signOut({ scope: 'local' }).catch(() => undefined);
        return;
      }
      if (authError || !data.user) {
        await endSession('loginFailed');
        return;
      }
      const verified = await verifyModerator(client);
      if (!mounted.current || version !== sequence.current) {
        await client.auth.signOut({ scope: 'local' }).catch(() => undefined);
        return;
      }
      if (!verified) { await endSession('unauthorized'); return; }
      setEmail('');
      setIdentity(verified);
      try {
        const current = await readPublicComments(client);
        if (mounted.current && version === sequence.current) setRows(current);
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
    setSettingsOpen(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError(null);
  };

  const handlePasswordChange = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!client || !identity || locked.current || !currentPassword) return;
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
      if (userError || !user?.id || !user.email) { await endSession('unauthorized'); return; }
      const uid = user.id;
      const verifiedBefore = await verifyModerator(client);
      if (!active()) return;
      if (!verifiedBefore) { await endSession('unauthorized'); return; }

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
      if (!verifiedAfter) { await endSession('unauthorized'); return; }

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
      if (mounted.current) setPasswordChanged(true);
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

  const handleReply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = draft.trim();
    if (!client || !identity || !replyTarget || replyTarget.isDeleted || !message || message.length > COMMENT_MAX_LENGTH || locked.current) return;
    locked.current = true;
    const version = ++sequence.current;
    setBusy(true);
    setError(null);
    setNotice(false);
    const parentId = replyTarget.id;
    try {
      const verified = await verifyModerator(client);
      if (!mounted.current || version !== sequence.current) return;
      if (!verified) { await endSession('unauthorized'); return; }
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
        const current = await readPublicComments(client);
        if (mounted.current && version === sequence.current) setRows(current);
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

  const selectDiscussion = (rootId: string) => {
    setSelectedId(rootId);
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

  const renderComment = (comment: VisitorComment) => (
    <article key={comment.id} className="liquid-glass-subcard rounded-2xl p-4 sm:p-5">
      <div className="flex min-w-0 items-start gap-3">
        <span aria-hidden="true" className="liquid-glass-well grid h-9 w-9 shrink-0 place-items-center rounded-full font-semibold text-[var(--accent-text)]">{getAuthorInitials(comment.authorName)}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="break-words text-sm font-bold">{comment.authorName}</span>
            {!comment.isDeleted && !selected?.root.isDeleted && (comment.isAdmin || moderatorIds.has(comment.id)) && (
              <span className="font-ea-mono rounded-full border border-[var(--border-line)] px-2 py-0.5 text-[9px] font-semibold tracking-wider text-[var(--accent-text)] uppercase">
                {comment.isAdmin ? copy.admin : copy.moderator}
              </span>
            )}
          </div>
          <time dateTime={comment.createdAt} className="font-ea-mono text-[10px] text-[var(--text-muted)]">{formatDate(comment.createdAt)}</time>
          {comment.replyToAuthor && !comment.isDeleted && <p className="mt-2 text-xs text-[var(--text-muted)]">{copy.replyTo} {comment.replyToAuthor}</p>}
          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed">{comment.isDeleted ? copy.deleted : comment.message}</p>
          {!comment.isDeleted && (
            <button type="button" disabled={busy} aria-pressed={replyTarget?.id === comment.id} onClick={() => selectReply(comment)}
              className="liquid-glass-pill-btn mt-3 inline-flex min-h-9 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors hover:text-[var(--accent-text)] disabled:opacity-50">
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />{copy.reply}
            </button>
          )}
        </div>
      </div>
    </article>
  );

  return (
    <main data-testid="moderator-page" className="min-h-screen bg-[var(--bg-page)] px-4 py-5 text-[var(--text-ink)] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-[1280px] space-y-5">
        <header className="liquid-glass-card flex flex-wrap items-center justify-between gap-4 rounded-[22px] p-5 sm:p-6">
          <div className="min-w-0">
            <p className="font-ea-mono mb-2 flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[var(--accent-text)] uppercase"><ShieldCheck className="h-4 w-4" aria-hidden="true" /> {copy.moderator}</p>
            <h1 className="font-ea-display text-2xl font-black tracking-tight sm:text-3xl">{copy.title}</h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">{copy.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="/" className="liquid-glass-pill-btn inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold"><ArrowLeft className="h-4 w-4" aria-hidden="true" />{copy.back}</a>
            {identity && <button type="button" disabled={busy} onClick={() => void endSession()} className="liquid-glass-pill-btn inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold disabled:opacity-50"><LogOut className="h-4 w-4" aria-hidden="true" />{copy.signOut}</button>}
          </div>
        </header>

        {!identity ? (
          <section className="liquid-glass-card mx-auto max-w-md rounded-[24px] p-6 sm:p-8">
            <form onSubmit={handleSignIn} className="space-y-4">
              <label className="block space-y-2 text-sm font-semibold">
                <span>{copy.email}</span>
                <div className="liquid-glass-well flex items-center gap-2 rounded-xl px-3">
                  <Mail className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                  <input type="email" name="moderator-email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} disabled={busy || !client}
                    className="w-full min-w-0 bg-transparent py-3 text-sm outline-none" />
                </div>
              </label>
              <label className="block space-y-2 text-sm font-semibold">
                <span>{copy.password}</span>
                <input type="password" name="moderator-password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} disabled={busy || !client}
                  className="liquid-glass-well block w-full rounded-xl px-3 py-3 text-sm outline-none" />
              </label>
              {passwordChanged && <p role="status" className="liquid-glass-subcard rounded-xl px-3 py-2 text-sm">{passwordCopy.success}</p>}
              {(!client || error) && <p role="alert" className="rounded-xl border border-[var(--border-line)] px-3 py-2 text-sm text-[var(--accent-text)]">{!client ? copy.unavailable : copy[error!]}</p>}
              <button type="submit" disabled={busy || !client || !email.trim() || !password}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--text-ink)] px-4 text-sm font-semibold text-[var(--bg-page)] disabled:opacity-45">
                {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true"/>}{busy ? copy.loading : copy.signIn}
              </button>
              <p className="text-center text-xs leading-relaxed text-[var(--text-muted)]">{copy.restricted}</p>
            </form>
          </section>
        ) : (
          <>
            <div className="liquid-glass-subcard flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
              <span className="inline-flex min-w-0 items-center gap-2 text-sm font-semibold"><CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" /><span className="break-all">{identity.displayName}</span></span>
              <div className="flex flex-wrap items-center gap-2">
              <button type="button" disabled={busy} onClick={() => void refresh()} className="liquid-glass-pill-btn inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold disabled:opacity-50"><RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} aria-hidden="true" />{copy.refresh}</button>
                <button type="button" disabled={busy} aria-expanded={settingsOpen} aria-controls="moderator-password-settings" onClick={() => settingsOpen ? closePasswordSettings() : setSettingsOpen(true)} className="liquid-glass-pill-btn inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold disabled:opacity-50"><KeyRound className="h-4 w-4" aria-hidden="true" />{passwordCopy.settings}</button>
              </div>
              <p className="w-full text-xs text-[var(--text-muted)]">{copy.restricted}</p>
            </div>
            {settingsOpen && (
              <section id="moderator-password-settings" aria-labelledby="moderator-password-title" className="liquid-glass-card rounded-[20px] p-4 sm:p-5">
                <h2 id="moderator-password-title" className="mb-3 flex items-center gap-2 text-sm font-bold"><KeyRound className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />{passwordCopy.settings}</h2>
                <form onSubmit={handlePasswordChange} className="space-y-3" data-testid="moderator-password-change-form">
                  <div className="grid min-w-0 gap-3 md:grid-cols-3">
                    <label className="block min-w-0 space-y-1.5 text-xs font-semibold">
                      <span>{passwordCopy.current}</span>
                      <input type="password" name="current-password" autoComplete="current-password" required value={currentPassword} onChange={(event) => { setCurrentPassword(event.target.value); setPasswordError(null); }} disabled={busy} className="liquid-glass-well block min-w-0 w-full rounded-xl px-3 py-3 text-sm outline-none" />
                    </label>
                    <label className="block min-w-0 space-y-1.5 text-xs font-semibold">
                      <span>{passwordCopy.next}</span>
                      <input type="password" name="new-password" autoComplete="new-password" required minLength={12} value={newPassword} onChange={(event) => { setNewPassword(event.target.value); setPasswordError(null); }} aria-describedby="moderator-password-requirements" disabled={busy} className="liquid-glass-well block min-w-0 w-full rounded-xl px-3 py-3 text-sm outline-none" />
                    </label>
                    <label className="block min-w-0 space-y-1.5 text-xs font-semibold">
                      <span>{passwordCopy.confirm}</span>
                      <input type="password" name="confirm-new-password" autoComplete="new-password" required minLength={12} value={confirmPassword} onChange={(event) => { setConfirmPassword(event.target.value); setPasswordError(null); }} disabled={busy} className="liquid-glass-well block min-w-0 w-full rounded-xl px-3 py-3 text-sm outline-none" />
                    </label>
                  </div>
                  <p id="moderator-password-requirements" className="text-xs leading-relaxed text-[var(--text-muted)]">{passwordCopy.requirements}</p>
                  {passwordError && <p role="alert" className="rounded-xl border border-[var(--border-line)] px-3 py-2 text-sm text-[var(--accent-text)]">{passwordCopy[passwordError]}</p>}
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="submit" disabled={busy || !currentPassword || !newPassword || !confirmPassword} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[var(--text-ink)] px-4 text-xs font-semibold text-[var(--bg-page)] disabled:opacity-45">{changingPassword && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}{changingPassword ? copy.loading : passwordCopy.save}</button>
                    <button type="button" disabled={busy} onClick={closePasswordSettings} className="liquid-glass-pill-btn inline-flex min-h-10 items-center justify-center rounded-full px-4 text-xs font-semibold disabled:opacity-50">{passwordCopy.cancel}</button>
                  </div>
                </form>
              </section>
            )}
            {error && <p role="alert" className="liquid-glass-card rounded-xl p-3 text-sm text-[var(--accent-text)]">{copy[error]}</p>}
            {notice && <p role="status" className="liquid-glass-card rounded-xl p-3 text-sm">{copy.sent}</p>}
            <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(240px,0.85fr)_minmax(0,1.6fr)]">
              <section aria-labelledby="moderator-discussions-title" className="liquid-glass-card min-w-0 rounded-[22px] p-4">
                <h2 id="moderator-discussions-title" className="mb-3 font-semibold">{copy.threads} ({threads.length})</h2>
                {threads.length === 0 && <p className="py-5 text-sm text-[var(--text-muted)]">{busy ? copy.loading : copy.empty}</p>}
                <div className="max-h-[65vh] space-y-2 overflow-y-auto">
                  {threads.map((thread) => (
                    <button type="button" key={thread.root.id} disabled={busy} onClick={() => selectDiscussion(thread.root.id)}
                      aria-pressed={selected?.root.id === thread.root.id}
                      className={`liquid-glass-subcard block w-full rounded-xl border p-3 text-left transition-colors hover:border-[var(--accent)] disabled:opacity-50 ${selected?.root.id === thread.root.id ? 'border-[var(--accent)]' : 'border-transparent'}`}>
                      <span className="block truncate text-sm font-bold">{thread.root.authorName}</span>
                      <span className="mt-1 block line-clamp-2 break-words text-xs leading-relaxed text-[var(--text-muted)]">{thread.root.isDeleted ? copy.deleted : thread.root.message}</span>
                      <span className="font-ea-mono mt-2 block text-[10px] text-[var(--accent-text)]">{thread.replies.length} {copy.replies}</span>
                    </button>
                  ))}
                </div>
              </section>
              <section aria-label={copy.threads} className="liquid-glass-card min-w-0 space-y-4 rounded-[22px] p-4 sm:p-5">
                {!selected ? <p className="py-5 text-sm text-[var(--text-muted)]">{copy.noSelection}</p> : (
                  <>
                    <div className="space-y-3">{renderComment(selected.root)}</div>
                    {selected.replies.length > 0 && <div className="space-y-3 border-l border-[var(--border-line)] pl-3 sm:pl-5">{selected.replies.map(renderComment)}</div>}
                    {replyTarget ? (
                      <form onSubmit={handleReply} className="space-y-3 border-t border-[var(--border-line)] pt-4">
                        <label className="block text-sm font-semibold" htmlFor="moderator-reply-input">{copy.replyTo} {replyTarget.authorName}</label>
                        <textarea id="moderator-reply-input" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={copy.comment} maxLength={COMMENT_MAX_LENGTH} rows={4} disabled={busy}
                          className="liquid-glass-well block w-full resize-y rounded-2xl px-4 py-3 text-sm outline-none" />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-ea-mono text-xs text-[var(--text-muted)]">{draft.length}/{COMMENT_MAX_LENGTH}</span>
                          <button type="submit" disabled={busy || !draft.trim()} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[var(--text-ink)] px-4 text-xs font-semibold text-[var(--bg-page)] disabled:opacity-45"><Send className="h-4 w-4" aria-hidden="true" />{copy.send}</button>
                        </div>
                      </form>
                    ) : <p className="text-sm text-[var(--text-muted)]">{copy.noTarget}</p>}
                  </>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
