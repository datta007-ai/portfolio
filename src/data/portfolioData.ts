// ============================================================================
// SINGLE SOURCE OF TRUTH FOR PORTFOLIO DATA — DATTA AYYAGARI
// All outbound links resolve strictly via `src/data/links.ts`.
// ============================================================================

import { ExternalLinkKey, EXTERNAL_LINKS, HttpsUrl } from './links';
import { portfolioProfile } from './portfolioProfile';

export type AppId =
  | 'projects'
  | 'figma'
  | 'linkedin'
  | 'github'
  | 'resume';

export type WindowId =
  | AppId
  | 'about_txt'
  | 'contact'
  | 'nihongo';

export type FocusCategory = 'Design' | 'Data' | 'AI';

export type HeroFocusId = 'uiux' | 'ai' | 'fintech';

export type DisciplineDoorId = 'web' | 'app' | 'uiux' | 'graphic';

export interface DisciplineDoorConfig {
  id: DisciplineDoorId;
  number: string;
  wallColorHex: string;
  doorInnerBorderHex: string;
  brassTintHex: string;
}

export interface HeroFocusMode {
  id: HeroFocusId;
  labelEn: string;
  labelJa: string;
  metricEn: string;
  metricJa: string;
  descEn: string;
  descJa: string;
}

export interface SelectedWorkItem {
  id: string;
  number: string;
  titleEn: string;
  titleJa: string;
  subtitleEn: string;
  subtitleJa: string;
  problemOneLineEn: string;
  problemOneLineJa: string;
  roleEn: string;
  roleJa: string;
  focusCategories: FocusCategory[];
  metricsEn: string[];
  metricsJa: string[];
  tags: string[];
  liveUrl: HttpsUrl;
  mockupTheme: 'fintech' | 'transit';
  caseStudy: {
    problemEn: string;
    problemJa: string;
    decisionEn: string;
    decisionJa: string;
    outcomeEn: string;
    outcomeJa: string;
  };
}

export interface ToolkitGroup {
  id: string;
  titleEn: string;
  titleJa: string;
  tools: string[];
}

export interface TimelineEntry {
  id: string;
  kindEn: string;
  kindJa: string;
  titleEn: string;
  titleJa: string;
  subtitleEn: string;
  subtitleJa: string;
  periodEn: string;
  periodJa: string;
  bulletsEn: string[];
  bulletsJa: string[];
}

export interface CertificationItem {
  titleEn: string;
  titleJa: string;
  issuerEn: string;
  issuerJa: string;
  verifyKey: ExternalLinkKey;
  highlight?: boolean;
}

export const portfolioData = {
  profile: portfolioProfile,

  focusModes: [
    {
      id: 'uiux',
      labelEn: 'UI/UX',
      labelJa: 'UI/UX',
      metricEn: 'Swiss Grid · Figma Systems',
      metricJa: 'スイスグリッド・Figma設計',
      descEn: 'Spatial interfaces built for dense quantitative clarity.',
      descJa: '高密度な定量的情報を直感的に読むための空間UI設計。',
    },
    {
      id: 'ai',
      labelEn: 'AI Systems',
      labelJa: 'AIシステム',
      metricEn: '7 DAA Engines · -34% States',
      metricJa: '7種の探索エンジン・状態 -34%',
      descEn: 'Dual-track AI/ML foundations applied to graph & agent tooling.',
      descJa: 'グラフ探索とエージェント実務を結ぶAI・MLエンジニアリング。',
    },
    {
      id: 'fintech',
      labelEn: 'FinTech',
      labelJa: 'FinTech',
      metricEn: '$0.00 BS Check · 50+ Tests',
      metricJa: '$0.00 貸借一致・50+テスト',
      descEn: 'SEC EDGAR XBRL pipelines paired with deterministic 3-statement DCF.',
      descJa: 'SEC XBRLデータと決定的3表DCFモデルの統合開発。',
    },
  ] as HeroFocusMode[],

  // Section 03 Selected Work (4 Rows + Case Study Modal + Projects Window)
  selectedWork: [
    {
      id: 'the-investment-case',
      number: '01',
      titleEn: 'The Investment Case',
      titleJa: 'The Investment Case',
      subtitleEn: 'Full-Stack US Equity Research & DCF Platform',
      subtitleJa: 'フルスタック米国株調査・DCFバリュエーション基盤',
      problemOneLineEn:
        'Manual DCF spreadsheets obscure SEC 10-K traceability and risk balance-sheet drift.',
      problemOneLineJa:
        '手動DCF分析ではSEC開示根拠の追跡性と貸借整合性の検証が困難だった。',
      roleEn: 'Product & Full-Stack Builder',
      roleJa: 'プロダクト・実装リード',
      focusCategories: ['Data', 'AI', 'Design'],
      metricsEn: [
        'SEC EDGAR XBRL 10-K Audit Trails',
        'Finnhub Live Quotes & Beta + FRED 10Y',
        '5Y Linked 3-Statement ($0.00 BS Check)',
        'CAPM WACC · Gordon & Exit EV/EBITDA',
        'Reverse DCF · Trading Comps · Monte Carlo',
        '.xlsx Export · 50+ Automated Tests',
      ],
      metricsJa: [
        'SEC EDGAR XBRL 10-K 監査証跡',
        'Finnhub株価・β値 + FRED 10年債利回り',
        '5年連動3表モデル ($0.00貸借検証)',
        'CAPM WACC · 成長率・倍率法評価',
        '逆DCF · 類似企業比較 · モンテカルロ',
        '.xlsx出力 · 50+自動テスト検証',
      ],
      tags: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Equities', 'Financial Modeling'],
      liveUrl: EXTERNAL_LINKS.theInvestmentCase,
      mockupTheme: 'fintech',
      caseStudy: {
        problemEn:
          'Retail equity analysts rebuild fragile multi-sheet valuation models from raw SEC 10-K filings, obscuring formula provenance and risking unverified assumptions.',
        problemJa:
          '個人・リサーチ分析者がSEC 10-K資料から手作業でモデルを組む際、根拠の追跡性欠如や計算式ミスが生じやすかった。',
        decisionEn:
          'Engineered a deterministic FastAPI + Neon PostgreSQL backend with SQLAlchemy/Alembic paired with a Swiss architectural React UI featuring $0.00 balance-sheet assertions, Monte Carlo sensitivities, and .xlsx export.',
        decisionJa:
          'FastAPIとNeon PostgreSQL/Alembicによる決定論的エンジンを設計し、$0.00貸借一致検証・モンテカルロ感度分析・.xlsx出力を備えた明快なUIを構築。',
        outcomeEn:
          'Verified across 50+ automated tests with live Finnhub/FRED telemetry and instant single-tab valuation inspection.',
        outcomeJa:
          '50件以上の自動テストとFinnhub/FREDリアルタイム指標を統合し、即座に検証可能な投資分析体験を実現。',
      },
    },
    {
      id: 'krishna-corridor',
      number: '02',
      titleEn: 'Krishna Corridor // DAA Routing Lab',
      titleJa: 'Krishna Corridor // DAA経路探索ラボ',
      subtitleEn: 'Interactive 3D Emergency Dispatch & Graph-Routing System',
      subtitleJa: 'インタラクティブ3D緊急配車・グラフ探索UI',
      problemOneLineEn:
        'Static dispatch maps fail to balance bridge congestion and multi-hub medical emergencies.',
      problemOneLineJa:
        '静的な配車画面では橋梁混雑や広域医療搬送の最適経路を即座に判断できなかった。',
      roleEn: 'UI/UX & Graph Systems Engineer',
      roleJa: 'UI/UX・グラフ探索エンジニア',
      focusCategories: ['Design', 'AI', 'Data'],
      metricsEn: [
        '18 Regional Civic Hubs (Amaravati–Vijayawada)',
        '26 Arterial Road Links & 3 River Bridges',
        '7 DAA Graph Routing & Flow Engines',
        '-34% Explored Heuristic Search States',
      ],
      metricsJa: [
        '18 広域拠点ハブ (アマラヴァティ〜ヴィジャヤワーダ)',
        '26 幹線リンク & 3 河川橋梁網',
        '7種 DAA グラフ探索エンジン搭載',
        '-34% ヒューリスティック探索状態数を削減',
      ],
      tags: ['React', 'TypeScript', 'Three.js UI', 'Python', 'Algorithms', 'Figma'],
      liveUrl: EXTERNAL_LINKS.krishnaCorridor,
      mockupTheme: 'transit',
      caseStudy: {
        problemEn:
          'Emergency coordinators across Amaravati and Vijayawada lacked interactive telemetry linking hospital readiness, arterial bottlenecks, and river bridge resilience.',
        problemJa:
          'アマラヴァティ〜ヴィジャヤワーダ圏で医療拠点・幹線渋滞・橋梁耐性を統合可視化する対話画面が不足していた。',
        decisionEn:
          'Built a 3D dispatch viewport uniting 7 DAA routing algorithms, min-cut bridge flood modeling, and live multi-hub triage controls.',
        decisionJa:
          '7種のDAA探索エンジン、橋梁洪水最小カット解析、緊急トリアージ状態切替を備えた3Dビューポートを実装。',
        outcomeEn:
          'Connected 18 landmarks, 26 arterial links, and 3 bridges while reducing redundant search states by 34%.',
        outcomeJa:
          '18拠点・26幹線リンク・3橋梁網を統合し、探索状態数を34%削減。',
      },
    },
    {
      id: 'srm-portal-redesign',
      number: '03',
      titleEn: 'SRM Portal Redesign (Figma)',
      titleJa: 'SRM ポータル再設計 (Figma)',
      subtitleEn: 'Student Information Architecture & Component System',
      subtitleJa: '大学ポータル情報設計・コンポーネント基盤',
      problemOneLineEn:
        'Deep legacy academic menus bury attendance, daily timetable, and exam alerts under nested tables.',
      problemOneLineJa:
        '煩雑な階層メニューにより出席確認・時間割・試験通知が埋もれていた。',
      roleEn: 'UI/UX Systems Designer',
      roleJa: 'UI/UXシステム設計',
      focusCategories: ['Design'],
      metricsEn: [
        '1-Screen Morning Brief Card Architecture',
        'Tokenized Spacing & Keyboard Focus Order',
      ],
      metricsJa: [
        '1画面モーニングブリーフ・カード再設計',
        'スペーシング規約とキーボード操作性の整理',
      ],
      tags: ['Figma', 'Design Systems', 'Prototyping', 'UX Research'],
      liveUrl: EXTERNAL_LINKS.srmPortalFigma,
      mockupTheme: 'fintech',
      caseStudy: {
        problemEn:
          'Students stepped through repetitive nested portal frames each morning to check attendance thresholds, schedules, and notices.',
        problemJa:
          '学生が出席率や当日の時間割を確認するたびに深い階層メニューを往復する必要があった。',
        decisionEn:
          'Re-architected the primary student workspace in Figma around scannable modular cards, clear typographic hierarchy, and clean state tokens.',
        decisionJa:
          'Figmaで情報設計を再構築し、一目で把握できるモジュラーカードと明瞭な視覚階層を整備。',
        outcomeEn:
          'Unified core daily student workflows into a clean, implementation-ready component library.',
        outcomeJa:
          '主要な日次タスクを統合した実装可能なUIコンポーネント仕様を確立。',
      },
    },
    {
      id: 'hackranker-coding-lab',
      number: '04',
      titleEn: 'HackRanker',
      titleJa: 'HackRanker アルゴリズム演習',
      subtitleEn: 'Algorithms, Relational SQL & Responsive CSS Benchmarks',
      subtitleJa: 'アルゴリズム・SQL分析・CSS設計ベンチマーク',
      problemOneLineEn:
        'Connecting algorithmic complexity theory directly to relational SQL windows and grid layouts.',
      problemOneLineJa:
        'グラフ理論の計算量最適化を実践的SQLウィンドウ関数とUIレイアウトへ接続する演習。',
      roleEn: 'Problem Solver & Analyst',
      roleJa: 'アルゴリズム・データ分析演習',
      focusCategories: ['Data', 'AI'],
      metricsEn: [
        'Graph Traversal & Dynamic Programming Tracks',
        'PostgreSQL Window Functions & Indexing',
      ],
      metricsJa: [
        'グラフ探索・動的計画法の最適化演習',
        'PostgreSQL ウィンドウ関数とインデックス設計',
      ],
      tags: ['Python', 'SQL', 'PostgreSQL', 'CSS', 'Algorithms'],
      liveUrl: EXTERNAL_LINKS.hackRankerProfile,
      mockupTheme: 'transit',
      caseStudy: {
        problemEn:
          'Standard coursework isolated algorithmic proofs from production relational query tuning and front-end CSS constraints.',
        problemJa:
          '授業の理論演習と実務的なSQLチューニング・フロントエンド制約が分断されていた。',
        decisionEn:
          'Solved timed Python graph/DP benchmarks alongside SQL analytical window queries and pure-CSS layout challenges (allowlisted URL editable in links.ts).',
        decisionJa:
          'Pythonによるグラフ・DP実装とSQL集計クエリ、CSSレイアウト課題を集中的に検証。',
        outcomeEn:
          'Directly sharpened routing performance in Krishna Corridor and schema query design in The Investment Case.',
        outcomeJa:
          'Krishna Corridorの探索効率化とThe Investment CaseのDB設計へ直接活用。',
      },
    },
  ] as SelectedWorkItem[],

  // Section 04 Toolkit (Clicking any chip filters Selected Work)
  toolkitGroups: [
    {
      id: 'design',
      titleEn: 'Design',
      titleJa: 'デザイン',
      tools: ['Figma', 'Design Systems', 'Prototyping', 'UX Research', 'Three.js UI'],
    },
    {
      id: 'frontend',
      titleEn: 'Frontend',
      titleJa: 'フロントエンド',
      tools: ['React', 'TypeScript', 'CSS', 'Algorithms'],
    },
    {
      id: 'data-ml',
      titleEn: 'Data & ML',
      titleJa: 'データ・ML',
      tools: ['Python', 'FastAPI', 'PostgreSQL', 'SQL'],
    },
    {
      id: 'finance',
      titleEn: 'Finance',
      titleJa: 'ファイナンス',
      tools: ['Equities', 'Financial Modeling'],
    },
  ] as ToolkitGroup[],

  coreStack: [
    'Figma',
    'React',
    'TypeScript',
    'Tailwind CSS',
    'FastAPI',
    'Python',
    'PostgreSQL',
    'SQLAlchemy',
    'Financial Modeling',
    'DAA / Graphs',
  ],

  // Section 05 Experience & Education Timeline (SRM B.Tech, IIT Jodhpur BS, Editable [WORK_EXPERIENCE])
  timeline: [
    {
      id: 'srm-ap',
      kindEn: 'EDUCATION',
      kindJa: '学歴',
      titleEn: 'SRM University, AP',
      titleJa: 'SRM大学 (SRM University, AP)',
      subtitleEn: 'B.Tech, Computer Science & Engineering in AI & ML',
      subtitleJa: '工学学士 コンピュータサイエンス・AI/ML専攻',
      periodEn: 'Sep 2025 – Mar 2029',
      periodJa: '2025年9月 – 2029年3月',
      bulletsEn: [
        'Core coursework in Design & Analysis of Algorithms (DAA), AI, and ML systems.',
        'Engineered Krishna Corridor // DAA Routing Lab with 7 graph search engines across 18 hubs.',
        'Completed technical tracks across Google GEAR, Codex frontend workflows, and ScienceDirect ONOS.',
      ],
      bulletsJa: [
        'アルゴリズム設計解析(DAA)、人工知能、機械学習システムを専攻。',
        '18拠点を7種のグラフ探索エンジンで結ぶKrishna Corridorを開発。',
        'Google GEAR認定や研究プログラムなど技術・学術トラックを履修。',
      ],
    },
    {
      id: 'iit-jodhpur',
      kindEn: 'EDUCATION',
      kindJa: '学歴',
      titleEn: 'School of Management & Entrepreneurship, IIT Jodhpur',
      titleJa: 'IITジョードプル校 (経営・起業学部)',
      subtitleEn: 'BS / BSE, Applied Artificial Intelligence & Data Science',
      subtitleJa: '学士 / BSE 応用人工知能・データサイエンス専攻',
      periodEn: 'Jun 2025 – May 2029',
      periodJa: '2025年6月 – 2029年5月',
      bulletsEn: [
        'Focused on statistical inference, applied artificial intelligence, and enterprise data pipelines.',
        'Built The Investment Case integrating SEC XBRL filings, Finnhub telemetry, and FastAPI DCF models.',
        'Combining dual-degree analytical rigor with Figma-to-React UI craftsmanship.',
      ],
      bulletsJa: [
        '統計推論、応用人工知能、データエンジニアリング基盤を専攻。',
        'SEC XBRLとFastAPI 3表DCF基盤を統合したThe Investment Caseを開発。',
        '定量分析とFigma〜React実装を一貫して推進。',
      ],
    },
    {
      id: 'independent-projects',
      kindEn: 'PROJECTS',
      kindJa: 'プロジェクト', // TODO review JA
      titleEn: 'Independent projects',
      titleJa: '個人開発プロジェクト', // TODO review JA
      subtitleEn: 'Open to UI/UX Design, Data Analyst & AI Engineering Roles',
      subtitleJa: 'UI/UX・データ分析・AIエンジニア 募集対応', // TODO review JA
      periodEn: '2025 – Present', // TODO(datta): confirm
      periodJa: '2025年 – 現在', // TODO review JA
      bulletsEn: [
        'The Investment Case — US equity research & DCF valuation platform built on SEC EDGAR XBRL data with FastAPI, React/TS, and 50+ automated tests.',
        'Krishna Corridor // DAA Routing Lab — 3D emergency dispatch UI with 7 graph search engines across 18 hubs and -34% explored search states.',
        'SRM Portal Redesign — Student portal UX redesign in Figma streamlining attendance, timetable, and exam alerts.',
      ],
      bulletsJa: [
        'The Investment Case — SEC EDGAR XBRLデータを用いたDCF評価プラットフォーム（FastAPI・React/TS・50件以上の自動テスト）。', // TODO review JA
        'Krishna Corridor // DAA Routing Lab — 18拠点で7つのグラフ探索エンジンを搭載した3D緊急配車UI（探索状態-34%）。', // TODO review JA
        'SRM Portal Redesign — 出席・時間割・試験通知を整理したFigma学生ポータルUX再設計。', // TODO review JA
      ],
    },
  ] as TimelineEntry[],

  certifications: [
    {
      titleEn: 'Gemini Enterprise Agent Ready (GEAR) Badge',
      titleJa: 'Gemini Enterprise Agent Ready (GEAR) バッジ',
      issuerEn: 'Google Developer Program',
      issuerJa: 'Google Developer Program',
      verifyKey: 'googleGearVerify',
      highlight: true,
    },
    {
      titleEn: 'Agentic Frontend Development with Codex',
      titleJa: 'Codexを用いたエージェンティック・フロントエンド開発',
      issuerEn: 'Technical Certification',
      issuerJa: '技術認定プログラム',
      verifyKey: 'credentialFallbackVerify',
    },
    {
      titleEn: 'Claude Code with AI',
      titleJa: 'Claude Code 実践AI開発',
      issuerEn: 'Technical Certification',
      issuerJa: '技術認定プログラム',
      verifyKey: 'credentialFallbackVerify',
    },
    {
      titleEn: 'National Space Day 2026: Artificial Intelligence (AI for Everyone)',
      titleJa: 'National Space Day 2026: 人工知能 (AI for Everyone)',
      issuerEn: 'ISRO / Space Day Track',
      issuerJa: 'ISRO / National Space Day',
      verifyKey: 'credentialFallbackVerify',
    },
    {
      titleEn: 'Empowering Your Research with ScienceDirect: ONOS Onboarding Session',
      titleJa: 'ScienceDirectによる研究活用: ONOS オンボーディング',
      issuerEn: 'Elsevier / ONOS',
      issuerJa: 'Elsevier / ONOS',
      verifyKey: 'credentialFallbackVerify',
    },
    {
      titleEn: 'Funding Hacks for Researchers',
      titleJa: '研究者のためのファンディング戦略',
      issuerEn: 'Research Track',
      issuerJa: '研究プログラム',
      verifyKey: 'credentialFallbackVerify',
    },
  ] as CertificationItem[],

  apps: {
    uiLab: {
      liveUrl: EXTERNAL_LINKS.figmaProfile,
      embedUrl: EXTERNAL_LINKS.figmaEmbed,
      tokens: [
        { nameEn: 'Warm Canvas', nameJa: '背景キャンバス', hex: '#F6F7F4' },
        { nameEn: 'Surface White', nameJa: 'カード表面白', hex: '#FFFFFF' },
        { nameEn: 'Ink Charcoal', nameJa: 'インク墨黒', hex: '#111111' },
        { nameEn: 'Muted Slate', nameJa: 'スレート灰', hex: '#6E6E6A' },
      ],
    },
    linkedin: {
      liveUrl: EXTERNAL_LINKS.linkedinProfile,
      highlights: [
        {
          id: 'hl-krishna',
          tagEn: '3D ROUTING',
          tagJa: '3D経路設計',
          titleEn: 'Krishna Corridor — 18 Hubs & 7 DAA Engines Dispatch UI',
          titleJa: 'Krishna Corridor — 18拠点・7エンジン3D配車UI',
        },
        {
          id: 'hl-dcf',
          tagEn: 'FINTECH SYS',
          tagJa: '金融システム',
          titleEn: 'The Investment Case — SEC EDGAR XBRL & 3-Statement DCF',
          titleJa: 'The Investment Case — SEC XBRL & 3表連動DCF設計',
        },
      ],
    },
    github: {
      liveUrl: EXTERNAL_LINKS.githubProfile,
      username: 'datta007-ai',
      languages: [
        { name: 'TypeScript', dotColor: '#111111' },
        { name: 'Python', dotColor: '#6E6E6A' },
        { name: 'FastAPI', dotColor: '#0F766E' },
      ],
    },
  },

  // Interactive Four Arched Doors Showcase (WEB DEVELOPER / APP DEVELOPER / UI/UX DESIGNER / GRAPHIC DESIGNER)
  doors: [
    {
      id: 'web',
      number: '01',
      wallColorHex: '#22304a',
      doorInnerBorderHex: '#151E30',
      brassTintHex: '#D4B66A',
    },
    {
      id: 'app',
      number: '02',
      wallColorHex: '#4a3540',
      doorInnerBorderHex: '#31212A',
      brassTintHex: '#D8B96E',
    },
    {
      id: 'uiux',
      number: '03',
      wallColorHex: '#7a8670',
      doorInnerBorderHex: '#596351',
      brassTintHex: '#DEC278',
    },
    {
      id: 'graphic',
      number: '04',
      wallColorHex: '#a4552c',
      doorInnerBorderHex: '#7A3D1D',
      brassTintHex: '#E0C379',
    },
  ] as DisciplineDoorConfig[],
} as const;
