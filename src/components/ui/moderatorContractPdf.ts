/** Private, lazily loaded PDF export. Source of truth is the rendered contract, never a public URL. */
import type {PDFDocument,PDFPage,PDFFont} from 'pdf-lib';

const MM=72/25.4,W=210*MM,H=297*MM,M=30*MM,BODY=12,HEAD=14,WIDTH=W-2*M;
const text=(node:Element|null|undefined)=>node?.textContent?.trim()||'';
function wrap(value:string,font:PDFFont,size:number,width:number):string[]{
 const lines:string[]=[];
 for(const paragraph of value.split(/\r?\n/)){
  if(!paragraph.trim()){lines.push('');continue;}
  let line='';
  for(const word of paragraph.trim().split(/\s+/)){
   if(font.widthOfTextAtSize(word,size)>width){
    if(line){lines.push(line);line='';}
    let part='';
    for(const ch of Array.from(word)){
     if(part&&font.widthOfTextAtSize(part+ch,size)>width){lines.push(part);part=ch;}else part+=ch;
    }
    line=part;continue;
   }
   const candidate=line?line+' '+word:word;
   if(line&&font.widthOfTextAtSize(candidate,size)>width){lines.push(line);line=word;}else line=candidate;
  }
  if(line)lines.push(line);
 }
 return lines;
}
function makeWriter(page:PDFPage,normal:PDFFont,bold:PDFFont){
 let top=H-M;
 const ensure=(height:number)=>{if(top-height<M-0.1)throw new Error('Konten tidak muat pada dua halaman A4. Gunakan cetak agar tidak terpotong.');};
 const gap=(n:number)=>{ensure(n);top-=n;};
 const line=(value:string,x:number,at:number,font=normal,size=BODY)=>page.drawText(value,{x,y:at-size,font,size});
 const block=(value:string,{font=normal,size=BODY,width=WIDTH,x=M,align='left',spacing=1.5,after=0}:{font?:PDFFont;size?:number;width?:number;x?:number;align?:'left'|'center'|'justify';spacing?:number;after?:number}={})=>{
  if(!value)return;
  const lines=wrap(value,font,size,width),lh=size*spacing;
  ensure(lines.length*lh+after);
  for(const [i,str] of lines.entries()){const words=str.split(' ');if(align==='justify'&&i<lines.length-1&&words.length>1&&str){const widths=words.map(word=>font.widthOfTextAtSize(word,size));const space=(width-widths.reduce((a,b)=>a+b,0))/(words.length-1);if(space<=size*1.1){let left=x;for(const [j,word] of words.entries()){line(word,left,top,font,size);left+=widths[j]+space;}}else line(str,x,top,font,size);}else line(str,align==='center'?x+(width-font.widthOfTextAtSize(str,size))/2:x,top,font,size);top-=lh;}
  top-=after;
 };
 const rows=(table:Element,indent=0)=>{
  const x=M+indent,width=WIDTH-indent,labelWidth=35*MM,colonWidth=4*MM,valWidth=width-labelWidth-colonWidth;
  for(const tr of Array.from(table.querySelectorAll('tr'))){
   const cells=Array.from(tr.children),a=wrap(text(cells[0]),normal,BODY,labelWidth-6),c=wrap(text(cells[2]),normal,BODY,valWidth);
   const n=Math.max(a.length,c.length,1),lh=18;ensure(n*lh);
   for(let i=0;i<n;i++){if(a[i])line(a[i],x,top-i*lh);if(c[i])line(c[i],x+labelWidth+colonWidth,top-i*lh);}
   line(':',x+labelWidth,top);top-=n*lh;
  }gap(4);
 };
 return {normal,bold,ensure,gap,line,block,rows, get top(){return top},set top(t:number){top=t}};
}
async function imageBytes(src:string,expected:'logo'|'signature'){
 if(expected==='signature'){
  if(!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(src)||src.length>2_000_000)throw new Error('Tanda tangan tidak valid.');
  return new Uint8Array(Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0)));
 }
 const approved='https://res.cloudinary.com/df0razmlr/image/upload/v1786723366/PORTFOLIO_LOGO_pn7hho.png';
 if(src!==approved)throw new Error('Logo dokumen tidak valid.');
 const response=await fetch(src,{credentials:'omit',referrerPolicy:'no-referrer'});
 if(!response.ok)throw new Error('Logo tidak dapat dimuat.');
 return new Uint8Array(await response.arrayBuffer());
}
async function embedImage(doc:PDFDocument,img:HTMLImageElement,kind:'logo'|'signature'){
 return doc.embedPng(await imageBytes(img.getAttribute('src')||'',kind));
}
 
export async function downloadModeratorContractPdf(article:HTMLElement,documentNumber?:string|null){
 const {PDFDocument,StandardFonts,rgb}=await import('pdf-lib');
 const doc=await PDFDocument.create(),normal=await doc.embedFont(StandardFonts.TimesRoman),bold=await doc.embedFont(StandardFonts.TimesRomanBold);
 doc.setTitle('Perjanjian Kerja Sama Moderator');
 const papers=Array.from(article.querySelectorAll(':scope > .contract-paper'));
 if(papers.length!==2)throw new Error('Dokumen belum lengkap.');
 for(const [index,paper] of papers.entries()){
  const page=doc.addPage([W,H]),w=makeWriter(page,normal,bold);
  for(const child of Array.from(paper.children)){
   if(child.classList.contains('contract-page-number'))continue;
   if(child.classList.contains('contract-paper-header')){
    const img=child.querySelector('img');if(!img)throw new Error('Logo tidak tersedia.');
    const logo=await embedImage(doc,img,'logo');
    const logoWidth=22*MM,logoHeight=22*MM,textX=M+logoWidth+8*MM,textWidth=WIDTH-logoWidth-8*MM;
    const start=w.top;
    const logoSize=logo.scaleToFit(logoWidth,logoHeight);page.drawImage(logo,{x:M+(logoWidth-logoSize.width)/2,y:start-logoHeight+(logoHeight-logoSize.height)/2,width:logoSize.width,height:logoSize.height});
    w.block(text(child.querySelector('h2')),{x:textX,width:textWidth,align:'center',font:bold,size:BODY,spacing:1.2});
    for(const p of Array.from(child.querySelectorAll('p')))w.block(text(p),{x:textX,width:textWidth,align:'center',size:11,spacing:1.2});
    w.top=Math.min(w.top,start-logoHeight);w.gap(4);
    continue;
   }
   if(child.classList.contains('contract-paper-title')){
    const heading=child.querySelector('h2');
    if(heading)w.block((heading as HTMLElement).innerText,{font:bold,size:HEAD,align:'center',spacing:1.25,after:4});
    for(const p of Array.from(child.querySelectorAll('p')))w.block(text(p),{align:'center',font:p.querySelector('strong')?bold:normal,after:2});
    w.gap(4);page.drawLine({start:{x:M,y:w.top},end:{x:W-M,y:w.top},thickness:1.3,color:rgb(.1,.1,.1)});w.gap(3);page.drawLine({start:{x:M,y:w.top},end:{x:W-M,y:w.top},thickness:.8,color:rgb(.1,.1,.1)});w.gap(8);continue;
   }
   if(child.matches('p')){w.block(text(child),{font:text(child.querySelector('strong'))===text(child)?bold:normal,after:2,align:'justify'});continue;}
   if(child.matches('table')){w.rows(child);continue;}
   if(child.matches('section')){
    const heading=child.querySelector('h3');
    if(heading){w.gap(4);const spans=Array.from(heading.querySelectorAll('span'));w.block(spans.length?spans.map(text).join('\n'):text(heading),{font:bold,size:BODY,align:child.classList.contains('contract-paper-section')?'center':'left',spacing:1.2,after:6});}
    const list=child.querySelector('ol');
    if(list){
     for(const [i,li] of Array.from(list.children).entries()){
      const table=li.querySelector('table'),indent=16;
      w.ensure(18);w.line(String(i+1)+'.',M,w.top);
      if(table){const intro=Array.from(li.childNodes).filter(node=>node!==table).map(node=>node.textContent||'').join(' ').trim();if(intro)w.block(intro,{x:M+indent,width:WIDTH-indent,after:2,align:'justify'});w.rows(table,indent);}else w.block(text(li),{x:M+indent,width:WIDTH-indent,after:5,align:'justify'});
     }
    }
    const legacy=child.querySelector('.contract-legacy-body');if(legacy)w.block(text(legacy),{after:3,align:'justify'});
    const sigs=child.querySelector('.contract-formal-signatures');
    if(sigs){
     const datePlace=child.querySelector('.contract-signature-date');if(datePlace)w.block(text(datePlace),{align:'center',after:4});
     const blocks=Array.from(sigs.children);if(blocks.length!==2)throw new Error('Tanda tangan belum lengkap.');
     const start=w.top,colgap=8*MM,colwidth=(WIDTH-colgap)/2;
     let end=start;
     for(const [i,block] of blocks.entries()){
      w.top=start;const x=M+i*(colwidth+colgap),paras=Array.from(block.querySelectorAll('p'));
      w.block(text(paras[0]),{x,width:colwidth,align:'center'});
      const region=30*MM;w.ensure(region);
      const img=block.querySelector('img');
      if(img){const embedded=await embedImage(doc,img,'signature'),size=embedded.scaleToFit(colwidth,27*MM);page.drawImage(embedded,{x:x+(colwidth-size.width)/2,y:w.top-region+(region-size.height)/2,width:size.width,height:size.height});}
      else {const label=text(block.querySelector('.contract-formal-signature-space span'));if(label)w.line(label,x+(colwidth-normal.widthOfTextAtSize(label,9))/2,w.top-region/2,normal,9);}
      w.gap(region);
      const name=text(paras[1]),nameLines=wrap(name,bold,BODY,colwidth);for(const nameLine of nameLines){w.ensure(18);const nameWidth=bold.widthOfTextAtSize(nameLine,BODY),nameX=x+(colwidth-nameWidth)/2;w.line(nameLine,nameX,w.top,bold);page.drawLine({start:{x:nameX,y:w.top-BODY-1},end:{x:nameX+nameWidth,y:w.top-BODY-1},thickness:.6});w.gap(18);}
      const stamp=text(block.querySelector('small'));if(stamp)w.block(stamp,{x,width:colwidth,align:'center',size:9,spacing:1.25});
      end=Math.min(end,w.top);
     }w.top=end;
    }
   }
  }
  const number=String(index+1);page.drawText(number,{x:(W-normal.widthOfTextAtSize(number,10))/2,y:M-12,size:10,font:normal});
 }
 const bytes=await doc.save();
 const url=URL.createObjectURL(new Blob([new Uint8Array(bytes)],{type:'application/pdf'})),a=document.createElement('a');
 a.href=url;a.download='Perjanjian-Kerja-Sama-Moderator'+(documentNumber?'-'+documentNumber.replace(/[^A-Za-z0-9-]/g,'-').slice(0,80):'')+'.pdf';
 document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),60_000);
}
