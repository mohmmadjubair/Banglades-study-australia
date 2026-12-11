export type OfficialSource = {
  title: string
  url: string
  publisher: string
  /** ISO date string YYYY-MM-DD */
  dateAccessed: string
}

/**
 * Compile-time guarantee that every data record cites at least one official source.
 */
export type NonEmptySources = readonly [OfficialSource, ...OfficialSource[]]

export type SourcedRecord = {
  sources: NonEmptySources
}

export const DATE_ACCESSED = '2026-12-11' as const

export function hasOfficialSources(record: { sources?: readonly OfficialSource[] }): boolean {
  return Array.isArray(record.sources) && record.sources.length > 0
}

export function getLatestDateAccessed(sources: readonly OfficialSource[]): string {
  return sources.reduce((latest, src) => (src.dateAccessed > latest ? src.dateAccessed : latest), sources[0]?.dateAccessed ?? DATE_ACCESSED)
}

export function deduplicateSources(sources: readonly OfficialSource[]): OfficialSource[] {
  const map = new Map<string, OfficialSource>()
  for (const source of sources) {
    const existing = map.get(source.url)
    if (!existing || source.dateAccessed > existing.dateAccessed) {
      map.set(source.url, source)
    }
  }
  return Array.from(map.values())
}

export function groupSourcesByPublisher(sources: readonly OfficialSource[]): [string, OfficialSource[]][] {
  const unique = deduplicateSources(sources)
  const grouped = new Map<string, OfficialSource[]>()
  for (const src of unique) {
    const list = grouped.get(src.publisher) ?? []
    list.push(src)
    grouped.set(src.publisher, list)
  }
  return Array.from(grouped.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([publisher, list]) => [publisher, list.sort((a, b) => a.title.localeCompare(b.title))])
}

// ---------------------------------------------------------------------------
// Verified core official sources (opened and confirmed 2026-12-09)
// ---------------------------------------------------------------------------

export const SOURCE_TEQSA_REGISTER: OfficialSource = {
  title: 'TEQSA National Register of Higher Education Providers',
  url: 'https://www.teqsa.gov.au/national-register',
  publisher: 'Tertiary Education Quality and Standards Agency (TEQSA)',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_TEQSA_DATASET: OfficialSource = {
  title: 'TEQSA National Register (TQNR) Official Providers Dataset (data.gov.au)',
  url: 'https://data.gov.au/data/dataset/0c4f6591-2aea-4797-a127-ae8f8a0be0e2',
  publisher: 'Tertiary Education Quality and Standards Agency (TEQSA)',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_STUDY_AUSTRALIA_UNIS: OfficialSource = {
  title: 'List of Australian Universities',
  url: 'https://www.studyaustralia.gov.au/en/plan-your-studies/list-of-australian-universities',
  publisher: 'Study Australia (Australian Government)',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_CRICOS_HOME: OfficialSource = {
  title: 'CRICOS — Commonwealth Register of Institutions and Courses for Overseas Students',
  url: 'https://cricos.education.gov.au/Institution/InstitutionSearch.aspx',
  publisher: 'Department of Education (CRICOS)',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_CRICOS_DATASET: OfficialSource = {
  title: 'CRICOS — Commonwealth Register of Institutions and Courses for Overseas Students Dataset (data.gov.au)',
  url: 'https://data.gov.au/data/dataset/cricos',
  publisher: 'Department of Education (CRICOS)',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_ACS_ACCREDITED: OfficialSource = {
  title: 'ACS — Official List of Accredited ICT Courses in Australia',
  url: 'https://www.acs.org.au/cpd-education/accredited-courses.html',
  publisher: 'Australian Computer Society (ACS)',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_AASW_ACCREDITED: OfficialSource = {
  title: 'AASW — Accredited Social Work Courses in Australia',
  url: 'https://www.aasw.asn.au/education-employment/higher-education-providers/accredited-courses/',
  publisher: 'Australian Association of Social Workers (AASW)',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_AHPRA: OfficialSource = {
  title: 'Ahpra — Australian Health Practitioner Regulation Agency (Approved Programs & National Registration)',
  url: 'https://www.ahpra.gov.au/',
  publisher: 'Australian Health Practitioner Regulation Agency (Ahpra)',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_GO8: OfficialSource = {
  title: 'Group of Eight — Member Universities',
  url: 'https://go8.edu.au/about/members',
  publisher: 'Group of Eight (Go8)',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_ATN: OfficialSource = {
  title: 'Australian Technology Network of Universities (ATN)',
  url: 'https://www.atn.edu.au/',
  publisher: 'Australian Technology Network of Universities',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_IRU: OfficialSource = {
  title: 'Innovative Research Universities (IRU) — Our Universities',
  url: 'https://iru.edu.au/about/our-universities/',
  publisher: 'Innovative Research Universities (IRU)',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_RUN: OfficialSource = {
  title: 'Regional Universities Network (RUN)',
  url: 'https://run.edu.au/',
  publisher: 'Regional Universities Network (RUN)',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_STUDY_AUSTRALIA_LIFE: OfficialSource = {
  title: 'Life in Australia — Living and Education Costs',
  url: 'https://www.studyaustralia.gov.au/en/life-in-australia/living-and-education-costs',
  publisher: 'Study Australia (Australian Government)',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_HA_REGIONAL: OfficialSource = {
  title: 'Designated Regional Area Postcodes',
  url: 'https://immi.homeaffairs.gov.au/visas/working-in-australia/skill-occupation-list/regional-postcodes',
  publisher: 'Department of Home Affairs',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_HA_SKILLED_LIST: OfficialSource = {
  title: 'Skilled Occupation List (MLTSSL, STSOL, ROL, CSOL)',
  url: 'https://immi.homeaffairs.gov.au/visas/working-in-australia/skill-occupation-list',
  publisher: 'Department of Home Affairs',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_HA_VISA_500: OfficialSource = {
  title: 'Student visa (Subclass 500)',
  url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500',
  publisher: 'Department of Home Affairs',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_HA_VISA_485: OfficialSource = {
  title: 'Temporary Graduate visa (Subclass 485)',
  url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/temporary-graduate-485',
  publisher: 'Department of Home Affairs',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_HA_VISA_189: OfficialSource = {
  title: 'Skilled Independent visa (Subclass 189)',
  url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189',
  publisher: 'Department of Home Affairs',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_HA_VISA_190: OfficialSource = {
  title: 'Skilled Nominated visa (Subclass 190)',
  url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-nominated-190',
  publisher: 'Department of Home Affairs',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_HA_VISA_491: OfficialSource = {
  title: 'Skilled Work Regional (Provisional) visa (Subclass 491)',
  url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-work-regional-provisional-491',
  publisher: 'Department of Home Affairs',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_HA_VISA_482: OfficialSource = {
  title: 'Skills in Demand visa (Subclass 482)',
  url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skills-in-demand-visa-subclass-482',
  publisher: 'Department of Home Affairs',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_HA_VISA_186: OfficialSource = {
  title: 'Employer Nomination Scheme visa (Subclass 186)',
  url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/employer-nomination-scheme-186',
  publisher: 'Department of Home Affairs',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_HA_VISA_494: OfficialSource = {
  title: 'Skilled Employer Sponsored Regional (Provisional) visa (Subclass 494)',
  url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-employer-sponsored-regional-494',
  publisher: 'Department of Home Affairs',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_LIN_19_051: OfficialSource = {
  title: 'Migration (LIN 19/051: Specification of Occupations and Assessing Authorities) Instrument 2019 (Subclasses 189, 190, 491, 485)',
  url: 'https://www.legislation.gov.au/F2019L00278/latest/text',
  publisher: 'Federal Register of Legislation',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_LIN_24_089: OfficialSource = {
  title: 'Migration (Specification of Occupations—Subclass 482 Visa) Instrument 2024 (LIN 24/089 — CSOL)',
  url: 'https://www.legislation.gov.au/F2024L01620/latest/text',
  publisher: 'Federal Register of Legislation',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_LIN_24_093: OfficialSource = {
  title: 'Migration (Specification of Occupations and Assessing Authorities—Subclass 186 Visa) Instrument 2024 (LIN 24/093 — CSOL)',
  url: 'https://www.legislation.gov.au/F2024L01618/latest/text',
  publisher: 'Federal Register of Legislation',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_LIN_19_219: OfficialSource = {
  title: 'Migration (LIN 19/219: Occupations for Subclass 494 Visas) Instrument 2019',
  url: 'https://www.legislation.gov.au/F2019L01403/latest/text',
  publisher: 'Federal Register of Legislation',
  dateAccessed: DATE_ACCESSED,
}

export const SOURCE_ABS_ANZSCO: OfficialSource = {
  title: 'ANZSCO — Australian and New Zealand Standard Classification of Occupations',
  url: 'https://www.abs.gov.au/statistics/classifications/anzsco-australian-and-new-zealand-standard-classification-occupations',
  publisher: 'Australian Bureau of Statistics (ABS)',
  dateAccessed: DATE_ACCESSED,
}

export const STATE_MIGRATION_SOURCES = {
  NSW: {
    title: 'NSW Government — Visas and Migration',
    url: 'https://www.nsw.gov.au/visas-and-migration',
    publisher: 'NSW Government',
    dateAccessed: DATE_ACCESSED,
  },
  VIC: {
    title: 'Live in Melbourne — Skilled Migration Victoria',
    url: 'https://liveinmelbourne.vic.gov.au/migrate',
    publisher: 'Victorian Government',
    dateAccessed: DATE_ACCESSED,
  },
  QLD: {
    title: 'Migration Queensland — State Nominated Visas',
    url: 'https://migration.qld.gov.au/',
    publisher: 'Queensland Government (Migration Queensland)',
    dateAccessed: DATE_ACCESSED,
  },
  WA: {
    title: 'WA Migration Services — State Nominated Migration Program',
    url: 'https://migration.wa.gov.au/',
    publisher: 'Government of Western Australia',
    dateAccessed: DATE_ACCESSED,
  },
  SA: {
    title: 'Move to South Australia — Skilled Migration',
    url: 'https://migration.sa.gov.au/',
    publisher: 'Government of South Australia',
    dateAccessed: DATE_ACCESSED,
  },
  TAS: {
    title: 'Migration Tasmania — Skilled Migration State Nomination',
    url: 'https://www.migration.tas.gov.au/',
    publisher: 'Tasmanian Government (Migration Tasmania)',
    dateAccessed: DATE_ACCESSED,
  },
  ACT: {
    title: 'ACT Government — Canberra Matrix & Skilled Migration',
    url: 'https://www.act.gov.au/migration',
    publisher: 'ACT Government',
    dateAccessed: DATE_ACCESSED,
  },
  NT: {
    title: 'Northern Territory Government — Migrate to the NT',
    url: 'https://theterritory.com.au/migrate',
    publisher: 'Northern Territory Government',
    dateAccessed: DATE_ACCESSED,
  },
} as const satisfies Record<string, OfficialSource>

export const ASSESSING_AUTHORITY_SOURCES = {
  ANMAC: {
    title: 'ANMAC — Skilled Migration Services (Nursing & Midwifery)',
    url: 'https://www.anmac.org.au/skilled-migrants',
    publisher: 'Australian Nursing and Midwifery Accreditation Council (ANMAC)',
    dateAccessed: DATE_ACCESSED,
  },
  ACS: {
    title: 'ACS — Migration Skills Assessment (ICT Occupations)',
    url: 'https://www.acs.org.au/msa.html',
    publisher: 'Australian Computer Society (ACS)',
    dateAccessed: DATE_ACCESSED,
  },
  EA: {
    title: 'Engineers Australia — Migration Skills Assessment',
    url: 'https://www.engineersaustralia.org.au/migrants/migration-skills-assessment',
    publisher: 'Engineers Australia',
    dateAccessed: DATE_ACCESSED,
  },
  CPA: {
    title: 'CPA Australia — Migration Assessment Services',
    url: 'https://www.cpaaustralia.com.au/migration-services',
    publisher: 'CPA Australia',
    dateAccessed: DATE_ACCESSED,
  },
  CAANZ: {
    title: 'Chartered Accountants ANZ — Assessment of Qualifications for Migration Purposes',
    url: 'https://www.charteredaccountantsanz.com/about-us/assessment-of-qualifications-for-migration-purposes',
    publisher: 'Chartered Accountants Australia and New Zealand (CA ANZ)',
    dateAccessed: DATE_ACCESSED,
  },
  IPA: {
    title: 'Institute of Public Accountants (IPA) — Official Portal',
    url: 'https://www.publicaccountants.org.au/',
    publisher: 'Institute of Public Accountants (IPA)',
    dateAccessed: DATE_ACCESSED,
  },
  VETASSESS: {
    title: 'VETASSESS — Skills Assessment for Migration',
    url: 'https://www.vetassess.com.au/check-my-occupation',
    publisher: 'VETASSESS',
    dateAccessed: DATE_ACCESSED,
  },
  TRA: {
    title: 'Trades Recognition Australia (TRA) — Skills Assessments',
    url: 'https://www.tradesrecognitionaustralia.gov.au/',
    publisher: 'Trades Recognition Australia (Australian Government)',
    dateAccessed: DATE_ACCESSED,
  },
  AITSL: {
    title: 'AITSL — Teacher Migration Skills Assessment',
    url: 'https://www.aitsl.edu.au/teacher-migration-services',
    publisher: 'Australian Institute for Teaching and School Leadership (AITSL)',
    dateAccessed: DATE_ACCESSED,
  },
  AASW: {
    title: 'AASW — Australian Association of Social Workers (Migration Skills Assessment)',
    url: 'https://www.aasw.asn.au/',
    publisher: 'Australian Association of Social Workers (AASW)',
    dateAccessed: DATE_ACCESSED,
  },
  ACECQA: {
    title: 'ACECQA — Australian Children’s Education & Care Quality Authority (Early Childhood Teacher Assessment)',
    url: 'https://www.acecqa.gov.au/',
    publisher: 'Australian Children’s Education and Care Quality Authority (ACECQA)',
    dateAccessed: DATE_ACCESSED,
  },
  APC: {
    title: 'Australian Physiotherapy Council — Skills Assessment',
    url: 'https://physiocouncil.com.au/',
    publisher: 'Australian Physiotherapy Council (APC)',
    dateAccessed: DATE_ACCESSED,
  },
  APharmC: {
    title: 'Australian Pharmacy Council — Skills Assessment',
    url: 'https://www.pharmacycouncil.org.au/',
    publisher: 'Australian Pharmacy Council (APharmC)',
    dateAccessed: DATE_ACCESSED,
  },
} as const satisfies Record<string, OfficialSource>

export function cricosProviderSource(name: string, code: string): OfficialSource {
  return {
    title: `CRICOS Provider Details — ${name} (${code})`,
    url: `https://cricos.education.gov.au/Institution/InstitutionDetails.aspx?ProviderCode=${code}`,
    publisher: 'Department of Education (CRICOS)',
    dateAccessed: DATE_ACCESSED,
  }
}

export function cricosCourseSource(name: string, courseCode: string): OfficialSource {
  return {
    title: `CRICOS Course Record — ${name} (${courseCode})`,
    url: `https://cricos.education.gov.au/Course/CourseDetails.aspx?CourseCode=${courseCode}`,
    publisher: 'Department of Education (CRICOS)',
    dateAccessed: DATE_ACCESSED,
  }
}
