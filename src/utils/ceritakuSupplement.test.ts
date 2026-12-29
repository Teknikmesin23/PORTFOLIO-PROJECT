import test from 'node:test';
import assert from 'node:assert/strict';
import { getBookChapters } from '../data/ceritakuLanguages';
import { CERITAKU_SUPPLEMENT, CERITAKU_ORIGINAL_ADDITIONS, CERITAKU_SUPPLEMENT_KEY_PASSAGES } from '../data/ceritakuSupplement';
import { CERITAKU_CHAPTERS } from '../data/ceritakuBook';
import { paginateBook } from '../components/BookReaderPage';
const normalize = (s:string) => s.replace(/\s+/g,' ').trim();

test('original order and distinct additional sections are preserved',()=>{
 const old=['persembahan','kata-pengantar','daftar-isi','prolog',...Array.from({length:12},(_,i)=>'bab-'+(i+1)),'epilog','doa','catatan-penulis','sampul-belakang'];
 const added=new Set(CERITAKU_SUPPLEMENT.map(c=>c.slug));
 assert.equal(added.size,29);
 assert.deepEqual(CERITAKU_CHAPTERS.filter(c=>!added.has(c.slug)).map(c=>c.slug),old);
 assert.equal(new Set(CERITAKU_CHAPTERS.map(c=>c.slug)).size,49);
 CERITAKU_CHAPTERS.forEach((c,i)=>assert.equal(c.order,i));
});
test('both languages have matching structure and accurate contents',()=>{
 const id=getBookChapters('id'),en=getBookChapters('en');
 assert.deepEqual(id.map(c=>c.slug),en.map(c=>c.slug));
 for(const chapters of [id,en]){
  assert.equal(chapters.length,49);
  assert.deepEqual(chapters.find(c=>c.slug==='daftar-isi')!.paragraphs.map(p=>p.kind==='text'?p.text:''),chapters.map(c=>c.label===c.title?c.title:c.label+': '+c.title));
  for(const c of chapters)assert.ok(c.paragraphs.length);
 }
 id.forEach((c,i)=>assert.equal(c.paragraphs.length,en[i].paragraphs.length));
});
test('four prose additions and all original bilingual passages match source',()=>{
 for(const [i,lang] of (['id','en'] as const).entries()){
  const chapters=getBookChapters(lang);
  for(const [slug,addition] of Object.entries(CERITAKU_ORIGINAL_ADDITIONS)){
   const p=chapters.find(c=>c.slug===slug)!.paragraphs[addition.after+1];
   assert.ok(p.kind==='text'&&p.text===addition[lang]);
  }
  for(const [slug,quote] of Object.entries(CERITAKU_SUPPLEMENT_KEY_PASSAGES)) assert.ok(chapters.find(c=>c.slug===slug)?.paragraphs.some(p=>p.kind==='text'&&p.text.includes(quote[i])),slug);
 }
});
test('pagination preserves the full text, chapter starts, and common header heights',()=>{
 for(const lang of ['id','en'] as const){
  const chapters=getBookChapters(lang);
  for(const [width,height,spread] of [[1440,900,true],[1280,720,true],[1024,768,false],[390,844,false],[360,740,false]] as const){
   const pages=paginateBook(chapters,spread,false,width<380,height,width,lang);
   assert.deepEqual(pages.map(p=>p.pageNumber),pages.map((_,i)=>i+1));
   const openings=pages.filter(p=>p.kind==='chapter'&&p.isChapterStart);
   assert.equal(openings.length,49);assert.equal(new Set(openings.map(p=>p.headerGridLines)).size,1);
   for(const c of chapters){
    const leaves=pages.filter(p=>p.kind==='chapter'&&p.chapterSlug===c.slug);
    assert.ok(leaves[0]?.isChapterStart);
    assert.equal(normalize(leaves.flatMap(p=>p.blocks).filter(p=>p.kind!=='signature-space').map(p=>p.text).join(' ')),normalize(c.paragraphs.filter(p=>p.kind!=='signature-space').map(p=>p.text).join(' ')),c.slug);
    if(c.slug==='refleksi-tahunan') for(const leaf of leaves){const last=leaf.blocks.at(-1);assert.ok(!(last?.kind==='text'&&/^\d{4}$/.test(last.text)));}
   }
  }
 }
});
test('measured folios retain one shared header height and all words',()=>{
 for(const lang of ['id','en'] as const)for(const [w,h] of [[365,580],[320,420],[440,610]] as const){
  const chapters=getBookChapters(lang), pages=paginateBook(chapters,true,false,false,900,1440,lang,{width:w,height:h,fontSize:15.4});
  const opens=pages.filter(p=>p.kind==='chapter'&&p.isChapterStart);
  assert.equal(opens.length,49);assert.equal(new Set(opens.map(p=>p.headerGridLines)).size,1);
  for(const c of chapters)assert.equal(normalize(pages.filter(p=>p.kind==='chapter'&&p.chapterSlug===c.slug).flatMap(p=>p.blocks).filter(b=>b.kind!=='signature-space').map(b=>b.text).join(' ')),normalize(c.paragraphs.filter(b=>b.kind!=='signature-space').map(b=>b.text).join(' ')),c.slug);
 }
});
test('contents folios match the actual chapter starts in both languages', async()=>{
 const {buildTocPageNumbers}=await import('../components/BookReaderPage');
 for(const l of ['id','en'] as const)for(const [w,h] of [[365,580],[320,420],[440,610]] as const){
  const c=getBookChapters(l),p=paginateBook(c,true,false,false,900,1440,l,{width:w,height:h,fontSize:15.4});
  const map=buildTocPageNumbers(c,p);assert.equal(map.size,49);
  let previous=0;
  for(const chapter of c){
   const text=chapter.label===chapter.title?chapter.title:chapter.label+': '+chapter.title;
   const current=map.get(text)!;assert.ok(current>previous);previous=current;
   assert.equal(p[current-1].chapterSlug,chapter.slug);assert.equal(p[current-1].isChapterStart,true);
  }
 }
});

test('chapter links and bookmarks resolve their saved folio in both editions', async () => {
 const {parseBookLocation,resolveBookPage}=await import('../components/BookReaderPage');
 assert.deepEqual(parseBookLocation('#bab-5~2'),{slug:'bab-5',offset:2});
 assert.deepEqual(parseBookLocation('bab-5'),{slug:'bab-5',offset:0});
 assert.deepEqual(parseBookLocation('bab-5~bad'),{slug:'bab-5',offset:0});
 for(const lang of ['id','en'] as const) {
  const chapters=getBookChapters(lang), pages=paginateBook(chapters,true,false,false,900,1440,lang);
  for(const chapter of chapters) {
   const leaves=pages.flatMap((p,i)=>p.kind==='chapter'&&p.chapterSlug===chapter.slug?[i]:[]);
   for(const offset of [0,1,2,999]) {
    const target=leaves[Math.min(offset,leaves.length-1)];
    assert.equal(resolveBookPage(pages,chapter.slug,false,offset),target);
    assert.equal(resolveBookPage(pages,chapter.slug,true,offset),target-target%2);
   }
  }
 }
});

test('verified-admin book edits remain localized and regenerate the contents', async () => {
 const {getManagedBookChapters}=await import('../data/ceritakuLanguages');
 const rows=[{group_key:'bookChapters',entry_id:'bab-5',status:'visible' as const,sort_order:null,sort_date:null,created:false,metadata:{},localized:{id:{title:'Judul Uji',paragraph_01:'Paragraf uji.'}}}];
 const id=getManagedBookChapters('id',rows), en=getManagedBookChapters('en',rows);
 assert.equal(id.find(c=>c.slug==='bab-5')?.title,'Judul Uji');
 const first=id.find(c=>c.slug==='bab-5')?.paragraphs[0];
 assert.equal(first?.kind==='text'&&first.text,'Paragraf uji.');
 assert.deepEqual(en,getBookChapters('en'));
 assert.ok(id.find(c=>c.slug==='daftar-isi')?.paragraphs.some(p=>p.kind==='text'&&p.text.includes('Judul Uji')));
 assert.equal(id.length,49);
 assert.equal(buildContents(id).size,49);
});
function buildContents(chapters: ReturnType<typeof getBookChapters>) {
 return new Set(chapters.find(c=>c.slug==='daftar-isi')?.paragraphs.map(p=>p.kind==='text'?p.text:''));
}

test('renamed book and subtitle stay consistent and every printed contents row links to its opener',async()=>{
 const {CERITAKU_BOOK_META}=await import('../data/ceritakuBook');
 const {BOOK_PORTFOLIO_COPY}=await import('../data/bookPortfolioCopy');
 const {getLocalizedBookMeta}=await import('../data/bookReaderTranslations');
 const {buildTocChapterTargets,resolveBookPage}=await import('../components/BookReaderPage');
 assert.equal(CERITAKU_BOOK_META.title,'Kisahku Belum Usai');
 assert.equal(CERITAKU_BOOK_META.subtitle,'Setelah Segalanya Berlalu');
 assert.equal(BOOK_PORTFOLIO_COPY.id.title,CERITAKU_BOOK_META.title);
 assert.equal(getLocalizedBookMeta('id').subtitle,CERITAKU_BOOK_META.subtitle);
 for(const lang of ['id','en'] as const) {
  const chapters=getBookChapters(lang),pages=paginateBook(chapters,true,false,false,900,1440,lang),targets=buildTocChapterTargets(chapters);
  assert.equal(targets.size,49);
  for(const block of chapters.find(c=>c.slug==='daftar-isi')!.paragraphs) if(block.kind==='text'){
    const slug=targets.get(block.text);assert.ok(slug);
    const index=resolveBookPage(pages,slug,false,0);
    assert.equal(pages[index].chapterSlug,slug);assert.equal(pages[index].isChapterStart,true);
  }
 }
});

test('four approved reflections are integrated in order with bilingual scripture groups',()=>{
 const slugs=['seni-memulai-kembali','rumah-bagi-diri','iman-dan-ambisi','doa-harapan-2027'];
 for(const lang of ['id','en'] as const){
  const chapters=getBookChapters(lang);
  for(const slug of slugs) assert.ok(chapters.find(c=>c.slug===slug),slug);
  assert.equal(chapters.find(c=>c.slug===slugs[0])?.order,chapters.find(c=>c.slug==='memaafkan-diri')!.order+1);
  assert.equal(chapters.find(c=>c.slug===slugs[1])?.order,chapters.find(c=>c.slug===slugs[0])!.order+1);
  assert.equal(chapters.find(c=>c.slug===slugs[2])?.order,chapters.find(c=>c.slug==='kata-yang-kupegang')!.order+1);
  assert.equal(chapters.find(c=>c.slug===slugs[3])?.order,chapters.find(c=>c.slug==='impian-belum-terwujud')!.order+1);
  const groups=chapters.flatMap(c=>c.paragraphs.flatMap((block,i)=>
   block.kind==='text'&&/^[\u0600-\u06ff\s]+$/u.test(block.text)?[{arabic:block,latin:c.paragraphs[i+1],meaning:c.paragraphs[i+2]}]:[]));
  assert.equal(groups.length,12);
  let explicitMeaningCount=0;
  for(const group of groups){
   assert.ok(group.latin?.kind==='text'&&group.latin.text.startsWith(lang==='id'?'Latin:':'Transliteration:'));
   if(group.meaning?.kind==='text'&&group.meaning.text.startsWith(lang==='id'?'Makna:':'Meaning:')){
    assert.equal(group.latin.italic,true);
    explicitMeaningCount++;
   }
  }
  assert.equal(explicitMeaningCount,5);
 }
});
test('Quran quotations stay with their transliteration and meaning at normal reading sizes', () => {
 for (const lang of ['id','en'] as const) for (const [width,height] of [[365,580],[440,610]] as const) {
  const chapters=getBookChapters(lang);
  const explicitMeaning=new Set(chapters.flatMap(c=>c.paragraphs.flatMap((b,i)=>b.kind==='text'&&/^[\u0600-\u06ff\s]+$/u.test(b.text)&&c.paragraphs[i+2]?.kind==='text'&&/^(Makna:|Meaning:)/.test(c.paragraphs[i+2].text)?[b.text]:[])));
  assert.equal(explicitMeaning.size,5);
  const pages=paginateBook(chapters,true,false,false,900,1440,lang,{width,height,fontSize:15.4});
  let count=0, meaningCount=0;
  for(const page of pages) page.blocks.forEach((block,i)=>{
   if(block.kind!=='text'||!(/^[\u0600-\u06ff\s]+$/u.test(block.text)))return;
   const latin=page.blocks[i+1],meaning=page.blocks[i+2];
   assert.ok(latin?.kind==='text'&&/^(Latin:|Transliteration:)/.test(latin.text),page.chapterSlug);
   if(explicitMeaning.has(block.text)){
    assert.ok(meaning?.kind==='text'&&/^(Makna:|Meaning:)/.test(meaning.text),page.chapterSlug);
    meaningCount++;
   }
   count++;
  });
  assert.equal(count,12);
  assert.equal(meaningCount,5);
 }
});

test('mother’s name is spelled consistently in the dedication and closing prayer',()=>{
 for(const lang of ['id','en'] as const) {
  const chapters=getBookChapters(lang);
  const texts=chapters.flatMap(c=>c.paragraphs.flatMap(p=>p.kind==='text'?[p.text]:[]));
  assert.ok(texts.every(t=>!t.includes('Ika Sulistiani')));
  for(const slug of ['persembahan','doa']) {
   assert.ok(chapters.find(c=>c.slug===slug)?.paragraphs.some(p=>p.kind==='text'&&p.text.includes('Ika Sulistyani')),slug);
  }
 }
});
