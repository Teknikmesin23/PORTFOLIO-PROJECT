import { FAMILY_GALLERY_ARTWORKS } from './familyGallery';
import type { EliasBook } from '@/src/components/ui/elias-author-hero';
import type { GlassImage } from '@/src/components/ui/hanging-glass-gallery';
import type {
  CertificateItem,
  EducationMilestone,
  EssayItem,
  ProjectDevelopmentItem,
  ResearchPublication,
  WorkItem
} from '@/src/utils/portfolio';

export const AUTHOR_PROFILE = {
  fullName: 'Ananda Nur Daffa Zain',
  shortName: 'Daffa Zain',
  firstName: 'Daffa',
  lastName: 'Zain',
  handle: '@daffazain',
  email: 'zaindaffa2005@gmail.com',
  phone: '+62 813 1313 206',
  linkedinUrl: 'https://www.linkedin.com/in/ananda-nur-daffa-zain-381307289',
  githubUrl: 'https://github.com/DaffazainTM23',
  orcidUrl: 'https://orcid.org/0009-0007-5111-1607',
  instagramUrl: 'https://www.instagram.com/daffazain_28/',
  polimesinUrl: 'https://e-jurnal.pnl.ac.id/polimesin/article/viewFile/7558/5776',
  jrmUrl: 'https://doi.org/10.32497/jrm.v20i2.6709',
  cvPath: '/cv',
  addressLines: [
    'Jalan Kedung Borang RT03/RW03',
    'Dusun Sidamulya, Desa Binangun',
    'Kecamatan Bantarsari, Kabupaten Cilacap',
    'Jawa Tengah 53258'
  ] as const,
  coordinates: {
    lat: -7.542766441585907,
    lng: 108.91948746975689,
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Jalan%20Kedung%20Borang%20RT03%2FRW03%2C%20Dusun%20Sidamulya%2C%20Desa%20Binangun%2C%20Kecamatan%20Bantarsari%2C%20Kabupaten%20Cilacap%2C%20Jawa%20Tengah%2053258'
  },
  roles: ['Mechanical Eng. Undergraduate', 'Manufacturing & Energy', 'CAD & Research']
} as const;

export const RESEARCH_PUBLICATIONS: ResearchPublication[] = [
  {
    id: 'pub-polimesin-2026',
    title:
      'Predictive modeling of surface roughness and resultant force in CNC turning of AISI H13 using optimized artificial neural networks',
    journal: 'Jurnal Polimesin',
    year: '2026',
    url: 'https://e-jurnal.pnl.ac.id/polimesin/article/viewFile/7558/5776',
    accreditationNote: 'SINTA 2 Accredited Journal'
  },
  {
    id: 'pub-jrm-2025',
    title:
      'Clustering-Based Analysis of Fuel Efficiency and Emissions in Automotive Data Using PCA and K-Means',
    journal: 'Jurnal Rekayasa Mesin',
    year: '2025',
    url: 'https://doi.org/10.32497/jrm.v20i2.6709',
    accreditationNote: 'SINTA 3 Accredited Journal (Kemendikbudristek, 2024)'
  }
];

export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'cert-toefl-2025',
    officialTitle: 'TOEFL ITP Certificate of Achievement',
    issuer: 'ETS TOEFL ITP',
    year: '2025',
    issuedDate: '05 June 2025',
    score: '527',
    certificateNo: '14723739',
    category: 'credential',
    previewSrc: '/assets/certificates/thumbs/cert-toefl-2026.webp',
    url: '/assets/aistudio/TOEFL_ITP_3205ed78.png'
  },
  {
    id: 'cert-umy-grace-2025',
    officialTitle: 'Workshop on Research Publication and UMY Grace',
    issuer: 'Universitas Muhammadiyah Yogyakarta Library',
    year: '2025',
    issuedDate: '06 February 2025',
    certificateNo: '50/D.3-VII/II/2025',
    category: 'credential',
    previewSrc: '/assets/certificates/thumbs/cert-umy-grace-2025.webp',
    url: '/assets/aistudio/Pendampingan_Publikasi_UMY_Grace_-_Ananda_Nur_Daffa_Zain_7096b662.pdf'
  },
  {
    id: 'cert-materials-2024',
    officialTitle: 'Structure and Properties of Materials',
    issuer: 'Mechanical Engineering, Universitas Muhammadiyah Yogyakarta',
    year: '2024',
    issuedDate: '11 May 2024',
    category: 'credential',
    previewSrc: '/assets/certificates/thumbs/cert-materials-2024.webp',
    url: '/assets/aistudio/Sertifikat-Ananda_Nur_Daffa_Zain__890c2af5.pdf'
  },
  {
    id: 'cert-udayana-2024',
    officialTitle: 'Industrial Anniversary Webinar',
    issuer: 'Industrial Engineering, Faculty of Engineering, Universitas Udayana',
    year: '2024',
    issuedDate: '18 May 2024',
    certificateNo: 'B/123/UN14.2.5/KM.04.02/2024',
    category: 'credential',
    previewSrc: '/assets/certificates/thumbs/cert-unud-2025.webp',
    url: '/assets/aistudio/SERTIFIKAT_WEBINAR_TEKNIK_INDUSTRI_UNUD_e07e1d4f.png'
  },
  {
    id: 'cert-library-2023',
    officialTitle: 'Library User Education',
    issuer: 'Universitas Muhammadiyah Yogyakarta Library',
    year: '2023',
    issuedDate: '02 October 2023',
    certificateNo: '152/D.3-VII/IX/2023',
    category: 'credential',
    previewSrc: '/assets/certificates/thumbs/cert-library-2023.webp',
    url: '/assets/aistudio/Sertifikat_useredu2023_Ananda_Nur_Daffa_Zain_1fe9d428.pdf'
  },
  {
    id: 'cert-sinta3-2024',
    officialTitle: 'Journal Accreditation Certificate (SINTA 3)',
    issuer: 'Kemendikbudristek, Direktorat Jenderal Pendidikan Tinggi, Riset, dan Teknologi',
    year: '2024',
    issuedDate: '23 December 2020 (2020–2024)',
    score: 'SINTA 3',
    certificateNo: '200/M/KPT/2020',
    category: 'accreditation',
    previewSrc: '/assets/certificates/thumbs/cert-sinta3-2024.webp',
    url: '/assets/aistudio/Sinta_3_JRM_b2a57d2d.pdf'
  }
];

export const PORTFOLIO_WORKS: WorkItem[] = [
  {
    id: 'polimesin-cnc-2026',
    category: 'Publications',
    year: '2026',
    label: 'Journal Article',
    title:
      'Predictive modeling of surface roughness and resultant force in CNC turning of AISI H13 using optimized artificial neural networks',
    subtitle: 'Published manufacturing research on CNC turning optimization in Jurnal Polimesin (SINTA 2).',
    coverLines: ['CNC', 'Turning', 'AISI H13', 'ANN'],
    topics: ['CNC Machining', 'Surface Roughness', 'ANN'],
    art: 'sunrise',
    colors: { cover: '#241918', type: '#f5f1ea', spine: '#e84a2d' },
    publisher: 'Jurnal Polimesin (SINTA 2)',
    chapter: 'Published Paper',
    chapterTitle: 'CNC turning predictive modelling',
    excerpt:
      'Predictive modeling of surface roughness and resultant cutting force during CNC turning of AISI H13 tool steel using optimized artificial neural networks.',
    extendedExcerpt: [
      'This manufacturing study investigates machining parameters (cutting speed, feed rate, and depth of cut) in CNC turning of hardened AISI H13 steel.',
      'Optimized artificial neural network (ANN) architectures are trained and evaluated on experimental measurements to predict both surface roughness and resultant cutting forces reliably.',
      'Published in Jurnal Polimesin (2026), accredited SINTA 2.'
    ],
    takeaways: [
      'Links experimental CNC machining measurements with predictive neural modelling.',
      'Evaluates model accuracy for both surface finish and resultant tool forces.',
      'Supports process planning for hard-to-machine tool steels.'
    ],
    externalUrl: RESEARCH_PUBLICATIONS[0].url
  },
  {
    id: 'jrm-pca-kmeans-2025',
    category: 'Publications',
    year: '2025',
    label: 'Journal Article',
    title:
      'Clustering-Based Analysis of Fuel Efficiency and Emissions in Automotive Data Using PCA and K-Means',
    subtitle: 'Data-driven energy and emissions profiling published in Jurnal Rekayasa Mesin (SINTA 3).',
    coverLines: ['Fuel &', 'Emissions', 'PCA +', 'K-Means'],
    topics: ['Energy', 'PCA', 'K-Means'],
    art: 'lamp',
    colors: { cover: '#1a2722', type: '#f3f1eb', spine: '#3b6a56' },
    publisher: 'Jurnal Rekayasa Mesin (SINTA 3)',
    chapter: 'Published Paper',
    chapterTitle: 'Automotive energy & emissions clustering',
    excerpt:
      'Applying Principal Component Analysis (PCA) and K-Means clustering to uncover clear performance regimes across automotive fuel efficiency and exhaust emissions datasets.',
    extendedExcerpt: [
      'High-dimensional automotive specification and emissions records are reduced with PCA to isolate primary variance drivers across fuel consumption and pollutant output.',
      'K-Means clustering groups vehicle operating profiles into interpretable clusters, supporting comparative energy and environmental evaluation.',
      'Published in Jurnal Rekayasa Mesin (2025), accredited SINTA 3 by Kemendikbudristek.'
    ],
    takeaways: [
      'Dimensionality reduction with PCA preserves key thermal and fuel trends.',
      'Unsupervised clustering benchmarks efficiency vs. emissions trade-offs.',
      'Reproducible analytical workflow implemented in Python.'
    ],
    externalUrl: RESEARCH_PUBLICATIONS[1].url
  },
  {
    id: 'pertamina-rla-wtp',
    category: 'Monographs',
    label: 'Industrial Internship',
    title: "Tank Thickness Distribution Analysis as a Basis for Follow-up Inspection Planning at the Water Treatment Plant (WTP)",
    subtitle: "Descriptive analysis of tank shell thickness measurements to support follow-up inspection planning.",
    coverLines: ["Tank", "Thickness", "WTP"],
    topics: ["Thickness Distribution", "UT Inspection", "Inspection Planning"],
    art: 'path',
    colors: { cover: '#211c2c', type: '#f3f0f8', spine: '#6f5ca0' },
    publisher: 'PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan',
    chapter: 'Industrial Internship',
    chapterTitle: "Thickness Distribution and Inspection Planning",
    excerpt: "Descriptive analysis of tank shell thickness measurements to support follow-up inspection planning.",
    extendedExcerpt: ["During my industrial internship at PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan, I analyzed existing ultrasonic thickness inspection records for two tanks at the Water Treatment Plant (WTP). The work focused on shell thickness across seven courses, using secondary inspection data from a single measurement period.", "I organized the measured values by shell course and documented position, compared the distribution of thickness, and evaluated measurement coverage. Relatively low readings and undocumented locations were identified as priorities for repeat or additional inspections.", "The study provides a descriptive basis for planning follow-up inspections. A single measurement period is insufficient to establish corrosion rate, remaining service life, or operational fitness."],
    takeaways: ["Evaluate actual thickness distribution and variation by shell course.", "Map documented measurement coverage and identify inspection gaps.", "Recommend repeat and additional measurement locations based on available evidence."]
  },
  {
    id: 'umy-lab-assistant',
    category: 'Essays',
    label: 'Academic Experience',
    title: 'Laboratory Teaching Assistant: Engineering Mechanics Physics and Materials',
    subtitle:
      'Guided first-year Mechanical Engineering students through experiments, measurements, and report preparation in Engineering Mechanics Physics and Structure and Properties of Materials practicums.',
    coverLines: ['Mechanics', '&', 'Materials', 'Lab'],
    topics: ['Mechanics Lab', 'Material Testing', 'Student Mentoring'],
    art: 'days',
    colors: { cover: '#19232e', type: '#f1f4f8', spine: '#3f6c91' },
    publisher: 'Laboratorium Teknik Mesin, Universitas Muhammadiyah Yogyakarta',
    chapter: 'Academic Experience',
    chapterTitle: 'Laboratory Mentoring and Reporting',
    excerpt:
      'Guided first-year Mechanical Engineering students through experiments, measurements, and report preparation in Engineering Mechanics Physics and Structure and Properties of Materials practicums.',
    extendedExcerpt: [
      'As a laboratory teaching assistant, I guided first-year Mechanical Engineering students in carrying out experimental procedures, operating measurement instruments, and recording observations. In the Engineering Mechanics Physics practicum, I helped students understand statics, force equilibrium, and the effect of gravity on objects through hands-on experiments.',
      'In the Structure and Properties of Materials practicum, I assisted students in understanding steel hardness testing, reading tensile strength (TS) and yield strength (YS) results, and observing steel microstructure. Throughout each session, I ensured students followed procedures accurately, helped them recognize errors, and guided data processing and practicum report writing.'
    ],
    takeaways: [
      'Guided first-year students in using measurement instruments and following proper practicum procedures.',
      'Helped students understand statics, force equilibrium, and mechanical property test results for steel.',
      'Mentored students in interpreting experimental outcomes and compiling their practicum reports.'
    ]
  }
];

export const PROJECT_DEVELOPMENTS: ProjectDevelopmentItem[] = [
  {
    id: 'mech-ai-engineer',
    title: 'MECH AI Engineer',
    description:
      'Machine learning platform to analyze engineering data, compare model performance, and generate predictions.',
    url: 'https://mechengineer.netlify.app/'
  },
  {
    id: 'zenn-markets',
    title: 'ZENN Markets',
    description:
      'Financial market monitoring dashboard featuring TradingView charts, an economic calendar, and trading session schedules.',
    url: 'https://zennmarkets.live/'
  },
  {
    id: 'ramaplus-by-zain',
    title: 'RamaPlus by Zain',
    description:
      'Ramadan companion web app bringing together imsakiyah timetables, prayer times, daily supplications, and Qur’an reading.',
    url: 'https://ramaplusbyzain.lovable.app/'
  },
  {
    id: 'myclass-engineering',
    title: 'MyClass Engineering',
    description:
      'Academic dashboard to organize class schedules, track assignment deadlines, and follow research progress in one workspace.',
    url: 'https://myclassengineering.lovable.app/'
  }
];

export const HERO_BOOKS: EliasBook[] = PORTFOLIO_WORKS.map((w) => ({
  label: w.label,
  title: w.title,
  coverLines: w.coverLines,
  topics: w.topics,
  art: w.art,
  colors: w.colors,
  chapter: w.chapter,
  chapterTitle: w.chapterTitle,
  text: w.excerpt
}));

export const EDUCATION_MILESTONES: EducationMilestone[] = [
  {
    id: 'edu-sdn',
    date: '2011-07-15',
    period: '2011 - 2017',
    stage: '05 · Primary School',
    title: 'Primary School',
    institution: 'SDN 04 Binangun',
    location: 'Cilacap, Central Java, Indonesia',
    locationUrl: 'https://maps.app.goo.gl/a5ktVh2An2DgjwJQ8',
    locationType: 'school',
    logoUrl: 'https://res.cloudinary.com/df0razmlr/image/upload/v1786719547/LOGO_SD_ai6nfa.png',
    badgeCode: 'SDN 04',
    focus: 'Foundational Sciences & Mathematics',
    honors: 'Primary Education',
    summary: 'Completed primary education at SDN 04 Binangun (2011 - 2017).',
    visual: 'foundation'
  },
  {
    id: 'edu-smp',
    date: '2017-07-17',
    period: '2017 - 2020',
    stage: '04 · Junior High School',
    title: 'Junior High School',
    institution: 'SMP Negeri 1 Kawunganten',
    location: 'Cilacap, Central Java, Indonesia',
    locationUrl: 'https://maps.app.goo.gl/2k8zCVtxp4nLizDLA',
    locationType: 'school',
    logoUrl: 'https://res.cloudinary.com/df0razmlr/image/upload/v1786719896/logo_smp1_ww2vwq.png',
    badgeCode: 'SMPN 1',
    focus: 'Mathematics & General Science',
    honors: 'Junior Secondary Education',
    summary: 'Completed junior high school at SMP Negeri 1 Kawunganten (2017 - 2020).',
    visual: 'olympiad'
  },
  {
    id: 'edu-sma',
    date: '2020-07-20',
    period: '2020 - 2023',
    stage: '03 · Senior High School',
    title: 'Mathematics and Natural Sciences (MIPA)',
    institution: 'SMA Negeri 1 Bantarsari',
    location: 'Cilacap, Central Java, Indonesia',
    locationUrl: 'https://maps.app.goo.gl/gYEdpCtt7tbXpe8FA',
    locationType: 'school',
    logoUrl: 'https://res.cloudinary.com/df0razmlr/image/upload/v1786719548/LOGO_SMA_psonx2.png',
    badgeCode: 'SMAN 1',
    focus: 'Mathematics & Natural Sciences (MIPA)',
    honors: 'Natural Sciences Track',
    summary:
      'Completed senior high school in the Mathematics and Natural Sciences (MIPA) track at SMA Negeri 1 Bantarsari (2020 - 2023).',
    visual: 'informatics'
  },
  {
    id: 'edu-umy',
    date: '2023-09-01',
    period: '2023 - Present',
    stage: '01 · Undergraduate Degree',
    title: 'Bachelor of Mechanical Engineering',
    institution: 'Universitas Muhammadiyah Yogyakarta',
    location: 'Yogyakarta, Indonesia',
    locationUrl: 'https://maps.app.goo.gl/7UAkf9wqYBofeFSE7',
    locationType: 'university',
    logoUrl: 'https://res.cloudinary.com/df0razmlr/image/upload/v1776131702/Umy-logo_i6mzai.gif',
    badgeCode: 'UMY',
    focus: 'Manufacturing, Welding, Materials, Fluid Systems & Solar Energy',
    honors: 'Laboratory Teaching Assistant',
    summary:
      'Academic coursework includes manufacturing processes, welding, engineering materials, fluid systems, and solar energy.',
    visual: 'thesis'
  },
  {
    id: 'edu-cgu',
    date: '2025-09-01',
    period: 'September 2025 - February 2026',
    stage: '02 · Student Exchange',
    title: 'Student Exchange Programme',
    institution: 'Chang Gung University, Taiwan',
    location: 'Taoyuan, Taiwan',
    locationUrl: 'https://maps.app.goo.gl/m6WTZEYoSR1fPakf9',
    locationType: 'university',
    logoUrl: 'https://res.cloudinary.com/df0razmlr/image/upload/v1786720030/LOGO_CGU_kb9nex.png',
    badgeCode: 'CGU',
    focus: 'CAE, Materials & Surface Analysis, Programming & Communication',
    honors: 'One-Semester Exchange',
    summary:
      'Completed a semester-long exchange with coursework in computer-aided engineering, materials and surface analysis, programming, and engineering communication.',
    visual: 'studio'
  }
];

export interface GalleryPlateItem extends GlassImage {
  id: string;
  title: string;
  metaType: 'location' | 'category';
  meta: string;
  description: string;
}

export const GALLERY_ARTWORKS: GalleryPlateItem[] = [
  {
    id: 'gal-taipei-101',
    src: 'https://res.cloudinary.com/df0razmlr/image/upload/v1771712564/PP_WEB_ianvph.jpg',
    alt: 'Night Beneath Taipei 101',
    title: 'Night Beneath Taipei 101',
    metaType: 'location',
    meta: 'Taipei 101, Taipei, Taiwan',
    description:
      'A monochrome portrait captured at night beneath Taipei 101. Light from the tower and surrounding streets accentuates its silhouette and architectural lines.',
    focalX: 0.5,
    focalY: 0.38
  },
  {
    id: 'gal-bitoujiao-coast',
    src: 'https://res.cloudinary.com/df0razmlr/image/upload/v1765529074/9cc8fb8d-03c1-4764-9b07-781023b94597_czkw89.jpg',
    alt: 'With Friends Along the Bitoujiao Coast',
    title: 'With Friends Along the Bitoujiao Coast',
    metaType: 'location',
    meta: 'Bitoujiao, New Taipei City, Taiwan',
    description:
      'A group photograph with friends at Bitoujiao, framed by the open ocean and coastal slopes in the background.',
    focalX: 0.5,
    focalY: 0.44
  },
  {
    id: 'gal-mirror-portrait',
    src: 'https://res.cloudinary.com/df0razmlr/image/upload/v1796932655/GAMBAR_1_spnwve.jpg',
    alt: 'Portrait in the Mirror',
    title: 'Portrait in the Mirror',
    metaType: 'category',
    meta: 'Personal Portrait',
    description:
      'A mirror-reflection portrait wearing a black shirt under warm indoor light. Illuminated lines along the wall and the mirror arch frame the composition.',
    focalX: 0.5,
    focalY: 0.36
  },
  {
    id: 'gal-pertamina-internship',
    src: 'https://res.cloudinary.com/df0razmlr/image/upload/v1796932655/GAMBAR_2_ss4wd0.jpg',
    alt: 'Industrial Internship at Pertamina',
    title: 'Industrial Internship at Pertamina',
    metaType: 'category',
    meta: 'Industrial Experience',
    description:
      'A photograph in front of the Pertamina project office with industrial plant units in the background. During my internship at Refinery Unit V Balikpapan, I conducted equipment remaining life assessment and mapped assessed units on the Water Treatment Plant and boiler area layout drawings.',
    focalX: 0.5,
    focalY: 0.36
  },
  {
    id: 'gal-formosa-museum',
    src: 'https://res.cloudinary.com/df0razmlr/image/upload/v1765529283/27bf9efc-e244-4b6f-9d65-886595ac3ff1_imkret.jpg',
    alt: 'Tracing Formosa History',
    title: 'Tracing Formosa History',
    metaType: 'location',
    meta: 'Formosa Plastics Group Museum, Chang Gung University, Taiwan',
    description:
      'Inside the Chang Gung University campus museum, an exhibition traces the history and development of Formosa Plastics Group. This photograph captures one display: a dusk panorama of industrial facilities arranged across wall-mounted panels.',
    focalX: 0.5,
    focalY: 0.48
  },
  {
    id: 'gal-polymer-lab-cgu',
    src: 'https://res.cloudinary.com/df0razmlr/image/upload/v1765529073/116ab595-68f1-4f49-a073-a09924e731ae_zjdg9f.jpg',
    alt: 'Polymer Laboratory at CGU',
    title: 'Polymer Laboratory at CGU',
    metaType: 'location',
    meta: 'Polymer Laboratory, Chang Gung University, Taiwan',
    description:
      'A view inside the Polymer Laboratory at Chang Gung University. Workbenches, reagent bottles, and instruments illustrate the research setting I worked in during the student exchange programme.',
    focalX: 0.5,
    focalY: 0.5
  },
  ...FAMILY_GALLERY_ARTWORKS
];

export const JOURNAL_ESSAYS: EssayItem[] = [
  {
    id: 'architecture-of-unclaimed-time',
    issue: 'No. 42',
    date: 'Nov 2026',
    title: 'Thermal Boundaries & Unhurried Testing',
    topic: 'Time',
    readTime: '6 min read',
    summary:
      'Why steady-state engineering insight surfaces during disciplined laboratory verification rather than rushed sprint assumptions.',
    pullQuote: 'A boundary condition skipped today returns as a structural failure tomorrow.',
    body: [
      'Across CAD assemblies and thermal fluid models, clean solutions rarely arrive from guessing faster parameters.',
      'Checking steady-state energy balance, measuring ambient losses patiently, and validating safety margins in quiet workbench sessions keeps hardware dependable.',
      'Engineering clarity is simply respecting physics before writing a final report.'
    ]
  },
  {
    id: 'friction-as-a-design-ally',
    issue: 'No. 41',
    date: 'Oct 2026',
    title: 'Mechanical Friction as a Design Ally',
    topic: 'Behavior',
    readTime: '5 min read',
    summary:
      'From damped rotary hinges to weighted interactive dials, calibrated physical resistance elevates human control.',
    pullQuote: 'Zero friction invites carelessness; calibrated damping invites precision.',
    body: [
      'Whether designing a precision micrometer detent or a spatial 3D interface, feedback under the hand transforms guesswork into confidence.',
      'Physical intuition belongs in modern software just as much as it belongs on the CNC floor.'
    ]
  },
  {
    id: 'against-performative-output',
    issue: 'No. 40',
    date: 'Sep 2026',
    title: 'Tolerance Discipline in CNC Prototypes',
    topic: 'Work',
    readTime: '7 min read',
    summary:
      'Choosing realistic ISO fits, chamfered reliefs, and manufacturable tooling clearances over fragile theoretical geometry.',
    pullQuote: 'An ideal CAD render that cannot be milled cleanly is still an unfinished sketch.',
    body: [
      'Sharp internal corners look crisp in shaded viewports, yet stall endmills on real 3-axis machining centers.',
      'Designing with tool radii, stack-up margins, and inspection datum surfaces in mind produces components that assemble cleanly on the first run.'
    ]
  },
  {
    id: 'grammar-of-attention',
    issue: 'No. 39',
    date: 'Aug 2026',
    title: 'The Grammar of Free-Body Clarity',
    topic: 'Attention',
    readTime: '4 min read',
    summary:
      'How drawing unambiguous load vectors simplifies both collaborative reviews and structural FEA setups.',
    pullQuote: 'When every force path is named, half of the optimization challenge solves itself.',
    body: [
      'The sharpest R&D alignment starts by sketching exact supports, bearing loads, and moments on a clean sheet.',
      'Shared visual clarity saves weeks of misplaced simulation runs across teams.'
    ]
  },
  {
    id: 'typewriters-and-second-drafts',
    issue: 'No. 38',
    date: 'Jul 2026',
    title: 'From Blue-Line Proofs to Digital Twins',
    topic: 'Work',
    readTime: '5 min read',
    summary:
      'Bridging classic engineering drafting standards with interactive Three.js instrumentation on the modern web.',
    pullQuote: 'Classic drafting taught proportion; WebGL brings those sections into motion.',
    body: [
      'Every mechanical drawing carries centuries of communication discipline: line weights, projection views, and callouts.',
      'Bringing that typographic restraint into interactive 3D web experiences delivers rare clarity and visual balance.'
    ]
  }
];
