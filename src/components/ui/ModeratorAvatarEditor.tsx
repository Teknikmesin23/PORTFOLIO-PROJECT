import {useEffect,useRef,useState} from 'react';
import {ImagePlus,Link2,Trash2,Loader2,CheckCircle2} from 'lucide-react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {useLocale} from '@/src/context/PreferencesContext';
import {AVATAR_DATA_URL_MAX_LENGTH,processAvatarImageFile,getAuthorInitials} from '@/src/utils/comments';
import './studio-account-settings.css';

const texts={
 en:['Profile photo','Upload photo','Image link','Remove photo','Choose a JPG, PNG, or WebP image. It is automatically center-cropped and resized.','The cropped preview will be public when you save.','HTTPS image URL','Could not process the image. Choose another supported image.','Photo ready','Processing…'],
 id:['Foto profil','Unggah foto','Link gambar','Hapus foto','Pilih JPG, PNG, atau WebP. Foto otomatis dipotong persegi dari tengah dan diperkecil.','Pratinjau hasil crop akan menjadi foto publik saat disimpan.','URL gambar HTTPS','Foto gagal diproses. Pilih gambar lain yang didukung.','Foto siap','Memproses…'],
 'zh-CN':['头像','上传图片','图片链接','删除头像','选择 JPG、PNG 或 WebP，图片将自动居中裁剪和调整大小。','保存后裁剪的头像将公开。','HTTPS 图片链接','无法处理图片，请选择其他图片。','图片已准备','处理中…'],
 ja:['プロフィール写真','写真をアップロード','画像リンク','写真を削除','JPG、PNG、WebP を選択すると中央を自動で切り抜きます。','保存すると切り抜いた写真が公開されます。','HTTPS 画像 URL','画像を処理できません。別の画像を選択してください。','写真の準備完了','処理中…'],
 ko:['프로필 사진','사진 업로드','이미지 링크','사진 제거','JPG, PNG 또는 WebP를 선택하면 가운데를 자동으로 잘라내고 크기를 조정합니다.','저장 시 잘라낸 사진이 공개됩니다.','HTTPS 이미지 URL','이미지를 처리하지 못했습니다. 다른 이미지를 선택하세요.','사진 준비 완료','처리 중…'],
 ru:['Фото профиля','Загрузить фото','Ссылка на изображение','Удалить фото','Выберите JPG, PNG или WebP. Фото автоматически обрезается по центру.','После сохранения фото станет публичным.','HTTPS-ссылка на изображение','Не удалось обработать изображение. Выберите другое.','Фото готово','Обработка…']
} as const;
const photoPattern=/^data:image\/(jpeg|webp|png);base64,([A-Za-z0-9+/]+={0,2})$/;
const validLocal=(v:string)=>v.length<=AVATAR_DATA_URL_MAX_LENGTH&&photoPattern.test(v);
export function validAvatarDraft(v:string):boolean{
 if(!v)return true;
 if(validLocal(v))return true;
 if(v.length>2048||/[\s<>"']/u.test(v))return false;
 try{const p=new URL(v);return p.protocol==='https:'&&!!p.hostname&&!p.username&&!p.password;}catch{return false;}
}
export async function resolveModeratorAvatar(client:SupabaseClient,value:string):Promise<string|null>{
 const v=value.trim();if(!v)return null;
 if(!validAvatarDraft(v))throw Error('Invalid profile photo.');
 if(!validLocal(v))return v;
 const match=photoPattern.exec(v);if(!match)throw Error('Invalid profile photo.');
 const type=match[1],raw=atob(match[2]),bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 const extension=type==='jpeg'?'jpg':type;
 const path='studio/'+crypto.randomUUID()+'.'+extension;
 const blob=new Blob([bytes],{type:'image/'+type});
 const {error}=await client.storage.from('comment-avatars').upload(path,blob,{contentType:blob.type,cacheControl:'31536000',upsert:false});
 if(error)throw Error('Profile photo upload failed. Please try again.');
 const {data}=client.storage.from('comment-avatars').getPublicUrl(path);
 if(!data?.publicUrl||!validAvatarDraft(data.publicUrl)||!data.publicUrl.startsWith('https://'))throw Error('Profile photo URL unavailable.');
 return data.publicUrl;
}
export default function ModeratorAvatarEditor({name,value,onChange,onProcessing,disabled=false}:{name:string;value:string;onChange:(v:string)=>void;onProcessing:(v:boolean)=>void;disabled?:boolean}){
 const {language}=useLocale(),t=texts[language]||texts.en;
 const [mode,setMode]=useState<'file'|'url'>('file'),[processing,setProcessing]=useState(false),[failed,setFailed]=useState(false),[error,setError]=useState('');
 const fileRef=useRef<HTMLInputElement>(null),sequence=useRef(0);
 useEffect(()=>{setFailed(false);},[value]);
 useEffect(()=>()=>{sequence.current++;onProcessing(false);},[]);
 const selectFile=async(file:File|undefined)=>{if(!file||disabled)return;const id=++sequence.current;setError('');setProcessing(true);onProcessing(true);
  try{const cropped=await processAvatarImageFile(file);if(!validLocal(cropped))throw Error();if(id===sequence.current){onChange(cropped);setMode('file');}}
  catch{if(id===sequence.current)setError(t[7]);}
  finally{if(id===sequence.current){setProcessing(false);onProcessing(false);if(fileRef.current)fileRef.current.value='';}}
 };
 const clear=()=>{sequence.current++;onChange('');setError('');setProcessing(false);onProcessing(false);if(fileRef.current)fileRef.current.value='';};
 const src=value&&validAvatarDraft(value)?value:'';
 return <div className="studio-avatar-editor">
  <div className="studio-avatar-heading">{t[0]}</div>
  <div className="studio-avatar-layout">
   <div className="studio-avatar-preview">{src&&!failed?<img src={src} alt={t[0]} referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>:<span>{getAuthorInitials(name||'Moderator')}</span>}</div>
   <div className="studio-avatar-controls">
    <div className="studio-avatar-segments" role="group" aria-label={t[0]}><button type="button" disabled={disabled||processing} aria-pressed={mode==='file'} onClick={()=>setMode('file')}><ImagePlus size={15}/>{t[1]}</button><button type="button" disabled={disabled||processing} aria-pressed={mode==='url'} onClick={()=>setMode('url')}><Link2 size={15}/>{t[2]}</button></div>
    {mode==='file'?<><input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" aria-label={t[1]} disabled={disabled||processing} onChange={e=>void selectFile(e.target.files?.[0])} className="studio-avatar-file"/><button type="button" className="studio-avatar-upload" disabled={disabled||processing} onClick={()=>fileRef.current?.click()}>{processing?<Loader2 size={15} className="animate-spin"/>:<ImagePlus size={15}/>} {processing?t[9]:t[1]}</button><small>{t[4]}</small></>:<label className="studio-avatar-url">{t[6]}<input type="url" value={value.startsWith('data:')?'':value} onChange={e=>{setError('');onChange(e.target.value);}} placeholder="https://" maxLength={2048} disabled={disabled||processing}/></label>}
    <div className="studio-avatar-meta">{validLocal(value)&&<span className="studio-avatar-ready"><CheckCircle2 size={13}/>{t[8]}</span>}{value&&<button type="button" className="studio-avatar-remove" onClick={clear} disabled={disabled||processing}><Trash2 size={13}/>{t[3]}</button>}</div>
   </div>
  </div>
  {error&&<p role="alert" className="studio-avatar-error">{error}</p>}
  <small className="studio-avatar-caption">{t[5]}</small>
 </div>;
}
