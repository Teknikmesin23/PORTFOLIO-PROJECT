import {useAxonDetail} from '@/src/utils/axonEvents';
import { useEffect, useRef, useState } from 'react';
import { BookOpen, FileText, X, ArrowUpRight } from 'lucide-react';
import type { SupportedLanguage } from '@/src/utils/portfolio';

type Edition = { language: 'id' | 'en'; id: string; pages: number; translated?: boolean };
type Book = { key: string; title: string; author: string; summary: Record<SupportedLanguage, string>; editions: Edition[] };

const summary = (en: string, id: string, zh: string, ja: string, ko: string, ru: string): Record<SupportedLanguage, string> => ({ en,id,'zh-CN':zh,ja,ko,ru });
export const EBOOKS: Book[] = [
  { key: 'money', title: 'The Psychology of Money', author: 'Morgan Housel',
    summary: summary("Rather than treating wealth as a purely mathematical problem, Morgan Housel explores how personal experience, emotion, luck, and uncertainty influence the way people save, invest, and spend. Through accessible stories, he explains the value of patience, compounding, humility, and maintaining a margin for error. The book encourages readers to build financial habits that support independence and long-term peace of mind.", "Morgan Housel mengajak pembaca memahami bahwa keberhasilan finansial bukan hanya persoalan angka, melainkan juga perilaku, pengalaman, emosi, keberuntungan, dan cara menghadapi ketidakpastian. Melalui berbagai kisah yang mudah dipahami, ia menjelaskan pentingnya kesabaran, efek bunga majemuk, kerendahan hati, dan ruang aman dalam mengambil keputusan. Buku ini membantu membangun kebiasaan finansial yang mendukung kemandirian serta ketenangan jangka panjang.", "摩根·豪塞尔通过易懂的故事探讨经验、情绪、运气和不确定性如何影响储蓄、投资与消费。他解释耐心、复利、谦逊和安全余地的重要性，引导读者建立有助于财务独立和长远安心的习惯。", "モーガン・ハウセルは、経験や感情、運、不確実性が貯蓄・投資・消費に与える影響を、身近な物語を通して解説する。忍耐、複利、謙虚さ、余裕を持つことの大切さを学び、経済的自立と長期的な安心につながる習慣を考える一冊。", "모건 하우절은 경험, 감정, 운과 불확실성이 저축·투자·소비에 미치는 영향을 친근한 이야기로 풀어낸다. 인내, 복리, 겸손과 안전 여유의 중요성을 소개하며 재정적 독립과 장기적인 평온을 위한 습관을 제안한다.", "Морган Хаузел на доступных примерах показывает, как опыт, эмоции, удача и неопределённость влияют на сбережения, инвестиции и расходы. Он объясняет значение терпения, сложного процента, скромности и запаса прочности, помогая выработать привычки для финансовой независимости и спокойствия."),
    editions: [{language:'id',id:'1Y-t2H1w8j9tS1ZnaeYGbYlB9-9oEnE6P',pages:249}] },
  { key: 'atomic', title: 'Atomic Habits', author: 'James Clear',
    summary: summary("James Clear presents a systematic approach to improving everyday behavior through small, sustainable actions. He explores how identity, environment, cues, rewards, and repetition shape habits, offering techniques to make beneficial behaviors easier and unhelpful ones harder. Its central message is to focus on improving the systems that guide daily life rather than relying solely on motivation or ambitious goals.", "James Clear menjelaskan cara membangun perubahan besar melalui kebiasaan kecil yang dilakukan secara konsisten. Ia membahas hubungan antara identitas diri, lingkungan, pemicu, penghargaan, dan pengulangan dalam membentuk perilaku, disertai strategi untuk mempermudah kebiasaan baik serta mengurangi kebiasaan buruk. Pesan utamanya adalah memperbaiki sistem kehidupan sehari-hari, bukan hanya mengandalkan motivasi atau target besar.", "詹姆斯·克利尔介绍通过微小而持续的行动改善日常行为的方法，解释身份认同、环境、提示、奖励和重复如何塑造习惯。读者可以学习让好习惯更容易、坏习惯更难的方法，着重改善生活系统而非只依赖动力。", "ジェームズ・クリアは、小さく継続できる行動によって日々の習慣を改善する方法を紹介する。自己認識、環境、きっかけ、報酬、反復の関係を解説し、意欲や目標だけに頼らず生活の仕組みを整えることを提案する。", "제임스 클리어는 작고 지속 가능한 실천으로 일상 행동을 개선하는 방법을 설명한다. 정체성, 환경, 신호, 보상과 반복이 습관에 미치는 영향을 다루며 동기나 목표에만 의존하지 않고 생활 시스템을 개선하도록 안내한다.", "Джеймс Клир предлагает системный подход к улучшению поведения через небольшие устойчивые действия. Он раскрывает роль самоидентификации, среды, сигналов, вознаграждения и повторения, объясняя, как совершенствовать повседневную систему, а не полагаться только на мотивацию и цели."),
    editions: [{language:'id',id:'1ZId77xxkqZGKXHxPZvIz6dC9zoaD1-aP',pages:356},{language:'en',id:'1xy7wEUVaExpblsQ6oqz0bFPfoB8h-2lJ',pages:285}] },
  { key: 'intelligent', title: 'The Intelligent Investor', author: 'Benjamin Graham',
    summary: summary("Benjamin Graham introduces the principles of value investing and the importance of separating investment from speculation. He examines the relationship between price and underlying business value, the margin of safety, disciplined portfolio decisions, and emotional responses to market fluctuations. Readers learn to approach stocks as ownership interests in businesses rather than as short-term price movements, with careful attention to risk.", "Benjamin Graham memperkenalkan prinsip investasi nilai serta pentingnya membedakan investasi dari spekulasi. Pembahasannya mencakup hubungan antara harga saham dan nilai bisnis, margin pengaman, disiplin pengelolaan portofolio, serta pengendalian emosi ketika pasar berfluktuasi. Buku ini mengajarkan pembaca untuk menilai saham sebagai kepemilikan suatu bisnis, bukan sekadar perubahan harga jangka pendek, dengan mempertimbangkan risiko secara cermat.", "本杰明·格雷厄姆阐述价值投资的原则，区分投资与投机，并讨论价格与企业内在价值、安全边际、组合纪律及市场波动中的情绪管理。读者将学习把股票视为企业所有权，而非短期价格变化。", "ベンジャミン・グレアムは投資と投機を区別し、バリュー投資の原則を説く。価格と企業価値、安全域、ポートフォリオの規律、市場変動への感情的反応を扱い、株式を企業の所有権として考える姿勢を示す。", "벤저민 그레이엄은 가치투자의 원칙과 투자·투기의 차이를 설명한다. 가격과 기업 가치, 안전마진, 포트폴리오 규율, 시장 변동에 대한 감정적 반응을 다루며 주식을 단기 가격 변동이 아닌 기업의 소유권으로 바라보도록 안내한다.", "Бенджамин Грэм раскрывает принципы стоимостного инвестирования и отличие инвестиций от спекуляций. Он обсуждает цену и стоимость бизнеса, запас прочности, управление портфелем и эмоции при колебаниях рынка, предлагая воспринимать акции как долю в компании."),
    editions: [{language:'id',id:'11YRQSlm2f13xdyyzsLtJ80DvFK6TPDBd',pages:641,translated:true}] },
  { key: 'zero', title: 'Zero to One', author: 'Peter Thiel with Blake Masters',
    summary: summary("Peter Thiel and Blake Masters examine how entrepreneurs create new value instead of simply copying existing business models. The book addresses innovation, differentiation, competition, founding teams, distribution, and long-term strategy. It challenges readers to identify overlooked opportunities, question conventional assumptions, and develop businesses with distinctive capabilities that can sustain their relevance over time.", "Peter Thiel dan Blake Masters membahas bagaimana seorang wirausaha dapat menciptakan nilai baru, bukan sekadar meniru model bisnis yang telah ada. Buku ini mengulas inovasi, diferensiasi, persaingan, tim pendiri, distribusi, dan strategi jangka panjang. Pembaca diajak menemukan peluang yang belum diperhatikan, mempertanyakan asumsi umum, serta membangun bisnis dengan keunggulan yang bertahan dari waktu ke waktu.", "彼得·蒂尔和布莱克·马斯特斯探讨创业者如何创造新价值，而非复制既有模式。本书讨论创新、差异化、竞争、团队、分销和长期战略，鼓励读者发现被忽视的机会并建立具有独特能力的企业。", "ピーター・ティールとブレイク・マスターズは、既存モデルを模倣するのではなく新たな価値を生み出す方法を考察する。革新、差別化、競争、創業チーム、流通、長期戦略を通じ、見過ごされた機会を見つける視点を示す。", "피터 틸과 블레이크 매스터스는 기존 사업 모델을 복제하는 대신 새로운 가치를 창출하는 방법을 살펴본다. 혁신, 차별화, 경쟁, 창업팀, 유통과 장기 전략을 다루며 간과된 기회를 찾아 독자적인 사업을 구축하도록 독려한다.", "Питер Тиль и Блейк Мастерс исследуют создание новой ценности вместо копирования существующих моделей. Книга посвящена инновациям, конкуренции, отличительным преимуществам, командам, дистрибуции и долгосрочной стратегии; она призывает искать незамеченные возможности."),
    editions: [{language:'id',id:'1SR3y5Smt1qnZqIyqvgn1a_JzjqD52MS1',pages:202,translated:true}] },
  { key: 'principles', title: 'Principles', author: 'Ray Dalio',
    summary: summary("Ray Dalio shares a framework for using explicit principles to navigate personal and professional decisions. Drawing on his experiences in building and managing an investment organization, he emphasizes confronting reality, learning systematically from mistakes, openness to disagreement, and thoughtful choices. The book invites readers to formulate their own principles and turn recurring challenges into opportunities for improvement.", "Ray Dalio membagikan kerangka berpikir untuk menghadapi keputusan kehidupan pribadi maupun pekerjaan dengan prinsip yang jelas. Berdasarkan pengalamannya membangun dan mengelola organisasi investasi, ia menekankan keberanian menghadapi kenyataan, belajar secara sistematis dari kesalahan, keterbukaan terhadap perbedaan pendapat, serta pengambilan keputusan yang terukur. Pembaca diajak menyusun prinsip sendiri dan menjadikan tantangan berulang sebagai kesempatan memperbaiki diri.", "雷·达利欧分享以明确原则处理生活和工作决策的框架。结合管理投资机构的经历，他强调面对现实、从错误中系统学习、听取不同意见并审慎选择，鼓励读者建立自己的原则，将挑战转化为成长机会。", "レイ・ダリオは明確な原則に基づいて人生と仕事の意思決定を行う枠組みを紹介する。投資組織の運営経験を踏まえ、現実に向き合い、失敗から学び、異なる意見に耳を傾け、自分自身の原則を作ることを勧める。", "레이 달리오는 명확한 원칙을 기반으로 삶과 업무의 결정을 내리는 방법을 제시한다. 투자 조직 운영 경험을 바탕으로 현실 직시, 체계적인 실수 학습, 다른 의견에 대한 개방성과 신중한 판단을 강조한다.", "Рэй Далио предлагает принимать жизненные и профессиональные решения на основе ясных принципов. Опираясь на опыт управления инвестиционной организацией, он подчёркивает важность честного взгляда на реальность, обучения на ошибках, открытости к несогласию и обдуманного выбора."),
    editions: [{language:'en',id:'1uaeYIvORPukIMdaU6RjKf8TMSPJoJOsH',pages:392}] },
  { key: 'buffett', title: 'The Warren Buffett Way', author: 'Robert G. Hagstrom',
    summary: summary("Robert G. Hagstrom examines the investment philosophy behind Warren Buffett’s approach to selecting and holding businesses. The discussion focuses on understandable business models, management quality, durable economic advantages, financial fundamentals, valuation, and patience. Through this lens, readers can develop a more structured way to assess companies rather than making decisions based on market excitement or short-term expectations.", "Robert G. Hagstrom menguraikan filosofi investasi Warren Buffett dalam memilih dan mempertahankan kepemilikan bisnis. Pembahasan berfokus pada model bisnis yang dapat dipahami, kualitas manajemen, keunggulan ekonomi yang berkelanjutan, fundamental keuangan, valuasi, serta kesabaran. Melalui sudut pandang tersebut, pembaca dapat membangun pendekatan yang lebih terstruktur dalam menilai perusahaan, tanpa semata-mata mengikuti euforia pasar atau ekspektasi jangka pendek.", "罗伯特·哈格斯特罗姆分析巴菲特选择并长期持有企业的投资理念，重点关注可理解的商业模式、管理质量、持久竞争优势、财务基本面、估值和耐心，帮助读者建立理性评估企业的框架。", "ロバート・ハグストロームは、バフェットの企業選択と長期保有の投資哲学を解説する。理解できる事業、経営の質、持続的な競争優位、財務基盤、評価と忍耐を通じて、企業を体系的に評価する視点を示す。", "로버트 해그스트롬은 워런 버핏이 기업을 선택하고 장기 보유하는 투자 철학을 분석한다. 이해할 수 있는 사업, 경영진의 질, 지속적인 경쟁우위, 재무 기본요소, 가치평가와 인내에 초점을 맞춘다.", "Роберт Хагстром анализирует инвестиционную философию Уоррена Баффетта: понятность бизнес-модели, качество управления, устойчивые преимущества, финансовые показатели, оценку стоимости и терпение. Книга помогает выстроить системный подход к анализу компаний."),
    editions: [{language:'id',id:'1xaXqXpI4Cu8NL3BkQkVxVB8Vx85bGOe7',pages:321}] },
  { key: 'richdad', title: 'Rich Dad Poor Dad', author: 'Robert T. Kiyosaki',
    summary: summary("Robert Kiyosaki uses the contrasting perspectives of two father figures to discuss attitudes toward money, employment, and financial independence. He highlights financial literacy, cash flow, the distinction between assets and liabilities, and the importance of developing practical knowledge. The book is best read as a personal-finance perspective that encourages readers to question assumptions and evaluate financial decisions critically.", "Robert Kiyosaki menggunakan perbedaan sudut pandang dua figur ayah untuk membahas cara berpikir tentang uang, pekerjaan, dan kemandirian finansial. Ia menyoroti literasi keuangan, arus kas, perbedaan aset dan liabilitas, serta pentingnya mengembangkan pengetahuan praktis. Buku ini menawarkan perspektif keuangan pribadi yang mendorong pembaca mempertanyakan asumsi dan mengevaluasi keputusan finansial secara kritis.", "罗伯特·清崎通过两位父亲的不同观念讨论金钱、工作和财务独立。他强调财务素养、现金流、资产与负债的区别及实践知识，鼓励读者质疑既有观念并批判性评估财务决策。", "ロバート・キヨサキは二人の父親像の対照的な考え方を通じ、金銭、仕事、経済的自立について論じる。金融リテラシー、キャッシュフロー、資産と負債、実践知識を紹介し、金融判断を批判的に考えるよう促す。", "로버트 기요사키는 두 아버지의 상반된 관점을 통해 돈, 일, 재정적 독립을 논한다. 금융 문해력, 현금 흐름, 자산과 부채의 차이, 실천적 지식에 주목하며 금융 결정을 비판적으로 평가하도록 권한다.", "Роберт Кийосаки противопоставляет взгляды двух отцов на деньги, работу и финансовую независимость. Он уделяет внимание финансовой грамотности, денежным потокам, активам и обязательствам, призывая критически оценивать финансовые решения."),
    editions: [{language:'id',id:'1YjwBlZWfjfoiLNAJp70HtlKvBXVC99Ms',pages:195}] },
  { key: 'elder', title: 'The New Trading for a Living', author: 'Alexander Elder',
    summary: summary("Alexander Elder presents trading as a disciplined practice that combines psychology, market analysis, and risk management. The book explores emotional control, chart-based analytical tools, trading plans, position sizing, and maintaining a journal to evaluate decisions. It emphasizes protecting capital and reviewing outcomes systematically rather than seeking guaranteed profits from market predictions.", "Alexander Elder memandang trading sebagai kegiatan yang membutuhkan disiplin, pengendalian psikologi, analisis pasar, dan manajemen risiko. Buku ini membahas pengelolaan emosi, alat analisis grafik, perencanaan transaksi, penentuan ukuran posisi, serta pencatatan jurnal untuk mengevaluasi keputusan. Penekanannya adalah melindungi modal dan meninjau hasil secara sistematis, bukan mengejar keuntungan pasti dari prediksi pasar.", "亚历山大·埃尔德将交易视为结合心理、市场分析与风险管理的纪律性实践。本书涵盖情绪控制、图表分析、交易计划、仓位管理与交易日志，强调保护资本和系统评估结果，而非追求保证获利。", "アレキサンダー・エルダーは、心理、相場分析、リスク管理を組み合わせた規律ある取引を解説する。感情の制御、チャート分析、取引計画、ポジションサイズ、取引記録を扱い、資金保護と結果の検証を重視する。", "알렉산더 엘더는 심리, 시장 분석, 위험 관리가 결합된 규율 있는 트레이딩을 설명한다. 감정 통제, 차트 분석, 거래 계획, 포지션 규모와 거래 일지를 다루며 자본 보호와 체계적 검토를 강조한다.", "Александр Элдер рассматривает трейдинг как дисциплину, объединяющую психологию, анализ рынка и управление рисками. Книга охватывает контроль эмоций, графические инструменты, торговый план, размер позиции и журнал сделок, делая акцент на сохранении капитала."),
    editions: [{language:'id',id:'1Al7UBkaJhHjsjYMzs9eq0cRaS2mVERrx',pages:303,translated:true}] },
  { key: 'wealth', title: 'The Wealth of Nations', author: 'Adam Smith',
    summary: summary("Adam Smith’s foundational work explores how specialization, exchange, capital accumulation, and institutions contribute to a nation's economic development. It examines the division of labor, the functioning of markets, international trade, and the responsibilities of government. Read in its historical context, it provides an enduring starting point for understanding classical economics, productivity, and the organization of economic life.", "Karya fundamental Adam Smith mengkaji bagaimana spesialisasi, pertukaran, akumulasi modal, dan institusi berkontribusi terhadap perkembangan ekonomi suatu negara. Pembahasannya meliputi pembagian kerja, mekanisme pasar, perdagangan internasional, serta peran pemerintah. Dibaca dalam konteks sejarahnya, buku ini menjadi landasan penting untuk memahami ekonomi klasik, produktivitas, dan bagaimana aktivitas ekonomi masyarakat terorganisasi.", "亚当·斯密的经典著作研究专业化、交换、资本积累和制度如何影响国家经济发展。书中讨论劳动分工、市场运作、国际贸易与政府职责，是理解古典经济学、生产率和经济组织的重要起点。", "アダム・スミスの古典は、専門化、交換、資本蓄積、制度が国の経済発展にどう寄与するかを探究する。分業、市場、国際貿易、政府の役割を扱い、古典派経済学や生産性を理解する出発点となる。", "애덤 스미스의 고전은 전문화, 교환, 자본 축적과 제도가 국가 경제 발전에 미치는 영향을 탐구한다. 분업, 시장, 국제무역과 정부의 역할을 다루며 고전경제학과 생산성을 이해하는 출발점이 된다.", "Классический труд Адама Смита исследует роль специализации, обмена, накопления капитала и институтов в экономическом развитии. Он посвящён разделению труда, рынкам, международной торговле и обязанностям государства, служа основой для изучения классической экономики."),
    editions: [{language:'en',id:'1eFWutGY0mIyPQ6bMO_ht3JymyyVjcJTW',pages:786}] },
  { key: 'mindset', title: 'Mindset', author: 'Carol S. Dweck',
    summary: summary("Psychologist Carol Dweck explores how beliefs about intelligence and ability influence the way people respond to challenges, feedback, setbacks, and learning. By contrasting fixed and growth mindsets, she considers how perspectives on effort and development affect education, work, relationships, and personal improvement. The book encourages readers to see learning as an ongoing process supported by useful strategies and constructive feedback.", "Psikolog Carol Dweck menjelaskan bagaimana keyakinan terhadap kecerdasan dan kemampuan memengaruhi respons seseorang terhadap tantangan, umpan balik, kegagalan, serta proses belajar. Dengan membandingkan pola pikir tetap dan pola pikir bertumbuh, ia mengulas dampak cara pandang tersebut dalam pendidikan, pekerjaan, hubungan, dan pengembangan diri. Pembaca didorong melihat pembelajaran sebagai proses berkelanjutan yang didukung strategi tepat dan masukan konstruktif.", "心理学家卡罗尔·德韦克探讨人们关于智力与能力的信念如何影响面对挑战、反馈、挫折和学习的方式。通过比较固定型与成长型思维，她讨论教育、工作、人际关系及个人成长，强调有效策略与建设性反馈。", "心理学者キャロル・ドゥエックは、知能や能力に関する信念が挑戦、助言、挫折、学習への反応にどう影響するかを考察する。固定的思考と成長思考を対比し、適切な方法と建設的な助言による継続的な学びを促す。", "심리학자 캐럴 드웩은 지능과 능력에 대한 믿음이 도전, 피드백, 실패와 학습에 대한 반응에 어떤 영향을 주는지 탐구한다. 고정형과 성장형 사고방식을 비교하며 효과적인 전략과 건설적 피드백을 통한 지속적인 학습을 강조한다.", "Психолог Кэрол Дуэк исследует, как представления об интеллекте и способностях влияют на реакцию на вызовы, обратную связь, неудачи и обучение. Сопоставляя фиксированное мышление и мышление роста, она подчёркивает роль эффективных стратегий и конструктивной обратной связи."),
    editions: [{language:'en',id:'13wLqPHDGz9cjX6_xE70pmp6MlXvPbDYB',pages:147}] }
];

const labels = {
 en: { read:'Read PDF', close:'Close reader', pages:'pages', category:'Books / E-books', translation:'Machine-translated' },
 id: { read:'Baca PDF', close:'Tutup pembaca', pages:'halaman', category:'Buku / E-book', translation:'Terjemahan mesin' },
 'zh-CN': { read:'阅读 PDF', close:'关闭阅读器', pages:'页', category:'书籍 / 电子书', translation:'机器翻译' },
 ja: { read:'PDF を読む', close:'閉じる', pages:'ページ', category:'書籍 / 電子書籍', translation:'機械翻訳' },
 ko: { read:'PDF 읽기', close:'닫기', pages:'페이지', category:'도서 / 전자책', translation:'기계 번역' },
 ru: { read:'Читать PDF', close:'Закрыть', pages:'стр.', category:'Книги / электронные книги', translation:'Машинный перевод' },
};
const detailLabels = {
 en: { view:'View details', close:'Close', abstract:'About this book', editions:'Available editions', curated:'Curated by', format:'Format', pages:'Pages', language:'Language', read:'Read book', note:'Collection selection, not a publisher endorsement.' },
 id: { view:'Lihat detail', close:'Tutup', abstract:'Tentang buku ini', editions:'Edisi tersedia', curated:'Dikurasi oleh', format:'Format', pages:'Halaman', language:'Bahasa', read:'Baca buku', note:'Kurasi koleksi, bukan pengesahan dari penerbit.' },
 'zh-CN': { view:'查看详情', close:'关闭', abstract:'关于本书', editions:'可用版本', curated:'策展人', format:'格式', pages:'页数', language:'语言', read:'阅读书籍', note:'馆藏精选，不代表出版社认证。' },
 ja: { view:'詳細を見る', close:'閉じる', abstract:'本書について', editions:'利用可能な版', curated:'選書', format:'形式', pages:'ページ数', language:'言語', read:'本を読む', note:'選書の印であり、出版社の認証ではありません。' },
 ko: { view:'상세 보기', close:'닫기', abstract:'책 소개', editions:'제공 판본', curated:'큐레이터', format:'형식', pages:'페이지', language:'언어', read:'책 읽기', note:'컬렉션 선정이며 출판사의 인증이 아닙니다.' },
 ru: { view:'Подробнее', close:'Закрыть', abstract:'О книге', editions:'Доступные издания', curated:'Куратор', format:'Формат', pages:'Страницы', language:'Язык', read:'Читать книгу', note:'Выбор куратора, а не подтверждение издателя.' },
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
      data-testid="ebook-cover-uniform" style={{aspectRatio: '2 / 3'}}>
      <img src={'/assets/ebook-covers/' + book.key + '.jpg'} alt={book.title} loading="lazy" decoding="async" width={width} height={height}
        className={isMindset ? 'absolute max-w-none object-contain' : 'block h-full w-full object-contain'}
        style={isMindset ? {width:'174.69%',height:'auto',left:'-30.86%',top:'-28.28%'} : undefined} />
    </div>
  );
}

// A separate details step mirrors the featured novel before the PDF is mounted.
function EbookDetails({book, language, onClose, onRead}: {book: Book; language: SupportedLanguage; onClose: () => void; onRead: (edition: Edition) => void}) {
  const ref = useRef<HTMLDialogElement>(null);
  const copy = labels[language] || labels.en;
  const detail = detailLabels[language] || detailLabels.en;
  useAxonDetail("book-"+book.key,true,ref,book.title,book.summary[language]||book.summary.en);
  const [edition, setEdition] = useState(() => book.editions.find(item => item.language === (language === 'id' ? 'id' : 'en')) || book.editions[0]);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const previous = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => { dialog.close(); document.body.style.overflow = previous; };
  }, []);
  return (
    <dialog ref={ref} data-testid="ebook-details-modal" aria-labelledby="ebook-details-title"
      onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if(e.target === e.currentTarget) onClose(); }}
      className="liquid-glass-card m-auto overflow-y-auto rounded-[28px] border border-[var(--border-line)] bg-[var(--bg-muted)] p-3.5 text-[var(--text-ink)] shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm sm:p-7" style={{width:"min(1060px, calc(100% - 24px))", maxHeight:"calc(100dvh - 24px)", maxWidth:"none",scrollbarWidth:"thin"}}>
      <button type="button" onClick={onClose} aria-label={detail.close} autoFocus className="liquid-glass-pill-btn absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full hover:text-[var(--accent-text)] sm:right-5 sm:top-5"><X className="h-4 w-4" aria-hidden="true"/></button>
      <div className="grid grid-cols-1 gap-3 pt-2 md:grid-cols-[220px_minmax(0,1fr)] md:gap-7 md:pt-0">
        <aside className="flex flex-row items-center justify-center gap-3 md:flex-col md:gap-4 md:border-r md:border-[var(--border-line)] md:pr-6">
          <div className="group w-[100px] shrink-0 sm:w-[160px] md:w-full md:max-w-[190px]"><EbookCover book={book}/></div>
          <div className="min-w-0 w-full max-w-[230px] text-center md:border-t md:border-[var(--border-line)] md:pt-3">
            <p className="font-ea-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">{detail.curated}</p>
            <img data-testid="ebook-curator-seal" src="/author-seal-certified.svg" alt="ANDZ" title={detail.note} width={96} height={96} decoding="async" className="mx-auto my-1 h-[68px] w-[68px] select-none object-contain md:h-[92px] md:w-[92px]"/>
            <p className="font-ea-display text-[13px] font-semibold leading-snug">Ananda Nur Daffa Zain</p>
          </div>
        </aside>
        <div className="min-w-0">
          <div className="text-center md:pr-6">
            <p className="font-ea-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-text)]">{copy.category} · PDF</p>
            <h2 id="ebook-details-title" className="mt-1.5 break-words font-serif text-[24px] font-semibold leading-[1.12] tracking-[-0.025em] sm:text-[34px]">{book.title}</h2>
            <p className="mt-1.5 text-[13px] font-semibold md:text-[14px]">{book.author}</p>
          </div>
          <p className="font-ea-mono mt-3 text-[10.5px] md:mt-6 font-semibold uppercase tracking-[0.12em] text-[var(--accent-text)]">{detail.abstract}</p>
          <p className="mt-1.5 text-[13px] leading-[1.6] text-[var(--text-ink)]/90 md:mt-2 md:text-[14px] md:leading-[1.7] md:text-justify">{book.summary[language] || book.summary.en}</p>
          <dl className="mt-3 grid grid-cols-3 md:mt-5 gap-1.5 rounded-2xl border border-[var(--border-line)] bg-[var(--bg-muted)]/30 p-1.5 text-center">
            {[[detail.format,'PDF'],[detail.pages,String(edition.pages)],[detail.language,editionName(edition)]].map(([label,value]) => <div key={label} className="min-w-0 rounded-xl border border-[var(--border-line)]/60 px-1 py-2"><dt className="font-ea-mono text-[9px] uppercase tracking-wide text-[var(--text-muted)]">{label}</dt><dd className="mt-1 break-words text-[13px] font-semibold">{value}</dd></div>)}
          </dl>
          <p className="font-ea-mono mt-3 text-center text-[10px] md:mt-5 font-semibold uppercase tracking-[0.15em] text-[var(--text-muted)]">{detail.editions}</p>
          <div className={`mt-2 grid gap-2 ${book.editions.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {book.editions.map(item => <button key={item.id} type="button" onClick={() => setEdition(item)} aria-pressed={item.id === edition.id}
              className={`liquid-glass-subcard min-w-0 rounded-xl border px-2 py-2 text-center transition-colors md:py-3 ${item.id === edition.id ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent-text)]' : 'border-[var(--border-line)]'}`}>
              <span className="block text-sm font-semibold">{editionName(item)}</span><span className="mt-1 block text-[11px] text-[var(--text-muted)]">{item.pages} {copy.pages}{item.translated ? ' · ' + copy.translation : ''}</span>
            </button>)}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[var(--border-line)] pt-3 md:mt-5 md:gap-3 md:pt-4">
            <button type="button" onClick={onClose} className="liquid-glass-pill-btn min-h-[44px] rounded-full px-3 text-[11px] font-semibold uppercase tracking-wide">{detail.close}</button>
            <button type="button" onClick={() => onRead(edition)} className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[var(--accent-btn)] px-3 text-[11px] font-semibold uppercase tracking-wide text-white shadow-[0_10px_22px_-12px_rgba(255,72,41,0.65)] hover:opacity-95"><BookOpen className="h-4 w-4 shrink-0" aria-hidden="true"/>{detail.read}</button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

export default function ExternalEbookCollection({ books, language }: { books: Book[]; language: SupportedLanguage }) {
  const [selected, setSelected] = useState<{ book: Book; edition: Edition } | null>(null);
  const copy = labels[language] || labels.en;
  const [details, setDetails] = useState<Book | null>(null);
  const detail = detailLabels[language] || detailLabels.en;
  const open = (book: Book) => setDetails(book);
  return (
    <>
      {books.length > 0 && <div data-testid="archive-external-ebooks" className="space-y-8">
        {books.map(book => (
          <article key={book.key} data-testid={'archive-ebook-' + book.key} className="liquid-glass-card relative overflow-hidden rounded-[28px] p-5 sm:p-7 lg:p-8">
            <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[var(--accent)]/[0.06] blur-3xl dark:bg-[var(--accent)]/[0.11]" />
            <div className="relative grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(210px,29%)_minmax(0,1fr)] lg:gap-9">
              <div className="mx-auto w-full max-w-[220px] shrink-0 md:max-w-[300px]">
                <button type="button" aria-label={detail.view + ': ' + book.title} onClick={() => open(book)}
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
                    <span key={edition.id} className={`liquid-glass-subcard inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-center tabular-nums ${book.editions.length === 1 ? 'sm:col-span-2' : ''}`}>
                      <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                      <span>PDF · {editionName(edition)} · {edition.pages} {copy.pages}{edition.translated ? ' · ' + copy.translation : ''}</span>
                    </span>
                  ))}
                </div>
                <div className="mt-5 border-t border-[var(--border-line)] pt-4">
                  <button type="button" onClick={() => open(book)}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-btn)] px-6 py-2 text-[11.5px] font-semibold tracking-[0.1em] text-white uppercase shadow-[0_14px_28px_-12px_rgba(255,72,41,0.68),inset_0_1px_0_rgba(255,255,255,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 active:translate-y-0 motion-reduce:transform-none"
                    aria-label={detail.view + ' — ' + book.title}>
                    <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true"/><span>{detail.view}</span><ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true"/>
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>}
      {details && !selected && <EbookDetails key={details.key} book={details} language={language} onClose={() => setDetails(null)} onRead={edition => setSelected({book:details,edition})} />}
      {selected && <PdfReader book={selected.book} edition={selected.edition} language={language} onClose={() => setSelected(null)} onChange={edition => setSelected({...selected,edition})} />}
    </>
  );
}
