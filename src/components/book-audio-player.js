/* Manual-only audiobook controller. No audio, manifest, or cue requests on initial page load. */
const selector='[data-testid="book-reader-page"]';
const labels={
 id:{heading:'Audiobook',sub:'Kisahku Belum Usai',play:'Putar',pause:'Jeda',close:'Tutup pemutar',hide:'Sembunyikan pemutar',restore:'Pengaturan audiobook',stop:'Hentikan audiobook',transport:'Kontrol pemutaran audiobook',settings:'Kontrol audiobook',mode:'Mode audio',modeManual:'Baca manual',modeFollow:'Ikuti teks',modeListen:'Dengar saja',sectionPlay:'Putar audio',sectionPause:'Jeda audio',sectionResume:'Lanjutkan audio',info:'Info audiobook',followShort:'Ikuti teks',listenShort:'Dengar saja',speedShort:'Kecepatan',previous:'Bab sebelumnya',next:'Bab berikutnya',chapter:'Pilih bab',speed:'Kecepatan suara',follow:'Ikuti halaman dan kata',listen:'Dengarkan saja',loading:'Memuat audiobook…',ready:'Tekan Putar untuk mendengarkan.',ended:'Bacaan selesai.',error:'Audio belum siap. Coba kembali nanti.',changed:'Naskah berubah. Audio ini belum cocok dengan versi teks saat ini.',quote:'Kutipan',verse:'Tilawah Al-Qur’an',hadith:'Doa dari hadis',credits:'Kredit audio',meaning:'Makna',transliteration:'Latin',front:'Halaman judul'},
 en:{heading:'Audiobook',sub:'Kisahku Belum Usai',play:'Play',pause:'Pause',close:'Close player',hide:'Hide player',restore:'Audiobook settings',stop:'Stop audiobook',transport:'Audiobook playback controls',settings:'Audiobook controls',mode:'Audio mode',modeManual:'Manual reading',modeFollow:'Follow text',modeListen:'Listen only',sectionPlay:'Play audio',sectionPause:'Pause audio',sectionResume:'Resume audio',info:'Audiobook information',followShort:'Follow text',listenShort:'Listen only',speedShort:'Speed',previous:'Previous chapter',next:'Next chapter',chapter:'Choose chapter',speed:'Playback speed',follow:'Follow pages and words',listen:'Listen only',loading:'Loading audiobook…',ready:'Press Play to listen.',ended:'Narration finished.',error:'Audio is not ready. Please try later.',changed:'The text has changed. This audio is not matched to the current edition.',quote:'Quotation',verse:'Qur’an recitation',hadith:'Hadith supplication',credits:'Audio credits',meaning:'Meaning',transliteration:'Transliteration',front:'Title page'}
};
const chapterMenu={"id":[{"slug":"__title__","title":"Halaman judul"},{"slug":"persembahan","title":"Persembahan"},{"slug":"kata-pengantar","title":"Kata Pengantar"},{"slug":"daftar-isi","title":"Daftar Isi"},{"slug":"pesan-untuk-pembaca","title":"Sebelum Kamu Membaca"},{"slug":"refleksi-tahunan","title":"Setiap Tahun Memiliki Ceritanya"},{"slug":"prolog","title":"Ketika Pulang Bukan Lagi tentang Sebuah Tempat"},{"slug":"bab-1","title":"Gadis di Ruang Kelas Itu"},{"slug":"bab-2","title":"Ketika Waktu Mempertemukan Kami Kembali"},{"slug":"bab-3","title":"Pagi Ketika Duniaku Berubah"},{"slug":"bab-4","title":"Pintu yang Akhirnya Terbuka"},{"slug":"bab-5","title":"Sejauh Apa Aku Harus Pergi?"},{"slug":"bab-6","title":"Ketika Impian Datang Terlambat"},{"slug":"bab-7","title":"Harga dari Sebuah Ambisi"},{"slug":"bab-8","title":"Tiga Puluh Hari yang Mengajarkanku Kehidupan"},{"slug":"bab-9","title":"September dan Segala Sesuatu yang Pergi"},{"slug":"bab-10","title":"Di Kota yang Jauh dari Rumah"},{"slug":"bab-11","title":"Di Antara Terang dan Gelap"},{"slug":"bab-12","title":"Sebuah Rumah yang Kelak Ingin Kubangun"},{"slug":"epilog","title":"Kisahku Belum Usai"},{"slug":"kepada-ibu","title":"Hal yang Ingin Kusampaikan kepada Ibu"},{"slug":"yang-tak-terucap","title":"Hal yang Tidak Pernah Terucapkan"},{"slug":"perjuangan-yang-tak-terlihat","title":"Perjuangan yang Tidak Terlihat"},{"slug":"tak-semua-harus-dijelaskan","title":"Tidak Semua Hal Harus Dijelaskan"},{"slug":"impian-dan-kenyataan","title":"Di Antara Impian dan Kenyataan"},{"slug":"harga-menjadi-dewasa","title":"Harga Menjadi Dewasa"},{"slug":"berdamai-dengan-masa-lalu","title":"Berdamai dengan Masa Lalu"},{"slug":"pelajaran-kehidupan","title":"Pelajaran yang Diajarkan Kehidupan"},{"slug":"jika-waktu-berputar","title":"Jika Waktu Dapat Diulang"},{"slug":"memaafkan-diri","title":"Belajar Memaafkan Diri Sendiri"},{"slug":"seni-memulai-kembali","title":"Seni Memulai Kembali"},{"slug":"rumah-bagi-diri","title":"Belajar Menjadi Rumah bagi Diri Sendiri"},{"slug":"filosofi-hidup","title":"Cara Aku Memandang Kehidupan"},{"slug":"makna-keberhasilan","title":"Makna Keberhasilan Bagiku"},{"slug":"uang-dan-tanggung-jawab","title":"Uang, Kebebasan, dan Tanggung Jawab"},{"slug":"ambisi-dan-disiplin","title":"Ambisi, Disiplin, dan Pengorbanan"},{"slug":"janji-kepada-diri","title":"Janji kepada Diriku Sendiri"},{"slug":"kata-yang-kupegang","title":"Kata-Kata yang Kupegang"},{"slug":"iman-dan-ambisi","title":"Di Antara Keimanan dan Ambisi"},{"slug":"manifesto-2027","title":"Awal Baru di Tahun 2027"},{"slug":"visi-lima-tahun","title":"Visi Lima Tahun Mendatang"},{"slug":"impian-belum-terwujud","title":"Impian yang Belum Terwujud"},{"slug":"doa-harapan-2027","title":"Doa dan Harapan untuk 2027"},{"slug":"surat-diri-masa-lalu","title":"Surat untuk Diriku di Masa Lalu"},{"slug":"surat-diri-masa-depan","title":"Surat untuk Diriku di Masa Depan"},{"slug":"pesan-untuk-pejuang","title":"Untuk Mereka yang Masih Berjuang"},{"slug":"bab-belum-tertulis","title":"Bab-Bab yang Belum Tertulis"},{"slug":"doa","title":"Kepada-Mu, Tempat Segala Perjalanan Bermuara"},{"slug":"catatan-penulis","title":"Sebelum Halaman Ini Kututup"},{"slug":"sampul-belakang","title":"Kisahku Belum Usai"}],"en":[{"slug":"__title__","title":"Title page"},{"slug":"persembahan","title":"Dedication"},{"slug":"kata-pengantar","title":"Preface"},{"slug":"daftar-isi","title":"Table of Contents"},{"slug":"pesan-untuk-pembaca","title":"Before You Begin"},{"slug":"refleksi-tahunan","title":"Every Year Has Its Own Story"},{"slug":"prolog","title":"When Coming Home Is No Longer About a Place"},{"slug":"bab-1","title":"The Girl in That Classroom"},{"slug":"bab-2","title":"When Time Brought Us Together Again"},{"slug":"bab-3","title":"The Morning My World Changed"},{"slug":"bab-4","title":"The Door That Finally Opened"},{"slug":"bab-5","title":"How Far Must I Go?"},{"slug":"bab-6","title":"When Dreams Come Too Late"},{"slug":"bab-7","title":"The Price of Ambition"},{"slug":"bab-8","title":"Thirty Days That Taught Me About Life"},{"slug":"bab-9","title":"September and Everything That Went Away"},{"slug":"bab-10","title":"In a City Far from Home"},{"slug":"bab-11","title":"Between Light and Darkness"},{"slug":"bab-12","title":"A Home I Hope to Build Someday"},{"slug":"epilog","title":"My Story Is Not Over"},{"slug":"kepada-ibu","title":"Things I Wish I Could Tell My Mother"},{"slug":"yang-tak-terucap","title":"Things I Never Said"},{"slug":"perjuangan-yang-tak-terlihat","title":"The Battles No One Sees"},{"slug":"tak-semua-harus-dijelaskan","title":"Not Everything Needs to Be Explained"},{"slug":"impian-dan-kenyataan","title":"Between Dreams and Reality"},{"slug":"harga-menjadi-dewasa","title":"The Price of Growing Up"},{"slug":"berdamai-dengan-masa-lalu","title":"Making Peace with the Past"},{"slug":"pelajaran-kehidupan","title":"Lessons Life Taught Me"},{"slug":"jika-waktu-berputar","title":"If I Could Turn Back Time"},{"slug":"memaafkan-diri","title":"Learning to Forgive Myself"},{"slug":"seni-memulai-kembali","title":"The Art of Starting Again"},{"slug":"rumah-bagi-diri","title":"Learning to Be My Own Home"},{"slug":"filosofi-hidup","title":"My Personal Philosophy"},{"slug":"makna-keberhasilan","title":"My Definition of Success"},{"slug":"uang-dan-tanggung-jawab","title":"Money, Freedom, and Responsibility"},{"slug":"ambisi-dan-disiplin","title":"Ambition, Discipline, and Sacrifice"},{"slug":"janji-kepada-diri","title":"Promises to Myself"},{"slug":"kata-yang-kupegang","title":"Words I Live By"},{"slug":"iman-dan-ambisi","title":"Between Faith and Ambition"},{"slug":"manifesto-2027","title":"A New Beginning in 2027"},{"slug":"visi-lima-tahun","title":"The Five-Year Vision"},{"slug":"impian-belum-terwujud","title":"Dreams Yet to Be Fulfilled"},{"slug":"doa-harapan-2027","title":"A Prayer and Hope for 2027"},{"slug":"surat-diri-masa-lalu","title":"A Letter to My Younger Self"},{"slug":"surat-diri-masa-depan","title":"A Letter to My Future Self"},{"slug":"pesan-untuk-pejuang","title":"A Message to Those Who Are Still Fighting"},{"slug":"bab-belum-tertulis","title":"The Unwritten Chapters"},{"slug":"doa","title":"To You, Where Every Journey Ends"},{"slug":"catatan-penulis","title":"Before I Close These Pages"},{"slug":"sampul-belakang","title":"My Story Is Not Over"}]};
function node(tag,attrs={},text=''){const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='class')e.className=v;else e.setAttribute(k,String(v))}if(text)e.textContent=text;return e}
function icon(button,name){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','15');svg.setAttribute('height','15');svg.setAttribute('aria-hidden','true');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.7');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');const paths={play:'M8 5.5 19 12 8 18.5Z',pause:'M8.5 6v12M15.5 6v12',prev:'M5.5 6v12M18 5.8 8.5 12l9.5 6.2Z',next:'M18.5 6v12M6 5.8 15.5 12 6 18.2Z',stop:'M7 7h10v10H7z',replay:'M4 11a8 8 0 1 1 2.4 6M4 5v6h6',minus:'M6 12h12',close:'m7 7 10 10M17 7 7 17',chevron:'m7 10 5 5 5-5',speed:'M4 18a9 9 0 1 1 16 0ZM12 13l4-5',info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 8v5m0-8h.01',contents:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01'};const path=document.createElementNS(ns,'path');path.setAttribute('d',paths[name]);if(name==='play'||name==='stop')path.setAttribute('fill','currentColor');svg.append(path);button.replaceChildren(svg)}
const norm=s=>(s||'').normalize('NFKD').toLocaleLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,'');
const pathOk=s=>typeof s==='string'&&s.startsWith('/book-audio/')&&!s.includes('..')&&!s.includes('?');
const format=s=>{s=Math.max(0,Math.floor(Number(s)||0));return s>=3600?Math.floor(s/3600)+':'+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0'):Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
let panel=null,audio=null,manifest=null,chapterList=[],chapter=null,currentCues=[],blocks={},root=null,lang='id',label=labels.id,raf=0,serial=0,cueIndex=-1,lastProgress=0,lastRepaint=0,playing=false,lastFollow=0,manualFollow=true,listenOnly=false,followIssued=false,manifestPromise=null,expectedChapter='',transitionUntil=0,restorePosition=0;
let control={},readyPromise=null,selectedByUser=false,headerObserver=null,seekFollowUntil=0;
function currentRoot(){return document.querySelector(selector)}
function updateToggle(open){const b=currentRoot()?.querySelector('[data-testid="book-audio-toggle"]');if(b){b.setAttribute('aria-expanded',String(open));b.dataset.audioPlaying=String(playing)}}
function clearMarks(){if(globalThis.CSS?.highlights)CSS.highlights.delete('book-audio-active-word');document.querySelectorAll('[data-book-audio-rectangle]').forEach(n=>n.remove());cueIndex=-1;}
function rangeAt(el,start,end){
 if(start<0||end<=start)return null;
 const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
 let n,offset=0,first,last,fi,li;
 while(n=walker.nextNode()){let len=n.nodeValue.length;if(!first&&start<offset+len){first=n;fi=start-offset;}if(end<=offset+len){last=n;li=end-offset;break;}offset+=len}
 if(!first||!last||fi<0||li<0)return null;
 const r=new Range();r.setStart(first,fi);r.setEnd(last,li);return r;
}
function visible(el){if(!el?.isConnected)return false;const rect=el.getBoundingClientRect();return rect.width>0&&rect.height>0&&!el.closest('[aria-hidden="true"]')&&getComputedStyle(el).visibility!=='hidden';}
function getRanges(cue){
 if(!root?.isConnected||root.dataset.bookAudioFlipping==='true')return [];
 const escaped=CSS.escape(cue.entryId);
 let candidates=[...root.querySelectorAll('[data-book-audio-entry="'+escaped+'"]')];
 const sig=cue.entryId.match(/^(.*:p\d+)-(dateLabel|authorName|closingLine|statusNote)$/);
 if(sig)candidates.push(...root.querySelectorAll('[data-book-audio-signature="'+CSS.escape(sig[1])+'"] [data-book-audio-signature-field="'+sig[2]+'"]'));
 const result=[];
 for(const el of candidates){if(!visible(el))continue;const offset=Number(el.dataset.bookAudioOffset||0);let start=cue.from-offset,end=cue.to-offset;const t=el.textContent||'';
  if(start>=0&&end<=t.length&&norm(t.slice(start,end))===norm(cue.word)){const range=rangeAt(el,start,end);if(range)result.push(range);continue}
  // TOC, decorative quotes and title-case headings can transform separators, never the source words.
  // Only fall back to an unambiguous matching word near the expected location.
  const target=norm(cue.word);
  if(!target)continue;
  const hits=[...t.matchAll(/\S+/gu)].filter(x=>norm(x[0])===target && Math.abs(x.index-start)<12);
  if(hits.length===1){const h=hits[0],range=rangeAt(el,h.index,h.index+h[0].length);if(range)result.push(range)}
 }
 return result;
}
function panelWord(cue){
 if(!control.now)return null;
 const text=blocks[cue.entryId];
 if(typeof text!=='string') {control.now.textContent='';return null}
 if(control.now.dataset.entry!==cue.entryId){control.now.textContent=text;control.now.dataset.entry=cue.entryId}
 const range=rangeAt(control.now,cue.from,cue.to);if(listenOnly&&range){const a=range.getBoundingClientRect(),b=control.now.getBoundingClientRect();if(a.top<b.top+4||a.bottom>b.bottom-4)control.now.scrollTop+=a.top-b.top-24}return range;
}
function paintRanges(ranges){
 if(globalThis.CSS?.highlights&&globalThis.Highlight){CSS.highlights.set('book-audio-active-word',new Highlight(...ranges));return}
 document.querySelectorAll('[data-book-audio-rectangle]').forEach(n=>n.remove());
 for(const r of ranges)for(const rect of r.getClientRects()){if(rect.width<1||rect.height<1)continue;const box=node('div',{'data-book-audio-rectangle':'1','aria-hidden':'true'});Object.assign(box.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});document.body.append(box)}
}
function follow(cue,ranges){
 if(!manualFollow||listenOnly||(!playing&&performance.now()>seekFollowUntil)||!root)return;
 if(root.dataset.bookAudioMode==='scroll'&&ranges.length){
  const r=ranges[0].getBoundingClientRect();
  const chrome=root.querySelector('[data-testid="book-audio-inline-mount"]')?.closest('header');const safeTop=Math.max(74,(chrome?.getBoundingClientRect().bottom||60)+14),safeBottom=Math.max(safeTop+36,window.innerHeight-76);
  if((r.top<safeTop||r.bottom>safeBottom)&&performance.now()-lastFollow>350){
   const el=ranges[0].startContainer.parentElement;const target=safeTop+(safeBottom-safeTop)*.35;const delta=r.top-target;let scroller=el;
   while(scroller&&scroller!==document.body){const ov=getComputedStyle(scroller).overflowY;if((ov==='auto'||ov==='scroll'||ov==='overlay')&&scroller.scrollHeight>scroller.clientHeight+2)break;scroller=scroller.parentElement}
   const behavior=matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';lastFollow=performance.now();if(scroller&&scroller!==document.body)scroller.scrollBy({top:delta,behavior});else window.scrollBy({top:delta,behavior});
  }return
 }
 if(!ranges.length&&root.dataset.bookAudioMode==='book'&&root.dataset.bookAudioFlipping!=='true'&&performance.now()-lastFollow>90){
  lastFollow=performance.now();followIssued=true;transitionUntil=performance.now()+1200;expectedChapter=chapter?.slug||'';
  dispatchEvent(new CustomEvent('book-audio:follow',{detail:{entryId:cue.entryId,offset:cue.from}}));
 }
}
function indexAt(time,cues){let lo=0,hi=cues.length-1,idx=-1;while(lo<=hi){const m=(lo+hi)>>1;if(cues[m].start<=time){idx=m;lo=m+1}else hi=m-1}return idx>=0&&time<cues[idx].end?idx:-1}
function update(time,force=false){
 if(!audio||!panel)return;
 const i=indexAt(time,currentCues);
 if(i!==cueIndex||force){
  let cue=currentCues[i];clearMarks();cueIndex=i;
  if(cue){let ranges=getRanges(cue);follow(cue,ranges);paintRanges(ranges);control.kind.textContent=label[cue.kind]||'';if((cue.kind==='verse'||cue.kind==='hadith')&&cue.reciter)control.kind.textContent+=' · '+cue.reciter;}
 }
 if(force||performance.now()-lastProgress>180){lastProgress=performance.now();const total=Number(audio.duration)||chapter?.duration||0;control.seek.max=Math.max(total,.01);control.seek.value=Math.min(time,total);const pct=Math.max(0,Math.min(100,time/Math.max(total,.01)*100))+'%';control.seek.style.setProperty('--ba-progress',pct);control.settings?.style.setProperty('--ba-progress',pct);control.elapsedCurrent.textContent=format(time);control.elapsedTotal.textContent=format(total);if(control.miniTime)control.miniTime.textContent=format(time)}
}
function cancelFrame(){if(raf)cancelAnimationFrame(raf);raf=0}
function tick(){if(!audio||audio.paused||!playing)return;update(audio.currentTime);if(cueIndex>=0&&root?.dataset.bookAudioFlipping!=='true'&&performance.now()-lastRepaint>100){lastRepaint=performance.now();update(audio.currentTime,true)}raf=requestAnimationFrame(tick)}
function renderCredits(sources=[]){
 if(!control.creditsList)return;
 const combined=[...(manifest?.credits||[]),...sources];const seen=new Set();
 control.creditsList.replaceChildren();
 for(const x of combined){const key=x.credit||x.reciter;if(!key||seen.has(key))continue;seen.add(key);const line=node('li');line.append(document.createTextNode(key+' · '));const license=node('a',{href:x.licenseUrl||'https://creativecommons.org/publicdomain/zero/1.0/',target:'_blank',rel:'noopener noreferrer'},x.license||'CC0');if(!/^https:\/\//.test(license.href))continue;line.append(license);if(x.sourcePage){const link=node('a',{href:x.sourcePage,target:'_blank',rel:'noopener noreferrer'},lang==='id'?' · Sumber':' · Source');if(/^https:\/\//.test(link.href))line.append(link)}if(x.edited)line.append(document.createTextNode(lang==='id'?' · Dikodekan ulang/dipotong bila diperlukan.':' · Re-encoded/excerpted as needed.'));control.creditsList.append(line)}
 control.credits.hidden=control.creditsList.children.length===0;
}
function status(text){if(control.status)control.status.textContent=text===label.ready?'':text;if(control.play&&text===label.error)control.play.title=text}
function syncSectionButtons(){if(!root)return;for(const b of root.querySelectorAll('[data-book-audio-section]')){const same=chapter?.slug===b.dataset.bookAudioSection;const active=!!(same&&playing);const text=active?label.sectionPause:same?label.sectionResume:label.sectionPlay;const iconName=active?'pause':'play';const lbl=b.querySelector('[data-book-audio-section-label]'),glyph=b.querySelector('[data-book-audio-section-icon]');if(lbl&&lbl.textContent!==text)lbl.textContent=text;if(glyph&&glyph.dataset.audioIcon!==iconName){icon(glyph,iconName);glyph.dataset.audioIcon=iconName;}if(b.getAttribute('aria-pressed')!==String(active))b.setAttribute('aria-pressed',String(active));const a=text+': '+(b.dataset.bookAudioTitle||'');if(b.getAttribute('aria-label')!==a)b.setAttribute('aria-label',a)}}
function setPlaying(p){playing=p;if(control.settings)control.settings.dataset.playing=String(p);updateToggle(!control.settings?.hidden);icon(control.play,p?'pause':'play');control.play.setAttribute('aria-label',p?label.pause:label.play);control.play.title=p?label.pause:label.play;control.play.setAttribute('aria-pressed',String(p));if(control.miniPlay){control.miniPlay.textContent=p?'Ⅱ':'▶';control.miniPlay.setAttribute('aria-label',p?label.pause:label.play);control.miniPlay.setAttribute('aria-pressed',String(p))}if(p){cancelFrame();raf=requestAnimationFrame(tick)}else{cancelFrame();clearMarks()}syncSectionButtons()}
function syncChapterTitle(){const items=chapterList.length?chapterList:chapterMenu[lang],index=items.findIndex(x=>x.slug===control.chapter?.value),c=items[index];if(control.chapterIndex)control.chapterIndex.textContent=index>=0?String(index+1).padStart(2,'0')+'/'+items.length:'';const title=c?(c.slug==='__title__'?label.front:c.title):label.chapter;if(control.chapterLabel){control.chapterLabel.textContent=title;control.chapterTrigger.setAttribute('aria-label',label.chapter+': '+title);for(const o of control.optionList.querySelectorAll('[data-book-audio-section]'))o.classList.toggle('is-current',o.dataset.bookAudioSection===control.chapter.value)}if(control.transportTitle)control.transportTitle.textContent=title}
function setPlayDisabled(value){if(control.play)control.play.disabled=value;if(control.miniPlay)control.miniPlay.disabled=value}
function setMinimized(value,focus=true,returnToContents=true){if(!panel)return;if(!value&&!chapter&&!selectedByUser){const active=root?.dataset.bookAudioIntro==='true'?'__title__':root?.dataset.bookAudioChapter;if(active&&chapterMenu[lang].some(c=>c.slug===active)){control.chapter.value=active;syncChapterTitle()}}control.settings.hidden=value;if(root)root.dataset.bookAudioSidebar=value?'closed':'open';if(value){control.closeDropdown?.(false);control.closeRate?.();control.info.open=false;if(returnToContents&&!matchMedia('(min-width:1024px)').matches){const toc=root?.querySelector('[data-testid=book-toc-mobile-toggle]');if(toc?.getAttribute('aria-expanded')==='false')toc.click()}}else if(root?.dataset.bookAudioIntro==='true'){root.querySelector('[data-testid=book-start-reading-btn]')?.click()}syncMount();updateToggle(!value);if(focus&&!value)control.chapterTrigger?.focus({preventScroll:true});if(audio&&playing)update(audio.currentTime,true)}
function savePosition(){if(chapter&&audio&&Number.isFinite(audio.currentTime))try{sessionStorage.setItem('book-audio-position-'+lang,JSON.stringify({slug:chapter.slug,time:audio.currentTime}))}catch{}}
function stop(preserve=true){seekFollowUntil=0;serial++;if(preserve)savePosition();if(audio){audio.pause();audio.removeAttribute('src');audio.load()}if(control.play){setPlaying(false);setPlayDisabled(false)}currentCues=[];blocks={};chapter=null;if(control.now){control.now.textContent='';delete control.now.dataset.entry;}if(control.seek){control.seek.value=0;control.seek.max=1;control.seek.style.setProperty('--ba-progress','0%');control.settings?.style.setProperty('--ba-progress','0%');control.elapsedCurrent.textContent='0:00';control.elapsedTotal.textContent='0:00'}clearMarks();syncSectionButtons()}
async function ensureManifest(){
 if(manifest)return manifest;
 if(!manifestPromise)manifestPromise=fetch('/book-audio/manifest.json',{credentials:'same-origin',cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('manifest');return r.json()}).then(x=>{if(x.schema!==1||!x.editions?.id||!x.editions?.en||!x.chapterContentSha)throw Error('invalid manifest');manifest=x;return x}).catch(e=>{manifestPromise=null;throw e});
 return manifestPromise;
}
async function fillChapters(){
 status(label.loading);const own=panel;
 const m=await ensureManifest();if(!panel||!root||panel!==own)return;
 chapterList=m.editions[lang];
 if(!Array.isArray(chapterList)||chapterList.length!==50)throw Error('chapter coverage');
 const chosen=control.chapter.value;control.chapter.replaceChildren(...chapterList.map(c=>node('option',{value:c.slug},c.slug==='__title__'?label.front:c.title)));
 const current=root.dataset.bookAudioChapter||'__title__';
 control.chapter.value=(selectedByUser||!control.settings?.hidden)&&chosen?chosen:root.dataset.bookAudioIntro==='true'?'__title__':current;if(!control.chapter.value)control.chapter.value='__title__';control.chapter.disabled=false;syncChapterTitle();
 try{const saved=JSON.parse(sessionStorage.getItem('book-audio-position-'+lang)||'null');if(saved&&saved.slug===control.chapter.value&&Number.isFinite(saved.time))restorePosition=saved.time}catch{}
 const pending=m.reviewUnique,total=m.generatedUnique;if(m.complete!==true||!Number.isInteger(pending)||!Number.isInteger(total)||m.acceptedUnique+pending!==total)throw Error('quality manifest');
 const count=m.editions.id.length+m.editions.en.length;
 control.quality.textContent=lang==='id'?`${pending} dari ${total.toLocaleString('id-ID')} segmen menunggu verifikasi pelafalan; bukan kesalahan terkonfirmasi.`:`${pending} of ${total.toLocaleString('en-US')} segments await pronunciation review; not confirmed errors.`;control.quality.hidden=false;control.previewStatus.hidden=false;
 setPlayDisabled(false);renderCredits();status(label.ready);
}
async function ensureReady(){if(!panel)return false;if(chapterList.length===50)return true;const own=panel;if(!readyPromise){setPlayDisabled(true);readyPromise=fillChapters().then(()=>panel===own&&chapterList.length===50).catch(()=>{if(panel===own){chapterList=[];status(label.error);setPlayDisabled(false)}return false}).finally(()=>{if(panel===own)readyPromise=null})}return await readyPromise;}
async function verifyContentHash(){
 // Managed/admin edits are not automatically reflected in a pre-recorded audiobook.
 for(let n=0;n<15;n++){if(!root?.isConnected)return false;const h=root.dataset.bookAudioContentSha;if(h)return h===manifest.chapterContentSha[lang];await new Promise(r=>setTimeout(r,60))}
 return false;
}
async function loadAndPlay(slug,resume=0,internal=false){
 const c=chapterList.find(x=>x.slug===slug);
 if(!c?.ready||!pathOk(c.audio)||!pathOk(c.cues)){status(label.error);return}
 const intent=serial;if(!manifest||!await verifyContentHash()){if(intent===serial)status(label.changed);return}if(intent!==serial||!panel)return;
 const token=++serial;audio.pause();setPlaying(false);status(label.loading);setPlayDisabled(true);
 try{
  const j=await fetch(c.cues,{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('cue file');return r.json()});
  if(token!==serial||!panel)return;
  if(j.slug!==slug||j.lang!==lang||!Array.isArray(j.cues)||!j.blocks||j.cues.some((x,i)=>!Number.isFinite(x.start)||!Number.isFinite(x.end)||x.start>=x.end||x.start<0||x.end>c.duration+0.15||i&&j.cues[i-1].start>x.start||!x.entryId||typeof x.word!=='string'))throw Error('cue validation');
  chapter=c;currentCues=j.cues;blocks=j.blocks;renderCredits(j.sources||[]);control.chapter.value=slug;syncChapterTitle();expectedChapter=slug;transitionUntil=performance.now()+1400;
  if(root.dataset.bookAudioIntro==='true'){root.querySelector('[data-testid="book-start-reading-btn"]')?.click()}
  if(audio.src!==new URL(c.audio,location.origin).href){audio.src=c.audio;audio.preload='none'}
  audio.playbackRate=Number(control.speed.value);
  // Only called from explicit Play or continuation of a playback session the user started.
  await audio.play();
  if(token!==serial||!panel){audio.pause();return}
  if(resume>0&&resume<audio.duration)audio.currentTime=resume;
  setPlaying(true);update(audio.currentTime,true);status('');
 }catch(e){if(token===serial){setPlaying(false);status(label.error)}}finally{if(token===serial&&panel)setPlayDisabled(false)}
}
function attachAudio(){
 audio=new Audio();audio.preload='none';audio.autoplay=false;
 audio.addEventListener('timeupdate',()=>{if(panel&&playing)update(audio.currentTime)});
 audio.addEventListener('seeked',()=>{if(panel&&(playing||performance.now()<seekFollowUntil))update(audio.currentTime,true)});
 audio.addEventListener('pause',()=>{if(panel&&playing)setPlaying(false)});
 audio.addEventListener('ended',()=>{
  if(!panel||!chapter)return;const i=chapterList.findIndex(c=>c.slug===chapter.slug);
  if(i>=0&&i+1<chapterList.length){void loadAndPlay(chapterList[i+1].slug,0,true)}else{setPlaying(false);status(label.ended);savePosition()}
 });
 audio.addEventListener('error',()=>{if(panel&&chapter){setPlaying(false);status(label.error)}});
}
function removePanel(){if(!panel)return;if(root)root.dataset.bookAudioSidebar='closed';stop();headerObserver?.disconnect();headerObserver=null;control.info?.remove();panel.remove();panel=null;audio=null;chapterList=[];readyPromise=null;updateToggle(false);control={}}
function syncMount(){if(!root||!panel)return;const fallback=root.querySelector('[data-testid="book-audio-inline-mount"]'),desk=root.querySelector('[data-testid="book-audio-desktop-mount"]'),mount=matchMedia('(min-width:1024px)').matches&&desk?desk:fallback;if(!mount)return;if(panel.parentElement!==mount)mount.append(panel);root.dataset.bookAudioSidebar=control.settings?.hidden?'closed':'open';
 const nav=root.querySelector('[data-testid="book-audio-toggle"]')?.parentElement;
 if(nav&&control.info&&control.info.parentElement!==nav)nav.append(control.info);else if(!nav&&control.info?.isConnected)control.info.remove();
 updateToggle(!control.settings?.hidden)}
function makePanel(open=false){
 root=currentRoot();if(!root||panel)return;const mount=root.querySelector('[data-testid="book-audio-inline-mount"]');if(!mount)return;
 lang=root.lang==='en'?'en':'id';label=labels[lang];manualFollow=true;listenOnly=false;restorePosition=0;selectedByUser=false;chapterList=[];readyPromise=null;
 if(!document.querySelector('#book-audio-style'))document.head.append(node('link',{id:'book-audio-style',rel:'stylesheet',href:'/assets/book-audio-player.css?v=20-rounded-rate'}));
 panel=node('section',{'id':'book-audio-panel','class':'book-audio-inline','role':'region','aria-label':label.transport});
 const chapterSelect=node('select',{'aria-label':label.chapter,title:label.chapter,'data-testid':'book-audio-chapter-select',class:'book-audio-chapter'});
 chapterSelect.replaceChildren(...chapterMenu[lang].map(c=>node('option',{value:c.slug},c.slug==='__title__'?label.front:c.title)));
 chapterSelect.value=root.dataset.bookAudioIntro==='true'?'__title__':root.dataset.bookAudioChapter||'__title__';if(!chapterSelect.value)chapterSelect.value='__title__';
 chapterSelect.hidden=true;chapterSelect.tabIndex=-1;chapterSelect.setAttribute('aria-hidden','true');
 chapterSelect.addEventListener('change',()=>{selectedByUser=true;stop();restorePosition=0;syncChapterTitle();status(label.ready)});
 const chapterWrap=node('div',{class:'book-audio-chapter-wrap'}),chapterTrigger=node('div',{class:'book-audio-current-chapter',tabindex:'-1','data-testid':'book-audio-current-chapter'});
 const chapterLabel=node('span',{class:'book-audio-chapter-label'},label.chapter),chapterIndex=node('span',{class:'book-audio-chapter-index','aria-hidden':'true'});
 chapterTrigger.append(chapterLabel,chapterIndex);
 const optionList=node('div',{class:'book-audio-playlist','data-testid':'book-audio-playlist',role:'group','aria-label':lang==='id'?'Daftar audio':'Audio playlist'});
 for(const [i,c] of chapterMenu[lang].entries()){
  const b=node('button',{type:'button',class:'book-audio-playlist-row','data-testid':'book-audio-playlist-'+c.slug,'data-book-audio-section':c.slug,'data-book-audio-title':c.title,'aria-pressed':'false'});
  const title=node('span',{class:'book-audio-playlist-text'});title.append(node('span',{class:'book-audio-playlist-index'},String(i+1).padStart(2,'0')),node('span',{class:'book-audio-playlist-title'},c.title));
  const glyph=node('span',{'data-book-audio-section-icon':'','aria-hidden':'true',class:'book-audio-playlist-icon'});b.append(title,glyph);
  b.addEventListener('click',()=>dispatchEvent(new CustomEvent('book-audio:chapter-play',{detail:{slug:c.slug}})));optionList.append(b)
 }
 const closeDropdown=()=>{},positionDropdown=()=>{};
 chapterWrap.append(chapterTrigger,chapterSelect);
 const row=node('div',{class:'book-audio-controls','data-testid':'book-audio-transport'});
 const previous=node('button',{type:'button',class:'book-audio-mini','aria-label':label.previous,title:label.previous,'data-testid':'book-audio-prev'},'‹');
 const next=node('button',{type:'button',class:'book-audio-mini','aria-label':label.next,title:label.next,'data-testid':'book-audio-next'},'›');
 const play=node('button',{type:'button',class:'book-audio-play','data-testid':'book-audio-play','aria-label':label.play,title:label.play,'aria-pressed':'false'},'▶');
 const stopButton=node('button',{type:'button',class:'book-audio-mini','aria-label':label.stop,title:label.stop,'data-testid':'book-audio-stop'},'■');
 const playSelected=async()=>{if(!audio)return;if(playing){savePosition();audio.pause();setPlaying(false);return}
  const intent=serial;if(!await ensureReady()||intent!==serial||!audio)return;
  if(chapter&&chapter.slug===control.chapter.value&&audio.src){audio.play().then(()=>{if(intent===serial&&panel){setPlaying(true);update(audio.currentTime,true)}}).catch(()=>{if(intent===serial)status(label.error)});return}
  void loadAndPlay(control.chapter.value,restorePosition);restorePosition=0;
 };
 play.addEventListener('click',playSelected);
 const move=async delta=>{const intent=serial;if(!await ensureReady()||intent!==serial)return;let i=chapterList.findIndex(x=>x.slug===chapterSelect.value);if(i+delta<0||i+delta>=chapterList.length)return;const wasPlaying=playing;selectedByUser=true;stop();chapterSelect.value=chapterList[i+delta].slug;restorePosition=0;syncChapterTitle();status(label.ready);if(wasPlaying)void loadAndPlay(chapterSelect.value)};
 previous.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
 stopButton.addEventListener('click',()=>{stop(false);restorePosition=0;try{sessionStorage.removeItem('book-audio-position-'+lang)}catch{}status(label.ready)});
 icon(previous,'prev');icon(play,'play');icon(next,'next');icon(stopButton,'stop');row.append(previous,play,next,stopButton);
 const seek=node('input',{type:'range',min:0,max:1,step:.1,value:0,'aria-label':lang==='id'?'Posisi audio':'Audio position'}),elapsed=node('span',{class:'book-audio-time'}),elapsedCurrent=node('span',{class:'book-audio-current-time'},'0:00'),elapsedTotal=node('span',{class:'book-audio-total-time'},'0:00');elapsed.append(elapsedCurrent,node('span',{class:'book-audio-time-separator','aria-hidden':'true'},' / '),elapsedTotal);
 const seekTo=(position)=>{if(!audio||!chapter||!Number.isFinite(audio.duration))return;const t=Math.max(0,Math.min(audio.duration-.025,Number(position)||0));seekFollowUntil=performance.now()+1600;lastFollow=-Infinity;audio.currentTime=t;update(t,true)};
 seek.addEventListener('input',()=>seekTo(Number(seek.value)));
 const progress=node('div',{class:'book-audio-progress'}),tickRail=node('span',{class:'book-audio-tick-rail','aria-hidden':'true'});progress.append(tickRail,seek,elapsed);
 const speed=node('select',{'aria-label':label.speed,title:label.speed,class:'book-audio-speed-select'});[.75,1,1.25,1.5,1.75,2].forEach(n=>speed.append(node('option',{value:n},n+'×')));speed.value='1';speed.addEventListener('change',()=>{if(audio)audio.playbackRate=Number(speed.value)});

 const info=node('details',{class:'book-audio-info book-audio-reader-info','data-testid':'book-audio-info'});const infoTitle=node('summary',{'aria-label':label.info,title:label.info});icon(infoTitle,'info');const infoBody=node('div',{class:'book-audio-info-body'});
 const credits=node('details',{class:'book-audio-credits',hidden:'hidden'}),summary=node('summary',{},label.credits),creditsList=node('ul');credits.append(summary,creditsList);
 const quality=node('small',{class:'book-audio-quality',hidden:'hidden','data-testid':'book-audio-quality'}),previewStatus=node('details',{class:'book-audio-preview-status',hidden:'hidden','data-testid':'book-audio-preview-status'});previewStatus.append(node('summary',{},lang==='id'?'Status kualitas audio':'Audio quality status'),quality);const kind=node('small',{class:'book-audio-kind'});const st=node('div',{class:'book-audio-status',role:'status','aria-live':'polite'},'');
 infoBody.append(credits,previewStatus,kind);info.append(infoTitle,infoBody);info.addEventListener('toggle',()=>{if(info.open)void ensureReady()});
 const settings=node('div',{class:'book-audio-settings-popover','data-testid':'book-audio-settings',hidden:'hidden'});
 const speedWrap=node('div',{class:'book-audio-settings-speed'}),speedGlyph=node('span',{'aria-hidden':'true',class:'book-audio-speed-glyph'});
 icon(speedGlyph,'speed');
 speed.hidden=true;speed.tabIndex=-1;speed.setAttribute('aria-hidden','true');
 const speedTrigger=node('button',{type:'button',class:'book-audio-rate-trigger','data-testid':'book-audio-rate-trigger','aria-label':label.speed,'aria-haspopup':'listbox','aria-expanded':'false','aria-controls':'book-audio-rate-menu'});
 const rateText=node('span',{class:'book-audio-rate-value'},'1×'),rateChevron=node('span',{'aria-hidden':'true'});icon(rateChevron,'chevron');speedTrigger.append(speedGlyph,rateText,rateChevron);
 const rateMenu=node('div',{id:'book-audio-rate-menu',class:'book-audio-rate-menu',role:'listbox','aria-label':label.speed,hidden:'hidden'});
 const rates=[.75,1,1.25,1.5,1.75,2];
 const rateOptions=rates.map(n=>{const b=node('button',{type:'button',role:'option','aria-selected':String(n===1),tabindex:'-1','data-rate':n},n+'×');b.addEventListener('click',()=>chooseRate(n));return b});rateMenu.append(...rateOptions);
 function closeRate(focus=false){rateMenu.hidden=true;speedTrigger.setAttribute('aria-expanded','false');if(focus)speedTrigger.focus({preventScroll:true})}
 function chooseRate(n){speed.value=String(n);speed.dispatchEvent(new Event('change'));rateText.textContent=n+'×';rateOptions.forEach(b=>b.setAttribute('aria-selected',String(Number(b.dataset.rate)===n)));closeRate(true)}
 function openRate(){rateMenu.hidden=false;speedTrigger.setAttribute('aria-expanded','true');rateOptions.find(b=>b.getAttribute('aria-selected')==='true')?.focus({preventScroll:true})}
 speedTrigger.addEventListener('click',()=>rateMenu.hidden?openRate():closeRate(true));
 speedTrigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();openRate()}});
 rateMenu.addEventListener('keydown',e=>{const i=rateOptions.indexOf(document.activeElement);let j=i;
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeRate(true);return}
 if(e.key==='ArrowUp')j=Math.max(0,i-1);else if(e.key==='ArrowDown')j=Math.min(rates.length-1,i+1);else if(e.key==='Home')j=0;else if(e.key==='End')j=rates.length-1;else if(e.key==='Tab'){closeRate();return}else return;e.preventDefault();rateOptions[j]?.focus({preventScroll:true})});
 speedWrap.append(speedTrigger,rateMenu,speed);
 speedWrap.addEventListener('focusout',e=>{if(!speedWrap.contains(e.relatedTarget))closeRate()});

 const replay=node('button',{type:'button','data-testid':'book-audio-replay','aria-label':lang==='id'?'Ulangi bab dari awal':'Replay chapter from start',title:lang==='id'?'Ulangi bab dari awal':'Replay chapter from start',class:'book-audio-mini'});icon(replay,'replay');replay.addEventListener('click',()=>seekTo(0));
 row.replaceChildren(replay,previous,play,next,stopButton);
 const heading=node('div',{class:'book-audio-card-heading'}),titling=node('div',{class:'book-audio-card-title'});
 titling.append(node('h3',{},label.heading),node('small',{},label.sub));
 const actions=node('div',{class:'book-audio-card-actions'});
 const contentsLabel=lang==='id'?'Daftar Isi':'Contents';const minimize=node('button',{type:'button','data-testid':'book-audio-hide','aria-label':contentsLabel,title:contentsLabel,class:'book-audio-contents-return'});
 const close=node('button',{type:'button','data-testid':'book-audio-close','aria-label':label.close,title:label.close});icon(minimize,'contents');minimize.append(node('span',{},contentsLabel));icon(close,'close');
 minimize.addEventListener('click',()=>{setMinimized(true,false,true);root.querySelector('[data-testid=book-audio-toggle]')?.focus({preventScroll:true})});
 close.addEventListener('click',()=>{stopButton.click();setMinimized(true,false,true);root.querySelector('[data-testid=book-audio-toggle]')?.focus({preventScroll:true})});
 actions.append(minimize);heading.append(titling,actions);
 const footer=node('div',{class:'book-audio-transport-footer'});footer.append(chapterWrap,progress,row,speedWrap,st);
 settings.append(heading,optionList,footer);
 panel.append(settings);mount.append(panel);
 control={closeRate,speedWrap,chapter:chapterSelect,chapterWrap,chapterTrigger,chapterLabel,chapterIndex,optionList,closeDropdown,positionDropdown,play,seek,elapsed,elapsedCurrent,elapsedTotal,speed,status:st,transportStatus:st,kind,quality,previewStatus,credits,creditsList,playSelected,settings,info};syncChapterTitle();
 attachAudio();setMinimized(!open,false,false);syncSectionButtons();
 const chrome=mount.closest('header');if(chrome&&typeof ResizeObserver!=='undefined'){headerObserver=new ResizeObserver(()=>{if(root?.isConnected){root.style.setProperty('--audio-header-height',Math.ceil(chrome.getBoundingClientRect().height)+'px');positionDropdown()}});headerObserver.observe(chrome)}
}
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
addEventListener('book-audio:toggle',()=>{if(panel)setMinimized(!control.settings.hidden,true,true);else makePanel(true)});
addEventListener('book-audio:chapter-play',async e=>{const slug=e.detail?.slug;if(!panel)makePanel(false);if(!panel||!chapterMenu[lang].some(c=>c.slug===slug))return;
 if(chapter?.slug===slug&&audio?.src){await control.playSelected();return}
 selectedByUser=true;stop();control.chapter.value=slug;restorePosition=0;syncChapterTitle();const intent=serial;
 if(await ensureReady()&&intent===serial&&panel){control.chapter.value=slug;void loadAndPlay(slug)}
});
document.addEventListener('pointerdown',e=>{if(control.speedWrap&&!control.speedWrap.contains(e.target))control.closeRate?.();if(control.chapterWrap&&!control.chapterWrap.contains(e.target)&&!control.optionList?.contains(e.target))control.closeDropdown?.(false);if(panel&&!control.settings.hidden&&e.target.closest?.('[data-testid=book-toc-mobile-toggle]'))setMinimized(true,false,false)},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel&&!control.settings.hidden){setMinimized(true,false);root?.querySelector('[data-testid=book-audio-toggle]')?.focus({preventScroll:true})}});

let watchdogTimer=0;
const watcher=new MutationObserver(changes=>{if(watchdogTimer||panel&&changes.every(m=>panel.contains(m.target)||m.target===panel||[...m.addedNodes,...m.removedNodes].every(n=>n.nodeType===1&&n.hasAttribute('data-book-audio-rectangle'))))return;watchdogTimer=setTimeout(()=>{watchdogTimer=0;const r=currentRoot();if(!r){if(panel)removePanel();return}if(!panel){makePanel(false);return}if(r.lang!==lang){removePanel();makePanel(false);return}root=r;syncMount();syncSectionButtons();if((playing||performance.now()<seekFollowUntil)&&chapter)update(audio.currentTime,true);else if(!playing&&!chapter&&!selectedByUser&&control.settings.hidden){const target=r.dataset.bookAudioIntro==='true'?'__title__':r.dataset.bookAudioChapter;if(target&&chapterMenu[lang].some(x=>x.slug===target)){control.chapter.value=target;syncChapterTitle()}}},45)});
watcher.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-book-audio-flipping','data-book-audio-mode']});if(currentRoot())makePanel(false);
addEventListener('pagehide',()=>{if(panel)removePanel()});
addEventListener('resize',()=>{if(panel){syncMount();control.positionDropdown?.();if(playing)update(audio.currentTime,true)}},{passive:true});
window.visualViewport?.addEventListener('resize',()=>control.positionDropdown?.(),{passive:true});
document.addEventListener('fullscreenchange',()=>{if(panel){syncMount();control.positionDropdown?.()}});

document.documentElement.dataset.bookAudioController="ready";

}
