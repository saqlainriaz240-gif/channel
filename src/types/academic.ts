export type ResourceCategory =
  | 'notes'
  | 'past_papers'
  | 'results'
  | 'scholarships'
  | 'admissions';

export const CATEGORY_LABELS: Record<ResourceCategory, string> = {
  notes: 'Quality Notes',
  past_papers: 'Past Papers',
  results: 'Results & Updates',
  scholarships: 'Scholarships',
  admissions: 'Admissions',
};

export const CATEGORY_DESCRIPTIONS: Record<ResourceCategory, string> = {
  notes: 'Organized lecture notes, semester packs, and syllabus guides across GCUF departments and degree programs.',
  past_papers: 'Previous annual and semester question papers organized by department, program, and semester.',
  results: 'Official semester result schedules, merit lists, and examination announcements.',
  scholarships: 'Merit, need-based, PEEF, and HEC scholarship opportunities for GCUF students.',
  admissions: 'Undergraduate, postgraduate, and affiliated college admission schedules and criteria.',
};

export interface PostFaqItem {
  question: string;
  answer: string;
}

export interface AcademicPost {
  id: string;
  slug: string;
  title: string;
  category: ResourceCategory;
  department: string;
  degreeProgram: string;
  semester: string;
  subject?: string;
  academicYear?: string;
  description: string;
  content: string;
  pdfUrl?: string;
  thumbnailUrl?: string;
  sourceReference?: string;
  authorName?: string;
  seoTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  directAnswer?: string;
  keyTakeaways?: string[];
  faqs?: PostFaqItem[];
  entityTags?: string[];
  keywords?: string[];
  isPublished: boolean;
  publishedAt?: string;
  authorUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TaxonomyItem {
  id: string;
  type: 'department' | 'program' | 'semester';
  name: string;
  departmentName?: string;
  programName?: string;
  semesterLabel?: string;
  code?: string;
}

export type RequestStatus = 'pending' | 'in_progress' | 'completed' | 'rejected';
export type EmailDeliveryStatus = 'pending' | 'sent' | 'failed' | 'suppressed_duplicate';

export interface MissingResourceRequest {
  id: string;
  requestCode: string;
  requestedResource: string;
  department: string;
  degreeProgram: string;
  semester: string;
  resourceType: ResourceCategory;
  studentEmail?: string;
  fingerprint: string;
  isDuplicate: boolean;
  status: RequestStatus;
  emailStatus: EmailDeliveryStatus;
  emailError?: string;
  fulfilledPostId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  logoUrl?: string;
  heroImageUrl?: string;
  whatsappChannelUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  telegramUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  heroDescription: string;
}

export interface PrivateSettings {
  adminNotificationEmail: string;
  emailNotificationMode: 'immediate' | 'daily_summary' | 'both';
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: 'GCUF Knowledge Tree',
  tagline: 'Learn • Prepare • Excel',
  logoUrl: '/assets/aistudio/Gemini_Generated_Image_ku42niku42niku42_0ab131f7.png',
  heroImageUrl: '/src/assets/images/hero_gcuf_campus_1797321170277.jpg',
  whatsappChannelUrl: 'https://whatsapp.com/channel/0029Vb6hhfaFy729BuK3OT25',
  facebookUrl: '',
  youtubeUrl: '',
  telegramUrl: '',
  heroTitle: 'Welcome to GCUF Knowledge Tree.',
  heroSubtitle: 'Your Complete Academic Resource Hub.',
  heroDescription: 'Find university notes, past papers, results and student opportunities.',
};

export const GCUF_SEMESTERS = [
  '1st Semester',
  '2nd Semester',
  '3rd Semester',
  '4th Semester',
  '5th Semester',
  '6th Semester',
  '7th Semester',
  '8th Semester',
  'All Semesters',
];

export const INITIAL_SEED_POSTS: Omit<AcademicPost, 'id' | 'authorUid'>[] = [
  {
    slug: 'bs-economics-6th-semester-development-economics-notes',
    title: 'BS Economics 6th Semester — Development Economics Complete Notes',
    category: 'notes',
    department: 'Economics',
    degreeProgram: 'BS Economics',
    semester: '6th Semester',
    academicYear: '2025-2026',
    description: 'Comprehensive lecture notes covering growth models, Harrod-Domar, Solow growth theory, poverty indices, and Todaro development frameworks for GCUF BS Economics 6th Semester.',
    content: `Course Overview\nThis study pack is compiled specifically for Government College University Faisalabad (GCUF) BS Economics 6th Semester students.\n\nKey Topics Covered\n1. Economic Growth vs. Economic Development: Amartya Sen capability approach, HDI, and multidimensional poverty index.\n2. Classical and Neo-Classical Growth Models: Harrod-Domar capital-output ratio, Solow steady-state equilibrium, and endogenous growth theory.\n3. Dual Sector Models: Arthur Lewis surplus labor model and Ranis-Fei transition analysis.\n4. Agricultural Transformation & Rural-Urban Migration: Harris-Todaro migration equilibrium and policy implications for Pakistan.\n5. International Trade & Debt Sustainability: Import substitution vs. export-led growth strategies.\n\nExam Preparation Guidance\nFocus on diagrammatic derivations of the Solow model and comparative essays on Pakistan's structural transformation.`,
    thumbnailUrl: '/src/assets/images/thumb_quality_notes_1797321170157.jpg',
    sourceReference: 'GCUF Department of Economics Syllabus Outline',
    authorName: 'GCUF Knowledge Tree Editorial Team',
    seoTitle: 'BS Economics 6th Semester Notes — GCUF Knowledge Tree',
    metaDescription: 'Study GCUF BS Economics 6th Semester Development Economics notes covering Harrod-Domar, Solow growth theory, HDI, and exam preparation summaries.',
    focusKeyword: 'GCUF BS Economics 6th Semester Notes',
    directAnswer: 'GCUF BS Economics 6th Semester Development Economics notes cover Amartya Sen capability approach, HDI, Harrod-Domar and Solow growth models, Arthur Lewis dual-sector analysis, and Harris-Todaro migration frameworks aligned with the GCUF Economics semester outline.',
    keyTakeaways: [
      'Covers Harrod-Domar, Solow steady-state, and endogenous growth derivations.',
      'Includes Arthur Lewis surplus labor and Harris-Todaro migration models.',
      'Aligned with GCUF Department of Economics 6th Semester curriculum.',
    ],
    faqs: [
      {
        question: 'What topics are included in GCUF BS Economics 6th Semester Development Economics notes?',
        answer: 'These notes cover economic growth vs. development, HDI, multidimensional poverty, Harrod-Domar and Solow models, Lewis dual-sector theory, Harris-Todaro migration, and trade strategies.',
      },
      {
        question: 'Are these BS Economics 6th Semester notes aligned with GCUF exams?',
        answer: 'Yes, they follow the official GCUF Department of Economics syllabus outline and emphasize diagrammatic derivations frequently tested in final exams.',
      },
    ],
    entityTags: ['GCUF', 'BS Economics', '6th Semester', 'Department of Economics'],
    keywords: ['BS Economics', '6th Semester', 'Development Economics', 'GCUF Notes', 'Solow Model'],
    isPublished: true,
    publishedAt: '2026-02-14',
  },
  {
    slug: 'bs-economics-mathematical-economics-lecture-notes',
    title: 'BS Economics 4th Semester — Mathematical Economics Lecture Notes',
    category: 'notes',
    department: 'Economics',
    degreeProgram: 'BS Economics',
    semester: '4th Semester',
    academicYear: '2025-2026',
    description: 'Step-by-step solved mathematical economics guide covering Cramer’s rule, input-output models, Lagrangian constrained optimization, and comparative statics for BS Economics 4th Semester.',
    content: `Core Mathematical Techniques for Economics\nDesigned around Alpha C. Chiang and GCUF BS Economics 4th Semester curriculum.\n\nModules Included\n1. Linear Models & Matrix Algebra: Determinants, matrix inversion, Cramer's rule for IS-LM macroeconomic equilibrium, and Leontief input-output analysis.\n2. Comparative Statics & Derivatives: Partial differentiation, total differentials, Jacobian determinants, and elasticity derivations.\n3. Optimization Without & With Constraints: First-order and second-order conditions, bordered Hessians, utility maximization, and cost minimization via Lagrange multipliers.\n4. Dynamic Economic Analysis: First-order difference and differential equations for cobweb market stability.`,
    thumbnailUrl: '/src/assets/images/thumb_quality_notes_1797321170157.jpg',
    sourceReference: 'GCUF Economics Curriculum',
    authorName: 'GCUF Knowledge Tree Editorial Team',
    seoTitle: 'BS Economics 4th Semester Mathematical Economics Notes — GCUF',
    metaDescription: 'Solved GCUF BS Economics 4th Semester Mathematical Economics notes on matrix algebra, Lagrangian optimization, and comparative statics.',
    focusKeyword: 'GCUF BS Economics 4th Semester Notes',
    directAnswer: 'GCUF BS Economics 4th Semester Mathematical Economics notes explain matrix inversion, Cramer’s rule for IS-LM equilibrium, Jacobian comparative statics, bordered Hessians, and Lagrange multiplier optimization step by step.',
    keyTakeaways: [
      'Solved matrix algebra and Leontief input-output examples.',
      'Step-by-step constrained optimization using Lagrange multipliers.',
      'Prepared for GCUF BS Economics 4th Semester examinations.',
    ],
    faqs: [
      {
        question: 'Which textbook methods are covered in these 4th Semester Mathematical Economics notes?',
        answer: 'The modules follow Alpha C. Chiang and the GCUF Economics curriculum, covering linear models, comparative statics, optimization, and dynamic stability.',
      },
    ],
    entityTags: ['GCUF', 'BS Economics', '4th Semester', 'Mathematical Economics'],
    keywords: ['Mathematical Economics', 'BS Economics', 'Optimization', 'Matrix Algebra', 'GCUF'],
    isPublished: true,
    publishedAt: '2026-02-10',
  },
  {
    slug: 'bs-computer-science-data-structures-past-papers',
    title: 'BS Computer Science 3rd Semester — Past Papers Archive (2021–2025)',
    category: 'past_papers',
    department: 'Computer Science',
    degreeProgram: 'BS Computer Science',
    semester: '3rd Semester',
    academicYear: '2021-2025',
    description: 'Compiled mid-term and final examination past papers for GCUF BS Computer Science 3rd Semester, including recurring Data Structures, Algorithms, tree, and graph questions.',
    content: `Compiled Past Paper Archive\nIncludes 5 years of GCUF BS Computer Science 3rd Semester mid-term and final examination papers.\n\nFrequently Tested Topics\n- Asymptotic complexity analysis (Big-O, Omega, Theta) and recurrence relations.\n- Linked Lists, Stacks, Queues, and postfix expression evaluation.\n- Binary Search Trees (BST), AVL rotations, Heapify, and priority queues.\n- Graph traversals (BFS, DFS), Dijkstra shortest path, and Minimum Spanning Trees (Kruskal & Prim).\n- Sorting algorithms comparison: Quick Sort, Merge Sort, and Radix Sort.`,
    thumbnailUrl: '/src/assets/images/thumb_past_papers_1797321170846.jpg',
    sourceReference: 'GCUF Examination Archive',
    authorName: 'GCUF Knowledge Tree Editorial Team',
    seoTitle: 'BSCS 3rd Semester Past Papers GCUF (2021–2025)',
    metaDescription: 'Review GCUF BS Computer Science 3rd Semester past papers from 2021 to 2025 with recurring exam topics and preparation highlights.',
    focusKeyword: 'GCUF BSCS 3rd Semester Past Papers',
    directAnswer: 'The GCUF BS Computer Science 3rd Semester Past Papers archive (2021–2025) compiles five years of mid-term and final question papers highlighting Big-O analysis, linked lists, BST and AVL rotations, graph traversals, and sorting algorithms.',
    keyTakeaways: [
      'Covers 5 years (2021–2025) of GCUF BSCS 3rd Semester question papers.',
      'Highlights recurring tree, graph, and complexity questions.',
      'Helps identify high-weightage final exam sections.',
    ],
    faqs: [
      {
        question: 'Which years are included in the GCUF BSCS 3rd Semester past papers?',
        answer: 'This archive spans GCUF mid-term and final examination papers from 2021 through 2025 for BS Computer Science 3rd Semester.',
      },
    ],
    entityTags: ['GCUF', 'BS Computer Science', '3rd Semester', 'Past Papers'],
    keywords: ['BS Computer Science', 'Past Papers', 'Data Structures', '3rd Semester', 'GCUF'],
    isPublished: true,
    publishedAt: '2026-02-08',
  },
  {
    slug: 'gcuf-official-syllabus-bs-programs-guide',
    title: 'GCUF Semester-Wise Syllabus Overview & Credit Hour Structure',
    category: 'notes',
    department: 'Academic Affairs',
    degreeProgram: 'All BS Programs',
    semester: 'All Semesters',
    academicYear: '2025-2026',
    description: 'Complete guide to GCUF undergraduate BS semester credit hours, HEC aligned course codes, GPA grading scale, and 75% attendance eligibility policy.',
    content: `GCUF Undergraduate Semester Framework\n1. Program Duration: 8 Semesters (4 Years), typically 124 to 136 total credit hours.\n2. Grading System: 4.00 GPA scale with minimum 50% passing marks per course and 2.00 CGPA graduation threshold.\n3. Attendance Requirement: Minimum 75% attendance in lectures and practical labs is mandatory to sit in final examinations.\n4. Course Categories: General Education, Compulsory, Foundation, Major, and Elective courses.\n\nUse the Academic Tools section on GCUF Knowledge Tree to calculate your exact semester GPA, CGPA, and attendance percentage.`,
    thumbnailUrl: '/src/assets/images/thumb_quality_notes_1797321170157.jpg',
    sourceReference: 'GCUF Academic Regulations',
    authorName: 'GCUF Knowledge Tree Editorial Team',
    seoTitle: 'GCUF Syllabus & Semester Credit Hour Guide',
    metaDescription: 'Explore GCUF syllabus structure, 124–136 credit hours, 4.00 GPA grading system, and 75% attendance rules across BS programs.',
    focusKeyword: 'GCUF Syllabus Credit Hours',
    directAnswer: 'GCUF 4-year BS degree programs run across 8 semesters (124–136 credit hours) on a 4.00 GPA scale, requiring a minimum 50% passing score per course, 2.00 CGPA for graduation, and 75% lecture attendance for exam eligibility.',
    keyTakeaways: [
      '8-semester BS structure totaling 124–136 HEC-aligned credit hours.',
      '4.00 GPA grading scale with 50% course pass and 2.00 CGPA graduation rule.',
      '75% attendance required for final examination eligibility.',
    ],
    faqs: [
      {
        question: 'What is the minimum attendance required for GCUF final exams?',
        answer: 'Students must maintain at least 75% attendance in lectures and practical labs to sit in GCUF final examinations.',
      },
    ],
    entityTags: ['GCUF', 'BS Programs', 'HEC Syllabus', 'GPA Scale'],
    keywords: ['GCUF Syllabus', 'Credit Hours', 'Grading System', 'BS Programs', 'Course Outline'],
    isPublished: true,
    publishedAt: '2026-02-05',
  },
  {
    slug: 'gcuf-fall-spring-semester-examination-results-guide',
    title: 'GCUF Semester Examination Results & Re-Checking Procedure Update',
    category: 'results',
    department: 'Controller of Examinations',
    degreeProgram: 'BS / MS / MPhil',
    semester: 'All Semesters',
    academicYear: '2026',
    description: 'Step-by-step instructions for checking GCUF semester and affiliated college results, downloading transcript summaries, and applying for paper re-checking.',
    content: `How to Verify Your GCUF Examination Result\n1. Keep your university registration number and roll number ready.\n2. Check departmental notice boards and the official GCUF examination portal for gazette publication.\n3. Review sessional, mid-term, and final examination marks carefully.\n\nPaper Re-Checking Guidelines\nStudents seeking re-totaling or script inspection must submit the prescribed fee challan within 15 days of result declaration through the Controller of Examinations office.`,
    thumbnailUrl: '/src/assets/images/thumb_results_updates_1797321170446.jpg',
    sourceReference: 'Controller of Examinations Guidelines',
    authorName: 'GCUF Knowledge Tree Editorial Team',
    seoTitle: 'GCUF Semester Results & Re-Checking Guide',
    metaDescription: 'Learn how to verify GCUF semester examination results, download gazettes, and apply for paper re-checking within 15 days.',
    focusKeyword: 'GCUF Semester Results Guide',
    directAnswer: 'GCUF students can check semester and affiliated college results via the official examination portal or departmental gazettes using their roll and registration numbers, and apply for paper re-checking within 15 days of declaration.',
    keyTakeaways: [
      'Check results with university registration number and roll number.',
      'Verify sessional, mid-term, and final mark breakdowns.',
      'Re-checking applications must be submitted within 15 days of result announcement.',
    ],
    faqs: [
      {
        question: 'How many days do GCUF students have to apply for paper re-checking?',
        answer: 'Applications and prescribed fee challans for GCUF paper re-checking must be submitted within 15 days of official result declaration.',
      },
    ],
    entityTags: ['GCUF', 'Controller of Examinations', 'Semester Results', 'Re-Checking'],
    keywords: ['GCUF Results', 'Semester Result', 'Transcript', 'Re-checking', 'Examination'],
    isPublished: true,
    publishedAt: '2026-02-03',
  },
  {
    slug: 'hec-peef-honhaar-scholarship-guide-gcuf',
    title: 'Merit & Need-Based Scholarships Guide for GCUF Students (PEEF & HEC)',
    category: 'scholarships',
    department: 'Student Financial Aid',
    degreeProgram: 'BS / MS Programs',
    semester: 'All Semesters',
    academicYear: '2026',
    description: 'Eligibility criteria, required income affidavits, CGPA thresholds, and document checklist for PEEF, HEC Need-Based, and Honhaar scholarships at GCUF.',
    content: `Active Scholarship Pathways for GCUF Students\n1. HEC Need-Based Scholarship: Covers tuition and monthly stipend for deserving students enrolled in eligible BS programs.\n2. Punjab Educational Endowment Fund (PEEF): Merit and need-based support for Punjab domiciled students.\n3. Honhaar Merit Scholarship Program: Merit scholarships for undergraduate students across recognized departments.\n\nRequired Document Checklist\n- Attested CNIC copies of student and father/guardian.\n- Verified monthly income certificate / salary slip.\n- Previous academic transcripts and current semester fee challan.\n- Recent utility bills (electricity and gas).`,
    thumbnailUrl: '/src/assets/images/thumb_scholarships_1797321170402.jpg',
    sourceReference: 'Directorate of Financial Assistance',
    authorName: 'GCUF Knowledge Tree Editorial Team',
    seoTitle: 'GCUF Scholarships Guide — PEEF, HEC Need-Based & Honhaar',
    metaDescription: 'Complete eligibility criteria and document checklist for PEEF, HEC Need-Based, and Honhaar scholarships for GCUF students.',
    focusKeyword: 'GCUF Scholarships PEEF HEC',
    directAnswer: 'GCUF students can apply for HEC Need-Based, PEEF, and Honhaar Merit Scholarships by submitting attested CNICs, verified guardian income slips, academic transcripts, fee challans, and recent utility bills to Financial Aid.',
    keyTakeaways: [
      'Covers HEC Need-Based, PEEF, and Honhaar Merit scholarship pathways.',
      'Requires attested CNICs, income affidavit, transcripts, and utility bills.',
      'Check CGPA continuation rules with Directorate of Financial Assistance.',
    ],
    faqs: [
      {
        question: 'What documents are needed for GCUF need-based scholarships?',
        answer: 'Applicants need attested CNIC copies (student and guardian), verified monthly income certificate or salary slip, previous transcripts, current fee challan, and recent utility bills.',
      },
    ],
    entityTags: ['GCUF', 'PEEF Scholarship', 'HEC Need-Based', 'Honhaar Scholarship'],
    keywords: ['GCUF Scholarships', 'PEEF', 'HEC Need Based', 'Honhaar Scholarship', 'Financial Aid'],
    isPublished: true,
    publishedAt: '2026-01-29',
  },
  {
    slug: 'gcuf-undergraduate-postgraduate-admissions-checklist',
    title: 'GCUF BS & MS Admissions Schedule, Merit Calculation & Document Checklist',
    category: 'admissions',
    department: 'Admissions Directorate',
    degreeProgram: 'BS / MS / MPhil',
    semester: '1st Semester',
    academicYear: '2026',
    description: 'Complete admission guide for GCUF Main Campus and New Campus programs: merit formula, entry test requirements, and verification documents.',
    content: `GCUF Admission Eligibility & Merit Formula\n1. Undergraduate (BS 4-Year): Intermediate / FSc / FA / ICS / ICom with minimum 45% marks (higher for specialized programs).\n2. Merit Calculation: Weighted combination of Matriculation and Intermediate obtained marks (plus entry test where applicable).\n3. Postgraduate (MS / MPhil): 16 years of education with minimum 2.50 CGPA or equivalent and GAT/Departmental test.\n\nDocuments Required at Interview\n- Original Matric, Intermediate, and Character Certificates.\n- Equivalence certificate (for O/A Levels).\n- Domicile, CNIC/B-Form, and passport-sized photographs.`,
    thumbnailUrl: '/src/assets/images/thumb_admissions_1797321170561.jpg',
    sourceReference: 'GCUF Admissions Directorate',
    authorName: 'GCUF Knowledge Tree Editorial Team',
    seoTitle: 'GCUF BS & MS Admissions Guide — Eligibility & Merit',
    metaDescription: 'Prepare for GCUF BS and MS admissions with eligibility criteria, merit calculation rules, and interview verification documents.',
    focusKeyword: 'GCUF BS MS Admissions',
    directAnswer: 'GCUF BS 4-year admissions require at least 45% in Intermediate (weighted with Matric marks), while MS/MPhil admissions require 16 years of education with a minimum 2.50 CGPA and qualifying GAT or departmental entry test.',
    keyTakeaways: [
      'BS eligibility starts at 45% Intermediate marks (program-specific minimums vary).',
      'MS/MPhil requires 16-year degree with 2.50 CGPA plus GAT or departmental test.',
      'Bring original certificates, domicile, CNIC/B-Form, and equivalence if applicable.',
    ],
    faqs: [
      {
        question: 'What is the minimum CGPA for GCUF MS/MPhil admission?',
        answer: 'Applicants generally need 16 years of education with at least 2.50 CGPA (or equivalent annual percentage) plus a valid GAT or departmental test.',
      },
    ],
    entityTags: ['GCUF', 'Admissions Directorate', 'BS Merit List', 'MS MPhil'],
    keywords: ['GCUF Admissions', 'Merit List', 'BS Admission', 'Entry Test', 'Checklist'],
    isPublished: true,
    publishedAt: '2026-01-24',
  },
  {
    slug: 'environmental-economics-study-material-bs-economics',
    title: 'BS Economics 7th Semester — Environmental Economics Study Material',
    category: 'notes',
    department: 'Economics',
    degreeProgram: 'BS Economics',
    semester: '7th Semester',
    academicYear: '2025-2026',
    description: 'Detailed notes on market failure, Coase theorem, Pigouvian taxation, tradable emission permits, and contingent valuation methods for BS Economics 7th Semester.',
    content: `Environmental Economics Study Material\nPrepared for GCUF BS Economics 7th Semester.\n\nCore Topics\n1. Market Failure & Externalities: Private vs. social marginal costs and benefits.\n2. Policy Instruments: Pigouvian taxes, pollution abatement subsidies, and cap-and-trade permit markets.\n3. Property Rights & Coase Theorem: Bargaining solutions under zero transaction costs.\n4. Environmental Valuation: Contingent valuation, hedonic pricing, and travel cost method.\n5. Sustainable Development & Climate Policy: Intergenerational equity and discounting.`,
    thumbnailUrl: '/src/assets/images/thumb_quality_notes_1797321170157.jpg',
    sourceReference: 'GCUF Department of Economics',
    authorName: 'GCUF Knowledge Tree Editorial Team',
    seoTitle: 'BS Economics 7th Semester Environmental Economics Notes — GCUF',
    metaDescription: 'Study GCUF BS Economics 7th Semester notes covering externalities, Coase theorem, Pigouvian taxes, and environmental valuation.',
    focusKeyword: 'GCUF BS Economics 7th Semester Notes',
    directAnswer: 'GCUF BS Economics 7th Semester Environmental Economics notes explain negative externalities, Pigouvian taxation, cap-and-trade permits, Coase theorem property-rights bargaining, and contingent/hedonic valuation methods.',
    keyTakeaways: [
      'Contrasts private marginal costs against social marginal costs.',
      'Explains Pigouvian taxes, subsidies, and tradable emission permits.',
      'Covers Coase theorem and non-market valuation techniques.',
    ],
    faqs: [
      {
        question: 'Which valuation methods are covered in BS Economics 7th Semester notes?',
        answer: 'The study material covers contingent valuation, hedonic pricing, and the travel cost method alongside Pigouvian and Coasean policy solutions.',
      },
    ],
    entityTags: ['GCUF', 'BS Economics', '7th Semester', 'Environmental Economics'],
    keywords: ['Environmental Economics', 'BS Economics', 'Coase Theorem', 'Pigouvian Tax', 'Study Material'],
    isPublished: true,
    publishedAt: '2026-01-19',
  },
];
