// Only the two published journal articles may be fetched. No caller-supplied URL.
const ARTICLES = Object.freeze({
  '7558': [
    'https://e-jurnal.pnl.ac.id/polimesin/article/download/7558/5776',
    'https://e-jurnal.pnl.ac.id/polimesin/article/viewFile/7558/5776',
  ],
  '6709': [
    'https://jurnal.polines.ac.id/index.php/rekayasa/article/download/6709/110049/123899',
  ],
});
const MAX_BYTES = 4_000_000;
async function readVerifiedPdf(source) {
  const upstream = await fetch(source,{redirect:'error',headers:{accept:'application/pdf,*/*;q=0.5','user-agent':'Mozilla/5.0 (compatible; PortfolioReader/1.0)'},signal:AbortSignal.timeout(6500)});
  if (!upstream.ok || !upstream.body) throw new Error('Upstream unavailable');
  if (Number(upstream.headers.get('content-length') || 0) > MAX_BYTES) throw new Error('PDF too large');
  const reader = upstream.body.getReader();
  const chunks = []; let size = 0;
  for (;;) {
    const {done,value} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) { await reader.cancel(); throw new Error('PDF too large'); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk,offset); offset += chunk.byteLength; }
  if (new TextDecoder().decode(bytes.subarray(0,5)) !== '%PDF-') throw new Error('Not PDF');
  return bytes;
}
export default async function handler(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed',{status:405});
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!Object.prototype.hasOwnProperty.call(ARTICLES,id)) return new Response('Article not found',{status:404});
  for (const source of ARTICLES[id]) {
    try {
      const bytes = await readVerifiedPdf(source);
      return new Response(request.method==='HEAD'?null:bytes,{headers:{
        'content-type':'application/pdf',
        'content-disposition':'inline; filename="journal-'+id+'.pdf"',
        'cache-control':'public, max-age=3600, s-maxage=86400',
        'x-content-type-options':'nosniff',
        'content-length':String(bytes.byteLength),
      }});
    } catch { /* try only the next verified publisher PDF URL */ }
  }
  return new Response('Original PDF unavailable',{status:502,headers:{'content-type':'text/plain; charset=utf-8','cache-control':'no-store'}});
}
