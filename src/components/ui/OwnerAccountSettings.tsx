import { useCallback, useEffect, useRef, useState } from 'react';
import { KeyRound, Loader2, LockKeyhole, RefreshCw, ShieldCheck, UserPlus } from 'lucide-react';
import ModeratorManager from '@/src/components/ui/ModeratorManager';
import ModeratorShortcutSettings from './ModeratorShortcutSettings';
import StudioPinSettings from './StudioPinSettings';
import { getSupabaseClient } from '@/src/utils/supabaseComments';
import { useLocale } from '@/src/context/PreferencesContext';

type Moderator = {user_id:string;email:string;display_name:string;avatar_url:string|null};
type Pending = 'owner'|'create'|'reset'|null;
type Busy = Pending|'list'|'profile';
const glass='liquid-glass-card rounded-[18px] border border-[var(--border-line)] p-4 sm:p-5';
const field='min-w-0 w-full mt-1 rounded-xl border border-[var(--border-line)] bg-[var(--bg-muted)]/35 px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)] disabled:opacity-60';
const button='liquid-glass-pill-btn inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-45';
const strong=(p:string)=>p.length>=12&&p.length<=128&&/[a-z]/.test(p)&&/[A-Z]/.test(p)&&/[0-9]/.test(p)&&/[^A-Za-z0-9\s]/.test(p);
const verified=(data:unknown)=>Boolean(data&&typeof data==='object'&&(data as {is_admin?:unknown}).is_admin===true);
const validEmail=(e:string)=>e.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

type Copy = {
 title:string; subtitle:string;owner:string;ownerDesc:string;current:string;newPassword:string;repeat:string;change:string;strength:string;invalid:string;match:string;
 confirm:string;cancel:string;confirmOwner:string;moderator:string;modDesc:string;email:string;technicalAccount:string;name:string;temporary:string;create:string;reset:string;
 roster:string;refresh:string;none:string;limit:string;confirmCreate:string;confirmReset:string;successCreate:string;successReset:string;blocked:string;
 loading:string;ownerError:string;modError:string;listError:string;done:string;security:string;login:string;choose:string;
};
const copies:Record<string,Copy>={
 en:{title:'Account settings',subtitle:'Security and moderator access',owner:'Change owner password',ownerDesc:'Verify your current password before changing it. You will be signed out and must log in again.',current:'Current owner password',newPassword:'New owner password',repeat:'Confirm password',change:'Change password',strength:'At least 12 characters, including uppercase, lowercase, number and symbol.',invalid:'Enter a display name of 2–80 characters. If you supply an email, it must be valid.',match:'The passwords do not meet the requirements or do not match.',confirm:'Confirm',cancel:'Cancel',confirmOwner:'Change the owner password and sign out of all sessions?',moderator:'Moderator account',modDesc:'Create one moderator account for public replies only, or reset its password. It does not receive owner access. The account is provisioned by the owner; this is not independent email verification and no invitation is sent.',email:'Moderator email (optional; leave blank to generate a technical account)',technicalAccount:'Automatically generated technical account',name:'Public display name',temporary:'Temporary initial password',create:'Create moderator',reset:'Reset moderator password',roster:'Active moderator',refresh:'Refresh',none:'No active moderator.',limit:'Only one active moderator is allowed. Revoke the existing access through the comments moderator panel before creating another account.',confirmCreate:'Create this account with public-reply access only?',confirmReset:'Replace the selected moderator’s password and invalidate their previous password?',successCreate:'Moderator account created. Share the temporary password securely with the authorized moderator.',successReset:'Moderator password reset. Share the new temporary password securely.',blocked:'Remove the active moderator before creating a new one.',loading:'Loading…',ownerError:'Could not change the password. Verify the current password and owner session, then try again.',modError:'Could not update the moderator account. Verify the account details and current owner password, then try again.',listError:'Could not load the active moderator list. Refresh before making changes.',done:'Password updated. Sign in again.',security:'Passwords are masked, cleared after each attempt, and never stored in this panel.',login:'Moderator sign-in',choose:'Choose moderator'},
 id:{title:'Pengaturan akun',subtitle:'Keamanan dan akses moderator',owner:'Ganti kata sandi pemilik',ownerDesc:'Verifikasi kata sandi saat ini sebelum menggantinya. Sesi akan keluar dan kamu perlu masuk lagi.',current:'Kata sandi pemilik saat ini',newPassword:'Kata sandi pemilik baru',repeat:'Konfirmasi kata sandi',change:'Ganti kata sandi',strength:'Minimal 12 karakter, terdiri dari huruf besar, huruf kecil, angka, dan simbol.',invalid:'Masukkan nama tampil 2–80 karakter. Jika email diisi, gunakan alamat yang valid.',match:'Kata sandi tidak memenuhi ketentuan atau tidak cocok.',confirm:'Konfirmasi',cancel:'Batal',confirmOwner:'Ganti kata sandi pemilik dan keluar dari seluruh sesi?',moderator:'Akun moderator',modDesc:'Buat satu akun moderator untuk balasan publik saja, atau atur ulang kata sandinya. Akun ini tidak memiliki akses pemilik. Akun dibuat oleh pemilik, bukan hasil verifikasi email independen, dan tidak ada undangan yang dikirim.',email:'Email moderator (opsional; kosongkan untuk akun teknis otomatis)',technicalAccount:'Akun teknis yang dibuat otomatis',name:'Nama tampil publik',temporary:'Kata sandi sementara',create:'Buat moderator',reset:'Atur ulang kata sandi moderator',roster:'Moderator aktif',refresh:'Muat ulang',none:'Tidak ada moderator aktif.',limit:'Hanya satu moderator aktif diizinkan. Cabut akses moderator yang ada melalui panel moderator komentar sebelum membuat akun baru.',confirmCreate:'Buat akun ini dengan akses balas komentar publik saja?',confirmReset:'Ganti kata sandi moderator terpilih dan nonaktifkan kata sandi lamanya?',successCreate:'Akun moderator berhasil dibuat. Bagikan kata sandi sementara dengan aman kepada moderator yang berhak.',successReset:'Kata sandi moderator berhasil diatur ulang. Bagikan kata sandi baru dengan aman.',blocked:'Cabut akses moderator aktif sebelum membuat akun baru.',loading:'Memuat…',ownerError:'Gagal mengganti kata sandi. Periksa kata sandi saat ini dan sesi pemilik, lalu coba lagi.',modError:'Gagal memperbarui akun moderator. Periksa detail akun dan kata sandi pemilik saat ini.',listError:'Gagal memuat daftar moderator. Muat ulang sebelum membuat perubahan.',done:'Kata sandi diperbarui. Masuk kembali.',security:'Kata sandi disamarkan, dikosongkan setelah setiap percobaan, dan tidak pernah disimpan di panel ini.',login:'Masuk moderator',choose:'Pilih moderator'},
 'zh-CN':{title:'账户设置',subtitle:'安全与版主权限',owner:'修改所有者密码',ownerDesc:'修改前验证当前密码。完成后将退出所有会话，需要重新登录。',current:'当前所有者密码',newPassword:'新的所有者密码',repeat:'确认密码',change:'修改密码',strength:'至少12个字符，包括大小写字母、数字和符号。',invalid:'请输入2–80字符的显示名称。若填写邮箱，则必须有效。',match:'密码不符合要求或不匹配。',confirm:'确认',cancel:'取消',confirmOwner:'修改所有者密码并退出所有会话？',moderator:'版主账户',modDesc:'创建一个仅可回复公开评论的版主账户，或重置其密码。不会获得所有者权限。此账户由所有者创建，不代表独立邮箱验证，也不会发送邀请。',email:'版主邮箱（可选；留空自动生成技术账户）',technicalAccount:'自动生成的技术账户',name:'公开显示名称',temporary:'临时初始密码',create:'创建版主',reset:'重置版主密码',roster:'当前版主',refresh:'刷新',none:'没有活跃版主。',limit:'只允许一位活跃版主。创建新账户前请在评论版主面板撤销现有权限。',confirmCreate:'创建仅具备公开回复权限的账户？',confirmReset:'替换选中版主的密码并使旧密码失效？',successCreate:'版主账户已创建。请安全地分享临时密码。',successReset:'密码已重置。请安全地分享新的临时密码。',blocked:'请先撤销活跃版主权限。',loading:'加载中…',ownerError:'无法修改密码。请确认当前密码和所有者会话。',modError:'无法更新版主账户。请检查账户资料及当前所有者密码。',listError:'无法加载版主列表。请刷新后再修改。',done:'密码已修改。请重新登录。',security:'密码已遮蔽，每次尝试后清空，并且不会存储。',login:'版主登录',choose:'选择版主'},
 ja:{title:'アカウント設定',subtitle:'セキュリティとモデレーター権限',owner:'所有者パスワードの変更',ownerDesc:'変更前に現在のパスワードを確認します。変更後は再ログインが必要です。',current:'現在の所有者パスワード',newPassword:'新しいパスワード',repeat:'確認用パスワード',change:'パスワード変更',strength:'大文字、小文字、数字、記号を含む12文字以上。',invalid:'2〜80文字の表示名を入力してください。メールを入力する場合は有効なアドレスを使用してください。',match:'パスワードが一致しないか条件を満たしていません。',confirm:'確認',cancel:'キャンセル',confirmOwner:'パスワードを変更し、すべてのセッションからログアウトしますか？',moderator:'モデレーターアカウント',modDesc:'公開コメントへの返信のみ可能なアカウントを1件作成、またはパスワードをリセットします。所有者権限はありません。所有者が作成するため、メールの独立確認や招待送信は行いません。',email:'モデレーターのメール（任意、空欄で技術アカウントを自動作成）',technicalAccount:'自動生成された技術アカウント',name:'公開表示名',temporary:'一時パスワード',create:'モデレーター作成',reset:'パスワードリセット',roster:'有効なモデレーター',refresh:'更新',none:'有効なモデレーターはいません。',limit:'有効なモデレーターは1名までです。新規作成前にコメント管理パネルで既存権限を取り消してください。',confirmCreate:'公開返信のみ可能なアカウントを作成しますか？',confirmReset:'モデレーターのパスワードを変更し、以前のパスワードを無効にしますか？',successCreate:'アカウントを作成しました。一時パスワードを安全に共有してください。',successReset:'パスワードをリセットしました。安全に共有してください。',blocked:'既存の権限を取り消してください。',loading:'読み込み中…',ownerError:'パスワードの変更に失敗しました。現在のパスワードと所有者セッションを確認してください。',modError:'アカウント更新に失敗しました。アカウント情報と所有者パスワードを確認してください。',listError:'一覧を読み込めません。更新してから変更してください。',done:'パスワードを変更しました。再ログインしてください。',security:'パスワードは非表示になり、各試行後に消去され、保存されません。',login:'モデレーターログイン',choose:'モデレーターを選択'},
 ko:{title:'계정 설정',subtitle:'보안 및 댓글 관리자 권한',owner:'소유자 비밀번호 변경',ownerDesc:'변경하기 전에 현재 비밀번호를 확인합니다. 변경 후 다시 로그인해야 합니다.',current:'현재 소유자 비밀번호',newPassword:'새 비밀번호',repeat:'비밀번호 확인',change:'비밀번호 변경',strength:'대문자, 소문자, 숫자, 기호를 포함한 12자 이상.',invalid:'2–80자의 표시 이름을 입력하세요. 이메일을 입력할 경우 올바른 주소를 사용하세요.',match:'비밀번호가 요건을 충족하지 않거나 일치하지 않습니다.',confirm:'확인',cancel:'취소',confirmOwner:'소유자 비밀번호를 변경하고 모든 세션에서 로그아웃할까요?',moderator:'댓글 관리자 계정',modDesc:'공개 댓글 답글 전용 계정 한 개를 만들거나 비밀번호를 재설정합니다. 소유자 권한은 제공하지 않습니다. 소유자가 생성하며 독립적인 이메일 검증이나 초대는 없습니다.',email:'관리자 이메일(선택 사항, 비워 두면 기술 계정 자동 생성)',technicalAccount:'자동 생성된 기술 계정',name:'공개 표시 이름',temporary:'임시 초기 비밀번호',create:'관리자 생성',reset:'관리자 비밀번호 재설정',roster:'활성 관리자',refresh:'새로고침',none:'활성 관리자가 없습니다.',limit:'활성 관리자는 한 명만 허용됩니다. 새 계정을 만들기 전에 댓글 관리자 패널에서 기존 권한을 취소하세요.',confirmCreate:'공개 답글 권한만 가진 계정을 만들까요?',confirmReset:'선택한 관리자의 비밀번호를 변경하고 이전 비밀번호를 무효화할까요?',successCreate:'계정을 만들었습니다. 임시 비밀번호를 안전하게 공유하세요.',successReset:'비밀번호를 재설정했습니다. 안전하게 공유하세요.',blocked:'기존 관리자 권한을 먼저 취소하세요.',loading:'불러오는 중…',ownerError:'비밀번호를 변경할 수 없습니다. 현재 비밀번호와 소유자 세션을 확인하세요.',modError:'계정을 업데이트할 수 없습니다. 계정 정보와 소유자 비밀번호를 확인하세요.',listError:'목록을 불러올 수 없습니다. 새로고침 후 변경하세요.',done:'비밀번호가 변경되었습니다. 다시 로그인하세요.',security:'비밀번호는 마스킹되며 시도 후 지워지고 저장되지 않습니다.',login:'관리자 로그인',choose:'관리자 선택'},
 ru:{title:'Настройки аккаунта',subtitle:'Безопасность и доступ модератора',owner:'Смена пароля владельца',ownerDesc:'Перед сменой подтвердите текущий пароль. Затем потребуется повторный вход.',current:'Текущий пароль владельца',newPassword:'Новый пароль',repeat:'Подтвердите пароль',change:'Сменить пароль',strength:'Минимум 12 символов, включая заглавные и строчные буквы, цифру и символ.',invalid:'Введите имя длиной 2–80 символов. Если указана почта, адрес должен быть действительным.',match:'Пароли не совпадают или не соответствуют требованиям.',confirm:'Подтвердить',cancel:'Отмена',confirmOwner:'Сменить пароль владельца и выйти из всех сеансов?',moderator:'Аккаунт модератора',modDesc:'Создайте один аккаунт только для публичных ответов или сбросьте его пароль. Прав владельца не будет. Аккаунт создаёт владелец; это не независимая проверка электронной почты, приглашение не отправляется.',email:'Почта модератора (необязательно; пустое поле создаст технический аккаунт)',technicalAccount:'Автоматически созданный технический аккаунт',name:'Публичное имя',temporary:'Временный пароль',create:'Создать модератора',reset:'Сбросить пароль модератора',roster:'Активный модератор',refresh:'Обновить',none:'Нет активных модераторов.',limit:'Разрешён только один активный модератор. Перед созданием нового отзовите прежний доступ в панели комментариев.',confirmCreate:'Создать аккаунт только для публичных ответов?',confirmReset:'Заменить пароль выбранного модератора и сделать прежний пароль недействительным?',successCreate:'Аккаунт создан. Безопасно передайте временный пароль.',successReset:'Пароль сброшен. Безопасно передайте новый пароль.',blocked:'Сначала отзовите прежний доступ.',loading:'Загрузка…',ownerError:'Не удалось сменить пароль. Проверьте текущий пароль и сессию владельца.',modError:'Не удалось обновить аккаунт. Проверьте данные аккаунта и пароль владельца.',listError:'Не удалось загрузить список. Обновите перед изменением.',done:'Пароль обновлён. Войдите снова.',security:'Пароли скрыты, очищаются после каждой попытки и не сохраняются.',login:'Вход модератора',choose:'Выберите модератора'}
};
type ProfileCopy={edit:string;title:string;avatar:string;avatarHint:string;save:string;invalid:string;error:string;success:string;removeTitle:string;removeDesc:string};
const profileCopies:Record<string,ProfileCopy>={
en:{edit:'Edit profile',title:'Edit moderator profile',avatar:'Avatar HTTPS URL (optional)',avatarHint:'Leave blank to remove the avatar. Use an HTTPS image URL without embedded credentials.',save:'Save profile',invalid:'Enter a display name of 2–80 characters and a valid HTTPS image URL, or leave the URL blank.',error:'Could not update the moderator profile. Verify the owner session and active moderator, then try again.',success:'Moderator profile updated.',removeTitle:'Remove moderator access',removeDesc:'Use the moderator controls below to revoke public-reply access. This does not delete the authentication account.'},
id:{edit:'Edit profil',title:'Edit profil moderator',avatar:'URL avatar HTTPS (opsional)',avatarHint:'Kosongkan untuk menghapus avatar. Gunakan URL gambar HTTPS tanpa kredensial di dalamnya.',save:'Simpan profil',invalid:'Masukkan nama tampil 2–80 karakter dan URL gambar HTTPS yang valid, atau kosongkan URL.',error:'Gagal memperbarui profil moderator. Periksa sesi pemilik dan moderator aktif, lalu coba lagi.',success:'Profil moderator diperbarui.',removeTitle:'Cabut akses moderator',removeDesc:'Gunakan kontrol moderator di bawah untuk mencabut akses balasan publik. Akun autentikasi tidak dihapus.'},
'zh-CN':{edit:'编辑资料',title:'编辑版主资料',avatar:'头像 HTTPS 链接（可选）',avatarHint:'留空可移除头像。请使用不含凭据的 HTTPS 图片链接。',save:'保存资料',invalid:'请输入2–80字符的显示名称及有效的 HTTPS 图片链接，或留空链接。',error:'无法更新版主资料。请检查所有者会话及活跃版主。',success:'版主资料已更新。',removeTitle:'撤销版主权限',removeDesc:'使用下方控件撤销公开回复权限。不会删除认证账户。'},
ja:{edit:'プロフィール編集',title:'モデレータープロフィールの編集',avatar:'アバターの HTTPS URL（任意）',avatarHint:'空欄にするとアバターを削除します。資格情報を含まない HTTPS 画像 URL を使用してください。',save:'プロフィール保存',invalid:'2〜80文字の表示名と有効な HTTPS 画像 URL を入力するか、URL を空欄にしてください。',error:'更新できませんでした。所有者セッションと有効なモデレーターを確認してください。',success:'プロフィールを更新しました。',removeTitle:'モデレーター権限の取り消し',removeDesc:'以下で公開返信権限を取り消してください。認証アカウントは削除されません。'},
ko:{edit:'프로필 편집',title:'관리자 프로필 편집',avatar:'아바타 HTTPS URL(선택)',avatarHint:'아바타를 제거하려면 비워 두세요. 인증 정보가 포함되지 않은 HTTPS 이미지 URL을 사용하세요.',save:'프로필 저장',invalid:'2–80자의 표시 이름과 올바른 HTTPS 이미지 URL을 입력하거나 URL을 비워 두세요.',error:'프로필을 업데이트할 수 없습니다. 소유자 세션과 활성 관리자를 확인하세요.',success:'프로필이 변경되었습니다.',removeTitle:'관리자 권한 취소',removeDesc:'아래 컨트롤에서 공개 답글 권한을 취소하세요. 인증 계정은 삭제되지 않습니다.'},
ru:{edit:'Изменить профиль',title:'Изменение профиля модератора',avatar:'HTTPS URL аватара (необязательно)',avatarHint:'Оставьте пустым, чтобы удалить аватар. Используйте HTTPS URL изображения без учётных данных.',save:'Сохранить профиль',invalid:'Введите имя длиной 2–80 символов и действительный HTTPS URL изображения либо оставьте URL пустым.',error:'Не удалось обновить профиль. Проверьте сессию владельца и активного модератора.',success:'Профиль модератора обновлён.',removeTitle:'Отозвать доступ модератора',removeDesc:'Ниже можно отозвать право на публичные ответы. Аккаунт аутентификации не удаляется.'}
};
function validAvatar(value:string):boolean{
 if(!value||value.length>2048)return false;
 try{const url=new URL(value);return url.protocol==='https:'&&Boolean(url.hostname)&&!url.username&&!url.password;}catch{return false;}
}
function parseList(value:unknown):Moderator[]{
  if(!Array.isArray(value))throw new Error('Invalid roster');
  return value.map(r=>{
    if(!r||typeof r.user_id!=='string'||typeof r.email!=='string'||typeof r.display_name!=='string')throw new Error('Invalid roster row');
    return {user_id:r.user_id,email:r.email,display_name:r.display_name,avatar_url:typeof r.avatar_url==='string'?r.avatar_url:null};
  });
}
export default function OwnerAccountSettings({onSignOut}:{onSignOut:()=>void}) {
 const {language}=useLocale(),t=copies[language]??copies.en,pt=profileCopies[language]??profileCopies.en;
 const pinClient=getSupabaseClient();
 const [current,setCurrent]=useState(''),[newPassword,setNewPassword]=useState(''),[confirmPassword,setConfirmPassword]=useState('');
 const [email,setEmail]=useState(''),[displayName,setDisplayName]=useState(''),[modPassword,setModPassword]=useState(''),[modConfirm,setModConfirm]=useState(''),[ownerPassword,setOwnerPassword]=useState('');
 const [mode,setMode]=useState<'create'|'reset'>('create'),[selected,setSelected]=useState('');
 const [roster,setRoster]=useState<Moderator[]>([]),[loaded,setLoaded]=useState(false);
 const [profileTarget,setProfileTarget]=useState<string|null>(null),[profileName,setProfileName]=useState(''),[profileAvatar,setProfileAvatar]=useState('');
 const [pending,setPending]=useState<Pending>(null),[busy,setBusy]=useState<Busy>(null);
 const [error,setError]=useState<'match'|'invalid'|'owner'|'moderator'|'list'|'blocked'|'profile-invalid'|'profile'|null>(null);
 const [notice,setNotice]=useState<'owner'|'create'|'reset'|'profile'|null>(null);
 const lock=useRef(false),alive=useRef(true),readLock=useRef(false),rosterVersion=useRef(0);
 const clearOwner=()=>{setCurrent('');setNewPassword('');setConfirmPassword('');};
 const clearMod=()=>{setOwnerPassword('');setModPassword('');setModConfirm('');};
 const clearSecrets=()=>{clearOwner();clearMod();};
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 const refresh=useCallback(async()=>{
   if(lock.current)return;
   lock.current=true;rosterVersion.current++;setBusy('list');setError(null);
   try{
     const client=getSupabaseClient();if(!client)throw new Error('Missing client');
     const result=await client.rpc('owner_list_comment_moderators');if(result.error)throw result.error;
     const list=parseList(result.data);
     if(alive.current){setRoster(list);setLoaded(true);setSelected(current=>list.some(m=>m.user_id===current)?current:list[0]?.user_id??'');}
   }catch{if(alive.current){setRoster([]);setLoaded(false);setError('list');}}
   finally{lock.current=false;if(alive.current)setBusy(null);}
 },[]);
 useEffect(()=>{void refresh();},[refresh]);
 useEffect(()=>{
   const timer=window.setInterval(async()=>{
     if(document.visibilityState!=='visible'||pending||lock.current||readLock.current)return;
     const client=getSupabaseClient();if(!client)return;
     readLock.current=true;const version=rosterVersion.current;
     try{
       const result=await client.rpc('owner_list_comment_moderators');
       if(result.error)return;
       const rows=parseList(result.data);
       if(alive.current&&!lock.current&&version===rosterVersion.current){
         setRoster(rows);setLoaded(true);
         setSelected(current=>rows.some(m=>m.user_id===current)?current:rows[0]?.user_id??'');
       }
     }catch{/* Keep the last confirmed list; manual Refresh exposes an error. */}
     finally{readLock.current=false;}
   },15000);
   return()=>window.clearInterval(timer);
 },[pending]);
 const startOwner=()=>{
   setError(null);setNotice(null);
   if(!current||!strong(newPassword)||newPassword!==confirmPassword||current===newPassword){setError('match');clearOwner();return;}
   setPending('owner');
 };
 const startModerator=()=>{
   setError(null);setNotice(null);
   if(!loaded||(mode==='create'&&roster.length!==0)||(mode==='reset'&&!roster.some(m=>m.user_id===selected))){setError('blocked');clearMod();return;}
   if(mode==='create'&&((email.trim()!==''&&!validEmail(email.trim()))||displayName.trim().length<2||displayName.trim().length>80)){setError('invalid');clearMod();return;}
   if(!ownerPassword||!strong(modPassword)||modPassword!==modConfirm){setError('match');clearMod();return;}
   setPending(mode);
 };
 async function execute(){
   const action=pending;
   if(!action||lock.current)return;
   lock.current=true;rosterVersion.current++;setBusy(action);setError(null);setNotice(null);
   // Secrets remain in local component state and transient request variables only.
   try{
     const client=getSupabaseClient();if(!client)throw new Error('Missing client');
     if(action==='owner'){
       const original=await client.auth.getUser();
       const user=original.data.user;if(original.error||!user?.id||!user.email)throw new Error('No authenticated owner');
       const before=await client.rpc('verify_admin_status');
       if(before.error||!verified(before.data))throw new Error('Owner verification failed');
       const auth=await client.auth.signInWithPassword({email:user.email,password:current});
       if(auth.error||auth.data.user?.id!==user.id){
         if(!auth.error){await client.auth.signOut({scope:'local'}).catch(()=>undefined);onSignOut();}
         throw new Error('Reauthentication failed');
       }
       const after=await client.rpc('verify_admin_status');
       if(after.error||!verified(after.data)){
         await client.auth.signOut({scope:'local'}).catch(()=>undefined);
         onSignOut();
         throw new Error('Owner verification failed');
       }
       const result=await client.auth.updateUser({password:newPassword});
       if(result.error||result.data.user?.id!==user.id)throw new Error('Password update failed');
       if(alive.current){setNotice('owner');setPending(null);clearSecrets();}
       try{await client.auth.signOut({scope:'global'});}finally{onSignOut();}
     }else{
       const body=action==='create'
         ?{action:'create',...(email.trim()?{email:email.trim().toLowerCase()}:{}),display_name:displayName.trim(),password:modPassword,owner_password:ownerPassword}
         :{action:'reset',user_id:selected,password:modPassword,owner_password:ownerPassword};
       const result=await client.functions.invoke('owner-moderator-account',{body});
       const response=result.data as {error?:unknown;ok?:boolean}|null;
       if(result.error||response?.error||response?.ok===false)throw new Error('Moderator account update failed');
       if(alive.current){setNotice(action);setPending(null);clearSecrets();if(action==='create'){setEmail('');setDisplayName('');}}
       try{
         const list=await client.rpc('owner_list_comment_moderators');
         if(list.error)throw list.error;
         const rows=parseList(list.data);
         if(alive.current){setRoster(rows);setLoaded(true);setSelected(rows[0]?.user_id??'');}
       }catch{if(alive.current){setLoaded(false);setRoster([]);setError('list');}}
     }
   }catch{
     if(alive.current){setError(action==='owner'?'owner':'moderator');setPending(null);}
   }finally{
     lock.current=false;
     if(alive.current){clearSecrets();setBusy(null);setPending(null);}
   }
 }
 const cancel=()=>{setPending(null);clearSecrets();};
 const startProfile=(moderator:Moderator)=>{
   setError(null);setNotice(null);setProfileTarget(moderator.user_id);setProfileName(moderator.display_name);setProfileAvatar(moderator.avatar_url??'');
 };
 async function saveProfile(){
   if(lock.current||!profileTarget)return;
   const name=profileName.trim(),avatar=profileAvatar.trim(),target=profileTarget;
   if(name.length<2||name.length>80||(avatar!==''&&!validAvatar(avatar))){setError('profile-invalid');setNotice(null);return;}
   if(!loaded||!roster.some(m=>m.user_id===target)){setError('profile');setNotice(null);return;}
   lock.current=true;rosterVersion.current++;setBusy('profile');setError(null);setNotice(null);
   try{
     const client=getSupabaseClient();if(!client)throw new Error('Missing client');
     const result=await client.rpc('owner_update_comment_moderator',{p_user_id:target,p_display_name:name,p_avatar_url:avatar||null});
     if(result.error)throw result.error;
     if(alive.current){
       setRoster(rows=>rows.map(m=>m.user_id===target?{...m,display_name:name,avatar_url:avatar||null}:m));
       setNotice('profile');setProfileTarget(null);setProfileName('');setProfileAvatar('');
     }
   }catch{if(alive.current)setError('profile');}
   finally{lock.current=false;if(alive.current)setBusy(null);}
 }
 const cancelProfile=()=>{setProfileTarget(null);setProfileName('');setProfileAvatar('');};
 const disabled=Boolean(busy||pending);
 const errors={match:t.match,invalid:t.invalid,owner:t.ownerError,moderator:t.modError,list:t.listError,blocked:t.blocked,'profile-invalid':pt.invalid,profile:pt.error};
 const notices={owner:t.done,create:t.successCreate,reset:t.successReset,profile:pt.success};
 const pass=(label:string,value:string,change:(v:string)=>void,autocomplete:'current-password'|'new-password')=>(
   <label className="block text-xs font-semibold">{label}<input type="password" value={value} onChange={e=>change(e.target.value)} className={field} autoComplete={autocomplete} maxLength={128} disabled={disabled}/></label>
 );
 return <section className="space-y-4" aria-label={t.title} data-testid="owner-account-settings">
   <header><h2 className="font-ea-display flex items-center gap-2 text-xl font-bold"><ShieldCheck size={21} className="text-[var(--accent)]"/>{t.title}</h2><p className="mt-1 text-sm text-[var(--text-muted)]">{t.subtitle}</p></header>
   {error&&<p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm text-red-600 dark:text-red-400">{errors[error]}</p>}
   {notice&&<p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm text-emerald-700 dark:text-emerald-400">{notices[notice]}</p>}
   <article className={glass+' space-y-3'}>
     <h3 className="flex items-center gap-2 text-sm font-bold"><LockKeyhole size={16} className="text-[var(--accent)]"/>{t.owner}</h3>
     <p className="text-xs leading-relaxed text-[var(--text-muted)]">{t.ownerDesc}</p>
     {pass(t.current,current,setCurrent,'current-password')}
     <div className="grid gap-3 sm:grid-cols-2">{pass(t.newPassword,newPassword,setNewPassword,'new-password')}{pass(t.repeat,confirmPassword,setConfirmPassword,'new-password')}</div>
     <p className="text-xs text-[var(--text-muted)]">{t.strength}</p>
     <button type="button" disabled={disabled} onClick={startOwner} className={button+' bg-[var(--accent-btn)] text-white'}><KeyRound size={14}/>{t.change}</button>
   </article>
   <article className={glass+' space-y-3'}>
     <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="flex items-center gap-2 text-sm font-bold"><UserPlus size={16} className="text-[var(--accent)]"/>{t.moderator}</h3><a className={button} href="/moderator" target="_blank" rel="noopener noreferrer">{t.login}</a></div>
     <p className="text-xs leading-relaxed text-[var(--text-muted)]">{t.modDesc}</p>
     <div className="rounded-xl border border-[var(--border-line)] p-3">
       <div className="flex items-center justify-between gap-2"><p className="text-xs font-bold">{t.roster}</p><button className={button} type="button" disabled={disabled} onClick={()=>void refresh()}><RefreshCw size={13}/>{t.refresh}</button></div>
       {busy==='list'?<p role="status" className="mt-2 flex items-center gap-2 text-xs"><Loader2 size={14} className="animate-spin"/>{t.loading}</p>:loaded&&roster.length===0?<p className="mt-2 text-xs text-[var(--text-muted)]">{t.none}</p>:roster.map(m=><div key={m.user_id} className="mt-3 flex flex-wrap items-center justify-between gap-2">
         <div className="flex min-w-0 items-center gap-3">
           {m.avatar_url&&validAvatar(m.avatar_url)?<img src={m.avatar_url} alt="" referrerPolicy="no-referrer" loading="lazy" decoding="async" className="h-10 w-10 shrink-0 rounded-full border border-[var(--border-line)] object-cover"/>:<span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--border-line)] bg-[var(--bg-muted)] text-sm font-bold text-[var(--accent)]">{m.display_name.charAt(0).toUpperCase()}</span>}
           <div className="min-w-0"><p className="break-words text-sm font-semibold">{m.display_name}</p><p className="break-all text-xs text-[var(--text-muted)]">{m.email.toLowerCase().endsWith('@example.invalid')?t.technicalAccount:m.email}</p></div>
         </div>
         <button type="button" disabled={disabled} className={button} onClick={()=>startProfile(m)}>{pt.edit}</button>
       </div>)}
       {profileTarget&&<div className="mt-3 space-y-3 rounded-xl border border-[var(--border-line)] p-3" aria-label={pt.title}>
         <h4 className="text-xs font-bold">{pt.title}</h4>
         <label className="block text-xs font-semibold">{t.name}<input type="text" value={profileName} onChange={e=>setProfileName(e.target.value)} autoComplete="off" maxLength={80} className={field} disabled={disabled}/></label>
         <label className="block text-xs font-semibold">{pt.avatar}<input type="url" value={profileAvatar} onChange={e=>setProfileAvatar(e.target.value)} autoComplete="off" maxLength={2048} className={field} disabled={disabled}/></label>
         <p className="text-xs text-[var(--text-muted)]">{pt.avatarHint}</p>
         <div className="flex flex-wrap gap-2">
           <button type="button" disabled={disabled||!roster.some(m=>m.user_id===profileTarget)} className={button+' bg-[var(--accent-btn)] text-white'} onClick={()=>void saveProfile()}>{busy==='profile'&&<Loader2 size={13} className="animate-spin"/>}{pt.save}</button>
           <button type="button" className={button} disabled={disabled} onClick={cancelProfile}>{t.cancel}</button>
         </div>
       </div>}
     </div>
     <div className="flex flex-wrap gap-2"><button type="button" className={button+(mode==='create'?' bg-[var(--accent-btn)] text-white':'')} aria-pressed={mode==='create'} disabled={disabled} onClick={()=>{clearMod();setMode('create');setError(null);}}>{t.create}</button><button type="button" className={button+(mode==='reset'?' bg-[var(--accent-btn)] text-white':'')} aria-pressed={mode==='reset'} disabled={disabled||roster.length===0} onClick={()=>{clearMod();setMode('reset');setError(null);}}>{t.reset}</button></div>
     {mode==='create'&&roster.length>0?<p className="rounded-xl border border-orange-500/30 p-3 text-xs text-[var(--text-muted)]">{t.limit}</p>:mode==='create'?<div className="grid gap-3 sm:grid-cols-2">
       <label className="text-xs font-semibold">{t.email}<input type="email" autoComplete="off" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} className={field} disabled={disabled||!loaded}/></label>
       <label className="text-xs font-semibold">{t.name}<input type="text" autoComplete="off" maxLength={80} value={displayName} onChange={e=>setDisplayName(e.target.value)} className={field} disabled={disabled||!loaded}/></label>
     </div>:<label className="text-xs font-semibold">{t.choose}<select value={selected} onChange={e=>setSelected(e.target.value)} disabled={disabled||!loaded} className={field}>{roster.map(m=><option key={m.user_id} value={m.user_id}>{m.display_name} · {m.email.toLowerCase().endsWith('@example.invalid')?t.technicalAccount:m.email}</option>)}</select></label>}
     {(mode==='reset'||roster.length===0)&&<>
       <div className="grid gap-3 sm:grid-cols-2">{pass(t.temporary,modPassword,setModPassword,'new-password')}{pass(t.repeat,modConfirm,setModConfirm,'new-password')}</div>
       {pass(t.current,ownerPassword,setOwnerPassword,'current-password')}
       <p className="text-xs text-[var(--text-muted)]">{t.strength}</p>
       <button type="button" className={button+' bg-[var(--accent-btn)] text-white'} disabled={disabled||!loaded||(mode==='create'&&roster.length>0)||(mode==='reset'&&roster.length===0)} onClick={startModerator}>{mode==='create'?t.create:t.reset}</button>
     </>}
   </article>
   {pending&&<div className="sticky bottom-2 z-20 rounded-xl border border-orange-500/40 bg-[var(--bg-page)] p-4 shadow-lg" role="group" aria-label={pending==='owner'?t.confirmOwner:pending==='create'?t.confirmCreate:t.confirmReset}>
     <p className="text-sm font-bold">{pending==='owner'?t.confirmOwner:pending==='create'?t.confirmCreate:t.confirmReset}</p>
     {pending==='create'&&<p className="mt-1 break-all text-xs">{displayName.trim()} · {email.trim()||t.technicalAccount}</p>}
     {pending==='reset'&&<p className="mt-1 break-all text-xs">{roster.find(m=>m.user_id===selected)?.display_name}</p>}
     <div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={busy!==null} className={button+' bg-[var(--accent-btn)] text-white'} onClick={()=>void execute()}>{busy&&<Loader2 size={14} className="animate-spin"/>}{t.confirm}</button><button className={button} type="button" disabled={busy!==null} onClick={cancel}>{t.cancel}</button></div>
   </div>}
   <div className="space-y-1">
     <h3 className="text-sm font-bold">{pt.removeTitle}</h3>
     <p className="text-xs leading-relaxed text-[var(--text-muted)]">{pt.removeDesc}</p>
     <ModeratorManager/>
   </div>
   <ModeratorShortcutSettings/>
   {pinClient&&<StudioPinSettings client={pinClient} role="owner" onSignOut={onSignOut}/>}
   <p className="text-xs leading-relaxed text-[var(--text-muted)]">{t.security}</p>
 </section>;
}
