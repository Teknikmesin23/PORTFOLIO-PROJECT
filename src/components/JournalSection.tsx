import { lazy, Suspense, useMemo, useState, useEffect, useRef } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  FileText,
  Info,
  Search,
  X,
} from 'lucide-react';
import ExternalEbookCollection, { EBOOKS } from '@/src/components/ExternalEbookCollection';

import { useManagedArchive, safeArchiveUrl, localValue, type ArchiveCatalogEntry, type ArchiveConfigRow } from '@/src/utils/managedArchive';
import CeritakuBookCover from '@/src/components/ui/CeritakuBookCover';
import { BOOK_PORTFOLIO_COPY } from '@/src/data/bookPortfolioCopy';
import { useLocale } from '@/src/context/PreferencesContext';
import { BERKSHIRE_LETTERS } from '@/src/data/berkshireLetters';
import {
  CERITAKU_BOOK_META,
  CERITAKU_CHAPTERS,
  FRAGMENTS_OF_BECOMING_META,
  FRAGMENTS_OF_BECOMING_NOTES,
  countBookWords,
  estimateReadingMinutes,
  type PersonalNoteEntry,
} from '@/src/data/ceritakuBook';
import {
  getBookReaderStrings,
  getLocalizedBookMeta,
  getLocalizedNote,
} from '@/src/data/bookReaderTranslations';
import {
  ARCHIVE_CATEGORY_ORDER,
  ARCHIVE_STATIC_DOCUMENTS,
  BERKSHIRE_OFFICIAL_INDEX_URL,
  extractBerkshireFileName,
  formatBerkshireFormatLabel,
  formatBerkshireTitle,
  getArchiveStrings,
  type ArchiveCategory,
} from '@/src/data/readingArchive';
import type { BerkshireLetterEntry } from '@/src/utils/berkshire';
import type { EssayItem, SupportedLanguage } from '@/src/utils/portfolio';

const ArchiveManagerPanel = lazy(() => import('@/src/components/ui/ArchiveManagerPanel'));
const BookDetailsModal = lazy(() => import('@/src/components/ui/PersonalNoteModal').then(m => ({ default: m.BookDetailsModal })));
const PersonalNoteModal = lazy(() => import('@/src/components/ui/PersonalNoteModal').then(m => ({ default: m.PersonalNoteModal })));

// Editorial covers match the publication palette already used in the portfolio.
const JOURNAL_COVER_META = {
  "doc-polimesin-cnc-h13": {
    "journal": "Jurnal Polimesin",
    "doi": "10.30811/jpl.v24i1.7558",
    "volume": "Vol. 24 · No. 1",
    "lines": [
      "CNC",
      "TURNING",
      "AISI H13",
      "ANN"
    ],
    "color": "#241918",
    "accent": "#e84a2d",
    "author": "Sunardi Sunardi · Ananda Nur Daffa Zain",
    "source": "https://e-jurnal.pnl.ac.id/polimesin/article/view/7558"
  },
  "doc-jrm-pca-kmeans": {
    "journal": "Jurnal Rekayasa Mesin",
    "doi": "10.32497/jrm.v20i2.6709",
    "volume": "Vol. 20 · No. 2",
    "lines": [
      "FUEL &",
      "EMISSIONS",
      "PCA +",
      "K-MEANS"
    ],
    "color": "#1a2722",
    "accent": "#5f9277",
    "author": "Sunardi · Ananda Nur Daffa Zain",
    "source": "https://doi.org/10.32497/jrm.v20i2.6709"
  }
} as Record<string, {journal:string; doi:string; volume:string; lines:string[]; color:string; accent:string; author:string; source:string}>;
const JOURNAL_ABSTRACTS: Record<string, Record<SupportedLanguage, string>> = {
  "doc-polimesin-cnc-h13": {
    "en": "This study uses 324 experimental CNC-turning records to develop separate neural networks for predicting surface roughness (Ra) and resultant force (F) in hardened AISI H13 steel. Cutting speed, feed, and depth of cut are normalized, and eight optimizers are compared. Nadam with a learning rate of 0.0001 and batch size of 16 performs best. Leave-one-out validation yields R² of 0.9939 for force (MAE 4.3313 N; RMSE 7.5955 N) and 0.6454 for roughness (MAE 0.1440 µm; RMSE 0.1960 µm), suggesting a practical basis for machining process monitoring and optimization.",
    "id": "Penelitian ini menggunakan 324 data eksperimen pembubutan CNC untuk mengembangkan dua jaringan saraf tiruan yang memprediksi kekasaran permukaan (Ra) dan gaya resultan (F) pada baja AISI H13 yang dikeraskan. Kecepatan potong, laju pemakanan, dan kedalaman potong dinormalisasi, kemudian delapan algoritma optimasi dibandingkan. Nadam dengan laju pembelajaran 0,0001 dan ukuran batch 16 memberikan hasil terbaik. Validasi leave-one-out menghasilkan R² sebesar 0,9939 untuk gaya (MAE 4,3313 N; RMSE 7,5955 N) dan 0,6454 untuk kekasaran (MAE 0,1440 µm; RMSE 0,1960 µm), sebagai dasar pemantauan dan optimasi proses pemesinan.",
    "zh-CN": "本研究基于324条数控车削实验记录，分别构建人工神经网络，预测淬硬AISI H13钢的表面粗糙度（Ra）与合力（F）。对切削速度、进给量和切削深度进行归一化，并比较八种优化算法。Nadam在学习率0.0001、批量大小16的条件下表现最佳。留一交叉验证显示，合力预测的R²为0.9939（MAE 4.3313 N，RMSE 7.5955 N），粗糙度预测的R²为0.6454（MAE 0.1440 µm，RMSE 0.1960 µm），为加工过程监测和优化提供了依据。",
    "ja": "本研究では324件のCNC旋削実験データを用い、硬化AISI H13鋼の表面粗さ（Ra）と合力（F）を別々の人工ニューラルネットワークで予測した。切削速度、送り、切込み深さを正規化し、8種類の最適化手法を比較した結果、学習率0.0001、バッチサイズ16のNadamが最良だった。一個抜き交差検証におけるR²は合力が0.9939（MAE 4.3313 N、RMSE 7.5955 N）、粗さが0.6454（MAE 0.1440 µm、RMSE 0.1960 µm）となり、加工プロセスの監視と最適化への応用可能性を示した。",
    "ko": "이 연구는 CNC 선삭 실험 데이터 324개를 활용하여 경화 AISI H13 강의 표면 거칠기(Ra)와 합력(F)을 각각 예측하는 인공신경망을 개발했다. 절삭 속도, 이송량, 절삭 깊이를 정규화하고 여덟 가지 최적화 알고리즘을 비교한 결과, 학습률 0.0001과 배치 크기 16의 Nadam이 가장 우수했다. 하나씩 제외하는 교차검증에서 합력의 R²는 0.9939(MAE 4.3313 N, RMSE 7.5955 N), 표면 거칠기는 0.6454(MAE 0.1440 µm, RMSE 0.1960 µm)로 나타나 가공 공정 모니터링과 최적화의 기반을 제시한다.",
    "ru": "На основе 324 экспериментальных записей токарной обработки с ЧПУ в исследовании построены отдельные нейронные сети для прогнозирования шероховатости поверхности (Ra) и результирующей силы (F) закалённой стали AISI H13. Скорость резания, подача и глубина нормированы; сопоставлены восемь оптимизаторов. Лучшим оказался Nadam со скоростью обучения 0,0001 и размером пакета 16. При перекрёстной проверке с исключением по одному наблюдению R² составил 0,9939 для силы (MAE 4,3313 Н; RMSE 7,5955 Н) и 0,6454 для шероховатости (MAE 0,1440 мкм; RMSE 0,1960 мкм), что служит основой для мониторинга и оптимизации обработки."
  },
  "doc-jrm-pca-kmeans": {
    "en": "This research examines vehicle fuel consumption and CO₂ emissions using unsupervised machine learning. Principal Component Analysis reduces the dimensions of a public automotive dataset while retaining its important variation, and K-Means groups vehicles into three profiles according to engine characteristics, fuel use, and emissions. Two-dimensional plots reveal meaningful differences between low-, moderate-, and high-consumption groups, offering an interpretable basis for comparing automotive energy efficiency and environmental performance.",
    "id": "Penelitian ini mengkaji konsumsi bahan bakar dan emisi CO₂ kendaraan dengan pembelajaran mesin tak terawasi. Principal Component Analysis menyederhanakan dimensi dataset otomotif publik sekaligus mempertahankan variasi penting, kemudian K-Means mengelompokkan kendaraan ke dalam tiga profil berdasarkan karakteristik mesin, konsumsi bahan bakar, dan emisi. Visualisasi dua dimensi memperlihatkan perbedaan yang bermakna antara kelompok konsumsi rendah, sedang, dan tinggi, sehingga mendukung evaluasi efisiensi energi dan kinerja lingkungan kendaraan.",
    "zh-CN": "本研究利用无监督机器学习分析车辆燃油消耗与二氧化碳排放。主成分分析在保留重要变化的同时降低公共汽车数据集的维度，随后K-Means根据发动机特征、油耗与排放将车辆划分为三类。二维可视化展示低、中、高油耗组之间的明显差异，为评估汽车能效与环境表现提供可解释的依据。",
    "ja": "本研究は教師なし機械学習を活用して自動車の燃料消費量とCO₂排出量を分析した。主成分分析によって公開データの重要な変動を保ちながら次元を削減し、K-Meansによってエンジン特性、燃料消費、排出量に基づく3群に分類した。二次元可視化から低・中・高消費群の違いが確認され、自動車のエネルギー効率と環境性能を比較するための解釈可能な基盤を示した。",
    "ko": "본 연구는 비지도 머신러닝을 활용하여 자동차의 연료 소비량과 CO₂ 배출량을 분석했다. 주성분 분석으로 공개 자동차 데이터의 주요 변동성을 유지하면서 차원을 축소하고, K-Means로 엔진 특성, 연료 사용량 및 배출량에 따라 차량을 세 그룹으로 분류했다. 이차원 시각화에서 저·중·고 연료 소비 집단의 의미 있는 차이가 나타나 에너지 효율과 환경 성능을 비교할 수 있는 해석 가능한 기반을 제공한다.",
    "ru": "В исследовании расход топлива и выбросы CO₂ автомобилей анализируются методами машинного обучения без учителя. Метод главных компонент сокращает размерность открытого набора данных, сохраняя существенную изменчивость, а K-Means распределяет автомобили по трём группам на основе характеристик двигателя, расхода топлива и выбросов. Двумерная визуализация выявляет различия между группами с низким, средним и высоким потреблением, позволяя сравнивать энергоэффективность и экологические показатели."
  }
};
const JOURNAL_CARD_COPY = {
  "en": {
    "abstract": "Abstract summary",
    "read": "Read article",
    "doi": "DOI"
  },
  "id": {
    "abstract": "Ringkasan abstrak",
    "read": "Baca artikel",
    "doi": "DOI"
  },
  "zh-CN": {
    "abstract": "摘要概述",
    "read": "阅读文章",
    "doi": "DOI"
  },
  "ja": {
    "abstract": "抄録の要約",
    "read": "論文を読む",
    "doi": "DOI"
  },
  "ko": {
    "abstract": "초록 요약",
    "read": "논문 읽기",
    "doi": "DOI"
  },
  "ru": {
    "abstract": "Краткое содержание аннотации",
    "read": "Читать статью",
    "doi": "DOI"
  }
};

const JOURNAL_RECORDS = {
  "doc-polimesin-cnc-h13": {
    "published": "2026-02-28",
    "received": "2025-08-07",
    "reviewed": "2025-11-20",
    "accepted": "2026-02-04",
    "pages": "83–91",
    "volume": "24",
    "issue": "1",
    "articleId": "7558",
    "publisher": "Politeknik Negeri Lhokseumawe",
    "printIssn": "1693-5462",
    "onlineIssn": "2549-1199",
    "license": "CC BY-SA 4.0",
    "keywords": "Artificial neural network · CNC turning · Surface roughness · Resultant force · Predictive modeling",
    "rank": "SINTA 2"
  },
  "doc-jrm-pca-kmeans": {
    "published": "2025-08-31",
    "received": "2025-06-21",
    "reviewed": "",
    "accepted": "2025-08-23",
    "pages": "279–288",
    "volume": "20",
    "issue": "2",
    "articleId": "6709",
    "publisher": "Politeknik Negeri Semarang",
    "printIssn": "1411-6863",
    "onlineIssn": "2540-7678",
    "license": "CC BY-NC-SA 4.0",
    "keywords": "Clustering · CO₂ emissions · Data analysis · Fuel consumption · Machine learning",
    "rank": "SINTA 3"
  }
} as Record<string, {published:string;received:string;reviewed:string;accepted:string;pages:string;volume:string;issue:string;articleId:string;publisher:string;printIssn:string;onlineIssn:string;license:string;keywords:string;rank:string}>;
const JOURNAL_DETAIL_COPY: Record<SupportedLanguage, string[]> = {
  "en": [
    "View details",
    "Close",
    "Publication details",
    "Published",
    "Received",
    "Reviewed",
    "Accepted",
    "Volume",
    "Issue",
    "Pages",
    "Article ID",
    "Publisher",
    "Print ISSN",
    "Online ISSN",
    "Affiliation",
    "License",
    "Keywords",
    "Accreditation",
    "Original language",
    "English"
  ],
  "id": [
    "Lihat detail",
    "Tutup",
    "Detail publikasi",
    "Terbit",
    "Diterima naskah",
    "Ditinjau",
    "Disetujui",
    "Volume",
    "Nomor",
    "Halaman",
    "ID artikel",
    "Penerbit",
    "ISSN cetak",
    "ISSN elektronik",
    "Afiliasi",
    "Lisensi",
    "Kata kunci",
    "Akreditasi",
    "Bahasa asli",
    "Inggris"
  ],
  "zh-CN": [
    "查看详情",
    "关闭",
    "出版详情",
    "发表日期",
    "收稿日期",
    "审阅日期",
    "录用日期",
    "卷",
    "期",
    "页码",
    "文章编号",
    "出版机构",
    "印刷 ISSN",
    "电子 ISSN",
    "作者单位",
    "许可协议",
    "关键词",
    "认证等级",
    "原文语言",
    "英语"
  ],
  "ja": [
    "詳細を見る",
    "閉じる",
    "出版情報",
    "公開日",
    "受領日",
    "査読日",
    "採択日",
    "巻",
    "号",
    "ページ",
    "論文 ID",
    "出版社",
    "印刷版 ISSN",
    "電子版 ISSN",
    "所属",
    "ライセンス",
    "キーワード",
    "認定",
    "原文言語",
    "英語"
  ],
  "ko": [
    "상세 보기",
    "닫기",
    "출판 정보",
    "발행일",
    "접수일",
    "심사일",
    "게재 승인일",
    "권",
    "호",
    "페이지",
    "논문 ID",
    "출판사",
    "인쇄 ISSN",
    "전자 ISSN",
    "소속",
    "라이선스",
    "키워드",
    "인증 등급",
    "원문 언어",
    "영어"
  ],
  "ru": [
    "Подробнее",
    "Закрыть",
    "Сведения о публикации",
    "Опубликовано",
    "Получено",
    "Рецензирование",
    "Принято",
    "Том",
    "Выпуск",
    "Страницы",
    "ID статьи",
    "Издатель",
    "Печатный ISSN",
    "Электронный ISSN",
    "Организация",
    "Лицензия",
    "Ключевые слова",
    "Аккредитация",
    "Язык оригинала",
    "Английский"
  ]
};
type JournalDoc = typeof ARCHIVE_STATIC_DOCUMENTS[number];

function JournalCover({doc, compact = false}: {doc: JournalDoc; compact?: boolean}) {
  const meta = JOURNAL_COVER_META[doc.id];
  return (<div className="relative aspect-[3/4] overflow-hidden rounded-[6px_12px_12px_6px] border border-white/10 shadow-[0_26px_52px_-20px_rgba(0,0,0,.48)] transition-transform group-hover:-translate-y-1 motion-reduce:transform-none" style={{backgroundColor:meta?.color || '#241918',color:'#f5f1ea'}}>
              <div aria-hidden="true" className="absolute inset-y-0 left-0 w-[8px]" style={{background:meta?.accent}}/>
              <svg viewBox="0 0 240 320" aria-hidden="true" className="absolute inset-0 h-full w-full opacity-25" fill="none" stroke={meta?.accent || '#e84a2d'} strokeWidth="1">
                <circle cx="208" cy="242" r="83"/><circle cx="208" cy="242" r="65"/><circle cx="208" cy="242" r="44"/><path d="M14 267 65 225 104 242 165 193 215 207 242 172M14 285 65 243 104 260 165 211 215 225 242 190" />
              </svg>
              <div className={`relative flex h-full flex-col justify-between ${compact ? "p-3 pl-4" : "p-5 pl-6 sm:p-6 sm:pl-7"}`}>
                <div><span className="font-ea-mono text-[9px] tracking-widest opacity-80">{doc.year} · {meta?.volume}</span><p className="mt-2 text-[11px] font-semibold leading-tight">{meta?.journal || doc.source}</p><span className="mt-3 block h-px w-10" style={{background:meta?.accent}}/></div>
                <div className={`font-ea-display font-black leading-[.97] tracking-tight ${compact ? "text-[20px]" : "text-[clamp(22px,3vw,36px)]"}`}>{meta?.lines.map(line=><span key={line} className="block">{line}</span>)}</div>
                <div><p className="font-ea-mono text-[9px] leading-snug tracking-wide opacity-85">SUNARDI · DAFFA ZAIN</p><p className="mt-2 text-[9px] opacity-70">{doc.code}</p></div>
              </div>
            </div>);
}

const ORIGINAL_JOURNAL_PDF: Record<string,string> = {"6709":"https://jurnal.polines.ac.id/index.php/rekayasa/article/download/6709/110049/123899","7558":"https://e-jurnal.pnl.ac.id/polimesin/article/viewFile/7558/5776"};
const ORIGINAL_PDF_COPY: Record<SupportedLanguage,string> = {"en":"Original PDF","id":"PDF asli","zh-CN":"原始 PDF","ja":"原本 PDF","ko":"원본 PDF","ru":"Оригинал PDF"};
const JOURNAL_PDF_STATUS: Record<SupportedLanguage,{loading:string;unavailable:string;retry:string;source:string}> = {"en":{"loading":"Loading the official PDF…","unavailable":"The publisher is not responding right now.","retry":"Try again","source":"Open publication"},"id":{"loading":"Memuat PDF resmi…","unavailable":"Server penerbit sedang tidak dapat diakses.","retry":"Coba lagi","source":"Buka publikasi"},"zh-CN":{"loading":"正在加载官方 PDF…","unavailable":"出版机构的服务器暂时无法访问。","retry":"重试","source":"打开出版页面"},"ja":{"loading":"公式 PDF を読み込み中…","unavailable":"出版社のサーバーに現在接続できません。","retry":"再試行","source":"掲載ページを開く"},"ko":{"loading":"공식 PDF 불러오는 중…","unavailable":"출판사 서버에 현재 연결할 수 없습니다.","retry":"다시 시도","source":"출판 페이지 열기"},"ru":{"loading":"Загрузка официального PDF…","unavailable":"Сервер издателя сейчас недоступен.","retry":"Повторить","source":"Открыть публикацию"}};
function JournalPdfReader({doc, language, onClose}: {doc:JournalDoc;language:SupportedLanguage;onClose:()=>void}) {
  const ref = useRef<HTMLDialogElement>(null);
  const detail=JOURNAL_DETAIL_COPY[language] || JOURNAL_DETAIL_COPY.en;
  const record=JOURNAL_RECORDS[doc.id];
  const meta=JOURNAL_COVER_META[doc.id];
  const original=ORIGINAL_JOURNAL_PDF[record.articleId];
  const proxy='/api/journal-article?id='+encodeURIComponent(record.articleId);
  const statusCopy=JOURNAL_PDF_STATUS[language] || JOURNAL_PDF_STATUS.en;
  const [attempt,setAttempt]=useState(0);
  const [pdfResult,setPdfResult]=useState<{status:'loading'|'ready'|'error';url?:string}>({status:'loading'});
  useEffect(()=>{
    const abort=new AbortController();let url:string|undefined;
    setPdfResult({status:'loading'});
    fetch(proxy,{signal:abort.signal}).then(async response=>{
      if(!response.ok || !response.headers.get('content-type')?.includes('application/pdf')) throw new Error('PDF unavailable');
      const blob=await response.blob();
      if(abort.signal.aborted)return;
      url=URL.createObjectURL(blob);setPdfResult({status:'ready',url});
    }).catch(()=>{if(!abort.signal.aborted)setPdfResult({status:'error'});});
    return()=>{abort.abort();if(url)URL.revokeObjectURL(url);};
  },[proxy,attempt]);
  useEffect(()=>{const dialog=ref.current;if(!dialog)return;const prior=document.body.style.overflow;dialog.showModal();document.body.style.overflow='hidden';return()=>{dialog.close();document.body.style.overflow=prior;};},[]);
  return (
    <dialog ref={ref} data-testid="journal-pdf-reader" aria-labelledby="journal-pdf-title" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}
      className="m-auto overflow-hidden rounded-[22px] border border-[var(--border-line)] bg-[var(--bg-muted)] p-0 text-[var(--text-ink)] shadow-2xl backdrop:bg-black/70" style={{width:'min(1140px,96vw)',height:'min(900px,94dvh)',maxWidth:'none',maxHeight:'none'}}>
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex flex-wrap items-center gap-2 border-b border-[var(--border-line)] p-3 sm:p-5">
          <div className="min-w-0 flex-1"><h2 id="journal-pdf-title" className="font-ea-display line-clamp-2 text-[13px] font-semibold leading-snug sm:text-base">{doc.title}</h2><p className="mt-1 text-[11px] text-[var(--text-muted)]">{meta.journal} · {record.pages}</p></div>
          <a href={original} target="_blank" rel="noopener noreferrer" className="liquid-glass-pill-btn inline-flex min-h-10 items-center justify-center gap-1 rounded-full px-3 text-[11px] font-semibold"><ExternalLink className="h-3 w-3" aria-hidden="true"/>{ORIGINAL_PDF_COPY[language]}</a>
          <button type="button" onClick={onClose} autoFocus aria-label={detail[1]} className="liquid-glass-pill-btn inline-flex h-10 w-10 items-center justify-center rounded-full"><X className="h-5 w-5" aria-hidden="true"/></button>
        </header>
        {pdfResult.status==='ready' && pdfResult.url ? <iframe src={pdfResult.url+'#view=FitH'} title={doc.title} data-testid="journal-pdf-iframe" className="block min-h-0 w-full flex-1 border-0 bg-white" referrerPolicy="no-referrer" /> :
          <div data-testid="journal-pdf-status" role="status" className="grid min-h-0 flex-1 place-items-center p-5 text-center">
            {pdfResult.status==='loading' ? <div><div aria-hidden="true" className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-[var(--border-line)] border-t-[var(--accent)] motion-reduce:animate-none"/><p className="text-sm font-medium">{statusCopy.loading}</p></div> :
            <div className="max-w-md"><FileText className="mx-auto mb-3 h-8 w-8 text-[var(--accent-text)]" aria-hidden="true"/><p className="text-sm font-medium">{statusCopy.unavailable}</p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button type="button" onClick={()=>setAttempt(a=>a+1)} className="liquid-glass-pill-btn min-h-10 rounded-full px-4 text-[12px] font-semibold">{statusCopy.retry}</button>
                <a href={meta.source} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-[var(--accent-btn)] px-4 text-[12px] font-semibold text-white">{statusCopy.source}<ExternalLink className="h-3.5 w-3.5" aria-hidden="true"/></a>
              </div></div>}
          </div>}
      </div>
    </dialog>
  );
}

function JournalDetails({doc, language, categoryLabel, onClose, onRead, override}: {doc: JournalDoc; language: SupportedLanguage; categoryLabel:string; onClose:()=>void; onRead:()=>void; override?:ArchiveConfigRow}) {
  const ref = useRef<HTMLDialogElement>(null);
  const labels = JOURNAL_CARD_COPY[language] || JOURNAL_CARD_COPY.en;
  const l = JOURNAL_DETAIL_COPY[language] || JOURNAL_DETAIL_COPY.en;
  const meta = JOURNAL_COVER_META[doc.id];
  const record = JOURNAL_RECORDS[doc.id];
  const abs = localValue(override?.metadata.description, language, JOURNAL_ABSTRACTS[doc.id]?.[language] || JOURNAL_ABSTRACTS[doc.id]?.en);
  const date = (value:string) => new Intl.DateTimeFormat(language,{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T00:00:00Z'));
  const fields = [[l[3],date(record.published)],[l[4],date(record.received)],...(record.reviewed ? [[l[5],date(record.reviewed)]]:[]),[l[6],date(record.accepted)],[l[7],record.volume],[l[8],record.issue],[l[9],record.pages],[l[10],record.articleId],[l[17],record.rank],[l[12],record.printIssn],[l[13],record.onlineIssn],[l[15],record.license],[l[18],l[19]]];
  useEffect(()=>{const dialog=ref.current;if(!dialog)return;const prior=document.body.style.overflow;dialog.showModal();document.body.style.overflow='hidden';return()=>{dialog.close();document.body.style.overflow=prior;};},[]);
  return (
    <dialog ref={ref} data-testid="journal-details-modal" aria-labelledby="journal-detail-title"
      onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}
      className="liquid-glass-card m-auto overflow-y-auto rounded-[28px] border border-[var(--border-line)] bg-[var(--bg-muted)] p-4 text-[var(--text-ink)] shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm sm:p-6"
      style={{width:'min(1060px, calc(100% - 24px))',maxHeight:'calc(100dvh - 24px)',maxWidth:'none',scrollbarWidth:'thin'}}>
      <button type="button" autoFocus aria-label={l[1]} onClick={onClose} className="liquid-glass-pill-btn absolute top-3 right-3 z-10 grid h-9 w-9 place-items-center rounded-full"><X className="h-4 w-4" aria-hidden="true"/></button>
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[180px_minmax(0,1fr)] md:gap-6">
        <aside className="mx-auto w-[156px] md:w-full md:pr-3"><JournalCover doc={doc} compact/></aside>
        <div className="min-w-0">
          <p className="font-ea-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-text)]">{categoryLabel} · {l[2]}</p>
          <h2 id="journal-detail-title" className="mt-2 break-words font-serif text-[23px] font-semibold leading-[1.18] sm:text-[30px] md:pr-7">{doc.title}</h2>
          <p className="mt-2 text-sm font-semibold">{override?.metadata.author || meta.author}</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">{doc.source} · {meta.volume}</p>
          <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--border-line)] bg-[var(--bg-muted)]/30 p-1.5 sm:grid-cols-3">
            {fields.map(([label,value])=><div key={label} className="min-w-0 rounded-xl border border-[var(--border-line)]/60 px-2 py-2 text-center"><p className="font-ea-mono text-[9px] uppercase tracking-wide text-[var(--text-muted)]">{label}</p><p className="mt-1 break-words text-[12px] font-semibold">{value}</p></div>)}
            <div className="col-span-2 min-w-0 rounded-xl border border-[var(--border-line)]/60 px-2 py-2 text-center"><p className="font-ea-mono text-[9px] text-[var(--text-muted)]">DOI</p><a className="mt-1 block break-all text-xs font-semibold hover:text-[var(--accent-text)]" href={'https://doi.org/'+meta.doi} target="_blank" rel="noopener noreferrer">{meta.doi}</a></div>
          </div>
          <dl className="mt-3 space-y-2 text-[12px]">
            {[[l[11],record.publisher],[l[14],'Universitas Muhammadiyah Yogyakarta'],[l[16],record.keywords]].map(([label,value])=><div key={label} className="flex flex-col gap-1 rounded-xl border border-[var(--border-line)]/60 px-3 py-2 sm:flex-row sm:gap-3"><dt className="font-ea-mono text-[10px] uppercase tracking-wide text-[var(--text-muted)] sm:w-[120px] sm:shrink-0">{label}</dt><dd className="break-words">{value}</dd></div>)}
          </dl>
          <p className="font-ea-mono mt-4 text-[10px] font-semibold uppercase tracking-[0.13em] text-[var(--accent-text)]">{labels.abstract}</p>
          <p lang={language} className="mt-1 text-[13px] leading-[1.65] md:text-justify">{abs}</p>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[var(--border-line)] pt-3">
            <button type="button" onClick={onClose} className="liquid-glass-pill-btn min-h-[44px] rounded-full px-3 text-[11px] font-semibold uppercase">{l[1]}</button>
            {doc.id === 'doc-jrm-pca-kmeans' ? <a href="https://jurnal.polines.ac.id/index.php/rekayasa/article/view/6709/110049" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[var(--accent-btn)] px-3 text-center text-[11px] font-semibold uppercase text-white"><BookOpen className="h-4 w-4 shrink-0" aria-hidden="true"/>{labels.read}</a> : <button type="button" onClick={onRead} className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[var(--accent-btn)] px-3 text-center text-[11px] font-semibold uppercase text-white"><BookOpen className="h-4 w-4 shrink-0" aria-hidden="true"/>{labels.read}</button>}
          </div>
        </div>
      </div>
    </dialog>
  );
}

function JournalArticleCard({doc, language, categoryLabel, override}: {doc: typeof ARCHIVE_STATIC_DOCUMENTS[number]; language: SupportedLanguage; categoryLabel: string; override?:ArchiveConfigRow}) {
  const meta = JOURNAL_COVER_META[doc.id];
  const labels = JOURNAL_CARD_COPY[language] || JOURNAL_CARD_COPY.en;
  const d = JOURNAL_DETAIL_COPY[language] || JOURNAL_DETAIL_COPY.en;
  const record = JOURNAL_RECORDS[doc.id];
  const [details, setDetails] = useState(false);
  const [readerOpen, setReaderOpen] = useState(false);
  const date = new Intl.DateTimeFormat(language,{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(record.published+'T00:00:00Z'));
  const abs = localValue(override?.metadata.description, language, JOURNAL_ABSTRACTS[doc.id]?.[language] || JOURNAL_ABSTRACTS[doc.id]?.en);
  return (
    <article data-testid={'archive-journal-card-' + doc.id} className="liquid-glass-card relative overflow-hidden rounded-[28px] p-5 sm:p-7 lg:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[var(--accent)]/[0.06] blur-3xl dark:bg-[var(--accent)]/[0.11]" />
      <div className="relative grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(210px,29%)_minmax(0,1fr)] lg:gap-9">
        <div className="mx-auto w-full max-w-[210px] md:max-w-[270px]">
          <button type="button" onClick={()=>setDetails(true)} aria-label={d[0] + ': ' + doc.title}
            className="group relative block w-full rounded-[10px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-4">
            <span aria-hidden="true" className="absolute inset-y-[5px] -right-[5px] w-[8px] rounded-r-[4px] border-y border-r border-black/10 bg-gradient-to-r from-[#dfd6c6] via-[#f2ece0] to-[#d6ccb8]" />
            <JournalCover doc={doc}/>
          </button>
        </div>
        <div className="min-w-0">
          <span className="font-ea-mono inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[var(--accent)]/25 bg-[var(--accent)]/10 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-text)]"><FileText className="h-3.5 w-3.5" aria-hidden="true"/>{categoryLabel}</span>
          <h3 className="font-ea-display mt-4 text-[24px] leading-[1.17] font-bold tracking-[-0.025em] text-[var(--text-ink)] sm:text-[28px] lg:text-[34px]">{doc.title}</h3>
          <p className="mt-3 text-[14px] font-semibold text-[var(--text-ink)]">{override?.metadata.author || meta?.author}</p>
          <p className="mt-1 text-[13px] font-medium text-[var(--text-muted)]">{doc.source} · {meta?.volume}</p>
          <p className="font-ea-mono mt-4 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-text)]">{labels.abstract}</p>
          <p lang={language} className="mt-1.5 text-[14px] leading-[1.7] text-[var(--text-ink)]/90 md:text-justify lg:text-[15px]">{abs}</p>
          <div className="mt-4 grid grid-cols-1 gap-2 text-[12px] font-medium text-[var(--text-ink)]/85 sm:grid-cols-2">
            <span className="liquid-glass-subcard inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-center">{doc.code} · {date} · {d[9]} {record.pages}</span>
            <a href={'https://doi.org/' + meta?.doi} target="_blank" rel="noopener noreferrer" className="liquid-glass-subcard inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-center break-all hover:text-[var(--accent-text)]">{labels.doi}: {meta?.doi}</a>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[var(--border-line)] pt-4 sm:grid-cols-2">
            {doc.id === 'doc-jrm-pca-kmeans' ? <a href="https://jurnal.polines.ac.id/index.php/rekayasa/article/view/6709/110049" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-btn)] px-5 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-white shadow-[0_14px_28px_-12px_rgba(255,72,41,0.68)] hover:opacity-95"><BookOpen className="h-3.5 w-3.5" aria-hidden="true"/>{labels.read}<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true"/></a> : <button type="button" onClick={()=>setReaderOpen(true)} className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-btn)] px-5 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-white shadow-[0_14px_28px_-12px_rgba(255,72,41,0.68)] hover:opacity-95"><BookOpen className="h-3.5 w-3.5" aria-hidden="true"/>{labels.read}<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true"/></button>}
            <button type="button" onClick={()=>setDetails(true)} className="liquid-glass-pill-btn inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 text-[11px] font-semibold uppercase tracking-wide"><Info className="h-3.5 w-3.5" aria-hidden="true"/>{d[0]}</button>
          </div>
        </div>
      </div>
      {details && !readerOpen && <JournalDetails doc={doc} language={language} categoryLabel={categoryLabel} onClose={()=>setDetails(false)} onRead={()=>setReaderOpen(true)} override={override}/>}
      {readerOpen && <JournalPdfReader doc={doc} language={language} onClose={()=>setReaderOpen(false)}/>}
    </article>
  );
}

function CustomArchiveCard({entry,language,categoryLabel}:{entry:ArchiveConfigRow;language:SupportedLanguage;categoryLabel:string}) {
  const [expanded,setExpanded]=useState(false);
  const title=localValue(entry.metadata.title,language,localValue(entry.metadata.title,'en',Object.values(entry.metadata.title||{}).find(Boolean)||'Untitled'));
  const desc=localValue(entry.metadata.description,language,localValue(entry.metadata.description,'en'));
  const body=localValue(entry.metadata.body,language,localValue(entry.metadata.body,'en'));
  const url=safeArchiveUrl(entry.metadata.url),cover=safeArchiveUrl(entry.metadata.cover);
  return <article className="liquid-glass-card rounded-[28px] p-5 sm:p-7"><div className={'grid items-start gap-5 '+(cover?'sm:grid-cols-[160px_minmax(0,1fr)]':'')}>
    {cover&&<img src={cover} alt={title} loading="lazy" className="mx-auto max-h-64 max-w-full rounded-lg object-contain"/>}
    <div className="min-w-0"><p className="font-ea-mono text-xs uppercase tracking-wider text-[var(--accent-text)]">{categoryLabel}</p><h3 className="mt-2 break-words font-ea-display text-2xl font-bold">{title}</h3>
    <p className="mt-2 text-sm text-[var(--text-muted)]">{[entry.metadata.author,entry.metadata.source,entry.sort_date?.split('T')[0]].filter(Boolean).join(' · ')}</p>
    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed">{desc}</p>
    {expanded&&body&&<p className="mt-3 whitespace-pre-wrap break-words border-t border-[var(--border-line)] pt-3 text-sm leading-relaxed">{body}</p>}
    <div className="mt-4 flex flex-wrap gap-2">{body&&<button type="button" onClick={()=>setExpanded(!expanded)} className="liquid-glass-pill-btn rounded-full px-4 py-2 text-xs font-semibold">{expanded?'−':'+'} {getArchiveStrings(language).readNote}</button>}{url&&<a href={url} target="_blank" rel="noopener noreferrer" className="liquid-glass-pill-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold">{getArchiveStrings(language).openDocument}<ArrowUpRight size={14}/></a>}</div></div>
  </div></article>
}

interface JournalSectionProps {
  isAdminVerified?: boolean;
  onSelectEssay?: (essay: EssayItem) => void;
  onSelectBerkshire: (letter: BerkshireLetterEntry) => void;
  onOpenBook?: (chapterSlug?: string | null) => void;
}

export default function JournalSection({
  onSelectBerkshire,
  onOpenBook,
  isAdminVerified = false,
}: JournalSectionProps) {
  const { language, t } = useLocale();
  const archive = useMemo(() => getArchiveStrings(language), [language]);
  const bookStrings = useMemo(() => getBookReaderStrings(language), [language]);
  const bookMeta = useMemo(() => getLocalizedBookMeta(language), [language]);
  const managed = useManagedArchive(isAdminVerified, language);
  const bookId = 'book:ceritaku';
  const bookCopy = { ...BOOK_PORTFOLIO_COPY[language], title: managed.text(bookId,'title',BOOK_PORTFOLIO_COPY[language].title), synopsis: managed.text(bookId,'description',BOOK_PORTFOLIO_COPY[language].synopsis) };
  const catalogFor = (locale: SupportedLanguage): (ArchiveCatalogEntry & {body?:string})[] => [
    {id:bookId,category:'books',title:BOOK_PORTFOLIO_COPY[locale].title,author:CERITAKU_BOOK_META.author,date:'2026-12-01',description:BOOK_PORTFOLIO_COPY[locale].synopsis},
    ...EBOOKS.map(e=>({id:'ebook:'+e.key,category:'books' as const,title:e.title,author:e.author,description:e.summary[locale],source:'Google Drive',url:e.editions[0] ? `https://drive.google.com/file/d/${e.editions[0].id}/preview` : undefined})),
    ...ARCHIVE_STATIC_DOCUMENTS.map(e=>({id:e.id,category:'journal' as const,title:e.title,author:JOURNAL_COVER_META[e.id]?.author,description:JOURNAL_ABSTRACTS[e.id]?.[locale],source:e.source,url:JOURNAL_COVER_META[e.id]?.source,date:JOURNAL_RECORDS[e.id]?.published})),
    ...BERKSHIRE_LETTERS.map(e=>({id:e.id,category:'berkshire' as const,title:formatBerkshireTitle(locale,e.fiscalYear),author:e.author,date:e.verifiedPublicationDate||String(e.fiscalYear),source:e.sourceUrl,url:e.sourceUrl})),
    ...FRAGMENTS_OF_BECOMING_NOTES.map(e=>({id:e.id,category:'notes' as const,title:getLocalizedNote(e,locale).title,date:String(e.year),author:e.attribution,description:getLocalizedNote(e,locale).quote,body:getLocalizedNote(e,locale).reflection,source:FRAGMENTS_OF_BECOMING_META.attribution}))
  ];
  const catalog = catalogFor(language);
  const [category, setCategory] = useState<ArchiveCategory>('books');
  const [query, setQuery] = useState('');
  const [showAllBerkshire, setShowAllBerkshire] = useState(false);
  const [selectedNote, setSelectedNote] = useState<PersonalNoteEntry | null>(null);
  const [bookDetailsOpen, setBookDetailsOpen] = useState(false);

  const totalBookWords = useMemo(() => countBookWords(CERITAKU_CHAPTERS), []);
  const bookReadMinutes = useMemo(
    () => estimateReadingMinutes(totalBookWords),
    [totalBookWords]
  );

  const normalizedQuery = query.trim().toLowerCase();

  const matches = (id:string, fields:string[]) => !normalizedQuery || [...fields,managed.text(id,'title',''),managed.text(id,'description',''),managed.text(id,'body',''),managed.field(id,'author',''),managed.field(id,'source','')].join(' ').toLowerCase().includes(normalizedQuery);
  const showCeritakuBook = (category === 'all' || category === 'books') && managed.visible(bookId) && matches(bookId,[CERITAKU_BOOK_META.title,CERITAKU_BOOK_META.englishTitle,bookMeta.subtitle,CERITAKU_BOOK_META.author,bookMeta.genre,bookMeta.languageName,String(CERITAKU_BOOK_META.publicationYear),CERITAKU_BOOK_META.storyPeriod,bookCopy.title,bookCopy.synopsis,...CERITAKU_BOOK_META.tags]);
  const filteredPersonalNotes = category === 'all' || category === 'notes' ? managed.sort(FRAGMENTS_OF_BECOMING_NOTES.filter(note=>managed.visible(note.id)&&matches(note.id,[getLocalizedNote(note,language).title,getLocalizedNote(note,language).quote,getLocalizedNote(note,language).reflection,note.code,String(note.year),...note.tags])), 'notes',note=>note.id,note=>String(note.year),note=>getLocalizedNote(note,language).title) : [];
  const filteredDocuments = managed.sort(ARCHIVE_STATIC_DOCUMENTS.filter(doc=>(category==='all'||doc.category===category)&&managed.visible(doc.id)&&matches(doc.id,[doc.code,doc.year,doc.title,doc.source,doc.fileName,doc.formatLabel,JOURNAL_COVER_META[doc.id]?.author||'',JOURNAL_COVER_META[doc.id]?.doi||'',JOURNAL_ABSTRACTS[doc.id]?.[language]||''])), 'journal',doc=>doc.id,doc=>JOURNAL_RECORDS[doc.id]?.published||doc.year,doc=>doc.title).map(doc=>({...doc,title:managed.text(doc.id,'title',doc.title),source:managed.field(doc.id,'source',doc.source)}));
  const filteredBerkshire = category === 'all' || category === 'berkshire' ? managed.sort([...BERKSHIRE_LETTERS].sort((a,b)=>b.fiscalYear-a.fiscalYear).filter(letter=>managed.visible(letter.id)&&matches(letter.id,[letter.entryNumber,String(letter.fiscalYear),letter.author,letter.verifiedPublicationDate||'',formatBerkshireTitle(language,letter.fiscalYear),formatBerkshireTitle('en',letter.fiscalYear),extractBerkshireFileName(letter.sourceUrl)])), 'berkshire',letter=>letter.id,letter=>letter.verifiedPublicationDate||String(letter.fiscalYear),letter=>formatBerkshireTitle(language,letter.fiscalYear)) : [];
  const isSearching = normalizedQuery.length > 0;
  const visibleBerkshire = category === 'berkshire' || isSearching || showAllBerkshire ? filteredBerkshire : filteredBerkshire.slice(0,3);
  const filteredEbooks = category === 'all'||category==='books' ? managed.sort(EBOOKS.filter(book=>managed.visible('ebook:'+book.key)&&matches('ebook:'+book.key,[book.title,book.author,book.summary[language],...book.editions.map(e=>e.language)])), 'books',book=>'ebook:'+book.key,()=>'',book=>book.title).map(book=>({...book,title:managed.text('ebook:'+book.key,'title',book.title),author:managed.field('ebook:'+book.key,'author',book.author),summary:{...book.summary,[language]:managed.text('ebook:'+book.key,'description',book.summary[language])}})) : [];
  const customEntries = managed.custom.filter(row=>(category==='all'||category===row.category)&&matches(row.entry_id,[localValue(row.metadata.title,language,localValue(row.metadata.title,'en')),localValue(row.metadata.description,language),row.metadata.author||'']));
  const bookOrder = managed.sort([...catalog.filter(e=>e.category==='books'),...customEntries.filter(e=>e.category==='books').map(e=>({id:e.entry_id,category:'books' as const,title:localValue(e.metadata.title,language,localValue(e.metadata.title,'en')),date:e.sort_date||''}))],'books',e=>e.id,e=>e.date||'',e=>e.title).map(e=>e.id);
  const totalMatches =
    (showCeritakuBook ? 1 : 0) +
    filteredEbooks.length +
    filteredPersonalNotes.length +
    filteredDocuments.length +
    filteredBerkshire.length + customEntries.length;

  const hasArchiveRows =
    visibleBerkshire.length > 0;

  return (
    <section
      id="journal"
      aria-labelledby="journal-heading"
      className="border-t border-[var(--border-line)] bg-[var(--bg-muted)]/40 py-20 text-[var(--text-ink)] lg:py-24"
    >
      <div className="ea-section-wrap">
        <div className="grid grid-cols-1 gap-8 border-b border-[var(--border-line)] pb-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <p className="font-ea-mono mb-3 text-[11px] font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
              {archive.sectionKicker}
            </p>
            <h2
              id="journal-heading"
              className="font-ea-display text-4xl leading-[0.95] font-black tracking-[-0.035em] uppercase sm:text-5xl lg:text-[50px]"
            >
              {archive.sectionTitle}
            </h2>
            <p className="mt-3 max-w-xl text-[14.5px] leading-[1.6] text-[var(--text-muted)]">
              {archive.sectionSubtitle}
            </p>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-7 lg:items-end">
            <div className="relative w-full max-w-md">
              <label htmlFor="journal-search" className="sr-only">
                {archive.searchPlaceholder}
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                id="journal-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={archive.searchPlaceholder}
                className="liquid-glass-well font-ea-mono w-full rounded-full py-2.5 pr-9 pl-10 text-[12.5px] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/75 focus:border-[var(--accent)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={archive.clearSearch}
                  className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-ink)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div
              role="group"
              aria-label={archive.sectionTitle}
              className="flex flex-wrap gap-1.5 lg:justify-end"
            >
              {ARCHIVE_CATEGORY_ORDER.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    data-testid={`journal-filter-${cat}`}
                    aria-pressed={active}
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap transition-colors duration-150 ${
                      active
                        ? 'bg-[var(--accent-btn)] text-white shadow-[0_8px_18px_-10px_rgba(255,72,41,0.75)]'
                        : 'liquid-glass-pill-btn text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                    }`}
                  >
                    {archive.categories[cat]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {isAdminVerified && <Suspense fallback={<p className="text-sm text-[var(--text-muted)]">Loading archive administration…</p>}><ArchiveManagerPanel catalog={catalog} manager={managed} language={language} originalFor={(id,locale)=>catalogFor(locale).find(entry=>entry.id===id)} /></Suspense>}
        {/* Official Berkshire archive bar shown when browsing Berkshire Letters */}
        {category === 'berkshire' && (
          <div className="liquid-glass-subcard mt-6 flex flex-col gap-3 rounded-[18px] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="font-ea-mono flex flex-wrap items-center gap-2 text-[11px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
              <span className="font-semibold text-[var(--accent-text)]">
                BERKSHIRE HATHAWAY INC.
              </span>
              <span aria-hidden="true">·</span>
              <span>{archive.berkshireOfficialRange(filteredBerkshire.length)}</span>
              <span aria-hidden="true" className="hidden sm:inline">
                ·
              </span>
              <span className="normal-case tracking-normal opacity-90">
                {archive.berkshireOfficialNote}
              </span>
            </div>

            <a
              href={BERKSHIRE_OFFICIAL_INDEX_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-ea-mono inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold tracking-[0.08em] text-[var(--accent-text)] uppercase underline underline-offset-4 hover:opacity-80"
            >
              <span>{archive.berkshireOfficialIndex}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        )}

        {totalMatches === 0 ? (
          <div className="liquid-glass-card mt-6 rounded-[24px] py-16 text-center">
            <p className="text-[15.5px] text-[var(--text-muted)]">{archive.emptyTitle}</p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setQuery('');
              }}
              className="liquid-glass-pill-btn mt-4 inline-flex items-center rounded-full px-4 py-2 text-[11.5px] font-semibold tracking-[0.12em] text-[var(--accent-text)] uppercase"
            >
              {archive.emptyReset}
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-8">
            {(showCeritakuBook || filteredEbooks.length > 0 || customEntries.some(e=>e.category==='books')) && <div className="flex flex-col gap-8">
            {/* Books / E-books: Ceritaku Belum Selesai Featured Book Card */}
            {showCeritakuBook && (
              <article
                style={{order:bookOrder.indexOf(bookId)}}
                data-testid="archive-book-ceritaku"
                className="liquid-glass-card relative overflow-hidden rounded-[28px] p-5 sm:p-7 lg:p-8"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[var(--accent)]/[0.06] blur-3xl dark:bg-[var(--accent)]/[0.11]"
                />
                <div className="relative grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(210px,29%)_minmax(0,1fr)] lg:gap-9">
                  <div className="mx-auto w-full max-w-[220px] shrink-0 md:max-w-[300px]">
                    <button
                      type="button"
                      onClick={() => onOpenBook?.(null)}
                      aria-label={`${bookStrings.openBookAria} ${CERITAKU_BOOK_META.title}`}
                      className="group relative block w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-transparent rounded-[12px]"
                    >
                      {/* Subtle physical page stack edge */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-[5px] -right-[5px] w-[8px] rounded-r-[4px] border-y border-r border-black/10 bg-gradient-to-r from-[#dfd6c6] via-[#f2ece0] to-[#d6ccb8] transition-transform duration-300 group-hover:translate-x-0.5 dark:border-white/10 dark:from-[#26231e] dark:via-[#343028] dark:to-[#1f1c18]"
                      />
                      <div className="relative overflow-hidden rounded-[6px_12px_12px_6px] border border-black/8 shadow-[0_26px_52px_-20px_rgba(0,0,0,0.44),0_2px_6px_rgba(0,0,0,0.1)] transition-transform duration-300 group-hover:-translate-y-1.5 dark:border-white/12 dark:shadow-[0_30px_58px_-16px_rgba(0,0,0,0.78)]">
                        <CeritakuBookCover compact />
                      </div>
                    </button>
                  </div>

                  <div className="min-w-0 w-full">
                    {/* Crisp iOS Liquid Glass Eyebrow Badges */}
                    <div className="flex items-center gap-2">
                      <span className="font-ea-mono inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full text-center border border-[var(--accent)]/25 bg-[var(--accent)]/10 px-4 py-1 text-[11.5px] font-semibold tracking-[0.12em] text-[var(--accent-text)] uppercase backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transform-none">
                        <BookOpen className="h-3 w-3" aria-hidden="true" />
                        <span>{archive.categories.books}</span>
                      </span>
                    </div>

                    <h3 className="font-ea-display mt-4 text-[30px] leading-[1.08] font-bold tracking-[-0.025em] text-[var(--text-ink)] sm:text-[38px] lg:text-[44px]">
                      {bookCopy.title}
                    </h3>
                    <p className="mt-1.5 font-serif text-[17px] leading-[1.45] italic text-[var(--text-muted)] sm:text-[19px]">
                      {bookMeta.subtitle}
                    </p>
                    <p className="mt-3 text-[15px] font-semibold tracking-[-0.005em] text-[var(--text-ink)]">
                      {managed.field(bookId,'author',CERITAKU_BOOK_META.author)}
                    </p>

                    <p className="mt-4 w-full text-[15px] leading-[1.7] text-[var(--text-ink)]/90 md:text-justify lg:text-[16px]">
                      {bookCopy.synopsis}
                    </p>

                    {/* Clean Liquid Glass Reading Metadata Strip */}
                    <div className="mt-5 grid grid-cols-1 gap-2 text-[12px] font-medium text-[var(--text-ink)]/85 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)]">
                      <span className="liquid-glass-subcard inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-center tabular-nums sm:col-span-2 xl:col-span-1">
                        <Clock className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                        <span>
                          ± {bookReadMinutes} {bookStrings.minReadWord} · {totalBookWords.toLocaleString(language)} {bookStrings.wordsWord}
                        </span>
                      </span>
                      <span className="liquid-glass-subcard inline-flex min-h-9 items-center justify-center rounded-full px-3 py-2 text-center">
                        {bookMeta.edition}
                      </span>
                      <span className="liquid-glass-subcard inline-flex min-h-9 items-center justify-center rounded-full px-3 py-2 text-center tabular-nums">
                        {CERITAKU_BOOK_META.storyPeriod}
                      </span>
                    </div>

                    {/* Subtle Genre Chips */}
                    <div className="mt-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
                      {bookMeta.genre
                        .split(/[,·、・]/)
                        .map((item) => item.trim())
                        .filter(Boolean)
                        .map((tag) => (
                          <span
                            key={tag}
                            className="liquid-glass-subcard flex min-h-9 items-center justify-center rounded-full px-2.5 py-2 text-center text-[11.5px] font-medium leading-tight text-[var(--text-muted)] transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transform-none"
                          >
                            {tag}
                          </span>
                        ))}
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[var(--border-line)] pt-4 sm:grid-cols-2">
                      <button
                        type="button"
                        data-testid="archive-read-book-btn"
                        onClick={() => onOpenBook?.(null)}
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[var(--accent-btn)] px-6 text-[11.5px] font-semibold tracking-[0.1em] text-white uppercase shadow-[0_14px_28px_-12px_rgba(255,72,41,0.68),inset_0_1px_0_rgba(255,255,255,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 active:translate-y-0"
                      >
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{bookStrings.readBook}</span>
                      </button>

                      <button
                        type="button"
                        data-testid="archive-view-book-details-btn"
                        onClick={() => setBookDetailsOpen(true)}
                        className="liquid-glass-pill-btn inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full px-5 text-[11.5px] font-semibold tracking-[0.08em] text-[var(--text-ink)] uppercase transition-all duration-200 hover:-translate-y-0.5 hover:text-[var(--accent-text)] active:translate-y-0"
                      >
                        <Info className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{bookStrings.viewDetails}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            )}

            {filteredEbooks.map(book=><div key={book.key} style={{order:bookOrder.indexOf('ebook:'+book.key)}}><ExternalEbookCollection books={[book]} language={language} /></div>)}
            {customEntries.filter(e=>e.category==='books').map(entry=><div key={entry.entry_id} style={{order:bookOrder.indexOf(entry.entry_id)}}><CustomArchiveCard entry={entry} language={language} categoryLabel={archive.categories.books} /></div>)}
            </div>}
            {customEntries.filter(e=>e.category!=='books').map(entry=><CustomArchiveCard key={entry.entry_id} entry={entry} language={language} categoryLabel={archive.categories[entry.category as ArchiveCategory]} />)}
            {/* Personal Notes Collection: Fragments of Becoming (Five stand-alone reflections) */}
            {filteredPersonalNotes.length > 0 && (
              <div data-testid="fragments-of-becoming-section">
                <div className="mb-5 flex flex-col gap-1.5 border-b border-[var(--border-line)] pb-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="font-ea-mono text-[10.5px] font-semibold tracking-[0.2em] text-[var(--accent-text)] uppercase">
                      {bookStrings.personalNotesEyebrow} · {FRAGMENTS_OF_BECOMING_NOTES.length} {bookStrings.notesWord}
                    </p>
                    <h3 className="font-ea-display mt-1 text-2xl font-black tracking-[-0.025em] text-[var(--text-ink)] sm:text-[26px]">
                      {bookStrings.personalNotesTitle}
                    </h3>
                    <p className="mt-1 font-serif text-[14.5px] italic text-[var(--text-muted)]">
                      {bookStrings.personalNotesSubtitle}
                    </p>
                  </div>
                  <p className="font-ea-mono text-[10.5px] tracking-[0.06em] text-[var(--text-muted)]">
                    {FRAGMENTS_OF_BECOMING_META.attribution}
                  </p>
                </div>

                <div data-testid="personal-notes-list" className="liquid-glass-card overflow-hidden rounded-[24px]">
                  <ul className="divide-y divide-[var(--border-line)]">
                    {filteredPersonalNotes.map((note) => {
                      const loc = getLocalizedNote(note, language);
                      return (
                        <li key={note.id}>
                          <button
                            type="button"
                            data-testid={`personal-note-card-${note.id}`}
                            onClick={() => setSelectedNote(note)}
                            className="group grid w-full grid-cols-1 items-baseline gap-3 px-4 py-5 text-left transition-colors hover:bg-[var(--bg-muted)]/45 sm:px-6 md:grid-cols-12 md:gap-6"
                          >
                            <div className="font-ea-mono flex items-center gap-3 text-[12px] tracking-[0.12em] text-[var(--text-muted)] uppercase tabular-nums md:col-span-3">
                              <span className="text-[var(--accent-text)]">{note.number}</span>
                              <span aria-hidden="true">·</span>
                              <span>{note.year}</span>
                            </div>
                            <div className="min-w-0 md:col-span-6">
                              <h4 className="text-[18px] leading-snug font-semibold tracking-[-0.015em] text-[var(--text-ink)] transition-colors group-hover:text-[var(--accent-text)] sm:text-[20px]">{managed.text(note.id,'title',loc.title)}</h4>
                              <p className="mt-1 line-clamp-2 text-[13.5px] leading-[1.6] text-[var(--text-muted)]">{managed.text(note.id,'description',loc.quote)}</p>
                            </div>
                            <div className="font-ea-mono flex items-center justify-between gap-3 text-[11px] tracking-[0.12em] text-[var(--text-muted)] uppercase md:col-span-3 md:justify-end">
                              <span className="text-right">{archive.readNote}</span>
                              <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-ink)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-text)]" aria-hidden="true" />
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            )}

            {filteredDocuments.length > 0 && <div data-testid="archive-journal-cards" className="space-y-8">
              {filteredDocuments.map(doc => <JournalArticleCard key={doc.id} doc={doc} language={language} categoryLabel={archive.categories[doc.category]} override={managed.map.get(doc.id)} />)}
            </div>}

            {/* Official Berkshire Letters List */}
            {hasArchiveRows && (
              <div className="liquid-glass-card overflow-hidden rounded-[24px]">
                <ul className="divide-y divide-[var(--border-line)]">
                  {/* Official Berkshire Hathaway Shareholder Letters (1977–2024): uniform title + official metadata only */}
                  {visibleBerkshire.map((letter) => {
                    const uniformTitle = managed.text(letter.id,'title',formatBerkshireTitle(language, letter.fiscalYear));
                    const formatLabel = formatBerkshireFormatLabel(letter.documentFormat);
                    const fileName = extractBerkshireFileName(letter.sourceUrl);
                    return (
                      <li key={letter.id}>
                        <button
                          type="button"
                          data-testid={`berkshire-entry-${letter.fiscalYear}`}
                          onClick={() => onSelectBerkshire(letter)}
                          className="group grid w-full grid-cols-1 items-baseline gap-3 px-4 py-5 text-left transition-colors hover:bg-[var(--bg-muted)]/45 sm:px-6 md:grid-cols-12 md:gap-6"
                        >
                          <div className="font-ea-mono flex flex-col gap-1 md:col-span-3">
                            <div className="flex items-center gap-2.5 text-[12px] tracking-[0.12em] text-[var(--text-muted)] uppercase tabular-nums">
                              <span className="text-[var(--accent-text)]">{letter.entryNumber}</span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {t.journal.berkshireUi.fiscalYearPrefix} {letter.fiscalYear}
                              </span>
                            </div>
                            {letter.verifiedPublicationDate && (
                              <span className="text-[11px] tracking-[0.06em] text-[var(--text-muted)]/85">
                                {letter.verifiedPublicationDate}
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 md:col-span-6">
                            <h3 className="text-[18px] leading-snug font-semibold tracking-[-0.015em] text-[var(--text-ink)] transition-colors group-hover:text-[var(--accent-text)] sm:text-[20px]">
                              {uniformTitle}
                            </h3>
                            <p className="font-ea-mono mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-[var(--text-muted)]">
                              <span>{managed.field(letter.id,'author',letter.author)}</span>
                              <span aria-hidden="true" className="opacity-50">
                                ·
                              </span>
                              <span>{fileName}</span>
                            </p>
                          </div>

                          <div className="font-ea-mono flex items-center justify-between gap-3 text-[11px] tracking-[0.12em] text-[var(--text-muted)] uppercase md:col-span-3 md:justify-end">
                            <span className="text-right">
                              {archive.categories.berkshire}{' '}
                              <span className="text-[var(--accent-text)]">/</span> {formatLabel}
                            </span>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-ink)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-text)]" />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                {category === 'all' && !isSearching && filteredBerkshire.length > 3 && (
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-line)] px-4 py-4 sm:px-6">
                    <span className="font-ea-mono text-[11px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                      {archive.berkshireOfficialRange(filteredBerkshire.length)}
                    </span>
                    <button
                      type="button"
                      data-testid="berkshire-toggle-all"
                      onClick={() => setShowAllBerkshire((prev) => !prev)}
                      className="liquid-glass-pill-btn font-ea-mono inline-flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-semibold tracking-[0.1em] text-[var(--text-ink)] uppercase transition-colors duration-150 hover:text-[var(--accent-text)]"
                    >
                      {showAllBerkshire ? (
                        <>
                          <span>{archive.berkshireShowFewer}</span>
                          <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          <span>{archive.berkshireShowAll(filteredBerkshire.length)}</span>
                          <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <Suspense fallback={null}>
        {selectedNote && managed.visible(selectedNote.id) && <PersonalNoteModal note={selectedNote} override={managed.map.get(selectedNote.id)?.metadata} onClose={() => setSelectedNote(null)} />}
        {bookDetailsOpen && managed.visible(bookId) && <BookDetailsModal override={managed.map.get(bookId)?.metadata} isOpen={bookDetailsOpen} onClose={() => setBookDetailsOpen(false)} onReadBook={() => onOpenBook?.(null)} />}
      </Suspense>
    </section>
  );
}
