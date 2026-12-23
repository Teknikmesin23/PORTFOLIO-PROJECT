import React, { useEffect, useRef, useState } from 'react';
import { CERITAKU_SIGNATURE_URL } from '../../data/ceritakuBook';
import './contract-signature-pad.css';

type SignatureSource = 'draw' | 'upload' | 'link' | 'book';
type Props = { role: 'owner' | 'moderator'; value: string | null; onChange: (data: string | null, source?: SignatureSource) => void; disabled?: boolean };
type Crop = { left: number; right: number; top: number; bottom: number };
const EMPTY_CROP: Crop = { left: 0, right: 0, top: 0, bottom: 0 };
const WIDTH = 640, HEIGHT = 240, MAX_SOURCE = 8 * 1024 * 1024, MAX_DATA = 200000;
const ALLOWED = new Set(['image/png', 'image/jpeg', 'image/webp']);
const isPng = (v: unknown): v is string => typeof v === 'string' && v.length <= MAX_DATA && /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(v);

function encode(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Kanvas tidak tersedia.');
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let dark = 0;
  for (let i = 0; i < data.length; i += 4) {
    // Reject transparent, nearly white, or visually empty signatures.
    if (data[i + 3] > 45 && Math.min(data[i], data[i + 1], data[i + 2]) < 205) dark++;
  }
  if (dark < 12) throw new Error('Tambahkan goresan tanda tangan yang terlihat.');
  let url = canvas.toDataURL('image/png');
  let source = canvas;
  while (url.length > MAX_DATA && source.width > 240) {
    const out = document.createElement('canvas');
    out.width = Math.floor(source.width * .8);
    out.height = Math.floor(source.height * .8);
    out.getContext('2d')!.drawImage(source, 0, 0, out.width, out.height);
    source = out;
    url = source.toDataURL('image/png');
  }
  if (!isPng(url)) throw new Error('Gambar terlalu besar. Pangkas lebih rapat atau gunakan tanda tangan sederhana.');
  return url;
}

async function rasterFromBlob(blob: Blob) {
  if (!ALLOWED.has(blob.type) || !blob.size || blob.size > MAX_SOURCE) throw new Error('Gunakan PNG, JPG, atau WebP hingga 8 MB.');
  const bitmap = await createImageBitmap(blob);
  try {
    if (!bitmap.width || !bitmap.height || bitmap.width * bitmap.height > 32_000_000) throw new Error('Resolusi gambar terlalu besar.');
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally { bitmap.close(); }
}

async function fetchRaster(url: string, signal: AbortSignal) {
  const response = await fetch(url, { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', cache: 'no-store', signal });
  const mime = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!response.ok || !ALLOWED.has(mime) || Number(response.headers.get('content-length')) > MAX_SOURCE || !response.body) throw new Error('Tautan gambar tidak dapat digunakan. Unduh gambar lalu unggah dari perangkat.');
  const reader = response.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let bytes = 0;
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      bytes += part.value.length;
      if (bytes > MAX_SOURCE) throw new Error('Ukuran gambar melebihi 8 MB.');
      chunks.push(new Uint8Array(part.value));
    }
  } finally { await reader.cancel().catch(() => {}); }
  return rasterFromBlob(new Blob(chunks, { type: mime }));
}

function renderCrop(source: HTMLCanvasElement, crop: Crop, target: HTMLCanvasElement) {
  const x = source.width * crop.left / 100, y = source.height * crop.top / 100;
  const w = source.width * (100 - crop.left - crop.right) / 100, h = source.height * (100 - crop.top - crop.bottom) / 100;
  const ctx = target.getContext('2d')!;
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  const scale = Math.min(WIDTH / w, HEIGHT / h);
  ctx.drawImage(source, x, y, w, h, (WIDTH - w * scale) / 2, (HEIGHT - h * scale) / 2, w * scale, h * scale);
}

export default function ContractSignaturePad({ role, value, onChange, disabled = false }: Props) {
  const pad = useRef<HTMLCanvasElement>(null), source = useRef<HTMLCanvasElement | null>(null);
  const active = useRef<number | null>(null), last = useRef<{x:number;y:number} | null>(null), request = useRef<AbortController | null>(null), generation = useRef(0);
  const [signatureSource, setSignatureSource] = useState<SignatureSource>('draw');
  const [mode, setMode] = useState<'draw' | 'image'>('draw');
  const [crop, setCrop] = useState<Crop>(EMPTY_CROP);
  const [loaded, setLoaded] = useState(false), [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string | null>(null), [error, setError] = useState('');
  const [remote, setRemote] = useState('');
  const cancelImport = () => { generation.current++; request.current?.abort(); request.current = null; setBusy(false); };
  useEffect(() => () => { generation.current++; request.current?.abort(); source.current = null; }, []);
  useEffect(() => { if (disabled) { generation.current++; request.current?.abort(); setBusy(false); active.current = null; last.current = null; setPreview(null); } }, [disabled]);
  useEffect(() => { if (mode === 'image' && source.current && pad.current) renderCrop(source.current, crop, pad.current); }, [mode, loaded, crop]);

  const clear = () => {
    cancelImport(); active.current = null; last.current = null; source.current = null;
    setLoaded(false); setCrop(EMPTY_CROP); setPreview(null); setError('');
    pad.current?.getContext('2d')?.clearRect(0, 0, WIDTH, HEIGHT);
  };
  const selectMode = (next: 'draw' | 'image') => { if (disabled || next === mode) return; clear(); setMode(next); if (next === 'draw') setSignatureSource('draw'); };
  const coordinates = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: Math.max(0, Math.min(WIDTH, (e.clientX - rect.left) * WIDTH / rect.width)), y: Math.max(0, Math.min(HEIGHT, (e.clientY - rect.top) * HEIGHT / rect.height)) };
  };
  const pointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled || mode !== 'draw' || active.current !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const ctx = e.currentTarget.getContext('2d'); if (!ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId); active.current = e.pointerId;
    const p = coordinates(e); last.current = p;
    ctx.fillStyle = '#161e2b'; ctx.beginPath(); ctx.arc(p.x,p.y,1.8,0,Math.PI*2); ctx.fill();
    setPreview(null); setError('');
  };
  const pointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled || mode !== 'draw' || active.current !== e.pointerId || !last.current) return;
    const ctx = e.currentTarget.getContext('2d'); if (!ctx) return;
    const p = coordinates(e); ctx.strokeStyle = '#161e2b'; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(last.current.x,last.current.y); ctx.lineTo(p.x,p.y); ctx.stroke(); last.current = p;
  };
  const pointerEnd = (e: React.PointerEvent<HTMLCanvasElement>) => { if (active.current === e.pointerId) { active.current = null; last.current = null; } };
  const load = async (job: (signal: AbortSignal) => Promise<HTMLCanvasElement>, kind: SignatureSource) => {
    if (disabled) return;
    clear(); setMode('image');
    const id = ++generation.current; const controller = new AbortController(); request.current = controller;
    setBusy(true);
    try {
      const image = await job(controller.signal);
      if (generation.current !== id || controller.signal.aborted) return;
      source.current = image; setSignatureSource(kind); setLoaded(true); setCrop({...EMPTY_CROP});
    } catch (err) {
      if (generation.current === id && !controller.signal.aborted) setError(err instanceof Error ? err.message : 'Tidak dapat membuka gambar.');
    } finally { if (generation.current === id) { setBusy(false); request.current = null; } }
  };
  const importRemote = () => {
    try {
      const raw = remote.trim();
      const url = new URL(raw);
      if (url.protocol !== 'https:' || url.username || url.password || raw.length > 2048 || /\s/.test(raw)) throw new Error();
      void load(signal => fetchRaster(url.href, signal), 'link'); setRemote('');
    } catch { setError('Masukkan URL gambar HTTPS yang valid, tanpa kredensial.'); }
  };
  const inspect = () => {
    try { if (!pad.current || (mode === 'image' && !loaded) || active.current !== null || busy || disabled) return; setPreview(encode(pad.current)); setError(''); }
    catch (err) { setError(err instanceof Error ? err.message : 'Tanda tangan belum valid.'); setPreview(null); }
  };
  return <section className="contract-signature-pad" aria-label="Tanda tangan kontrak">
    <header><div><span className="contract-signature-pad-kicker">TANDA TANGAN DIGITAL</span><h4>{role === 'owner' ? 'Pemilik' : 'Moderator'}</h4></div><span className="contract-signature-pad-status">{isPng(value) ? 'Draf tersimpan' : 'Belum dipilih'}</span></header>
    <p>Gambar atau unggah tanda tangan Anda sendiri, lalu periksa pratinjau sebelum memasukkannya ke draf. Ini bukan persetujuan kontrak.</p>
    {isPng(value) && <div className="contract-signature-pad-confirmed"><img src={value} alt="Tanda tangan draf saat ini" /><button type="button" disabled={disabled} onClick={() => { clear(); onChange(null); }}>Hapus draf</button></div>}
    <div className="contract-signature-pad-tabs">
      <button type="button" disabled={disabled} aria-pressed={mode === 'draw'} onClick={() => selectMode('draw')}>Gambar tangan</button>
      <button type="button" disabled={disabled} aria-pressed={mode === 'image'} onClick={() => selectMode('image')}>Unggah & pangkas</button>
    </div>
    {mode === 'image' && <div className="contract-signature-pad-import">
      <label>Gambar dari perangkat<input type="file" accept="image/png,image/jpeg,image/webp" disabled={disabled || busy} onChange={e => { const file = e.currentTarget.files?.[0]; e.currentTarget.value = ''; if (file) void load(() => rasterFromBlob(file), 'upload'); }} /></label>
      <label>Tautan gambar HTTPS (opsional)<span className="contract-signature-pad-url"><input type="url" value={remote} disabled={disabled || busy} onChange={e => setRemote(e.target.value)} placeholder="https://…" /><button type="button" disabled={disabled || busy || !remote.trim()} onClick={importRemote}>Muat</button></span></label>
      <small>Host gambar dapat mengetahui permintaan jaringan Anda. Jangan masukkan tautan pribadi atau kredensial. Jika pemuatan diblokir, gunakan unggah berkas.</small>
      {role === 'owner' && <button type="button" disabled={disabled || busy} onClick={() => void load(signal => fetchRaster(CERITAKU_SIGNATURE_URL, signal), 'book')}>Impor tanda tangan buku saya ke editor</button>}
    </div>}
    <div className="contract-signature-pad-sheet">
      <canvas ref={pad} width={WIDTH} height={HEIGHT} aria-label={mode === 'draw' ? 'Kanvas gambar tanda tangan' : 'Kanvas pratinjau pangkasan'} className={mode === 'draw' && !disabled ? 'contract-signature-pad-draw' : ''} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd} />
      {mode === 'draw' && <span aria-hidden="true">Tanda tangan di sini</span>}
      {busy && <span role="status">Memuat gambar…</span>}
    </div>
    {mode === 'image' && loaded && <fieldset className="contract-signature-pad-crop"><legend>Pangkas tepi gambar</legend>{([['left','Kiri'],['right','Kanan'],['top','Atas'],['bottom','Bawah']] as const).map(([key,label]) => <label key={key}>{label} · {crop[key]}%<input type="range" min="0" max="45" value={crop[key]} disabled={disabled} onChange={e => { const next = Number(e.target.value); setCrop(c => ({...c,[key]:next})); setPreview(null); setError(''); }} /></label>)}</fieldset>}
    <div className="contract-signature-pad-actions"><button type="button" disabled={disabled} onClick={clear}>Bersihkan / ulangi</button><button type="button" disabled={disabled || busy || (mode === 'image' && !loaded)} onClick={inspect}>Periksa pratinjau</button></div>
    {error && <p role="alert" className="contract-signature-pad-error">{error}</p>}
    {preview && <div className="contract-signature-pad-preview"><h5>Pratinjau akhir</h5><img src={preview} alt="Pratinjau tanda tangan yang akan dimasukkan" /><div className="contract-signature-pad-actions"><button type="button" disabled={disabled} onClick={() => setPreview(null)}>Edit lagi</button><button type="button" disabled={disabled} onClick={() => { if (isPng(preview)) { onChange(preview, mode === 'draw' ? 'draw' : signatureSource); clear(); } }}>Gunakan di draf</button></div><small>Tindakan ini hanya menetapkan gambar draf, bukan menandatangani atau mengirim kontrak.</small></div>}
  </section>;
}
