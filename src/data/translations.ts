import { FAMILY_GALLERY_LOCALIZATIONS } from './familyGallery';
import type { CvTemplateId, SupportedLanguage } from '@/src/utils/portfolio';

export type { SupportedLanguage };

export interface LanguageOption {
  code: SupportedLanguage;
  short: string;
  nativeName: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', short: 'ENG', nativeName: 'English' },
  { code: 'id', short: 'IDN', nativeName: 'Bahasa Indonesia' },
  { code: 'zh-CN', short: 'CHN', nativeName: '简体中文' },
  { code: 'ja', short: 'JPN', nativeName: '日本語' },
  { code: 'ko', short: 'KOR', nativeName: '한국어' },
  { code: 'ru', short: 'RUS', nativeName: 'Русский' }
];

export interface SkillGroupTranslation {
  id: string;
  title: string;
  items: string[];
  note?: string;
}

export interface EducationPrimaryTranslation {
  id: 'edu-umy' | 'edu-cgu';
  institution: string;
  degree: string;
  period: string;
  description: string;
  locationLabel: string;
  locationUrl: string;
}

export interface EducationEarlierTranslation {
  id: 'edu-sma' | 'edu-smp' | 'edu-sdn';
  institution: string;
  level: string;
  period: string;
  track?: string;
  locationLabel: string;
  locationUrl: string;
}

export interface CertificateTranslation {
  displayTitle: string;
  issuerLabel?: string;
  categoryLabel: string;
  ctaLabel: string;
}

export interface WorkItemTranslation {
  label: string;
  title: string;
  subtitle: string;
  coverLines: string[];
  topics: string[];
  publisher: string;
  chapter: string;
  chapterTitle: string;
  excerpt: string;
  extendedExcerpt: string[];
  takeaways: string[];
}

export interface PortfolioTranslations {
  nav: {
    home: string;
    about: string;
    education: string;
    works: string;
    certificates: string;
    gallery: string;
    journal: string;
    location: string;
    contact: string;
    cv: string;
    menu: string;
    close: string;
    directoryLabel: string;
    statusLabel: string;
  };
  controls: {
    lightMode: string;
    darkMode: string;
    languageLabel: string;
    viewCv: string;
    downloadPdf: string;
    backToPortfolio: string;
    collaborate: string;
  };
  hero: {
    roles: [string, string, string];
    headline: [string, string, string];
    description: string;
    letterEyebrow: string;
    letterGreeting: string;
    letterStamp: string;
    letterPostmark: string;
    letterSealing: string;
    letterCounter: string;
    letterMessages: string[];
    letterCategories: string[];
    bookOpen: string;
    bookClose: string;
    portraitAlt: string;
  };
  about: {
    eyebrow: string;
    heading: string;
    bio: string;
    publicationRefLabel: string;
    ctaWorks: string;
    ctaViewCv: string;
    ctaGallery: string;
    dossierAria: string;
    skillsHeading: string;
    skillsSubheading: string;
    skillGroups: SkillGroupTranslation[];
    pillars: Array<{
      id: string;
      title: string;
      subtitle: string;
      body: string;
      highlights: string[];
    }>;
    stats: Array<{ value: string; label: string }>;
  };
  education: {
    eyebrow: string;
    heading: string;
    autoOn: string;
    autoPaused: string;
    focusLabel: string;
    distinctionLabel: string;
    higherEdHeading: string;
    earlierEdHeading: string;
    chronicleHeading: string;
    viewSchoolDetail: string;
    primaryEntries: EducationPrimaryTranslation[];
    earlierEntries: EducationEarlierTranslation[];
    timelineOverrides: Record<
      string,
      {
        stage: string;
        title: string;
        period: string;
        focus: string;
        honors: string;
        summary: string;
        locationLabel: string;
      }
    >;
  };
  books: {
    eyebrow: string;
    heading: string;
    readExcerpt: string;
    viewPublication: string;
    keyHighlightsLabel: string;
    groups: {
      publicationsTitle: string;
      experienceTitle: string;
      projectsTitle: string;
      projectsReadyHeading: string;
      projectsReadyDescription: string;
      projectsSlotTitleLabel: string;
      projectsSlotDescLabel: string;
      projectsSlotLinkLabel: string;
      viewProjectLink: string;
      projects: Record<string, { description: string }>;
    };
    categories: {
      All: string;
      Publications: string;
      Experience: string;
      Projects: string;
      Monographs: string;
      Essays: string;
    };
    items: Record<string, WorkItemTranslation>;
  };
  certificates: {
    eyebrow: string;
    heading: string;
    lead: string;
    officialTitleLabel: string;
    scoreLabel: string;
    certNoLabel: string;
    accreditationBadge: string;
    credentialBadge: string;
    modalNote: string;
    modalPublicationLinkLabel: string;
    openOriginalBtn: string;
    openDocumentShort: string;
    zoomResetLabel: string;
    keyboardHint: string;
    items: Record<string, CertificateTranslation>;
  };
  gallery: {
    eyebrow: string;
    heading: string;
    nowFront: string;
    stageEyebrow: string;
    stageTitle: string;
    stageCaption: string;
    inspectButton: string;
    previousButton: string;
    nextButton: string;
    locationLabel: string;
    categoryLabel: string;
    plates: Array<{
      id: string;
      title: string;
      metaType: 'location' | 'category';
      meta: string;
      description: string;
    }>;
  };
  journal: {
    eyebrow: string;
    heading: string;
    searchPlaceholder: string;
    emptyText: string;
    resetFilters: string;
    topics: {
      All: string;
      Behavior: string;
      Work: string;
      Attention: string;
      Time: string;
      Berkshire: string;
    };
    berkshireUi: {
      archiveCountNote: string;
      showAllLetters: string;
      collapseLetters: string;
      authorAttribution: string;
      fiscalYearPrefix: string;
      publishedLabel: string;
      originalSourceBtn: string;
      downloadPdfBtn: string;
      previousLetterBtn: string;
      nextLetterBtn: string;
      textSizeLabel: string;
      readingProgressLabel: string;
      analyzeWithGeminiBtn: string;
      analyzingWithGemini: string;
      translatingWithGemini: string;
      cachedLabel: string;
      permissionBadgeDigest: string;
      permissionBadgeAuthorized: string;
      verifiedMetricsHeading: string;
      decadeLabels: {
        all: string;
        '2020s': string;
        '2010s': string;
        '2000s': string;
        '1990s': string;
        '1970s-80s': string;
      };
    };
    essays: Record<
      string,
      {
        title: string;
        date: string;
        readTime: string;
        summary: string;
        pullQuote: string;
        body: string[];
      }
    >;
  };
  map: {
    eyebrow: string;
    heading: string;
    baseBadge: string;
    addressHeading: string;
    address1Label: string;
    address1Value: string;
    address2Label: string;
    address2Value: string;
    openGoogleMaps: string;
    recenterMap: string;
    cilacapTooltip: string;
    yogyakartaTooltip: string;
  };
  contact: {
    eyebrow: string;
    heading: string;
    lead: string;
    professionalLinksLabel: string;
    collabEyebrow: string;
    collabTracks: Array<{ id: string; label: string; scope: string }>;
    directEmailLabel: string;
    directPhoneLabel: string;
    directHint: string;
    emailCopied: string;
    phoneCopied: string;
    copyFailed: string;
    directEmailSubject: string;
    directEmailBody: string;
    directWhatsappBody: string;
    socialLabels: {
      whatsapp: string;
      github: string;
      orcid: string;
      linkedin: string;
      instagram: string;
    };
    viewCv: string;
    sheetTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    optionalBadge: string;
    countryLabel: string;
    countryPlaceholder: string;
    countrySearchPlaceholder: string;
    countryNoMatch: string;
    templateAutoIdBadge: string;
    templateAutoEnBadge: string;
    topicLabel: string;
    messageLabel: string;
    messageHelper: string;
    messagePlaceholder: string;
    avgReply: string;
    submitLabel: string;
    previewEyebrow: string;
    previewHeading: string;
    previewEmailTab: string;
    previewWhatsappTab: string;
    previewSubjectLabel: string;
    previewEmailBodyLabel: string;
    previewWhatsappBodyLabel: string;
    openEmailApp: string;
    openWhatsAppApp: string;
    editForm: string;
    validationName: string;
    validationEmail: string;
    validationCountry: string;
    validationMessage: string;
    templates: {
      emailGreeting: string;
      emailIntroPrefix: string;
      emailIntroSuffix: string;
      emailClosingThanks: string;
      emailSignOff: string;
      replyEmailPrefix: string;
      whatsappGreetingPrefix: string;
      whatsappGreetingSuffix: string;
      whatsappClosingThanks: string;
    };
    topics: string[];
  };
  cv: {
    eyebrow: string;
    roleSubtitle: string;
    addressValue: string;
    backToPortfolio: string;
    downloadPdf: string;
    generatingPdf: string;
    templateLabel: string;
    templates: Record<CvTemplateId, { name: string; subtitle: string }>;
    portfolioLinkLabel: string;
    emailLabel: string;
    linkedinLabel: string;
    githubLabel: string;
    orcidLabel: string;
    sections: {
      summary: string;
      education: string;
      experience: string;
      engineeringExperience: string;
      publications: string;
      technicalSkills: string;
      skillsAndCerts: string;
      certsAndLanguages: string;
    };
    summaryText: string;
    experience: Array<{
      role: string;
      organization: string;
      period: string;
      location: string;
      details: string;
      bullets: string[];
    }>;
    viewPublicationLabel: string;
    accreditationDocLabel: string;
    sinta2AccreditationLabel: string;
    technicalSkillsLabel: string;
    certificationsLabel: string;
    languagesLabel: string;
    languagesValue: string;
  };
  footer: {
    newsletterLabel: string;
    statusLabel: string;
    privacy: string;
    terms: string;
    sayHi: string;
    credit: string;
  };
}

export const TRANSLATIONS: Record<SupportedLanguage, PortfolioTranslations> = {
  en: {
    nav: {
      home: 'Home',
      about: 'Bio & Skills',
      education: 'Education',
      works: 'Publications & Experience',
      certificates: 'Certificates',
      gallery: 'Gallery',
      journal: 'Reading & Notes Archive',
      location: 'Location',
      contact: 'Contact',
      cv: 'View CV',
      menu: 'Menu',
      close: 'Close',
      directoryLabel: 'Directory · Engineering & Studio',
      statusLabel: 'Mechanical Engineering'
    },
    controls: {
      lightMode: 'Light',
      darkMode: 'Dark',
      languageLabel: 'Language',
      viewCv: 'View CV',
      downloadPdf: 'Download PDF',
      backToPortfolio: 'Back to Portfolio',
      collaborate: 'Start Collaboration'
    },
    hero: {
      roles: ['Mechanical Eng. Undergraduate', 'Manufacturing & Energy', 'CAD & Research'],
      headline: ['Precision systems,', 'mechanical craft,', 'thoughtful design.'],
      description:
        'Ananda Nur Daffa Zain, a Mechanical Engineering undergraduate at Universitas Muhammadiyah Yogyakarta focused on manufacturing, piping, energy, and engineering web tools.',
      letterEyebrow: 'Engineering & studio note',
      letterGreeting: 'Dear tomorrow,',
      letterStamp: 'Seal & send',
      letterPostmark: 'Tomorrow',
      letterSealing: 'Sealed for tomorrow',
      letterCounter: 'Note',
      letterCategories: ["Engineering Notes", "Life Reflections", "Motivation", "Gratitude", "New Hopes"],
      letterMessages: [
        "I will approach every measurement with care and honesty.",
        "I want what I learn in engineering to benefit others.",
        "Loss has taught me that love does not end when someone is gone.",
        "I do not need to arrive first. What matters is that I keep moving.",
        "Some dreams take longer to reach. I can always begin again.",
        "When plans change, I will choose patience over giving up.",
        "I hope the life I build honours the people who helped me grow.",
        "I will make room for gratitude, even on ordinary days.",
        "May the coming year bring courage to grow and patience to learn.",
        "I hope to build a future that makes the people I love proud."
      ],
      bookOpen: 'Open',
      bookClose: 'Close and show the next publication',
      portraitAlt: 'Portrait of Ananda Nur Daffa Zain'
    },
    about: {
      eyebrow: '01 · Biography & Core Skills',
      heading: 'Mechanical rigor meets practical engineering.',
      bio: 'I’m Ananda Nur Daffa Zain, a Mechanical Engineering undergraduate at Universitas Muhammadiyah Yogyakarta with interests in manufacturing, piping, and energy. During my studies, I undertook an industrial internship at PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan, and completed a semester-long exchange at Chang Gung University in Taiwan. As a laboratory teaching assistant, I guided students through measurements and helped them connect their experimental results with engineering theory. I contributed to published manufacturing research on CNC machining and have developed websites to support learning.',
      publicationRefLabel: 'Jurnal Polimesin: CNC turning research article',
      ctaWorks: 'Publications & Projects',
      ctaViewCv: 'View CV',
      ctaGallery: '3D Glass Gallery →',
      dossierAria: 'Engineering & Practice Dossier',
      skillsHeading: 'Skills & Technical Competencies',
      skillsSubheading: 'Manufacturing · CAE · Data Analysis · Digital Tools · Leadership',
      skillGroups: [
        {
          id: 'mech-lab',
          title: 'Mechanical Engineering & Laboratory Practice',
          items: [
            'CAD Modelling (SolidWorks)',
            'CAE Simulation',
            'Structural Analysis',
            'Engineering Measurements',
            'Experimental Testing',
            'Interpretation of Test Results'
          ]
        },
        {
          id: 'research-data',
          title: 'Research & Data Analysis',
          items: [
            'Experimental Data Analysis',
            'Predictive Modelling',
            'Model Evaluation',
            'Research Visualisation',
            'Scientific Writing'
          ]
        },
        {
          id: 'software-digital',
          title: 'Software & Digital Tools',
          items: [
            'Microsoft Office',
            'Python',
            'MATLAB',
            'Google Colab',
            'GitHub',
            'Website Development'
          ]
        },
        {
          id: 'comm-leadership',
          title: 'Communication & Leadership',
          items: [
            'Laboratory Instruction',
            'Technical Presentation',
            'Team Coordination',
            'Stakeholder Communication'
          ],
          note: 'Indonesian: Native. English: Intermediate.'
        }
      ],
      pillars: [
        {
          id: 'philosophy',
          title: 'Manufacturing & Piping',
          subtitle: 'Connecting shop-floor tolerances with industrial plant practice.',
          body: 'Grounded in manufacturing processes, welding, engineering materials, and industrial refinery internship experience at PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan.',
          highlights: [
            'Parametric CAD modelling in SolidWorks & CAE structural validation',
            'CNC turning research and experimental surface roughness evaluation',
            'Exposure to industrial refinery piping and process energy systems'
          ]
        },
        {
          id: 'research',
          title: 'Laboratory & Research',
          subtitle: 'Turning empirical measurements into validated engineering models.',
          body: 'Serving as a laboratory teaching assistant at Universitas Muhammadiyah Yogyakarta while publishing data-driven research on CNC machining and automotive emissions.',
          highlights: [
            'Guided undergraduate students in engineering measurements and test interpretation',
            'Predictive ANN modelling in Jurnal Polimesin (2026) & PCA/K-Means in Jurnal Rekayasa Mesin (2025)',
            'Scientific data visualisation and evaluation using Python, MATLAB, and Google Colab'
          ]
        },
        {
          id: 'recognition',
          title: 'Global Exchange & Web',
          subtitle: 'Cross-cultural engineering study and interactive learning tools.',
          body: 'Completed a semester-long student exchange at Chang Gung University, Taiwan, combining engineering communication with website development that supports technical learning.',
          highlights: [
            'Coursework in CAE, materials & surface analysis, programming, and engineering communication',
            'Website development and GitHub collaboration for accessible educational resources',
            'Bilingual technical communication: Indonesian (Native) & English (Intermediate, TOEFL ITP 527)'
          ]
        }
      ],
      stats: [
        { value: 'UMY', label: 'B.Eng. Mechanical Engineering' },
        { value: 'CGU', label: 'Taiwan Exchange Semester' },
        { value: '527', label: 'ETS TOEFL ITP Score' },
        { value: '02', label: 'Peer-Reviewed Publications' }
      ]
    },
    education: {
      eyebrow: '02 · Academic & Exchange Chronicle',
      heading: 'Education',
      autoOn: 'Auto Glide On',
      autoPaused: 'Auto Glide Paused',
      focusLabel: 'Coursework & Focus',
      distinctionLabel: 'Period',
      higherEdHeading: 'University & Student Exchange',
      earlierEdHeading: 'Earlier Education',
      chronicleHeading: 'Interactive Academic Timeline · Select any crest',
      viewSchoolDetail: 'View Crest & Details',
      primaryEntries: [
        {
          id: 'edu-umy',
          institution: 'Universitas Muhammadiyah Yogyakarta',
          degree: 'Bachelor of Mechanical Engineering',
          period: '2023 - Present',
          description:
            'Academic coursework includes manufacturing processes, welding, engineering materials, fluid systems, and solar energy.',
          locationLabel: 'University location',
          locationUrl: 'https://maps.app.goo.gl/7UAkf9wqYBofeFSE7'
        },
        {
          id: 'edu-cgu',
          institution: 'Chang Gung University, Taiwan',
          degree: 'Student Exchange Programme',
          period: 'September 2025 - February 2026',
          description:
            'Completed a semester-long exchange with coursework in computer-aided engineering, materials and surface analysis, programming, and engineering communication.',
          locationLabel: 'University location',
          locationUrl: 'https://maps.app.goo.gl/m6WTZEYoSR1fPakf9'
        }
      ],
      earlierEntries: [
        {
          id: 'edu-sma',
          institution: 'SMA Negeri 1 Bantarsari',
          level: 'Senior High School',
          period: '2020 - 2023',
          track: 'Mathematics and Natural Sciences (MIPA)',
          locationLabel: 'School location',
          locationUrl: 'https://maps.app.goo.gl/gYEdpCtt7tbXpe8FA'
        },
        {
          id: 'edu-smp',
          institution: 'SMP Negeri 1 Kawunganten',
          level: 'Junior High School',
          period: '2017 - 2020',
          locationLabel: 'School location',
          locationUrl: 'https://maps.app.goo.gl/2k8zCVtxp4nLizDLA'
        },
        {
          id: 'edu-sdn',
          institution: 'SDN 04 Binangun',
          level: 'Primary School',
          period: '2011 - 2017',
          locationLabel: 'School location',
          locationUrl: 'https://maps.app.goo.gl/a5ktVh2An2DgjwJQ8'
        }
      ],
      timelineOverrides: {
        'edu-sdn': {
          stage: 'Primary School',
          title: 'Primary School',
          period: '2011 - 2017',
          focus: 'Foundational Education',
          honors: '2011 - 2017',
          summary: 'Completed primary schooling at SDN 04 Binangun.',
          locationLabel: 'School location'
        },
        'edu-smp': {
          stage: 'Junior High School',
          title: 'Junior High School',
          period: '2017 - 2020',
          focus: 'General Science & Mathematics',
          honors: '2017 - 2020',
          summary: 'Completed junior high schooling at SMP Negeri 1 Kawunganten.',
          locationLabel: 'School location'
        },
        'edu-sma': {
          stage: 'Senior High School',
          title: 'Mathematics & Natural Sciences (MIPA)',
          period: '2020 - 2023',
          focus: 'Mathematics and Natural Sciences (MIPA)',
          honors: '2020 - 2023',
          summary: 'Completed Senior High School in the Mathematics and Natural Sciences (MIPA) track at SMA Negeri 1 Bantarsari.',
          locationLabel: 'School location'
        },
        'edu-umy': {
          stage: 'Undergraduate Degree',
          title: 'Bachelor of Mechanical Engineering',
          period: '2023 - Present',
          focus: 'Manufacturing, Welding, Materials, Fluid Systems & Solar Energy',
          honors: '2023 - Present',
          summary: 'Academic coursework includes manufacturing processes, welding, engineering materials, fluid systems, and solar energy.',
          locationLabel: 'University location'
        },
        'edu-cgu': {
          stage: 'Student Exchange Programme',
          title: 'Student Exchange Programme',
          period: 'September 2025 - February 2026',
          focus: 'CAE, Materials & Surface Analysis, Programming & Communication',
          honors: 'September 2025 - February 2026',
          summary: 'Completed a semester-long exchange with coursework in computer-aided engineering, materials and surface analysis, programming, and engineering communication.',
          locationLabel: 'University location'
        }
      }
    },
    books: {
      eyebrow: '03 · Research Publications & Experience Records',
      heading: 'Publications & Experience',
      readExcerpt: 'View Details',
      viewPublication: 'View publication',
      keyHighlightsLabel: 'Key Responsibilities & Outcomes',
      groups: {
        publicationsTitle: 'Research Publications',
        experienceTitle: 'Experience Records',
        projectsTitle: 'Project Development',
        projectsReadyHeading: 'Ready for Upcoming Project Releases',
        projectsReadyDescription:
          'This section is prepared to showcase engineering builds, CAD tools, and web applications once project titles, descriptions, and external links are published.',
        projectsSlotTitleLabel: 'Project Title',
        projectsSlotDescLabel: 'Project Description',
        projectsSlotLinkLabel: 'Project Link',
        viewProjectLink: 'View Project',
        projects: {
          'mech-ai-engineer': {
            description:
              'Machine learning platform to analyze engineering data, compare model performance, and generate predictions.'
          },
          'zenn-markets': {
            description:
              'Financial market monitoring dashboard featuring TradingView charts, an economic calendar, and trading session schedules.'
          },
          'ramaplus-by-zain': {
            description:
              'Ramadan companion web app bringing together imsakiyah timetables, prayer times, daily supplications, and Qur’an reading.'
          },
          'myclass-engineering': {
            description:
              'Academic dashboard to organize class schedules, track assignment deadlines, and follow research progress in one workspace.'
          }
        }
      },
      categories: {
        All: 'All',
        Publications: 'Research Publications',
        Experience: 'Experience Records',
        Projects: 'Project Development',
        Monographs: 'Industrial Internship',
        Essays: 'Academic Experience'
      },
      items: {
        'polimesin-cnc-2026': {
          label: 'Journal Article',
          title:
            'Predictive modeling of surface roughness and resultant force in CNC turning of AISI H13 using optimized artificial neural networks',
          subtitle: 'Published manufacturing research on CNC turning optimization in Jurnal Polimesin (SINTA 2).',
          coverLines: ['CNC', 'Turning', 'AISI H13', 'ANN'],
          topics: ['CNC Machining', 'Surface Roughness', 'ANN'],
          publisher: 'Jurnal Polimesin (SINTA 2)',
          chapter: 'Published Paper',
          chapterTitle: 'CNC Turning Predictive Modelling',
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
          ]
        },
        'jrm-pca-kmeans-2025': {
          label: 'Journal Article',
          title:
            'Clustering-Based Analysis of Fuel Efficiency and Emissions in Automotive Data Using PCA and K-Means',
          subtitle: 'Data-driven energy and emissions profiling published in Jurnal Rekayasa Mesin (SINTA 3).',
          coverLines: ['Fuel &', 'Emissions', 'PCA +', 'K-Means'],
          topics: ['Energy', 'PCA', 'K-Means'],
          publisher: 'Jurnal Rekayasa Mesin (SINTA 3)',
          chapter: 'Published Paper',
          chapterTitle: 'Automotive Energy & Emissions Clustering',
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
          ]
        },
        'pertamina-rla-wtp': {
          label: 'Industrial Internship',
          title: "Tank Thickness Distribution Analysis as a Basis for Follow-up Inspection Planning at the Water Treatment Plant (WTP)",
          subtitle: "Descriptive analysis of tank shell thickness measurements to support follow-up inspection planning.",
          coverLines: ["Tank", "Thickness", "WTP"],
          topics: ["Thickness Distribution", "UT Inspection", "Inspection Planning"],
          publisher: 'PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan',
          chapter: 'Industrial Internship',
          chapterTitle: "Thickness Distribution and Inspection Planning",
          excerpt: "Descriptive analysis of tank shell thickness measurements to support follow-up inspection planning.",
          extendedExcerpt: ["During my industrial internship at PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan, I analyzed existing ultrasonic thickness inspection records for two tanks at the Water Treatment Plant (WTP). The work focused on shell thickness across seven courses, using secondary inspection data from a single measurement period.", "I organized the measured values by shell course and documented position, compared the distribution of thickness, and evaluated measurement coverage. Relatively low readings and undocumented locations were identified as priorities for repeat or additional inspections.", "The study provides a descriptive basis for planning follow-up inspections. A single measurement period is insufficient to establish corrosion rate, remaining service life, or operational fitness."],
          takeaways: ["Evaluate actual thickness distribution and variation by shell course.", "Map documented measurement coverage and identify inspection gaps.", "Recommend repeat and additional measurement locations based on available evidence."]
        },
        'umy-lab-assistant': {
          label: 'Academic Experience',
          title: 'Laboratory Teaching Assistant: Engineering Mechanics Physics and Materials',
          subtitle:
            'Guided first-year Mechanical Engineering students through experiments, measurements, and report preparation in Engineering Mechanics Physics and Structure and Properties of Materials practicums.',
          coverLines: ['Mechanics', '&', 'Materials', 'Lab'],
          topics: ['Mechanics Lab', 'Material Testing', 'Student Mentoring'],
          publisher: 'Laboratorium Teknik Mesin, Universitas Muhammadiyah Yogyakarta',
          chapter: 'Academic Experience',
          chapterTitle: 'Laboratory Mentoring and Reporting',
          excerpt:
            'Guided first-year Mechanical Engineering students through experiments, measurements, and report preparation in Engineering Mechanics Physics and Structure and Properties of Materials practicums.',
          extendedExcerpt: [
            'As a laboratory teaching assistant, I guided first-year Mechanical Engineering students in conducting experimental procedures, using measuring instruments, and recording observations. In the Engineering Mechanics Physics practicum, I helped students grasp statics, force equilibrium, and the effect of gravity on objects through hands-on testing.',
            'In the Structure and Properties of Materials practicum, I assisted students in understanding steel hardness testing, reading tensile strength (TS) and yield strength (YS) results, and observing steel microstructure. Throughout sessions, I directed students to follow experimental steps accurately, helped identify errors, and guided data processing and practicum report preparation.'
          ],
          takeaways: [
            'Guided first-year students in operating measuring instruments and following proper practicum procedures.',
            'Helped students understand statics, force equilibrium, and mechanical property test results for steel.',
            'Mentored students in interpreting experimental outcomes and preparing their practicum reports.'
          ]
        }
      }
    },
    certificates: {
      eyebrow: '04 · Verified Records & Accreditations',
      heading: 'Certificates & Credentials',
      lead: 'Academic certificates, language proficiency scores, workshop credentials, and national journal accreditation documentation.',
      officialTitleLabel: 'Official title',
      scoreLabel: 'Score',
      certNoLabel: 'Certificate No.',
      accreditationBadge: 'Journal Accreditation',
      credentialBadge: 'Certificate',
      modalNote: 'Credential verified in portfolio records. Official document reference details are listed below.',
      modalPublicationLinkLabel: 'Open related Jurnal Rekayasa Mesin (PCA & K-Means) publication',
      openOriginalBtn: 'Open Original',
      openDocumentShort: 'Document',
      zoomResetLabel: 'Reset zoom',
      keyboardHint: 'Use Arrow keys ← → or Esc',
      items: {
        'cert-toefl-2025': {
          displayTitle: 'TOEFL ITP Certificate of Achievement',
          categoryLabel: 'Certificate',
          ctaLabel: 'View Credential'
        },
        'cert-umy-grace-2025': {
          displayTitle: 'Workshop on Research Publication and UMY Grace',
          categoryLabel: 'Certificate',
          ctaLabel: 'View Credential'
        },
        'cert-materials-2024': {
          displayTitle: 'Structure and Properties of Materials',
          categoryLabel: 'Certificate',
          ctaLabel: 'View Credential'
        },
        'cert-udayana-2024': {
          displayTitle: 'Industrial Anniversary Webinar',
          categoryLabel: 'Certificate',
          ctaLabel: 'View Credential'
        },
        'cert-library-2023': {
          displayTitle: 'Library User Education',
          categoryLabel: 'Certificate',
          ctaLabel: 'View Credential'
        },
        'cert-sinta3-2024': {
          displayTitle: 'Journal Accreditation Certificate (SINTA 3)',
          categoryLabel: 'Journal Accreditation',
          ctaLabel: 'View Accreditation'
        }
      }
    },
    gallery: {
      eyebrow: '05 · Photographic Archive',
      heading: 'Suspended Light Gallery',
      nowFront: 'Now Front',
      stageEyebrow: 'Daffa Zain · Field & Academic Archive',
      stageTitle: 'Moments Held in Glass.',
      stageCaption:
        'Glides continuously across beveled 3D glass frames. Click any panel to open the full uncropped photograph and story.',
      inspectButton: 'View Full Photo',
      previousButton: 'Previous Photo',
      nextButton: 'Next Photo',
      locationLabel: 'Location',
      categoryLabel: 'Category',
      plates: [
        {
          id: 'gal-taipei-101',
          title: 'Night Beneath Taipei 101',
          metaType: 'location',
          meta: 'Taipei 101, Taipei, Taiwan',
          description:
            'A monochrome portrait captured at night beneath Taipei 101. Light from the tower and surrounding streets accentuates its silhouette and architectural lines.'
        },
        {
          id: 'gal-bitoujiao-coast',
          title: 'With Friends Along the Bitoujiao Coast',
          metaType: 'location',
          meta: 'Bitoujiao, New Taipei City, Taiwan',
          description:
            'A group photograph with friends at Bitoujiao, framed by the open ocean and coastal slopes in the background.'
        },
        {
          id: 'gal-mirror-portrait',
          title: 'Portrait in the Mirror',
          metaType: 'category',
          meta: 'Personal Portrait',
          description:
            'A mirror-reflection portrait wearing a black shirt under warm indoor light. Illuminated lines along the wall and the mirror arch frame the composition.'
        },
        {
          id: 'gal-pertamina-internship',
          title: 'Industrial Internship at Pertamina',
          metaType: 'category',
          meta: 'Industrial Experience',
          description:
            'A photograph in front of the Pertamina project office with industrial plant units in the background. During my internship at Refinery Unit V Balikpapan, I conducted equipment remaining life assessment and mapped assessed units on the Water Treatment Plant and boiler area layout drawings.'
        },
        {
          id: 'gal-formosa-museum',
          title: 'Tracing Formosa History',
          metaType: 'location',
          meta: 'Formosa Plastics Group Museum, Chang Gung University, Taiwan',
          description:
            'Inside the Chang Gung University campus museum, an exhibition traces the history and development of Formosa Plastics Group. This photograph captures one display: a dusk panorama of industrial facilities arranged across wall-mounted panels.'
        },
        {
          id: 'gal-polymer-lab-cgu',
          title: 'Polymer Laboratory at CGU',
          metaType: 'location',
          meta: 'Polymer Laboratory, Chang Gung University, Taiwan',
          description:
            'A view inside the Polymer Laboratory at Chang Gung University. Workbenches, reagent bottles, and instruments illustrate the research setting I worked in during the student exchange programme.'
        },
        ...FAMILY_GALLERY_LOCALIZATIONS["en"]
      ]
    },
    journal: {
      eyebrow: '06 · Engineering & Field Notes',
      heading: 'Field Journal',
      searchPlaceholder: 'Search essays, CAD notes, or themes...',
      emptyText: 'No essays matched your current filter.',
      resetFilters: 'Reset filters',
      topics: {
        All: 'All',
        Behavior: 'Behavior',
        Work: 'Work',
        Attention: 'Attention',
        Time: 'Time',
        Berkshire: 'Berkshire'
      },
      berkshireUi: {
        archiveCountNote: '48 Annual Shareholder Letters · 2024–1977',
        showAllLetters: 'Show all 48 Berkshire letters (1977–2024)',
        collapseLetters: 'Show recent archive highlights',
        authorAttribution: 'Warren E. Buffett · Chairman',
        fiscalYearPrefix: 'FY',
        publishedLabel: 'Signed & Published',
        originalSourceBtn: 'Official Source',
        downloadPdfBtn: 'Official PDF',
        previousLetterBtn: 'Older Letter',
        nextLetterBtn: 'Newer Letter',
        textSizeLabel: 'Size',
        readingProgressLabel: 'Reading Progress',
        analyzeWithGeminiBtn: 'Live Gemini Analysis',
        analyzingWithGemini: 'Analyzing official source via Gemini...',
        translatingWithGemini: 'Translating digest via Gemini...',
        cachedLabel: 'Cached',
        permissionBadgeDigest:
          'Copyright Protected · Independent Analytical Digest & Verified Figures',
        permissionBadgeAuthorized: 'Authorized Full-Text Edition',
        verifiedMetricsHeading: 'Verified Official Report Figures',
        decadeLabels: {
          all: 'All (48)',
          '2020s': '2020–2024',
          '2010s': '2010–2019',
          '2000s': '2000–2009',
          '1990s': '1990–1999',
          '1970s-80s': '1977–1989'
        }
      },
      essays: {
        'architecture-of-unclaimed-time': {
          title: 'Thermal Boundaries & Unhurried Testing',
          date: 'Nov 2026',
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
        'friction-as-a-design-ally': {
          title: 'Mechanical Friction as a Design Ally',
          date: 'Oct 2026',
          readTime: '5 min read',
          summary:
            'From damped rotary hinges to weighted interactive dials, calibrated physical resistance elevates human control.',
          pullQuote: 'Zero friction invites carelessness; calibrated damping invites precision.',
          body: [
            'Whether designing a precision micrometer detent or a spatial 3D interface, feedback under the hand transforms guesswork into confidence.',
            'Physical intuition belongs in modern software just as much as it belongs on the CNC floor.'
          ]
        },
        'against-performative-output': {
          title: 'Tolerance Discipline in CNC Prototypes',
          date: 'Sep 2026',
          readTime: '7 min read',
          summary:
            'Choosing realistic ISO fits, chamfered reliefs, and manufacturable tooling clearances over fragile theoretical geometry.',
          pullQuote: 'An ideal CAD render that cannot be milled cleanly is still an unfinished sketch.',
          body: [
            'Sharp internal corners look crisp in shaded viewports, yet stall endmills on real 3-axis machining centers.',
            'Designing with tool radii, stack-up margins, and inspection datum surfaces in mind produces components that assemble cleanly on the first run.'
          ]
        },
        'grammar-of-attention': {
          title: 'The Grammar of Free-Body Clarity',
          date: 'Aug 2026',
          readTime: '4 min read',
          summary:
            'How drawing unambiguous load vectors simplifies both collaborative reviews and structural FEA setups.',
          pullQuote: 'When every force path is named, half of the optimization challenge solves itself.',
          body: [
            'The sharpest R&D alignment starts by sketching exact supports, bearing loads, and moments on a clean sheet.',
            'Shared visual clarity saves weeks of misplaced simulation runs across teams.'
          ]
        },
        'typewriters-and-second-drafts': {
          title: 'From Blue-Line Proofs to Digital Twins',
          date: 'Jul 2026',
          readTime: '5 min read',
          summary:
            'Bridging classic engineering drafting standards with interactive Three.js instrumentation on the modern web.',
          pullQuote: 'Classic drafting taught proportion; WebGL brings those sections into motion.',
          body: [
            'Every mechanical drawing carries centuries of communication discipline: line weights, projection views, and callouts.',
            'Bringing that typographic restraint into interactive 3D web experiences delivers rare clarity and visual balance.'
          ]
        }
      }
    },
    map: {
      eyebrow: '07 · Regional Presence',
      heading: 'Engineering & Study Regions',
      baseBadge: 'General Regions',
      addressHeading: 'Location',
      address1Label: 'Address 1',
      address1Value: 'Cilacap, Central Java, Indonesia',
      address2Label: 'Address 2',
      address2Value: 'Special Region of Yogyakarta, Indonesia',
      openGoogleMaps: 'Open in Google Maps',
      recenterMap: 'Fit Both Regions',
      cilacapTooltip: 'Cilacap, Central Java, Indonesia',
      yogyakartaTooltip: 'Special Region of Yogyakarta, Indonesia'
    },
    contact: {
      eyebrow: '08 · Professional Links & Correspondence',
      heading: 'Connect or collaborate.',
      lead: 'I’m open to engineering opportunities, project collaborations, and professional connections.',
      professionalLinksLabel: 'Socials & Curriculum Vitae',
      collabEyebrow: 'Collaboration Tracks',
      collabTracks: [
        { id: 'cad', label: 'Manufacturing & CAD', scope: 'SolidWorks Modelling & Engineering Drawings' },
        { id: 'sim', label: 'Piping & Energy Systems', scope: 'Fluid Systems, Thermal & CAE Analysis' },
        { id: 'web', label: 'Learning Websites', scope: 'Interactive Web & Educational Tools' },
        { id: 'research', label: 'Research & Data', scope: 'Experimental Testing & Predictive Modelling' }
      ],
      directEmailLabel: 'Email',
      directPhoneLabel: 'WhatsApp',
      directHint: 'Tap to open draft · Press & hold to copy',
      emailCopied: 'Email copied',
      phoneCopied: 'Number copied',
      copyFailed: 'Copy blocked; text selected for manual copy',
      directEmailSubject: 'Inquiry via portfolio',
      directEmailBody:
        'Hello Daffa Zain,\n\nI am [Name]. I came across your portfolio and would like to contact you regarding [Topic].\n\nThank you for your time.\n\nSincerely,\n[Name]',
      directWhatsappBody:
        'Hello Daffa Zain, I am [Name]. I would like to contact you regarding [Topic]. Thank you for your time.',
      socialLabels: {
        whatsapp: 'WhatsApp',
        github: 'GitHub',
        orcid: 'ORCID',
        linkedin: 'LinkedIn',
        instagram: 'Instagram'
      },
      viewCv: 'View CV',
      sheetTitle: 'Collaboration & Correspondence Brief',
      nameLabel: 'Your Name',
      namePlaceholder: 'Alex Rivera',
      emailLabel: 'Reply Email',
      optionalBadge: 'Optional',
      countryLabel: 'Country / Location',
      countryPlaceholder: 'Select your country...',
      countrySearchPlaceholder: 'Search country...',
      countryNoMatch: 'No matching country found',
      templateAutoIdBadge: 'Greeting & closing: Bahasa Indonesia',
      templateAutoEnBadge: 'Greeting & closing: English',
      topicLabel: 'Topic',
      messageLabel: 'Message',
      messageHelper: 'Write the core of your message. A greeting and closing will be added automatically.',
      messagePlaceholder: 'Regarding mechanical design collaboration, piping analysis, or engineering opportunities...',
      avgReply: 'Browser draft · Review before sending',
      submitLabel: 'Prepare Message',
      previewEyebrow: 'Editable Draft Ready',
      previewHeading: 'Review & send your message',
      previewEmailTab: 'Email Draft',
      previewWhatsappTab: 'WhatsApp Draft',
      previewSubjectLabel: 'Email Subject',
      previewEmailBodyLabel: 'Email Body',
      previewWhatsappBodyLabel: 'WhatsApp Message',
      openEmailApp: 'Open Email',
      openWhatsAppApp: 'Open WhatsApp',
      editForm: 'Edit details',
      validationName: 'Please enter your name (at least 2 characters).',
      validationEmail: 'Please enter a valid email address.',
      validationCountry: 'Please select your country or location.',
      validationMessage: 'Please write the core of your message (at least 12 characters).',
      templates: {
        emailGreeting: 'Hello Daffa Zain,',
        emailIntroPrefix: 'My name is ',
        emailIntroSuffix: '.',
        emailClosingThanks: 'Thank you for your time.',
        emailSignOff: 'Sincerely,',
        replyEmailPrefix: 'Reply email: ',
        whatsappGreetingPrefix: 'Hello Daffa Zain, I am ',
        whatsappGreetingSuffix: '.',
        whatsappClosingThanks: 'Thank you for your time.'
      },
      topics: [
        'Engineering Opportunity',
        'Manufacturing & Piping Project',
        'Research Collaboration',
        'General Inquiry'
      ]
    },
    cv: {
      eyebrow: 'Curriculum Vitae · Auto-Synced from Portfolio Data',
      roleSubtitle: 'Mechanical Engineering Undergraduate',
      addressValue:
        'Jalan Kedung Borang RT03/RW03, Dusun Sidamulya, Desa Binangun, Bantarsari, Cilacap, Jawa Tengah 53258',
      backToPortfolio: 'Back to Portfolio',
      downloadPdf: 'Download PDF',
      generatingPdf: 'Preparing PDF...',
      templateLabel: 'CV Template',
      templates: {
        harvard: {
          name: 'Harvard Classic',
          subtitle: 'Centered serif · Education first · Concise bullets'
        },
        columbia: {
          name: 'Columbia Professional',
          subtitle: 'Left-aligned sans · Experience first · Clear hierarchy'
        },
        calpoly: {
          name: 'Cal Poly Engineering',
          subtitle: 'Engineering sans · Skills first · Publication focus'
        },
        editorial: {
          name: 'Editorial ATS',
          subtitle: 'Modern web theme ATS · Vermilion & charcoal accents'
        }
      },
      portfolioLinkLabel: 'Portfolio',
      emailLabel: 'Email',
      linkedinLabel: 'LinkedIn',
      githubLabel: 'GitHub',
      orcidLabel: 'ORCID',
      sections: {
        summary: 'Professional Summary',
        education: 'Education',
        experience: 'Experience',
        engineeringExperience: 'Engineering Experience',
        publications: 'Research & Publications',
        technicalSkills: 'Technical Skills',
        skillsAndCerts: 'Technical Skills, Certifications & Languages',
        certsAndLanguages: 'Certifications & Languages'
      },
      summaryText:
        'Mechanical Engineering undergraduate at Universitas Muhammadiyah Yogyakarta with refinery internship experience at PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan. Executed Remaining Life Assessment (RLA) for static equipment and drafted engineering layout drawings mapping assessed units across Water Treatment Plant and boiler areas. Laboratory Teaching Assistant mentoring undergraduates in experimental measurement, test procedures, and data interpretation. Co-author of peer-reviewed CNC machining research and alumnus of a one-semester student exchange at Chang Gung University, Taiwan. Focused on manufacturing, piping, and energy systems, complemented by web development for technical learning.',
      experience: [
        {
          role: 'Industrial Intern, Equipment Remaining Life Assessment (RLA WTP 1 & 2)',
          organization: 'PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan',
          period: 'Industrial Internship',
          location: 'Balikpapan, Indonesia',
          details:
            'Performed remaining life assessment on selected equipment in WTP 1 and WTP 2, mapped analyzed unit positions on area layout drawings, and compiled marker legends as visual area documentation.',
          bullets: [
            'Executed Remaining Life Assessment (RLA) for selected refinery equipment within the WTP 1 and WTP 2 areas.',
            'Prepared area layout drawings for WTP 1 and WTP 2 and marked the positions of assessed equipment.',
            'Created structured legends explaining each equipment marker to provide a clear area visual reference.'
          ]
        },
        {
          role: 'Laboratory Teaching Assistant: Engineering Mechanics Physics & Materials',
          organization: 'Laboratorium Teknik Mesin, Universitas Muhammadiyah Yogyakarta',
          period: 'Academic Experience',
          location: 'Yogyakarta, Indonesia',
          details:
            'Guided first-year Mechanical Engineering students through experimental procedures, measuring instruments, and report preparation in Engineering Mechanics Physics (statics, force equilibrium, gravity) and Structure and Properties of Materials (hardness, TS, YS, microstructure).',
          bullets: [
            'Guided first-year students in operating measuring instruments and following proper practicum procedures.',
            'Explained statics, force equilibrium, gravity effects, steel hardness testing, tensile strength (TS), yield strength (YS), and microstructure observation.',
            'Identified procedural errors during sessions and mentored students in data processing and practicum report writing.'
          ]
        }
      ],
      viewPublicationLabel: 'View publication',
      accreditationDocLabel: 'Journal Accreditation',
      sinta2AccreditationLabel: 'SINTA 2 Accredited Journal',
      technicalSkillsLabel: 'Technical Skills',
      certificationsLabel: 'Certifications',
      languagesLabel: 'Languages',
      languagesValue: 'Indonesian (Native), English (Intermediate, TOEFL ITP 527)'
    },
    footer: {
      newsletterLabel: 'engineering notes & research updates',
      statusLabel: 'open to engineering opportunities & project collaborations',
      privacy: 'privacy',
      terms: 'terms',
      sayHi: 'contact',
      credit: 'MECHANICAL ENGINEERING'
    }
  },
  id: {
    nav: {
      home: 'Beranda',
      about: 'Bio & Keahlian',
      education: 'Pendidikan',
      works: 'Publikasi & Pengalaman',
      certificates: 'Sertifikat',
      gallery: 'Galeri',
      journal: 'Arsip Bacaan & Catatan',
      location: 'Lokasi',
      contact: 'Kontak',
      cv: 'Lihat CV',
      menu: 'Menu',
      close: 'Tutup',
      directoryLabel: 'Direktori · Teknik & Studio',
      statusLabel: 'Teknik Mesin'
    },
    controls: {
      lightMode: 'Terang',
      darkMode: 'Gelap',
      languageLabel: 'Bahasa',
      viewCv: 'Lihat CV',
      downloadPdf: 'Unduh PDF',
      backToPortfolio: 'Kembali ke Portofolio',
      collaborate: 'Mulai Kolaborasi'
    },
    hero: {
      roles: ['Mahasiswa Teknik Mesin', 'Manufaktur & Energi', 'CAD & Riset'],
      headline: ['Sistem presisi,', 'rekayasa mesin,', 'desain bermakna.'],
      description:
        'Ananda Nur Daffa Zain, mahasiswa Teknik Mesin di Universitas Muhammadiyah Yogyakarta dengan minat pada manufaktur, perpipaan, energi, dan pengembangan web pembelajaran.',
      letterEyebrow: 'Catatan teknik & studio',
      letterGreeting: 'Untuk hari esok,',
      letterStamp: 'Segel & kirim',
      letterPostmark: 'Esok',
      letterSealing: 'Disegel untuk esok',
      letterCounter: 'Catatan',
      letterCategories: ["Catatan Teknik", "Refleksi Hidup", "Motivasi", "Rasa Syukur", "Harapan Baru"],
      letterMessages: [
        "Aku akan mengukur dan bekerja dengan teliti serta jujur.",
        "Aku ingin ilmu teknik yang kupelajari bermanfaat bagi orang lain.",
        "Kehilangan mengajarkanku bahwa cinta tidak berakhir ketika seseorang pergi.",
        "Aku tidak harus sampai lebih dulu. Yang penting, aku terus melangkah.",
        "Sebagian impian butuh waktu. Aku selalu bisa memulai kembali.",
        "Saat rencana berubah, aku akan memilih bersabar daripada menyerah.",
        "Semoga hidup yang kubangun menjadi penghormatan bagi mereka yang membantuku tumbuh.",
        "Aku akan tetap bersyukur, bahkan pada hari-hari yang biasa saja.",
        "Semoga tahun mendatang memberiku keberanian untuk tumbuh dan kesabaran untuk belajar.",
        "Aku berharap dapat membangun masa depan yang membanggakan orang-orang yang kucintai."
      ],
      bookOpen: 'Buka',
      bookClose: 'Tutup dan tampilkan publikasi berikutnya',
      portraitAlt: 'Potret Ananda Nur Daffa Zain'
    },
    about: {
      eyebrow: '01 · Biografi & Keahlian Inti',
      heading: 'Ketelitian teknik mesin berpadu praktik industri.',
      bio: 'Saya Ananda Nur Daffa Zain, mahasiswa Teknik Mesin di Universitas Muhammadiyah Yogyakarta dengan minat pada manufaktur, perpipaan, dan energi. Selama kuliah, saya menjalani kerja praktik di PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan, dan mengikuti program pertukaran mahasiswa selama satu semester di Chang Gung University, Taiwan. Sebagai asisten dosen praktikum, saya membimbing mahasiswa dalam melakukan pengukuran dan membantu mereka memahami kaitan antara hasil percobaan dan teori. Saya turut berkontribusi pada riset manufaktur tentang pemesinan CNC yang dipublikasikan dalam jurnal ilmiah, serta mengembangkan situs web untuk mendukung pembelajaran.',
      publicationRefLabel: 'Jurnal Polimesin: Artikel riset pembubutan CNC',
      ctaWorks: 'Publikasi & Proyek',
      ctaViewCv: 'Lihat CV',
      ctaGallery: 'Galeri Kaca 3D →',
      dossierAria: 'Dossier Teknik & Praktik',
      skillsHeading: 'Keahlian & Kompetensi Teknis',
      skillsSubheading: 'Manufaktur · Simulasi CAE · Analisis Data · Perangkat Digital · Kepemimpinan',
      skillGroups: [
        {
          id: 'mech-lab',
          title: 'Teknik Mesin & Praktik Laboratorium',
          items: [
            'Pemodelan CAD (SolidWorks)',
            'Simulasi CAE',
            'Analisis Struktural',
            'Pengukuran Teknik',
            'Pengujian Eksperimental',
            'Interpretasi Hasil Uji'
          ]
        },
        {
          id: 'research-data',
          title: 'Riset & Analisis Data',
          items: [
            'Analisis Data Eksperimen',
            'Pemodelan Prediktif',
            'Evaluasi Model',
            'Visualisasi Riset',
            'Penulisan Ilmiah'
          ]
        },
        {
          id: 'software-digital',
          title: 'Perangkat Lunak & Alat Digital',
          items: [
            'Microsoft Office',
            'Python',
            'MATLAB',
            'Google Colab',
            'GitHub',
            'Pengembangan Situs Web'
          ]
        },
        {
          id: 'comm-leadership',
          title: 'Komunikasi & Kepemimpinan',
          items: [
            'Instruksi Laboratorium',
            'Presentasi Teknis',
            'Koordinasi Tim',
            'Komunikasi Pemangku Kepentingan'
          ],
          note: 'Bahasa Indonesia: Penutur asli. Bahasa Inggris: Menengah.'
        }
      ],
      pillars: [
        {
          id: 'philosophy',
          title: 'Manufaktur & Perpipaan',
          subtitle: 'Menghubungkan teori perkuliahan dengan operasi kilang industri.',
          body: 'Berlandaskan proses manufaktur, pengelasan, material teknik, serta pengalaman kerja praktik di PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan.',
          highlights: [
            'Pemodelan CAD parametrik di SolidWorks dan simulasi struktural CAE',
            'Riset pemesinan CNC dan evaluasi kekasaran permukaan eksperimental',
            'Pemahaman sistem perpipaan industri dan efisiensi energi kilang'
          ]
        },
        {
          id: 'research',
          title: 'Laboratorium & Riset',
          subtitle: 'Mengolah data pengukuran eksperimental menjadi model ilmiah.',
          body: 'Aktif sebagai asisten dosen praktikum di Universitas Muhammadiyah Yogyakarta sekaligus berkontribusi pada publikasi ilmiah bidang pemesinan CNC dan efisiensi bahan bakar.',
          highlights: [
            'Membimbing mahasiswa dalam pengukuran teknik dan penafsiran hasil uji laboratorium',
            'Pemodelan ANN di Jurnal Polimesin (2026) & analisis PCA/K-Means di Jurnal Rekayasa Mesin (2025)',
            'Analisis data dan visualisasi riset menggunakan Python, MATLAB, dan Google Colab'
          ]
        },
        {
          id: 'recognition',
          title: 'Pertukaran Global & Web',
          subtitle: 'Studi teknik lintas negara dan pengembangan web pembelajaran.',
          body: 'Menyelesaikan program pertukaran mahasiswa satu semester di Chang Gung University, Taiwan, serta membangun situs web untuk mendukung proses pembelajaran teknik.',
          highlights: [
            'Perkuliahan CAE, analisis material & permukaan, pemrograman, dan komunikasi teknik',
            'Pengembangan situs web pembelajaran dan kolaborasi kode melalui GitHub',
            'Komunikasi teknis dwibahasa: Bahasa Indonesia (Asli) & Inggris (Menengah, TOEFL ITP 527)'
          ]
        }
      ],
      stats: [
        { value: 'UMY', label: 'Sarjana Teknik Mesin' },
        { value: 'CGU', label: 'Pertukaran Taiwan' },
        { value: '527', label: 'Skor ETS TOEFL ITP' },
        { value: '02', label: 'Publikasi Jurnal Ilmiah' }
      ]
    },
    education: {
      eyebrow: '02 · Riwayat Akademik & Pertukaran Mahasiswa',
      heading: 'Pendidikan',
      autoOn: 'Geser Otomatis Aktif',
      autoPaused: 'Geser Otomatis Dijeda',
      focusLabel: 'Fokus Studi',
      distinctionLabel: 'Periode',
      higherEdHeading: 'Pendidikan Tinggi & Pertukaran Mahasiswa',
      earlierEdHeading: 'Riwayat Sekolah Sebelumnya',
      chronicleHeading: 'Linimasa Akademik Interaktif · Klik logo institusi',
      viewSchoolDetail: 'Lihat Detail Institusi',
      primaryEntries: [
        {
          id: 'edu-umy',
          institution: 'Universitas Muhammadiyah Yogyakarta',
          degree: 'Sarjana Teknik Mesin (S1)',
          period: '2023 - Sekarang',
          description:
            'Mata kuliah mencakup proses manufaktur, pengelasan, material teknik, sistem fluida, dan energi surya.',
          locationLabel: 'Lokasi universitas',
          locationUrl: 'https://maps.app.goo.gl/7UAkf9wqYBofeFSE7'
        },
        {
          id: 'edu-cgu',
          institution: 'Chang Gung University, Taiwan',
          degree: 'Program Pertukaran Mahasiswa',
          period: 'September 2025 - Februari 2026',
          description:
            'Menyelesaikan program pertukaran satu semester dengan mata kuliah computer-aided engineering, analisis material dan permukaan, pemrograman, serta komunikasi teknik.',
          locationLabel: 'Lokasi universitas',
          locationUrl: 'https://maps.app.goo.gl/m6WTZEYoSR1fPakf9'
        }
      ],
      earlierEntries: [
        {
          id: 'edu-sma',
          institution: 'SMA Negeri 1 Bantarsari',
          level: 'Sekolah Menengah Atas',
          period: '2020 - 2023',
          track: 'Matematika dan Ilmu Pengetahuan Alam (MIPA)',
          locationLabel: 'Lokasi sekolah',
          locationUrl: 'https://maps.app.goo.gl/gYEdpCtt7tbXpe8FA'
        },
        {
          id: 'edu-smp',
          institution: 'SMP Negeri 1 Kawunganten',
          level: 'Sekolah Menengah Pertama',
          period: '2017 - 2020',
          locationLabel: 'Lokasi sekolah',
          locationUrl: 'https://maps.app.goo.gl/2k8zCVtxp4nLizDLA'
        },
        {
          id: 'edu-sdn',
          institution: 'SDN 04 Binangun',
          level: 'Sekolah Dasar',
          period: '2011 - 2017',
          locationLabel: 'Lokasi sekolah',
          locationUrl: 'https://maps.app.goo.gl/a5ktVh2An2DgjwJQ8'
        }
      ],
      timelineOverrides: {
        'edu-sdn': {
          stage: 'Sekolah Dasar',
          title: 'Sekolah Dasar',
          period: '2011 - 2017',
          focus: 'Pendidikan Dasar',
          honors: '2011 - 2017',
          summary: 'Menyelesaikan pendidikan dasar di SDN 04 Binangun.',
          locationLabel: 'Lokasi sekolah'
        },
        'edu-smp': {
          stage: 'Sekolah Menengah Pertama',
          title: 'Sekolah Menengah Pertama',
          period: '2017 - 2020',
          focus: 'Matematika & Sains Dasar',
          honors: '2017 - 2020',
          summary: 'Menyelesaikan pendidikan menengah pertama di SMP Negeri 1 Kawunganten.',
          locationLabel: 'Lokasi sekolah'
        },
        'edu-sma': {
          stage: 'Sekolah Menengah Atas',
          title: 'Matematika dan Ilmu Pengetahuan Alam (MIPA)',
          period: '2020 - 2023',
          focus: 'Matematika dan Ilmu Pengetahuan Alam (MIPA)',
          honors: '2020 - 2023',
          summary: 'Menyelesaikan pendidikan menengah atas jurusan Matematika dan Ilmu Pengetahuan Alam (MIPA) di SMA Negeri 1 Bantarsari.',
          locationLabel: 'Lokasi sekolah'
        },
        'edu-umy': {
          stage: 'Pendidikan Sarjana',
          title: 'Sarjana Teknik Mesin (S1)',
          period: '2023 - Sekarang',
          focus: 'Manufaktur, Pengelasan, Material, Sistem Fluida & Energi Surya',
          honors: '2023 - Sekarang',
          summary: 'Mata kuliah mencakup proses manufaktur, pengelasan, material teknik, sistem fluida, dan energi surya.',
          locationLabel: 'Lokasi universitas'
        },
        'edu-cgu': {
          stage: 'Program Pertukaran Mahasiswa',
          title: 'Program Pertukaran Mahasiswa',
          period: 'September 2025 - Februari 2026',
          focus: 'CAE, Analisis Material & Permukaan, Pemrograman & Komunikasi',
          honors: 'September 2025 - Februari 2026',
          summary: 'Menyelesaikan program pertukaran satu semester dengan mata kuliah computer-aided engineering, analisis material dan permukaan, pemrograman, serta komunikasi teknik.',
          locationLabel: 'Lokasi universitas'
        }
      }
    },
    books: {
      eyebrow: '03 · Publikasi Riset & Pengalaman Teknis',
      heading: 'Publikasi & Pengalaman',
      readExcerpt: 'Lihat Detail',
      viewPublication: 'Lihat publikasi',
      keyHighlightsLabel: 'Poin Utama Pekerjaan',
      groups: {
        publicationsTitle: 'Publikasi Riset',
        experienceTitle: 'Rekam Pengalaman',
        projectsTitle: 'Pengembangan Proyek',
        projectsReadyHeading: 'Siap Menerima Daftar Proyek',
        projectsReadyDescription:
          'Subbagian ini telah disiapkan untuk menampilkan proyek rekayasa, CAD, dan pengembangan web begitu judul, deskripsi, dan tautan proyek ditambahkan.',
        projectsSlotTitleLabel: 'Judul Proyek',
        projectsSlotDescLabel: 'Deskripsi Proyek',
        projectsSlotLinkLabel: 'Tautan Proyek',
        viewProjectLink: 'Lihat Proyek',
        projects: {
          'mech-ai-engineer': {
            description:
              'Platform machine learning untuk menganalisis data teknik, membandingkan performa model, dan menghasilkan prediksi.'
          },
          'zenn-markets': {
            description:
              'Dasbor untuk memantau pasar keuangan melalui grafik TradingView, kalender ekonomi, dan jadwal sesi perdagangan.'
          },
          'ramaplus-by-zain': {
            description:
              'Aplikasi pendamping Ramadan yang menghimpun jadwal imsakiyah, waktu salat, doa harian, dan bacaan Al-Qur’an.'
          },
          'myclass-engineering': {
            description:
              'Dasbor akademik untuk mengatur jadwal kuliah, memantau tenggat tugas, dan mengikuti perkembangan riset dalam satu tempat.'
          }
        }
      },
      categories: {
        All: 'Semua',
        Publications: 'Publikasi Riset',
        Experience: 'Catatan Pengalaman',
        Projects: 'Pengembangan Proyek',
        Monographs: 'Kerja Praktik Industri',
        Essays: 'Pengalaman Akademik'
      },
      items: {
        'polimesin-cnc-2026': {
          label: 'Artikel Jurnal',
          title:
            'Predictive modeling of surface roughness and resultant force in CNC turning of AISI H13 using optimized artificial neural networks',
          subtitle: 'Riset manufaktur tentang optimasi pembubutan CNC pada Jurnal Polimesin (SINTA 2).',
          coverLines: ['CNC', 'Turning', 'AISI H13', 'ANN'],
          topics: ['Pemesinan CNC', 'Kekasaran Permukaan', 'ANN'],
          publisher: 'Jurnal Polimesin (SINTA 2)',
          chapter: 'Publikasi Ilmiah',
          chapterTitle: 'Pemodelan Prediktif Pembubutan CNC',
          excerpt:
            'Pemodelan prediktif kekasaran permukaan dan gaya potong resultan pada proses pembubutan CNC baja perkakas AISI H13 menggunakan jaringan saraf tiruan (ANN) teroptimasi.',
          extendedExcerpt: [
            'Penelitian manufaktur ini mengkaji parameter pemesinan, yakni kecepatan potong, gerak makan, dan kedalaman potong, pada proses pembubutan CNC baja AISI H13.',
            'Arsitektur artificial neural network (ANN) teroptimasi dilatih dan dievaluasi berdasarkan hasil pengukuran eksperimental untuk memprediksi kekasaran permukaan serta gaya potong resultan secara akurat.',
            'Dipublikasikan pada Jurnal Polimesin (2026), terakreditasi SINTA 2.'
          ],
          takeaways: [
            'Menghubungkan data pengukuran pemesinan CNC dengan pemodelan jaringan saraf tiruan.',
            'Mengevaluasi akurasi model untuk kekasaran permukaan dan gaya potong resultan.',
            'Mendukung perencanaan parameter pemesinan pada baja perkakas keras.'
          ]
        },
        'jrm-pca-kmeans-2025': {
          label: 'Artikel Jurnal',
          title:
            'Clustering-Based Analysis of Fuel Efficiency and Emissions in Automotive Data Using PCA and K-Means',
          subtitle: 'Pemetaan efisiensi bahan bakar dan emisi otomotif pada Jurnal Rekayasa Mesin (SINTA 3).',
          coverLines: ['Fuel &', 'Emissions', 'PCA +', 'K-Means'],
          topics: ['Energi', 'PCA', 'K-Means'],
          publisher: 'Jurnal Rekayasa Mesin (SINTA 3)',
          chapter: 'Publikasi Ilmiah',
          chapterTitle: 'Klasterisasi Efisiensi & Emisi Otomotif',
          excerpt:
            'Penerapan Principal Component Analysis (PCA) dan K-Means clustering untuk mengidentifikasi profil kinerja efisiensi bahan bakar dan emisi gas buang pada data otomotif.',
          extendedExcerpt: [
            'Data spesifikasi dan emisi kendaraan berdimensi tinggi direduksi menggunakan PCA untuk mengisolasi faktor dominan konsumsi bahan bakar dan polutan.',
            'Algoritma K-Means mengelompokkan profil operasi kendaraan menjadi klaster yang terinterpretasi guna mendukung evaluasi energi dan lingkungan.',
            'Dipublikasikan pada Jurnal Rekayasa Mesin (2025), terakreditasi SINTA 3 oleh Kemendikbudristek.'
          ],
          takeaways: [
            'Reduksi dimensi PCA mempertahankan pola utama konsumsi energi dan emisi.',
            'Klasterisasi tak terawasi memetakan kompromi efisiensi versus emisi.',
            'Alur analisis data dibangun secara terstruktur dengan Python.'
          ]
        },
        'pertamina-rla-wtp': {
          label: 'Kerja Praktik Industri',
          title: "Analisis Distribusi Ketebalan Tangki sebagai Dasar Perencanaan Inspeksi Lanjutan pada Water Treatment Plant (WTP)",
          subtitle: "Analisis deskriptif distribusi ketebalan dinding tangki untuk mendukung perencanaan inspeksi lanjutan.",
          coverLines: ["Distribusi", "Ketebalan", "Tangki WTP"],
          topics: ["Distribusi Ketebalan", "Inspeksi UT", "Perencanaan Inspeksi"],
          publisher: 'PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan',
          chapter: 'Kerja Praktik Industri',
          chapterTitle: "Distribusi Ketebalan dan Perencanaan Inspeksi",
          excerpt: "Analisis deskriptif distribusi ketebalan dinding tangki untuk mendukung perencanaan inspeksi lanjutan.",
          extendedExcerpt: ["Selama kerja praktik di PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan, saya menganalisis data sekunder hasil inspeksi ketebalan ultrasonik pada dua tangki di Water Treatment Plant (WTP). Kajian berfokus pada ketebalan dinding tangki pada tujuh lapisan berdasarkan data dari satu periode pengukuran.", "Data dikelompokkan menurut lapisan dan posisi pengukuran yang terdokumentasi. Distribusi ketebalan, variasi, dan cakupan pengukuran dievaluasi untuk menentukan area dengan nilai relatif rendah dan posisi yang belum terdokumentasi.", "Hasil kajian menjadi dasar rekomendasi lokasi pengukuran ulang dan tambahan. Karena data hanya mencakup satu periode, laju korosi, sisa umur pakai, dan kelayakan operasi belum dapat ditentukan secara andal."],
          takeaways: ["Mengevaluasi distribusi dan variasi ketebalan aktual tiap lapisan tangki.", "Memetakan cakupan pengukuran dan mengidentifikasi area yang belum terdokumentasi.", "Merekomendasikan lokasi pengukuran ulang dan tambahan sesuai hasil analisis."]
        },
        'umy-lab-assistant': {
          label: 'Pengalaman Akademik',
          title: 'Asisten Dosen Praktikum: Fisika Mekanika dan Material',
          subtitle:
            'Membimbing mahasiswa baru Teknik Mesin dalam pelaksanaan percobaan, pengukuran, dan penyusunan laporan pada praktikum Fisika Mekanika serta Struktur dan Sifat Material.',
          coverLines: ['Praktikum', 'Mekanika', 'dan', 'Material'],
          topics: ['Praktikum Mekanika', 'Pengujian Material', 'Bimbingan Mahasiswa'],
          publisher: 'Laboratorium Teknik Mesin, Universitas Muhammadiyah Yogyakarta',
          chapter: 'Pengalaman Akademik',
          chapterTitle: 'Pendampingan Praktikum dan Pelaporan',
          excerpt:
            'Membimbing mahasiswa baru Teknik Mesin dalam pelaksanaan percobaan, pengukuran, dan penyusunan laporan pada praktikum Fisika Mekanika serta Struktur dan Sifat Material.',
          extendedExcerpt: [
            'Sebagai asisten dosen praktikum, saya mendampingi mahasiswa baru Teknik Mesin dalam menjalankan prosedur percobaan, menggunakan alat ukur, dan mencatat hasil pengamatan. Pada praktikum Fisika Mekanika, saya membantu mahasiswa memahami konsep statika, keseimbangan gaya, dan pengaruh gaya gravitasi pada benda melalui kegiatan percobaan.',
            'Pada praktikum Struktur dan Sifat Material, saya membantu mahasiswa memahami pengukuran kekerasan baja, membaca hasil kekuatan tarik (TS) dan kekuatan luluh (YS), serta mengamati struktur material baja. Selama sesi berlangsung, saya mengarahkan mahasiswa agar mengikuti langkah percobaan dengan benar, membantu mereka mengenali kesalahan, dan memberi arahan dalam mengolah hasil serta menyusun laporan praktikum.'
          ],
          takeaways: [
            'Membimbing mahasiswa baru menggunakan alat ukur dan mengikuti prosedur praktikum dengan benar.',
            'Membantu mahasiswa memahami statika, keseimbangan gaya, dan hasil pengujian sifat mekanik baja.',
            'Mengarahkan mahasiswa dalam menafsirkan hasil percobaan dan menyusun laporan praktikum mereka.'
          ]
        }
      }
    },
    certificates: {
      eyebrow: '04 · Dokumen Resmi & Akreditasi',
      heading: 'Sertifikat & Kredensial',
      lead: 'Sertifikat capaian akademik, skor kemampuan bahasa Inggris, sertifikat lokakarya ilmiah, dan dokumen akreditasi jurnal nasional.',
      officialTitleLabel: 'Judul resmi',
      scoreLabel: 'Skor',
      certNoLabel: 'No. Sertifikat',
      accreditationBadge: 'Akreditasi Jurnal',
      credentialBadge: 'Sertifikat',
      modalNote: 'Kredensial terverifikasi dalam arsip portofolio. Rincian referensi resmi tercantum di bawah ini.',
      modalPublicationLinkLabel: 'Buka publikasi Jurnal Rekayasa Mesin (PCA & K-Means) terkait',
      openOriginalBtn: 'Buka Dokumen Asli',
      openDocumentShort: 'Dokumen',
      zoomResetLabel: 'Atur ulang zoom',
      keyboardHint: 'Gunakan tombol panah ← → atau Esc',
      items: {
        'cert-toefl-2025': {
          displayTitle: 'Sertifikat Pencapaian TOEFL ITP',
          categoryLabel: 'Sertifikat',
          ctaLabel: 'Lihat Kredensial'
        },
        'cert-umy-grace-2025': {
          displayTitle: 'Lokakarya Publikasi Riset dan UMY Grace',
          categoryLabel: 'Sertifikat',
          ctaLabel: 'Lihat Kredensial'
        },
        'cert-materials-2024': {
          displayTitle: 'Struktur dan Sifat Material',
          categoryLabel: 'Sertifikat',
          ctaLabel: 'Lihat Kredensial'
        },
        'cert-udayana-2024': {
          displayTitle: 'Webinar Dies Natalis Teknik Industri',
          categoryLabel: 'Sertifikat',
          ctaLabel: 'Lihat Kredensial'
        },
        'cert-library-2023': {
          displayTitle: 'Pendidikan Pemustaka Perpustakaan',
          categoryLabel: 'Sertifikat',
          ctaLabel: 'Lihat Kredensial'
        },
        'cert-sinta3-2024': {
          displayTitle: 'Sertifikat Akreditasi Jurnal (SINTA 3)',
          categoryLabel: 'Akreditasi Jurnal',
          ctaLabel: 'Lihat Akreditasi'
        }
      }
    },
    gallery: {
      eyebrow: '05 · Arsip Fotografi & Dokumentasi',
      heading: 'Galeri Kaca Melayang',
      nowFront: 'Panel Aktif',
      stageEyebrow: 'Daffa Zain · Arsip Lapangan & Akademik',
      stageTitle: 'Jejak Momen dalam Kaca.',
      stageCaption:
        'Bergerak mulus melewati panel kaca 3D. Klik panel mana saja untuk membuka foto utuh beserta kisah lengkapnya.',
      inspectButton: 'Lihat Foto Utuh',
      previousButton: 'Foto Sebelumnya',
      nextButton: 'Foto Berikutnya',
      locationLabel: 'Lokasi',
      categoryLabel: 'Kategori',
      plates: [
        {
          id: 'gal-taipei-101',
          title: 'Malam di Bawah Taipei 101',
          metaType: 'location',
          meta: 'Taipei 101, Taipei, Taiwan',
          description:
            'Potret hitam-putih yang diambil pada malam hari di bawah Taipei 101. Cahaya dari gedung dan jalan menonjolkan siluet serta garis arsitektur di sekitarnya.'
        },
        {
          id: 'gal-bitoujiao-coast',
          title: 'Bersama Teman di Pesisir Bitoujiao',
          metaType: 'location',
          meta: 'Bitoujiao, New Taipei City, Taiwan',
          description:
            'Foto bersama teman-teman di Bitoujiao. Pemandangan laut dan lereng pesisir menjadi latar momen ini.'
        },
        {
          id: 'gal-mirror-portrait',
          title: 'Potret di Cermin',
          metaType: 'category',
          meta: 'Potret Personal',
          description:
            'Potret melalui pantulan cermin dengan kemeja hitam dan pencahayaan hangat. Garis cahaya di dinding dan lengkungan cermin membingkai foto.'
        },
        {
          id: 'gal-pertamina-internship',
          title: 'Kerja Praktik di Pertamina',
          metaType: 'category',
          meta: 'Pengalaman Industri',
          description:
            'Foto di depan kantor proyek Pertamina, dengan instalasi industri di latar belakang. Saat kerja praktik di Refinery Unit V Balikpapan, saya mengerjakan analisis sisa umur pakai peralatan dan memetakan lokasi peralatan yang dianalisis pada denah area Water Treatment Plant dan boiler.'
        },
        {
          id: 'gal-formosa-museum',
          title: 'Menelusuri Sejarah Formosa',
          metaType: 'location',
          meta: 'Formosa Plastics Group Museum, Chang Gung University, Taiwan',
          description:
            'Di museum kampus Chang Gung University, saya melihat pameran tentang sejarah dan perkembangan Formosa Plastics Group. Foto ini memperlihatkan salah satu tampilan pameran: panorama fasilitas industri saat senja yang disusun dalam deretan panel dinding.'
        },
        {
          id: 'gal-polymer-lab-cgu',
          title: 'Laboratorium Polimer CGU',
          metaType: 'location',
          meta: 'Laboratorium Polimer, Chang Gung University, Taiwan',
          description:
            'Foto suasana Laboratorium Polimer di Chang Gung University. Meja kerja, deretan botol, dan instrumen memperlihatkan lingkungan laboratorium yang saya kenal selama program pertukaran mahasiswa.'
        },
        ...FAMILY_GALLERY_LOCALIZATIONS["id"]
      ]
    },
    journal: {
      eyebrow: '06 · Catatan Teknik & Lapangan',
      heading: 'Jurnal Lapangan',
      searchPlaceholder: 'Cari esai, catatan CAD, atau tema...',
      emptyText: 'Tidak ada catatan yang cocok dengan filter Anda.',
      resetFilters: 'Atur ulang filter',
      topics: {
        All: 'Semua',
        Behavior: 'Perilaku',
        Work: 'Karya',
        Attention: 'Fokus',
        Time: 'Waktu',
        Berkshire: 'Berkshire'
      },
      berkshireUi: {
        archiveCountNote: '48 Surat Pemegang Saham Tahunan · 2024–1977',
        showAllLetters: 'Tampilkan seluruh 48 surat Berkshire (1977–2024)',
        collapseLetters: 'Tampilkan ringkasan arsip terbaru',
        authorAttribution: 'Warren E. Buffett · Ketua Dewan',
        fiscalYearPrefix: 'Tahun Buku',
        publishedLabel: 'Ditandatangani & Diterbitkan',
        originalSourceBtn: 'Sumber Resmi',
        downloadPdfBtn: 'Unduh PDF Resmi',
        previousLetterBtn: 'Surat Sebelumnya',
        nextLetterBtn: 'Surat Berikutnya',
        textSizeLabel: 'Teks',
        readingProgressLabel: 'Progres Baca',
        analyzeWithGeminiBtn: 'Analisis Langsung (Gemini)',
        analyzingWithGemini: 'Menganalisis dokumen resmi via Gemini...',
        translatingWithGemini: 'Menerjemahkan ringkasan via Gemini...',
        cachedLabel: 'Tersimpan',
        permissionBadgeDigest:
          'Hak Cipta Dilindungi · Ringkasan Analitis Independen & Angka Terverifikasi',
        permissionBadgeAuthorized: 'Edisi Teks Lengkap Resmi',
        verifiedMetricsHeading: 'Angka Resmi Laporan Keuangan Terverifikasi',
        decadeLabels: {
          all: 'Semua (48)',
          '2020s': '2020–2024',
          '2010s': '2010–2019',
          '2000s': '2000–2009',
          '1990s': '1990–1999',
          '1970s-80s': '1977–1989'
        }
      },
      essays: {
        'architecture-of-unclaimed-time': {
          title: 'Batas Termal & Pengujian yang Matang',
          date: 'Nov 2026',
          readTime: '6 mnt baca',
          summary:
            'Mengapa pemahaman teknik yang akurat lahir dari verifikasi laboratorium yang disiplin, bukan asumsi tergesa-gesa.',
          pullQuote: 'Syarat batas yang diabaikan hari ini kembali sebagai kegagalan struktur esok hari.',
          body: [
            'Pada rakitan CAD maupun model fluida termal, solusi yang bersih jarang datang dari sekadar menebak parameter lebih cepat.',
            'Memeriksa kesetimbangan energi kondisi tunak, mengukur rugi panas lingkungan secara cermat, dan memvalidasi margin keamanan menjaga keandalan perangkat.',
            'Kejernihan rekayasa berarti menghormati hukum fisika sebelum menulis laporan akhir.'
          ]
        },
        'friction-as-a-design-ally': {
          title: 'Gesekan Mekanis sebagai Rekan Desain',
          date: 'Okt 2026',
          readTime: '5 mnt baca',
          summary:
            'Dari engsel teredam hingga dial putar berbobot, tahanan fisik yang terkalibrasi meningkatkan kendali manusia.',
          pullQuote: 'Nol gesekan mengundang kecerobohan; redaman terkalibrasi menghadirkan presisi.',
          body: [
            'Baik saat merancang detensi mikrometer presisi maupun antarmuka spasial 3D, umpan balik mekanis mengubah perkiraan menjadi kepastian.',
            'Intuisi fisik tetap relevan di perangkat lunak modern sebagaimana di lantai produksi CNC.'
          ]
        },
        'against-performative-output': {
          title: 'Disiplin Toleransi pada Prototipe CNC',
          date: 'Sep 2026',
          readTime: '7 mnt baca',
          summary:
            'Memilih suaian ISO yang realistis, alur pembebas pahat, dan kelonggaran manufaktur dibanding geometri teoretis yang rapuh.',
          pullQuote: 'Model CAD yang tampak ideal namun gagal difrais dengan bersih masih berupa sketsa mentah.',
          body: [
            'Sudut dalam yang terlalu tajam terlihat rapi di layar, tetapi menghambat endmill pada pusat pemesinan 3 sumbu.',
            'Merancang dengan memperhitungkan radius pahat, akumulasi toleransi, dan permukaan datum inspeksi menghasilkan komponen yang terpasang presisi pada percobaan pertama.'
          ]
        },
        'grammar-of-attention': {
          title: 'Tata Bahasa Kejelasan Diagram Benda Bebas',
          date: 'Agu 2026',
          readTime: '4 mnt baca',
          summary:
            'Bagaimana penggambaran vektor beban yang tegas menyederhanakan peninjauan tim maupun pengaturan simulasi FEA.',
          pullQuote: 'Ketika setiap jalur gaya dinamai jelas, separuh tantangan optimasi terselesaikan dengan sendirinya.',
          body: [
            'Penyelarasan riset dan desain paling tajam dimulai dari sketsa tumpuan, beban bantalan, dan momen secara tepat di atas kertas bersih.',
            'Kejelasan visual bersama menghemat berminggu-minggu iterasi simulasi yang keliru.'
          ]
        },
        'typewriters-and-second-drafts': {
          title: 'Dari Gambar Teknik Klasik ke Kembaran Digital',
          date: 'Jul 2026',
          readTime: '5 mnt baca',
          summary:
            'Menghubungkan standar gambar kerja teknik klasik dengan instrumentasi interaktif Three.js di web modern.',
          pullQuote: 'Gambar teknik klasik mengajarkan proporsi; WebGL menggerakkan potongan tersebut secara hidup.',
          body: [
            'Setiap gambar mesin mewarisi disiplin komunikasi berabad-abad: ketebalan garis, proyeksi pandangan, dan penunjukan ukuran.',
            'Membawa ketertiban tipografi tersebut ke pengalaman web 3D interaktif menghadirkan keseimbangan dan kejelasan yang khas.'
          ]
        }
      }
    },
    map: {
      eyebrow: '07 · Wilayah Basis',
      heading: 'Peta Wilayah Domisili & Studi',
      baseBadge: 'Lokasi Umum Wilayah',
      addressHeading: 'Location',
      address1Label: 'Alamat 1',
      address1Value: 'Cilacap, Jawa Tengah, Indonesia',
      address2Label: 'Alamat 2',
      address2Value: 'Daerah Istimewa Yogyakarta, Indonesia',
      openGoogleMaps: 'Buka di Google Maps',
      recenterMap: 'Tampilkan Kedua Wilayah',
      cilacapTooltip: 'Cilacap, Jawa Tengah, Indonesia',
      yogyakartaTooltip: 'Daerah Istimewa Yogyakarta, Indonesia'
    },
    contact: {
      eyebrow: '08 · Tautan Profesional & Kontak',
      heading: 'Terhubung atau berkolaborasi.',
      lead: 'Saya terbuka untuk peluang karier di bidang teknik, kolaborasi proyek, dan jejaring profesional.',
      professionalLinksLabel: 'Media Sosial & Curriculum Vitae',
      collabEyebrow: 'Bidang Kolaborasi',
      collabTracks: [
        { id: 'cad', label: 'Manufaktur & CAD', scope: 'Pemodelan SolidWorks & Gambar Kerja' },
        { id: 'sim', label: 'Perpipaan & Sistem Energi', scope: 'Sistem Fluida, Termal & Simulasi CAE' },
        { id: 'web', label: 'Situs Web Pembelajaran', scope: 'Pengembangan Web & Alat Edukasi' },
        { id: 'research', label: 'Riset & Analisis Data', scope: 'Pengujian Eksperimen & Pemodelan' }
      ],
      directEmailLabel: 'Email',
      directPhoneLabel: 'WhatsApp',
      directHint: 'Ketuk untuk membuka draf · Tahan lama untuk menyalin',
      emailCopied: 'Email disalin',
      phoneCopied: 'Nomor disalin',
      copyFailed: 'Salin otomatis diblokir; teks telah dipilih untuk disalin manual',
      directEmailSubject: 'Pertanyaan melalui portofolio',
      directEmailBody:
        'Halo Daffa Zain,\n\nSaya [Nama]. Saya menemukan portofolio Anda dan ingin menghubungi Anda mengenai [Topik].\n\nTerima kasih atas waktunya.\n\nHormat saya,\n[Nama]',
      directWhatsappBody:
        'Halo Daffa Zain, perkenalkan, saya [Nama]. Saya ingin menghubungi Anda mengenai [Topik]. Terima kasih atas waktunya.',
      socialLabels: {
        whatsapp: 'WhatsApp',
        github: 'GitHub',
        orcid: 'ORCID',
        linkedin: 'LinkedIn',
        instagram: 'Instagram'
      },
      viewCv: 'Lihat CV',
      sheetTitle: 'Formulir Kolaborasi & Korespondensi',
      nameLabel: 'Nama Anda',
      namePlaceholder: 'Budi Santoso',
      emailLabel: 'Email Balasan',
      optionalBadge: 'Opsional',
      countryLabel: 'Negara / Lokasi',
      countryPlaceholder: 'Pilih negara Anda...',
      countrySearchPlaceholder: 'Cari negara...',
      countryNoMatch: 'Negara tidak ditemukan',
      templateAutoIdBadge: 'Sapaan & penutup: Bahasa Indonesia',
      templateAutoEnBadge: 'Sapaan & penutup: English',
      topicLabel: 'Topik',
      messageLabel: 'Pesan',
      messageHelper: 'Tulis inti pesan Anda. Sapaan dan penutup akan ditambahkan otomatis.',
      messagePlaceholder: 'Membahas peluang kerja teknik, kolaborasi manufaktur & perpipaan, atau riset...',
      avgReply: 'Draf siap dikirim via Email / WhatsApp',
      submitLabel: 'Siapkan Pesan',
      previewEyebrow: 'Draf Siap Diedit',
      previewHeading: 'Tinjau & kirim pesan Anda',
      previewEmailTab: 'Draf Email',
      previewWhatsappTab: 'Draf WhatsApp',
      previewSubjectLabel: 'Subjek Email',
      previewEmailBodyLabel: 'Isi Email',
      previewWhatsappBodyLabel: 'Pesan WhatsApp',
      openEmailApp: 'Buka Email',
      openWhatsAppApp: 'Buka WhatsApp',
      editForm: 'Ubah isian',
      validationName: 'Mohon masukkan nama Anda (minimal 2 karakter).',
      validationEmail: 'Mohon masukkan alamat email yang valid.',
      validationCountry: 'Mohon pilih negara atau lokasi Anda.',
      validationMessage: 'Mohon tulis inti pesan Anda (minimal 12 karakter).',
      templates: {
        emailGreeting: 'Halo Daffa Zain,',
        emailIntroPrefix: 'Perkenalkan, saya ',
        emailIntroSuffix: '.',
        emailClosingThanks: 'Terima kasih atas waktu Anda.',
        emailSignOff: 'Hormat saya,',
        replyEmailPrefix: 'Email balasan: ',
        whatsappGreetingPrefix: 'Halo Daffa Zain, perkenalkan, saya ',
        whatsappGreetingSuffix: '.',
        whatsappClosingThanks: 'Terima kasih atas waktunya.'
      },
      topics: [
        'Peluang Karier Teknik',
        'Proyek Manufaktur & Perpipaan',
        'Kolaborasi Riset',
        'Pertanyaan Umum'
      ]
    },
    cv: {
      eyebrow: 'Curriculum Vitae · Tersinkronisasi dari Data Portofolio',
      roleSubtitle: 'Mahasiswa Sarjana Teknik Mesin',
      addressValue:
        'Jalan Kedung Borang RT03/RW03, Dusun Sidamulya, Desa Binangun, Bantarsari, Cilacap, Jawa Tengah 53258',
      backToPortfolio: 'Kembali ke Portofolio',
      downloadPdf: 'Unduh PDF',
      generatingPdf: 'Menyiapkan PDF...',
      templateLabel: 'Template CV',
      templates: {
        harvard: {
          name: 'Harvard Classic',
          subtitle: 'Serif terpusat · Pendidikan lebih awal · Poin ringkas'
        },
        columbia: {
          name: 'Columbia Professional',
          subtitle: 'Sans rata kiri · Pengalaman lebih awal · Hierarki jelas'
        },
        calpoly: {
          name: 'Cal Poly Engineering',
          subtitle: 'Sans teknik · Keahlian lebih awal · Fokus publikasi'
        },
        editorial: {
          name: 'Editorial ATS',
          subtitle: 'ATS Modern Tema Web · Aksen oranye-merah & rapi'
        }
      },
      portfolioLinkLabel: 'Portofolio',
      emailLabel: 'Email',
      linkedinLabel: 'LinkedIn',
      githubLabel: 'GitHub',
      orcidLabel: 'ORCID',
      sections: {
        summary: 'Ringkasan Profesional',
        education: 'Pendidikan',
        experience: 'Pengalaman',
        engineeringExperience: 'Pengalaman Teknik',
        publications: 'Riset & Publikasi',
        technicalSkills: 'Keahlian Teknis',
        skillsAndCerts: 'Keahlian Teknis, Sertifikasi & Bahasa',
        certsAndLanguages: 'Sertifikasi & Bahasa'
      },
      summaryText:
        'Mahasiswa S1 Teknik Mesin Universitas Muhammadiyah Yogyakarta dengan pengalaman kerja praktik industri di PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan. Melaksanakan Remaining Life Assessment (RLA) peralatan kilang serta menyusun gambar denah teknik yang memetakan unit teruji di area Water Treatment Plant dan boiler. Berpengalaman sebagai Asisten Laboratorium yang membimbing mahasiswa dalam pengukuran eksperimen, prosedur pengujian, dan interpretasi data. Berkontribusi pada publikasi ilmiah pemesinan CNC serta menyelesaikan pertukaran mahasiswa satu semester di Chang Gung University, Taiwan. Berfokus pada manufaktur, perpipaan, dan energi, didukung keahlian pengembangan web untuk pembelajaran teknik.',
      experience: [
        {
          role: 'Kerja Praktik: Analisis Sisa Umur Pakai Peralatan (RLA WTP 1 & 2)',
          organization: 'PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan',
          period: 'Kerja Praktik Industri',
          location: 'Balikpapan, Indonesia',
          details:
            'Mengerjakan analisis sisa umur pakai peralatan (RLA) terpilih di area WTP 1 dan WTP 2, menyusun gambar denah kedua area, menandai posisi peralatan yang dianalisis, serta membuat legenda penanda.',
          bullets: [
            'Mengerjakan analisis sisa umur pakai peralatan (RLA) terpilih di area WTP 1 dan WTP 2 sesuai lingkup kerja praktik.',
            'Menyusun gambar denah area WTP 1 dan WTP 2 serta menandai posisi peralatan yang masuk dalam lingkup analisis.',
            'Membuat legenda untuk menjelaskan setiap penanda peralatan sebagai rujukan visual yang terstruktur.'
          ]
        },
        {
          role: 'Asisten Dosen Praktikum: Fisika Mekanika dan Struktur & Sifat Material',
          organization: 'Laboratorium Teknik Mesin, Universitas Muhammadiyah Yogyakarta',
          period: 'Pengalaman Akademik',
          location: 'Yogyakarta, Indonesia',
          details:
            'Membimbing mahasiswa baru Teknik Mesin dalam pelaksanaan percobaan, penggunaan alat ukur, pemahaman statika, keseimbangan gaya, kekerasan baja, kekuatan tarik (TS), kekuatan luluh (YS), serta penyusunan laporan praktikum.',
          bullets: [
            'Membimbing mahasiswa baru dalam menjalankan prosedur percobaan, menggunakan alat ukur, dan mencatat hasil pengamatan.',
            'Membantu pemahaman konsep statika, keseimbangan gaya, gaya gravitasi, pengukuran kekerasan baja, pembacaan TS dan YS, serta pengamatan struktur material baja.',
            'Mengarahkan mahasiswa mengenali kesalahan percobaan, mengolah hasil uji, dan menyusun laporan praktikum.'
          ]
        }
      ],
      viewPublicationLabel: 'Lihat publikasi',
      accreditationDocLabel: 'Akreditasi Jurnal',
      sinta2AccreditationLabel: 'Jurnal Terakreditasi SINTA 2',
      technicalSkillsLabel: 'Keahlian Teknis',
      certificationsLabel: 'Sertifikasi',
      languagesLabel: 'Bahasa',
      languagesValue: 'Bahasa Indonesia (Penutur asli), Bahasa Inggris (Menengah, TOEFL ITP 527)'
    },
    footer: {
      newsletterLabel: 'catatan teknik & pembaruan riset',
      statusLabel: 'terbuka untuk peluang teknik & kolaborasi proyek',
      privacy: 'privasi',
      terms: 'ketentuan',
      sayHi: 'kontak',
      credit: 'MECHANICAL ENGINEERING'
    }
  },
  'zh-CN': {
    nav: {
      home: '首页',
      about: '简介与技能',
      education: '教育背景',
      works: '出版物与经历',
      certificates: '证书资质',
      gallery: '3D 展厅',
      journal: '阅读与笔记档案',
      location: '所在坐标',
      contact: '联系合作',
      cv: '查看简历',
      menu: '菜单',
      close: '关闭',
      directoryLabel: '目录 · 机械工程与工作室',
      statusLabel: '机械工程'
    },
    controls: {
      lightMode: '浅色',
      darkMode: '深色',
      languageLabel: '语言',
      viewCv: '查看简历',
      downloadPdf: '下载 PDF',
      backToPortfolio: '返回作品集',
      collaborate: '发起合作'
    },
    hero: {
      roles: ['机械工程本科生', '制造·管道与能源', 'CAD 与工程研究'],
      headline: ['精密机械系统，', '严谨工程工艺，', '深思技术设计。'],
      description:
        'Ananda Nur Daffa Zain，Universitas Muhammadiyah Yogyakarta 机械工程本科在读，专注于制造工程、工业管道、能源系统与教学网站开发。',
      letterEyebrow: '工程手记',
      letterGreeting: '致明日的自己：',
      letterStamp: '封缄寄出',
      letterPostmark: '明日',
      letterSealing: '已为明日封存',
      letterCounter: '手记',
      letterCategories: ["工程手记", "人生感悟", "前行的动力", "感恩", "新的希望"],
      letterMessages: [
        "我会认真、诚实地对待每一次测量。",
        "我希望所学的工程知识能够让他人受益。",
        "失去让我明白，爱不会因一个人的离去而结束。",
        "我不必第一个到达。重要的是继续前行。",
        "有些梦想需要更长的时间。我总能重新开始。",
        "计划改变时，我愿选择耐心，而不是放弃。",
        "愿我所创造的人生，不辜负那些曾帮助我成长的人。",
        "即使在平凡的日子里，我也会记得感恩。",
        "愿新的一年带给我成长的勇气和学习的耐心。",
        "我希望能创造一个让所爱之人骄傲的未来。"
      ],
      bookOpen: '翻开',
      bookClose: '合上并查看下一篇出版物',
      portraitAlt: 'Ananda Nur Daffa Zain 肖像'
    },
    about: {
      eyebrow: '01 · 个人简介与核心技能',
      heading: '机械工程严谨性与工业实践的交汇。',
      bio: '我是 Ananda Nur Daffa Zain，目前在 Universitas Muhammadiyah Yogyakarta 攻读机械工程本科，研究与兴趣方向集中在制造工程、工业管道与能源领域。在学期间，我曾在 PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan 完成工业实习，并在台湾 Chang Gung University 完成了为期一学期的交换学习。作为实验室助教，我指导学生进行工程测量，并帮助他们将实验结果与工程理论联系起来。我参与了关于 CNC 加工的制造业研究并已在学术期刊发表论文，同时开发了支持学习过程的教学网站。',
      publicationRefLabel: 'Jurnal Polimesin：CNC 车削研究论文',
      ctaWorks: '出版物与项目',
      ctaViewCv: '查看简历',
      ctaGallery: '3D 玻璃展厅 →',
      dossierAria: '工程与实践档案',
      skillsHeading: '技能与技术能力矩阵',
      skillsSubheading: '制造实践 · CAE 仿真 · 数据分析 · 数字工具 · 沟通领导力',
      skillGroups: [
        {
          id: 'mech-lab',
          title: '机械工程与实验实践',
          items: [
            'CAD 建模 (SolidWorks)',
            'CAE 仿真分析',
            '结构力学分析',
            '工程测量',
            '实验测试',
            '测试结果判读'
          ]
        },
        {
          id: 'research-data',
          title: '科学研究与数据分析',
          items: [
            '实验数据分析',
            '预测建模',
            '模型评估',
            '研究数据可视化',
            '科学论文写作'
          ]
        },
        {
          id: 'software-digital',
          title: '软件与数字工具',
          items: [
            'Microsoft Office',
            'Python',
            'MATLAB',
            'Google Colab',
            'GitHub',
            '网站开发'
          ]
        },
        {
          id: 'comm-leadership',
          title: '沟通与领导力',
          items: [
            '实验室教学指导',
            '技术演讲汇报',
            '团队协调',
            '多方利益相关者沟通'
          ],
          note: '印度尼西亚语：母语。英语：中级水平。'
        }
      ],
      pillars: [
        {
          id: 'philosophy',
          title: '制造与管道工程',
          subtitle: '将机械加工精度与大型炼油厂工程实践结合。',
          body: '扎根于制造工艺、焊接技术、工程材料学课程，并结合在 PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan 的一线工业实习经历。',
          highlights: [
            'SolidWorks 参数化 CAD 建模与 CAE 结构分析验证',
            'CNC 车削加工研究与表面粗糙度实验评估',
            '炼油厂工业管道布局与工艺能源系统实践认知'
          ]
        },
        {
          id: 'research',
          title: '实验教学与研究',
          subtitle: '将实测数据转化为可验证的预测模型。',
          body: '在 Universitas Muhammadiyah Yogyakarta 担任实验室助教，同时在学术期刊发表 CNC 加工与汽车能效聚类分析研究论文。',
          highlights: [
            '指导本科生完成工程测量与实验测试结果判读',
            '发表于 Jurnal Polimesin (2026) 的 ANN 预测研究及 Jurnal Rekayasa Mesin (2025) 论文',
            '运用 Python、MATLAB 与 Google Colab 开展科研数据建模与可视化'
          ]
        },
        {
          id: 'recognition',
          title: '国际交换与网站开发',
          subtitle: '跨文化工程学习与数字化教学支持。',
          body: '在台湾 Chang Gung University 完成一学期交换生课程，并将工程沟通能力与网站开发相结合以辅助教学与学习。',
          highlights: [
            '修读计算机辅助工程 (CAE)、材料与表面分析、编程及工程沟通课程',
            '开发教学支持网站并通过 GitHub 进行版本协作',
            '双语技术表达：印度尼西亚语（母语）与英语（中级，TOEFL ITP 527）'
          ]
        }
      ],
      stats: [
        { value: 'UMY', label: '机械工程本科' },
        { value: 'CGU', label: '台湾交换学习一学期' },
        { value: '527', label: 'ETS TOEFL ITP 成绩' },
        { value: '02', label: '已发表学术期刊论文' }
      ]
    },
    education: {
      eyebrow: '02 · 学术与交换学习编年',
      heading: '教育背景',
      autoOn: '自动巡航开启',
      autoPaused: '自动巡航已暂停',
      focusLabel: '课程与研究重点',
      distinctionLabel: '时间段',
      higherEdHeading: '大学与交换项目',
      earlierEdHeading: '早期教育经历',
      chronicleHeading: '学术历程时间轴 · 点击校徽查看详情',
      viewSchoolDetail: '查看院校详情',
      primaryEntries: [
        {
          id: 'edu-umy',
          institution: 'Universitas Muhammadiyah Yogyakarta',
          degree: '机械工程学士学位（在读）',
          period: '2023年至今',
          description:
            '核心课程涵盖制造工艺、焊接技术、工程材料、流体系统与太阳能利用。',
          locationLabel: '学校位置',
          locationUrl: 'https://maps.app.goo.gl/7UAkf9wqYBofeFSE7'
        },
        {
          id: 'edu-cgu',
          institution: 'Chang Gung University, Taiwan',
          degree: '学生交换项目',
          period: '2025年9月至2026年2月',
          description:
            '完成为期一学期的交流学习，修读计算机辅助工程、材料与表面分析、编程及工程沟通课程。',
          locationLabel: '学校位置',
          locationUrl: 'https://maps.app.goo.gl/m6WTZEYoSR1fPakf9'
        }
      ],
      earlierEntries: [
        {
          id: 'edu-sma',
          institution: 'SMA Negeri 1 Bantarsari',
          level: '高级中学',
          period: '2020年至2023年',
          track: '数学与自然科学（MIPA）',
          locationLabel: '学校位置',
          locationUrl: 'https://maps.app.goo.gl/gYEdpCtt7tbXpe8FA'
        },
        {
          id: 'edu-smp',
          institution: 'SMP Negeri 1 Kawunganten',
          level: '初级中学',
          period: '2017年至2020年',
          locationLabel: '学校位置',
          locationUrl: 'https://maps.app.goo.gl/2k8zCVtxp4nLizDLA'
        },
        {
          id: 'edu-sdn',
          institution: 'SDN 04 Binangun',
          level: '小学',
          period: '2011年至2017年',
          locationLabel: '学校位置',
          locationUrl: 'https://maps.app.goo.gl/a5ktVh2An2DgjwJQ8'
        }
      ],
      timelineOverrides: {
        'edu-sdn': {
          stage: '小学',
          title: '小学教育',
          period: '2011年至2017年',
          focus: '基础数学与科学',
          honors: '2011年至2017年',
          summary: '就读于 SDN 04 Binangun 完成小学阶段学业。',
          locationLabel: '学校位置'
        },
        'edu-smp': {
          stage: '初级中学',
          title: '初级中学',
          period: '2017年至2020年',
          focus: '数理基础',
          honors: '2017年至2020年',
          summary: '就读于 SMP Negeri 1 Kawunganten 完成初中阶段学业。',
          locationLabel: '学校位置'
        },
        'edu-sma': {
          stage: '高级中学',
          title: '数学与自然科学（MIPA）',
          period: '2020年至2023年',
          focus: '数学与自然科学（MIPA）',
          honors: '2020年至2023年',
          summary: '于 SMA Negeri 1 Bantarsari 数学与自然科学（MIPA）方向毕业。',
          locationLabel: '学校位置'
        },
        'edu-umy': {
          stage: '本科阶段',
          title: '机械工程学士学位',
          period: '2023年至今',
          focus: '制造工艺、焊接、工程材料、流体系统与太阳能',
          honors: '2023年至今',
          summary: '核心课程涵盖制造工艺、焊接技术、工程材料、流体系统与太阳能利用。',
          locationLabel: '学校位置'
        },
        'edu-cgu': {
          stage: '学生交换项目',
          title: '学生交换项目',
          period: '2025年9月至2026年2月',
          focus: '计算机辅助工程、材料与表面分析、编程与工程沟通',
          honors: '2025年9月至2026年2月',
          summary: '完成为期一学期的交流学习，修读计算机辅助工程、材料与表面分析、编程及工程沟通课程。',
          locationLabel: '学校位置'
        }
      }
    },
    books: {
      eyebrow: '03 · 学术出版与工程实践记录',
      heading: '出版物与实践经历',
      readExcerpt: '查看详情',
      viewPublication: '查看论文',
      keyHighlightsLabel: '主要工作内容',
      groups: {
        publicationsTitle: '研究出版物',
        experienceTitle: '实践经历记录',
        projectsTitle: '项目开发',
        projectsReadyHeading: '已预留项目展示位',
        projectsReadyDescription:
          '本栏目已就绪，补充项目标题、项目描述与外部链接后即可集中展示工程及网站开发成果。',
        projectsSlotTitleLabel: '项目标题',
        projectsSlotDescLabel: '项目描述',
        projectsSlotLinkLabel: '项目链接',
        viewProjectLink: '查看项目',
        projects: {
          'mech-ai-engineer': {
            description: '用于分析工程数据、对比模型性能并生成预测结果的机器学习平台。'
          },
          'zenn-markets': {
            description: '集成 TradingView 图表、经济日历与交易时段日程的金融市场监测仪表板。'
          },
          'ramaplus-by-zain': {
            description: '汇集封斋时间表、礼拜时刻、每日祈祷词与《古兰经》诵读的斋月伴侣网络应用。'
          },
          'myclass-engineering': {
            description: '在同一工作区中整理课程表、跟踪作业截止日期并跟进研究进度的学术仪表板。'
          }
        }
      },
      categories: {
        All: '全部',
        Publications: '研究出版物',
        Experience: '实践经历记录',
        Projects: '项目开发',
        Monographs: '工业实习',
        Essays: '学术实践经历'
      },
      items: {
        'polimesin-cnc-2026': {
          label: '期刊论文',
          title:
            'Predictive modeling of surface roughness and resultant force in CNC turning of AISI H13 using optimized artificial neural networks',
          subtitle: '发表于 Jurnal Polimesin（SINTA 2）的 CNC 车削优化制造研究论文。',
          coverLines: ['CNC', 'Turning', 'AISI H13', 'ANN'],
          topics: ['CNC 加工', '表面粗糙度', 'ANN'],
          publisher: 'Jurnal Polimesin (SINTA 2)',
          chapter: '期刊论文',
          chapterTitle: 'CNC 车削预测建模研究',
          excerpt: '采用优化人工神经网络（ANN）对 AISI H13 工具钢 CNC 车削表面粗糙度与切削合力进行预测建模。',
          extendedExcerpt: [
            '本研究系统考察了硬化 AISI H13 钢 CNC 车削过程中的切削速度、进给量与切削深度参数。',
            '基于实测实验数据训练并评估优化人工神经网络（ANN）模型，实现对表面粗糙度与切削合力的可靠预测。',
            '论文发表于 Jurnal Polimesin（2026），获 SINTA 2 国家认证。'
          ],
          takeaways: [
            '将 CNC 车削实验测量数据与预测神经网络模型直接结合。',
            '定量评估模型在表面质量与切削合力预测方面的精度。',
            '为难加工模具钢的工艺参数规划提供依据。'
          ]
        },
        'jrm-pca-kmeans-2025': {
          label: '期刊论文',
          title:
            'Clustering-Based Analysis of Fuel Efficiency and Emissions in Automotive Data Using PCA and K-Means',
          subtitle: '发表于 Jurnal Rekayasa Mesin（SINTA 3）的汽车能效与排放聚类分析论文。',
          coverLines: ['Fuel &', 'Emissions', 'PCA +', 'K-Means'],
          topics: ['能源效率', 'PCA', 'K-Means'],
          publisher: 'Jurnal Rekayasa Mesin (SINTA 3)',
          chapter: '期刊论文',
          chapterTitle: '汽车燃油效率与排放聚类分析',
          excerpt: '运用主成分分析（PCA）与 K-Means 聚类揭示汽车燃油效率与尾气排放数据中的运行特征分区。',
          extendedExcerpt: [
            '利用 PCA 对高维车辆参数与排放记录进行降维处理，提取影响油耗与污染物排放的主导因子。',
            '通过 K-Means 聚类划分不同车辆运行工况组，为能源效率与排放评估提供直观参考。',
            '论文发表于 Jurnal Rekayasa Mesin（2025），获 Kemendikbudristek SINTA 3 认证。'
          ],
          takeaways: [
            'PCA 降维保留了关键热力与燃油消耗特征。',
            '无监督聚类有效比较能效与排放之间的权衡关系。',
            '全流程基于 Python 实现，可复现性强。'
          ]
        },
        'pertamina-rla-wtp': {
          label: '工业实习',
          title: "水处理装置（WTP）储罐壁厚分布分析及后续检验规划",
          subtitle: "基于储罐壁厚测量数据开展描述性分析，为后续检验规划提供依据。",
          coverLines: ["储罐", "壁厚", "WTP"],
          topics: ["壁厚分布", "超声检测", "检验规划"],
          publisher: 'PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan',
          chapter: '工业实习',
          chapterTitle: "壁厚分布与后续检验",
          excerpt: "基于储罐壁厚测量数据开展描述性分析，为后续检验规划提供依据。",
          extendedExcerpt: ["在 PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan 实习期间，我分析了水处理装置（WTP）两座储罐的现有超声测厚记录，重点研究七层罐壁的单期二手检测数据。", "按罐壁层和已记录的测量位置整理数据，比较厚度分布、变异以及测量覆盖情况，识别相对较薄及未记录的位置。", "研究为后续检验规划提供描述性依据。单期数据不足以可靠确定腐蚀速率、剩余寿命或运行适用性。"],
          takeaways: ["评估各罐壁层的实际厚度分布及变化。", "识别已记录的检测覆盖范围与缺口。", "提出复测及补充检测位置建议。"]
        },
        'umy-lab-assistant': {
          label: '学术实践经历',
          title: '实验课程助教：工程力学物理与材料结构性能',
          subtitle: '指导机械工程新生开展工程力学物理及材料结构与性能实验课程的试验操作、仪器测量与实验报告撰写。',
          coverLines: ['工程力学', '与材料', '实验', '助教'],
          topics: ['力学实验', '材料测试', '学生指导'],
          publisher: 'Laboratorium Teknik Mesin, Universitas Muhammadiyah Yogyakarta',
          chapter: '学术实践经历',
          chapterTitle: '实验指导与报告编制',
          excerpt: '指导机械工程新生开展工程力学物理及材料结构与性能实验课程的试验操作、仪器测量与实验报告撰写。',
          extendedExcerpt: [
            '作为实验室教学助教，我指导机械工程专业新生规范执行实验步骤、使用测量仪器并记录实验数据。在工程力学物理实验课上，我通过动手实验帮助学生理解静力学、力平衡以及重力对物体的影响等核心概念。',
            '在材料结构与性能实验课上，我协助学生掌握钢材硬度测试方法、读懂抗拉强度（TS）与屈服强度（YS）结果，并观察钢材显微组织。实验过程中，我引导学生严格遵循操作规范、识别测量偏差，并指导实验数据处理及实验报告撰写。'
          ],
          takeaways: [
            '指导机械工程新生正确使用测量仪器并遵守实验操作规范。',
            '帮助学生理解静力学、力平衡及钢材力学性能测试结果（TS 与 YS）。',
            '指导学生解读实验结果并规范撰写实验报告。'
          ]
        }
      }
    },
    certificates: {
      eyebrow: '04 · 资格认证与期刊认定',
      heading: '证书与资质凭证',
      lead: '涵盖英语能力测试成绩、学术发表研修认证、专业课程证书以及国家级期刊认证文件。',
      officialTitleLabel: '官方名称',
      scoreLabel: '成绩',
      certNoLabel: '证书编号',
      accreditationBadge: '期刊认证',
      credentialBadge: '证书',
      modalNote: '以下展示本作品集档案中登记的认证信息与官方参考编号。',
      modalPublicationLinkLabel: '打开关联的 Jurnal Rekayasa Mesin (PCA & K-Means) 论文',
      openOriginalBtn: '打开原文件',
      openDocumentShort: '原件',
      zoomResetLabel: '重置缩放',
      keyboardHint: '使用方向键 ← → 或 Esc 关闭',
      items: {
        'cert-toefl-2025': {
          displayTitle: 'TOEFL ITP 成绩证书',
          categoryLabel: '证书',
          ctaLabel: '查看证书'
        },
        'cert-umy-grace-2025': {
          displayTitle: '学术研究发表与 UMY Grace 专题研修班',
          categoryLabel: '证书',
          ctaLabel: '查看证书'
        },
        'cert-materials-2024': {
          displayTitle: '材料结构与性能课程证书',
          categoryLabel: '证书',
          ctaLabel: '查看证书'
        },
        'cert-udayana-2024': {
          displayTitle: '工业工程周年学术研讨会',
          categoryLabel: '证书',
          ctaLabel: '查看证书'
        },
        'cert-library-2023': {
          displayTitle: '图书馆用户素养教育证书',
          categoryLabel: '证书',
          ctaLabel: '查看证书'
        },
        'cert-sinta3-2024': {
          displayTitle: '期刊认证证书（SINTA 3）',
          categoryLabel: '期刊认证',
          ctaLabel: '查看认证'
        }
      }
    },
    gallery: {
      eyebrow: '05 · 影像档案与实践记录',
      heading: '悬浮光影玻璃展厅',
      nowFront: '当前展板',
      stageEyebrow: 'Daffa Zain · 学术与实地影像档案',
      stageTitle: '定格于玻璃中的瞬间。',
      stageCaption:
        '画面在倒角 3D 玻璃展框间流畅穿梭。点击任意面板即可打开完整原图与详细说明。',
      inspectButton: '查看完整照片',
      previousButton: '上一张',
      nextButton: '下一张',
      locationLabel: '地点',
      categoryLabel: '类别',
      plates: [
        {
          id: 'gal-taipei-101',
          title: 'Taipei 101 下的夜晚',
          metaType: 'location',
          meta: 'Taipei 101, Taipei, Taiwan',
          description:
            '夜间在 Taipei 101 下拍摄的黑白人像。大楼与街道的灯光突出了周围建筑的轮廓与几何线条。'
        },
        {
          id: 'gal-bitoujiao-coast',
          title: '与朋友在 Bitoujiao 海岸',
          metaType: 'location',
          meta: 'Bitoujiao, New Taipei City, Taiwan',
          description:
            '在 Bitoujiao 与朋友们拍摄的合影。大海与海岸山坡共同构成了这一时刻的背景。'
        },
        {
          id: 'gal-mirror-portrait',
          title: '镜中肖像',
          metaType: 'category',
          meta: '个人肖像',
          description:
            '身穿黑色衬衫、在暖色灯光下透过镜面反射拍摄的肖像。墙面的光带与镜框弧线勾勒出画面构图。'
        },
        {
          id: 'gal-pertamina-internship',
          title: 'Pertamina 工业实习',
          metaType: 'category',
          meta: '工业实践经历',
          description:
            '在 Pertamina 项目办公楼前的留影，背后可见工业装置设施。在 Refinery Unit V Balikpapan 实习期间，我负责开展设备剩余寿命评估，并在 Water Treatment Plant 与锅炉（boiler）区域平面布置图上标绘受评设备位置。'
        },
        {
          id: 'gal-formosa-museum',
          title: '探寻 Formosa 历史展览',
          metaType: 'location',
          meta: 'Formosa Plastics Group Museum, Chang Gung University, Taiwan',
          description:
            '在 Chang Gung University 校园博物馆中，我参观了展示 Formosa Plastics Group 历史与发展的展览。这张照片记录了展区一景：黄昏时分的工业设施全景画面按列排布在墙面展板上。'
        },
        {
          id: 'gal-polymer-lab-cgu',
          title: 'CGU 高分子实验室',
          metaType: 'location',
          meta: 'Polymer Laboratory, Chang Gung University, Taiwan',
          description:
            'Chang Gung University 高分子实验室内部实景。实验工作台、一排排试剂瓶与分析仪器展现了我交换学习期间熟悉的科研环境。'
        },
        ...FAMILY_GALLERY_LOCALIZATIONS["zh-CN"]
      ]
    },
    journal: {
      eyebrow: '06 · 工程笔记与实践随笔',
      heading: '田野日志',
      searchPlaceholder: '搜索文章、CAD 笔记或主题...',
      emptyText: '未找到符合当前筛选条件的文章。',
      resetFilters: '重置筛选',
      topics: {
        All: '全部',
        Behavior: '行为',
        Work: '实践',
        Attention: '专注',
        Time: '时间',
        Berkshire: 'Berkshire'
      },
      berkshireUi: {
        archiveCountNote: '48 封致股东年度信 · 2024–1977',
        showAllLetters: '查看全部 48 封 Berkshire 股东信 (1977–2024)',
        collapseLetters: '收起并仅显示最新精选',
        authorAttribution: 'Warren E. Buffett · 董事长',
        fiscalYearPrefix: '财年',
        publishedLabel: '签署与发布日期',
        originalSourceBtn: '官方原文来源',
        downloadPdfBtn: '下载官方 PDF',
        previousLetterBtn: '更早年份',
        nextLetterBtn: '更新年份',
        textSizeLabel: '字号',
        readingProgressLabel: '阅读进度',
        analyzeWithGeminiBtn: 'Gemini 实时深度解析',
        analyzingWithGemini: '正在通过 Gemini 解析官方文件...',
        translatingWithGemini: '正在通过 Gemini 翻译为简体中文...',
        cachedLabel: '已缓存',
        permissionBadgeDigest: '版权受保护 · 独立分析摘要与官方核验财务数据',
        permissionBadgeAuthorized: '官方授权完整版',
        verifiedMetricsHeading: '官方报告核验关键财务指标',
        decadeLabels: {
          all: '全部 (48)',
          '2020s': '2020–2024',
          '2010s': '2010–2019',
          '2000s': '2000–2009',
          '1990s': '1990–1999',
          '1970s-80s': '1977–1989'
        }
      },
      essays: {
        'architecture-of-unclaimed-time': {
          title: '热力学边界条件与沉稳的实验验证',
          date: '2026年11月',
          readTime: '阅读约 6 分钟',
          summary: '为何可靠的工程规律往往诞生于严谨的实验室稳态校验，而非仓促的参数假设。',
          pullQuote: '今天被略过的边界条件，明日往往会以结构失效的形式重现。',
          body: [
            '无论是三维 CAD 装配体还是热流体模型，稳妥的工程解很少来自盲目加速的参数猜测。',
            '认真核对稳态能量平衡、耐心测定环境散失，并在安静的实验台前反复校核安全裕度，才能保障设备长期可靠运行。',
            '工程上的清晰度，本质上是在撰写报告前先对物理规律保持充分敬畏。'
          ]
        },
        'friction-as-a-design-ally': {
          title: '作为设计助力的可控机械阻尼',
          date: '2026年10月',
          readTime: '阅读约 5 分钟',
          summary: '从阻尼铰链到有配重的手控旋钮，精准调校的物理阻力能够显著提升人机操控精度。',
          pullQuote: '零摩擦容易导致误操作；适度阻尼才能带来真正的精密手感。',
          body: [
            '无论是精密千分尺棘轮定位，还是交互式 3D 空间界面，指尖获得的恰当反馈都能将盲目猜测化为笃定操作。',
            '尊重物理直觉的设计，在现代工程软件中与在 CNC 加工车间同样重要。'
          ]
        },
        'against-performative-output': {
          title: 'CNC 原型加工中的公差纪律',
          date: '2026年9月',
          readTime: '阅读约 7 分钟',
          summary: '坚持采用切实可行的 ISO 配合、工艺倒角与刀具避让空间，摒弃脆弱的理想化几何。',
          pullQuote: '不能顺利上机铣削的完美三维渲染图，本质上仍是一张未完成的草图。',
          body: [
            '尖锐的内直角在渲染视图中显得利落，却会让三轴加工中心上的立铣刀寸步难行。',
            '从设计初期就充分考虑刀具半径、尺寸链累积公差与检测基准面，零件才能在首次试装时严丝合缝。'
          ]
        },
        'grammar-of-attention': {
          title: '受力图表达清晰度的重要性',
          date: '2026年8月',
          readTime: '阅读约 4 分钟',
          summary: '准确无歧义的载荷矢量草图，如何同时简化团队评审流程与结构有限元边界设置。',
          pullQuote: '当每一条力的传递路径都被清晰标注，优化问题往往已解决了一半。',
          body: [
            '最高效的研发沟通，通常始于在一张干净图纸上准确标出支座约束、轴承载荷与弯矩方向。',
            '清晰的视觉共识能为团队省去数周无效的仿真迭代时间。'
          ]
        },
        'typewriters-and-second-drafts': {
          title: '从传统工程蓝图走向数字孪生交互',
          date: '2026年7月',
          readTime: '阅读约 5 分钟',
          summary: '将经典机械制图规范的克制与秩序，融入基于 Three.js 的现代 Web 交互可视化之中。',
          pullQuote: '经典制图教会我们比例秩序；WebGL 则让剖面在空间中流动起来。',
          body: [
            '每一张机械工程图都凝聚了数百年工程表达的严谨规范：线宽层级、投影关系与尺寸标注。',
            '将这种排版与视觉克制引入交互式 3D 网页体验，能够带来难得的明晰感与平衡感。'
          ]
        }
      }
    },
    map: {
      eyebrow: '07 · 所在区域',
      heading: '工程基地与求学区域地图',
      baseBadge: '区域概览',
      addressHeading: 'Location',
      address1Label: '地址 1',
      address1Value: 'Cilacap, 中爪哇省, 印度尼西亚',
      address2Label: '地址 2',
      address2Value: '日惹特区, 印度尼西亚',
      openGoogleMaps: '在 Google 地图中打开',
      recenterMap: '显示两个区域',
      cilacapTooltip: 'Cilacap, 中爪哇省, 印度尼西亚',
      yogyakartaTooltip: '日惹特区, 印度尼西亚'
    },
    contact: {
      eyebrow: '08 · 专业链接与联系合作',
      heading: '欢迎联系与合作。',
      lead: '我对工程领域的工作机会、项目合作以及专业交流持开放态度。',
      professionalLinksLabel: '社交主页与个人简历',
      collabEyebrow: '合作方向',
      collabTracks: [
        { id: 'cad', label: '制造与 CAD 建模', scope: 'SolidWorks 建模与工程图纸' },
        { id: 'sim', label: '管道与能源系统', scope: '流体系统、热工与 CAE 分析' },
        { id: 'web', label: '学习支持网站', scope: '教育网站与交互工具开发' },
        { id: 'research', label: '科研与数据分析', scope: '实验测试与预测模型评估' }
      ],
      directEmailLabel: '电子邮箱',
      directPhoneLabel: 'WhatsApp',
      directHint: '轻触打开草稿 · 长按复制内容',
      emailCopied: '邮箱已复制',
      phoneCopied: '号码已复制',
      copyFailed: '浏览器阻止自动复制，已为您选中文本以便手动复制',
      directEmailSubject: '通过个人作品集咨询',
      directEmailBody:
        'Daffa Zain 您好：\n\n我是 [姓名]。我在浏览您的个人作品集后，希望就 [主题] 与您联系。\n\n感谢您的宝贵时间。\n\n此致\n[姓名]',
      directWhatsappBody:
        'Daffa Zain 您好，我是 [姓名]。我希望就 [主题] 与您联系，感谢您的宝贵时间。',
      socialLabels: {
        whatsapp: 'WhatsApp',
        github: 'GitHub',
        orcid: 'ORCID',
        linkedin: 'LinkedIn',
        instagram: 'Instagram'
      },
      viewCv: '查看简历',
      sheetTitle: '合作意向与联系表单',
      nameLabel: '您的姓名',
      namePlaceholder: '陈明',
      emailLabel: '回复邮箱',
      optionalBadge: '选填',
      countryLabel: '国家 / 地区',
      countryPlaceholder: '请选择国家/地区...',
      countrySearchPlaceholder: '搜索国家...',
      countryNoMatch: '未找到匹配的国家',
      templateAutoIdBadge: '称呼与落款：Bahasa Indonesia',
      templateAutoEnBadge: '称呼与落款：English',
      topicLabel: '主题',
      messageLabel: '留言内容',
      messageHelper: '请填写留言正文，系统将自动添加称呼与落款。',
      messagePlaceholder: '请简要说明工程职位机会、制造或管道项目合作、科研交流内容...',
      avgReply: '本地生成草稿 · 发送前可自由编辑',
      submitLabel: '生成消息草稿',
      previewEyebrow: '草稿已生成 · 可直接编辑',
      previewHeading: '确认并发送您的消息',
      previewEmailTab: '邮件草稿',
      previewWhatsappTab: 'WhatsApp 草稿',
      previewSubjectLabel: '邮件主题',
      previewEmailBodyLabel: '邮件正文',
      previewWhatsappBodyLabel: 'WhatsApp 消息内容',
      openEmailApp: '打开邮件应用',
      openWhatsAppApp: '打开 WhatsApp',
      editForm: '返回修改表单',
      validationName: '请输入您的姓名（至少 2 个字符）。',
      validationEmail: '请输入有效的电子邮箱地址。',
      validationCountry: '请选择您所在的国家或地区。',
      validationMessage: '请输入留言正文（至少 12 个字符）。',
      templates: {
        emailGreeting: 'Daffa Zain 您好：',
        emailIntroPrefix: '我是 ',
        emailIntroSuffix: '。',
        emailClosingThanks: '感谢您的宝贵时间。',
        emailSignOff: '此致',
        replyEmailPrefix: '回复邮箱：',
        whatsappGreetingPrefix: 'Daffa Zain 您好，我是 ',
        whatsappGreetingSuffix: '。',
        whatsappClosingThanks: '感谢您的宝贵时间。'
      },
      topics: ['工程岗位机会', '制造与管道项目', '学术科研合作', '一般咨询']
    },
    cv: {
      eyebrow: '个人简历 · 由作品集数据自动同步生成',
      roleSubtitle: '机械工程本科生',
      addressValue:
        'Jalan Kedung Borang RT03/RW03, Dusun Sidamulya, Desa Binangun, Bantarsari, Cilacap, Jawa Tengah 53258',
      backToPortfolio: '返回作品集',
      downloadPdf: '下载 PDF',
      generatingPdf: '正在生成 PDF...',
      templateLabel: '简历模板',
      templates: {
        harvard: {
          name: 'Harvard Classic',
          subtitle: '居中衬线排版 · 教育背景优先 · 简明要点'
        },
        columbia: {
          name: 'Columbia Professional',
          subtitle: '左对齐无衬线 · 经历优先 · 层次分明'
        },
        calpoly: {
          name: 'Cal Poly Engineering',
          subtitle: '工程风格无衬线 · 技能前置 · 突出论文'
        },
        editorial: {
          name: 'Editorial ATS',
          subtitle: '网站同款现代 ATS · 朱红与深炭黑层次排版'
        }
      },
      portfolioLinkLabel: '个人作品集',
      emailLabel: '电子邮箱',
      linkedinLabel: 'LinkedIn',
      githubLabel: 'GitHub',
      orcidLabel: 'ORCID',
      sections: {
        summary: '个人简介',
        education: '教育背景',
        experience: '实践与教学经历',
        engineeringExperience: '工程实践经历',
        publications: '科研与学术出版',
        technicalSkills: '专业技术技能',
        skillsAndCerts: '专业技能、证书与语言能力',
        certsAndLanguages: '证书与语言能力'
      },
      summaryText:
        '就读于 Universitas Muhammadiyah Yogyakarta 机械工程本科专业，曾在 PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan 完成工业实习，负责设备剩余寿命评估（RLA）并绘制平面布局图，标明 Water Treatment Plant 与锅炉（boiler）区域受评设备的具体位置。担任实验教学助教期间，指导学生开展工程测量并解析实验结果。曾参与发表于学术期刊的 CNC 加工研究，并在台湾 Chang Gung University 完成一学期交换学习。专注于制造、工业管道与能源领域，同时具备开发教学支持网站的实践经验。',
      experience: [
        {
          role: '工业实习生：设备剩余寿命评估（RLA WTP 1 & 2）',
          organization: 'PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan',
          period: '工业实习',
          location: '印度尼西亚 巴厘巴板',
          details: '开展 WTP 1 与 WTP 2 选定设备的剩余使用寿命（RLA）评估，绘制两区平面布置图并标定设备位置与图例。',
          bullets: [
            '针对 WTP 1 与 WTP 2 区域实习范围内的选定设备开展剩余使用寿命评估（RLA）。',
            '绘制 WTP 1 与 WTP 2 平面布置图，并标注纳入评估范围的设备位置。',
            '编写图例对平面图中的各项设备标记进行说明，提供清晰的区域查阅索引。'
          ]
        },
        {
          role: '实验室教学助教：工程力学物理与材料结构性能',
          organization: 'Laboratorium Teknik Mesin, Universitas Muhammadiyah Yogyakarta',
          period: '学术实践经历',
          location: '印度尼西亚 日惹',
          details: '指导机械工程新生开展工程力学物理与材料结构性能实验，涵盖测量仪器使用、静力学、钢材硬度及 TS/YS 测试解读与报告撰写。',
          bullets: [
            '指导机械工程新生规范执行实验流程、操作测量仪器并记录观测结果。',
            '协助学生理解静力学、力平衡、重力影响，以及钢材硬度测量、抗拉强度（TS）、屈服强度（YS）和显微组织观察。',
            '现场纠正实验操作偏差，并指导学生完成数据处理与实验报告编制。'
          ]
        }
      ],
      viewPublicationLabel: '查看论文',
      accreditationDocLabel: '期刊认证文件',
      sinta2AccreditationLabel: 'SINTA 2 国家认证期刊',
      technicalSkillsLabel: '技术技能',
      certificationsLabel: '个人证书',
      languagesLabel: '语言能力',
      languagesValue: '印度尼西亚语（母语）、英语（中级，TOEFL ITP 527）'
    },
    footer: {
      newsletterLabel: '工程手记与研究动态',
      statusLabel: '开放工程就业机会与项目合作',
      privacy: '隐私声明',
      terms: '使用条款',
      sayHi: '联系合作',
      credit: 'MECHANICAL ENGINEERING'
    }
  },
  ja: {
    nav: {
      home: 'ホーム',
      about: '自己紹介・スキル',
      education: '学歴',
      works: '研究論文・経験',
      certificates: '資格・証明書',
      gallery: '3Dギャラリー',
      journal: '読書・ノートアーカイブ',
      location: '所在地',
      contact: 'お問い合わせ',
      cv: '履歴書を見る',
      menu: 'メニュー',
      close: '閉じる',
      directoryLabel: 'ディレクトリ · 機械工学・スタジオ',
      statusLabel: '機械工学'
    },
    controls: {
      lightMode: 'ライト',
      darkMode: 'ダーク',
      languageLabel: '言語',
      viewCv: '履歴書を見る',
      downloadPdf: 'PDFをダウンロード',
      backToPortfolio: 'ポートフォリオに戻る',
      collaborate: '共同研究・協業'
    },
    hero: {
      roles: ['機械工学専攻（学部生）', '製造・配管・エネルギー', 'CAD・工学研究'],
      headline: ['精密なシステム、', '確かな機械技術、', '思慮深い設計。'],
      description:
        'Ananda Nur Daffa Zain。Universitas Muhammadiyah Yogyakarta 機械工学科在籍。製造工学、配管、エネルギー分野および学習支援Webシステムに取り組んでいます。',
      letterEyebrow: 'エンジニアリング覚書',
      letterGreeting: '明日の自分へ、',
      letterStamp: '封緘・送信',
      letterPostmark: '明日',
      letterSealing: '明日のために封緘',
      letterCounter: '覚書',
      letterCategories: ["工学の覚書", "人生の振り返り", "励まし", "感謝", "新たな希望"],
      letterMessages: [
        "一つひとつの計測に、丁寧かつ誠実に取り組みたい。",
        "学んだ工学の知識が誰かの役に立つように。",
        "喪失は、人が去っても愛は終わらないことを教えてくれた。",
        "誰よりも早くたどり着く必要はない。歩み続けることが大切だ。",
        "夢に近づくには時間がかかることもある。いつでも始め直せる。",
        "計画が変わったときは、諦めるよりも辛抱強くありたい。",
        "これから築く人生が、私を育ててくれた人たちへの感謝となりますように。",
        "何気ない日々の中でも、感謝することを忘れずにいたい。",
        "来年、成長する勇気と学び続ける忍耐を持てますように。",
        "大切な人たちが誇れる未来を築いていきたい。"
      ],
      bookOpen: '開く',
      bookClose: '閉じて次の出版物を表示',
      portraitAlt: 'Ananda Nur Daffa Zain のポートレート'
    },
    about: {
      eyebrow: '01 · プロフィール・専門スキル',
      heading: '機械工学の厳密さと実践的な現場力。',
      bio: '私は Ananda Nur Daffa Zain で、Universitas Muhammadiyah Yogyakarta の機械工学科に在籍しており、製造、配管、エネルギー分野に関心を持っています。在学中には PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan で実務インターンシップを経験し、台湾の Chang Gung University で1学期間の交換留学を修了しました。研究室のティーチングアシスタントとして、学生の計測作業を指導し、実験結果と工学理論を結びつける支援を行いました。また、CNC加工に関する製造研究の学術論文発表に貢献するとともに、学習支援のためのウェブサイト開発も行っています。',
      publicationRefLabel: 'Jurnal Polimesin：CNC旋削加工に関する研究論文',
      ctaWorks: '論文・プロジェクトを見る',
      ctaViewCv: '履歴書を見る',
      ctaGallery: '3Dガラスギャラリー →',
      dossierAria: 'エンジニアリング・実践ドシエ',
      skillsHeading: 'スキル・技術コンピテンシー',
      skillsSubheading: '機械工学・実験 · 研究・データ解析 · デジタルツール · コミュニケーション',
      skillGroups: [
        {
          id: 'mech-lab',
          title: '機械工学・実験実習',
          items: [
            'CADモデリング（SolidWorks）',
            'CAEシミュレーション',
            '構造解析',
            '工学計測',
            '実験試験',
            '試験結果の解釈'
          ]
        },
        {
          id: 'research-data',
          title: '研究・データ解析',
          items: [
            '実験データ解析',
            '予測モデリング',
            'モデル評価',
            '研究データの可視化',
            '学術論文執筆'
          ]
        },
        {
          id: 'software-digital',
          title: 'ソフトウェア・デジタルツール',
          items: [
            'Microsoft Office',
            'Python',
            'MATLAB',
            'Google Colab',
            'GitHub',
            'ウェブサイト開発'
          ]
        },
        {
          id: 'comm-leadership',
          title: 'コミュニケーション・リーダーシップ',
          items: [
            '実験室指導',
            '技術プレゼンテーション',
            'チームコーディネート',
            'ステークホルダーとの連携'
          ],
          note: 'インドネシア語：母語、英語：中級。'
        }
      ],
      pillars: [
        {
          id: 'philosophy',
          title: '製造・配管エンジニアリング',
          subtitle: '大学での設計理論と製油所プラントの実務をつなぐ。',
          body: '製造プロセス、溶接、工業材料の履修に加え、PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan でのインターンシップ経験を有しています。',
          highlights: [
            'SolidWorks によるパラメトリックCAD設計と CAE 構造解析',
            'CNC旋削加工における表面粗さ・切削抵抗の実験研究',
            '製油所における配管設備とエネルギー運用への実務的理解'
          ]
        },
        {
          id: 'research',
          title: '実験指導・学術研究',
          subtitle: '実験計測データを検証可能な予測モデルへ。',
          body: 'Universitas Muhammadiyah Yogyakarta の実験アシスタントとして計測指導を担う傍ら、CNC加工および自動車燃費・排出ガス解析の学術論文に貢献しています。',
          highlights: [
            '学生の実験計測指導および試験結果・工学理論の関連付け支援',
            'Jurnal Polimesin（2026年）および Jurnal Rekayasa Mesin（2025年）への掲載実績',
            'Python・MATLAB・Google Colab を活用した予測モデリングと可視化'
          ]
        },
        {
          id: 'recognition',
          title: '海外交換留学・Web開発',
          subtitle: '国際的な工学教育と学習支援ウェブツールの融合。',
          body: '台湾の Chang Gung University にて1学期間の交換留学を修了し、国際的な工学コミュニケーションとともに学習支援ウェブサイトを開発しています。',
          highlights: [
            'CAE・材料および表面分析・プログラミング・技術コミュニケーションを履修',
            '学習支援用ウェブサイト構築と GitHub を用いた開発管理',
            'インドネシア語（母語）および英語（中級・TOEFL ITP 527）での技術伝達'
          ]
        }
      ],
      stats: [
        { value: 'UMY', label: '機械工学 学士課程' },
        { value: 'CGU', label: '台湾交換留学（1学期）' },
        { value: '527', label: 'ETS TOEFL ITP スコア' },
        { value: '02', label: '査読付き学術論文' }
      ]
    },
    education: {
      eyebrow: '02 · 学歴・交換留学の軌跡',
      heading: '学歴',
      autoOn: '自動スライド再生中',
      autoPaused: '自動スライド一時停止',
      focusLabel: '履修内容・焦点',
      distinctionLabel: '期間',
      higherEdHeading: '大学・交換留学プログラム',
      earlierEdHeading: '初等・中等教育',
      chronicleHeading: '学歴タイムライン · 校章をクリックして詳細を表示',
      viewSchoolDetail: '詳細を見る',
      primaryEntries: [
        {
          id: 'edu-umy',
          institution: 'Universitas Muhammadiyah Yogyakarta',
          degree: '機械工学学士課程（在籍中）',
          period: '2023年〜現在',
          description:
            '製造プロセス、溶接、工学材料、流体システム、太陽エネルギーなどの専門科目を履修。',
          locationLabel: '大学の所在地',
          locationUrl: 'https://maps.app.goo.gl/7UAkf9wqYBofeFSE7'
        },
        {
          id: 'edu-cgu',
          institution: 'Chang Gung University, Taiwan',
          degree: '交換留学プログラム',
          period: '2025年9月〜2026年2月',
          description:
            '1学期間の交換留学を修了し、コンピュータ支援工学（CAE）、材料・表面分析、プログラミング、技術コミュニケーションを履修。',
          locationLabel: '大学の所在地',
          locationUrl: 'https://maps.app.goo.gl/m6WTZEYoSR1fPakf9'
        }
      ],
      earlierEntries: [
        {
          id: 'edu-sma',
          institution: 'SMA Negeri 1 Bantarsari',
          level: '高等学校',
          period: '2020年〜2023年',
          track: '数学・自然科学（MIPA）コース',
          locationLabel: '学校の所在地',
          locationUrl: 'https://maps.app.goo.gl/gYEdpCtt7tbXpe8FA'
        },
        {
          id: 'edu-smp',
          institution: 'SMP Negeri 1 Kawunganten',
          level: '中学校',
          period: '2017年〜2020年',
          locationLabel: '学校の所在地',
          locationUrl: 'https://maps.app.goo.gl/2k8zCVtxp4nLizDLA'
        },
        {
          id: 'edu-sdn',
          institution: 'SDN 04 Binangun',
          level: '小学校',
          period: '2011年〜2017年',
          locationLabel: '学校の所在地',
          locationUrl: 'https://maps.app.goo.gl/a5ktVh2An2DgjwJQ8'
        }
      ],
      timelineOverrides: {
        'edu-sdn': {
          stage: '小学校',
          title: '初等教育',
          period: '2011年〜2017年',
          focus: '基礎学力',
          honors: '2011年〜2017年',
          summary: 'SDN 04 Binangun にて初等教育を修了。',
          locationLabel: '学校の所在地'
        },
        'edu-smp': {
          stage: '中学校',
          title: '前期中等教育',
          period: '2017年〜2020年',
          focus: '数学・基礎理科',
          honors: '2017年〜2020年',
          summary: 'SMP Negeri 1 Kawunganten にて中学校課程を修了。',
          locationLabel: '学校の所在地'
        },
        'edu-sma': {
          stage: '高等学校',
          title: '数学・自然科学（MIPA）',
          period: '2020年〜2023年',
          focus: '数学・自然科学（MIPA）',
          honors: '2020年〜2023年',
          summary: 'SMA Negeri 1 Bantarsari 数学・自然科学（MIPA）コースを修了。',
          locationLabel: '学校の所在地'
        },
        'edu-umy': {
          stage: '大学学部課程',
          title: '機械工学学士課程',
          period: '2023年〜現在',
          focus: '製造・溶接・材料・流体システム・太陽エネルギー',
          honors: '2023年〜現在',
          summary: '製造プロセス、溶接、工学材料、流体システム、太陽エネルギーを履修。',
          locationLabel: '大学の所在地'
        },
        'edu-cgu': {
          stage: '交換留学',
          title: '交換留学プログラム',
          period: '2025年9月〜2026年2月',
          focus: 'CAE・材料表面分析・プログラミング・技術コミュニケーション',
          honors: '2025年9月〜2026年2月',
          summary: '1学期間の交換留学を修了し、コンピュータ支援工学、材料・表面分析、プログラミング、技術コミュニケーションを履修。',
          locationLabel: '大学の所在地'
        }
      }
    },
    books: {
      eyebrow: '03 · 研究論文・実務経験記録',
      heading: '研究論文・経験',
      readExcerpt: '詳細を見る',
      viewPublication: '論文を見る',
      keyHighlightsLabel: '主な担当業務',
      groups: {
        publicationsTitle: '研究論文',
        experienceTitle: '実務・指導経験',
        projectsTitle: 'プロジェクト開発',
        projectsReadyHeading: 'プロジェクト掲載準備中',
        projectsReadyDescription:
          'タイトル、概要説明、プロジェクトURLを追加することで、工学およびWeb開発プロジェクトをここに掲載できます。',
        projectsSlotTitleLabel: 'プロジェクト名',
        projectsSlotDescLabel: '概要説明',
        projectsSlotLinkLabel: 'プロジェクトリンク',
        viewProjectLink: 'プロジェクトを見る',
        projects: {
          'mech-ai-engineer': {
            description: '工学データの解析、モデル性能の比較、予測生成を行う機械学習プラットフォーム。'
          },
          'zenn-markets': {
            description:
              'TradingViewチャート、経済指標カレンダー、市場セッション予定を備えた金融市場モニタリングダッシュボード。'
          },
          'ramaplus-by-zain': {
            description:
              'イムサキヤ時刻表、礼拝時間、毎日のドゥアー、クルアーン朗読をまとめたラマダン支援アプリ。'
          },
          'myclass-engineering': {
            description:
              '講義スケジュール管理、課題締切の追跡、研究進捗の確認を一つにまとめた学術ダッシュボード。'
          }
        }
      },
      categories: {
        All: 'すべて',
        Publications: '研究論文',
        Experience: '実務・指導経験',
        Projects: 'プロジェクト開発',
        Monographs: '産業インターンシップ',
        Essays: '学術・実験指導'
      },
      items: {
        'polimesin-cnc-2026': {
          label: '学術論文',
          title:
            'Predictive modeling of surface roughness and resultant force in CNC turning of AISI H13 using optimized artificial neural networks',
          subtitle: 'Jurnal Polimesin（SINTA 2）掲載の CNC 旋削最適化に関する製造研究論文。',
          coverLines: ['CNC', 'Turning', 'AISI H13', 'ANN'],
          topics: ['CNC加工', '表面粗さ', 'ANN'],
          publisher: 'Jurnal Polimesin (SINTA 2)',
          chapter: '掲載論文',
          chapterTitle: 'CNC旋削の予測モデリング',
          excerpt: '最適化された人工ニューラルネットワーク（ANN）を用い、AISI H13 工具鋼の CNC 旋削における表面粗さと合力を予測モデリングした研究。',
          extendedExcerpt: [
            '焼入れ AISI H13 鋼の CNC 旋削加工における切削速度、送り速度、切込み深さの加工条件を検証しました。',
            '実験計測値に基づき最適化した人工ニューラルネットワーク（ANN）を構築・評価し、表面粗さと切削合力を高精度に予測しました。',
            'SINTA 2 認定学術誌 Jurnal Polimesin（2026年）掲載。'
          ],
          takeaways: [
            'CNC加工の実験計測データと予測ニューラルモデルを連携。',
            '表面性状と切削合力の両指標におけるモデル精度を評価。',
            '難削工具鋼の加工条件設計を支援。'
          ]
        },
        'jrm-pca-kmeans-2025': {
          label: '学術論文',
          title:
            'Clustering-Based Analysis of Fuel Efficiency and Emissions in Automotive Data Using PCA and K-Means',
          subtitle: 'Jurnal Rekayasa Mesin（SINTA 3）掲載の自動車燃費・排出ガス解析論文。',
          coverLines: ['Fuel &', 'Emissions', 'PCA +', 'K-Means'],
          topics: ['エネルギー', 'PCA', 'K-Means'],
          publisher: 'Jurnal Rekayasa Mesin (SINTA 3)',
          chapter: '掲載論文',
          chapterTitle: '自動車燃費・排出ガスのクラスタリング解析',
          excerpt: '主成分分析（PCA）と K-Means クラスタリングを適用し、自動車データにおける燃費性能と排出ガス特性の明確なパターンを抽出しました。',
          extendedExcerpt: [
            '高次元の車両仕様・排出ガスデータを PCA により次元削減し、燃料消費および排出物質の主要変動要因を特定しました。',
            'K-Means クラスタリングにより車両の運転プロファイルを解釈可能なグループに分類し、エネルギー・環境評価を支援しました。',
            'Kemendikbudristek SINTA 3 認定誌 Jurnal Rekayasa Mesin（2025年）掲載。'
          ],
          takeaways: [
            'PCA による次元削減で熱効率・燃費の主要傾向を保持。',
            '教師なしクラスタリングで燃費と排出ガスのトレードオフを比較。',
            'Python を用いた再現性の高いデータ解析ワークフローを構築。'
          ]
        },
        'pertamina-rla-wtp': {
          label: '産業インターンシップ',
          title: "水処理設備（WTP）におけるタンク板厚分布分析と追加検査計画",
          subtitle: "タンク壁の板厚測定記録を記述的に分析し、追加検査計画を支援する。",
          coverLines: ["タンク", "板厚", "WTP"],
          topics: ["板厚分布", "超音波検査", "検査計画"],
          publisher: 'PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan',
          chapter: '産業インターンシップ',
          chapterTitle: "板厚分布と追加検査計画",
          excerpt: "タンク壁の板厚測定記録を記述的に分析し、追加検査計画を支援する。",
          extendedExcerpt: ["PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan での実習では、水処理設備（WTP）のタンク2基に関する既存の超音波板厚検査記録を分析した。単一時期の二次データを用い、7段の側板を対象とした。", "側板の段と記録された測定位置ごとにデータを整理し、板厚分布、ばらつき、測定範囲を比較した。相対的に薄い位置と未記録の位置を抽出した。", "この結果は追加検査を計画するための記述的な根拠となる。単一時期の測定では腐食速度、残存寿命、運転適性を信頼性高く算定できない。"],
          takeaways: ["各側板の実測板厚分布とばらつきを評価。", "記録された測定範囲と未記録箇所を特定。", "再測定と追加測定位置を提案。"]
        },
        'umy-lab-assistant': {
          label: '学術・実験指導',
          title: '実験ティーチングアシスタント：工業力学物理・材料構造物性',
          subtitle: '工業力学物理および材料の構造と性質の実習において、機械工学科新入生の実験操作・計測・レポート作成を指導。',
          coverLines: ['力学・', '材料工学', '実験', 'TA'],
          topics: ['力学実験', '材料試験', '学生指導'],
          publisher: 'Laboratorium Teknik Mesin, Universitas Muhammadiyah Yogyakarta',
          chapter: '学術・実験指導',
          chapterTitle: '実験指導とレポート作成支援',
          excerpt: '工業力学物理および材料の構造と性質の実習において、機械工学科新入生の実験操作・計測・レポート作成を指導。',
          extendedExcerpt: [
            '実験ティーチングアシスタントとして、機械工学科の新入生に対し実験手順の実施、測定器具の扱い方、観察結果の記録を指導しました。工業力学物理の実習では、実験を通じて静力学、力のつり合い、重力の作用に関する理解を深める支援を行いました。',
            '材料の構造と性質の実習では、鋼材の硬さ試験、引張強さ（TS）および降伏強さ（YS）の読み取り方、鋼材組織の観察について指導しました。各実習では正しい手順の遵守を促し、誤差や誤りの発見を助け、データ処理および実験レポート作成の指導を行いました。'
          ],
          takeaways: [
            '新入生に対し測定器具の正しい使用法と実習手順の遵守を指導。',
            '静力学、力のつり合い、および鋼材の機械的性質試験（TS・YS）の理解を支援。',
            '実験結果の解釈と実習レポートの構成・作成を指導。'
          ]
        }
      }
    },
    certificates: {
      eyebrow: '04 · 公式証明書・学術誌認定',
      heading: '資格・証明書',
      lead: '英語能力スコア、研究発表ワークショップ、専門講習修了証、および国家学術誌認定証の記録です。',
      officialTitleLabel: '正式名称',
      scoreLabel: 'スコア',
      certNoLabel: '証明書番号',
      accreditationBadge: '学術誌認定',
      credentialBadge: '証明書',
      modalNote: 'ポートフォリオ記録に登録された証明書詳細です。公式名称および番号は以下の通りです。',
      modalPublicationLinkLabel: '関連する Jurnal Rekayasa Mesin（PCA・K-Means）論文を開く',
      openOriginalBtn: '原本を開く',
      openDocumentShort: '原本',
      zoomResetLabel: 'ズームをリセット',
      keyboardHint: '矢印キー ← → または Esc',
      items: {
        'cert-toefl-2025': {
          displayTitle: 'TOEFL ITP 修了認定証',
          categoryLabel: '証明書',
          ctaLabel: '証明書を見る'
        },
        'cert-umy-grace-2025': {
          displayTitle: '研究発表・UMY Grace ワークショップ',
          categoryLabel: '証明書',
          ctaLabel: '証明書を見る'
        },
        'cert-materials-2024': {
          displayTitle: '材料の構造と特性 講習証明書',
          categoryLabel: '証明書',
          ctaLabel: '証明書を見る'
        },
        'cert-udayana-2024': {
          displayTitle: '経営工学周年記念ウェビナー',
          categoryLabel: '証明書',
          ctaLabel: '証明書を見る'
        },
        'cert-library-2023': {
          displayTitle: '図書館利用教育修了証',
          categoryLabel: '証明書',
          ctaLabel: '証明書を見る'
        },
        'cert-sinta3-2024': {
          displayTitle: '学術誌認定証（SINTA 3）',
          categoryLabel: '学術誌認定',
          ctaLabel: '認定を見る'
        }
      }
    },
    gallery: {
      eyebrow: '05 · 写真アーカイブ',
      heading: '浮遊光影ガラスギャラリー',
      nowFront: '表示中のパネル',
      stageEyebrow: 'Daffa Zain · フィールド＆学術アーカイブ',
      stageTitle: 'ガラスに宿る瞬間。',
      stageCaption:
        '3D ベベルガラスフレームが自動で滑らかに移動します。パネルをクリックすると、トリミングなしの元写真と解説が表示されます。',
      inspectButton: '全体写真を見る',
      previousButton: '前の写真',
      nextButton: '次の写真',
      locationLabel: '場所',
      categoryLabel: 'カテゴリー',
      plates: [
        {
          id: 'gal-taipei-101',
          title: 'Taipei 101 の下の夜',
          metaType: 'location',
          meta: 'Taipei 101, Taipei, Taiwan',
          description:
            '夜間に Taipei 101 の下で撮影したモノクロポートレート。建物と街路の光が周囲のシルエットと建築ラインを際立たせています。'
        },
        {
          id: 'gal-bitoujiao-coast',
          title: 'Bitoujiao 海岸での友人との写真',
          metaType: 'location',
          meta: 'Bitoujiao, New Taipei City, Taiwan',
          description:
            'Bitoujiao で友人たちと撮影した一枚。広がる海と海岸の斜面がこの瞬間の背景になっています。'
        },
        {
          id: 'gal-mirror-portrait',
          title: '鏡越しのポートレート',
          metaType: 'category',
          meta: 'パーソナルポートレート',
          description:
            '黒いシャツと温かな照明のもと、鏡の反射を通して撮影したポートレート。壁の光のラインと鏡のアーチが構図を縁取ります。'
        },
        {
          id: 'gal-pertamina-internship',
          title: 'Pertamina 実務インターンシップ',
          metaType: 'category',
          meta: '産業フィールド経験',
          description:
            '産業プラント設備を背にした Pertamina プロジェクトオフィス前の一枚。Refinery Unit V Balikpapan での実務インターンシップでは、設備の余寿命評価（RLA）を行い、Water Treatment Plant およびボイラーエリアの配置図上に評価対象設備の位置をマッピングしました。'
        },
        {
          id: 'gal-formosa-museum',
          title: 'Formosa の歴史を辿る',
          metaType: 'location',
          meta: 'Formosa Plastics Group Museum, Chang Gung University, Taiwan',
          description:
            'Chang Gung University 学内博物館で Formosa Plastics Group の歴史と発展に関する展示を見学しました。壁面パネルに並んだ夕暮れの産業施設パノラマ展示の一場面を収めています。'
        },
        {
          id: 'gal-polymer-lab-cgu',
          title: 'CGU 高分子実験室',
          metaType: 'location',
          meta: 'Polymer Laboratory, Chang Gung University, Taiwan',
          description:
            'Chang Gung University 高分子実験室の様子。作業台や並ぶ試薬瓶、計測機器が、交換留学プログラム中に親しんだ研究環境を伝えています。'
        },
        ...FAMILY_GALLERY_LOCALIZATIONS["ja"]
      ]
    },
    journal: {
      eyebrow: '06 · 技術・フィールドノート',
      heading: 'フィールドジャーナル',
      searchPlaceholder: 'エッセイやCADノートを検索...',
      emptyText: '条件に一致する記事が見つかりませんでした。',
      resetFilters: 'フィルターをリセット',
      topics: {
        All: 'すべて',
        Behavior: '行動',
        Work: '制作',
        Attention: '集中',
        Time: '時間',
        Berkshire: 'Berkshire'
      },
      berkshireUi: {
        archiveCountNote: '年次株主書簡 全48通 · 2024–1977',
        showAllLetters: 'Berkshire 株主書簡 全48通を表示 (1977–2024)',
        collapseLetters: '最新ハイライトのみ表示',
        authorAttribution: 'Warren E. Buffett · 会長',
        fiscalYearPrefix: '会計年度',
        publishedLabel: '署名・公開日',
        originalSourceBtn: '公式ソース',
        downloadPdfBtn: '公式PDF',
        previousLetterBtn: '前年以前の書簡',
        nextLetterBtn: '翌年以降の書簡',
        textSizeLabel: '文字',
        readingProgressLabel: '読了進捗',
        analyzeWithGeminiBtn: 'Gemini ライブ解析',
        analyzingWithGemini: 'Gemini で公式文書を解析中...',
        translatingWithGemini: 'Gemini で日本語に翻訳中...',
        cachedLabel: 'キャッシュ済',
        permissionBadgeDigest: '著作権保護対象 · 独立分析ダイジェストおよび公式検証数値',
        permissionBadgeAuthorized: '公式許諾全文版',
        verifiedMetricsHeading: '公式報告書 検証済み主要指標',
        decadeLabels: {
          all: 'すべて (48)',
          '2020s': '2020–2024',
          '2010s': '2010–2019',
          '2000s': '2000–2009',
          '1990s': '1990–1999',
          '1970s-80s': '1977–1989'
        }
      },
      essays: {
        'architecture-of-unclaimed-time': {
          title: '熱境界条件と焦らない実験検証',
          date: '2026年11月',
          readTime: '読了目安 6分',
          summary: '急ぎの仮定ではなく、規律ある実験室での定常検証こそが本質的な工学的知見をもたらす理由。',
          pullQuote: '今日見過ごした境界条件は、明日の構造破損となって返ってくる。',
          body: [
            'CADアセンブリでも熱流体解析でも、性急にパラメータを推測するだけで健全な解が得られることは稀です。',
            '定常状態のエネルギー収支を確かめ、周囲への熱損失を丁寧に計測し、安全率を検証する地道な実験作業が機械の信頼性を支えます。',
            '工学的な明晰さとは、報告書を書く前に物理法則へ誠実に向き合う姿勢そのものです。'
          ]
        },
        'friction-as-a-design-ally': {
          title: '設計の味方としての機械的摩擦',
          date: '2026年10月',
          readTime: '読了目安 5分',
          summary: '減衰ヒンジから適度な抵抗を持つ操作ダイヤルまで、調整された物理的抵抗が人の操作精度を高める。',
          pullQuote: '摩擦ゼロは不注意を招き、調律された減衰は精密さを生む。',
          body: [
            '精密マイクロメータのクリック感でも空間3Dインターフェースでも、手先に伝わる確かなフィードバックが迷いを確信へ変えます。',
            '物理的な直感性は、CNC加工の現場と同様に現代のソフトウェアにも不可欠です。'
          ]
        },
        'against-performative-output': {
          title: 'CNC試作における公差規律',
          date: '2026年9月',
          readTime: '読了目安 7分',
          summary: '脆い理論形状ではなく、現実的なISOはめあい、逃げ面取り、加工可能な工具クリアランスを選ぶ重要性。',
          pullQuote: '切削加工できない理想のCADレンダリングは、未完成のスケッチに過ぎない。',
          body: [
            '鋭い内角は画面上では美しく見えても、実際の3軸マシニングセンタではエンドミル加工を停止させます。',
            '工具径R、公差累積、検査基準面（データム）を織り込んで設計することで、試作初号機から正確に組み上がる部品になります。'
          ]
        },
        'grammar-of-attention': {
          title: '自由体図の明快さという文法',
          date: '2026年8月',
          readTime: '読了目安 4分',
          summary: '曖昧さのない荷重ベクトルの作図が、設計レビューと構造FEA条件設定の双方をいかに簡潔にするか。',
          pullQuote: 'すべての力の経路に名前が付けば、最適化課題の半分は自然に解けている。',
          body: [
            '最も生産的な研究開発の議論は、支持条件・軸受荷重・モーメントを一枚の白い用紙へ正確に描くことから始まります。',
            'チーム間で共有された視覚的明瞭さは、誤った解析のやり直しを何週間も減らしてくれます。'
          ]
        },
        'typewriters-and-second-drafts': {
          title: '青写真製図からデジタルツインへ',
          date: '2026年7月',
          readTime: '読了目安 5分',
          summary: '古典的な機械製図の規律と、現代Web上のインタラクティブな Three.js 可視化をつなぐ試み。',
          pullQuote: '古典的な製図は比例を教え、WebGLはその断面を空間で動かす。',
          body: [
            '機械図面には、線の太さ・投影図・寸法指示といった何世紀にもわたり磨かれた伝達の規律が宿っています。',
            'その抑制された視覚秩序を対話型3D Web表現へ持ち込むことで、高い視認性と調和が生まれます。'
          ]
        }
      }
    },
    map: {
      eyebrow: '07 · 活動地域',
      heading: '拠点・学修エリアマップ',
      baseBadge: '広域ロケーション',
      addressHeading: 'Location',
      address1Label: '所在地 1',
      address1Value: 'Cilacap, 中部ジャワ州, インドネシア',
      address2Label: '所在地 2',
      address2Value: 'ジョグジャカルタ特別州, インドネシア',
      openGoogleMaps: 'Google マップで開く',
      recenterMap: '2地域を全体表示',
      cilacapTooltip: 'Cilacap, 中部ジャワ州, インドネシア',
      yogyakartaTooltip: 'ジョグジャカルタ特別州, インドネシア'
    },
    contact: {
      eyebrow: '08 · プロフェッショナルリンク・お問い合わせ',
      heading: 'ご連絡・協業のご相談。',
      lead: 'エンジニアリング分野での機会、プロジェクトでの協業、および専門的なつながりを歓迎いたします。',
      professionalLinksLabel: 'SNS・履歴書（CV）',
      collabEyebrow: '協業トラック',
      collabTracks: [
        { id: 'cad', label: '製造・CADモデリング', scope: 'SolidWorks設計・図面作成' },
        { id: 'sim', label: '配管・エネルギーシステム', scope: '流体システム・熱・CAE解析' },
        { id: 'web', label: '学習支援ウェブサイト', scope: 'Web構築・学習用デジタルツール' },
        { id: 'research', label: '研究・データ解析', scope: '実験試験・予測モデリング' }
      ],
      directEmailLabel: 'メールアドレス',
      directPhoneLabel: 'WhatsApp',
      directHint: 'タップして下書きを開く · 長押しでコピー',
      emailCopied: 'メールをコピーしました',
      phoneCopied: '番号をコピーしました',
      copyFailed: '自動コピーが制限されているため、手動コピー用にテキストを選択しました',
      directEmailSubject: 'ポートフォリオ経由のお問い合わせ',
      directEmailBody:
        'Daffa Zain 様\n\n[お名前] と申します。ポートフォリオを拝見し、[ご用件] についてご連絡いたしました。\n\nよろしくお願いいたします。\n\n敬具\n[お名前]',
      directWhatsappBody:
        'Daffa Zain 様、はじめまして。[お名前] と申します。[ご用件] についてご連絡いたしました。お時間いただきありがとうございます。',
      socialLabels: {
        whatsapp: 'WhatsApp',
        github: 'GitHub',
        orcid: 'ORCID',
        linkedin: 'LinkedIn',
        instagram: 'Instagram'
      },
      viewCv: '履歴書を見る',
      sheetTitle: 'お問い合わせ・協業シート',
      nameLabel: 'お名前',
      namePlaceholder: '佐藤 健太',
      emailLabel: '返信先メールアドレス',
      optionalBadge: '任意',
      countryLabel: '国・地域',
      countryPlaceholder: '国・地域を選択してください...',
      countrySearchPlaceholder: '国名を検索...',
      countryNoMatch: '一致する国が見つかりません',
      templateAutoIdBadge: '挨拶・結び：Bahasa Indonesia',
      templateAutoEnBadge: '挨拶・結び：English',
      topicLabel: 'ご用件',
      messageLabel: 'メッセージ',
      messageHelper: 'メッセージの本文をご記入ください。挨拶と結びは自動で追加されます。',
      messagePlaceholder: '機械設計や配管プロジェクトのご相談、採用・研究協業についてご記入ください...',
      avgReply: '下書き作成 · 確認してから送信',
      submitLabel: 'メッセージを作成',
      previewEyebrow: '編集可能な下書き',
      previewHeading: '内容を確認して送信する',
      previewEmailTab: 'メール下書き',
      previewWhatsappTab: 'WhatsApp 下書き',
      previewSubjectLabel: 'メール件名',
      previewEmailBodyLabel: 'メール本文',
      previewWhatsappBodyLabel: 'WhatsApp メッセージ',
      openEmailApp: 'メールを開く',
      openWhatsAppApp: 'WhatsApp を開く',
      editForm: '入力内容を編集',
      validationName: 'お名前を2文字以上で入力してください。',
      validationEmail: '有効なメールアドレスを入力してください。',
      validationCountry: '国・地域を選択してください。',
      validationMessage: 'メッセージ本文を12文字以上で入力してください。',
      templates: {
        emailGreeting: 'Daffa Zain 様',
        emailIntroPrefix: '',
        emailIntroSuffix: ' と申します。',
        emailClosingThanks: 'お忙しいところ恐れ入りますが、よろしくお願いいたします。',
        emailSignOff: '敬具',
        replyEmailPrefix: '返信先メール: ',
        whatsappGreetingPrefix: 'Daffa Zain 様、はじめまして。',
        whatsappGreetingSuffix: ' と申します。',
        whatsappClosingThanks: 'お時間いただきありがとうございます。'
      },
      topics: ['エンジニアリングの機会', '製造・配管プロジェクト', '研究コラボレーション', '一般的なお問い合わせ']
    },
    cv: {
      eyebrow: '履歴書（Curriculum Vitae）· ポートフォリオデータから自動生成',
      roleSubtitle: '機械工学専攻 学部生',
      addressValue:
        'Jalan Kedung Borang RT03/RW03, Dusun Sidamulya, Desa Binangun, Bantarsari, Cilacap, Jawa Tengah 53258',
      backToPortfolio: 'ポートフォリオに戻る',
      downloadPdf: 'PDFをダウンロード',
      generatingPdf: 'PDFを作成中...',
      templateLabel: 'CV テンプレート',
      templates: {
        harvard: {
          name: 'Harvard Classic',
          subtitle: '中央揃えセリフ体 · 学歴優先 · 簡潔な箇条書き'
        },
        columbia: {
          name: 'Columbia Professional',
          subtitle: '左揃えサンセリフ体 · 実務経験優先 · 明瞭な階層'
        },
        calpoly: {
          name: 'Cal Poly Engineering',
          subtitle: '工学向けサンセリフ · スキル先行 · 論文リンク重視'
        },
        editorial: {
          name: 'Editorial ATS',
          subtitle: 'Webテーマ準拠 ATS · 朱赤アクセント・モダン構成'
        }
      },
      portfolioLinkLabel: 'ポートフォリオ',
      emailLabel: 'メール',
      linkedinLabel: 'LinkedIn',
      githubLabel: 'GitHub',
      orcidLabel: 'ORCID',
      sections: {
        summary: '職務要約・プロフィール',
        education: '学歴',
        experience: '実務・教育経験',
        engineeringExperience: '工学実務・指導経験',
        publications: '研究・学術出版',
        technicalSkills: '技術スキル',
        skillsAndCerts: '技術スキル・資格・語学',
        certsAndLanguages: '資格・語学'
      },
      summaryText:
        'Universitas Muhammadiyah Yogyakarta 機械工学科の学部生として、PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan での実務インターンシップを経験し、設備の余寿命評価（RLA）および Water Treatment Plant・ボイラー（boiler）エリアにおける評価対象設備の配置図作成を担当しました。実験ティーチングアシスタントとして計測作業の指導と実験結果の解釈を支援しました。学術誌掲載の CNC 加工研究に貢献し、台湾の Chang Gung University で1学期間の交換留学を修了。製造、配管、エネルギー分野に関心を持ち、学習支援用ウェブサイトの開発経験も有しています。',
      experience: [
        {
          role: '実務インターンシップ：設備余寿命評価（RLA WTP 1 & 2）',
          organization: 'PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan',
          period: '産業インターンシップ',
          location: 'インドネシア・バリクパパン',
          details:
            'WTP 1 および WTP 2 における対象設備の余寿命評価（RLA）を実施し、両エリアの配置図および設備マーカーの凡例を作成。',
          bullets: [
            'WTP 1 および WTP 2 エリアの対象設備について余寿命評価（RLA）を実施。',
            'WTP 1・2 のエリア配置図を作成し、解析対象設備の位置をマッピング。',
            '各エリアの調査対象設備を明確に示すための凡例を作成。'
          ]
        },
        {
          role: '実験ティーチングアシスタント：工業力学物理・材料構造物性',
          organization: 'Laboratorium Teknik Mesin, Universitas Muhammadiyah Yogyakarta',
          period: '学術・実験指導',
          location: 'インドネシア・ジョグジャカルタ',
          details:
            '機械工学科新入生の実験手順、測定器具操作、静力学・力のつり合い・鋼材硬さ試験・TS/YS 読取および実習レポート作成を指導。',
          bullets: [
            '機械工学科新入生に対し測定器具の操作および適切な実験手順を指導。',
            '静力学、力のつり合い、重力の作用、鋼材硬さ測定、引張強さ（TS）、降伏強さ（YS）、鋼組織観察の理解を支援。',
            '実験中の誤りの指摘・データ処理・実習レポート作成を一貫してサポート。'
          ]
        }
      ],
      viewPublicationLabel: '論文を見る',
      accreditationDocLabel: '学術誌認定証',
      sinta2AccreditationLabel: 'SINTA 2 認定学術誌',
      technicalSkillsLabel: '技術スキル',
      certificationsLabel: '資格・証明書',
      languagesLabel: '語学力',
      languagesValue: 'インドネシア語（母語）、英語（中級・TOEFL ITP 527）'
    },
    footer: {
      newsletterLabel: '技術ノート・研究アップデート',
      statusLabel: 'エンジニアリングの機会・プロジェクト協業を受け付けています',
      privacy: 'プライバシー',
      terms: '利用規約',
      sayHi: 'お問い合わせ',
      credit: 'MECHANICAL ENGINEERING'
    }
  },
  ko: {
    nav: {
      home: '홈',
      about: '소개 및 역량',
      education: '학력',
      works: '출판물 및 경험',
      certificates: '자격 및 인증',
      gallery: '3D 갤러리',
      journal: '독서 및 노트 아카이브',
      location: '위치',
      contact: '문의',
      cv: '이력서 보기',
      menu: '메뉴',
      close: '닫기',
      directoryLabel: '디렉토리 · 기계공학 및 스튜디오',
      statusLabel: '기계공학'
    },
    controls: {
      lightMode: '라이트',
      darkMode: '다크',
      languageLabel: '언어',
      viewCv: '이력서 보기',
      downloadPdf: 'PDF 다운로드',
      backToPortfolio: '포트폴리오로 돌아가기',
      collaborate: '협업 제안하기'
    },
    hero: {
      roles: ['기계공학 학부생', '제조 · 배관 · 에너지', 'CAD 및 연구'],
      headline: ['정밀한 시스템,', '기계공학적 역량,', '사려 깊은 설계.'],
      description:
        'Ananda Nur Daffa Zain은 Universitas Muhammadiyah Yogyakarta 기계공학 학부생으로, 제조·배관·에너지 분야와 학습 지원 웹 개발에 주력하고 있습니다.',
      letterEyebrow: '엔지니어링 노트',
      letterGreeting: '내일에게,',
      letterStamp: '봉인 및 발송',
      letterPostmark: '내일',
      letterSealing: '내일을 위해 봉인됨',
      letterCounter: '노트',
      letterCategories: ["공학 노트", "삶의 성찰", "동기 부여", "감사", "새로운 희망"],
      letterMessages: [
        "모든 측정에 세심하고 정직하게 임하겠습니다.",
        "공학에서 배운 지식이 다른 사람에게 도움이 되기를 바랍니다.",
        "상실은 누군가 떠나도 사랑은 끝나지 않는다는 것을 가르쳐 주었습니다.",
        "먼저 도착할 필요는 없습니다. 계속 나아가는 것이 중요합니다.",
        "어떤 꿈에는 더 많은 시간이 필요합니다. 언제든 다시 시작할 수 있습니다.",
        "계획이 바뀔 때 포기하기보다 인내를 선택하겠습니다.",
        "내가 만들어 갈 삶이 나의 성장을 도와준 사람들에게 감사가 되기를 바랍니다.",
        "평범한 하루에도 감사하는 마음을 잊지 않겠습니다.",
        "다가오는 해에 성장할 용기와 배울 인내심을 얻기를 바랍니다.",
        "사랑하는 사람들이 자랑스러워할 미래를 만들고 싶습니다."
      ],
      bookOpen: '열기',
      bookClose: '닫고 다음 출판물 보기',
      portraitAlt: 'Ananda Nur Daffa Zain 인물 사진'
    },
    about: {
      eyebrow: '01 · 소개 및 핵심 역량',
      heading: '기계공학적 엄밀함과 현장 실무의 조화.',
      bio: '저는 Universitas Muhammadiyah Yogyakarta에서 기계공학을 전공하고 있는 학부생 Ananda Nur Daffa Zain으로, 제조, 배관, 에너지 분야에 깊은 관심을 가지고 있습니다. 재학 중 PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan에서 산업 현장 인턴십을 수행했으며, 대만의 Chang Gung University에서 한 학기 동안 교환학생 과정을 수료했습니다. 실험실 조교로 활동하며 학생들의 계측 실습을 지도하고 실험 결과와 공학 이론을 연결해 이해할 수 있도록 도왔습니다. 또한 CNC 가공 관련 제조 연구에 참여해 학술 저널에 논문을 게재했으며, 학습을 지원하는 웹사이트도 개발하고 있습니다.',
      publicationRefLabel: 'Jurnal Polimesin: CNC 선삭 연구 논문',
      ctaWorks: '논문 및 프로젝트 보기',
      ctaViewCv: '이력서 보기',
      ctaGallery: '3D 글래스 갤러리 →',
      dossierAria: '엔지니어링 및 실무 아카이브',
      skillsHeading: '보유 기술 및 핵심 역량',
      skillsSubheading: '기계공학·실험 · 연구·데이터 분석 · 디지털 도구 · 소통·리더십',
      skillGroups: [
        {
          id: 'mech-lab',
          title: '기계공학 및 실험 실습',
          items: [
            'CAD 모델링(SolidWorks)',
            'CAE 시뮬레이션',
            '구조 해석',
            '공학 계측',
            '실험 시험',
            '시험 결과 해석'
          ]
        },
        {
          id: 'research-data',
          title: '연구 및 데이터 분석',
          items: [
            '실험 데이터 분석',
            '예측 모델링',
            '모델 평가',
            '연구 시각화',
            '학술 논문 작성'
          ]
        },
        {
          id: 'software-digital',
          title: '소프트웨어 및 디지털 도구',
          items: [
            'Microsoft Office',
            'Python',
            'MATLAB',
            'Google Colab',
            'GitHub',
            '웹사이트 개발'
          ]
        },
        {
          id: 'comm-leadership',
          title: '커뮤니케이션 및 리더십',
          items: [
            '실험실 교육 지도',
            '기술 프레젠테이션',
            '팀 협업 조율',
            '이해관계자 커뮤니케이션'
          ],
          note: '인도네시아어: 모국어. 영어: 중급.'
        }
      ],
      pillars: [
        {
          id: 'philosophy',
          title: '제조 및 배관 실무',
          subtitle: '대학의 공학 이론과 정유 플랜트 현장 경험의 결합.',
          body: '제조 공정, 용접, 공학 재료 전공 수업과 PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan 산업 인턴십 경험을 바탕으로 실무 역량을 쌓았습니다.',
          highlights: [
            'SolidWorks 파라메트릭 CAD 모델링 및 CAE 구조 안전성 검증',
            'CNC 선삭 가공 연구 및 표면 거칠기 실험 평가',
            '정유 플랜트 배관 시스템 및 공정 에너지 운영에 대한 현장 이해'
          ]
        },
        {
          id: 'research',
          title: '실험실 지도 및 연구',
          subtitle: '실험 계측 데이터를 신뢰할 수 있는 예측 모델로 전환.',
          body: 'Universitas Muhammadiyah Yogyakarta 실험실 조교로서 측정을 지도하는 한편, CNC 가공과 차량 연비·배출가스 분석 학술 논문 연구에 참여했습니다.',
          highlights: [
            '학부생 공학 계측 지도 및 실험 결과·이론 연계 해석 지원',
            'Jurnal Polimesin (2026) ANN 예측 연구 및 Jurnal Rekayasa Mesin (2025) 논문 참여',
            'Python, MATLAB, Google Colab 기반 데이터 분석 및 시각화 수행'
          ]
        },
        {
          id: 'recognition',
          title: '국제 교환 및 웹 개발',
          subtitle: '글로벌 공학 학습과 교육용 웹 도구 구현.',
          body: '대만 Chang Gung University에서 한 학기 교환학생 과정을 마쳤으며, 공학 학습을 지원하는 웹사이트 개발로 교육적 가치를 확장하고 있습니다.',
          highlights: [
            'CAE, 재료·표면 분석, 프로그래밍 및 공학 커뮤니케이션 교과 이수',
            '학습 지원 웹사이트 개발 및 GitHub 기반 협업 경험',
            '이중 언어 소통 역량: 인도네시아어(모국어), 영어(중급, TOEFL ITP 527)'
          ]
        }
      ],
      stats: [
        { value: 'UMY', label: '기계공학 학사 과정' },
        { value: 'CGU', label: '대만 교환학생 수료' },
        { value: '527', label: 'ETS TOEFL ITP 점수' },
        { value: '02', label: '학술 저널 게재 논문' }
      ]
    },
    education: {
      eyebrow: '02 · 학력 및 교환학생 연대기',
      heading: '학력',
      autoOn: '자동 슬라이드 켜짐',
      autoPaused: '자동 슬라이드 일시정지',
      focusLabel: '이수 과목 및 초점',
      distinctionLabel: '기간',
      higherEdHeading: '대학 및 교환학생 프로그램',
      earlierEdHeading: '이전 학력',
      chronicleHeading: '학력 타임라인 · 엠블럼을 클릭하여 상세 보기',
      viewSchoolDetail: '상세 정보 보기',
      primaryEntries: [
        {
          id: 'edu-umy',
          institution: 'Universitas Muhammadiyah Yogyakarta',
          degree: '기계공학 학사 과정',
          period: '2023년 - 현재',
          description:
            '제조 공정, 용접, 공학 재료, 유체 시스템, 태양 에너지 등 기계공학 핵심 교과목을 이수하고 있습니다.',
          locationLabel: '대학 위치',
          locationUrl: 'https://maps.app.goo.gl/7UAkf9wqYBofeFSE7'
        },
        {
          id: 'edu-cgu',
          institution: 'Chang Gung University, Taiwan',
          degree: '교환학생 프로그램',
          period: '2025년 9월 - 2026년 2월',
          description:
            '한 학기 교환학생 과정을 수료하며 컴퓨터 지원 공학(CAE), 재료 및 표면 분석, 프로그래밍, 공학 커뮤니케이션 과목을 이수했습니다.',
          locationLabel: '대학 위치',
          locationUrl: 'https://maps.app.goo.gl/m6WTZEYoSR1fPakf9'
        }
      ],
      earlierEntries: [
        {
          id: 'edu-sma',
          institution: 'SMA Negeri 1 Bantarsari',
          level: '고등학교',
          period: '2020년 - 2023년',
          track: '수학·자연과학(MIPA) 계열',
          locationLabel: '학교 위치',
          locationUrl: 'https://maps.app.goo.gl/gYEdpCtt7tbXpe8FA'
        },
        {
          id: 'edu-smp',
          institution: 'SMP Negeri 1 Kawunganten',
          level: '중학교',
          period: '2017년 - 2020년',
          locationLabel: '학교 위치',
          locationUrl: 'https://maps.app.goo.gl/2k8zCVtxp4nLizDLA'
        },
        {
          id: 'edu-sdn',
          institution: 'SDN 04 Binangun',
          level: '초등학교',
          period: '2011년 - 2017년',
          locationLabel: '학교 위치',
          locationUrl: 'https://maps.app.goo.gl/a5ktVh2An2DgjwJQ8'
        }
      ],
      timelineOverrides: {
        'edu-sdn': {
          stage: '초등학교',
          title: '초등학교',
          period: '2011년 - 2017년',
          focus: '기초 교육',
          honors: '2011년 - 2017년',
          summary: 'SDN 04 Binangun에서 초등 교육 과정을 수료했습니다.',
          locationLabel: '학교 위치'
        },
        'edu-smp': {
          stage: '중학교',
          title: '중학교',
          period: '2017년 - 2020년',
          focus: '기초 과학 및 수학',
          honors: '2017년 - 2020년',
          summary: 'SMP Negeri 1 Kawunganten에서 중등 교육 과정을 수료했습니다.',
          locationLabel: '학교 위치'
        },
        'edu-sma': {
          stage: '고등학교',
          title: '수학·자연과학(MIPA)',
          period: '2020년 - 2023년',
          focus: '수학·자연과학(MIPA)',
          honors: '2020년 - 2023년',
          summary: 'SMA Negeri 1 Bantarsari 수학·자연과학(MIPA) 과정을 졸업했습니다.',
          locationLabel: '학교 위치'
        },
        'edu-umy': {
          stage: '학사 과정',
          title: '기계공학 학사 과정',
          period: '2023년 - 현재',
          focus: '제조, 용접, 재료, 유체 시스템, 태양 에너지',
          honors: '2023년 - 현재',
          summary: '제조 공정, 용접, 공학 재료, 유체 시스템, 태양 에너지 등의 전공 교과목을 이수하고 있습니다.',
          locationLabel: '대학 위치'
        },
        'edu-cgu': {
          stage: '교환학생',
          title: '교환학생 프로그램',
          period: '2025년 9월 - 2026년 2월',
          focus: 'CAE, 재료·표면 분석, 프로그래밍, 공학 커뮤니케이션',
          honors: '2025년 9월 - 2026년 2월',
          summary: '한 학기 교환학생 과정을 수료하며 컴퓨터 지원 공학, 재료 및 표면 분석, 프로그래밍, 공학 커뮤니케이션을 이수했습니다.',
          locationLabel: '대학 위치'
        }
      }
    },
    books: {
      eyebrow: '03 · 학술 논문 및 실무 경험 기록',
      heading: '출판물 및 경험',
      readExcerpt: '자세히 보기',
      viewPublication: '논문 보기',
      keyHighlightsLabel: '주요 수행 업무',
      groups: {
        publicationsTitle: '연구 출판물',
        experienceTitle: '실무 및 교육 경험',
        projectsTitle: '프로젝트 개발',
        projectsReadyHeading: '프로젝트 등록 준비 완료',
        projectsReadyDescription:
          '프로젝트 제목, 설명 및 외부 링크가 추가되면 공학 및 웹 개발 프로젝트가 이 영역에 표시됩니다.',
        projectsSlotTitleLabel: '프로젝트 제목',
        projectsSlotDescLabel: '프로젝트 설명',
        projectsSlotLinkLabel: '프로젝트 링크',
        viewProjectLink: '프로젝트 보기',
        projects: {
          'mech-ai-engineer': {
            description: '공학 데이터를 분석하고 모델 성능을 비교하며 예측 결과를 생성하는 머신러닝 플랫폼입니다.'
          },
          'zenn-markets': {
            description:
              'TradingView 차트, 경제 캘린더 및 거래 세션 일정을 제공하는 금융 시장 모니터링 대시보드입니다.'
          },
          'ramaplus-by-zain': {
            description:
              '임사키야 시간표, 예배 시간, 일일 기도문 및 꾸란 읽기를 한곳에 모은 라마단 동반 웹 앱입니다.'
          },
          'myclass-engineering': {
            description:
              '수업 일정 관리, 과제 마감일 추적 및 연구 진행 현황 확인을 한곳에서 처리하는 학업 대시보드입니다.'
          }
        }
      },
      categories: {
        All: '전체',
        Publications: '연구 출판물',
        Experience: '실무 및 교육 경험',
        Projects: '프로젝트 개발',
        Monographs: '산업 인턴십',
        Essays: '학술 및 교육 경력'
      },
      items: {
        'polimesin-cnc-2026': {
          label: '학술 논문',
          title:
            'Predictive modeling of surface roughness and resultant force in CNC turning of AISI H13 using optimized artificial neural networks',
          subtitle: 'Jurnal Polimesin(SINTA 2)에 게재된 CNC 선삭 최적화 제조 연구 논문.',
          coverLines: ['CNC', 'Turning', 'AISI H13', 'ANN'],
          topics: ['CNC 가공', '표면 거칠기', 'ANN'],
          publisher: 'Jurnal Polimesin (SINTA 2)',
          chapter: '학술 논문',
          chapterTitle: 'CNC 선삭 예측 모델링',
          excerpt: '최적화된 인공신경망(ANN)을 활용하여 AISI H13 공구강 CNC 선삭 시 표면 거칠기와 합력 절삭력을 예측한 연구입니다.',
          extendedExcerpt: [
            '경화 AISI H13 강재의 CNC 선삭 공정에서 절삭 속도, 이송 속도, 절삭 깊이 등 주요 가공 변수를 탐구했습니다.',
            '실험 측정 데이터를 기반으로 최적화된 인공신경망(ANN) 모델을 학습·평가하여 표면 거칠기와 합력 절삭력을 신뢰성 있게 예측했습니다.',
            'SINTA 2 인증 학술지 Jurnal Polimesin(2026)에 게재되었습니다.'
          ],
          takeaways: [
            'CNC 가공 실험 계측 데이터와 예측 신경망 모델을 연계했습니다.',
            '표면 조도와 합력 절삭력 예측 모델의 정확도를 정량 평가했습니다.',
            '난삭 공구강 공정 계획 수립을 지원합니다.'
          ]
        },
        'jrm-pca-kmeans-2025': {
          label: '학술 논문',
          title:
            'Clustering-Based Analysis of Fuel Efficiency and Emissions in Automotive Data Using PCA and K-Means',
          subtitle: 'Jurnal Rekayasa Mesin(SINTA 3)에 게재된 차량 연비 및 배출가스 프로파일링 논문.',
          coverLines: ['Fuel &', 'Emissions', 'PCA +', 'K-Means'],
          topics: ['에너지', 'PCA', 'K-Means'],
          publisher: 'Jurnal Rekayasa Mesin (SINTA 3)',
          chapter: '학술 논문',
          chapterTitle: '자동차 연비 및 배출가스 군집 분석',
          excerpt: '주성분 분석(PCA)과 K-Means 군집화를 적용해 차량 연비 및 배기가스 배출 데이터의 성능 영역을 도출했습니다.',
          extendedExcerpt: [
            '고차원 자동차 사양 및 배출가스 기록을 PCA로 차원 축소하여 연료 소비와 오염 물질 배출의 주요 변동 요인을 추출했습니다.',
            'K-Means 군집화를 통해 차량 운행 특성을 해석 가능한 군집으로 분류하여 에너지 및 환경 평가를 지원했습니다.',
            'Kemendikbudristek SINTA 3 인증 학술지 Jurnal Rekayasa Mesin(2025)에 게재되었습니다.'
          ],
          takeaways: [
            'PCA 차원 축소로 핵심 열효율 및 연비 추세를 유지했습니다.',
            '비지도 군집화로 효율 대비 배출가스 트레이드오프를 비교했습니다.',
            'Python 기반 재현 가능한 분석 워크플로를 구현했습니다.'
          ]
        },
        'pertamina-rla-wtp': {
          label: '산업 인턴십',
          title: "수처리 설비(WTP)의 탱크 두께 분포 분석 및 후속 검사 계획",
          subtitle: "탱크 벽 두께 측정 기록을 기술적으로 분석하여 후속 검사 계획을 지원합니다.",
          coverLines: ["탱크", "두께", "WTP"],
          topics: ["두께 분포", "초음파 검사", "검사 계획"],
          publisher: 'PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan',
          chapter: '산업 인턴십',
          chapterTitle: "두께 분포와 후속 검사 계획",
          excerpt: "탱크 벽 두께 측정 기록을 기술적으로 분석하여 후속 검사 계획을 지원합니다.",
          extendedExcerpt: ["PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan 실습 기간 중 수처리 설비(WTP) 탱크 두 기의 기존 초음파 두께 검사 기록을 분석했습니다. 단일 검사 시기의 2차 자료를 활용하여 7개 셸 코스를 대상으로 하였습니다.", "셸 코스 및 기록된 측정 위치별로 자료를 정리하고 두께 분포, 편차, 측정 범위를 평가하여 비교적 낮은 측정값과 미기록 위치를 확인했습니다.", "본 연구는 후속 검사 계획에 대한 기술적 근거를 제공합니다. 단일 시기의 자료만으로 부식률, 잔여 수명 또는 운전 적합성을 신뢰성 있게 산정할 수 없습니다."],
          takeaways: ["셸 코스별 실제 두께 분포와 편차 평가.", "기록된 측정 범위와 누락 위치 확인.", "재측정 및 추가 검사 위치 제안."]
        },
        'umy-lab-assistant': {
          label: '학술 및 교육 경력',
          title: '실험실 조교: 공학역학 물리 및 재료 구조·물성',
          subtitle: '공학역학 물리 및 재료의 구조와 물성 실습에서 기계공학 신입생의 실험 수행, 계측 및 보고서 작성을 지도했습니다.',
          coverLines: ['역학 및', '재료공학', '실험', '조교'],
          topics: ['역학 실험', '재료 시험', '학생 지도'],
          publisher: 'Laboratorium Teknik Mesin, Universitas Muhammadiyah Yogyakarta',
          chapter: '학술 및 교육 경력',
          chapterTitle: '실험 지도 및 보고서 작성 지원',
          excerpt: '공학역학 물리 및 재료의 구조와 물성 실습에서 기계공학 신입생의 실험 수행, 계측 및 보고서 작성을 지도했습니다.',
          extendedExcerpt: [
            '실험실 교육 조교로서 기계공학 신입생들이 실험 절차를 수행하고 계측 장비를 사용하며 관찰 결과를 기록하도록 지도했습니다. 공학역학 물리 실습에서는 실험 활동을 통해 정역학, 힘의 평형, 물체에 작용하는 중력의 영향을 이해하도록 도왔습니다.',
            '재료의 구조와 물성 실습에서는 강재 경도 측정, 인장강도(TS) 및 항복강도(YS) 결과 판독, 강재 미세조직 관찰을 이해하도록 지원했습니다. 수업 전반에 걸쳐 학생들이 올바른 실험 순서를 따르고 오류를 스스로 파악하며 실험 데이터 처리와 실습 보고서 작성을 완수할 수 있도록 지도했습니다.'
          ],
          takeaways: [
            '신입생들이 계측 장비를 정확히 사용하고 올바른 실습 절차를 따르도록 지도했습니다.',
            '정역학, 힘의 평형, 강재 기계적 물성 시험 결과(TS·YS) 이해를 도왔습니다.',
            '실험 결과 해석과 실습 보고서 작성을 체계적으로 지도했습니다.'
          ]
        }
      }
    },
    certificates: {
      eyebrow: '04 · 공식 인증 및 학술지 등재',
      heading: '자격증 및 인증서',
      lead: '어학 성적 인증서, 연구 출판 워크숍 수료증, 전공 세미나 및 국가 학술지 인증 문서입니다.',
      officialTitleLabel: '공식 명칭',
      scoreLabel: '점수',
      certNoLabel: '인증 번호',
      accreditationBadge: '학술지 인증',
      credentialBadge: '인증서',
      modalNote: '포트폴리오 기록에 등록된 공식 인증 세부 정보입니다.',
      modalPublicationLinkLabel: '관련 Jurnal Rekayasa Mesin (PCA & K-Means) 논문 열기',
      openOriginalBtn: '원본 열기',
      openDocumentShort: '원본',
      zoomResetLabel: '배율 초기화',
      keyboardHint: '방향키 ← → 또는 Esc 사용',
      items: {
        'cert-toefl-2025': {
          displayTitle: 'TOEFL ITP 성적 인증서',
          categoryLabel: '인증서',
          ctaLabel: '인증 보기'
        },
        'cert-umy-grace-2025': {
          displayTitle: '연구 출판 및 UMY Grace 워크숍',
          categoryLabel: '인증서',
          ctaLabel: '인증 보기'
        },
        'cert-materials-2024': {
          displayTitle: '재료의 구조와 물성 수료증',
          categoryLabel: '인증서',
          ctaLabel: '인증 보기'
        },
        'cert-udayana-2024': {
          displayTitle: '산업공학 기념 웨비나',
          categoryLabel: '인증서',
          ctaLabel: '인증 보기'
        },
        'cert-library-2023': {
          displayTitle: '도서관 이용자 교육 수료증',
          categoryLabel: '인증서',
          ctaLabel: '인증 보기'
        },
        'cert-sinta3-2024': {
          displayTitle: '학술지 인증서(SINTA 3)',
          categoryLabel: '학술지 인증',
          ctaLabel: '인증 보기'
        }
      }
    },
    gallery: {
      eyebrow: '05 · 포토 아카이브',
      heading: '부유 빛 유리 갤러리',
      nowFront: '현재 패널',
      stageEyebrow: 'Daffa Zain · 현장 및 학술 아카이브',
      stageTitle: '유리에 담긴 순간들.',
      stageCaption:
        '3D 베벨 유리 액자가 자동으로 부드럽게 이동합니다. 패널을 클릭하면 원본 전체 사진과 상세 설명이 열립니다.',
      inspectButton: '원본 사진 보기',
      previousButton: '이전 사진',
      nextButton: '다음 사진',
      locationLabel: '위치',
      categoryLabel: '분류',
      plates: [
        {
          id: 'gal-taipei-101',
          title: 'Taipei 101 아래의 밤',
          metaType: 'location',
          meta: 'Taipei 101, Taipei, Taiwan',
          description:
            '밤에 Taipei 101 아래에서 촬영한 흑백 인물 사진. 건물과 거리의 빛이 주변 실루엣과 건축 선을 선명하게 드러냅니다.'
        },
        {
          id: 'gal-bitoujiao-coast',
          title: 'Bitoujiao 해안에서 친구들과 함께',
          metaType: 'location',
          meta: 'Bitoujiao, New Taipei City, Taiwan',
          description:
            'Bitoujiao에서 친구들과 함께 찍은 기념 사진. 탁 트인 바다와 해안 비탈이 이 순간의 배경을 이룹니다.'
        },
        {
          id: 'gal-mirror-portrait',
          title: '거울 속 초상',
          metaType: 'category',
          meta: '개인 초상',
          description:
            '검은색 셔츠 차림에 따뜻한 조명 아래 거울 반사를 통해 담은 인물 사진. 벽면의 빛 줄기와 거울의 곡선이 프레임을 채웁니다.'
        },
        {
          id: 'gal-pertamina-internship',
          title: 'Pertamina 현장 인턴십',
          metaType: 'category',
          meta: '산업 현장 경험',
          description:
            '산업 플랜트 설비를 배경으로 Pertamina 프로젝트 사무실 앞에서 촬영한 사진. Refinery Unit V Balikpapan 인턴십 기간 중 설비 잔여수명평가를 수행하고 Water Treatment Plant 및 보일러 구역 배치도에 평가 대상 설비 위치를 표시했습니다.'
        },
        {
          id: 'gal-formosa-museum',
          title: 'Formosa의 역사를 따라',
          metaType: 'location',
          meta: 'Formosa Plastics Group Museum, Chang Gung University, Taiwan',
          description:
            'Chang Gung University 교내 박물관에서 Formosa Plastics Group의 역사와 발전사를 다룬 전시를 관람했습니다. 벽면 패널에 나란히 배치된 해 질 녘 산업 단지 파노라마 전시 장면을 담고 있습니다.'
        },
        {
          id: 'gal-polymer-lab-cgu',
          title: 'CGU 고분자 연구실',
          metaType: 'location',
          meta: 'Polymer Laboratory, Chang Gung University, Taiwan',
          description:
            'Chang Gung University 고분자 연구실 전경. 실험대, 시약병, 분석 장비들이 교환학생 기간 동안 연구했던 실험 환경을 보여줍니다.'
        },
        ...FAMILY_GALLERY_LOCALIZATIONS["ko"]
      ]
    },
    journal: {
      eyebrow: '06 · 공학 및 현장 노트',
      heading: '필드 저널',
      searchPlaceholder: '에세이, CAD 노트 또는 주제 검색...',
      emptyText: '선택한 필터와 일치하는 글이 없습니다.',
      resetFilters: '필터 초기화',
      topics: {
        All: '전체',
        Behavior: '행동',
        Work: '작업',
        Attention: '집중',
        Time: '시간',
        Berkshire: 'Berkshire'
      },
      berkshireUi: {
        archiveCountNote: '연례 주주서한 48편 전체 · 2024–1977',
        showAllLetters: 'Berkshire 주주서한 48편 모두 보기 (1977–2024)',
        collapseLetters: '최신 주요 아카이브만 보기',
        authorAttribution: 'Warren E. Buffett · 회장',
        fiscalYearPrefix: '회계연도',
        publishedLabel: '서명 및 발행일',
        originalSourceBtn: '공식 원문 출처',
        downloadPdfBtn: '공식 PDF',
        previousLetterBtn: '이전 연도 서한',
        nextLetterBtn: '다음 연도 서한',
        textSizeLabel: '글자',
        readingProgressLabel: '읽기 진행률',
        analyzeWithGeminiBtn: 'Gemini 실시간 분석',
        analyzingWithGemini: 'Gemini로 공식 문서 분석 중...',
        translatingWithGemini: 'Gemini로 한국어 번역 중...',
        cachedLabel: '캐시됨',
        permissionBadgeDigest: '저작권 보호 자료 · 독립 분석 요약 및 공식 검증 수치',
        permissionBadgeAuthorized: '공식 허가 전문판',
        verifiedMetricsHeading: '공식 보고서 검증 주요 재무 지표',
        decadeLabels: {
          all: '전체 (48)',
          '2020s': '2020–2024',
          '2010s': '2010–2019',
          '2000s': '2000–2009',
          '1990s': '1990–1999',
          '1970s-80s': '1977–1989'
        }
      },
      essays: {
        'architecture-of-unclaimed-time': {
          title: '열 경계 조건과 서두르지 않는 검증',
          date: '2026년 11월',
          readTime: '약 6분 소요',
          summary: '성급한 파라미터 추정이 아니라 규율 있는 실험실 정상상태 검증에서 진정한 공학적 통찰이 나오는 이유.',
          pullQuote: '오늘 건너뛴 경계 조건은 내일의 구조적 결함으로 되돌아온다.',
          body: [
            'CAD 조립체든 열유체 모델이든, 명쾌한 해법은 파라미터를 성급하게 추측할 때가 아니라 차분한 검증 과정에서 드러납니다.',
            '정상상태 에너지 수지를 확인하고 주변 열손실을 정밀 계측하며 안전율을 점검하는 과정이 장비의 신뢰성을 지킵니다.',
            '공학의 명료함이란 최종 보고서를 쓰기 전에 물리 법칙을 온전히 존중하는 태도입니다.'
          ]
        },
        'friction-as-a-design-ally': {
          title: '설계의 조력자로서의 기계적 마찰',
          date: '2026년 10월',
          readTime: '약 5분 소요',
          summary: '감쇠 힌지부터 무게감 있는 조작 다이얼까지, 정교하게 조율된 물리적 저항이 인간의 제어를 한 단계 끌어올립니다.',
          pullQuote: '마찰이 전혀 없으면 부주의해지고, 조율된 감쇠는 정밀함을 이끌어낸다.',
          body: [
            '정밀 마이크로미터의 멈춤감각이든 공간 3D 인터페이스든, 손끝에 전해지는 피드백은 추측을 확신으로 바꿉니다.',
            '물리적 직관은 CNC 가공 현장만큼이나 현대 소프트웨어 설계에도 중요합니다.'
          ]
        },
        'against-performative-output': {
          title: 'CNC 시제품 제작의 공차 규율',
          date: '2026년 9월',
          readTime: '약 7분 소요',
          summary: '취약한 이론적 형상 대신 현실적인 ISO 끼워맞춤, 릴리프 모따기, 가공 가능한 공구 여유를 선택하는 기준.',
          pullQuote: '깔끔하게 밀링 가공할 수 없는 이상적인 CAD 렌더링은 아직 미완성 스케치일 뿐이다.',
          body: [
            '날카로운 내측 모서리는 화면에서는 깔끔해 보이지만 실제 3축 머시닝센터에서는 엔드밀 가공을 가로막습니다.',
            '공구 반경, 누적 공차, 측정 기준면(데이텀)을 처음부터 고려해 설계하면 첫 시제품부터 정확히 조립됩니다.'
          ]
        },
        'grammar-of-attention': {
          title: '자유물체도 명료성의 문법',
          date: '2026년 8월',
          readTime: '약 4분 소요',
          summary: '모호함 없는 하중 벡터 스케치가 설계 리뷰와 구조 유한요소(FEA) 해석 설정을 모두 단순화하는 원리.',
          pullQuote: '모든 힘의 경로가 명확히 정의되면 최적화 과제의 절반은 스스로 풀린다.',
          body: [
            '가장 효율적인 연구개발 협업은 깨끗한 도면 위에 지지점, 베어링 하중, 모멘트를 정확히 그리는 데서 출발합니다.',
            '공유된 시각적 명료성은 팀 전체의 불필요한 시뮬레이션 반복을 몇 주씩 줄여 줍니다.'
          ]
        },
        'typewriters-and-second-drafts': {
          title: '전통 기계 도면에서 디지털 트윈으로',
          date: '2026년 7월',
          readTime: '약 5분 소요',
          summary: '고전 공학 제도 표준의 절제미와 현대 웹의 인터랙티브 Three.js 시각화를 연결하는 방법.',
          pullQuote: '고전 제도는 비례를 가르쳤고, WebGL은 그 단면에 움직임을 불어넣는다.',
          body: [
            '모든 기계 도면에는 선 굵기, 투상법, 치수 기입처럼 수 세기 동안 축적된 소통 규율이 담겨 있습니다.',
            '그 타이포그래피적 절제를 인터랙티브 3D 웹 경험에 접목하면 보기 드문 명쾌함과 균형미를 얻을 수 있습니다.'
          ]
        }
      }
    },
    map: {
      eyebrow: '07 · 활동 지역',
      heading: '주요 거점 및 학업 지역 지도',
      baseBadge: '일반 지역 정보',
      addressHeading: 'Location',
      address1Label: '주소 1',
      address1Value: 'Cilacap, 중부 자바, 인도네시아',
      address2Label: '주소 2',
      address2Value: '욕야카르타 특별주, 인도네시아',
      openGoogleMaps: 'Google 지도에서 열기',
      recenterMap: '두 지역 모두 보기',
      cilacapTooltip: 'Cilacap, 중부 자바, 인도네시아',
      yogyakartaTooltip: '욕야카르타 특별주, 인도네시아'
    },
    contact: {
      eyebrow: '08 · 프로페셔널 링크 및 문의',
      heading: '연락 및 협업 제안.',
      lead: '엔지니어링 분야의 기회, 프로젝트 협업, 그리고 전문적인 네트워크 교류를 환영합니다.',
      professionalLinksLabel: '소셜 링크 및 이력서',
      collabEyebrow: '협업 분야',
      collabTracks: [
        { id: 'cad', label: '제조 및 CAD 설계', scope: 'SolidWorks 모델링 및 도면' },
        { id: 'sim', label: '배관 및 에너지 시스템', scope: '유체 시스템, 열 및 CAE 해석' },
        { id: 'web', label: '학습 지원 웹사이트', scope: '교육용 웹 및 디지털 도구' },
        { id: 'research', label: '연구 및 데이터 분석', scope: '실험 시험 및 예측 모델링' }
      ],
      directEmailLabel: '이메일',
      directPhoneLabel: 'WhatsApp',
      directHint: '짧게 누르면 초안 열기 · 길게 누르면 복사',
      emailCopied: '이메일 복사됨',
      phoneCopied: '번호 복사됨',
      copyFailed: '자동 복사가 차단되었습니다. 수동 복사를 위해 텍스트를 선택했습니다.',
      directEmailSubject: '포트폴리오를 통한 문의',
      directEmailBody:
        '안녕하세요 Daffa Zain 님,\n\n저는 [이름]입니다. 포트폴리오를 보고 [주제]에 대해 연락드리고자 합니다.\n\n시간 내어 주셔서 감사합니다.\n\n드림,\n[이름]',
      directWhatsappBody:
        '안녕하세요 Daffa Zain 님, 저는 [이름]입니다. [주제]에 대해 연락드리고자 합니다. 시간 내어 주셔서 감사합니다.',
      socialLabels: {
        whatsapp: 'WhatsApp',
        github: 'GitHub',
        orcid: 'ORCID',
        linkedin: 'LinkedIn',
        instagram: 'Instagram'
      },
      viewCv: '이력서 보기',
      sheetTitle: '협업 및 문의 양식',
      nameLabel: '성함',
      namePlaceholder: '김서준',
      emailLabel: '회신 이메일',
      optionalBadge: '선택 사항',
      countryLabel: '국가 / 지역',
      countryPlaceholder: '국가 또는 지역을 선택하세요...',
      countrySearchPlaceholder: '국가 검색...',
      countryNoMatch: '일치하는 국가가 없습니다',
      templateAutoIdBadge: '인사·맺음말: Bahasa Indonesia',
      templateAutoEnBadge: '인사·맺음말: English',
      topicLabel: '주제',
      messageLabel: '메시지',
      messageHelper: '메시지 핵심 내용을 작성해 주세요. 인사와 맺음말은 자동으로 추가됩니다.',
      messagePlaceholder: '제조·배관 프로젝트 협업, 엔지니어링 직무 기회 또는 연구 문의 내용을 입력해 주세요...',
      avgReply: '브라우저 초안 · 확인 후 전송',
      submitLabel: '메시지 준비',
      previewEyebrow: '편집 가능한 초안 완성',
      previewHeading: '메시지를 확인하고 전송하세요',
      previewEmailTab: '이메일 초안',
      previewWhatsappTab: 'WhatsApp 초안',
      previewSubjectLabel: '이메일 제목',
      previewEmailBodyLabel: '이메일 본문',
      previewWhatsappBodyLabel: 'WhatsApp 메시지',
      openEmailApp: '이메일 열기',
      openWhatsAppApp: 'WhatsApp 열기',
      editForm: '입력 내용 수정',
      validationName: '성함을 2자 이상 입력해 주세요.',
      validationEmail: '올바른 이메일 주소를 입력해 주세요.',
      validationCountry: '국가 또는 지역을 선택해 주세요.',
      validationMessage: '메시지 내용을 12자 이상 입력해 주세요.',
      templates: {
        emailGreeting: '안녕하세요 Daffa Zain 님,',
        emailIntroPrefix: '저는 ',
        emailIntroSuffix: '입니다.',
        emailClosingThanks: '시간 내어 주셔서 감사합니다.',
        emailSignOff: '드림,',
        replyEmailPrefix: '회신 이메일: ',
        whatsappGreetingPrefix: '안녕하세요 Daffa Zain 님, 저는 ',
        whatsappGreetingSuffix: '입니다.',
        whatsappClosingThanks: '시간 내어 주셔서 감사합니다.'
      },
      topics: ['엔지니어링 직무 기회', '제조 및 배관 프로젝트', '학술 연구 협업', '일반 문의']
    },
    cv: {
      eyebrow: '이력서(Curriculum Vitae) · 포트폴리오 데이터와 자동 연동',
      roleSubtitle: '기계공학 학부생',
      addressValue:
        'Jalan Kedung Borang RT03/RW03, Dusun Sidamulya, Desa Binangun, Bantarsari, Cilacap, Jawa Tengah 53258',
      backToPortfolio: '포트폴리오로 돌아가기',
      downloadPdf: 'PDF 다운로드',
      generatingPdf: 'PDF 생성 중...',
      templateLabel: 'CV 템플릿',
      templates: {
        harvard: {
          name: 'Harvard Classic',
          subtitle: '중앙 정렬 세리프 · 학력 우선 · 간결한 요점'
        },
        columbia: {
          name: 'Columbia Professional',
          subtitle: '좌측 정렬 산세리프 · 경력 우선 · 명확한 위계'
        },
        calpoly: {
          name: 'Cal Poly Engineering',
          subtitle: '공학 산세리프 · 기술 역량 선행 · 논문 강조'
        },
        editorial: {
          name: 'Editorial ATS',
          subtitle: '웹 테마 현대식 ATS · 버밀리온 포인트·체계적 구성'
        }
      },
      portfolioLinkLabel: '포트폴리오',
      emailLabel: '이메일',
      linkedinLabel: 'LinkedIn',
      githubLabel: 'GitHub',
      orcidLabel: 'ORCID',
      sections: {
        summary: '자기소개 요약',
        education: '학력',
        experience: '실무 및 교육 경력',
        engineeringExperience: '공학 실무 및 교육 경력',
        publications: '연구 및 출판',
        technicalSkills: '기술 역량',
        skillsAndCerts: '기술 역량, 자격증 및 어학',
        certsAndLanguages: '자격증 및 어학'
      },
      summaryText:
        'Universitas Muhammadiyah Yogyakarta 기계공학 학부생으로 PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan에서 산업 현장 인턴십을 수행하며 설비 잔여수명평가(RLA)를 진행하고 Water Treatment Plant 및 보일러(boiler) 구역 내 평가 설비의 위치를 나타내는 배치도를 작성했습니다. 실험실 조교로서 학생들의 계측 실습과 실험 결과 해석을 지도했습니다. 학술 저널에 게재된 CNC 가공 연구에 참여했으며 대만 Chang Gung University에서 한 학기 교환학생 과정을 수료했습니다. 제조, 배관, 에너지 분야에 관심을 두고 있으며 학습 지원 웹사이트 개발 경험도 보유하고 있습니다.',
      experience: [
        {
          role: '산업 현장 인턴십: 설비 잔존수명 평가(RLA WTP 1 & 2)',
          organization: 'PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan',
          period: '산업 인턴십',
          location: '인도네시아 발릭파판',
          details:
            'WTP 1 및 WTP 2 구역 선정 설비에 대한 잔존수명 평가(RLA)를 수행하고 구역 배치도 작성, 설비 위치 표기 및 표식 범례를 제작했습니다.',
          bullets: [
            'WTP 1 및 WTP 2 구역의 인턴십 대상 설비에 대한 잔존수명 평가(RLA) 수행.',
            'WTP 1·2 구역 배치도를 작성하고 분석 대상 설비 위치를 정확히 매핑.',
            '배치도상 설비 표식을 설명하는 범례를 제작해 시각적 참조 자료 제공.'
          ]
        },
        {
          role: '실험실 교육 조교: 공학역학 물리 및 재료 구조·물성',
          organization: 'Laboratorium Teknik Mesin, Universitas Muhammadiyah Yogyakarta',
          period: '학술 및 교육 경력',
          location: '인도네시아 욕야카르타',
          details:
            '기계공학 신입생의 실험 절차, 계측기 사용, 정역학·힘의 평형·강재 경도·인장/항복강도(TS/YS) 이해 및 실습 보고서 작성을 지도했습니다.',
          bullets: [
            '기계공학 신입생의 계측 장비 사용 및 실험 절차 준수 지도.',
            '정역학, 힘의 평형, 중력 영향, 강재 경도 측정, TS 및 YS 판독, 미세조직 관찰 이해 지원.',
            '실험 중 오류를 점검하고 데이터 처리 및 실습 보고서 작성 방향 지도.'
          ]
        }
      ],
      viewPublicationLabel: '논문 보기',
      accreditationDocLabel: '학술지 인증서',
      sinta2AccreditationLabel: 'SINTA 2 인증 학술지',
      technicalSkillsLabel: '기술 역량',
      certificationsLabel: '자격 및 인증',
      languagesLabel: '언어',
      languagesValue: '인도네시아어(모국어), 영어(중급, TOEFL ITP 527)'
    },
    footer: {
      newsletterLabel: '공학 노트 및 연구 소식',
      statusLabel: '엔지니어링 기회 및 프로젝트 협업 가능',
      privacy: '개인정보처리방침',
      terms: '이용약관',
      sayHi: '연락하기',
      credit: 'MECHANICAL ENGINEERING'
    }
  },
  ru: {
    nav: {
      home: 'Главная',
      about: 'О себе и навыки',
      education: 'Образование',
      works: 'Публикации и опыт',
      certificates: 'Сертификаты',
      gallery: 'Галерея 3D',
      journal: 'Архив чтения и заметок',
      location: 'Локация',
      contact: 'Контакты',
      cv: 'Резюме (CV)',
      menu: 'Меню',
      close: 'Закрыть',
      directoryLabel: 'Каталог · Инженерия и студия',
      statusLabel: 'Машиностроение'
    },
    controls: {
      lightMode: 'Светлая',
      darkMode: 'Тёмная',
      languageLabel: 'Язык',
      viewCv: 'Смотреть CV',
      downloadPdf: 'Скачать PDF',
      backToPortfolio: 'Назад в портфолио',
      collaborate: 'Начать проект'
    },
    hero: {
      roles: ['Бакалавр машиностроения', 'Производство и энергетика', 'CAD и исследования'],
      headline: ['Точные системы,', 'инженерное ремесло,', 'продуманный дизайн.'],
      description:
        'Ananda Nur Daffa Zain, студент бакалавриата по машиностроению в Universitas Muhammadiyah Yogyakarta со специализацией в производстве, трубопроводных системах, энергетике и разработке учебных веб-инструментов.',
      letterEyebrow: 'Инженерная заметка',
      letterGreeting: 'В завтрашний день,',
      letterStamp: 'Запечатать и отправить',
      letterPostmark: 'Завтра',
      letterSealing: 'Запечатано на завтра',
      letterCounter: 'Заметка',
      letterCategories: ["Инженерные заметки", "Размышления о жизни", "Мотивация", "Благодарность", "Новые надежды"],
      letterMessages: [
        "Я буду относиться к каждому измерению внимательно и честно.",
        "Я хочу, чтобы знания в инженерии приносили пользу другим.",
        "Утрата научила меня, что любовь не заканчивается, когда кто-то уходит.",
        "Мне не обязательно прийти первым. Важно продолжать путь.",
        "Некоторым мечтам нужно больше времени. Я всегда могу начать снова.",
        "Когда планы меняются, я выберу терпение, а не отказ от цели.",
        "Пусть моя жизнь станет благодарностью тем, кто помог мне вырасти.",
        "Я буду находить повод для благодарности даже в обычные дни.",
        "Пусть новый год принесёт мужество расти и терпение учиться.",
        "Я хочу построить будущее, которым будут гордиться мои близкие."
      ],
      bookOpen: 'Открыть',
      bookClose: 'Закрыть и показать следующую публикацию',
      portraitAlt: 'Портрет Ananda Nur Daffa Zain'
    },
    about: {
      eyebrow: '01 · Биография и ключевые навыки',
      heading: 'Инженерная точность в сочетании с производственной практикой.',
      bio: 'Я Ananda Nur Daffa Zain, студент машиностроительного факультета Universitas Muhammadiyah Yogyakarta, интересующийся производством, трубопроводами и энергетикой. Во время учёбы я прошёл производственную стажировку на нефтеперерабатывающем комплексе PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan, и завершил семестровую программу обмена в Chang Gung University на Тайване. В качестве лаборанта-ассистента я сопровождал студентов при проведении измерений и помогал им связывать экспериментальные данные с инженерной теорией. Я участвовал в научных исследованиях по ЧПУ-обработке, опубликованных в рецензируемом журнале, а также создаю веб-сайты для поддержки обучения.',
      publicationRefLabel: 'Jurnal Polimesin: научная статья по токарной ЧПУ-обработке',
      ctaWorks: 'Публикации и проекты',
      ctaViewCv: 'Смотреть CV',
      ctaGallery: '3D-галерея →',
      dossierAria: 'Инженерное и практическое досье',
      skillsHeading: 'Навыки и технические компетенции',
      skillsSubheading: 'Производство · CAE · Анализ данных · Цифровые инструменты · Лидерство',
      skillGroups: [
        {
          id: 'mech-lab',
          title: 'Машиностроение и лабораторная практика',
          items: [
            'CAD-моделирование (SolidWorks)',
            'CAE-моделирование',
            'Прочностной анализ',
            'Инженерные измерения',
            'Экспериментальные испытания',
            'Интерпретация результатов испытаний'
          ]
        },
        {
          id: 'research-data',
          title: 'Исследования и анализ данных',
          items: [
            'Анализ экспериментальных данных',
            'Прогностическое моделирование',
            'Оценка моделей',
            'Визуализация исследований',
            'Научное письмо'
          ]
        },
        {
          id: 'software-digital',
          title: 'Программное обеспечение и цифровые инструменты',
          items: [
            'Microsoft Office',
            'Python',
            'MATLAB',
            'Google Colab',
            'GitHub',
            'Веб-разработка'
          ]
        },
        {
          id: 'comm-leadership',
          title: 'Коммуникация и лидерство',
          items: [
            'Проведение лабораторных занятий',
            'Технические презентации',
            'Координация команды',
            'Взаимодействие с участниками проекта'
          ],
          note: 'Индонезийский: родной. Английский: средний (TOEFL ITP 527).'
        }
      ],
      pillars: [
        {
          id: 'philosophy',
          title: 'Производство и трубопроводы',
          subtitle: 'Связь производственных допусков с практикой нефтепереработки.',
          body: 'Подготовка по технологиям производства, сварке и материаловедению, подкреплённая стажировкой в PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan.',
          highlights: [
            'Параметрическое 3D-моделирование в SolidWorks и прочностная проверка CAE',
            'Исследование токарной ЧПУ-обработки и экспериментальная оценка шероховатости',
            'Опыт работы со схемами промышленных трубопроводов и энергоустановок НПЗ'
          ]
        },
        {
          id: 'research',
          title: 'Лаборатория и наука',
          subtitle: 'Преобразование натурных измерений в надёжные расчётные модели.',
          body: 'Работа ассистентом преподавателя в лабораториях UMY наряду с публикацией исследований по ЧПУ-обработке и кластерному анализу выбросов.',
          highlights: [
            'Руководство студентами первого курса при измерениях и анализе лабораторных испытаний',
            'Моделирование ИНС в Jurnal Polimesin (2026) и PCA / K-Means в Jurnal Rekayasa Mesin (2025)',
            'Научная визуализация и оценка моделей в Python, MATLAB и Google Colab'
          ]
        },
        {
          id: 'recognition',
          title: 'Международный обмен и веб',
          subtitle: 'Межкультурное инженерное обучение и цифровые учебные инструменты.',
          body: 'Успешно завершил семестр академического обмена в Chang Gung University (Тайвань), объединяя техническую коммуникацию с разработкой образовательных веб-сервисов.',
          highlights: [
            'Курсы по CAE, анализу материалов и поверхностей, программированию и инженерной коммуникации',
            'Создание учебных веб-сайтов и командная работа через GitHub',
            'Двуязычная деловая коммуникация: индонезийский (родной) и английский (средний, TOEFL ITP 527)'
          ]
        }
      ],
      stats: [
        { value: 'UMY', label: 'Бакалавр машиностроения' },
        { value: 'CGU', label: 'Обмен на Тайване' },
        { value: '527', label: 'Балл ETS TOEFL ITP' },
        { value: '02', label: 'Рецензируемые статьи' }
      ]
    },
    education: {
      eyebrow: '02 · Академическая хроника и обмен',
      heading: 'Образование',
      autoOn: 'Автолистание вкл.',
      autoPaused: 'Автолистание на паузе',
      focusLabel: 'Дисциплины и профиль',
      distinctionLabel: 'Период',
      higherEdHeading: 'Университет и академический обмен',
      earlierEdHeading: 'Школьное образование',
      chronicleHeading: 'Хронология обучения · Нажмите на герб для подробностей',
      viewSchoolDetail: 'Подробнее об учреждении',
      primaryEntries: [
        {
          id: 'edu-umy',
          institution: 'Universitas Muhammadiyah Yogyakarta',
          degree: 'Бакалавр машиностроения',
          period: '2023 - настоящее время',
          description:
            'Основные дисциплины включают технологии производства, сварку, инженерные материалы, гидросистемы и солнечную энергетику.',
          locationLabel: 'Расположение вуза',
          locationUrl: 'https://maps.app.goo.gl/7UAkf9wqYBofeFSE7'
        },
        {
          id: 'edu-cgu',
          institution: 'Chang Gung University, Тайвань',
          degree: 'Программа студенческого обмена',
          period: 'Сентябрь 2025 - Февраль 2026',
          description:
            'Завершён семестр академического обмена с изучением CAE-систем, анализа материалов и поверхностей, программирования и инженерной коммуникации.',
          locationLabel: 'Расположение вуза',
          locationUrl: 'https://maps.app.goo.gl/m6WTZEYoSR1fPakf9'
        }
      ],
      earlierEntries: [
        {
          id: 'edu-sma',
          institution: 'SMA Negeri 1 Bantarsari',
          level: 'Старшая школа',
          period: '2020 - 2023',
          track: 'Математика и естественные науки (MIPA)',
          locationLabel: 'Расположение школы',
          locationUrl: 'https://maps.app.goo.gl/gYEdpCtt7tbXpe8FA'
        },
        {
          id: 'edu-smp',
          institution: 'SMP Negeri 1 Kawunganten',
          level: 'Средняя школа',
          period: '2017 - 2020',
          locationLabel: 'Расположение школы',
          locationUrl: 'https://maps.app.goo.gl/2k8zCVtxp4nLizDLA'
        },
        {
          id: 'edu-sdn',
          institution: 'SDN 04 Binangun',
          level: 'Начальная школа',
          period: '2011 - 2017',
          locationLabel: 'Расположение школы',
          locationUrl: 'https://maps.app.goo.gl/a5ktVh2An2DgjwJQ8'
        }
      ],
      timelineOverrides: {
        'edu-sdn': {
          stage: 'Начальная школа',
          title: 'Начальное образование',
          period: '2011 - 2017',
          focus: 'Базовые знания',
          honors: '2011 - 2017',
          summary: 'Окончил начальную школу в SDN 04 Binangun.',
          locationLabel: 'Расположение школы'
        },
        'edu-smp': {
          stage: 'Средняя школа',
          title: 'Основное среднее образование',
          period: '2017 - 2020',
          focus: 'Естественные науки и математика',
          honors: '2017 - 2020',
          summary: 'Окончил среднюю школу в SMP Negeri 1 Kawunganten.',
          locationLabel: 'Расположение школы'
        },
        'edu-sma': {
          stage: 'Старшая школа',
          title: 'Математика и естественные науки (MIPA)',
          period: '2020 - 2023',
          focus: 'Математика и естественные науки (MIPA)',
          honors: '2020 - 2023',
          summary: 'Окончил старшую школу по естественно-математическому профилю (MIPA) в SMA Negeri 1 Bantarsari.',
          locationLabel: 'Расположение школы'
        },
        'edu-umy': {
          stage: 'Бакалавриат',
          title: 'Бакалавр машиностроения',
          period: '2023 - настоящее время',
          focus: 'Производство, сварка, материалы, гидросистемы и солнечная энергия',
          honors: '2023 - настоящее время',
          summary: 'Освоены курсы по технологиям производства, сварке, инженерным материалам, гидросистемам и солнечной энергетике.',
          locationLabel: 'Расположение вуза'
        },
        'edu-cgu': {
          stage: 'Программа обмена',
          title: 'Студенческий обмен (Тайвань)',
          period: 'Сентябрь 2025 - Февраль 2026',
          focus: 'CAE, анализ материалов и поверхностей, программирование и коммуникация',
          honors: 'Сентябрь 2025 - Февраль 2026',
          summary: 'Семестровый обмен в Chang Gung University с курсами по CAE, материалам, программированию и инженерной коммуникации.',
          locationLabel: 'Расположение вуза'
        }
      }
    },
    books: {
      eyebrow: '03 · Научные публикации и производственный опыт',
      heading: 'Публикации и опыт',
      readExcerpt: 'Подробнее',
      viewPublication: 'Открыть статью',
      keyHighlightsLabel: 'Ключевые задачи и результаты',
      groups: {
        publicationsTitle: 'Научные публикации',
        experienceTitle: 'Производственный и учебный опыт',
        projectsTitle: 'Разработка проектов',
        projectsReadyHeading: 'Раздел подготовлен для новых проектов',
        projectsReadyDescription:
          'Раздел готов к публикации инженерных разработок, CAD-инструментов и веб-приложений после добавления названий, описаний и ссылок.',
        projectsSlotTitleLabel: 'Название проекта',
        projectsSlotDescLabel: 'Описание проекта',
        projectsSlotLinkLabel: 'Ссылка на проект',
        viewProjectLink: 'Открыть проект',
        projects: {
          'mech-ai-engineer': {
            description:
              'Платформа машинного обучения для анализа инженерных данных, сравнения моделей и построения прогнозов.'
          },
          'zenn-markets': {
            description:
              'Дашборд для мониторинга финансовых рынков с графиками TradingView, экономическим календарём и расписанием торговых сессий.'
          },
          'ramaplus-by-zain': {
            description:
              'Веб-приложение для Рамадана, объединяющее расписание имсака, время молитв, ежедневные дуа и чтение Корана.'
          },
          'myclass-engineering': {
            description:
              'Учебный дашборд для организации расписания занятий, контроля сроков сдачи работ и отслеживания прогресса исследований.'
          }
        }
      },
      categories: {
        All: 'Все',
        Publications: 'Научные публикации',
        Experience: 'Производственный и учебный опыт',
        Projects: 'Разработка проектов',
        Monographs: 'Стажировка на НПЗ',
        Essays: 'Академический опыт'
      },
      items: {
        'polimesin-cnc-2026': {
          label: 'Научная статья',
          title:
            'Predictive modeling of surface roughness and resultant force in CNC turning of AISI H13 using optimized artificial neural networks',
          subtitle: 'Исследование по оптимизации ЧПУ-точения, опубликованное в журнале Jurnal Polimesin (SINTA 2).',
          coverLines: ['CNC', 'Turning', 'AISI H13', 'ANN'],
          topics: ['ЧПУ-обработка', 'Шероховатость', 'ИНС'],
          publisher: 'Jurnal Polimesin (SINTA 2)',
          chapter: 'Опубликованная статья',
          chapterTitle: 'Прогностическое моделирование ЧПУ-точения',
          excerpt:
            'Прогностическое моделирование шероховатости поверхности и результирующей силы резания при точении стали AISI H13 с использованием оптимизированных нейронных сетей.',
          extendedExcerpt: [
            'В данном исследовании проанализированы режимы резания (скорость резания, подача и глубина резания) при ЧПУ-точении закалённой инструментальной стали AISI H13.',
            'Оптимизированные архитектуры искусственных нейронных сетей (ИНС) обучены на экспериментальных замерах для надёжного прогнозирования чистоты поверхности и усилий резания.',
            'Статья опубликована в журнале Jurnal Polimesin (2026), аккредитованном на уровне SINTA 2.'
          ],
          takeaways: [
            'Связывает натурные замеры ЧПУ-резания с нейросетевой моделью прогнозирования.',
            'Оценивает точность расчёта как качества поверхности, так и силы резания.',
            'Помогает планировать технологические режимы для труднообрабатываемых сталей.'
          ]
        },
        'jrm-pca-kmeans-2025': {
          label: 'Научная статья',
          title:
            'Clustering-Based Analysis of Fuel Efficiency and Emissions in Automotive Data Using PCA and K-Means',
          subtitle: 'Исследование топливной экономичности и выбросов с помощью PCA и K-Means в Jurnal Rekayasa Mesin (SINTA 3).',
          coverLines: ['Fuel &', 'Emissions', 'PCA +', 'K-Means'],
          topics: ['Энергетика', 'PCA', 'K-Means'],
          publisher: 'Jurnal Rekayasa Mesin (SINTA 3)',
          chapter: 'Опубликованная статья',
          chapterTitle: 'Кластерный анализ эффективности и выбросов',
          excerpt:
            'Применение метода главных компонент (PCA) и кластеризации K-Means для выявления устойчивых режимов расхода топлива и выхлопных выбросов автомобилей.',
          extendedExcerpt: [
            'Многомерные характеристики транспортных средств и показатели выбросов обработаны методом PCA для выделения ключевых факторов дисперсии.',
            'Алгоритм K-Means группирует эксплуатационные профили в наглядные кластеры для сравнительного энергетического анализа.',
            'Опубликовано в журнале Jurnal Rekayasa Mesin (2025), аккредитация SINTA 3 (Kemendikbudristek).'
          ],
          takeaways: [
            'Снижение размерности с PCA сохраняет ключевые тепловые и топливные зависимости.',
            'Кластеризация без учителя сопоставляет баланс экономичности и экологичности.',
            'Воспроизводимый конвейер обработки данных полностью реализован на Python.'
          ]
        },
        'pertamina-rla-wtp': {
          label: 'Производственная стажировка',
          title: "Анализ распределения толщины стенок резервуаров для планирования последующего обследования на водоочистной установке (WTP)",
          subtitle: "Описательный анализ измерений толщины стенок резервуаров для планирования дальнейших проверок.",
          coverLines: ["Толщина", "стенок", "WTP"],
          topics: ["Распределение толщины", "УЗ-контроль", "Планирование"],
          publisher: 'PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan',
          chapter: 'Стажировка на предприятии',
          chapterTitle: "Распределение толщины и планирование проверок",
          excerpt: "Описательный анализ измерений толщины стенок резервуаров для планирования дальнейших проверок.",
          extendedExcerpt: ["Во время стажировки в PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan я проанализировал существующие записи ультразвуковых измерений толщины стенок двух резервуаров водоочистной установки (WTP). Исследование охватывало семь поясов стенок и вторичные данные одного периода обследования.", "Данные были сгруппированы по поясам и документированным точкам. Сопоставлены распределение толщины, разброс и охват измерениями, определены относительно тонкие и недокументированные позиции.", "Работа служит описательной основой планирования последующих проверок. Данных одного периода недостаточно для надёжной оценки скорости коррозии, остаточного ресурса или пригодности к эксплуатации."],
          takeaways: ["Оценить фактическое распределение и разброс толщины по поясам.", "Определить охват измерениями и недокументированные позиции.", "Предложить места повторных и дополнительных измерений."]
        },
        'umy-lab-assistant': {
          label: 'Академический опыт',
          title: 'Ассистент лаборатории: физика инженерной механики и материаловедение',
          subtitle:
            'Сопровождение студентов первого курса при проведении лабораторных опытов, измерений и подготовке отчётов по механике и структуре материалов.',
          coverLines: ['Механика', 'и', 'материалы', 'Лаб'],
          topics: ['Механика', 'Испытания стали', 'Наставничество'],
          publisher: 'Laboratorium Teknik Mesin, Universitas Muhammadiyah Yogyakarta',
          chapter: 'Академический опыт',
          chapterTitle: 'Лабораторное руководство и отчётность',
          excerpt:
            'Сопровождение студентов первого курса при проведении лабораторных опытов, измерений и подготовке отчётов по механике и структуре материалов.',
          extendedExcerpt: [
            'В роли ассистента-преподавателя я обучал первокурсников машиностроения методике экспериментов, работе с измерительными приборами и фиксации наблюдений. На практикуме по физике инженерной механики я помогал студентам наглядно освоить статику, равновесие сил и действие гравитации.',
            'На занятиях по структуре и свойствам материалов я объяснял методику измерения твёрдости стали, считывание показателей предела прочности (TS) и предела текучести (YS), а также наблюдение микроструктуры стали, помогал выявлять погрешности и оформлять итоговые отчёты.'
          ],
          takeaways: [
            'Обучал первокурсников точной работе с измерительными приборами и регламенту опытов.',
            'Помогал студентам освоить статику, равновесие сил и чтение диаграмм испытаний стали (TS и YS).',
            'Курировал обработку экспериментальных данных и написание лабораторных отчётов.'
          ]
        }
      }
    },
    certificates: {
      eyebrow: '04 · Официальные свидетельства и аккредитации',
      heading: 'Сертификаты и документы',
      lead: 'Подтверждённые языковые сертификаты, свидетельства научных семинаров, учебные удостоверения и документ о национальной аккредитации журнала.',
      officialTitleLabel: 'Официальное название',
      scoreLabel: 'Результат',
      certNoLabel: 'Номер документа',
      accreditationBadge: 'Аккредитация журнала',
      credentialBadge: 'Сертификат',
      modalNote: 'Подлинность документа отражена в портфолио. Официальные реквизиты приведены ниже.',
      modalPublicationLinkLabel: 'Открыть связанную публикацию Jurnal Rekayasa Mesin (PCA & K-Means)',
      openOriginalBtn: 'Открыть оригинал',
      openDocumentShort: 'Оригинал',
      zoomResetLabel: 'Сбросить масштаб',
      keyboardHint: 'Клавиши ← → или Esc',
      items: {
        'cert-toefl-2025': {
          displayTitle: 'Сертификат достижений TOEFL ITP',
          categoryLabel: 'Сертификат',
          ctaLabel: 'Открыть документ'
        },
        'cert-umy-grace-2025': {
          displayTitle: 'Семинар по научным публикациям и UMY Grace',
          categoryLabel: 'Сертификат',
          ctaLabel: 'Открыть документ'
        },
        'cert-materials-2024': {
          displayTitle: 'Структура и свойства материалов',
          categoryLabel: 'Сертификат',
          ctaLabel: 'Открыть документ'
        },
        'cert-udayana-2024': {
          displayTitle: 'Юбилейный вебинар промышленной инженерии',
          categoryLabel: 'Сертификат',
          ctaLabel: 'Открыть документ'
        },
        'cert-library-2023': {
          displayTitle: 'Обучение пользователей библиотеки',
          categoryLabel: 'Сертификат',
          ctaLabel: 'Открыть документ'
        },
        'cert-sinta3-2024': {
          displayTitle: 'Свидетельство аккредитации журнала (SINTA 3)',
          categoryLabel: 'Аккредитация журнала',
          ctaLabel: 'Смотреть аккредитацию'
        }
      }
    },
    gallery: {
      eyebrow: '05 · Фотографический архив',
      heading: 'Парящая стеклянная галерея',
      nowFront: 'Текущий стенд',
      stageEyebrow: 'Daffa Zain · Полевой и учебный архив',
      stageTitle: 'Мгновения под стеклом.',
      stageCaption:
        'Плавное движение вдоль скошенных 3D-стеклянных панелей. Нажмите на любую панель, чтобы открыть полную фотографию и описание.',
      inspectButton: 'Открыть фото целиком',
      previousButton: 'Предыдущее фото',
      nextButton: 'Следующее фото',
      locationLabel: 'Локация',
      categoryLabel: 'Категория',
      plates: [
        {
          id: 'gal-taipei-101',
          title: 'Ночь под Taipei 101',
          metaType: 'location',
          meta: 'Taipei 101, Taipei, Taiwan',
          description:
            'Чёрно-белый портрет, снятый ночью у подножия Taipei 101. Свет башни и улицы подчёркивает силуэт и архитектурные линии вокруг.'
        },
        {
          id: 'gal-bitoujiao-coast',
          title: 'С друзьями на побережье Bitoujiao',
          metaType: 'location',
          meta: 'Bitoujiao, New Taipei City, Taiwan',
          description:
            'Совместный снимок с друзьями в Bitoujiao на фоне океана и прибрежных склонов.'
        },
        {
          id: 'gal-mirror-portrait',
          title: 'Портрет в зеркале',
          metaType: 'category',
          meta: 'Персональный портрет',
          description:
            'Портрет через отражение в зеркале в чёрной рубашке при тёплом освещении. Линии света на стене и изгиб зеркала обрамляют кадр.'
        },
        {
          id: 'gal-pertamina-internship',
          title: 'Стажировка в Pertamina',
          metaType: 'category',
          meta: 'Производственный опыт',
          description:
            'Снимок перед проектным офисом Pertamina на фоне промышленных установок. На стажировке в Refinery Unit V Balikpapan я выполнял оценку остаточного ресурса оборудования и отмечал его расположение на планах зон Water Treatment Plant и котельной.'
        },
        {
          id: 'gal-formosa-museum',
          title: 'Изучая историю Formosa',
          metaType: 'location',
          meta: 'Formosa Plastics Group Museum, Chang Gung University, Taiwan',
          description:
            'В университетском музее Chang Gung University представлена экспозиция об истории и развитии Formosa Plastics Group. На снимке виден один из стендов: панорама промышленных объектов на закате, составленная из ряда настенных панелей.'
        },
        {
          id: 'gal-polymer-lab-cgu',
          title: 'Лаборатория полимеров CGU',
          metaType: 'location',
          meta: 'Polymer Laboratory, Chang Gung University, Taiwan',
          description:
            'Интерьер лаборатории полимеров в Chang Gung University. Рабочие столы, ряды склянок и приборы передают рабочую атмосферу во время семестрового обмена.'
        },
        ...FAMILY_GALLERY_LOCALIZATIONS["ru"]
      ]
    },
    journal: {
      eyebrow: '06 · Инженерные и полевые заметки',
      heading: 'Полевой журнал',
      searchPlaceholder: 'Поиск эссе, CAD-заметок или тем...',
      emptyText: 'По выбранному фильтру записей не найдено.',
      resetFilters: 'Сбросить фильтр',
      topics: {
        All: 'Все',
        Behavior: 'Поведение',
        Work: 'Практика',
        Attention: 'Фокус',
        Time: 'Время',
        Berkshire: 'Berkshire'
      },
      berkshireUi: {
        archiveCountNote: '48 ежегодных писем акционерам · 2024–1977',
        showAllLetters: 'Показать все 48 писем Berkshire (1977–2024)',
        collapseLetters: 'Свернуть до свежих выпусков',
        authorAttribution: 'Уоррен Э. Баффет · Председатель',
        fiscalYearPrefix: 'Фин. год',
        publishedLabel: 'Подписано и опубликовано',
        originalSourceBtn: 'Официальный источник',
        downloadPdfBtn: 'Официальный PDF',
        previousLetterBtn: 'Более раннее письмо',
        nextLetterBtn: 'Более позднее письмо',
        textSizeLabel: 'Шрифт',
        readingProgressLabel: 'Прогресс чтения',
        analyzeWithGeminiBtn: 'Анализ через Gemini',
        analyzingWithGemini: 'Анализ официального документа через Gemini...',
        translatingWithGemini: 'Перевод через Gemini...',
        cachedLabel: 'В кэше',
        permissionBadgeDigest:
          'Охраняется авторским правом · Независимый аналитический обзор и проверенные данные',
        permissionBadgeAuthorized: 'Авторизованное полное издание',
        verifiedMetricsHeading: 'Проверенные ключевые показатели отчёта',
        decadeLabels: {
          all: 'Все (48)',
          '2020s': '2020–2024',
          '2010s': '2010–2019',
          '2000s': '2000–2009',
          '1990s': '1990–1999',
          '1970s-80s': '1977–1989'
        }
      },
      essays: {
        'architecture-of-unclaimed-time': {
          title: 'Тепловые границы и неторопливые испытания',
          date: 'Ноябрь 2026',
          readTime: '6 мин чтения',
          summary:
            'Почему глубокое понимание тепловых процессов рождается при дисциплинированной стационарной проверке, а не при спешке.',
          pullQuote: 'Пропущенное сегодня граничное условие завтра возвращается отказом конструкции.',
          body: [
            'В сборках CAD и тепловых моделях надёжные решения редко возникают из поспешного подбора коэффициентов.',
            'Проверка установившегося энергетического баланса, аккуратный учёт потерь в окружающую среду и расчёт запаса прочности обеспечивают долговечность оборудования.',
            'Инженерная ясность начинается с уважения к физическим законам до написания финального отчёта.'
          ]
        },
        'friction-as-a-design-ally': {
          title: 'Механическое трение как союзник конструктора',
          date: 'Октябрь 2026',
          readTime: '5 мин чтения',
          summary:
            'От демпфированных шарниров до утяжелённых рукояток: выверенное сопротивление делает управление человеком точнее.',
          pullQuote: 'Нулевое трение порождает небрежность; калиброванное демпфирование даёт точность.',
          body: [
            'Будь то трещотка микрометра или пространственный 3D-интерфейс, тактильный отклик превращает догадку в уверенное действие.',
            'Физическая интуиция так же важна в современных программах, как и на участке станков с ЧПУ.'
          ]
        },
        'against-performative-output': {
          title: 'Дисциплина допусков в прототипах для ЧПУ',
          date: 'Сентябрь 2026',
          readTime: '7 мин чтения',
          summary:
            'Выбор реалистичных посадок по ISO, технологических фасок и выходов инструмента вместо хрупкой идеальной геометрии.',
          pullQuote: 'Идеальный CAD-рендер, который невозможно отфрезеровать, остаётся незавершённым наброском.',
          body: [
            'Острые внутренние углы красиво выглядят на экране, но останавливают концевую фрезу на реальном 3-осевом центре.',
            'Учёт радиуса фрезы, размерных цепей и измерительных баз позволяет собирать детали без доработки с первого раза.'
          ]
        },
        'grammar-of-attention': {
          title: 'Грамматика ясной расчётной схемы сил',
          date: 'Август 2026',
          readTime: '4 мин чтения',
          summary:
            'Как однозначные векторы нагрузок упрощают и командную проверку чертежей, и постановку задач прочности МКЭ.',
          pullQuote: 'Когда назван каждый путь передачи силы, половина задачи оптимизации решена.',
          body: [
            'Лучшая согласованность команды начинается с аккуратного эскиза опор, реакций подшипников и изгибающих моментов на чистом листе.',
            'Общая визуальная ясность экономит недели ошибочных расчётных итераций.'
          ]
        },
        'typewriters-and-second-drafts': {
          title: 'От классических чертежей к цифровым двойникам',
          date: 'Июль 2026',
          readTime: '5 мин чтения',
          summary:
            'Соединение классических стандартов машиностроительного черчения с интерактивной 3D-визуализацией Three.js.',
          pullQuote: 'Классическое черчение научило пропорции; WebGL привёл эти сечения в движение.',
          body: [
            'Каждый машиностроительный чертёж хранит вековую культуру точности: толщину линий, виды проекций и выноски.',
            'Перенос этой дисциплины в веб-пространство даёт редкую ясность и визуальное равновесие.'
          ]
        }
      }
    },
    map: {
      eyebrow: '07 · Регионы присутствия',
      heading: 'Карта основных регионов',
      baseBadge: 'Общие регионы',
      addressHeading: 'Location',
      address1Label: 'Адрес 1',
      address1Value: 'Cilacap, Центральная Ява, Индонезия',
      address2Label: 'Адрес 2',
      address2Value: 'Особый регион Джокьякарта, Индонезия',
      openGoogleMaps: 'Открыть в Google Картах',
      recenterMap: 'Показать оба региона',
      cilacapTooltip: 'Cilacap, Центральная Ява, Индонезия',
      yogyakartaTooltip: 'Особый регион Джокьякарта, Индонезия'
    },
    contact: {
      eyebrow: '08 · Профессиональные ссылки и связь',
      heading: 'Связаться или начать проект.',
      lead: 'Открыт к предложениям о работе в инженерии, совместным техническим проектам и профессиональным контактам.',
      professionalLinksLabel: 'Профили и резюме (CV)',
      collabEyebrow: 'Направления сотрудничества',
      collabTracks: [
        { id: 'cad', label: 'Производство и CAD', scope: 'Моделирование в SolidWorks и чертежи' },
        { id: 'sim', label: 'Трубопроводы и энергетика', scope: 'Гидросистемы, теплотехника и CAE' },
        { id: 'web', label: 'Учебные веб-сервисы', scope: 'Интерактивный веб и образовательные инструменты' },
        { id: 'research', label: 'Исследования и данные', scope: 'Эксперименты и прогнозное моделирование' }
      ],
      directEmailLabel: 'Эл. почта',
      directPhoneLabel: 'WhatsApp',
      directHint: 'Нажмите для черновика · Удерживайте для копирования',
      emailCopied: 'Почта скопирована',
      phoneCopied: 'Номер скопирован',
      copyFailed: 'Автокопирование заблокировано; текст выделен для ручного копирования',
      directEmailSubject: 'Обращение через портфолио',
      directEmailBody:
        'Здравствуйте, Daffa Zain!\n\nМеня зовут [Имя]. Я ознакомился с вашим портфолио и хотел бы связаться с вами по поводу [Тема].\n\nБлагодарю за уделённое время.\n\nС уважением,\n[Имя]',
      directWhatsappBody:
        'Здравствуйте, Daffa Zain! Меня зовут [Имя]. Хотел бы обсудить [Тема]. Спасибо за уделённое время.',
      socialLabels: {
        whatsapp: 'WhatsApp',
        github: 'GitHub',
        orcid: 'ORCID',
        linkedin: 'LinkedIn',
        instagram: 'Instagram'
      },
      viewCv: 'Смотреть CV',
      sheetTitle: 'Бланк обращения и сотрудничества',
      nameLabel: 'Ваше имя',
      namePlaceholder: 'Алексей Соколов',
      emailLabel: 'Email для ответа',
      optionalBadge: 'Необязательно',
      countryLabel: 'Страна / регион',
      countryPlaceholder: 'Выберите страну...',
      countrySearchPlaceholder: 'Поиск страны...',
      countryNoMatch: 'Подходящая страна не найдена',
      templateAutoIdBadge: 'Приветствие и подпись: Bahasa Indonesia',
      templateAutoEnBadge: 'Приветствие и подпись: English',
      topicLabel: 'Тема',
      messageLabel: 'Сообщение',
      messageHelper: 'Напишите суть обращения. Приветствие и подпись добавятся автоматически.',
      messagePlaceholder: 'По вопросу сотрудничества в проектировании, анализе трубопроводов или трудоустройства...',
      avgReply: 'Черновик в браузере · Проверьте перед отправкой',
      submitLabel: 'Подготовить письмо',
      previewEyebrow: 'Редактируемый черновик готов',
      previewHeading: 'Проверьте и отправьте сообщение',
      previewEmailTab: 'Черновик Email',
      previewWhatsappTab: 'Черновик WhatsApp',
      previewSubjectLabel: 'Тема письма',
      previewEmailBodyLabel: 'Текст письма',
      previewWhatsappBodyLabel: 'Сообщение WhatsApp',
      openEmailApp: 'Открыть почту',
      openWhatsAppApp: 'Открыть WhatsApp',
      editForm: 'Изменить данные',
      validationName: 'Введите ваше имя (минимум 2 символа).',
      validationEmail: 'Введите корректный адрес электронной почты.',
      validationCountry: 'Выберите вашу страну или регион.',
      validationMessage: 'Напишите текст сообщения (минимум 12 символов).',
      templates: {
        emailGreeting: 'Здравствуйте, Daffa Zain!',
        emailIntroPrefix: 'Меня зовут ',
        emailIntroSuffix: '.',
        emailClosingThanks: 'Благодарю за ваше время.',
        emailSignOff: 'С уважением,',
        replyEmailPrefix: 'Email для ответа: ',
        whatsappGreetingPrefix: 'Здравствуйте, Daffa Zain, меня зовут ',
        whatsappGreetingSuffix: '.',
        whatsappClosingThanks: 'Спасибо за уделённое время.'
      },
      topics: [
        'Вакансия и карьера в инженерии',
        'Проект по производству и трубопроводам',
        'Научное сотрудничество',
        'Общий вопрос'
      ]
    },
    cv: {
      eyebrow: 'Curriculum Vitae · Автосинхронизация с данными портфолио',
      roleSubtitle: 'Бакалавр машиностроения (студент)',
      addressValue:
        'Jalan Kedung Borang RT03/RW03, Dusun Sidamulya, Desa Binangun, Bantarsari, Cilacap, Jawa Tengah 53258',
      backToPortfolio: 'Назад в портфолио',
      downloadPdf: 'Скачать PDF',
      generatingPdf: 'Формирование PDF...',
      templateLabel: 'Шаблон CV',
      templates: {
        harvard: {
          name: 'Harvard Classic',
          subtitle: 'Центрированная антиква · Образование вначале · Краткие тезисы'
        },
        columbia: {
          name: 'Columbia Professional',
          subtitle: 'Выравнивание влево · Опыт вначале · Чёткая иерархия'
        },
        calpoly: {
          name: 'Cal Poly Engineering',
          subtitle: 'Инженерный стиль · Навыки вначале · Акцент на публикациях'
        },
        editorial: {
          name: 'Editorial ATS',
          subtitle: 'Современный веб-ATS · Акценты цвета вермильон и графит'
        }
      },
      portfolioLinkLabel: 'Портфолио',
      emailLabel: 'Эл. почта',
      linkedinLabel: 'LinkedIn',
      githubLabel: 'GitHub',
      orcidLabel: 'ORCID',
      sections: {
        summary: 'Профессиональный профиль',
        education: 'Образование',
        experience: 'Опыт работы',
        engineeringExperience: 'Инженерный опыт',
        publications: 'Исследования и публикации',
        technicalSkills: 'Технические навыки',
        skillsAndCerts: 'Технические навыки, сертификаты и языки',
        certsAndLanguages: 'Сертификаты и языки'
      },
      summaryText:
        'Студент машиностроительного факультета Universitas Muhammadiyah Yogyakarta с опытом производственной стажировки на НПЗ PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan. Выполнял оценку остаточного ресурса оборудования (RLA) и разрабатывал схемы расположения обследованных установок на участках Water Treatment Plant и котельной (boiler). В качестве ассистента преподавателя вёл лабораторные занятия, обучая студентов проведению измерений и интерпретации результатов экспериментов. Участвовал в исследованиях по ЧПУ-обработке, опубликованных в научном журнале, и прошёл семестровую программу обмена в Chang Gung University на Тайване. Специализируется на производстве, трубопроводных системах и энергетике, также имеет опыт разработки веб-сайтов для поддержки обучения.',
      experience: [
        {
          role: 'Инженер-стажёр: оценка остаточного ресурса оборудования (RLA WTP 1 & 2)',
          organization: 'PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan',
          period: 'Производственная стажировка',
          location: 'Баликпапан, Индонезия',
          details:
            'Выполнил оценку остаточного ресурса (RLA) выбранного оборудования на участках WTP 1 и WTP 2, нанёс позиции оборудования на схемы участков и разработал легенду условных обозначений.',
          bullets: [
            'Проведена оценка остаточного ресурса (RLA) для выбранного оборудования НПЗ на участках WTP 1 и WTP 2.',
            'Составлены планировочные схемы участков WTP 1 и WTP 2 с указанием мест расположения обследованных единиц.',
            'Подготовлена подробная легенда маркеров оборудования для наглядной инженерной документации.'
          ]
        },
        {
          role: 'Ассистент лаборатории: физика инженерной механики и материаловедение',
          organization: 'Laboratorium Teknik Mesin, Universitas Muhammadiyah Yogyakarta',
          period: 'Академический опыт',
          location: 'Джокьякарта, Индонезия',
          details:
            'Руководство лабораторными работами первокурсников: освоение измерительных приборов, статика, равновесие сил, гравитация, твёрдость стали, чтение предела прочности (TS) и текучести (YS), микроструктура и подготовка отчётов.',
          bullets: [
            'Обучал студентов первого курса работе с измерительным оборудованием и точному выполнению лабораторных методик.',
            'Разбирал со студентами статику, равновесие сил, испытания твёрдости стали, чтение TS и YS и наблюдение микроструктуры.',
            'Помогал выявлять методические ошибки на занятиях, обрабатывать экспериментальные данные и оформлять отчёты.'
          ]
        }
      ],
      viewPublicationLabel: 'Открыть статью',
      accreditationDocLabel: 'Аккредитация журнала',
      sinta2AccreditationLabel: 'Аккредитованный журнал SINTA 2',
      technicalSkillsLabel: 'Технические навыки',
      certificationsLabel: 'Сертификаты',
      languagesLabel: 'Языки',
      languagesValue: 'Индонезийский (родной), Английский (средний, TOEFL ITP 527)'
    },
    footer: {
      newsletterLabel: 'инженерные заметки и обновления исследований',
      statusLabel: 'открыт к инженерным проектам и профессиональному сотрудничеству',
      privacy: 'конфиденциальность',
      terms: 'условия',
      sayHi: 'связаться',
      credit: 'MECHANICAL ENGINEERING'
    }
  }
};
