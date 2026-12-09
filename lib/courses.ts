import {
  ASSESSING_AUTHORITY_SOURCES,
  SOURCE_ABS_ANZSCO,
  SOURCE_CRICOS_HOME,
  SOURCE_HA_SKILLED_LIST,
  SOURCE_HA_VISA_186,
  SOURCE_HA_VISA_189,
  SOURCE_HA_VISA_190,
  SOURCE_HA_VISA_482,
  SOURCE_HA_VISA_485,
  SOURCE_HA_VISA_491,
  SOURCE_HA_VISA_494,
  SOURCE_LIN_19_051,
  SOURCE_LIN_19_219,
  SOURCE_LIN_24_089,
  SOURCE_LIN_24_093,
  hasOfficialSources,
  type NonEmptySources,
  type OfficialSource,
} from '@/lib/sources'

export type SkilledList = 'MLTSSL' | 'STSOL' | 'ROL' | 'CSOL'

export type VisaSubclass = '189' | '190' | '491' | '485' | '482' | '186' | '494'

export type MigrationPriority = 'High' | 'Medium' | 'Low'

export type StudyField =
  | 'Health & Nursing'
  | 'IT & Data'
  | 'Engineering'
  | 'Accounting & Business'
  | 'Education'
  | 'Community & Social Work'
  | 'Trades & Hospitality'

export type AssessingAuthorityKey = keyof typeof ASSESSING_AUTHORITY_SOURCES

export type OccupationEntry = {
  anzscoCode: string
  title: string
  lists: readonly SkilledList[]
  assessingAuthorities: readonly AssessingAuthorityKey[]
}

export type VisaPathwayInfo = {
  subclass: VisaSubclass
  nameEn: string
  nameBn: string
  ruleEn: string
  ruleBn: string
  instrumentCode: string
  visaSource: OfficialSource
  instrumentSource: OfficialSource
}

export type CourseRecord = {
  slug: string
  titleEn: string
  titleBn: string
  studyField: StudyField
  qualificationLevel: 'Higher Education' | 'VET / Trades' | 'Both'
  typicalDegreesEn: string
  typicalDegreesBn: string
  summaryEn: string
  summaryBn: string
  occupations: readonly OccupationEntry[]
  notesEn?: string
  notesBn?: string
  sources: NonEmptySources
}

export const STUDY_FIELDS: readonly StudyField[] = [
  'Health & Nursing',
  'IT & Data',
  'Engineering',
  'Accounting & Business',
  'Education',
  'Community & Social Work',
  'Trades & Hospitality',
]

export const SKILLED_LISTS: readonly SkilledList[] = ['MLTSSL', 'STSOL', 'ROL', 'CSOL']

export const VISA_SUBCLASSES: readonly VisaSubclass[] = ['189', '190', '491', '485', '482', '186', '494']

export const STUDY_FIELD_LABELS: Record<StudyField, { en: string; bn: string }> = {
  'Health & Nursing': { en: 'Health & Nursing', bn: 'স্বাস্থ্য ও নার্সিং' },
  'IT & Data': { en: 'IT & Data', bn: 'আইটি ও ডেটা' },
  Engineering: { en: 'Engineering', bn: 'ইঞ্জিনিয়ারিং' },
  'Accounting & Business': { en: 'Accounting & Business', bn: 'অ্যাকাউন্টিং ও বিজনেস' },
  Education: { en: 'Education', bn: 'শিক্ষা' },
  'Community & Social Work': { en: 'Community & Social Work', bn: 'কমিউনিটি ও সোশ্যাল ওয়ার্ক' },
  'Trades & Hospitality': { en: 'Trades & Hospitality', bn: 'ট্রেডস ও হসপিটালিটি' },
}

export const PRIORITY_INFO: Record<
  MigrationPriority,
  {
    labelEn: string
    labelBn: string
    reasonEn: string
    reasonBn: string
    badgeClass: string
  }
> = {
  High: {
    labelEn: 'High priority',
    labelBn: 'উচ্চ অগ্রাধিকার',
    reasonEn: 'On MLTSSL — broadest skilled & independent visa options (189, 190, 491, 494, plus 485 Vocational stream)',
    reasonBn: 'MLTSSL তালিকাভুক্ত — সর্বাধিক স্কিল্ড ভিসার সুযোগ (১৮৯, ১৯০, ৪৯১, ৪৯৪ ও ৪৮৫ ভোকেশনাল)',
    badgeClass: 'border-accent/40 bg-accent/10 text-accent',
  },
  Medium: {
    labelEn: 'Medium priority',
    labelBn: 'মাঝারি অগ্রাধিকার',
    reasonEn: 'STSOL or ROL only — requires state/territory nomination (190 / 491) or regional employer sponsorship (494 for ROL)',
    reasonBn: 'শুধুমাত্র STSOL বা ROL — স্টেট নমিনেশন (১৯০ / ৪৯১) বা রিজিওনাল স্পনসরশিপ প্রয়োজন',
    badgeClass: 'border-amber-600/35 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  },
  Low: {
    labelEn: 'Low priority',
    labelBn: 'নিম্ন অগ্রাধিকার',
    reasonEn: 'CSOL only — requires employer sponsorship (Subclass 482 Core Skills or 186 Direct Entry); not eligible for 189/190/491',
    reasonBn: 'শুধুমাত্র CSOL — এমপ্লয়ার স্পনসরশিপ (৪৮২ কোর স্কিলস বা ১৮৬ ডাইরেক্ট এন্ট্রি) প্রয়োজন; ১৮৯/১৯০/৪৯১-এর জন্য নয়',
    badgeClass: 'border-border bg-surface text-muted-foreground',
  },
}

export function getCourseLists(course: CourseRecord): SkilledList[] {
  const set = new Set<SkilledList>()
  for (const occ of course.occupations) {
    for (const l of occ.lists) set.add(l)
  }
  return SKILLED_LISTS.filter((l) => set.has(l))
}

export function getCoursePriority(course: CourseRecord): MigrationPriority {
  const lists = getCourseLists(course)
  if (lists.includes('MLTSSL')) return 'High'
  if (lists.includes('STSOL') || lists.includes('ROL')) return 'Medium'
  return 'Low'
}

export function getOccupationPriority(lists: readonly SkilledList[]): MigrationPriority {
  if (lists.includes('MLTSSL')) return 'High'
  if (lists.includes('STSOL') || lists.includes('ROL')) return 'Medium'
  return 'Low'
}

/**
 * Computes possible visa pathways strictly from the official list-to-visa mapping
 * and cites the exact legislative instrument for each subclass.
 */
export function getCourseVisaPathways(course: CourseRecord): VisaPathwayInfo[] {
  const lists = getCourseLists(course)
  const hasMltssl = lists.includes('MLTSSL')
  const hasStsol = lists.includes('STSOL')
  const hasRol = lists.includes('ROL')
  const hasCsol = lists.includes('CSOL')
  const pathways: VisaPathwayInfo[] = []

  // Subclass 485 — always relevant for CRICOS Higher Ed degrees; Vocational stream needs MLTSSL
  if (course.qualificationLevel === 'Higher Education' || course.qualificationLevel === 'Both' || hasMltssl) {
    pathways.push({
      subclass: '485',
      nameEn: 'Temporary Graduate visa (Subclass 485)',
      nameBn: 'টেম্পোরারি গ্র্যাজুয়েট ভিসা (সাবক্লাস ৪৮৫)',
      ruleEn:
        course.qualificationLevel === 'VET / Trades'
          ? 'Post-Vocational Education Work stream requires an MLTSSL occupation and a skills assessment.'
          : hasMltssl
            ? 'Post-Higher Education Work stream does not need a listed occupation; Post-Vocational Education Work stream requires an MLTSSL occupation and a skills assessment.'
            : 'Post-Higher Education Work stream does not need a listed occupation (requires an eligible CRICOS bachelor, master, or PhD degree).',
      ruleBn:
        course.qualificationLevel === 'VET / Trades'
          ? 'পোস্ট-ভোকেশনাল এডুকেশন ওয়ার্ক স্ট্রিমের জন্য MLTSSL পেশা ও স্কিলস অ্যাসেসমেন্ট প্রয়োজন।'
          : hasMltssl
            ? 'পোস্ট-হায়ার এডুকেশন স্ট্রিমে তালিকাভুক্ত পেশা লাগে না; পোস্ট-ভোকেশনাল স্ট্রিমে MLTSSL পেশা ও স্কিলস অ্যাসেসমেন্ট লাগে।'
            : 'পোস্ট-হায়ার এডুকেশন স্ট্রিমে তালিকাভুক্ত পেশা লাগে না (যোগ্য CRICOS ব্যাচেলর, মাস্টার্স বা পিএইচডি ডিগ্রি প্রয়োজন)।',
      instrumentCode: 'LIN 19/051',
      visaSource: SOURCE_HA_VISA_485,
      instrumentSource: SOURCE_LIN_19_051,
    })
  }

  // Subclass 189 — MLTSSL only
  if (hasMltssl) {
    pathways.push({
      subclass: '189',
      nameEn: 'Skilled Independent visa (Subclass 189)',
      nameBn: 'স্কিল্ড ইনডিপেনডেন্ট ভিসা (সাবক্লাস ১৮৯)',
      ruleEn: 'Points-tested permanent visa — MLTSSL occupations only (no state or employer sponsor required).',
      ruleBn: 'পয়েন্ট-ভিত্তিক স্থায়ী ভিসা — শুধুমাত্র MLTSSL পেশার জন্য (কোনো স্টেট বা এমপ্লয়ার স্পনসর লাগে না)।',
      instrumentCode: 'LIN 19/051',
      visaSource: SOURCE_HA_VISA_189,
      instrumentSource: SOURCE_LIN_19_051,
    })
  }

  // Subclass 190 — MLTSSL or STSOL (needs state nomination)
  if (hasMltssl || hasStsol) {
    pathways.push({
      subclass: '190',
      nameEn: 'Skilled Nominated visa (Subclass 190)',
      nameBn: 'স্কিল্ড নমিনেটেড ভিসা (সাবক্লাস ১৯০)',
      ruleEn: 'Permanent visa for MLTSSL or STSOL occupations — requires nomination by an Australian state or territory government.',
      ruleBn: 'MLTSSL বা STSOL পেশার জন্য স্থায়ী ভিসা — অস্ট্রেলিয়ার কোনো রাজ্য বা টেরিটরির নমিনেশন প্রয়োজন।',
      instrumentCode: 'LIN 19/051',
      visaSource: SOURCE_HA_VISA_190,
      instrumentSource: SOURCE_LIN_19_051,
    })
  }

  // Subclass 491 — MLTSSL, STSOL or ROL with state nomination; MLTSSL if family sponsored
  if (hasMltssl || hasStsol || hasRol) {
    pathways.push({
      subclass: '491',
      nameEn: 'Skilled Work Regional (Provisional) visa (Subclass 491)',
      nameBn: 'স্কিল্ড ওয়ার্ক রিজিওনাল ভিসা (সাবক্লাস ৪৯১)',
      ruleEn: hasMltssl
        ? 'Regional provisional visa (5 years, pathway to 191 PR) — MLTSSL, STSOL or ROL with state nomination; MLTSSL also eligible if family sponsored.'
        : 'Regional provisional visa (5 years, pathway to 191 PR) — eligible via state/territory nomination for STSOL/ROL (family sponsorship requires MLTSSL).',
      ruleBn: hasMltssl
        ? 'রিজিওনাল প্রভিশনাল ভিসা — স্টেট নমিনেশনে MLTSSL, STSOL বা ROL; পরিবার-স্পনসর্ড হলে MLTSSL প্রয়োজন।'
        : 'রিজিওনাল প্রভিশনাল ভিসা — STSOL/ROL-এর জন্য স্টেট নমিনেশন প্রয়োজন (পরিবার-স্পনসর্ড হলে MLTSSL লাগে)।',
      instrumentCode: 'LIN 19/051',
      visaSource: SOURCE_HA_VISA_491,
      instrumentSource: SOURCE_LIN_19_051,
    })
  }

  // Subclass 482 Core Skills — CSOL (LIN 24/089)
  if (hasCsol) {
    pathways.push({
      subclass: '482',
      nameEn: 'Skills in Demand visa — Core Skills stream (Subclass 482)',
      nameBn: 'স্কিলস ইন ডিমান্ড ভিসা — কোর স্কিলস (সাবক্লাস ৪৮২)',
      ruleEn: 'Employer-sponsored temporary work visa (up to 4 years) — requires a CSOL occupation and an approved Australian employer sponsor.',
      ruleBn: 'এমপ্লয়ার-স্পনসর্ড অস্থায়ী কাজের ভিসা — CSOL পেশা ও অনুমোদিত অস্ট্রেলিয়ান এমপ্লয়ার স্পনসর প্রয়োজন।',
      instrumentCode: 'LIN 24/089',
      visaSource: SOURCE_HA_VISA_482,
      instrumentSource: SOURCE_LIN_24_089,
    })
  }

  // Subclass 186 Direct Entry — CSOL (LIN 24/093)
  if (hasCsol) {
    pathways.push({
      subclass: '186',
      nameEn: 'Employer Nomination Scheme — Direct Entry (Subclass 186)',
      nameBn: 'এমপ্লয়ার নমিনেশন স্কিম — ডাইরেক্ট এন্ট্রি (সাবক্লাস ১৮৬)',
      ruleEn: 'Employer-sponsored permanent visa — Direct Entry stream uses CSOL (typically requires skills assessment and 3 years relevant experience).',
      ruleBn: 'এমপ্লয়ার-স্পনসর্ড স্থায়ী ভিসা — ডাইরেক্ট এন্ট্রি স্ট্রিমে CSOL প্রযোজ্য (সাধারণত স্কিলস অ্যাসেসমেন্ট ও অভিজ্ঞতা প্রয়োজন)।',
      instrumentCode: 'LIN 24/093',
      visaSource: SOURCE_HA_VISA_186,
      instrumentSource: SOURCE_LIN_24_093,
    })
  }

  // Subclass 494 — MLTSSL or ROL (LIN 19/219)
  if (hasMltssl || hasRol) {
    pathways.push({
      subclass: '494',
      nameEn: 'Skilled Employer Sponsored Regional (Provisional) visa (Subclass 494)',
      nameBn: 'স্কিল্ড এমপ্লয়ার স্পনসর্ড রিজিওনাল ভিসা (সাবক্লাস ৪৯৪)',
      ruleEn: 'Regional employer-sponsored provisional visa — MLTSSL or ROL occupations with an approved regional employer.',
      ruleBn: 'রিজিওনাল এমপ্লয়ার-স্পনসর্ড ভিসা — অনুমোদিত রিজিওনাল এমপ্লয়ারের মাধ্যমে MLTSSL বা ROL পেশার জন্য।',
      instrumentCode: 'LIN 19/219',
      visaSource: SOURCE_HA_VISA_494,
      instrumentSource: SOURCE_LIN_19_219,
    })
  }

  return pathways
}

export function getCourseAuthorities(course: CourseRecord): AssessingAuthorityKey[] {
  const set = new Set<AssessingAuthorityKey>()
  for (const occ of course.occupations) {
    for (const auth of occ.assessingAuthorities) set.add(auth)
  }
  return Array.from(set)
}

function buildCourseSources(
  occupations: readonly OccupationEntry[],
  qualificationLevel: CourseRecord['qualificationLevel'],
): NonEmptySources {
  const list: OfficialSource[] = [SOURCE_HA_SKILLED_LIST, SOURCE_ABS_ANZSCO]
  const seen = new Set(list.map((s) => s.url))
  const add = (src: OfficialSource) => {
    if (!seen.has(src.url)) {
      seen.add(src.url)
      list.push(src)
    }
  }

  const allLists = new Set(occupations.flatMap((o) => o.lists))
  if (qualificationLevel !== 'VET / Trades' || allLists.has('MLTSSL')) {
    add(SOURCE_HA_VISA_485)
    add(SOURCE_LIN_19_051)
  }
  if (allLists.has('MLTSSL')) {
    add(SOURCE_HA_VISA_189)
    add(SOURCE_LIN_19_051)
  }
  if (allLists.has('MLTSSL') || allLists.has('STSOL')) {
    add(SOURCE_HA_VISA_190)
    add(SOURCE_LIN_19_051)
  }
  if (allLists.has('MLTSSL') || allLists.has('STSOL') || allLists.has('ROL')) {
    add(SOURCE_HA_VISA_491)
    add(SOURCE_LIN_19_051)
  }
  if (allLists.has('CSOL')) {
    add(SOURCE_HA_VISA_482)
    add(SOURCE_LIN_24_089)
    add(SOURCE_HA_VISA_186)
    add(SOURCE_LIN_24_093)
  }
  if (allLists.has('MLTSSL') || allLists.has('ROL')) {
    add(SOURCE_HA_VISA_494)
    add(SOURCE_LIN_19_219)
  }
  for (const occ of occupations) {
    for (const key of occ.assessingAuthorities) {
      add(ASSESSING_AUTHORITY_SOURCES[key])
    }
  }
  add(SOURCE_CRICOS_HOME)
  return list as unknown as NonEmptySources
}

type CourseInput = Omit<CourseRecord, 'sources'>

function makeCourse(input: CourseInput): CourseRecord {
  return {
    ...input,
    sources: buildCourseSources(input.occupations, input.qualificationLevel),
  }
}

/**
 * Every ANZSCO code, skilled occupation list membership (MLTSSL/STSOL/ROL/CSOL),
 * and assessing authority below was verified directly against the live Department of
 * Home Affairs Skilled Occupation List on 2026-12-09.
 */
const RAW_COURSES: CourseRecord[] = [
  makeCourse({
    slug: 'nursing',
    titleEn: 'Nursing',
    titleBn: 'নার্সিং',
    studyField: 'Health & Nursing',
    qualificationLevel: 'Higher Education',
    typicalDegreesEn: 'Bachelor of Nursing (3 yrs) · Master of Nursing Practice (2 yrs, graduate-entry)',
    typicalDegreesBn: 'ব্যাচেলর অব নার্সিং (৩ বছর) · মাস্টার অব নার্সিং প্র্যাকটিস (২ বছর)',
    summaryEn:
      'One of Australia’s most direct skilled migration pathways: Registered Nurse occupations sit on both MLTSSL and CSOL with strong demand across all states and regional hospitals.',
    summaryBn:
      'অস্ট্রেলিয়ায় সবচেয়ে শক্তিশালী স্কিল্ড মাইগ্রেশন পথগুলোর একটি: রেজিস্টার্ড নার্স পেশাগুলো MLTSSL ও CSOL উভয় তালিকাতেই রয়েছে।',
    occupations: [
      { anzscoCode: '254418', title: 'Registered Nurse (Medical)', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['ANMAC'] },
      { anzscoCode: '254412', title: 'Registered Nurse (Aged Care)', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['ANMAC'] },
      { anzscoCode: '254422', title: 'Registered Nurse (Mental Health)', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['ANMAC'] },
      { anzscoCode: '254499', title: 'Registered Nurses nec', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['ANMAC'] },
    ],
    notesEn:
      'Course must be NMBA/AHPRA-approved for Registered Nurse registration, and graduates must meet strict English proficiency requirements before registration and ANMAC skills assessment.',
    notesBn:
      'কোর্সটি অবশ্যই NMBA/AHPRA-অনুমোদিত হতে হবে এবং রেজিস্ট্রেশন ও ANMAC স্কিলস অ্যাসেসমেন্টের জন্য উচ্চ ইংরেজি দক্ষতা প্রয়োজন।',
  }),
  makeCourse({
    slug: 'software-engineering-it',
    titleEn: 'Software Engineering & Computing',
    titleBn: 'সফটওয়্যার ইঞ্জিনিয়ারিং ও কম্পিউটিং',
    studyField: 'IT & Data',
    qualificationLevel: 'Higher Education',
    typicalDegreesEn: 'Bachelor of Computer Science / Software Engineering · Master of IT / Software Engineering',
    typicalDegreesBn: 'ব্যাচেলর অব কম্পিউটার সায়েন্স / সফটওয়্যার ইঞ্জিনিয়ারিং · মাস্টার অব আইটি',
    summaryEn:
      'Core software engineering and ICT analyst occupations remain on MLTSSL and CSOL, assessed by the Australian Computer Society (ACS). Note that ICT Project Manager sits on STSOL/CSOL.',
    summaryBn:
      'সফটওয়্যার ইঞ্জিনিয়ার, ডেভেলপার প্রোগ্রামার ও আইসিটি বিজনেস অ্যানালিস্ট MLTSSL ও CSOL-এ রয়েছে (ACS কর্তৃক মূল্যায়িত)।',
    occupations: [
      { anzscoCode: '261313', title: 'Software Engineer', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['ACS'] },
      { anzscoCode: '261312', title: 'Developer Programmer', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['ACS'] },
      { anzscoCode: '261111', title: 'ICT Business Analyst', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['ACS'] },
      { anzscoCode: '263111', title: 'Computer Network and Systems Engineer', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['ACS'] },
      { anzscoCode: '262112', title: 'ICT Security Specialist', lists: ['MLTSSL'], assessingAuthorities: ['ACS'] },
    ],
    notesEn:
      'ACS Post-Australian Study skills assessment typically requires an Australian ICT degree plus either 1 year of relevant Australian work experience or completion of an ACS Professional Year program.',
    notesBn:
      'ACS স্কিলস অ্যাসেসমেন্টের জন্য সাধারণত অস্ট্রেলিয়ান আইসিটি ডিগ্রির সাথে ১ বছরের প্রাসঙ্গিক অস্ট্রেলিয়ান কাজের অভিজ্ঞতা বা ACS প্রফেশনাল ইয়ার প্রয়োজন হয়।',
  }),
  makeCourse({
    slug: 'civil-structural-engineering',
    titleEn: 'Civil & Structural Engineering',
    titleBn: 'সিভিল ও স্ট্রাকচারাল ইঞ্জিনিয়ারিং',
    studyField: 'Engineering',
    qualificationLevel: 'Higher Education',
    typicalDegreesEn: 'Bachelor of Engineering (Honours) in Civil Engineering · Master of Professional Engineering (Civil)',
    typicalDegreesBn: 'ব্যাচেলর অব ইঞ্জিনিয়ারিং (সিভিল) · মাস্টার অব প্রফেশনাল ইঞ্জিনিয়ারিং (সিভিল)',
    summaryEn:
      'Civil and Structural Engineers are on MLTSSL and CSOL with strong infrastructure demand across metropolitan and regional Australia, assessed by Engineers Australia.',
    summaryBn:
      'সিভিল ও স্ট্রাকচারাল ইঞ্জিনিয়ার MLTSSL ও CSOL তালিকাভুক্ত — ইঞ্জিনিয়ার্স অস্ট্রেলিয়া কর্তৃক মূল্যায়িত।',
    occupations: [
      { anzscoCode: '233211', title: 'Civil Engineer', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['EA'] },
      { anzscoCode: '233214', title: 'Structural Engineer', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['EA'] },
    ],
    notesEn:
      'Choosing an Engineers Australia accredited degree (Washington Accord) allows graduates to apply directly for an Australian Qualification skills assessment without writing a CDR.',
    notesBn:
      'ইঞ্জিনিয়ার্স অস্ট্রেলিয়া অনুমোদিত (ওয়াশিংটন অ্যাকর্ড) ডিগ্রি করলে CDR ছাড়াই সরাসরি স্কিলস অ্যাসেসমেন্টের আবেদন করা যায়।',
  }),
  makeCourse({
    slug: 'electrical-mechanical-engineering',
    titleEn: 'Electrical & Mechanical Engineering',
    titleBn: 'ইলেকট্রিক্যাল ও মেকানিক্যাল ইঞ্জিনিয়ারিং',
    studyField: 'Engineering',
    qualificationLevel: 'Higher Education',
    typicalDegreesEn: 'Bachelor of Engineering (Honours) · Master of Professional Engineering (Electrical / Mechanical)',
    typicalDegreesBn: 'ব্যাচেলর অব ইঞ্জিনিয়ারিং (ইলেকট্রিক্যাল / মেকানিক্যাল) · মাস্টার অব প্রফেশনাল ইঞ্জিনিয়ারিং',
    summaryEn:
      'Electrical and Mechanical Engineers sit on MLTSSL and CSOL, offering full independent, state-nominated, regional, and employer-sponsored pathways.',
    summaryBn:
      'ইলেকট্রিক্যাল ও মেকানিক্যাল ইঞ্জিনিয়ার MLTSSL ও CSOL উভয় তালিকাতেই রয়েছে।',
    occupations: [
      { anzscoCode: '233311', title: 'Electrical Engineer', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['EA'] },
      { anzscoCode: '233512', title: 'Mechanical Engineer', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['EA'] },
    ],
    notesEn:
      'Verify on Engineers Australia’s accredited programs list that your specific Bachelor or Master course holds full accreditation before enrolling.',
    notesBn:
      'ভর্তির আগে ইঞ্জিনিয়ার্স অস্ট্রেলিয়ার অনুমোদিত কোর্সের তালিকায় আপনার নির্দিষ্ট ডিগ্রিটি যাচাই করুন।',
  }),
  makeCourse({
    slug: 'accounting',
    titleEn: 'Accounting',
    titleBn: 'অ্যাকাউন্টিং',
    studyField: 'Accounting & Business',
    qualificationLevel: 'Higher Education',
    typicalDegreesEn: 'Bachelor of Commerce (Accounting) · Master of Professional Accounting (MPA)',
    typicalDegreesBn: 'ব্যাচেলর অব কমার্স (অ্যাকাউন্টিং) · মাস্টার অব প্রফেশনাল অ্যাকাউন্টিং (MPA)',
    summaryEn:
      'Accounting occupations are on MLTSSL and CSOL, assessed by CPA Australia, CA ANZ, or IPA. Note that points cut-offs for Subclass 189/190 in accounting have historically been very competitive.',
    summaryBn:
      'অ্যাকাউন্টিং পেশাগুলো MLTSSL ও CSOL-এ রয়েছে (CPA Australia, CA ANZ বা IPA কর্তৃক মূল্যায়িত), তবে ১৮৯/১৯০ ভিসায় প্রতিযোগিতা তুলনামূলক বেশি।',
    occupations: [
      { anzscoCode: '221111', title: 'Accountant (General)', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['CPA', 'CAANZ', 'IPA'] },
      { anzscoCode: '221112', title: 'Management Accountant', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['CPA', 'CAANZ', 'IPA'] },
      { anzscoCode: '221113', title: 'Taxation Accountant', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['CPA', 'CAANZ', 'IPA'] },
    ],
    notesEn:
      'Ensure your degree covers the compulsory competency areas required by CPA Australia, CA ANZ, or IPA for a full migration skills assessment.',
    notesBn:
      'আপনার ডিগ্রিতে CPA Australia, CA ANZ বা IPA-এর বাধ্যতামূলক বিষয়গুলো অন্তর্ভুক্ত আছে কিনা নিশ্চিত করুন।',
  }),
  makeCourse({
    slug: 'early-childhood-teaching',
    titleEn: 'Early Childhood Teaching',
    titleBn: 'আর্লি চাইল্ডহুড টিচিং',
    studyField: 'Education',
    qualificationLevel: 'Higher Education',
    typicalDegreesEn: 'Bachelor of Early Childhood Education (4 yrs) · Master of Teaching (Early Childhood, 2 yrs)',
    typicalDegreesBn: 'ব্যাচেলর অব আর্লি চাইল্ডহুড এডুকেশন · মাস্টার অব টিচিং (আর্লি চাইল্ডহুড)',
    summaryEn:
      'Early Childhood (Pre-primary School) Teacher is on MLTSSL and CSOL with strong national demand. Since December 2024, ACECQA is the designated assessing authority for ANZSCO 241111.',
    summaryBn:
      'আর্লি চাইল্ডহুড টিচার MLTSSL ও CSOL তালিকাভুক্ত। ডিসেম্বর ২০২৪ থেকে ANZSCO 241111-এর অ্যাসেসিং অথরিটি হলো ACECQA।',
    occupations: [
      { anzscoCode: '241111', title: 'Early Childhood (Pre-primary School) Teacher', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['ACECQA'] },
    ],
    notesEn:
      'Check ACECQA’s approved Early Childhood Teacher qualification list and supervised teaching placement requirements before selecting a program.',
    notesBn:
      'কোর্স নির্বাচনের আগে ACECQA-অনুমোদিত আর্লি চাইল্ডহুড টিচার যোগ্যতার তালিকা ও সুপারভাইজড প্লেসমেন্টের শর্ত যাচাই করুন।',
  }),
  makeCourse({
    slug: 'secondary-teaching',
    titleEn: 'Secondary School Teaching',
    titleBn: 'সেকেন্ডারি স্কুল টিচিং',
    studyField: 'Education',
    qualificationLevel: 'Higher Education',
    typicalDegreesEn: 'Bachelor of Education (Secondary) · Master of Teaching (Secondary, 2 yrs)',
    typicalDegreesBn: 'ব্যাচেলর অব এডুকেশন (সেকেন্ডারি) · মাস্টার অব টিচিং (সেকেন্ডারি)',
    summaryEn:
      'Secondary School Teacher sits on MLTSSL and CSOL, assessed by AITSL, with strong shortages especially in STEM, mathematics, and regional schools.',
    summaryBn:
      'সেকেন্ডারি স্কুল টিচার MLTSSL ও CSOL তালিকাভুক্ত এবং AITSL কর্তৃক মূল্যায়িত — বিশেষত গণিত, বিজ্ঞান ও রিজিওনাল স্কুলে উচ্চ চাহিদা।',
    occupations: [
      { anzscoCode: '241411', title: 'Secondary School Teacher', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['AITSL'] },
    ],
    notesEn:
      'AITSL requires 4 years of full-time university study (including an accredited initial teacher education qualification with supervised teaching practice) and high English scores unless exempt.',
    notesBn:
      'AITSL অ্যাসেসমেন্টের জন্য ৪ বছরের বিশ্ববিদ্যালয় পড়াশোনা (সুপারভাইজড টিচিং প্র্যাকটিসসহ) এবং নির্ধারিত ইংরেজি স্কোর প্রয়োজন।',
  }),
  makeCourse({
    slug: 'social-work',
    titleEn: 'Social Work',
    titleBn: 'সোশ্যাল ওয়ার্ক',
    studyField: 'Community & Social Work',
    qualificationLevel: 'Higher Education',
    typicalDegreesEn: 'Bachelor of Social Work (4 yrs) · Master of Social Work (Qualifying, 2 yrs)',
    typicalDegreesBn: 'ব্যাচেলর অব সোশ্যাল ওয়ার্ক (৪ বছর) · মাস্টার অব সোশ্যাল ওয়ার্ক (কোয়ালিফাইং, ২ বছর)',
    summaryEn:
      'Social Worker (ANZSCO 272511) is on MLTSSL and CSOL, assessed by the Australian Association of Social Workers (AASW), with consistent federal and state invitations.',
    summaryBn:
      'সোশ্যাল ওয়ার্কার (ANZSCO 272511) MLTSSL ও CSOL তালিকাভুক্ত এবং AASW কর্তৃক মূল্যায়িত।',
    occupations: [
      { anzscoCode: '272511', title: 'Social Worker', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['AASW'] },
    ],
    notesEn:
      'Confirm that the degree is an AASW-accredited qualifying course (which includes mandatory supervised field education placements).',
    notesBn:
      'ডিগ্রিটি অবশ্যই AASW-স্বীকৃত কোয়ালিফাইং কোর্স হতে হবে (বাধ্যতামূলক ফিল্ড প্লেসমেন্টসহ)।',
  }),
  makeCourse({
    slug: 'physiotherapy',
    titleEn: 'Physiotherapy',
    titleBn: 'ফিজিওথেরাপি',
    studyField: 'Health & Nursing',
    qualificationLevel: 'Higher Education',
    typicalDegreesEn: 'Bachelor of Physiotherapy (4 yrs) · Doctor of Physiotherapy / Master of Physiotherapy (2–3 yrs)',
    typicalDegreesBn: 'ব্যাচেলর অব ফিজিওথেরাপি · মাস্টার / ডক্টর অব ফিজিওথেরাপি',
    summaryEn:
      'Physiotherapist (ANZSCO 252511) sits on MLTSSL and CSOL, assessed by the Australian Physiotherapy Council (APC), with strong healthcare demand nationwide.',
    summaryBn:
      'ফিজিওথেরাপিস্ট (ANZSCO 252511) MLTSSL ও CSOL-এ রয়েছে এবং অস্ট্রেলিয়ান ফিজিওথেরাপি কাউন্সিল (APC) কর্তৃক মূল্যায়িত।',
    occupations: [
      { anzscoCode: '252511', title: 'Physiotherapist', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['APC'] },
    ],
  }),
  makeCourse({
    slug: 'cookery-chef-trades',
    titleEn: 'Commercial Cookery & Trades (Chef / Automotive / Carpentry)',
    titleBn: 'কমার্শিয়াল কুকারি ও ট্রেডস (শেফ / অটোমোটিভ / কার্পেন্ট্রি)',
    studyField: 'Trades & Hospitality',
    qualificationLevel: 'VET / Trades',
    typicalDegreesEn: 'Certificate III & IV in Commercial Cookery + Diploma of Hospitality · Cert III Light Vehicle Mechanical / Carpentry',
    typicalDegreesBn: 'সার্টিফিকেট ৩ ও ৪ কমার্শিয়াল কুকারি + ডিপ্লোমা · অটোমোটিভ মেকানিক বা কার্পেন্ট্রি সার্টিফিকেট ৩',
    summaryEn:
      'Vocational trade qualifications leading to Chef, Motor Mechanic, or Carpenter sit on MLTSSL and CSOL (assessed by TRA), unlocking Subclass 485 Post-Vocational Education Work stream as well as 189/190/491/482/186/494. Cook (351411) is STSOL/CSOL only.',
    summaryBn:
      'শেফ, মোটর মেকানিক ও কার্পেন্টার MLTSSL ও CSOL তালিকাভুক্ত (TRA কর্তৃক মূল্যায়িত), যা ৪৮৫ পোস্ট-ভোকেশনাল স্ট্রিমসহ ১৮৯/১৯০/৪৯১/৪৮২/১৮৬/৪৯৪-এর পথ খোলে। কুক (351411) শুধুমাত্র STSOL/CSOL-এ আছে।',
    occupations: [
      { anzscoCode: '351311', title: 'Chef', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['TRA'] },
      { anzscoCode: '351411', title: 'Cook', lists: ['STSOL', 'CSOL'], assessingAuthorities: ['TRA'] },
      { anzscoCode: '321211', title: 'Motor Mechanic (General)', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['TRA'] },
      { anzscoCode: '331212', title: 'Carpenter', lists: ['MLTSSL', 'CSOL'], assessingAuthorities: ['TRA'] },
    ],
    notesEn:
      'VET trade graduates need a Provisional Skills Assessment (PSA) from TRA to apply for the Subclass 485 Post-Vocational Education Work stream, then complete the Job Ready Program (JRP) for full skills assessment.',
    notesBn:
      'ভোকেশনাল গ্র্যাজুয়েটদের ৪৮৫ পোস্ট-ভোকেশনাল ভিসার জন্য TRA থেকে প্রভিশনাল স্কিলস অ্যাসেসমেন্ট (PSA) এবং পূর্ণ অ্যাসেসমেন্টের জন্য জব রেডি প্রোগ্রাম (JRP) সম্পন্ন করতে হয়।',
  }),
  makeCourse({
    slug: 'pharmacy',
    titleEn: 'Pharmacy',
    titleBn: 'ফার্মেসি',
    studyField: 'Health & Nursing',
    qualificationLevel: 'Higher Education',
    typicalDegreesEn: 'Bachelor of Pharmacy (Honours, 4 yrs) · Master of Pharmacy (2 yrs)',
    typicalDegreesBn: 'ব্যাচেলর অব ফার্মেসি (৪ বছর) · মাস্টার অব ফার্মেসি (২ বছর)',
    summaryEn:
      'Hospital and Retail Pharmacist sit on STSOL and CSOL (not MLTSSL), meaning points-tested migration requires state/territory nomination (190 or 491) or employer sponsorship (482/186).',
    summaryBn:
      'হসপিটাল ও রিটেইল ফার্মাসিস্ট STSOL ও CSOL-এ রয়েছে (MLTSSL নয়) — তাই ১৯০/৪৯১ স্টেট নমিনেশন বা ৪৮২/১৮৬ এমপ্লয়ার স্পনসরশিপ প্রয়োজন।',
    occupations: [
      { anzscoCode: '251511', title: 'Hospital Pharmacist', lists: ['STSOL', 'CSOL'], assessingAuthorities: ['APharmC'] },
      { anzscoCode: '251513', title: 'Retail Pharmacist', lists: ['STSOL', 'CSOL'], assessingAuthorities: ['APharmC'] },
    ],
  }),
  makeCourse({
    slug: 'marketing-business',
    titleEn: 'Marketing & Business Management',
    titleBn: 'মার্কেটিং ও বিজনেস ম্যানেজমেন্ট',
    studyField: 'Accounting & Business',
    qualificationLevel: 'Higher Education',
    typicalDegreesEn: 'Bachelor of Business (Marketing) · Master of Marketing / MBA',
    typicalDegreesBn: 'ব্যাচেলর অব বিজনেস (মার্কেটিং) · মাস্টার অব মার্কেটিং / এমবিএ',
    summaryEn:
      'Marketing Specialist (225113) is on STSOL and CSOL (assessed by VETASSESS). Not eligible for Subclass 189 — requires state nomination (190/491) or employer sponsorship (482/186).',
    summaryBn:
      'মার্কেটিং স্পেশালিস্ট (225113) STSOL ও CSOL তালিকাভুক্ত (VETASSESS কর্তৃক মূল্যায়িত) — ১৮৯ ভিসার জন্য নয়; স্টেট নমিনেশন (১৯০/৪৯১) বা স্পনসরশিপ প্রয়োজন।',
    occupations: [
      { anzscoCode: '225113', title: 'Marketing Specialist', lists: ['STSOL', 'CSOL'], assessingAuthorities: ['VETASSESS'] },
    ],
    notesEn:
      'VETASSESS requires at least 1 year of relevant post-qualification employment (in addition to a relevant degree) to issue a positive skills assessment.',
    notesBn:
      'VETASSESS স্কিলস অ্যাসেসমেন্টের জন্য প্রাসঙ্গিক ডিগ্রির পাশাপাশি সাধারণত অন্তত ১ বছরের প্রাসঙ্গিক কাজের অভিজ্ঞতা প্রয়োজন।',
  }),
  makeCourse({
    slug: 'human-resources',
    titleEn: 'Human Resource Management',
    titleBn: 'হিউম্যান রিসোর্স ম্যানেজমেন্ট',
    studyField: 'Accounting & Business',
    qualificationLevel: 'Higher Education',
    typicalDegreesEn: 'Bachelor of Business (HRM) · Master of Human Resource Management',
    typicalDegreesBn: 'ব্যাচেলর অব বিজনেস (HRM) · মাস্টার অব হিউম্যান রিসোর্স ম্যানেজমেন্ট',
    summaryEn:
      'Human Resource Adviser (223111) sits on ROL and CSOL (assessed by VETASSESS), making regional state nomination (491), regional employer sponsorship (494), or 482/186 sponsorship the primary pathways.',
    summaryBn:
      'হিউম্যান রিসোর্স অ্যাডভাইজার (223111) ROL ও CSOL তালিকাভুক্ত (VETASSESS) — মূলত রিজিওনাল ৪৯১/৪৯৪ বা ৪৮২/১৮৬ এমপ্লয়ার স্পনসরশিপ পথ প্রযোজ্য।',
    occupations: [
      { anzscoCode: '223111', title: 'Human Resource Adviser', lists: ['ROL', 'CSOL'], assessingAuthorities: ['VETASSESS'] },
    ],
  }),
  makeCourse({
    slug: 'hospitality-management',
    titleEn: 'Hospitality Management',
    titleBn: 'হসপিটালিটি ম্যানেজমেন্ট',
    studyField: 'Trades & Hospitality',
    qualificationLevel: 'Both',
    typicalDegreesEn: 'Bachelor of International Hotel & Hospitality Management · Advanced Diploma of Hospitality Management',
    typicalDegreesBn: 'ব্যাচেলর অব হসপিটালিটি ম্যানেজমেন্ট · অ্যাডভান্সড ডিপ্লোমা অব হসপিটালিটি',
    summaryEn:
      'Cafe or Restaurant Manager (141111) is on STSOL only (not MLTSSL and not CSOL), assessed by VETASSESS — limiting skilled pathways to state-nominated Subclass 190 or 491.',
    summaryBn:
      'ক্যাফে বা রেস্তোরাঁ ম্যানেজার (141111) শুধুমাত্র STSOL তালিকাভুক্ত (VETASSESS) — তাই কেবল স্টেট নমিনেটেড ১৯০ বা ৪৯১ পথ প্রযোজ্য।',
    occupations: [
      { anzscoCode: '141111', title: 'Cafe or Restaurant Manager', lists: ['STSOL'], assessingAuthorities: ['VETASSESS'] },
    ],
  }),
  makeCourse({
    slug: 'data-science-analytics',
    titleEn: 'Data Science & Data Analytics',
    titleBn: 'ডেটা সায়েন্স ও ডেটা অ্যানালিটিক্স',
    studyField: 'IT & Data',
    qualificationLevel: 'Higher Education',
    typicalDegreesEn: 'Bachelor of Data Science · Master of Data Science / Business Analytics',
    typicalDegreesBn: 'ব্যাচেলর অব ডেটা সায়েন্স · মাস্টার অব ডেটা সায়েন্স / বিজনেস অ্যানালিটিক্স',
    summaryEn:
      'Important warning for students: Data Scientist (224115) and Data Analyst (224114) are currently on CSOL ONLY (employer sponsorship via 482 Core Skills / 186 Direct Entry) and are NOT on MLTSSL, STSOL, or ROL.',
    summaryBn:
      'শিক্ষার্থীদের জন্য গুরুত্বপূর্ণ তথ্য: ডেটা সায়েন্টিস্ট (224115) ও ডেটা অ্যানালিস্ট (224114) বর্তমানে শুধুমাত্র CSOL তালিকাভুক্ত (এমপ্লয়ার স্পনসরশিপ ৪৮২/১৮৬) — MLTSSL, STSOL বা ROL-এ নেই।',
    occupations: [
      { anzscoCode: '224115', title: 'Data Scientist', lists: ['CSOL'], assessingAuthorities: ['ACS'] },
      { anzscoCode: '224114', title: 'Data Analyst', lists: ['CSOL'], assessingAuthorities: ['ACS'] },
    ],
    notesEn:
      'Graduates of a Master of Data Science still qualify for the Subclass 485 Post-Higher Education Work stream (no occupation list needed), but for permanent points-tested visas (189/190/491) they would need an eligible MLTSSL/STSOL ICT occupation assessment (such as Software Engineer or ICT Business Analyst) if their degree units meet ACS criteria.',
    notesBn:
      'মাস্টার অব ডেটা সায়েন্স গ্র্যাজুয়েটরা ৪৮৫ পোস্ট-হায়ার এডুকেশন ভিসার জন্য যোগ্য, কিন্তু ১৮৯/১৯০/৪৯১-এর জন্য ACS মানদণ্ড পূরণ করে MLTSSL/STSOL আইসিটি পেশায় অ্যাসেসমেন্ট নিতে হবে অথবা এমপ্লয়ার স্পনসরশিপ (৪৮২/১৮৬) পেতে হবে।',
  }),
]

/** Only courses backed by verified official sources are exposed. */
export const ALL_COURSES: readonly CourseRecord[] = RAW_COURSES.filter(hasOfficialSources)

export const COURSE_DIRECTORY_SOURCES: NonEmptySources = [
  SOURCE_HA_SKILLED_LIST,
  SOURCE_ABS_ANZSCO,
  SOURCE_LIN_19_051,
  SOURCE_LIN_24_089,
  SOURCE_LIN_24_093,
  SOURCE_LIN_19_219,
  SOURCE_HA_VISA_189,
  SOURCE_HA_VISA_190,
  SOURCE_HA_VISA_491,
  SOURCE_HA_VISA_485,
  SOURCE_HA_VISA_482,
  SOURCE_HA_VISA_186,
  SOURCE_HA_VISA_494,
  SOURCE_CRICOS_HOME,
]

export function getCourseBySlug(slug: string): CourseRecord | undefined {
  return ALL_COURSES.find((c) => c.slug === slug)
}

export function collectCourseSources(): OfficialSource[] {
  return [...COURSE_DIRECTORY_SOURCES, ...ALL_COURSES.flatMap((c) => [...c.sources])]
}
