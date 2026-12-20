export type LanguageMode = 'en' | 'ja';

type PreserveUnion =
  | 'motion'
  | 'a11y'
  | 'tokens'
  | 'swiss'
  | 'transit'
  | 'fintech'
  | 'portal'
  | 'top'
  | 'doors'
  | 'experience'
  | 'contact'
  | 'work';

type WidenLiterals<T> = T extends PreserveUnion
  ? T
  : T extends string
  ? string
  : T extends number
  ? number
  : T extends boolean
  ? boolean
  : T extends readonly (infer U)[]
  ? readonly WidenLiterals<U>[]
  : T extends object
  ? { readonly [K in keyof T]: WidenLiterals<T[K]> }
  : T;

const enTranslations = {
    intro: {
      serialLabel: 'ID-2026-DA-UX',
      licenseTitle: 'DESIGNER CREDENTIAL',
      licenseSubtitle: 'SRM AP · IIT JODHPUR',
      stamp: 'DA',
      designerPass: 'PRODUCT & UI/UX PASS',
      name: 'Datta Ayyagari',
      role: 'UI/UX · DATA · AI',
      location: 'Andhra Pradesh, India',
      specialtyLabel: 'ACADEMICS',
      specialtyValue: 'SRM AP · IIT JODHPUR',
      yearLabel: 'COHORT',
      yearValue: '2025 — 2029',
      availableStatus: 'AVAILABLE FOR INTERNSHIPS',
      pullUnlock: 'Pull down to enter',
      idleHint: 'Drag, click back for QR, or skip',
      bottomPill: 'Pull down or click to enter',
      skipBtn: 'Enter Portfolio',
      enterPortfolio: 'Enter Portfolio',
      badgeSubtitle: 'UI/UX · DATA · AI ENGINEER',
      pullThresholdHint: 'PULL BADGE DOWN OR PRESS ENTER',
    },
    nav: {
      name: 'Datta Ayyagari',
      available: 'Open to AI / Data / UI-UX internships',
      replayId: 'Replay ID',
      replayIdAria: 'Replay ID card intro',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
      locationShort: 'Andhra Pradesh, India',
      links: {
        work: 'Work',
        about: 'About',
        contact: 'Contact',
      },
    },
    hero: {
      heading: 'DATTA AYYAGARI',
      indexNum: '01',
    },
    desktop: {
      hintTooltip: 'Click to open · Drag to move',
      folders: {
        projects: 'Projects',
        about: 'About',
        contact: 'Contact',
      },
    },
    aboutSection: {
      num: '02',
      eyebrow: 'ABOUT',
      title: 'Engineering Clarity',
      leadSentence1:
        'I study Computer Science (AI & ML) at SRM University AP alongside Applied Artificial Intelligence & Data Science at IIT Jodhpur.',
      leadSentence2:
        'I design and ship data-dense products uniting Figma interface precision, FastAPI/PostgreSQL systems, and quantitative clarity.',
      metaLabels: {
        name: 'Name',
        focus: 'Focus',
        whatIDo: 'What I do',
        openTo: 'Open to',
      },
      metaValues: {
        name: 'Datta Ayyagari (He/Him)',
        whatIDo: 'UI/UX Systems, AI & FinTech',
        openTo: 'UI/UX · Data Analyst · AI Intern',
      },
    },
    workSection: {
      num: '03',
      eyebrow: 'SELECTED WORK',
      title: 'Featured Builds',
      filterAll: 'All',
      clearFilter: 'Clear Filter',
      caseStudyBtn: 'Case Study',
      liveBtn: 'Live',
      problemLabel: 'PROBLEM',
      decisionLabel: 'DECISION',
      outcomeLabel: 'OUTCOME',
      backToProjects: 'Close',
      modalTitle: 'Case Study Breakdown',
    },
    doorsSection: {
      eyebrow: 'INTERACTIVE ARCHIVE',
      heading: 'Magic happens behind the doors',
      clickToEnter: 'Click to enter',
      backToDoors: 'Back to the doors',
      enteringHint: 'Opening studio...',
      subline: 'Hover a door to preview, click to enter.',
      viewProjectsBtn: 'View projects →',
      disciplines: {
        web: {
          nameplate: 'WEB DEVELOPER',
          subtitle: 'Full-Stack Financial Telemetry & Spatial Web Architecture',
          bullets: [
            'The Investment Case — SEC EDGAR XBRL & FastAPI 3-statement DCF terminal',
            'Krishna Corridor — Real-time DAA routing across 18 hubs & 7 algorithms',
            'React, TypeScript, Tailwind CSS & PostgreSQL production stacks',
            'CSP-hardened same-tab architecture with zero runtime bloat',
            'Modular component design built for speed and data clarity',
          ],
          workspaceTag: 'DISCIPLINE 01 // WEB SYSTEMS',
          workspaceHeadline: 'Full-Stack Web Systems Built for Speed & Quantitative Clarity',
          workspaceLead:
            'Production React, TypeScript, and FastAPI systems shipping live financial valuation terminals and algorithmic transit visualizations.',
          primaryBuildLabel: 'LIVE WEB SYSTEMS',
          stackLabel: 'PRODUCTION ARCHITECTURE',
          stackSummary: 'React 18 · TypeScript · Tailwind CSS · FastAPI · PostgreSQL · SQLAlchemy',
          githubCta: 'Explore Source on GitHub',
        },
        app: {
          nameplate: 'APP DEVELOPER',
          subtitle: 'Dual-Degree CSE & Applied AI Application Engineering',
          bullets: [
            'B.Tech CSE (AI & ML) at SRM University AP (Sep 2025 – Mar 2029)',
            'BS/BSE Applied AI & Data Science at IIT Jodhpur (Jun 2025 – May 2029)',
            'Python, FastAPI, PostgreSQL & graph optimization engines',
            'Krishna Corridor multi-algorithm dispatch & benchmark application',
            'Clean API contracts connecting quantitative backends to responsive UI',
          ],
          workspaceTag: 'DISCIPLINE 02 // APPLICATION ENGINEERING',
          workspaceHeadline: 'Dual-Degree Applied AI, Algorithms & Interactive Applications',
          workspaceLead:
            'Combining algorithmic rigor from SRM University AP and statistical systems modeling from IIT Jodhpur into reliable end-to-end applications.',
          eduHeading: 'DUAL-DEGREE FOUNDATION',
          stackHeading: 'APPLICATION & DATA STACK',
          linksHeading: 'LAUNCH APPLICATIONS & CODE',
          openGitHub: 'Open GitHub Profile',
        },
        uiux: {
          nameplate: 'UI/UX DESIGNER',
          subtitle: 'Swiss Typographic Hierarchy, Figma Systems & Motion Craft',
          bullets: [
            'SRM Student Portal 1-screen morning brief card redesign in Figma',
            'High-contrast editorial design tokens paired with micro-interaction systems',
            'Gemini Enterprise Agent Ready (GEAR) Google Developer credential',
            '6 verified certifications across AI agents, research & frontend engineering',
            'Accessible bilingual EN | JA workflows with reduced-motion fidelity',
          ],
          workspaceTag: 'DISCIPLINE 03 // UI/UX DESIGN & SYSTEMS',
          workspaceHeadline: 'Editorial Interfaces, Design Systems & Verified Credentials',
          workspaceLead:
            'Crafting crisp typographic hierarchy, tokenized Figma components, and purposeful motion choreography with verifiable technical rigor.',
          craftCardTitle: 'Design Systems & 3D/Motion Craft',
          craftCardBody:
            'Unifying Swiss grid discipline, tactile spring states, and clear information hierarchy from Figma exploration through production TypeScript components.',
          openUiLabBtn: 'Open Interactive UI Lab',
          openFigmaBtn: 'View Figma Profile',
          certsHeading: 'VERIFIED CERTIFICATIONS (ALL 6)',
          verifyBtn: 'Verify',
        },
        graphic: {
          nameplate: 'GRAPHIC DESIGNER',
          subtitle: 'Editorial Typography, Poster Grids & Visual Identity Systems',
          bullets: [
            'High-impact display typography pairing Archivo 900 with Bodoni Moda italic',
            'Disciplined `#F6F7F4` chalk paper canvas, `#111111` ink & `#6E6E6A` slate',
            'Asymmetric Swiss poster compositions & modular visual storytelling',
            'Technical diagram clarity for complex quantitative & transit narratives',
            'Consistent art direction across interactive web, ID passes & case studies',
          ],
          workspaceTag: 'DISCIPLINE 04 // GRAPHIC & EDITORIAL DIRECTION',
          workspaceHeadline: 'Editorial Poster Geometry, Ink Contrast & Brand Systems',
          workspaceLead:
            'Every pixel adheres to disciplined print-inspired grid ratios, unmistakable ink contrast, and sharp monochrome focal points.',
          specimenHeading: 'TYPOGRAPHY & PALETTE SPECIMEN',
          specimenQuote: 'Clarity through restraint, sharp ink weight, and decisive editorial space.',
          channelsHeading: 'CURATED SHOWCASE & DIRECT CONTACT',
          copyEmailBtn: 'Copy Email',
          copiedEmail: 'Copied',
          mailBtn: 'Open Mail Client',
        },
      },
    },
    toolkitSection: {
      num: '04',
      eyebrow: 'TOOLKIT',
      title: 'Design & Engineering Stack',
      hint: 'Click any chip to filter Selected Work',
    },
    experienceSection: {
      num: '05',
      eyebrow: 'EXPERIENCE & EDUCATION',
      title: 'Academic & Builder Path',
      expandHint: 'Click row to expand',
    },
    certsSection: {
      num: '06',
      eyebrow: 'CERTIFICATIONS',
      title: 'Verified Credentials',
      verifyBtn: 'Verify',
    },
    nihongoSection: {
      num: '07',
      stripLabel: 'Nihongo - Learning - Goal: Japan',
      stripAction: 'Open Track',
      modalEyebrow: 'JAPANESE LANGUAGE TRACK',
      modalTitle: 'Japanese & Cross-Cultural Craft',
      modalGoal: 'Goal: Collaborative Product & AI Engineering in Japan',
      modalNotes: [
        'Building reading and listening fluency alongside dual computer science degrees.',
        'Studying Japanese editorial typography spacing and disciplined minimalist interfaces.',
        'Full bilingual UI support engineered via the EN | JA switch in the header.',
      ],
    },
    footerSection: {
      num: '08',
      eyebrow: 'CONTACT',
      hugeCta: "LET'S TALK",
      copyEmail: 'Copy Email',
      copiedEmail: 'Copied',
      openMail: 'Open Mail',
      resumeBtn: 'Resume',
      marqueeText: 'DATTA AYYAGARI — UI/UX · DATA ANALYST · AI BUILDER — ',
      copyright: '© 2026 DATTA AYYAGARI',
    },
    dock: {
      ariaLabel: 'Application Dock',
      closeWindow: 'Close window',
      minimizeWindow: 'Minimize window',
      maximizeWindow: 'Toggle maximize',
      openLiveSameTab: 'Open Live',
      liveShort: 'Live',
      escHint: 'ESC',
      apps: {
        projects: { label: 'Projects', title: 'Selected Builds // Live Systems' },
        figma: { label: 'UI Lab', title: 'UI Engineering Workbench' },
        linkedin: { label: 'LinkedIn', title: 'LinkedIn // Network & Credentials' },
        github: { label: 'GitHub', title: 'GitHub // Repositories & Architecture' },
        resume: { label: 'Resume', title: 'Curriculum Vitae & Certifications' },
        about_txt: { label: 'About', title: 'Profile // Education & Craft' },
        contact: { label: 'Contact', title: 'Contact // Direct Channels' },
        nihongo: { label: 'Nihongo', title: 'Japanese Learning Track' },
      },
    },
    apps: {
      projects: {
        launchBtn: 'Launch Live',
        architectureHeading: 'KEY CAPABILITIES',
        stackHeading: 'TECHNICAL STACK',
      },
      uiLab: {
        tabMotion: 'Motion Principles (10)',
        tabEffects: 'Visual Effects (10)',
        tabTokens: 'Tokens & Figma',
        modeSandbox: 'Design Workbench',
        modeEmbed: 'Figma Embed',
        openFigmaBtn: 'Open Figma',
        tokensHeading: 'SYSTEM COLOR TOKENS',
        copied: 'Copied',
        shapeHeading: 'SHAPE DISCIPLINE & PRESS STATES',
        shapeNote: 'Sharp architectural tags (2px) paired with tactile pill actions.',
        tactileLabel: 'Tactile Spring (0.97x)',
        enabled: 'ON',
        muted: 'OFF',
        segments: [
          { id: 'tokens', label: 'Tokens' },
          { id: 'motion', label: 'Motion' },
          { id: 'a11y', label: 'Contrast' },
        ] as const,
        btnPrimary: 'Primary Action',
        btnSecondary: 'Sharp Tag Action',
        btnLive: 'Live Status Cue',
        embedHint: 'Sandboxed frame restricted strictly to figma.com origin.',
        motionCards: [
          { id: 'm01', num: '01', title: 'Squash & Stretch', hint: 'Hold button to compress & rebound' },
          { id: 'm02', num: '02', title: 'Anticipation / Wind-up', hint: 'Click folder for 90ms wind-up launch' },
          { id: 'm03', num: '03', title: 'Staging the Focus', hint: 'Click to isolate center & dim backdrop' },
          { id: 'm04', num: '04', title: 'Pose to Pose', hint: 'Click to snap Rest -> Hover -> Active' },
          { id: 'm05', num: '05', title: 'Follow Through', hint: 'Click to launch with 45ms badge lag' },
          { id: 'm06', num: '06', title: 'Slow In, Slow Out', hint: 'Click to race Linear vs Asymmetric' },
          { id: 'm07', num: '07', title: 'Moving in Arcs', hint: 'Click to fire curved parabolic flight' },
          { id: 'm08', num: '08', title: 'Secondary Action', hint: 'Hover or click for ring pulse + tilt' },
          { id: 'm09', num: '09', title: 'Snappy Timing', hint: 'Click for 150ms zero-lag micro switch' },
          { id: 'm10', num: '10', title: 'Exaggerated Feedback', hint: 'Click to pop 1.14x overshoot check' },
        ],
        effectCards: [
          { id: 'v01', num: '01', title: 'Liquid Distortion', hint: 'Move cursor to ripple liquid surface' },
          { id: 'v02', num: '02', title: 'Record Wall', hint: 'Hover project sleeves to fan & lift' },
          { id: 'v03', num: '03', title: 'Particle Morph', hint: 'Click to morph Circle -> Grid -> DA' },
          { id: 'v04', num: '04', title: 'Dot Matrix Reveal', hint: 'Click to replay Hero radial wave' },
          { id: 'v05', num: '05', title: 'Floral Scramble', hint: 'Hover petals to scatter & reassemble' },
          { id: 'v06', num: '06', title: 'Rift Transition', hint: 'Hover or click to part seam preview' },
          { id: 'v07', num: '07', title: 'Grid Collage', hint: 'Click to reorder asymmetric mosaic' },
          { id: 'v08', num: '08', title: 'Warped Grid', hint: 'Move cursor to bend & glow grid' },
          { id: 'v09', num: '09', title: 'Book Flip', hint: 'Click sheet for 3D -180deg flip' },
          { id: 'v10', num: '10', title: 'Walkthrough Zoom', hint: 'Drag slider for Z-plane depth glide' },
        ],
        demoActionTrigger: 'Trigger',
        demoLinear: 'Linear',
        demoAsymmetric: 'Ease Out',
        demoZoomLabel: 'Depth',
      },
      linkedin: {
        openBtn: 'Open LinkedIn',
        followersPill: 'followers',
        connectionsPill: 'connections',
        openToWorkPill: 'Open to UI/UX · AI · Data Internships',
        educationHeading: 'EDUCATION',
        highlightsHeading: 'FEATURED WORK',
        certsHeading: 'CREDENTIALS & CERTIFICATIONS',
      },
      github: {
        openBtn: 'Open GitHub',
        reposHeading: 'SHIPPED SYSTEMS',
        languagesHeading: 'PRIMARY LANGUAGES',
        launchBuildBtn: 'Open Live App',
      },
      resume: {
        replayIdBtn: 'Replay ID Card',
        savePdfBtn: 'Print / PDF',
        copyEmailBtn: 'Copy Email',
        copiedEmail: 'Copied',
        educationHeading: 'DUAL-TRACK EDUCATION',
        projectsHeading: 'LIVE PRODUCTION BUILDS',
        certsHeading: 'VERIFIED CERTIFICATIONS',
        verifyBtn: 'Verify',
      },
      about: {
        educationHeading: 'DUAL-DEGREE PATH',
        focusHeading: 'INTERACTIVE FOCUS',
        stackHeading: 'CORE TOOLKIT',
      },
      contact: {
        emailLabel: 'DIRECT EMAIL',
        copyBtn: 'Copy Email',
        copiedBtn: 'Copied to Clipboard',
        mailAppBtn: 'Open Mail Client',
        channelsHeading: 'VERIFIED PLATFORMS',
        platformOpen: 'Open',
        reachOutBtn: 'Reach Out Form',
        reachOut: {
          specNo: 'SPEC // PRTF-09',
          eyebrow: 'REACH OUT // DIRECT DISPATCH',
          heading: 'Reach Out',
          subheading:
            'Select how we crossed paths and what we can build together — sent straight to my inbox.',
          subjectLabel: 'SUBJECT',
          referrerGreetingPrefix: 'Looks like you arrived from ',
          referrerGreetingSuffix: ' — pre-selected below',
          sourceQuestion: 'How did you find me?',
          purposeQuestion: 'What are you looking for?',
          sources: [
            { value: 'LinkedIn', label: 'LinkedIn' },
            { value: 'GitHub', label: 'GitHub' },
            { value: 'Figma', label: 'Figma' },
            { value: 'Referral', label: 'Referral' },
            { value: 'Search', label: 'Search' },
            { value: 'Other', label: 'Other' },
          ],
          purposes: [
            { value: 'Internship / Role', label: 'Internship / Role' },
            { value: 'Freelance Project', label: 'Freelance Project' },
            { value: 'UI/UX Design', label: 'UI/UX Design' },
            { value: 'Collaboration', label: 'Collaboration' },
            { value: 'Just saying hi', label: 'Just saying hi' },
          ],
          nameLabel: 'Name',
          namePlaceholder: 'Your full name',
          emailLabel: 'Email',
          emailPlaceholder: 'you@company.com',
          messageLabel: 'Message',
          messagePlaceholder: 'Share timeline, role scope, project context, or links...',
          requiredTag: 'REQUIRED',
          submitBtn: 'Send Inquiry',
          sendingBtn: 'Sending...',
          successTitle: 'Dispatch received.',
          successBody:
            'Thanks for reaching out — your inquiry has been delivered and I will reply via email soon.',
          sendAnotherBtn: 'Send another note',
          errNameRequired: 'Please enter your name.',
          errEmailRequired: 'Please enter a valid email address.',
          errMessageRequired: 'Please enter a short message.',
          errMissingKey:
            'Form key is not configured in environment (VITE_WEB3FORMS_KEY). Use direct email below.',
          errSubmitFailed: 'Unable to send right now. Please retry or use direct email.',
        },
      },
    },
    headerExt: {
      menuBtn: 'MENU',
      closeBtn: 'CLOSE',
      localTime: 'Local time',
      pullCordAria: 'Toggle Studio Dark Mode (pull or click cord)',
      hireMe: 'HIRE ME',
      backToTop: 'Back to top',
      navHome: 'Home',
      navWeb: 'Web Development',
      navApp: 'App Development',
      navUiUx: 'UI/UX Design',
      navGraphic: 'Graphic Design',
      navStory: 'My story',
      navContact: 'Contact',
      navWork: 'Work',
      resumeBtn: 'Résumé',
    },
    heroExt: {
      hiLine: "Hi, I'm Datta.",
      iAmALine: 'I am a',
      flipbookRoles: [
        'Web Developer',
        'App Developer',
        'UI/UX Designer',
        'Graphic Designer',
        'AI & Data Builder',
      ],
      ctaHire: 'Hire me',
      ctaWork: 'See my work',
      ctaResume: 'Résumé ↓',
      abilityCardPill: 'My identity card',
      barLeft: 'AVAILABLE FOR WORK',
      barCenter: 'AI · DATA · UI/UX — INDIA',
      barRight: 'SCROLL TO EXPLORE ↓',
    },
    abilityCardModal: {
      eyebrow: 'DATTA AYYAGARI // STUDIO EDITION',
      title: "Datta's Ability Card",
      close: 'Close',
      hint: 'HOVER TO TILT · DRAG TO ROTATE · DOUBLE-CLICK TO FLIP',
      flipBtn: 'Flip Card',
      backHint: 'REVERSE SEAL — DOUBLE-CLICK TO RETURN',
      stats: [
        { label: 'Web Development', score: 90 },
        { label: 'UI/UX Design', score: 88 },
        { label: 'AI & Data Science', score: 86 },
        { label: 'App & Algorithms', score: 82 },
      ],
      metaLeft: 'based India',
      metaMid: 'studies SRM AP & IITJ',
      metaRight: 'open Internships',
    },
    fullscreenMenu: {
      badge: 'DATTA',
      closeBtn: 'CLOSE',
      localTimePrefix: 'LOCAL TIME',
      hireMeBtn: 'HIRE ME',
      items: [
        { num: '01', label: 'Home', action: 'top' },
        { num: '02', label: 'Behind the Doors', action: 'doors' },
        { num: '03', label: 'Web Development', action: 'door-web' },
        { num: '04', label: 'App Development', action: 'door-app' },
        { num: '05', label: 'UI/UX Design', action: 'door-uiux' },
        { num: '06', label: 'Graphic Design', action: 'door-graphic' },
        { num: '07', label: 'My Story & Timeline', action: 'experience' },
        { num: '08', label: 'Contact', action: 'contact' },
      ] as const,
    },
    timelineStory: {
      eyebrow: 'MY STORY',
      heading: "Let's go back in time.",
      // EDITABLE:
      introParagraph:
        'I study AI & ML at SRM University AP and Applied AI & Data Science at IIT Jodhpur. I like building where data meets interface: a DCF valuation platform, an algorithms routing lab and a redesigned campus portal.',
    },
    footerBand: {
      badge: 'AVAILABLE FOR INTERNSHIPS & BUILDS',
      headlinePrimary: 'Need something built?',
      headlineSecondary: "Let's make it happen.",
      subcopy:
        'Open to AI, Data Analyst, Full-Stack & UI/UX internships alongside collaborative product builds.',
      colWork: 'WORK',
      colNavigate: 'NAVIGATE',
      colStatus: 'STATUS',
      statusLines: ['Available for internships', 'Andhra Pradesh, India · Remote'],
      navItems: [
        { label: 'Home', target: 'top' },
        { label: 'Behind the Doors', target: 'doors' },
        { label: 'My Story', target: 'experience' },
        { label: 'Contact', target: 'contact' },
      ] as const,
      privacyLabel: 'Zero Trackers · Strict CSP',
      privacyTooltip: 'No analytics or tracking scripts, and a strict Content Security Policy.',
      copyEmailToast: 'Copied',
      copyEmailBtn: 'Copy email',
    },
    graphicGallery: {
      scrollHint: 'SCROLL TO WALK THE LINE',
      pinHint: 'Click any pinned specimen to inspect full size',
      closeLightbox: 'Close Poster',
      posters: [
        {
          id: 'poster-type',
          num: '01',
          category: 'EDITORIAL TYPOGRAPHY · SYSTEM GRID',
          title: 'Swiss Poster & Ink Specimen',
          desc: 'High-contrast display typography uniting Archivo 900 proportions, Bodoni Moda editorial italics, `#F6F7F4` chalk paper canvas, and `#111111` ink focal geometry.',
          tags: ['Archivo 900', 'Bodoni Moda', 'Color Systems'],
          theme: 'swiss',
          quote: 'Clarity through restraint, ink contrast & decisive negative space.',
        },
        {
          id: 'poster-krishna',
          num: '02',
          category: '3D ROUTING VISUALS · DAA ENGINE',
          title: 'Krishna Corridor Hub Map',
          desc: 'Vector graph poster visualizing 18 regional transit hubs connected by 7 graph optimization algorithms with crisp spatial hierarchy.',
          tags: ['Graph Diagrams', 'WebGL UI', 'Information Design'],
          theme: 'transit',
          quote: '18 HUBS · 7 ALGORITHMS · 0.4ms PATH EVALUATION',
        },
        {
          id: 'poster-investment',
          num: '03',
          category: 'FINTECH INTERFACE · TELEMETRY',
          title: 'The Investment Case 3-Statement DCF',
          desc: 'Structured quantitative dashboard layouts balancing dense SEC EDGAR XBRL disclosures with calm typographic scanability.',
          tags: ['FinTech UI', 'DCF Modeling', 'Table Systems'],
          theme: 'fintech',
          quote: 'SEC EDGAR XBRL · FASTAPI · 3-STATEMENT VALUATION',
        },
        {
          id: 'poster-srm',
          num: '04',
          category: 'CAMPUS PRODUCT · FIGMA SYSTEM',
          title: 'SRM Portal 1-Screen Redesign',
          desc: 'De-cluttered student morning brief component system engineered with modular cards, clear attendance signals, and strict keyboard order.',
          tags: ['Figma Tokens', 'Card Grid', 'UX Hierarchy'],
          theme: 'portal',
          quote: '1-SCREEN MORNING BRIEF · TOKENIZED COMPONENT LIBRARY',
        },
      ] as const,
    },
    conversionPack: {
      workEyebrow: 'SELECTED WORK // ROLE FILTERED',
      workHeading: 'Selected Work',
      workSubheading: 'Filter builds cleanly by focus track with GSAP Flip layout reordering.',
      filterAria: 'Filter selected work by discipline',
      replayIntroBtn: 'Replay Intro',
      copyStackEmailBtn: 'Copy Stack + Email',
      copiedStackEmailBtn: 'Copied Stack + Email',
      stackSummary:
        'Datta Ayyagari — UI/UX, Data & AI Builder (Vijayawada, IST) | GitHub: https://github.com/datta007-ai/profile | LinkedIn: https://www.linkedin.com/in/datta-ayyagari-6823022b7/',
      tracks: {
        all: 'All',
        aiFullStack: 'AI & Full-Stack',
        dataQuant: 'Data & Quant',
        uiuxSystems: 'UI/UX Systems',
      },
      specSheetBtn: 'Spec Sheet',
      hideSpecBtn: 'Hide Spec',
      openLiveSite: 'Open Live Site',
      sourceProfile: 'Source / Profile',
      projectSummaries: {
        investmentCase:
          'FastAPI + React/TS DCF valuation platform with SEC EDGAR XBRL, Finnhub, FRED, and .xlsx export.',
        krishnaCorridor:
          'Interactive Design and Analysis of Algorithms routing lab deployed on Vercel.',
        hackRanker: 'Developer evaluation and ranking workflow built with modern web tooling.',
        srmPortal:
          'Architectural campus portal redesign and component system crafted in Figma.',
      },
      projectSpecs: {
        investmentCase: [
          {
            label: 'Stack',
            value: 'FastAPI · React · TypeScript · SQLAlchemy · Neon PostgreSQL',
          },
          {
            label: 'Verification',
            value: '50+ automated tests · deterministic DCF math',
          },
          {
            label: 'Export',
            value: 'Multi-sheet .xlsx valuation workbook export',
          },
        ],
        krishnaCorridor: [
          { label: 'Stack', value: 'TypeScript · React · Vercel' },
          {
            label: 'Focus',
            value: 'Graph traversal, shortest-path routing & step visualization',
          },
          {
            label: 'Latency',
            value: 'Client-side execution for instant route updates',
          },
        ],
        hackRanker: [
          { label: 'Stack', value: 'React · TypeScript' },
          {
            label: 'Focus',
            value: 'Structured scoring, filtering & clean leaderboard UX',
          },
          { label: 'Status', value: 'Active build on GitHub' },
        ],
        srmPortal: [
          {
            label: 'Tooling',
            value: 'Figma · Design System Tokens · Interactive Prototype',
          },
          {
            label: 'Focus',
            value: 'Information hierarchy, reduced clutter & quick navigation',
          },
          {
            label: 'Research',
            value: 'Informed by SRM University AP student facility study',
          },
        ],
      },
    },
} as const;

export type TranslationBundle = WidenLiterals<typeof enTranslations>;

export const translations: { en: TranslationBundle; ja: TranslationBundle } = {
  en: enTranslations,
  ja: enTranslations,
};

let jaPromise: Promise<TranslationBundle> | null = null;

export async function ensureJaTranslations(): Promise<TranslationBundle> {
  if (translations.ja !== enTranslations) {
    return translations.ja;
  }
  jaPromise ??= import('./translations.ja').then((m) => {
    translations.ja = m.jaTranslations;
    return m.jaTranslations;
  });
  return jaPromise;
}
