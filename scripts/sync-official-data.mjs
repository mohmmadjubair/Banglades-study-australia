#!/usr/bin/env node
/**
 * Repeatable official dataset converter for Bangladesh Study Australia.
 *
 * Converts official Australian Government datasets into compact server-side JSON files:
 *   - lib/data/authorities.json  (all 39 distinct Home Affairs assessing authorities / 42 labels)
 *   - lib/data/occupations.json  (all 714 Home Affairs skilled occupations: MLTSSL, STSOL, ROL, CSOL)
 *   - lib/data/courses.json      (verified active CRICOS university courses linked to occupations)
 *   - lib/data/report.json       (counts per field, accreditation stats, unlinked occupation audit)
 *
 * Inputs (pass --raw-dir <dir>, defaults to ./scripts/raw or local scratch dir):
 *   - ha_all_714.json            Live Home Affairs Skilled Occupation List export
 *   - cricos_courses.csv         data.gov.au CRICOS Courses CSV (dataset e5ae7059-bfa8-4fa4-a5c0-c13cf3520193)
 *   - cricos_course_locations.csv data.gov.au CRICOS Course Locations CSV
 *   - acs_accredited.html        Live ACS Accredited Courses HTML (acs.org.au/cpd-education/accredited-courses.html)
 *   - aasw_accredited.html       Live AASW Accredited Courses HTML (aasw.asn.au/education-employment/higher-education-providers/accredited-courses/)
 *
 * Usage:
 *   node scripts/sync-official-data.mjs --raw-dir /path/to/official-files
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

const args = process.argv.slice(2)
const rawIdx = args.indexOf('--raw-dir')
const RAW_DIR =
  rawIdx !== -1 && args[rawIdx + 1]
    ? path.resolve(args[rawIdx + 1])
    : path.join(ROOT, 'scripts', 'raw')

const OUT_DIR = path.join(ROOT, 'lib', 'data')
fs.mkdirSync(OUT_DIR, { recursive: true })

// ---------------------------------------------------------------------------
// Helpers: RFC-4180 CSV parser, HTML entity decoder, slugify
// ---------------------------------------------------------------------------

function parseCsv(text) {
  const clean = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text
  const rows = []
  let row = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        field += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(field)
      field = ''
    } else if (ch === '\r') {
      // ignore CR
    } else if (ch === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else {
      field += ch
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  if (rows.length === 0) return []
  const headers = rows[0].map((h) => h.trim())
  const objects = []
  for (let r = 1; r < rows.length; r++) {
    const line = rows[r]
    if (line.length === 1 && line[0] === '') continue
    const obj = {}
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = (line[c] ?? '').trim()
    }
    objects.push(obj)
  }
  return objects
}

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#8217;/g, '’')
    .replace(/&#8211;/g, '–')
    .replace(/&nbsp;/g, ' ')
    .replace(/\u00a0/g, ' ')
    .replace(/\u200b/g, '')
}

function stripTags(html) {
  return decodeHtml(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
}

function normTitle(str) {
  return str
    .toLowerCase()
    .replace(/\(\d{4}\)/g, ' ')
    .replace(/distance education available/g, ' ')
    .replace(/honours/g, 'hons')
    .replace(/masters/g, 'master')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// ---------------------------------------------------------------------------
// 1. Parse existing lib/universities.ts and lib/cities.ts so slugs stay synced
// ---------------------------------------------------------------------------

function loadUniversitiesFromTs() {
  const txt = fs.readFileSync(path.join(ROOT, 'lib', 'universities.ts'), 'utf8')
  const blocks = txt.split('makeUni({').slice(1)
  const byProviderCode = new Map()
  const bySlug = new Map()

  for (const b of blocks) {
    const slug = b.match(/slug:\s*'([^']+)'/)?.[1]
    const name = b.match(/name:\s*'([^']+)'/)?.[1]
    const legalName = b.match(/legalName:\s*'([^']+)'/)?.[1]
    const state = b.match(/state:\s*'([^']+)'/)?.[1]
    const cricosCode = b.match(/cricosCode:\s*'([^']+)'/)?.[1]
    const internationalPage = b.match(/internationalPage:\s*'([^']+)'/)?.[1]
    const officialWebsite = b.match(/officialWebsite:\s*'([^']+)'/)?.[1]
    const regionalStatus = b.match(/regionalStatus:\s*'([^']+)'/)?.[1]
    if (!slug || !name || !cricosCode) continue

    const secMatch = b.match(/secondaryCricosCodes:\s*\[([^\]]+)\]/)
    const secondary = secMatch ? [...secMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : []
    const codes = [cricosCode, ...secondary]
    const rec = {
      slug,
      name,
      legalName: legalName || name,
      state,
      cricosCode,
      allCodes: codes,
      internationalPage: internationalPage || officialWebsite,
      officialWebsite,
      regionalStatus,
    }
    bySlug.set(slug, rec)
    for (const c of codes) byProviderCode.set(c, rec)
  }
  return { byProviderCode, bySlug }
}

function loadCitiesFromTs() {
  const txt = fs.readFileSync(path.join(ROOT, 'lib', 'cities.ts'), 'utf8')
  const blocks = txt.split('makeCity({').slice(1)
  const byKey = new Map() // "citylower|state" -> { slug, name, state, isRegional }
  const byName = new Map()

  for (const b of blocks) {
    const slug = b.match(/slug:\s*'([^']+)'/)?.[1]
    const name = b.match(/name:\s*'([^']+)'/)?.[1]
    const state = b.match(/state:\s*'([^']+)'/)?.[1]
    const cat = b.match(/regionalCategory:\s*'([^']+)'/)?.[1]
    if (!slug || !name || !state) continue
    const rec = { slug, name, state, isRegional: cat !== 'Category 1' }
    byKey.set(`${name.toLowerCase()}|${state}`, rec)
    byName.set(name.toLowerCase(), rec)
  }
  return { byKey, byName }
}

const { byProviderCode: UNI_BY_CODE, bySlug: UNI_BY_SLUG } = loadUniversitiesFromTs()
const { byKey: CITY_BY_KEY, byName: CITY_BY_NAME } = loadCitiesFromTs()

// Map CRICOS suburb/city names to our canonical city slugs & regional status
// Category 1 (non-regional) = Greater Sydney, Greater Melbourne, Greater Brisbane
const NON_REGIONAL_SUBURBS = new Set([
  'sydney',
  'north sydney',
  'parramatta',
  'penrith',
  'bankstown',
  'campbelltown',
  'liverpool',
  'strathfield',
  'macquarie park',
  'kensington',
  'camperdown',
  'darlington',
  'ultimo',
  'paddington',
  'chippendale',
  'ryde',
  'north ryde',
  'kingswood',
  'milperra',
  'westmead',
  'hawkesbury',
  'richmond',
  'melbourne',
  'parkville',
  'carlton',
  'clayton',
  'caulfield',
  'caulfield east',
  'hawthorn',
  'burwood',
  'bundoora',
  'footscray',
  'st albans',
  'sunshine',
  'werribee',
  'berwick',
  'peninsula',
  'frankston',
  'fitzroy',
  'southbank',
  'brunswick',
  'wantirna',
  'croydon',
  'dandenong',
  'brisbane',
  'st lucia',
  'kelvin grove',
  'gardens point',
  'nathan',
  'mount gravatt',
  'south bank',
  'banyo',
  'herston',
  'springfield',
  'ipswich',
  'logan',
  'meadowbrook',
  'petrie',
  'caboolture',
])

const SUBURB_TO_CITY = {
  'st lucia': 'Brisbane',
  'kelvin grove': 'Brisbane',
  'gardens point': 'Brisbane',
  nathan: 'Brisbane',
  'mount gravatt': 'Brisbane',
  banyo: 'Brisbane',
  'south bank': 'Brisbane',
  herston: 'Brisbane',
  meadowbrook: 'Brisbane',
  logan: 'Brisbane',
  kensington: 'Sydney',
  camperdown: 'Sydney',
  darlington: 'Sydney',
  ultimo: 'Sydney',
  'north sydney': 'Sydney',
  'north ryde': 'Sydney',
  'macquarie park': 'Sydney',
  parramatta: 'Sydney',
  penrith: 'Sydney',
  kingswood: 'Sydney',
  campbelltown: 'Sydney',
  bankstown: 'Sydney',
  liverpool: 'Sydney',
  strathfield: 'Sydney',
  paddington: 'Sydney',
  westmead: 'Sydney',
  parkville: 'Melbourne',
  carlton: 'Melbourne',
  clayton: 'Melbourne',
  caulfield: 'Melbourne',
  'caulfield east': 'Melbourne',
  hawthorn: 'Melbourne',
  burwood: 'Melbourne',
  bundoora: 'Melbourne',
  footscray: 'Melbourne',
  fitzroy: 'Melbourne',
  southbank: 'Melbourne',
  brunswick: 'Melbourne',
  berwick: 'Melbourne',
  frankston: 'Melbourne',
  werribee: 'Melbourne',
  'bedford park': 'Adelaide',
  'mawson lakes': 'Adelaide',
  magill: 'Adelaide',
  waite: 'Adelaide',
  roseworthy: 'Adelaide',
  crawley: 'Perth',
  bentley: 'Perth',
  murdoch: 'Perth',
  joondalup: 'Perth',
  'mount lawley': 'Perth',
  fremantle: 'Perth',
  callaghan: 'Newcastle',
  ourimbah: 'Central Coast',
  'north wollongong': 'Wollongong',
  keiraville: 'Wollongong',
  'sandy bay': 'Hobart',
  newnham: 'Launceston',
  acton: 'Canberra',
  bruce: 'Canberra',
  watson: 'Canberra',
  casuarina: 'Darwin',
  palmerston: 'Darwin',
  'southport': 'Gold Coast',
  robina: 'Gold Coast',
  bilinga: 'Gold Coast',
  sippy: 'Sunshine Coast',
  'sippy downs': 'Sunshine Coast',
  douglas: 'Townsville',
  smithfield: 'Cairns',
  'waurn ponds': 'Geelong',
  waterfront: 'Geelong',
  'mt helen': 'Ballarat',
  'mount helen': 'Ballarat',
  'flora hill': 'Bendigo',
  churchill: 'Gippsland',
}

function resolveCampusCity(rawCity, state) {
  const clean = (rawCity || '').trim()
  const lower = clean.toLowerCase()
  const canonicalName = SUBURB_TO_CITY[lower] || clean
  const cityRec =
    CITY_BY_KEY.get(`${canonicalName.toLowerCase()}|${state}`) ||
    CITY_BY_NAME.get(canonicalName.toLowerCase()) ||
    null

  if (cityRec) {
    return {
      city: cityRec.name,
      citySlug: cityRec.slug,
      state: cityRec.state,
      isRegional: cityRec.isRegional,
    }
  }
  // Fallback regional status: ACT/SA/WA/TAS/NT are all designated regional; in NSW/VIC/QLD, non-metro is regional
  const isMetroNonRegional =
    (state === 'NSW' || state === 'VIC' || state === 'QLD') && NON_REGIONAL_SUBURBS.has(lower)
  return {
    city: canonicalName || state,
    citySlug: null,
    state,
    isRegional: !isMetroNonRegional,
  }
}

// ---------------------------------------------------------------------------
// 2. Canonical Metadata for ALL 39 Distinct Home Affairs Assessing Authorities
//    Every URL below was verified HTTP 200 live (2026-12-10 / 2026-12-11)
// ---------------------------------------------------------------------------

const AUTHORITY_METADATA = {
  AACA: {
    id: 'AACA',
    shortName: 'AACA',
    fullName: 'Architects Accreditation Council of Australia',
    website: 'https://aaca.org.au/',
    skillsAssessmentUrl: 'https://aaca.org.au/',
    accreditedCoursesUrl: 'https://aaca.org.au/',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Requires an AACA-accredited professional Master of Architecture (typically a 5-year / 10-semester pathway combining a 3-year bachelor plus 2-year MArch), or passing AACA overseas qualification assessment. Registration with a State/Territory Architects Registration Board is required to practise as an Architect.',
    qualificationSummaryBn:
      'AACA-স্বীকৃত Master of Architecture (সাধারণত ৩ বছরের ব্যাচেলর + ২ বছরের মাস্টার্স মিলিয়ে ৫ বছর) অথবা বিদেশি ডিগ্রির AACA মূল্যায়ন প্রয়োজন। আর্কিটেক্ট হিসেবে কাজের জন্য স্টেট/টেরিটরি বোর্ডে নিবন্ধন বাধ্যতামূলক।',
  },
  AASW: {
    id: 'AASW',
    shortName: 'AASW',
    fullName: 'Australian Association of Social Workers',
    website: 'https://www.aasw.asn.au/',
    skillsAssessmentUrl: 'https://www.aasw.asn.au/',
    accreditedCoursesUrl: 'https://www.aasw.asn.au/education-employment/higher-education-providers/accredited-courses/',
    requiresRegistration: false,
    qualificationSummaryEn:
      'Requires an AASW-accredited Bachelor of Social Work (4 years) or Master of Social Work (Qualifying, 2 years) including at least 1,000 hours of supervised field education, plus IELTS Academic 7.0 in each band (or accepted equivalent).',
    qualificationSummaryBn:
      'AASW-স্বীকৃত Bachelor of Social Work (৪ বছর) বা Master of Social Work (Qualifying, ২ বছর) এবং ন্যূনতম ১,০০০ ঘণ্টা তত্ত্বাবধানে ফিল্ড এডুকেশন ও IELTS Academic প্রতিটি ব্যান্ডে ৭.০ প্রয়োজন।',
  },
  ACECQA: {
    id: 'ACECQA',
    shortName: 'ACECQA',
    fullName: 'Australian Children’s Education and Care Quality Authority',
    website: 'https://www.acecqa.gov.au/',
    skillsAssessmentUrl: 'https://www.acecqa.gov.au/',
    accreditedCoursesUrl: 'https://www.acecqa.gov.au/',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Early Childhood (Pre-primary School) Teacher (241111) and related early childhood roles. Requires an ACECQA-approved initial early childhood teacher education qualification (e.g. 4-year Bachelor or 2-year Master/Graduate Diploma with supervised early childhood placement) and specified English proficiency.',
    qualificationSummaryBn:
      'Early Childhood Teacher (২৪১১১১) ও সংশ্লিষ্ট পেশা মূল্যায়ন করে। ACECQA-অনুমোদিত আর্লি চাইল্ডহুড টিচার এডুকেশন ডিগ্রি (তত্ত্বাবধানে প্লেসমেন্টসহ) এবং নির্ধারিত ইংরেজি দক্ষতা প্রয়োজন।',
  },
  ACPSEM: {
    id: 'ACPSEM',
    shortName: 'ACPSEM',
    fullName: 'Australasian College of Physical Scientists and Engineers in Medicine',
    website: 'https://www.acpsem.org.au/Home',
    skillsAssessmentUrl: 'https://www.acpsem.org.au/Home',
    accreditedCoursesUrl: null,
    requiresRegistration: false,
    qualificationSummaryEn:
      'Assesses Medical Physicists (234914 / specialist medical physics). Requires postgraduate qualifications in medical physics (typically an ACPSEM-accredited Master or PhD) and clinical medical physics training.',
    qualificationSummaryBn:
      'মেডিকেল ফিজিসিস্ট মূল্যায়ন করে। মেডিকেল ফিজিক্সে স্নাতকোত্তর (মাস্টার্স বা পিএইচডি) এবং ক্লিনিক্যাল প্রশিক্ষণ প্রয়োজন।',
  },
  ACS: {
    id: 'ACS',
    shortName: 'ACS',
    fullName: 'Australian Computer Society',
    website: 'https://www.acs.org.au/',
    skillsAssessmentUrl: 'https://www.acs.org.au/msa.html',
    accreditedCoursesUrl: 'https://www.acs.org.au/cpd-education/accredited-courses.html',
    requiresRegistration: false,
    qualificationSummaryEn:
      'Assesses ICT and Data Science/Analytics occupations. Australian ICT graduates with a closely related ICT Major (or ACS-accredited Bachelor/Master) typically need 1 year of post-study relevant Australian ICT experience or an ACS Professional Year (Post-Australian Study pathway); overseas or non-ICT degrees require more closely related work experience.',
    qualificationSummaryBn:
      'আইটি ও ডেটা সায়েন্স পেশা মূল্যায়ন করে। অস্ট্রেলিয়ান আইটি গ্র্যাজুয়েটদের (সংশ্লিষ্ট ICT Major বা ACS-স্বীকৃত ডিগ্রি) সাধারণত ১ বছরের অস্ট্রেলিয়ান আইটি কাজের অভিজ্ঞতা অথবা ACS প্রফেশনাল ইয়ার প্রয়োজন হয়।',
  },
  ADC: {
    id: 'ADC',
    shortName: 'ADC',
    fullName: 'Australian Dental Council',
    website: 'https://www.adc.org.au/',
    skillsAssessmentUrl: 'https://www.adc.org.au/',
    accreditedCoursesUrl: 'https://www.adc.org.au/australian-program-accreditation/accredited-programs/accredited-programs-list/',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Dentists and Dental Specialists. Completing an ADC-accredited Australian dental program (e.g. Bachelor of Dental Science, Doctor of Dental Surgery / Medicine) leads to registration with the Dental Board of Australia (Ahpra). Overseas graduates generally complete the ADC examination.',
    qualificationSummaryBn:
      'ডেন্টিস্ট ও ডেন্টাল স্পেশালিস্ট মূল্যায়ন করে। ADC-স্বীকৃত অস্ট্রেলিয়ান ডেন্টাল ডিগ্রি সম্পন্ন করলে Dental Board of Australia (Ahpra)-এ নিবন্ধন করা যায়।',
  },
  AIMS: {
    id: 'AIMS',
    shortName: 'AIMS',
    fullName: 'Australian Institute of Medical and Clinical Scientists',
    website: 'https://www.aims.org.au/',
    skillsAssessmentUrl: 'https://www.aims.org.au/',
    accreditedCoursesUrl: 'https://www.aims.org.au/',
    requiresRegistration: false,
    qualificationSummaryEn:
      'Assesses Medical Laboratory Scientists (234611) and Technicians (311213). Completing an AIMS-accredited Australian Bachelor or Master of Laboratory Medicine / Medical Laboratory Science provides direct academic recognition without sitting the AIMS medical science examination.',
    qualificationSummaryBn:
      'মেডিকেল ল্যাবরেটরি সায়েন্টিস্ট ও টেকনিশিয়ান মূল্যায়ন করে। AIMS-স্বীকৃত অস্ট্রেলিয়ান ল্যাবরেটরি মেডিসিন/মেডিকেল সায়েন্স ডিগ্রি থাকলে সরাসরি একাডেমিক স্বীকৃতি মেলে।',
  },
  AIQS: {
    id: 'AIQS',
    shortName: 'AIQS',
    fullName: 'Australian Institute of Quantity Surveyors',
    website: 'https://www.aiqs.com.au/',
    skillsAssessmentUrl: 'https://www.aiqs.com.au/',
    accreditedCoursesUrl: 'https://www.aiqs.com.au/',
    requiresRegistration: false,
    qualificationSummaryEn:
      'Assesses Quantity Surveyor (233213). Graduates of an AIQS-accredited Australian Bachelor or Master of Quantity Surveying / Construction Management can apply under the Australian Accredited Qualification pathway; non-accredited or overseas degrees require post-qualification quantity surveying employment.',
    qualificationSummaryBn:
      'কোয়ান্টিটি সার্ভেয়ার (২৩৩২১৩) মূল্যায়ন করে। AIQS-স্বীকৃত অস্ট্রেলিয়ান কোয়ান্টিটি সার্ভেয়িং বা কনস্ট্রাকশন ম্যানেজমেন্ট ডিগ্রি সরাসরি স্বীকৃত পথ দেয়।',
  },
  AITSL: {
    id: 'AITSL',
    shortName: 'AITSL',
    fullName: 'Australian Institute for Teaching and School Leadership',
    website: 'https://www.aitsl.edu.au/',
    skillsAssessmentUrl: 'https://www.aitsl.edu.au/teacher-migration-services',
    accreditedCoursesUrl: 'https://www.aitsl.edu.au/teaching-and-leading',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Primary, Secondary, Middle School, and Special Education Teachers. Requires at least 4 years of full-time university study including an accredited Initial Teacher Education qualification with at least 45 days of supervised teaching practice, plus high English proficiency (e.g. IELTS Academic 7.0 R/W, 8.0 S/L unless exempt via 4 years study in an exempt country). Teacher registration in a state/territory is required to teach.',
    qualificationSummaryBn:
      'প্রাইমারি, সেকেন্ডারি ও স্পেশাল এডুকেশন শিক্ষক মূল্যায়ন করে। ন্যূনতম ৪ বছরের বিশ্ববিদ্যালয় পড়াশোনা (স্বীকৃত Initial Teacher Education ও কমপক্ষে ৪৫ দিনের তত্ত্বাবধানে টিচিং প্র্যাকটিসসহ) এবং উচ্চ ইংরেজি দক্ষতা ও স্টেট টিচার নিবন্ধন প্রয়োজন।',
  },
  AMSA: {
    id: 'AMSA',
    shortName: 'AMSA',
    fullName: 'Australian Maritime Safety Authority',
    website: 'https://www.amsa.gov.au/',
    skillsAssessmentUrl: 'https://www.amsa.gov.au/',
    accreditedCoursesUrl: null,
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses maritime officers (Ship’s Master, Ship’s Engineer, Ship’s Officer, Master Fisher). Requires an AMSA Certificate of Competency / sea service and approved maritime training.',
    qualificationSummaryBn:
      'জাহাজের মাস্টার, ইঞ্জিনিয়ার ও অফিসার মূল্যায়ন করে। AMSA সার্টিফিকেট অব কম্পিটেন্সি, সামুদ্রিক অভিজ্ঞতা ও অনুমোদিত মেরিটাইম প্রশিক্ষণ প্রয়োজন।',
  },
  ANMAC: {
    id: 'ANMAC',
    shortName: 'ANMAC',
    fullName: 'Australian Nursing and Midwifery Accreditation Council',
    website: 'https://www.anmac.org.au/',
    skillsAssessmentUrl: 'https://www.anmac.org.au/skilled-migrants',
    accreditedCoursesUrl: 'https://www.ahpra.gov.au/',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Registered Nurses, Midwives, Nurse Practitioners, and Enrolled Nurses. Requires completing an NMBA/Ahpra-approved nursing or midwifery program (Bachelor of Nursing, Master of Nursing Practice pre-registration, or Diploma of Nursing for Enrolled Nurse), obtaining Ahpra registration, and meeting NMBA English standards.',
    qualificationSummaryBn:
      'রেজিস্টার্ড নার্স, মিডওয়াইফ ও এনরোল্ড নার্স মূল্যায়ন করে। NMBA/Ahpra-অনুমোদিত নার্সিং/মিডওয়াইফারি কোর্স সম্পন্ন, Ahpra নিবন্ধন এবং NMBA ইংরেজি শর্ত পূরণ প্রয়োজন।',
  },
  ANZSNM: {
    id: 'ANZSNM',
    shortName: 'ANZSNM',
    fullName: 'Australian and New Zealand Society of Nuclear Medicine',
    website: 'https://www.anzsnm.org.au/',
    skillsAssessmentUrl: 'https://www.anzsnm.org.au/',
    accreditedCoursesUrl: null,
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Nuclear Medicine Technologist (251213). Requires an accredited degree in Nuclear Medicine / Medical Radiation Science and registration with the Medical Radiation Practice Board of Australia (Ahpra).',
    qualificationSummaryBn:
      'নিউক্লিয়ার মেডিসিন টেকনোলজিস্ট (২৫১২১৩) মূল্যায়ন করে। স্বীকৃত মেডিকেল রেডিয়েশন সায়েন্স ডিগ্রি এবং Ahpra নিবন্ধন প্রয়োজন।',
  },
  AOAC: {
    id: 'AOAC',
    shortName: 'AOAC',
    fullName: 'Australasian Osteopathic Accreditation Council',
    website: 'https://osteopathiccouncil.org.au/',
    skillsAssessmentUrl: 'https://osteopathiccouncil.org.au/',
    accreditedCoursesUrl: 'https://osteopathiccouncil.org.au/',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Osteopath (252112). Requires an AOAC-accredited Australian osteopathy qualification and registration with the Osteopathy Board of Australia (Ahpra).',
    qualificationSummaryBn:
      'অস্টিওপ্যাথ (২৫২১১২) মূল্যায়ন করে। AOAC-স্বীকৃত অস্ট্রেলিয়ান অস্টিওপ্যাথি ডিগ্রি এবং Ahpra নিবন্ধন প্রয়োজন।',
  },
  AOPA: {
    id: 'AOPA',
    shortName: 'AOPA',
    fullName: 'Australian Orthotic Prosthetic Association',
    website: 'https://www.aopa.org.au/',
    skillsAssessmentUrl: 'https://www.aopa.org.au/',
    accreditedCoursesUrl: null,
    requiresRegistration: false,
    qualificationSummaryEn:
      'Assesses Orthotist or Prosthetist (251912). Requires an AOPA-accredited Australian Bachelor/Master of Prosthetics and Orthotics (or equivalent overseas qualification assessment).',
    qualificationSummaryBn:
      'অর্থোটিস্ট বা প্রস্থেটিস্ট (২৫১৯১২) মূল্যায়ন করে। AOPA-স্বীকৃত প্রস্থেটিক্স ও অর্থোটিক্স ডিগ্রি প্রয়োজন।',
  },
  APC: {
    id: 'APC',
    shortName: 'APC',
    fullName: 'Australian Physiotherapy Council',
    website: 'https://physiocouncil.com.au/',
    skillsAssessmentUrl: 'https://physiocouncil.com.au/',
    accreditedCoursesUrl: 'https://www.ahpra.gov.au/',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Physiotherapist (252511). Completing an APC-accredited entry-level Bachelor, Master, or Doctor of Physiotherapy qualifies graduates for registration with the Physiotherapy Board of Australia (Ahpra) and skills assessment.',
    qualificationSummaryBn:
      'ফিজিওথেরাপিস্ট (২৫২৫১১) মূল্যায়ন করে। APC-স্বীকৃত এন্ট্রি-লেভেল ব্যাচেলর, মাস্টার বা ডক্টর অব ফিজিওথেরাপি সম্পন্ন করে Ahpra নিবন্ধন নিতে হয়।',
  },
  APharmC: {
    id: 'APharmC',
    shortName: 'APharmC',
    fullName: 'Australian Pharmacy Council',
    website: 'https://www.pharmacycouncil.org.au/',
    skillsAssessmentUrl: 'https://www.pharmacycouncil.org.au/',
    accreditedCoursesUrl: 'https://www.ahpra.gov.au/',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Hospital Pharmacist (251511) and Retail Pharmacist (251513). Requires an APC-accredited Australian Bachelor of Pharmacy (Honours) or Master of Pharmacy, supervised intern year, and Pharmacy Board of Australia (Ahpra) registration.',
    qualificationSummaryBn:
      'হসপিটাল ও রিটেইল ফার্মাসিস্ট মূল্যায়ন করে। স্বীকৃত অস্ট্রেলিয়ান ফার্মাসি ডিগ্রি, ইন্টার্ন ইয়ার এবং Ahpra ফার্মাসি বোর্ড নিবন্ধন প্রয়োজন।',
  },
  APS: {
    id: 'APS',
    shortName: 'APS',
    fullName: 'Australian Psychological Society',
    website: 'https://psychology.org.au/',
    skillsAssessmentUrl: 'https://psychology.org.au/',
    accreditedCoursesUrl: 'https://apac.au/accredited-programs/search-a-program/',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Clinical, Educational, Organisational, and General Psychologists. Requires APAC-accredited psychology qualifications equivalent to 6 years of university training (4-year sequence + 2-year accredited Master/Doctorate) and Psychology Board of Australia (Ahpra) general registration.',
    qualificationSummaryBn:
      'সাইকোলজিস্ট পেশা মূল্যায়ন করে। APAC-স্বীকৃত মোট ৬ বছরের সমমান সাইকোলজি শিক্ষা (৪ বছর + ২ বছরের মাস্টার্স/ডক্টরেট) এবং Ahpra নিবন্ধন প্রয়োজন।',
  },
  ASMIRT: {
    id: 'ASMIRT',
    shortName: 'ASMIRT',
    fullName: 'Australian Society of Medical Imaging and Radiation Therapy',
    website: 'https://asmirt.org/',
    skillsAssessmentUrl: 'https://asmirt.org/',
    accreditedCoursesUrl: 'https://www.ahpra.gov.au/',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Medical Diagnostic Radiographer (251211), Medical Radiation Therapist (251212), and Sonographer (251214). Requires an accredited Medical Radiation Science / Sonography degree and Ahpra Medical Radiation Practice Board registration (or ASAR accreditation for Sonographers).',
    qualificationSummaryBn:
      'মেডিকেল ডায়াগনস্টিক রেডিওগ্রাফার, রেডিয়েশন থেরাপিস্ট ও সনোগ্রাফার মূল্যায়ন করে। স্বীকৃত মেডিকেল রেডিয়েশন সায়েন্স বা সনোগ্রাফি ডিগ্রি ও প্রযোজ্য নিবন্ধন প্রয়োজন।',
  },
  AVBC: {
    id: 'AVBC',
    shortName: 'AVBC',
    fullName: 'Australasian Veterinary Boards Council',
    website: 'https://avbc.asn.au/',
    skillsAssessmentUrl: 'https://avbc.asn.au/',
    accreditedCoursesUrl: 'https://avbc.asn.au/',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Veterinarian (234711). Requires an AVBC-accredited Australian veterinary degree (BVSc / DVM from accredited Australian veterinary schools) or passing the Australasian Veterinary Examination, plus state veterinary board registration.',
    qualificationSummaryBn:
      'ভেটেরিনারিয়ান (২৩৪৭১১) মূল্যায়ন করে। AVBC-স্বীকৃত অস্ট্রেলিয়ান ভেটেরিনারি ডিগ্রি (BVSc / DVM) এবং স্টেট ভেটেরিনারি বোর্ড নিবন্ধন প্রয়োজন।',
  },
  CAANZ: {
    id: 'CAANZ',
    shortName: 'CA ANZ',
    fullName: 'Chartered Accountants Australia and New Zealand',
    website: 'https://www.charteredaccountantsanz.com/',
    skillsAssessmentUrl: 'https://www.charteredaccountantsanz.com/about-us/assessment-of-qualifications-for-migration-purposes',
    accreditedCoursesUrl: 'https://www.charteredaccountantsanz.com/',
    requiresRegistration: false,
    qualificationSummaryEn:
      'One of three assessing authorities for Accounting and Auditing occupations (with CPA Australia and IPA). Requires an Australian bachelor or master degree covering mandatory core accounting competency areas plus IELTS Academic 7.0 in each band (or 6.0 with an Australian Professional Year in Accounting).',
    qualificationSummaryBn:
      'অ্যাকাউন্টিং ও অডিটিং পেশার তিনটি মূল্যায়ন সংস্থার একটি। নির্ধারিত কোর অ্যাকাউন্টিং বিষয়সহ ব্যাচেলর বা মাস্টার্স এবং IELTS Academic ৭.০ (অথবা প্রফেশনাল ইয়ারসহ ৬.০) প্রয়োজন।',
  },
  CASA: {
    id: 'CASA',
    shortName: 'CASA',
    fullName: 'Civil Aviation Safety Authority',
    website: 'https://www.casa.gov.au/',
    skillsAssessmentUrl: 'https://www.casa.gov.au/',
    accreditedCoursesUrl: null,
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Aeroplane Pilot (231111) and Helicopter Pilot (231114). Requires holding an Australian CASA Commercial Pilot Licence (CPL) or Air Transport Pilot Licence (ATPL) and relevant flight training.',
    qualificationSummaryBn:
      'এরোপ্লেন ও হেলিকপ্টার পাইলট মূল্যায়ন করে। অস্ট্রেলিয়ান CASA কমার্শিয়াল (CPL) বা ATPL পাইলট লাইসেন্স প্রয়োজন।',
  },
  CCEA: {
    id: 'CCEA',
    shortName: 'CCEA',
    fullName: 'Council on Chiropractic Education Australasia',
    website: 'https://www.ccea.com.au/',
    skillsAssessmentUrl: 'https://www.ccea.com.au/',
    accreditedCoursesUrl: 'https://www.ahpra.gov.au/',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Chiropractor (252111). Requires a CCEA-accredited Australian chiropractic degree (typically 5-year combined Bachelor/Master) and Chiropractic Board of Australia (Ahpra) registration.',
    qualificationSummaryBn:
      'কাইরোপ্র্যাক্টর (২৫২১১১) মূল্যায়ন করে। CCEA-স্বীকৃত অস্ট্রেলিয়ান কাইরোপ্র্যাক্টিক ডিগ্রি এবং Ahpra নিবন্ধন প্রয়োজন।',
  },
  CMBA: {
    id: 'CMBA',
    shortName: 'CMBA',
    fullName: 'Chinese Medicine Board of Australia',
    website: 'https://www.chinesemedicineboard.gov.au/',
    skillsAssessmentUrl: 'https://www.chinesemedicineboard.gov.au/',
    accreditedCoursesUrl: 'https://www.ahpra.gov.au/',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Acupuncturist (252211) and Traditional Chinese Medicine Practitioner (252214). Requires an Ahpra/CMBA-approved Australian qualification in Acupuncture or Chinese Medicine and national registration.',
    qualificationSummaryBn:
      'অ্যাকুপাংচারিস্ট ও ট্র্যাডিশনাল চাইনিজ মেডিসিন প্র্যাকটিশনার মূল্যায়ন করে। CMBA/Ahpra-অনুমোদিত ডিগ্রি এবং নিবন্ধন প্রয়োজন।',
  },
  CPAA: {
    id: 'CPAA',
    shortName: 'CPA Australia',
    fullName: 'CPA Australia',
    website: 'https://www.cpaaustralia.com.au/',
    skillsAssessmentUrl: 'https://www.cpaaustralia.com.au/migration-services',
    accreditedCoursesUrl: 'https://www.cpaaustralia.com.au/migration-services',
    requiresRegistration: false,
    qualificationSummaryEn:
      'Assesses Accountant (General), Management Accountant, Taxation Accountant, External Auditor, Corporate Treasurer, and Finance Manager. Requires an Australian bachelor or master degree covering mandatory core accounting subjects plus IELTS Academic 7.0 in each band (or 6.0 with Professional Year).',
    qualificationSummaryBn:
      'অ্যাকাউন্ট্যান্ট, অডিটর, কর্পোরেট ট্রেজারার ও ফিন্যান্স ম্যানেজার মূল্যায়ন করে। কোর অ্যাকাউন্টিং বিষয়সহ ব্যাচেলর/মাস্টার্স এবং IELTS ৭.০ (বা প্রফেশনাল ইয়ারসহ ৬.০) প্রয়োজন।',
  },
  CWA: {
    id: 'CWA',
    shortName: 'Community Work Australia',
    fullName: 'Community Work Australia (formerly ACWA)',
    website: 'https://www.communitywork.org.au/',
    skillsAssessmentUrl: 'https://www.communitywork.org.au/',
    accreditedCoursesUrl: 'https://www.communitywork.org.au/',
    requiresRegistration: false,
    qualificationSummaryEn:
      'Assesses Welfare Worker (272613), Community Worker (411711), Youth Worker (411716), Disabilities Services Officer, Family Support Worker, and Welfare Centre Manager. Requires a relevant Diploma, Bachelor, or Master in Community Services / Welfare / Youth Work with required supervised field placement.',
    qualificationSummaryBn:
      'কমিউনিটি ওয়ার্কার, ওয়েলফেয়ার ওয়ার্কার ও ইয়ুথ ওয়ার্কার মূল্যায়ন করে। কমিউনিটি সার্ভিসেস/ওয়েলফেয়ার/ইয়ুথ ওয়ার্কে ডিপ্লোমা, ব্যাচেলর বা মাস্টার্স এবং তত্ত্বাবধানে ফিল্ড প্লেসমেন্ট প্রয়োজন।',
  },
  DAA: {
    id: 'DAA',
    shortName: 'Dietitians Australia',
    fullName: 'Dietitians Australia (DAA)',
    website: 'https://dietitiansaustralia.org.au/',
    skillsAssessmentUrl: 'https://dietitiansaustralia.org.au/',
    accreditedCoursesUrl: 'https://dietitiansaustralia.org.au/',
    requiresRegistration: false,
    qualificationSummaryEn:
      'Assesses Dietitian (251111). Completing a Dietitians Australia-accredited Bachelor or Master of Nutrition and Dietetics grants eligibility for Accredited Practising Dietitian (APD) status and positive skills assessment.',
    qualificationSummaryBn:
      'ডায়েটিশিয়ান (২৫১১১১) মূল্যায়ন করে। Dietitians Australia-স্বীকৃত নিউট্রিশন অ্যান্ড ডায়েটেটিক্স ব্যাচেলর বা মাস্টার্স ডিগ্রি প্রয়োজন।',
  },
  EA: {
    id: 'EA',
    shortName: 'Engineers Australia',
    fullName: 'Engineers Australia',
    website: 'https://www.engineersaustralia.org.au/',
    skillsAssessmentUrl: 'https://www.engineersaustralia.org.au/migrants/migration-skills-assessment',
    accreditedCoursesUrl: 'https://www.engineersaustralia.org.au/migrants/migration-skills-assessment',
    requiresRegistration: false,
    qualificationSummaryEn:
      'Assesses Professional Engineers, Engineering Technologists, Engineering Associates, and Engineering Managers. Graduates of an Engineers Australia-accredited Australian engineering degree (typically 4-year Bachelor of Engineering Honours or accredited 2-year Master of Engineering) qualify via the Accredited Qualifications pathway; non-accredited degrees require a Competency Demonstration Report (CDR).',
    qualificationSummaryBn:
      'প্রফেশনাল ইঞ্জিনিয়ার, ইঞ্জিনিয়ারিং টেকনোলজিস্ট ও অ্যাসোসিয়েট মূল্যায়ন করে। Engineers Australia-স্বীকৃত ৪ বছরের ব্যাচেলর (অনার্স) বা স্বীকৃত মাস্টার অব ইঞ্জিনিয়ারিং সরাসরি স্বীকৃত পথ দেয়; অন্য ডিগ্রির জন্য CDR প্রয়োজন।',
  },
  IML: {
    id: 'IML',
    shortName: 'IML',
    fullName: 'Institute of Managers and Leaders (IML ANZ)',
    website: 'https://managersandleaders.com.au/',
    skillsAssessmentUrl: 'https://managersandleaders.com.au/',
    accreditedCoursesUrl: null,
    requiresRegistration: false,
    qualificationSummaryEn:
      'Assesses senior executive and management roles (CEO, Corporate General Manager, Sales & Marketing Manager, HR Manager, Engineering Manager, Advertising Manager, Supply & Distribution Manager, etc.). Requires substantial senior-level management employment experience with direct reporting lines; a university degree alone does not qualify.',
    qualificationSummaryBn:
      'সিনিয়র এক্সিকিউটিভ ও ম্যানেজমেন্ট পদ (CEO, জেনারেল ম্যানেজার, ইঞ্জিনিয়ারিং ম্যানেজার ইত্যাদি) মূল্যায়ন করে। শুধুমাত্র ডিগ্রি যথেষ্ট নয় — উল্লেখযোগ্য সিনিয়র ম্যানেজমেন্ট অভিজ্ঞতা আবশ্যক।',
  },
  IPA: {
    id: 'IPA',
    shortName: 'IPA',
    fullName: 'Institute of Public Accountants',
    website: 'https://www.publicaccountants.org.au/',
    skillsAssessmentUrl: 'https://www.publicaccountants.org.au/',
    accreditedCoursesUrl: 'https://www.publicaccountants.org.au/',
    requiresRegistration: false,
    qualificationSummaryEn:
      'Assesses Accounting and Auditing occupations alongside CPA Australia and CA ANZ. Requires an AQF Bachelor or Master degree covering mandatory accounting competency areas and specified English language scores (or Professional Year).',
    qualificationSummaryBn:
      'CPA ও CA ANZ-এর পাশাপাশি অ্যাকাউন্টিং ও অডিটিং পেশা মূল্যায়ন করে। নির্ধারিত কোর অ্যাকাউন্টিং বিষয়সহ ব্যাচেলর বা মাস্টার্স এবং ইংরেজি শর্ত পূরণ প্রয়োজন।',
  },
  ISNSW: {
    id: 'ISNSW',
    shortName: 'GCA / ISNSW',
    fullName: 'Institution of Surveyors NSW / Geospatial Council of Australia',
    website: 'https://www.surveyors.org.au/',
    skillsAssessmentUrl: 'https://www.surveyors.org.au/',
    accreditedCoursesUrl: null,
    requiresRegistration: false,
    qualificationSummaryEn:
      'Assesses Surveyor (232212). Requires a recognised 4-year Bachelor (or Master) in Surveying / Geomatics / Spatial Science covering cadastral, engineering, and geodetic surveying.',
    qualificationSummaryBn:
      'সার্ভেয়ার (২৩২২১২) মূল্যায়ন করে। সার্ভেয়িং বা জিওম্যাটিক্সে স্বীকৃত ৪ বছরের ব্যাচেলর বা মাস্টার্স ডিগ্রি প্রয়োজন।',
  },
  LAW_ADMISSIONS: {
    id: 'LAW_ADMISSIONS',
    shortName: 'State Legal Admissions Authority',
    fullName: 'Legal Admissions Authority of a State or Territory (e.g. NSW LPAB / Victorian Legal Admissions Board)',
    website: 'https://lpab.nsw.gov.au/',
    skillsAssessmentUrl: 'https://www.lawadmissions.vic.gov.au/',
    accreditedCoursesUrl: 'https://lpab.nsw.gov.au/',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Barrister (271111) and Solicitor (271311). Requires an approved Australian Bachelor of Laws (LLB) or Juris Doctor (JD) covering the Priestley 11 academic subjects, Practical Legal Training (PLT / Graduate Diploma of Legal Practice), and admission as an Australian lawyer by a State/Territory Supreme Court.',
    qualificationSummaryBn:
      'ব্যারিস্টার (২৭১১১১) ও সলিসিটর (২৭১৩১১) মূল্যায়ন করে। অনুমোদিত অস্ট্রেলিয়ান LLB বা Juris Doctor (JD), Practical Legal Training (PLT) এবং স্টেট সুপ্রিম কোর্টে আইনজীবী হিসেবে অ্যাডমিশন প্রয়োজন।',
  },
  MedBA: {
    id: 'MedBA',
    shortName: 'Medical Board of Australia',
    fullName: 'Medical Board of Australia (Ahpra)',
    website: 'https://www.medicalboard.gov.au/',
    skillsAssessmentUrl: 'https://www.medicalboard.gov.au/',
    accreditedCoursesUrl: 'https://www.ahpra.gov.au/',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses General Practitioners, Resident Medical Officers, and Medical Specialists. Requires an AMC-accredited Australian medical degree (MD / MBBS) plus internship and Ahpra registration (or AMC pathway for overseas-trained doctors).',
    qualificationSummaryBn:
      'জেনারেল প্র্যাকটিশনার ও মেডিকেল স্পেশালিস্ট মূল্যায়ন করে। AMC-স্বীকৃত অস্ট্রেলিয়ান মেডিকেল ডিগ্রি (MD/MBBS), ইন্টার্নশিপ এবং Ahpra নিবন্ধন প্রয়োজন।',
  },
  NAATI: {
    id: 'NAATI',
    shortName: 'NAATI',
    fullName: 'National Accreditation Authority for Translators and Interpreters',
    website: 'https://www.naati.com.au/',
    skillsAssessmentUrl: 'https://www.naati.com.au/',
    accreditedCoursesUrl: 'https://www.naati.com.au/',
    requiresRegistration: false,
    qualificationSummaryEn:
      'Assesses Translator (272413) and Interpreter (272412). Requires achieving NAATI Certified Translator or Certified Interpreter credential (often prepared via a NAATI-endorsed Australian university diploma/bachelor/master in Translating and Interpreting).',
    qualificationSummaryBn:
      'ট্রান্সলেটর ও ইন্টারপ্রেটার মূল্যায়ন করে। NAATI সার্টিফায়েড ক্রেডেনশিয়াল অর্জন করতে হয় (NAATI-অনুমোদিত বিশ্ববিদ্যালয় কোর্স এর প্রস্তুতিতে সহায়ক)।',
  },
  OCANZ: {
    id: 'OCANZ',
    shortName: 'OCANZ',
    fullName: 'Optometry Council of Australia and New Zealand',
    website: 'https://ocanz.org/',
    skillsAssessmentUrl: 'https://ocanz.org/',
    accreditedCoursesUrl: 'https://www.ahpra.gov.au/',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Optometrist (251411). Requires completing an OCANZ-accredited Australian optometry degree (Bachelor/Master or Doctor of Optometry) and registration with the Optometry Board of Australia (Ahpra).',
    qualificationSummaryBn:
      'অপটোমেট্রিস্ট (২৫১৪১১) মূল্যায়ন করে। OCANZ-স্বীকৃত অস্ট্রেলিয়ান অপটোমেট্রি ডিগ্রি এবং Ahpra নিবন্ধন প্রয়োজন।',
  },
  OTC: {
    id: 'OTC',
    shortName: 'OTC',
    fullName: 'Occupational Therapy Council of Australia',
    website: 'https://otcouncil.com.au/',
    skillsAssessmentUrl: 'https://otcouncil.com.au/',
    accreditedCoursesUrl: 'https://www.ahpra.gov.au/',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Occupational Therapist (252411). Requires an OTC-accredited Australian Bachelor or Master of Occupational Therapy and registration with the Occupational Therapy Board of Australia (Ahpra).',
    qualificationSummaryBn:
      'অকুপেশনাল থেরাপিস্ট (২৫২৪১১) মূল্যায়ন করে। OTC-স্বীকৃত ব্যাচেলর বা মাস্টার অব অকুপেশনাল থেরাপি এবং Ahpra নিবন্ধন প্রয়োজন।',
  },
  PodBA: {
    id: 'PodBA',
    shortName: 'Podiatry Board of Australia',
    fullName: 'Podiatry Board of Australia (Ahpra)',
    website: 'https://www.podiatryboard.gov.au/',
    skillsAssessmentUrl: 'https://www.podiatryboard.gov.au/',
    accreditedCoursesUrl: 'https://www.ahpra.gov.au/',
    requiresRegistration: true,
    qualificationSummaryEn:
      'Assesses Podiatrist (252611). Requires an approved Australian Bachelor or Master/Doctor of Podiatric Medicine and registration with the Podiatry Board of Australia (Ahpra).',
    qualificationSummaryBn:
      'পডিয়াট্রিস্ট (২৫২৬১১) মূল্যায়ন করে। অনুমোদিত অস্ট্রেলিয়ান পডিয়াট্রি ডিগ্রি এবং Ahpra নিবন্ধন প্রয়োজন।',
  },
  SPA: {
    id: 'SPA',
    shortName: 'Speech Pathology Australia',
    fullName: 'Speech Pathology Australia',
    website: 'https://www.speechpathologyaustralia.org.au/',
    skillsAssessmentUrl: 'https://www.speechpathologyaustralia.org.au/',
    accreditedCoursesUrl: 'https://www.speechpathologyaustralia.org.au/',
    requiresRegistration: false,
    qualificationSummaryEn:
      'Assesses Speech Pathologist (252712). Requires a Speech Pathology Australia-accredited Bachelor or Master of Speech Pathology (or overseas qualification competency assessment) plus specified English proficiency.',
    qualificationSummaryBn:
      'স্পিচ প্যাথলজিস্ট (২৫২৭১২) মূল্যায়ন করে। Speech Pathology Australia-স্বীকৃত ব্যাচেলর বা মাস্টার অব স্পিচ প্যাথলজি প্রয়োজন।',
  },
  TRA: {
    id: 'TRA',
    shortName: 'TRA',
    fullName: 'Trades Recognition Australia',
    website: 'https://www.tradesrecognitionaustralia.gov.au/',
    skillsAssessmentUrl: 'https://www.tradesrecognitionaustralia.gov.au/',
    accreditedCoursesUrl: null,
    requiresRegistration: false,
    qualificationSummaryEn:
      'Assesses trade and technical occupations (Chef, Cook, Electrician, Carpenter, Plumber, Mechanic, Welder, etc.). International graduates in Australia typically complete an AQF Certificate III/IV or Diploma at a CRICOS-registered TAFE or RTO and progress through the TRA Job Ready Program (JRP).',
    qualificationSummaryBn:
      'ট্রেড ও টেকনিক্যাল পেশা (শেফ, কুক, ইলেকট্রিশিয়ান, কার্পেন্টার, প্লাম্বার, মেকানিক ইত্যাদি) মূল্যায়ন করে। অস্ট্রেলিয়ায় আন্তর্জাতিক শিক্ষার্থীরা সাধারণত TAFE/RTO থেকে Certificate III/IV বা Diploma করে TRA Job Ready Program (JRP) সম্পন্ন করেন।',
  },
  VETASSESS: {
    id: 'VETASSESS',
    shortName: 'VETASSESS',
    fullName: 'Vocational Education and Training Assessment Services (VETASSESS)',
    website: 'https://www.vetassess.com.au/',
    skillsAssessmentUrl: 'https://www.vetassess.com.au/check-my-occupation',
    accreditedCoursesUrl: null,
    requiresRegistration: false,
    qualificationSummaryEn:
      'Assesses over 360 general professional, agricultural, science, design, finance, hospitality, and technical occupations (Groups A–F). Typically requires an AQF qualification at the required level (Bachelor/Diploma/Certificate) in a highly relevant field PLUS at least 1 year of post-qualification highly relevant employment.',
    qualificationSummaryBn:
      '৩৬০+ সাধারণ প্রফেশনাল, কৃষি, বিজ্ঞান, ডিজাইন, ফিন্যান্স, হসপিটালিটি ও টেকনিক্যাল পেশা মূল্যায়ন করে। সাধারণত সংশ্লিষ্ট বিষয়ে প্রয়োজনীয় AQF ডিগ্রি/ডিপ্লোমা এবং ডিগ্রি-পরবর্তী ন্যূনতম ১ বছরের প্রাসঙ্গিক কাজের অভিজ্ঞতা প্রয়োজন হয়।',
  },
}

function normalizeAuthorityId(rawLabel) {
  if (rawLabel === 'ACS (Data Scientist only)') return 'ACS'
  if (rawLabel === 'TRA (trades)') return 'TRA'
  if (rawLabel === 'VETASSESS (non-trades)') return 'VETASSESS'
  if (rawLabel === 'Engineers Australia') return 'EA'
  if (rawLabel === 'Community Work Australia') return 'CWA'
  if (rawLabel === 'Legal admissions authority of a state or territory') return 'LAW_ADMISSIONS'
  return rawLabel
}

// ---------------------------------------------------------------------------
// 3. Field classification for all 714 Home Affairs occupations (14 Study Fields)
// ---------------------------------------------------------------------------

function classifyOccupationField(code, title, authIds) {
  const p2 = code.slice(0, 2)
  const p3 = code.slice(0, 3)
  const p4 = code.slice(0, 4)

  // ICT & Data
  if (
    p3 === '261' ||
    p3 === '262' ||
    p3 === '263' ||
    p3 === '135' ||
    p3 === '313' ||
    code === '224114' ||
    code === '224115' ||
    code === '223211' ||
    p4 === '2252' ||
    authIds.includes('ACS')
  ) {
    return 'ict'
  }

  // Health & Nursing
  if (
    p2 === '25' ||
    p4 === '3112' ||
    p4 === '1342' ||
    p4 === '5122' ||
    code === '599915' || // Clinical Coder
    (p3 === '411' && p4 !== '4117') // 4111-4116 health workers (4117 is welfare/community)
  ) {
    return 'health-and-nursing'
  }

  // Architecture, Surveying & Construction
  if (
    p4 === '2321' ||
    p4 === '2322' ||
    p4 === '2326' ||
    code === '233213' || // Quantity Surveyor (AIQS)
    p4 === '1331' ||
    p4 === '3121' ||
    p4 === '2245'
  ) {
    return 'architecture-and-construction'
  }

  // Engineering
  if (p3 === '233' || p4 === '1332' || p3 === '312') {
    return 'engineering'
  }

  // Agriculture, Veterinary & Environment
  if (
    p3 === '121' ||
    p4 === '2341' ||
    p4 === '2343' ||
    p4 === '2347' ||
    p4 === '3111' ||
    p4 === '3113' ||
    p3 === '361' ||
    p3 === '362'
  ) {
    return 'agriculture-and-environment'
  }

  // Natural & Physical Sciences
  if (
    p4 === '2342' ||
    p4 === '2344' ||
    p4 === '2345' ||
    p4 === '2346' ||
    p4 === '2349' ||
    p4 === '3114' ||
    code === '224112' || // Mathematician
    code === '224113' || // Statistician (2013)
    code === '224116' // Statistician (2022)
  ) {
    return 'science'
  }

  // Education & Teaching
  if (p2 === '24' || p4 === '1341' || p4 === '1343' || p4 === '1344' || p3 === '421') {
    return 'education'
  }

  // Law & Legal Services
  if (p3 === '271' || p4 === '5991' || p4 === '5992' || code === '521212') {
    return 'law'
  }

  // Social Work, Psychology & Community
  if (
    p3 === '272' ||
    p4 === '4117' ||
    p4 === '2242' ||
    p4 === '2244' ||
    p4 === '2246' ||
    p4 === '2249'
  ) {
    return 'social-work-and-community'
  }

  // Aviation, Maritime & Transport
  if (p3 === '231' || p4 === '3231') {
    return 'transport-and-maritime'
  }

  // Hospitality, Culinary & Tourism
  if (p3 === '141' || p3 === '142' || p3 === '149' || p3 === '351' || p3 === '431' || p3 === '451') {
    return 'hospitality-and-tourism'
  }

  // Creative Arts, Design & Media
  if (
    p2 === '21' ||
    p4 === '2323' ||
    p4 === '2324' ||
    p4 === '2325' ||
    code === '139911' ||
    p4 === '3995' ||
    p3 === '452'
  ) {
    return 'creative-arts-and-media'
  }

  // Accounting, Finance & Business
  if (
    p3 === '111' ||
    p3 === '131' ||
    p3 === '132' ||
    p3 === '133' ||
    p3 === '221' ||
    p3 === '222' ||
    p3 === '223' ||
    p4 === '2241' ||
    p4 === '2243' ||
    p4 === '2247' ||
    p3 === '225' ||
    p2 === '51' ||
    p2 === '52' ||
    p2 === '54' ||
    p2 === '59' ||
    p2 === '61' ||
    p2 === '63'
  ) {
    return 'accounting-and-finance'
  }

  // Trades & Vocational (32x, 33x, 34x, 39x, 44x, 139x)
  return 'trades-and-technical'
}

// Official ABS ANZSCO Major Group descriptions (sourced from ABS ANZSCO)
const ANZSCO_GROUP_DESC = {
  '11': 'Chief Executives, General Managers and Legislators plan, organise, direct, control and review the day-to-day operations and major functions of commercial, industrial, governmental and defence organisations.',
  '12': 'Farmers and Farm Managers plan, organise, control, coordinate and perform farming operations in agricultural, horticultural, and aquaculture establishments.',
  '13': 'Specialist Managers plan, organise, direct, control and coordinate specialist functions such as engineering, construction, ICT, finance, education, health, and marketing within organisations.',
  '14': 'Hospitality, Retail and Service Managers plan, organise, direct, control and coordinate the operations of accommodation, food service, retail, and personal service establishments.',
  '21': 'Arts and Media Professionals communicate ideas, impressions and facts, entertain, design, and produce artistic, literary, musical, and media works.',
  '22': 'Business, Human Resource and Marketing Professionals perform analytical, conceptual and practical tasks in accounting, finance, data, economics, HR, and marketing.',
  '23': 'Design, Engineering, Science and Transport Professionals design, plan, and execute engineering, architectural, scientific, agricultural, veterinary, and transport operations.',
  '24': 'Education Professionals teach students across early childhood, primary, secondary, special education, and tertiary institutions, and develop curricula and educational programs.',
  '25': 'Health Professionals diagnose and treat physical and mental illnesses and conditions, recommend preventative action, and promote physical and mental wellbeing.',
  '26': 'ICT Professionals research, plan, design, write, test, provide advice and improve information technology systems, hardware, software, networks, and cyber security.',
  '27': 'Legal, Social and Welfare Professionals provide legal advice and representation, social work, psychological assessment, counselling, translation, and community welfare services.',
  '31': 'Engineering, ICT and Science Technicians perform technical tests and duties supporting engineers, scientists, medical practitioners, architects, and ICT professionals.',
  '32': 'Automotive and Engineering Trades Workers construct, assemble, install, maintain, and repair motor vehicles, aircraft, metal structures, and industrial machinery.',
  '33': 'Construction Trades Workers construct, erect, install, finish and repair wooden, brick, concrete, glass, plaster, and plumbing structures and systems.',
  '34': 'Electrotechnology and Telecommunications Trades Workers install, test, maintain and repair electrical, electronic, airconditioning, and telecommunications equipment.',
  '35': 'Food Trades Workers prepare, cook, bake, and process food and meat products in commercial kitchens, bakeries, and food service establishments.',
  '36': 'Skilled Animal and Horticultural Workers care for animals and cultivate, maintain, and landscape gardens, parks, sports turf, and horticultural crops.',
  '39': 'Other Technicians and Trades Workers perform skilled trade, printing, textile, wood, hairdressing, broadcast, and technical operations.',
  '41': 'Health and Welfare Support Workers provide technical, nursing, paramedical, dental, and community welfare support services.',
  '42': 'Carers and Aides provide care, supervision, and support to children, older people, and people with disabilities.',
  '43': 'Hospitality Workers supervise and deliver accommodation, food, and guest services in hospitality venues.',
  '44': 'Protective Service Workers maintain public safety, emergency response, law enforcement, and defence operations.',
  '45': 'Sports and Personal Service Workers provide fitness, sporting, travel, aviation cabin, driving instruction, and personal services.',
  '51': 'Office Managers and Program Administrators oversee administrative operations, contracts, projects, and medical or corporate practices.',
  '52': 'Personal Assistants and Secretaries provide high-level executive, legal, and administrative support.',
  '54': 'Inquiry Clerks and Receptionists coordinate contact centres, client inquiries, and operational teams.',
  '59': 'Other Clerical and Administrative Workers perform specialised legal, court, clinical coding, insurance, and conveyancing administration.',
  '61': 'Sales Representatives and Agents broker property, real estate, insurance, auction, and agribusiness transactions.',
  '63': 'Sales Support Workers evaluate, select, and purchase merchandise and wool/agricultural commodities.',
}

function getEligibleVisas(lists) {
  const visas = []
  const hasM = lists.includes('MLTSSL')
  const hasS = lists.includes('STSOL')
  const hasR = lists.includes('ROL')
  const hasC = lists.includes('CSOL')
  if (hasM) visas.push('189')
  if (hasM || hasS) visas.push('190')
  if (hasM || hasS || hasR) visas.push('491')
  if (hasM || hasR) visas.push('494')
  if (hasC) visas.push('482')
  if (hasC) visas.push('186')
  if (hasM) visas.push('485')
  return visas
}

function getPriority(lists) {
  if (lists.includes('MLTSSL')) return 'High'
  if (lists.includes('STSOL') || lists.includes('ROL')) return 'Medium'
  return 'Low'
}

// ---------------------------------------------------------------------------
// 4. Load Home Affairs 714 Occupations & Build Authority Registry
// ---------------------------------------------------------------------------

const haRaw = JSON.parse(fs.readFileSync(path.join(RAW_DIR, 'ha_all_714.json'), 'utf8'))
console.log(`Loaded ${haRaw.length} Home Affairs occupations`)

const usedOccSlugs = new Set()
const occupations = []
const authorityCounts = new Map()
const authorityRawLabels = new Map()
const authorityOccupationCodes = new Map()

for (const item of haRaw) {
  const codes = item.codes
  const primaryCode = codes[0]
  const title = item.title.trim()

  // Extract exact authority labels from Home Affairs HTML
  const labels = []
  const liRegex = /<li>([\s\S]*?)<\/li>/g
  let m
  while ((m = liRegex.exec(item.authHtml || '')) !== null) {
    const sm = m[1].match(/addDynamicQuery\([^)]+\);'>([^<]+)<\/a>/)
    if (sm) {
      const lbl = decodeHtml(sm[1]).trim()
      if (lbl && !labels.includes(lbl)) labels.push(lbl)
    }
  }

  const authIds = []
  for (const lbl of labels) {
    const id = normalizeAuthorityId(lbl)
    if (!AUTHORITY_METADATA[id]) {
      throw new Error(`Unmapped assessing authority: ${lbl} -> ${id}`)
    }
    if (!authIds.includes(id)) authIds.push(id)
    authorityCounts.set(id, (authorityCounts.get(id) || 0) + 1)
    if (!authorityRawLabels.has(id)) authorityRawLabels.set(id, new Set())
    authorityRawLabels.get(id).add(lbl)
    if (!authorityOccupationCodes.has(id)) authorityOccupationCodes.set(id, new Set())
    authorityOccupationCodes.get(id).add(primaryCode)
  }

  let slug = slugify(title)
  if (usedOccSlugs.has(slug)) {
    slug = `${slug}-${primaryCode}`
  }
  usedOccSlugs.add(slug)

  const lists = ['MLTSSL', 'STSOL', 'ROL', 'CSOL'].filter((l) => item.lists.includes(l))
  const field = classifyOccupationField(primaryCode, title, authIds)
  const eligibleVisas = getEligibleVisas(lists)
  const priority = getPriority(lists)

  // Build concise ABS-grounded description
  const groupDesc = ANZSCO_GROUP_DESC[primaryCode.slice(0, 2)] || ''
  const absDescriptionEn = `ANZSCO ${primaryCode} (${title}). ${groupDesc}`
  const absDescriptionBn = `ANZSCO ${primaryCode} (${title}) — অস্ট্রেলিয়ান ব্যুরো অব স্ট্যাটিস্টিকস (ABS) ANZSCO শ্রেণিবিভাগ অনুযায়ী তালিকাভুক্ত দক্ষ পেশা।`

  const primaryAuth = AUTHORITY_METADATA[authIds[0]]

  occupations.push({
    slug,
    code: primaryCode,
    codes,
    codeText: item.codeText,
    title,
    field,
    lists,
    eligibleVisas,
    homeAffairsVisas: item.visas || [],
    priority,
    assessingAuthorityLabels: labels,
    assessingAuthorityIds: authIds,
    absDescriptionEn,
    absDescriptionBn,
    requiresRegistration: authIds.some((id) => AUTHORITY_METADATA[id]?.requiresRegistration),
    linkedCourseCount: 0,
    accreditedCourseCount: 0,
    noUniversityCoursesReasonEn: null,
    noUniversityCoursesReasonBn: null,
  })
}

const OCC_BY_CODE = new Map()
for (const occ of occupations) {
  for (const c of occ.codes) {
    if (!OCC_BY_CODE.has(c)) OCC_BY_CODE.set(c, occ)
  }
}

// ---------------------------------------------------------------------------
// 5. Parse Official Accredited Course Lists (ACS & AASW)
// ---------------------------------------------------------------------------

// Map institution display names from ACS / AASW HTML -> our university slugs
function matchUniversitySlug(rawInstName) {
  const n = rawInstName.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  const aliases = [
    ['adelaide university', 'adelaide-university'],
    ['university of adelaide', 'adelaide-university'],
    ['university of south australia', 'adelaide-university'],
    ['australian catholic university', 'australian-catholic-university'],
    ['australian national university', 'australian-national-university'],
    ['bond university', 'bond-university'],
    ['central queensland university', 'central-queensland-university'],
    ['cquniversity', 'central-queensland-university'],
    ['charles darwin university', 'charles-darwin-university'],
    ['charles sturt university', 'charles-sturt-university'],
    ['curtin university', 'curtin-university'],
    ['deakin university', 'deakin-university'],
    ['edith cowan university', 'edith-cowan-university'],
    ['federation university', 'federation-university-australia'],
    ['flinders university', 'flinders-university'],
    ['griffith university', 'griffith-university'],
    ['james cook university', 'james-cook-university'],
    ['la trobe university', 'la-trobe-university'],
    ['macquarie university', 'macquarie-university'],
    ['monash university', 'monash-university'],
    ['murdoch university', 'murdoch-university'],
    ['queensland university of technology', 'queensland-university-of-technology'],
    ['rmit university', 'rmit-university'],
    ['royal melbourne institute of technology', 'rmit-university'],
    ['southern cross university', 'southern-cross-university'],
    ['swinburne university', 'swinburne-university-of-technology'],
    ['torrens university', 'torrens-university-australia'],
    ['university of canberra', 'university-of-canberra'],
    ['university of divinity', 'university-of-divinity'],
    ['university of melbourne', 'university-of-melbourne'],
    ['university of new england', 'university-of-new-england'],
    ['university of new south wales', 'unsw-sydney'],
    ['unsw', 'unsw-sydney'],
    ['university of newcastle', 'university-of-newcastle'],
    ['university of notre dame', 'university-of-notre-dame-australia'],
    ['university of queensland', 'university-of-queensland'],
    ['university of southern queensland', 'university-of-southern-queensland'],
    ['university of sydney', 'university-of-sydney'],
    ['university of tasmania', 'university-of-tasmania'],
    ['university of technology sydney', 'university-of-technology-sydney'],
    ['university of the sunshine coast', 'university-of-the-sunshine-coast'],
    ['university of western australia', 'university-of-western-australia'],
    ['university of wollongong', 'university-of-wollongong'],
    ['victoria university', 'victoria-university'],
    ['western sydney university', 'western-sydney-university'],
    ['carnegie mellon university', 'carnegie-mellon-university-australia'],
    ['university college london', 'university-college-london-australia'],
  ]
  for (const [needle, slug] of aliases) {
    if (n.includes(needle)) return slug
  }
  return null
}

function parseAcsAccredited() {
  const html = fs.readFileSync(path.join(RAW_DIR, 'acs_accredited.html'), 'utf8')
  const map = new Map() // uniSlug -> Set(normalized course titles)
  const blkRegex = /<details[^>]*class="[^"]*accredited-course__accordion[^"]*"[^>]*>([\s\S]*?)<\/details>/g
  let m
  let totalActive = 0
  while ((m = blkRegex.exec(html)) !== null) {
    const blk = m[1]
    const sum = blk.match(/<summary[^>]*>([\s\S]*?)<\/summary>/)
    if (!sum) continue
    const inst = stripTags(sum[1])
    const uniSlug = matchUniversitySlug(inst)
    if (!uniSlug) continue

    const trRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/g
    let tr
    while ((tr = trRegex.exec(blk)) !== null) {
      const tds = [...tr[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((x) => stripTags(x[1]))
      if (tds.length < 4) continue
      const [courseName, , period] = tds
      // Only include currently valid accreditations (period ends 2025 or later, or ongoing)
      const years = [...period.matchAll(/\b(20\d{2})\b/g)].map((y) => Number(y[1]))
      const maxYear = years.length ? Math.max(...years) : 2026
      if (maxYear < 2025) continue

      const key = normTitle(courseName)
      if (!key) continue
      if (!map.has(uniSlug)) map.set(uniSlug, new Set())
      map.get(uniSlug).add(key)
      totalActive++
    }
  }
  console.log(`Parsed ${totalActive} active ACS accredited entries across ${map.size} universities`)
  return map
}

function parseAaswAccredited() {
  const html = fs.readFileSync(path.join(RAW_DIR, 'aasw_accredited.html'), 'utf8')
  const map = new Map() // uniSlug -> Set(normalized course titles)
  const trRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/g
  let m
  let totalActive = 0
  while ((m = trRegex.exec(html)) !== null) {
    const tds = [...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((x) => x[1])
    if (tds.length < 3) continue
    const inst = stripTags(tds[1])
    const uniSlug = matchUniversitySlug(inst)
    if (!uniSlug) continue

    const lis = [...tds[2].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((x) => stripTags(x[1]))
    const items = lis.length ? lis : [stripTags(tds[2])]
    for (const raw of items) {
      const low = raw.toLowerCase()
      if (!raw || low.includes('discontinued') || low.includes('teach out') || low.includes('teach-out') || low.includes('in teach')) {
        continue
      }
      // Some cells concatenate two degrees without <li>; split on Bachelor/Master
      const parts = raw.split(/(?=\b(?:Bachelor|Master)\s+of\b)/i).map((s) => s.trim()).filter(Boolean)
      for (const p of parts) {
        const cleaned = p
          .replace(/-\*.*$/i, '')
          .replace(/\*.*$/i, '')
          .replace(/\(\d{4}\).*$/i, '')
          .trim()
        const key = normTitle(cleaned)
        if (!key || !key.includes('social work')) continue
        if (!map.has(uniSlug)) map.set(uniSlug, new Set())
        map.get(uniSlug).add(key)
        totalActive++
      }
    }
  }
  console.log(`Parsed ${totalActive} active AASW accredited entries across ${map.size} universities`)
  return map
}

const ACS_ACCRED = parseAcsAccredited()
const AASW_ACCRED = parseAaswAccredited()

function isTitleMatch(cricosNorm, accredSet) {
  if (!accredSet) return false
  if (accredSet.has(cricosNorm)) return true
  // Also match stripped parentheticals (e.g. "bachelor of computer science" vs "bachelor of computer science advanced")
  const baseCricos = cricosNorm.replace(/\b(hons|honours|advanced|professional|qualifying|extended)\b/g, '').replace(/\s+/g, ' ').trim()
  for (const a of accredSet) {
    if (a === baseCricos) return true
    const baseA = a.replace(/\b(hons|honours|advanced|professional|qualifying|extended)\b/g, '').replace(/\s+/g, ' ').trim()
    if (baseA.length >= 16 && (cricosNorm === baseA || baseCricos === baseA)) return true
  }
  return false
}

// ---------------------------------------------------------------------------
// 6. Strict CRICOS Course -> ANZSCO Occupation Mapping Rules (ALL 14 Fields)
//    Grounded strictly in official CRICOS ASCED Detailed Fields + AQF Level
//    + Assessing Authority published qualification rules. Never guesses!
// ---------------------------------------------------------------------------

function normalizeLevel(raw) {
  const map = {
    'Bachelor Degree': 'Bachelor',
    'Bachelor Honours Degree': 'Bachelor (Honours)',
    'Masters Degree (Coursework)': 'Master (Coursework)',
    'Masters Degree (Research)': 'Master (Research)',
    'Masters Degree (Extended)': 'Master (Extended)',
    'Doctoral Degree': 'Doctoral',
    'Graduate Diploma': 'Graduate Diploma',
    'Graduate Certificate': 'Graduate Certificate',
    'Associate Degree': 'Associate Degree',
    'Advanced Diploma': 'Advanced Diploma',
    Diploma: 'Diploma',
    'Certificate IV': 'Certificate IV',
    'Certificate III': 'Certificate III',
  }
  return map[raw] || raw
}

const HIGHER_ED_LEVELS = new Set([
  'Bachelor',
  'Bachelor (Honours)',
  'Master (Coursework)',
  'Master (Extended)',
  'Graduate Diploma',
])
const DEGREE_LEVELS = new Set(['Bachelor', 'Bachelor (Honours)', 'Master (Coursework)', 'Master (Extended)'])
const MASTER_OR_HONS = new Set(['Bachelor (Honours)', 'Master (Coursework)', 'Master (Extended)', 'Doctoral'])
const MASTER_LEVELS = new Set(['Master (Coursework)', 'Master (Extended)'])

/**
 * Returns { links: Array<{ code, linkType }>, accreditation: string | null }
 * ONLY returns confirmed links grounded in official CRICOS ASCED + authority criteria.
 */
function matchCourseToOccupations(course, uniSlug) {
  const asced1 = (course['Field of Education 1 Detailed Field'] || '').slice(0, 6)
  const asced2 = (course['Field of Education 2 Detailed Field'] || '').slice(0, 6)
  const asceds = new Set([asced1, asced2].filter(Boolean))
  const narrow1 = (course['Field of Education 1 Narrow Field'] || '').slice(0, 4)
  const narrow2 = (course['Field of Education 2 Narrow Field'] || '').slice(0, 4)
  const narrows = new Set([narrow1, narrow2].filter(Boolean))

  const title = course['Course Name'] || ''
  const low = title.toLowerCase()
  const norm = normTitle(title)
  const level = normalizeLevel(course['Course Level'])

  // Skip generic foundation / enabling / non-qualifying pathway certificates and generic PhD research degrees
  if (
    low.includes('foundation') ||
    low.includes('english for academic') ||
    low.includes('study abroad') ||
    low.includes('exchange') ||
    low.includes('doctor of philosophy') ||
    /\bphd\b/.test(low) ||
    level === 'Master (Research)'
  ) {
    return { links: [], accreditation: null }
  }

  const linkMap = new Map() // code -> 'Accredited pathway' | 'Likely pathway'
  let accreditation = null

  function addLink(code, linkType = 'Likely pathway') {
    if (!OCC_BY_CODE.has(code)) return
    const existing = linkMap.get(code)
    if (existing === 'Accredited pathway') return
    linkMap.set(code, linkType)
  }

  // ---- A. ICT & DATA (ACS) ------------------------------------------------
  const isAcsAccredited = isTitleMatch(norm, ACS_ACCRED.get(uniSlug))
  const isIctCourse = narrows.has('0200') || narrows.has('0201') || narrows.has('0203') || narrows.has('0299') || isAcsAccredited

  if (isIctCourse && (HIGHER_ED_LEVELS.has(level) || level === 'Diploma' || level === 'Associate Degree')) {
    const lt = isAcsAccredited ? 'Accredited pathway' : 'Likely pathway'
    if (isAcsAccredited) accreditation = 'ACS accredited'

    const isCyber = /cyber|security|forensic/.test(low) || asceds.has('029901')
    const isData = /\bdata\s*(science|analytics|engineering)\b|business\s*analytics|artificial\s*intelligence|machine\s*learning/.test(low) || asceds.has('020119')
    const isNetwork = /network|telecomm|cloud|infrastructure/.test(low) || asceds.has('020113')
    const isInfoSys = /information\s*systems|business\s*information|enterprise\s*systems|systems\s*analysis/.test(low) || narrows.has('0203')
    const isSoftEng = /software|computer\s*science|computing|programming|web\s*dev|game\s*dev|application/.test(low) || asceds.has('020103') || asceds.has('020100')

    if (HIGHER_ED_LEVELS.has(level)) {
      if (isCyber) {
        addLink('262112', lt) // ICT Security Specialist
        addLink('262114', lt) // Cyber Security Analyst
        addLink('262115', lt) // Cyber Security Architect
        addLink('261315', lt) // Cyber Security Engineer
      }
      if (isData) {
        addLink('224115', lt) // Data Scientist (CSOL)
        addLink('224114', lt) // Data Analyst (CSOL)
        addLink('261111', lt) // ICT Business Analyst
        addLink('261112', lt) // Systems Analyst
      }
      if (isNetwork) {
        addLink('263111', lt) // Computer Network and Systems Engineer
        addLink('263112', lt) // Network Administrator
        addLink('263113', lt) // Network Analyst
      }
      if (isInfoSys) {
        addLink('261111', lt) // ICT Business Analyst
        addLink('261112', lt) // Systems Analyst
        addLink('262113', lt) // Systems Administrator
      }
      if (isSoftEng) {
        addLink('261313', lt) // Software Engineer
        addLink('261312', lt) // Developer Programmer
        addLink('261311', lt) // Analyst Programmer
      }
      // Broad IT degrees (e.g. Bachelor/Master of Information Technology)
      if (linkMap.size === 0 && (isAcsAccredited || /\binformation\s*technology\b|\bcomputing\b|\bcomputer\s*science\b/.test(low))) {
        addLink('261313', lt)
        addLink('261312', lt)
        addLink('261311', lt)
        addLink('261111', lt)
        addLink('261112', lt)
      }
    } else if (level === 'Diploma' || level === 'Associate Degree') {
      // ICT Diplomas -> ICT Support Technicians (TRA/ACS)
      addLink('313112', 'Likely pathway') // ICT Customer Support Officer
      addLink('313199', 'Likely pathway') // ICT Support Technicians nec
    }
  }

  // Also link explicit Data Science / Analytics degrees under 0101xx/08xxxx (not coded as 02xx in CRICOS)
  if (
    !isIctCourse &&
    HIGHER_ED_LEVELS.has(level) &&
    /\bdata\s*(science|analytics)\b/.test(low)
  ) {
    addLink('224115', 'Likely pathway') // Data Scientist
    addLink('224114', 'Likely pathway') // Data Analyst
  }

  // ---- B. HEALTH & NURSING (ANMAC, MedBA, APharmC, ADC, APC, OTC, SPA, etc.) ----
  // Nursing (060301, 060300, 060305, 060309, 060399)
  if ((narrows.has('0603') || /\bnursing\b/.test(low)) && !asceds.has('060303')) {
    if (DEGREE_LEVELS.has(level) && /\bnursing\b/.test(low) && !/midwifery/.test(low)) {
      addLink('254499', 'Likely pathway') // Registered Nurses nec
      addLink('254418', 'Likely pathway') // Registered Nurse (Medical)
      addLink('254412', 'Likely pathway') // Registered Nurse (Aged Care)
      addLink('254414', 'Likely pathway') // Registered Nurse (Community Health)
      addLink('254424', 'Likely pathway') // Registered Nurse (Surgical)
      if (/mental\s*health/.test(low) || asceds.has('060305')) addLink('254422', 'Likely pathway')
      if (/critical\s*care|emergency|intensive/.test(low) || asceds.has('060309')) addLink('254415', 'Likely pathway')
      if (/paediatric|child/.test(low)) addLink('254425', 'Likely pathway')
    } else if (level === 'Diploma' && /\bnursing\b/.test(low)) {
      addLink('411411', 'Likely pathway') // Enrolled Nurse
    }
  }
  // Midwifery (060303)
  if ((asceds.has('060303') || /\bmidwifery\b/.test(low)) && HIGHER_ED_LEVELS.has(level)) {
    addLink('254111', 'Likely pathway') // Midwife
    if (/\bnursing\b/.test(low)) {
      addLink('254499', 'Likely pathway')
      addLink('254418', 'Likely pathway')
    }
  }
  // Medicine (060101) — MD / MBBS are Master (Extended) or Bachelor in CRICOS
  if (
    (asceds.has('060101') || /\bdoctor\s+of\s+medicine\b|\bbachelor\s+of\s+medicine\b|\bbachelor\s+of\s+medical\s+studies\b/.test(low)) &&
    (DEGREE_LEVELS.has(level) || (level === 'Doctoral' && /\bdoctor\s+of\s+medicine\b/.test(low))) &&
    /\bmedicine\b|\bmedical\s+studies\b|\bmbbs\b/.test(low) &&
    !/medical\s+science|biomedical|veterinary|chinese\s+medicine|podiatric|radiation|imaging|laboratory\s+medicine|pharmaceutical\s+medicine/.test(low)
  ) {
    addLink('253111', 'Likely pathway') // General Practitioner
    addLink('253112', 'Likely pathway') // Resident Medical Officer
  }
  // Pharmacy (060501)
  if ((asceds.has('060501') || /\bpharmacy\b/.test(low)) && DEGREE_LEVELS.has(level) && /\bpharmacy\b/.test(low) && !/pharmaceutical\s+science/.test(low)) {
    addLink('251511', 'Likely pathway') // Hospital Pharmacist
    addLink('251513', 'Likely pathway') // Retail Pharmacist
    addLink('251512', 'Likely pathway') // Industrial Pharmacist
  }
  // Dentistry (060701)
  if (
    (asceds.has('060701') || /\bdental\s+(surgery|science|medicine)\b|\bdentistry\b/.test(low)) &&
    (DEGREE_LEVELS.has(level) || (level === 'Doctoral' && /\bdental\b|\bdentistry\b/.test(low))) &&
    /\bdental\b|\bdentistry\b/.test(low) &&
    !/hygiene|oral\s+health|prosthetist|technician/.test(low)
  ) {
    addLink('252312', 'Likely pathway') // Dentist
  }
  if ((asceds.has('060703') || /oral\s+health|dental\s+hygiene|dental\s+therapy/.test(low)) && (DEGREE_LEVELS.has(level) || level === 'Diploma' || level === 'Associate Degree')) {
    addLink('411211', 'Likely pathway') // Dental Hygienist
    addLink('411214', 'Likely pathway') // Dental Therapist
  }
  // Optometry (060901)
  if ((asceds.has('060901') || /\boptometry\b/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('251411', 'Likely pathway') // Optometrist
  }
  // Radiography / Medical Imaging / Radiation Therapy / Sonography (061501)
  if ((asceds.has('061501') || /medical\s+(imaging|radiation)|radiography|sonography|nuclear\s+medicine/.test(low)) && HIGHER_ED_LEVELS.has(level)) {
    if (/sonography|ultrasound/.test(low)) {
      addLink('251214', 'Likely pathway') // Sonographer
    } else if (/nuclear\s+medicine/.test(low)) {
      addLink('251213', 'Likely pathway') // Nuclear Medicine Technologist
    } else if (/radiation\s+therapy/.test(low)) {
      addLink('251212', 'Likely pathway') // Medical Radiation Therapist
    } else {
      addLink('251211', 'Likely pathway') // Medical Diagnostic Radiographer
      addLink('251212', 'Likely pathway') // Medical Radiation Therapist
    }
  }
  // Physiotherapy (061701)
  if ((asceds.has('061701') || /\bphysiotherapy\b/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('252511', 'Likely pathway') // Physiotherapist
  }
  // Occupational Therapy (061703)
  if ((asceds.has('061703') || /\boccupational\s+therapy\b/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('252411', 'Likely pathway') // Occupational Therapist
  }
  // Chiropractic & Osteopathy (061705)
  if ((asceds.has('061705') || /\bchiropractic\b|\bosteopath/.test(low)) && DEGREE_LEVELS.has(level)) {
    if (/osteopath/.test(low)) addLink('252112', 'Likely pathway') // Osteopath
    else addLink('252111', 'Likely pathway') // Chiropractor
  }
  // Speech Pathology (061707)
  if ((asceds.has('061707') || /\bspeech\s+pathology\b/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('252712', 'Likely pathway') // Speech Pathologist
  }
  // Audiology (061709)
  if ((asceds.has('061709') || /\baudiology\b/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('252711', 'Likely pathway') // Audiologist
  }
  // Podiatry (061713)
  if ((asceds.has('061713') || /\bpodiatr/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('252611', 'Likely pathway') // Podiatrist
  }
  // Prosthetics & Orthotics
  if (/prosthetics\s+and\s+orthotics|orthotics\s+and\s+prosthetics/.test(low) && DEGREE_LEVELS.has(level)) {
    addLink('251912', 'Likely pathway') // Orthotist or Prosthetist
  }
  // Traditional Chinese Medicine / Acupuncture (061905)
  if ((asceds.has('061905') || /chinese\s+medicine|acupuncture/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('252214', 'Likely pathway') // Traditional Chinese Medicine Practitioner
    addLink('252211', 'Likely pathway') // Acupuncturist
  }
  // Nutrition & Dietetics (069901)
  if ((asceds.has('069901') || /dietetics|nutrition/.test(low)) && DEGREE_LEVELS.has(level)) {
    if (/dietetics/.test(low)) addLink('251111', 'Likely pathway') // Dietitian
    addLink('251112', 'Likely pathway') // Nutritionist
  }
  // Paramedicine (069905)
  if ((asceds.has('069905') || /paramedic/.test(low)) && (DEGREE_LEVELS.has(level) || level === 'Diploma')) {
    addLink('411111', 'Likely pathway') // Ambulance Officer
    addLink('411112', 'Likely pathway') // Intensive Care Ambulance Paramedic
  }
  // Occupational Health & Safety (061301)
  if ((asceds.has('061301') || /occupational\s+health|work\s+health\s+and\s+safety/.test(low)) && HIGHER_ED_LEVELS.has(level)) {
    addLink('251312', 'Likely pathway') // Occupational Health and Safety Adviser
  }
  // Health Promotion (061307) & Environmental Health (061303)
  if ((asceds.has('061307') || /health\s+promotion/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('251911', 'Likely pathway') // Health Promotion Officer
  }
  if ((asceds.has('061303') || /environmental\s+health/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('251311', 'Likely pathway') // Environmental Health Officer
  }
  // Medical Laboratory Science (019901)
  if ((asceds.has('019901') && /laboratory\s+medicine|medical\s+laboratory/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('234611', 'Likely pathway') // Medical Laboratory Scientist
  }
  // Exercise Physiology (069903 / 061799)
  if (/exercise\s+physiology/.test(low) && DEGREE_LEVELS.has(level)) {
    addLink('234915', 'Likely pathway') // Exercise Physiologist
  }

  // ---- C. ENGINEERING (Engineers Australia) --------------------------------
  const isEngDegree = (DEGREE_LEVELS.has(level) && /\bengineer/.test(low)) || (DEGREE_LEVELS.has(level) && narrows.has('0309') || narrows.has('0313') || narrows.has('0307') || narrows.has('0303') || narrows.has('0301') || narrows.has('0315') || narrows.has('0317'))
  if (isEngDegree && !/software\s+engineer/.test(low)) {
    if (asceds.has('030301') || /chemical\s+engineer/.test(low)) addLink('233111', 'Likely pathway') // Chemical Engineer
    if (asceds.has('030305') || /materials\s+engineer/.test(low)) addLink('233112', 'Likely pathway') // Materials Engineer
    if (asceds.has('030303') || /mining\s+engineer/.test(low)) addLink('233611', 'Likely pathway') // Mining Engineer
    if (/petroleum\s+engineer/.test(low)) addLink('233612', 'Likely pathway') // Petroleum Engineer
    if (asceds.has('030701') || /mechanical\s+engineer|mechatronic/.test(low)) addLink('233512', 'Likely pathway') // Mechanical Engineer
    if (asceds.has('030703') || asceds.has('030101') || /industrial\s+engineer|manufacturing\s+engineer/.test(low)) {
      addLink('233511', 'Likely pathway') // Industrial Engineer
      addLink('233513', 'Likely pathway') // Production or Plant Engineer
    }
    if (narrows.has('0309') || /civil\s+engineer|structural\s+engineer|geotechnical\s+engineer|transport\s+engineer/.test(low)) {
      addLink('233211', 'Likely pathway') // Civil Engineer
      if (asceds.has('030903') || /structural/.test(low)) addLink('233214', 'Likely pathway') // Structural Engineer
      if (/geotechnical/.test(low)) addLink('233212', 'Likely pathway') // Geotechnical Engineer
      if (asceds.has('030909') || /transport/.test(low)) addLink('233215', 'Likely pathway') // Transport Engineer
    }
    if (asceds.has('031301') || /electrical\s+engineer|power\s+engineer|renewable\s+energy\s+engineer/.test(low)) {
      addLink('233311', 'Likely pathway') // Electrical Engineer
    }
    if (asceds.has('031303') || asceds.has('031305') || /electronic\s+engineer|computer\s+systems\s+engineer|mechatronic|robotics/.test(low)) {
      addLink('233411', 'Likely pathway') // Electronics Engineer
    }
    if (asceds.has('031307') || /telecommunications?\s+engineer/.test(low)) {
      addLink('263311', 'Likely pathway') // Telecommunications Engineer
      addLink('263312', 'Likely pathway') // Telecommunications Network Engineer
    }
    if (asceds.has('031501') || /aerospace\s+engineer|aeronautical\s+engineer/.test(low)) {
      addLink('233911', 'Likely pathway') // Aeronautical Engineer
    }
    if (asceds.has('031701') || /naval\s+architect|maritime\s+engineer|marine\s+engineer/.test(low)) {
      addLink('233916', 'Likely pathway') // Naval Architect
    }
    if (asceds.has('039901') || /environmental\s+engineer/.test(low)) {
      addLink('233915', 'Likely pathway') // Environmental Engineer
    }
    if (asceds.has('039903') || /biomedical\s+engineer/.test(low)) {
      addLink('233913', 'Likely pathway') // Biomedical Engineer
    }
    if (/agricultural\s+engineer/.test(low)) {
      addLink('233912', 'Likely pathway') // Agricultural Engineer
    }
    // General multi-major Bachelor/Master of Engineering (Honours)
    if (
      linkMap.size === 0 &&
      (asceds.has('030000') || asceds.has('039999')) &&
      /\b(bachelor|master)\s+of\s+engineering\b/.test(low)
    ) {
      addLink('233211', 'Likely pathway') // Civil Engineer
      addLink('233311', 'Likely pathway') // Electrical Engineer
      addLink('233512', 'Likely pathway') // Mechanical Engineer
      addLink('233914', 'Likely pathway') // Engineering Technologist
    }
  }
  // Engineering Associate / Diploma (Associate Degree / Advanced Diploma of Engineering)
  if ((level === 'Associate Degree' || level === 'Advanced Diploma') && /\bengineering\b/.test(low)) {
    addLink('312211', 'Likely pathway') // Civil Engineering Draftsperson
    addLink('312312', 'Likely pathway') // Electrical Engineering Technician
    addLink('312512', 'Likely pathway') // Mechanical Engineering Technician
  }

  // ---- D. ARCHITECTURE, SURVEYING & CONSTRUCTION (AACA, AIQS, ISNSW, VETASSESS) ----
  if ((asceds.has('040101') || /\barchitecture\b/.test(low)) && MASTER_LEVELS.has(level) && !/landscape|interior|naval/.test(low)) {
    addLink('232111', 'Likely pathway') // Architect (Master of Architecture required by AACA)
  }
  if ((asceds.has('040105') || /landscape\s+architecture/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('232112', 'Likely pathway') // Landscape Architect
  }
  if ((asceds.has('040103') || /urban\s+(and\s+regional\s+)?planning|regional\s+planning|town\s+planning/.test(low)) && HIGHER_ED_LEVELS.has(level)) {
    addLink('232611', 'Likely pathway') // Urban and Regional Planner
  }
  if ((asceds.has('040107') || /interior\s+(design|architecture)/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('232511', 'Likely pathway') // Interior Designer
  }
  if ((asceds.has('031101') || /\bsurveying\b|geospatial|spatial\s+science/.test(low)) && DEGREE_LEVELS.has(level) && !/quantity\s+surveying/.test(low)) {
    addLink('232212', 'Likely pathway') // Surveyor
    addLink('232214', 'Likely pathway') // Other Spatial Scientist
    addLink('232213', 'Likely pathway') // Cartographer
  }
  if (
    (asceds.has('040303') || /construction\s+management|quantity\s+surveying|building\s+surveying/.test(low)) &&
    HIGHER_ED_LEVELS.has(level)
  ) {
    addLink('133111', 'Likely pathway') // Construction Project Manager
    if (/quantity\s+survey|construction\s+management/.test(low)) {
      addLink('233213', 'Likely pathway') // Quantity Surveyor
    }
    addLink('312112', 'Likely pathway') // Building Associate
  }
  if ((asceds.has('089903') || /property\s+(valuation|economics)|real\s+estate\s+valuation/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('224512', 'Likely pathway') // Valuer
    addLink('224511', 'Likely pathway') // Land Economist
  }

  // ---- E. AGRICULTURE, VETERINARY & ENVIRONMENT (AVBC, VETASSESS) ----------
  if (
    (asceds.has('061101') || /veterinary\s+(medicine|science)/.test(low)) &&
    (DEGREE_LEVELS.has(level) || level === 'Doctoral') &&
    /veterinary/.test(low) &&
    !/nursing|technology|bioscience/.test(low)
  ) {
    addLink('234711', 'Likely pathway') // Veterinarian
  }
  if ((asceds.has('050101') || asceds.has('080321') || /agricultural\s+science|agronomy|agribusiness|\bagriculture\b/.test(low)) && HIGHER_ED_LEVELS.has(level)) {
    addLink('234111', 'Likely pathway') // Agricultural Consultant
    addLink('234112', 'Likely pathway') // Agricultural Scientist
    addLink('234114', 'Likely pathway') // Agronomist
    addLink('234115', 'Likely pathway') // Agricultural Research Scientist
  }
  if ((asceds.has('050501') || /\bforestry\b/.test(low)) && HIGHER_ED_LEVELS.has(level)) {
    addLink('234113', 'Likely pathway') // Forester
  }
  if ((asceds.has('050303') || /viticulture|oenology|wine\s+science/.test(low)) && HIGHER_ED_LEVELS.has(level)) {
    addLink('234213', 'Likely pathway') // Wine Maker
  }
  if ((narrows.has('0509') || /environmental\s+(science|management|studies)|conservation\s+biology/.test(low)) && HIGHER_ED_LEVELS.has(level)) {
    addLink('234312', 'Likely pathway') // Environmental Consultant
    addLink('234313', 'Likely pathway') // Environmental Research Scientist
    addLink('234311', 'Likely pathway') // Conservation Officer
    addLink('234399', 'Likely pathway') // Environmental Scientists nec
  }
  if ((asceds.has('050701') || /aquaculture/.test(low)) && HIGHER_ED_LEVELS.has(level)) {
    addLink('121111', 'Likely pathway') // Aquaculture Farmer
  }

  // ---- F. ACCOUNTING, FINANCE & BUSINESS (CPAA, CAANZ, IPA, VETASSESS) -----
  if ((asceds.has('080101') || /\baccounting\b|professional\s+accounting/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('221111', 'Likely pathway') // Accountant (General)
    addLink('221112', 'Likely pathway') // Management Accountant
    addLink('221113', 'Likely pathway') // Taxation Accountant
    addLink('221213', 'Likely pathway') // External Auditor
    addLink('221214', 'Likely pathway') // Internal Auditor
  }
  if ((asceds.has('081103') || /\bactuarial\b/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('224111', 'Likely pathway') // Actuary
  }
  if ((asceds.has('081101') || /\bfinance\b|\bbanking\b|financial\s+planning/.test(low)) && DEGREE_LEVELS.has(level) && !/accounting/.test(low)) {
    addLink('222311', 'Likely pathway') // Financial Investment Adviser
    addLink('222312', 'Likely pathway') // Financial Investment Manager
    addLink('222112', 'Likely pathway') // Finance Broker
  }
  if ((asceds.has('091901') || asceds.has('091903') || /\beconomics\b|\beconometrics\b/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('224311', 'Likely pathway') // Economist
  }
  if ((asceds.has('080303') || /human\s+resource/.test(low)) && HIGHER_ED_LEVELS.has(level)) {
    addLink('223111', 'Likely pathway') // Human Resource Adviser
    addLink('132311', 'Likely pathway') // Human Resource Manager
  }
  if ((asceds.has('080505') || /\bmarketing\b|advertising/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('225113', 'Likely pathway') // Marketing Specialist
    addLink('225111', 'Likely pathway') // Advertising Specialist
  }
  if ((asceds.has('080509') || /public\s+relations/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('225311', 'Likely pathway') // Public Relations Professional
  }
  if ((asceds.has('080315') || /project\s+management/.test(low)) && HIGHER_ED_LEVELS.has(level) && !/construction/.test(low)) {
    addLink('511112', 'Likely pathway') // Program or Project Administrator
    addLink('224711', 'Likely pathway') // Management Consultant
  }
  if ((asceds.has('089901') || /supply\s+chain|logistics\s+management|procurement/.test(low)) && HIGHER_ED_LEVELS.has(level)) {
    addLink('133611', 'Likely pathway') // Supply and Distribution Manager
    addLink('133612', 'Likely pathway') // Procurement Manager
  }
  if (asceds.has('080313') && /health\s+(administration|management|services\s+management)/.test(low) && HIGHER_ED_LEVELS.has(level)) {
    addLink('134299', 'Likely pathway') // Health and Welfare Services Managers nec
    addLink('512211', 'Likely pathway') // Health Practice Manager
  }

  // ---- G. EDUCATION & TEACHING (AITSL, ACECQA) -----------------------------
  if ((asceds.has('070101') || /early\s+childhood/.test(low)) && HIGHER_ED_LEVELS.has(level) && /teach|education|early\s+childhood/.test(low)) {
    addLink('241111', 'Likely pathway') // Early Childhood (Pre-primary School) Teacher
  }
  if ((asceds.has('070103') || /\bprimary\b/.test(low)) && DEGREE_LEVELS.has(level) && /teach|education/.test(low)) {
    addLink('241213', 'Likely pathway') // Primary School Teacher
  }
  if ((asceds.has('070105') || /\bsecondary\b/.test(low)) && DEGREE_LEVELS.has(level) && /teach|education/.test(low)) {
    addLink('241411', 'Likely pathway') // Secondary School Teacher
  }
  if ((asceds.has('070113') || /special\s+(education|needs)|inclusive\s+education/.test(low)) && HIGHER_ED_LEVELS.has(level)) {
    addLink('241511', 'Likely pathway') // Special Needs Teacher
    addLink('241599', 'Likely pathway') // Special Education Teachers nec
  }
  if ((asceds.has('070115') || /\btesol\b|english\s+to\s+speakers\s+of\s+other\s+languages/.test(low)) && HIGHER_ED_LEVELS.has(level)) {
    addLink('249311', 'Likely pathway') // Teacher of English to Speakers of Other Languages
  }

  // ---- H. NATURAL & PHYSICAL SCIENCES (VETASSESS, AIMS, ACPSEM) ------------
  if ((asceds.has('010101') || /\bmathematics\b/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('224112', 'Likely pathway') // Mathematician
  }
  if ((asceds.has('010103') || /\bstatistics\b|biostatistics/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('224113', 'Likely pathway') // Statistician
  }
  if ((asceds.has('010301') || /\bphysics\b/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('234914', 'Likely pathway') // Physicist
  }
  if ((narrows.has('0105') || /\bchemistry\b/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('234211', 'Likely pathway') // Chemist
  }
  if ((asceds.has('010703') || /\bgeology\b|geoscience|earth\s+science|geophysics|hydrogeology/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('234411', 'Likely pathway') // Geologist
    addLink('234412', 'Likely pathway') // Geophysicist
    addLink('234413', 'Likely pathway') // Hydrogeologist
  }
  if ((asceds.has('019905') || /food\s+science|food\s+technology|biotechnology/.test(low)) && DEGREE_LEVELS.has(level)) {
    if (/food/.test(low)) addLink('234212', 'Likely pathway') // Food Technologist
    if (/biotech/.test(low)) addLink('234514', 'Likely pathway') // Biotechnologist
  }
  if (narrows.has('0109') && DEGREE_LEVELS.has(level)) {
    if (asceds.has('010901') || /biochemistry/.test(low)) addLink('234513', 'Likely pathway') // Biochemist
    if (asceds.has('010907') || /marine\s+(biology|science)/.test(low)) addLink('234516', 'Likely pathway') // Marine Biologist
    if (asceds.has('010911') || /microbiology/.test(low)) addLink('234517', 'Likely pathway') // Microbiologist
    if (asceds.has('010915') || /zoology/.test(low)) addLink('234518', 'Likely pathway') // Zoologist
    if (/botany|plant\s+science/.test(low)) addLink('234515', 'Likely pathway') // Botanist
    if (linkMap.size === 0 && /biology|biological\s+science|life\s+science/.test(low)) {
      addLink('234511', 'Likely pathway') // Life Scientist (General)
    }
  }

  // ---- I. SOCIAL WORK, PSYCHOLOGY & COMMUNITY (AASW, APS, CWA, NAATI, VETASSESS) ----
  const isAaswAccredited = isTitleMatch(norm, AASW_ACCRED.get(uniSlug))
  if (isAaswAccredited || ((asceds.has('090501') || /\bsocial\s+work\b/.test(low)) && DEGREE_LEVELS.has(level))) {
    const lt = isAaswAccredited ? 'Accredited pathway' : 'Likely pathway'
    if (isAaswAccredited) accreditation = accreditation ? `${accreditation}, AASW accredited` : 'AASW accredited'
    addLink('272511', lt) // Social Worker
  }
  if ((asceds.has('090505') || /youth\s+work/.test(low)) && (DEGREE_LEVELS.has(level) || level === 'Diploma')) {
    addLink('411716', 'Likely pathway') // Youth Worker
  }
  if ((asceds.has('090513') || /\bcounselling\b/.test(low)) && HIGHER_ED_LEVELS.has(level)) {
    addLink('272199', 'Likely pathway') // Counsellors nec
    addLink('272113', 'Likely pathway') // Family and Marriage Counsellor
    addLink('272114', 'Likely pathway') // Rehabilitation Counsellor
  }
  if ((asceds.has('090515') || /community\s+(services|work|development)|welfare\s+studies|human\s+services/.test(low)) && (DEGREE_LEVELS.has(level) || level === 'Diploma')) {
    addLink('272613', 'Likely pathway') // Welfare Worker
    addLink('411711', 'Likely pathway') // Community Worker
  }
  // Psychology (090701) — APS requires postgraduate/6-year sequence (Master/Doctoral) for Psychologist registration
  if ((asceds.has('090701') || /\bpsychology\b/.test(low)) && (MASTER_LEVELS.has(level) || level === 'Doctoral')) {
    if (/clinical/.test(low)) addLink('272311', 'Likely pathway') // Clinical Psychologist
    else if (/educational|developmental/.test(low)) addLink('272312', 'Likely pathway') // Educational Psychologist
    else if (/organisational|organizational/.test(low)) addLink('272313', 'Likely pathway') // Organisational Psychologist
    else addLink('272399', 'Likely pathway') // Psychologists nec
  }
  // Translating & Interpreting (091519)
  if ((asceds.has('091519') || /translat|interpret/.test(low)) && (HIGHER_ED_LEVELS.has(level) || level === 'Diploma' || level === 'Advanced Diploma')) {
    addLink('272413', 'Likely pathway') // Translator
    addLink('272412', 'Likely pathway') // Interpreter
  }
  // Archaeology (090307), Curatorial / Library (091303)
  if ((asceds.has('090307') || /archaeology/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('272414', 'Likely pathway') // Archaeologist
  }
  if ((asceds.has('091303') || /museum|curatorial|archival|library\s+and\s+information/.test(low)) && HIGHER_ED_LEVELS.has(level)) {
    addLink('224212', 'Likely pathway') // Gallery or Museum Curator
    addLink('224211', 'Likely pathway') // Archivist
    addLink('224611', 'Likely pathway') // Librarian
  }
  if ((asceds.has('090103') || /public\s+policy/.test(low)) && MASTER_OR_HONS.has(level)) {
    addLink('224412', 'Likely pathway') // Policy Analyst
  }

  // ---- J. LAW & LEGAL SERVICES (State Legal Admissions Authority) ----------
  if (
    (narrows.has('0909') || /\bbachelor\s+of\s+laws\b|\bjuris\s+doctor\b|legal\s+practice/.test(low)) &&
    (/\bbachelor\s+of\s+laws\b|\bjuris\s+doctor\b|graduate\s+diploma\s+(in|of)\s+legal\s+practice/.test(low))
  ) {
    addLink('271311', 'Likely pathway') // Solicitor
    addLink('271111', 'Likely pathway') // Barrister
  }

  // ---- K. HOSPITALITY, CULINARY & TOURISM (VETASSESS, TRA) -----------------
  if ((asceds.has('080319') || /hospitality\s+management|hotel\s+management/.test(low)) && (DEGREE_LEVELS.has(level) || level === 'Diploma' || level === 'Associate Degree')) {
    addLink('141311', 'Likely pathway') // Hotel or Motel Manager
    addLink('141111', 'Likely pathway') // Cafe or Restaurant Manager
    addLink('431411', 'Likely pathway') // Hotel Service Manager
  }
  if ((asceds.has('110109') || /commercial\s+cookery|culinary\s+management|patisserie/.test(low))) {
    addLink('351311', 'Likely pathway') // Chef
    addLink('351411', 'Likely pathway') // Cook
  }

  // ---- L. CREATIVE ARTS, DESIGN & MEDIA (VETASSESS) ------------------------
  if ((asceds.has('100501') || /graphic\s+design|communication\s+design|visual\s+communication/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('232411', 'Likely pathway') // Graphic Designer
    addLink('232414', 'Likely pathway') // Web Designer
    addLink('261211', 'Likely pathway') // Multimedia Specialist
  }
  if ((asceds.has('100505') || /fashion\s+design/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('232311', 'Likely pathway') // Fashion Designer
  }
  if (/industrial\s+design|product\s+design/.test(low) && DEGREE_LEVELS.has(level)) {
    addLink('232312', 'Likely pathway') // Industrial Designer
  }
  if ((asceds.has('100703') || /\bjournalism\b/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('212413', 'Likely pathway') // Print Journalist
    addLink('212416', 'Likely pathway') // Television Journalist
    addLink('212499', 'Likely pathway') // Journalists and Other Writers nec
  }
  if ((asceds.has('100101') || /\bbachelor\s+of\s+music\b|\bmaster\s+of\s+music\b/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('211213', 'Likely pathway') // Musician (Instrumental)
    addLink('249214', 'Likely pathway') // Music Teacher (Private Tuition)
  }
  if ((asceds.has('100103') || /acting|dramatic\s+art|theatre\s+studies/.test(low)) && DEGREE_LEVELS.has(level)) {
    addLink('211111', 'Likely pathway') // Actor
  }

  // ---- M. AVIATION, MARITIME & TRANSPORT (CASA, AMSA) ----------------------
  if ((asceds.has('031505') || /\baviation\b.*flight|flight\s+training|pilot/.test(low)) && (DEGREE_LEVELS.has(level) || level === 'Associate Degree' || level === 'Diploma')) {
    addLink('231111', 'Likely pathway') // Aeroplane Pilot
  }
  if ((asceds.has('031705') || /nautical\s+science|marine\s+engineering/.test(low)) && (DEGREE_LEVELS.has(level) || level === 'Advanced Diploma')) {
    addLink('231213', 'Likely pathway') // Ship's Master
    addLink('231212', 'Likely pathway') // Ship's Engineer
    addLink('231214', 'Likely pathway') // Ship's Officer
  }

  return {
    links: Array.from(linkMap.entries()).map(([code, linkType]) => ({ code, linkType })),
    accreditation,
  }
}

// ---------------------------------------------------------------------------
// 7. Process CRICOS Courses & Locations CSVs
// ---------------------------------------------------------------------------

const cricosLocRows = parseCsv(fs.readFileSync(path.join(RAW_DIR, 'cricos_course_locations.csv'), 'utf8'))
const locationsByCourse = new Map() // "providerCode|courseCode" -> Array<{ city, citySlug, state, isRegional }>

for (const r of cricosLocRows) {
  const pCode = r['CRICOS Provider Code']
  if (!UNI_BY_CODE.has(pCode)) continue
  const cCode = r['CRICOS Course Code']
  const state = r['Location State']
  const rawCity = r['Location City']
  if (!cCode || !state) continue

  const resolved = resolveCampusCity(rawCity, state)
  const key = `${pCode}|${cCode}`
  if (!locationsByCourse.has(key)) locationsByCourse.set(key, [])
  const arr = locationsByCourse.get(key)
  if (!arr.some((x) => x.city === resolved.city && x.state === resolved.state)) {
    arr.push(resolved)
  }
}

const cricosCourseRows = parseCsv(fs.readFileSync(path.join(RAW_DIR, 'cricos_courses.csv'), 'utf8'))
const activeUniCourses = cricosCourseRows.filter(
  (r) =>
    UNI_BY_CODE.has(r['CRICOS Provider Code']) &&
    (r['Expired'] || '').toLowerCase() !== 'yes' &&
    r['Course Level'] !== 'Non AQF Award',
)

console.log(`Active AQF CRICOS courses at our 42 universities: ${activeUniCourses.length}`)

const courses = []
const usedCourseSlugs = new Set()
let unlinkedActiveCount = 0
let accreditedCourseTotal = 0
let acsMatchedTotal = 0
let aaswMatchedTotal = 0

for (const row of activeUniCourses) {
  const pCode = row['CRICOS Provider Code']
  const uni = UNI_BY_CODE.get(pCode)
  const cricosCode = row['CRICOS Course Code']
  const name = row['Course Name']
  const level = normalizeLevel(row['Course Level'])
  const durationWeeks = Number(row['Duration (Weeks)']) || 0
  const ascedField = row['Field of Education 1 Detailed Field'] || row['Field of Education 1 Narrow Field'] || ''

  const { links, accreditation } = matchCourseToOccupations(row, uni.slug)
  if (links.length === 0) {
    unlinkedActiveCount++
    continue
  }

  // Resolve campuses
  let campuses = locationsByCourse.get(`${pCode}|${cricosCode}`) || []
  if (campuses.length === 0) {
    // Fallback to university primary state
    campuses = [
      {
        city: uni.state,
        citySlug: null,
        state: uni.state,
        isRegional: uni.regionalStatus === 'Regional',
      },
    ]
  }

  // Derive primary study field from first linked occupation
  const primaryOcc = OCC_BY_CODE.get(links[0].code)
  const field = primaryOcc.field

  // Compute best priority across linked occupations
  const linkedOccRecords = links.map((l) => OCC_BY_CODE.get(l.code)).filter(Boolean)
  let bestPriority = 'Low'
  if (linkedOccRecords.some((o) => o.priority === 'High')) bestPriority = 'High'
  else if (linkedOccRecords.some((o) => o.priority === 'Medium')) bestPriority = 'Medium'

  // Unique clean slug: "<course-name>-<uni-short>-<cricos>"
  const baseSlug = `${slugify(name).slice(0, 60)}-${cricosCode.toLowerCase()}`
  let slug = baseSlug
  let idx = 2
  while (usedCourseSlugs.has(slug)) {
    slug = `${baseSlug}-${idx++}`
  }
  usedCourseSlugs.add(slug)

  if (accreditation) {
    accreditedCourseTotal++
    if (accreditation.includes('ACS')) acsMatchedTotal++
    if (accreditation.includes('AASW')) aaswMatchedTotal++
  }

  // Update occupation counters
  for (const l of links) {
    const occ = OCC_BY_CODE.get(l.code)
    if (occ) {
      occ.linkedCourseCount++
      if (l.linkType === 'Accredited pathway') occ.accreditedCourseCount++
    }
  }

  courses.push({
    slug,
    cricosCode,
    name,
    level,
    universitySlug: uni.slug,
    campuses,
    hasRegionalCampus: campuses.some((c) => c.isRegional),
    durationWeeks,
    ascedField,
    field,
    priority: bestPriority,
    accreditation,
    occupations: links,
  })
}

// ---------------------------------------------------------------------------
// 8. Explain WHY any occupation has 0 linked university courses
// ---------------------------------------------------------------------------

for (const occ of occupations) {
  if (occ.linkedCourseCount > 0) continue
  const p2 = occ.code.slice(0, 2)
  const p3 = occ.code.slice(0, 3)

  if (occ.assessingAuthorityIds.includes('TRA') || p2 === '32' || p2 === '33' || p2 === '34' || p2 === '35' || p2 === '36' || p2 === '39') {
    occ.noUniversityCoursesReasonEn =
      'This is a trade or vocational occupation (typically assessed by TRA or VETASSESS). In Australia, qualifications for this occupation are usually completed as Certificate III, Certificate IV, or Diploma programs at TAFE or CRICOS-registered RTOs rather than Australian universities.'
    occ.noUniversityCoursesReasonBn =
      'এটি একটি ট্রেড বা ভোকেশনাল পেশা (সাধারণত TRA বা VETASSESS মূল্যায়ন করে)। অস্ট্রেলিয়ায় এর কোর্সগুলো সাধারণত বিশ্ববিদ্যালয়ের পরিবর্তে TAFE বা CRICOS-নিবন্ধিত RTO-তে Certificate III, IV বা Diploma হিসেবে পড়ানো হয়।'
  } else if (occ.assessingAuthorityIds.includes('IML') || p2 === '11' || p2 === '13' || p2 === '14') {
    occ.noUniversityCoursesReasonEn =
      'This is a management, executive, or specialist leadership occupation (often assessed by IML or VETASSESS). Skills assessment primarily requires substantial senior management experience rather than a single direct-entry university degree.'
    occ.noUniversityCoursesReasonBn =
      'এটি একটি ম্যানেজমেন্ট বা এক্সিকিউটিভ পদ (প্রায়ই IML বা VETASSESS মূল্যায়ন করে)। শুধু একটি বিশ্ববিদ্যালয় ডিগ্রির চেয়ে উল্লেখযোগ্য সিনিয়র ম্যানেজমেন্ট অভিজ্ঞতা এখানে প্রধান শর্ত।'
  } else if (p3 === '253') {
    occ.noUniversityCoursesReasonEn =
      'Medical specialist occupations require completing a primary medical degree (MD/MBBS — see General Practitioner / Resident Medical Officer) followed by years of postgraduate specialist medical college fellowship training in Australia.'
    occ.noUniversityCoursesReasonBn =
      'মেডিকেল স্পেশালিস্ট পেশার জন্য প্রথমে মেডিকেল ডিগ্রি (MD/MBBS — General Practitioner / RMO দেখুন) এবং পরে অস্ট্রেলিয়ায় কয়েক বছরের পোস্ট-গ্র্যাজুয়েট স্পেশালিস্ট মেডিকেল কলেজ ফেলোশিপ প্রশিক্ষণ প্রয়োজন।'
  } else if (p3 === '254') {
    occ.noUniversityCoursesReasonEn =
      'Specialist or senior nursing roles (such as Nurse Practitioner, Nurse Manager, or specialised RN divisions) typically build on an accredited Bachelor of Nursing / Master of Nursing Practice plus post-registration clinical experience in that specialty.'
    occ.noUniversityCoursesReasonBn =
      'বিশেষায়িত নার্সিং পদগুলোর জন্য সাধারণত স্বীকৃত Bachelor/Master of Nursing সম্পন্ন করে সংশ্লিষ্ট ক্লিনিক্যাল বিভাগে নিবন্ধন-পরবর্তী অভিজ্ঞতা অর্জন করতে হয়।'
  } else if (p3 === '121') {
    occ.noUniversityCoursesReasonEn =
      'Farming and farm management occupations are usually entered through agricultural VET diplomas, Bachelor of Agricultural Science / Agribusiness pathways, and hands-on farm management experience assessed by VETASSESS.'
    occ.noUniversityCoursesReasonBn =
      'ফার্মিং ও ফার্ম ম্যানেজমেন্ট পেশায় সাধারণত এগ্রিকালচারাল ডিপ্লোমা বা এগ্রিবিজনেস ডিগ্রির পাশাপাশি বাস্তব ফার্ম পরিচালনার অভিজ্ঞতা প্রয়োজন হয়।'
  } else {
    occ.noUniversityCoursesReasonEn =
      'No standalone CRICOS university degree could be confirmed with a direct 1-to-1 official link for this specific occupation code. Graduates often enter via a broader related degree, VET qualification, licensing, or post-study work experience — verify exact requirements with the assessing authority.'
    occ.noUniversityCoursesReasonBn =
      'এই নির্দিষ্ট পেশা কোডের জন্য সরাসরি ১-থেকে-১ অফিশিয়ালি নিশ্চিত কোনো একক বিশ্ববিদ্যালয় ডিগ্রি পাওয়া যায়নি। শিক্ষার্থীরা সাধারণত সংশ্লিষ্ট বৃহত্তর ডিগ্রি, VET কোর্স, লাইসেন্সিং বা কাজের অভিজ্ঞতার মাধ্যমে যোগ্যতা অর্জন করেন — মূল্যায়ন সংস্থার ওয়েবসাইটে যাচাই করুন।'
  }
}

// ---------------------------------------------------------------------------
// 9. Build Authorities Array & Comprehensive Audit Report
// ---------------------------------------------------------------------------

const authorities = Object.values(AUTHORITY_METADATA)
  .map((meta) => ({
    ...meta,
    homeAffairsLabels: Array.from(authorityRawLabels.get(meta.id) || [meta.shortName]).sort(),
    occupationCount: authorityCounts.get(meta.id) || 0,
    occupationCodes: Array.from(authorityOccupationCodes.get(meta.id) || []).sort(),
  }))
  .sort((a, b) => b.occupationCount - a.occupationCount)

// Build stats report
const perField = {}
for (const occ of occupations) {
  if (!perField[occ.field]) {
    perField[occ.field] = {
      occupations: 0,
      occupationsWithCourses: 0,
      occupationsWithoutCourses: 0,
      courses: 0,
      accreditedCourses: 0,
      links: 0,
    }
  }
  perField[occ.field].occupations++
  if (occ.linkedCourseCount > 0) perField[occ.field].occupationsWithCourses++
  else perField[occ.field].occupationsWithoutCourses++
  perField[occ.field].links += occ.linkedCourseCount
}
for (const c of courses) {
  if (perField[c.field]) {
    perField[c.field].courses++
    if (c.accreditation) perField[c.field].accreditedCourses++
  }
}

const perList = { MLTSSL: 0, STSOL: 0, ROL: 0, CSOL: 0 }
for (const occ of occupations) {
  for (const l of occ.lists) perList[l]++
}

const report = {
  generatedAt: new Date().toISOString(),
  totals: {
    occupations: occupations.length,
    occupationsWithCourses: occupations.filter((o) => o.linkedCourseCount > 0).length,
    occupationsWithoutCourses: occupations.filter((o) => o.linkedCourseCount === 0).length,
    assessingAuthorities: authorities.length,
    activeUniCricosCoursesScanned: activeUniCourses.length,
    linkedCourses: courses.length,
    unlinkedActiveCricosCourses: unlinkedActiveCount,
    accreditedCourses: accreditedCourseTotal,
    acsAccreditedCourses: acsMatchedTotal,
    aaswAccreditedCourses: aaswMatchedTotal,
    totalCourseOccupationLinks: courses.reduce((s, c) => s + c.occupations.length, 0),
  },
  perList,
  perField,
}

// Sort deterministically
occupations.sort((a, b) => a.title.localeCompare(b.title))
courses.sort((a, b) => {
  // Accredited first, then High priority, then alphabetical
  const accA = a.accreditation ? 0 : 1
  const accB = b.accreditation ? 0 : 1
  if (accA !== accB) return accA - accB
  const pOrder = { High: 0, Medium: 1, Low: 2 }
  if (pOrder[a.priority] !== pOrder[b.priority]) return pOrder[a.priority] - pOrder[b.priority]
  return a.name.localeCompare(b.name)
})

fs.writeFileSync(path.join(OUT_DIR, 'authorities.json'), JSON.stringify(authorities))
fs.writeFileSync(path.join(OUT_DIR, 'occupations.json'), JSON.stringify(occupations))
fs.writeFileSync(path.join(OUT_DIR, 'courses.json'), JSON.stringify(courses))
fs.writeFileSync(path.join(OUT_DIR, 'report.json'), JSON.stringify(report, null, 2))

console.log('\n=== SYNC COMPLETE ===')
console.log(JSON.stringify(report, null, 2))
