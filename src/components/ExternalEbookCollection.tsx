import { useEffect, useRef, useState } from 'react';
import { BookOpen, FileText, X } from 'lucide-react';
import type { SupportedLanguage } from '@/src/utils/portfolio';

type Edition = { language: 'id' | 'en'; id: string; pages: number; translated?: boolean };
type Book = { key: string; title: string; author: string; summary: Record<SupportedLanguage, string>; editions: Edition[] };

const summary = (en: string, id: string, zh: string, ja: string, ko: string, ru: string): Record<SupportedLanguage, string> => ({ en,id,zh,ja,ko,ru });
export const EBOOKS: Book[] = [
  { key: 'money', title: 'The Psychology of Money', author: 'Morgan Housel',
    summary: summary('How behavior, uncertainty, and patience shape financial decisions and long-term wealth.', 'Bagaimana perilaku, ketidakpastian, dan kesabaran membentuk keputusan finansial dan kekayaan jangka panjang.', '探讨行为、不确定性与耐心如何影响财务决策和长期财富。', '行動、不確実性、忍耐が資産形成や金融判断にどう影響するかを考える。', '행동, 불확실성, 인내가 재정적 결정과 장기적인 부에 미치는 영향을 살펴본다.', 'Как поведение, неопределённость и терпение влияют на финансовые решения и накопление капитала.'),
    editions: [{language:'id',id:'1Y-t2H1w8j9tS1ZnaeYGbYlB9-9oEnE6P',pages:249}] },
  { key: 'atomic', title: 'Atomic Habits', author: 'James Clear',
    summary: summary('A practical approach to building better habits through small, repeatable changes.', 'Pendekatan praktis untuk membangun kebiasaan yang lebih baik melalui perubahan kecil dan konsisten.', '通过持续的小改变培养良好习惯的实用方法。', '小さな変化を積み重ね、より良い習慣を作る実践的な方法。', '작고 반복 가능한 변화를 통해 더 나은 습관을 만드는 실용적인 방법.', 'Практический подход к формированию привычек через небольшие регулярные изменения.'),
    editions: [{language:'id',id:'1ZId77xxkqZGKXHxPZvIz6dC9zoaD1-aP',pages:356},{language:'en',id:'1xy7wEUVaExpblsQ6oqz0bFPfoB8h-2lJ',pages:285}] },
  { key: 'intelligent', title: 'The Intelligent Investor', author: 'Benjamin Graham',
    summary: summary('The foundations of value investing, margin of safety, and disciplined decisions in the stock market.', 'Dasar investasi nilai, margin of safety, dan kedisiplinan mengambil keputusan di pasar saham.', '价值投资、安全边际和股票市场理性决策的基础。', 'バリュー投資、安全域、株式市場での規律ある意思決定の基礎。', '가치투자, 안전마진, 주식시장에서의 규율 있는 의사결정의 기초.', 'Основы стоимостного инвестирования, запаса прочности и дисциплины на фондовом рынке.'),
    editions: [{language:'id',id:'11YRQSlm2f13xdyyzsLtJ80DvFK6TPDBd',pages:641,translated:true}] },
  { key: 'zero', title: 'Zero to One', author: 'Peter Thiel with Blake Masters',
    summary: summary('A study of startups, innovation, and creating businesses that offer something genuinely new.', 'Kajian tentang startup, inovasi, dan membangun bisnis yang menghadirkan sesuatu yang benar-benar baru.', '探讨创业、创新以及如何创造真正有新意的企业。', 'スタートアップ、イノベーション、独自の価値を生む事業についての考察。', '스타트업, 혁신, 새로운 가치를 창출하는 사업에 관한 고찰.', 'О стартапах, инновациях и создании бизнеса с действительно новой ценностью.'),
    editions: [{language:'id',id:'1SR3y5Smt1qnZqIyqvgn1a_JzjqD52MS1',pages:202,translated:true}] },
  { key: 'principles', title: 'Principles', author: 'Ray Dalio',
    summary: summary('Frameworks for decision-making, learning from mistakes, and managing life and work.', 'Kerangka pengambilan keputusan, belajar dari kesalahan, serta mengelola kehidupan dan pekerjaan.', '关于决策、从错误中学习以及管理生活与工作的原则。', '意思決定、失敗からの学び、人生と仕事の運営に役立つ原則。', '의사결정, 실수로부터의 학습, 삶과 일의 관리를 위한 원칙.', 'Принципы принятия решений, обучения на ошибках и управления жизнью и работой.'),
    editions: [{language:'en',id:'1uaeYIvORPukIMdaU6RjKf8TMSPJoJOsH',pages:392}] },
  { key: 'buffett', title: 'The Warren Buffett Way', author: 'Robert G. Hagstrom',
    summary: summary('An examination of Buffett’s investment philosophy, business fundamentals, and long-term thinking.', 'Kajian mengenai filosofi investasi Buffett, fundamental bisnis, dan cara berpikir jangka panjang.', '研究巴菲特的投资哲学、商业基本面与长期思维。', 'バフェットの投資哲学、企業の基礎的価値と長期的な考え方を分析する。', '버핏의 투자 철학, 기업의 기본 가치, 장기적 사고를 분석한다.', 'Анализ инвестиционной философии Баффетта, основ бизнеса и долгосрочного мышления.'),
    editions: [{language:'id',id:'1xaXqXpI4Cu8NL3BkQkVxVB8Vx85bGOe7',pages:321}] },
  { key: 'richdad', title: 'Rich Dad Poor Dad', author: 'Robert T. Kiyosaki',
    summary: summary('A personal perspective on financial literacy, assets, liabilities, and the role of money.', 'Perspektif pribadi tentang literasi finansial, aset, liabilitas, dan peran uang.', '从个人视角讨论财务素养、资产、负债与金钱的作用。', '金融リテラシー、資産と負債、お金の役割についての個人的な視点。', '금융 이해력, 자산과 부채, 돈의 역할에 대한 개인적 관점.', 'Личный взгляд на финансовую грамотность, активы, обязательства и роль денег.'),
    editions: [{language:'id',id:'1YjwBlZWfjfoiLNAJp70HtlKvBXVC99Ms',pages:195}] },
  { key: 'elder', title: 'The New Trading for a Living', author: 'Alexander Elder',
    summary: summary('Trading psychology, analytical tools, risk management, and systematic record-keeping.', 'Psikologi trading, alat analisis, manajemen risiko, dan pencatatan transaksi secara sistematis.', '交易心理、分析工具、风险管理与系统化交易记录。', 'トレード心理、分析ツール、リスク管理、体系的な取引記録。', '트레이딩 심리, 분석 도구, 위험 관리 및 체계적인 거래 기록.', 'Психология торговли, аналитические инструменты, управление рисками и системный учёт сделок.'),
    editions: [{language:'id',id:'1Al7UBkaJhHjsjYMzs9eq0cRaS2mVERrx',pages:303,translated:true}] },
  { key: 'wealth', title: 'The Wealth of Nations', author: 'Adam Smith',
    summary: summary('A foundational work on economics, the division of labor, markets, and the sources of national wealth.', 'Karya dasar ilmu ekonomi mengenai pembagian kerja, pasar, dan sumber kemakmuran suatu bangsa.', '关于经济学、劳动分工、市场和国家财富来源的奠基著作。', '経済学、分業、市場、国の富の源泉を論じた古典。', '경제학, 분업, 시장, 국부의 원천에 관한 고전.', 'Основополагающий труд об экономике, разделении труда, рынках и источниках богатства народов.'),
    editions: [{language:'en',id:'1eFWutGY0mIyPQ6bMO_ht3JymyyVjcJTW',pages:786}] },
  { key: 'mindset', title: 'Mindset', author: 'Carol S. Dweck',
    summary: summary('An exploration of fixed and growth mindsets and their relationship to learning and development.', 'Kajian pola pikir tetap dan bertumbuh serta kaitannya dengan proses belajar dan pengembangan diri.', '探讨固定型思维与成长型思维及其与学习发展的关系。', '固定的マインドセットと成長マインドセットが学習や発達に与える影響を考える。', '고정형 및 성장형 사고방식과 학습·발달의 관계를 탐구한다.', 'Исследование фиксированного мышления и мышления роста, их связи с обучением и развитием.'),
    editions: [{language:'en',id:'13wLqPHDGz9cjX6_xE70pmp6MlXvPbDYB',pages:147}] }
];

const labels = {
 en: { read:'Read PDF', close:'Close reader', pages:'pages', category:'Books / E-books', translation:'Machine-translated' },
 id: { read:'Baca PDF', close:'Tutup pembaca', pages:'halaman', category:'Buku / E-book', translation:'Terjemahan mesin' },
 zh: { read:'阅读 PDF', close:'关闭阅读器', pages:'页', category:'书籍 / 电子书', translation:'机器翻译' },
 ja: { read:'PDF を読む', close:'閉じる', pages:'ページ', category:'書籍 / 電子書籍', translation:'機械翻訳' },
 ko: { read:'PDF 읽기', close:'닫기', pages:'페이지', category:'도서 / 전자책', translation:'기계 번역' },
 ru: { read:'Читать PDF', close:'Закрыть', pages:'стр.', category:'Книги / электронные книги', translation:'Машинный перевод' },
};
const editionName = (edition: Edition) => edition.language === 'id' ? 'Indonesia' : 'English';

export function filterEbooks(query: string, language: SupportedLanguage): Book[] {
  return EBOOKS.filter(book => [book.title,book.author,book.summary[language],book.summary.en,...book.editions.map(editionName)].join(' ').toLowerCase().includes(query));
}

// The viewer is created only when requested to avoid downloading PDFs on page load.
function PdfReader({ book, edition, language, onClose, onChange }: { book: Book; edition: Edition; language: SupportedLanguage; onClose: () => void; onChange: (edition: Edition) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const copy = labels[language] || labels.en;
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const previous = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => { dialog.close(); document.body.style.overflow = previous; };
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="ebook-reader-heading" onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      className="m-auto overflow-hidden rounded-[22px] border border-[var(--border-line)] bg-[var(--bg-muted)] p-0 text-[var(--text-ink)] shadow-2xl backdrop:bg-black/70"
      style={{ width:'min(1140px,96vw)', height:'min(900px,94dvh)', maxWidth:'none', maxHeight:'none' }}>
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-line)] p-3 sm:p-5">
          <div className="min-w-0 flex-1">
            <h2 id="ebook-reader-heading" className="font-ea-display text-base font-semibold leading-snug sm:text-xl">{book.title}</h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">{book.author} · {edition.pages} {copy.pages}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {book.editions.map(item => <button key={item.id} type="button" onClick={() => onChange(item)} aria-pressed={item.id === edition.id}
              className={`rounded-full border px-3 py-2 text-xs font-semibold ${item.id === edition.id ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent-text)]' : 'border-[var(--border-line)]'}`}>{editionName(item)}</button>)}
            <button type="button" aria-label={copy.close} onClick={onClose} autoFocus className="liquid-glass-pill-btn inline-flex h-10 w-10 items-center justify-center rounded-full"><X className="h-5 w-5" aria-hidden="true" /></button>
          </div>
        </header>
        <iframe key={edition.id} title={book.title + ' — ' + editionName(edition)} src={'https://drive.google.com/file/d/' + edition.id + '/preview'} sandbox="allow-scripts allow-same-origin" referrerPolicy="no-referrer" className="block min-h-0 w-full flex-1 border-0 bg-white" />
      </div>
    </dialog>
  );
}

const COVER_DIMENSIONS: Record<string, [number, number]> = {"money":[310,400],"atomic":[261,400],"intelligent":[266,400],"zero":[310,400],"principles":[305,400],"buffett":[267,400],"richdad":[310,400],"elder":[280,400],"wealth":[400,300],"mindset":[283,400]};

function EbookCover({book}: { book: Book }) {
  const [width, height] = COVER_DIMENSIONS[book.key] || [270, 400];
  // Mindset's PDF has a genuine cover printed within a blank page.
  // Crop only that surrounding paper border; retain the whole artwork.
  const isMindset = book.key === 'mindset';
  return (
    <div className="relative overflow-hidden rounded-[6px_12px_12px_6px] border border-black/8 bg-white shadow-[0_26px_52px_-20px_rgba(0,0,0,0.44),0_2px_6px_rgba(0,0,0,0.1)] transition-transform duration-300 group-hover:-translate-y-1.5 motion-reduce:transform-none dark:border-white/12 dark:shadow-[0_30px_58px_-16px_rgba(0,0,0,0.78)]"
      style={{aspectRatio: isMindset ? '162 / 244' : width + ' / ' + height}}>
      <img src={'/assets/ebook-covers/' + book.key + '.jpg'} alt={book.title} loading="lazy" decoding="async" width={width} height={height}
        className={isMindset ? 'absolute max-w-none object-contain' : 'block h-full w-full object-contain'}
        style={isMindset ? {width:'174.69%',height:'auto',left:'-30.86%',top:'-28.28%'} : undefined} />
    </div>
  );
}

export default function ExternalEbookCollection({ books, language }: { books: Book[]; language: SupportedLanguage }) {
  const [selected, setSelected] = useState<{ book: Book; edition: Edition } | null>(null);
  const copy = labels[language] || labels.en;
  const open = (book: Book) => setSelected({book,edition:book.editions.find(item => item.language === (language === 'id' ? 'id' : 'en')) || book.editions[0]});
  return (
    <>
      {books.length > 0 && <div data-testid="archive-external-ebooks" className="space-y-8">
        {books.map(book => (
          <article key={book.key} data-testid={'archive-ebook-' + book.key} className="liquid-glass-card relative overflow-hidden rounded-[28px] p-5 sm:p-7 lg:p-8">
            <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[var(--accent)]/[0.06] blur-3xl dark:bg-[var(--accent)]/[0.11]" />
            <div className="relative grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(210px,29%)_minmax(0,1fr)] lg:gap-9">
              <div className="mx-auto w-full max-w-[220px] shrink-0 md:max-w-[300px]">
                <button type="button" aria-label={copy.read + ': ' + book.title} onClick={() => open(book)}
                  className="group relative block w-full cursor-pointer rounded-[12px] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-transparent">
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-[5px] -right-[5px] w-[8px] rounded-r-[4px] border-y border-r border-black/10 bg-gradient-to-r from-[#dfd6c6] via-[#f2ece0] to-[#d6ccb8] transition-transform duration-300 group-hover:translate-x-0.5 dark:border-white/10 dark:from-[#26231e] dark:via-[#343028] dark:to-[#1f1c18]" />
                  <EbookCover book={book} />
                </button>
              </div>
              <div className="min-w-0 w-full">
                <div className="flex items-center gap-2">
                  <span className="font-ea-mono inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full text-center border border-[var(--accent)]/25 bg-[var(--accent)]/10 px-4 py-1 text-[11.5px] font-semibold tracking-[0.12em] text-[var(--accent-text)] uppercase backdrop-blur-md">
                    <BookOpen className="h-3 w-3" aria-hidden="true" /><span>{copy.category}</span>
                  </span>
                </div>
                <h3 className="font-ea-display mt-4 text-[30px] leading-[1.08] font-bold tracking-[-0.025em] text-[var(--text-ink)] sm:text-[38px] lg:text-[44px]">{book.title}</h3>
                <p className="mt-3 text-[15px] font-semibold tracking-[-0.005em] text-[var(--text-ink)]">{book.author}</p>
                <p className="mt-4 w-full text-[15px] leading-[1.7] text-[var(--text-ink)]/90 md:text-justify lg:text-[16px]">{book.summary[language] || book.summary.en}</p>
                <div className="mt-5 grid grid-cols-1 gap-2 text-[12px] font-medium text-[var(--text-ink)]/85 sm:grid-cols-2">
                  {book.editions.map(edition => (
                    <span key={edition.id} className="liquid-glass-subcard inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-center tabular-nums">
                      <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                      <span>PDF · {editionName(edition)} · {edition.pages} {copy.pages}</span>
                    </span>
                  ))}
                  {book.editions.some(e => e.translated) && <span className="liquid-glass-subcard flex min-h-9 items-center justify-center rounded-full px-3 py-2 text-center text-[12px] text-[var(--text-muted)]">{copy.translation}</span>}
                </div>
                <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[var(--border-line)] pt-4 sm:grid-cols-2">
                  {book.editions.map(edition => (
                    <button type="button" key={edition.id} onClick={() => setSelected({book,edition})}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[var(--accent-btn)] px-6 py-2 text-[11.5px] font-semibold tracking-[0.1em] text-white uppercase shadow-[0_14px_28px_-12px_rgba(255,72,41,0.68),inset_0_1px_0_rgba(255,255,255,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 active:translate-y-0 motion-reduce:transform-none"
                      aria-label={copy.read + ': ' + book.title + ' — ' + editionName(edition)}>
                      <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true"/><span>{copy.read} · {editionName(edition)}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>}
      {selected && <PdfReader book={selected.book} edition={selected.edition} language={language} onClose={() => setSelected(null)} onChange={edition => setSelected({...selected,edition})} />}
    </>
  );
}
