import {
  DATE_ACCESSED,
  SOURCE_ATN,
  SOURCE_CRICOS_HOME,
  SOURCE_GO8,
  SOURCE_IRU,
  SOURCE_RUN,
  SOURCE_STUDY_AUSTRALIA_UNIS,
  SOURCE_TEQSA_DATASET,
  SOURCE_TEQSA_REGISTER,
  cricosProviderSource,
  hasOfficialSources,
  type NonEmptySources,
  type OfficialSource,
} from '@/lib/sources'

export type AustralianState = 'ACT' | 'NSW' | 'NT' | 'QLD' | 'SA' | 'TAS' | 'VIC' | 'WA'

export type UniversityType =
  | 'Go8'
  | 'ATN'
  | 'IRU'
  | 'RUN'
  | 'Public'
  | 'Private'
  | 'Specialist'

export type RegionalStatus = 'Metropolitan' | 'Regional' | 'Both'

export type UniversityCampus = {
  city: string
  state: AustralianState
  campusName: string
  isRegional: boolean
}

export type UniversityRecord = {
  slug: string
  name: string
  legalName: string
  teqsaProviderId: string
  teqsaCategory: 'Australian University' | 'Overseas University'
  state: AustralianState
  states: readonly AustralianState[]
  cities: readonly string[]
  campuses: readonly UniversityCampus[]
  type: UniversityType
  regionalStatus: RegionalStatus
  officialWebsite: string
  internationalPage: string
  cricosCode: string
  secondaryCricosCodes?: readonly string[]
  summaryEn: string
  summaryBn: string
  noteEn?: string
  noteBn?: string
  sources: NonEmptySources
}

export const STATE_LABELS: Record<AustralianState, { en: string; bn: string }> = {
  ACT: { en: 'Australian Capital Territory', bn: 'অস্ট্রেলিয়ান ক্যাপিটাল টেরিটরি' },
  NSW: { en: 'New South Wales', bn: 'নিউ সাউথ ওয়েলস' },
  NT: { en: 'Northern Territory', bn: 'নর্দার্ন টেরিটরি' },
  QLD: { en: 'Queensland', bn: 'কুইন্সল্যান্ড' },
  SA: { en: 'South Australia', bn: 'সাউথ অস্ট্রেলিয়া' },
  TAS: { en: 'Tasmania', bn: 'তাসমানিয়া' },
  VIC: { en: 'Victoria', bn: 'ভিক্টোরিয়া' },
  WA: { en: 'Western Australia', bn: 'ওয়েস্টার্ন অস্ট্রেলিয়া' },
}

export const TYPE_LABELS: Record<UniversityType, { en: string; bn: string }> = {
  Go8: { en: 'Group of Eight (Go8)', bn: 'গ্রুপ অব এইট (Go8)' },
  ATN: { en: 'Australian Technology Network (ATN)', bn: 'অস্ট্রেলিয়ান টেকনোলজি নেটওয়ার্ক (ATN)' },
  IRU: { en: 'Innovative Research Universities (IRU)', bn: 'ইনোভেটিভ রিসার্চ ইউনিভার্সিটিজ (IRU)' },
  RUN: { en: 'Regional Universities Network (RUN)', bn: 'রিজিওনাল ইউনিভার্সিটিজ নেটওয়ার্ক (RUN)' },
  Public: { en: 'Public Australian University', bn: 'সরকারি অস্ট্রেলিয়ান বিশ্ববিদ্যালয়' },
  Private: { en: 'Private Australian University', bn: 'বেসরকারি অস্ট্রেলিয়ান বিশ্ববিদ্যালয়' },
  Specialist: { en: 'Specialist Australian University', bn: 'বিশেষায়িত অস্ট্রেলিয়ান বিশ্ববিদ্যালয়' },
}

function networkSource(type: UniversityType): OfficialSource | null {
  if (type === 'Go8') return SOURCE_GO8
  if (type === 'ATN') return SOURCE_ATN
  if (type === 'IRU') return SOURCE_IRU
  if (type === 'RUN') return SOURCE_RUN
  return null
}

function buildSources(
  name: string,
  cricosCode: string,
  officialWebsite: string,
  internationalPage: string,
  type: UniversityType,
): NonEmptySources {
  const list: OfficialSource[] = [
    SOURCE_TEQSA_REGISTER,
    cricosProviderSource(name, cricosCode),
    {
      title: `${name} — Official Website`,
      url: officialWebsite,
      publisher: name,
      dateAccessed: DATE_ACCESSED,
    },
  ]
  if (internationalPage !== officialWebsite) {
    list.push({
      title: `${name} — International Students`,
      url: internationalPage,
      publisher: name,
      dateAccessed: DATE_ACCESSED,
    })
  }
  const net = networkSource(type)
  if (net) list.push(net)
  list.push(SOURCE_STUDY_AUSTRALIA_UNIS)
  return list as unknown as NonEmptySources
}

type UniInput = Omit<UniversityRecord, 'sources' | 'teqsaCategory'> & {
  teqsaCategory?: 'Australian University' | 'Overseas University'
}

function makeUni(input: UniInput): UniversityRecord {
  return {
    ...input,
    teqsaCategory: input.teqsaCategory ?? 'Australian University',
    sources: buildSources(
      input.name,
      input.cricosCode,
      input.officialWebsite,
      input.internationalPage,
      input.type,
    ),
  }
}

/**
 * All 42 active CRICOS-registered Australian Universities verified on the
 * TEQSA National Register (providers dataset 2026-12-03) and CRICOS (2026-12-09).
 *
 * Note on Overseas Universities on TEQSA National Register:
 * As of 2026-12-09, TEQSA lists zero active providers in the "Overseas University"
 * category (Carnegie Mellon University PRV12095 withdrew 24 Jan 2024; University
 * College London PRV12106 withdrew 22 Jan 2020).
 */
const RAW_UNIVERSITIES: UniversityRecord[] = [
  makeUni({
    slug: 'adelaide-university',
    name: 'Adelaide University',
    legalName: 'Adelaide University',
    teqsaProviderId: 'PRV14404',
    state: 'SA',
    states: ['SA'],
    cities: ['Adelaide', 'Mount Gambier', 'Whyalla'],
    campuses: [
      { city: 'Adelaide', state: 'SA', campusName: 'Adelaide City Campus', isRegional: true },
      { city: 'Adelaide', state: 'SA', campusName: 'Magill Campus', isRegional: true },
      { city: 'Adelaide', state: 'SA', campusName: 'Mawson Lakes Campus', isRegional: true },
      { city: 'Adelaide', state: 'SA', campusName: 'Waite Campus', isRegional: true },
      { city: 'Adelaide', state: 'SA', campusName: 'Roseworthy Campus', isRegional: true },
      { city: 'Mount Gambier', state: 'SA', campusName: 'Mount Gambier Campus', isRegional: true },
      { city: 'Whyalla', state: 'SA', campusName: 'Whyalla Campus', isRegional: true },
    ],
    type: 'Go8',
    regionalStatus: 'Regional',
    officialWebsite: 'https://adelaideuni.edu.au',
    internationalPage: 'https://adelaide.edu.au/study/international-students/',
    cricosCode: '04249J',
    summaryEn:
      'South Australia’s Group of Eight public university across Adelaide and regional SA campuses in Mount Gambier and Whyalla.',
    summaryBn:
      'সাউথ অস্ট্রেলিয়ার গ্রুপ অব এইট সরকারি বিশ্ববিদ্যালয় — অ্যাডিলেড এবং মাউন্ট গ্যাম্বিয়ার ও হোয়াইয়ালার রিজিওনাল ক্যাম্পাসসহ।',
    noteEn:
      'Adelaide University combines the legacy University of Adelaide (PRV12105) and University of South Australia (PRV12107), whose transitional TEQSA registrations run to 31 December 2026 and no longer hold separate CRICOS provider codes.',
    noteBn:
      'অ্যাডিলেড ইউনিভার্সিটি পূর্বের ইউনিভার্সিটি অব অ্যাডিলেড (PRV12105) ও ইউনিভার্সিটি অব সাউথ অস্ট্রেলিয়া (PRV12107)-এর একীভূত প্রতিষ্ঠান; পূর্বের দুইটির অন্তর্বর্তী TEQSA নিবন্ধন ৩১ ডিসেম্বর ২০২৬ পর্যন্ত এবং পৃথক CRICOS কোড আর নেই।',
  }),
  makeUni({
    slug: 'australian-catholic-university',
    name: 'Australian Catholic University',
    legalName: 'Australian Catholic University Limited',
    teqsaProviderId: 'PRV12008',
    state: 'NSW',
    states: ['NSW', 'VIC', 'QLD', 'ACT'],
    cities: ['Sydney', 'Melbourne', 'Brisbane', 'Canberra', 'Ballarat'],
    campuses: [
      { city: 'Sydney', state: 'NSW', campusName: 'North Sydney Campus', isRegional: false },
      { city: 'Sydney', state: 'NSW', campusName: 'Strathfield Campus', isRegional: false },
      { city: 'Sydney', state: 'NSW', campusName: 'Blacktown CBD Campus', isRegional: false },
      { city: 'Melbourne', state: 'VIC', campusName: 'Melbourne Campus', isRegional: false },
      { city: 'Ballarat', state: 'VIC', campusName: 'Ballarat Campus', isRegional: true },
      { city: 'Brisbane', state: 'QLD', campusName: 'Brisbane Campus', isRegional: false },
      { city: 'Canberra', state: 'ACT', campusName: 'Canberra Campus', isRegional: true },
    ],
    type: 'Public',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.acu.edu.au',
    internationalPage: 'https://www.acu.edu.au/international',
    cricosCode: '00004G',
    summaryEn:
      'Multi-state public university with campuses across Sydney, Melbourne, Brisbane, Canberra, and Ballarat, well known for nursing, allied health, and teaching.',
    summaryBn:
      'সিডনি, মেলবোর্ন, ব্রিসবেন, ক্যানবেরা ও ব্যালারাটে ক্যাম্পাসসমৃদ্ধ সরকারি বিশ্ববিদ্যালয় — নার্সিং, অ্যালাইড হেলথ ও শিক্ষাবিজ্ঞানের জন্য পরিচিত।',
  }),
  makeUni({
    slug: 'australian-national-university',
    name: 'Australian National University',
    legalName: 'Australian National University',
    teqsaProviderId: 'PRV12002',
    state: 'ACT',
    states: ['ACT'],
    cities: ['Canberra'],
    campuses: [
      { city: 'Canberra', state: 'ACT', campusName: 'Acton Campus', isRegional: true },
      { city: 'Canberra', state: 'ACT', campusName: 'Mount Stromlo Observatory', isRegional: true },
    ],
    type: 'Go8',
    regionalStatus: 'Regional',
    officialWebsite: 'https://www.anu.edu.au',
    internationalPage: 'https://www.anu.edu.au/students/information-for/current-international-students',
    cricosCode: '00120C',
    summaryEn:
      'Group of Eight national research university in Canberra (ACT), which is designated Category 2 regional for migration purposes.',
    summaryBn:
      'ক্যানবেরায় (ACT) অবস্থিত গ্রুপ অব এইট জাতীয় গবেষণা বিশ্ববিদ্যালয়; মাইগ্রেশনের ক্ষেত্রে সম্পূর্ণ ACT ক্যাটাগরি ২ রিজিওনাল হিসেবে গণ্য।',
  }),
  makeUni({
    slug: 'australian-university-of-theology',
    name: 'Australian University of Theology',
    legalName: 'Australian University of Theology Limited',
    teqsaProviderId: 'PRV12010',
    state: 'NSW',
    states: ['NSW', 'VIC', 'QLD', 'WA'],
    cities: ['Sydney', 'Melbourne', 'Brisbane', 'Perth'],
    campuses: [
      { city: 'Sydney', state: 'NSW', campusName: 'Sydney Affiliated Colleges', isRegional: false },
      { city: 'Melbourne', state: 'VIC', campusName: 'Melbourne Affiliated Colleges', isRegional: false },
      { city: 'Brisbane', state: 'QLD', campusName: 'Brisbane Affiliated Colleges', isRegional: false },
      { city: 'Perth', state: 'WA', campusName: 'Perth Affiliated College (Morling)', isRegional: true },
    ],
    type: 'Specialist',
    regionalStatus: 'Both',
    officialWebsite: 'https://aut.edu.au/',
    internationalPage: 'https://aut.edu.au/students/overseas-students/',
    cricosCode: '02650E',
    summaryEn:
      'Specialist Australian university offering theology and ministry degrees through affiliated colleges across NSW, VIC, QLD, and WA.',
    summaryBn:
      'বিশেষায়িত অস্ট্রেলিয়ান বিশ্ববিদ্যালয় যা NSW, VIC, QLD ও WA-তে অধিভুক্ত কলেজের মাধ্যমে থিওলজি ও মিনিস্ট্রি ডিগ্রি প্রদান করে।',
  }),
  makeUni({
    slug: 'avondale-university',
    name: 'Avondale University',
    legalName: 'Avondale University Limited',
    teqsaProviderId: 'PRV12015',
    state: 'NSW',
    states: ['NSW'],
    cities: ['Newcastle', 'Sydney'],
    campuses: [
      { city: 'Newcastle', state: 'NSW', campusName: 'Lake Macquarie Campus (Cooranbong)', isRegional: true },
      { city: 'Sydney', state: 'NSW', campusName: 'Sydney Campus (Wahroonga)', isRegional: false },
    ],
    type: 'Private',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.avondale.edu.au',
    internationalPage: 'https://www.avondale.edu.au/international/',
    cricosCode: '02731D',
    summaryEn:
      'Private Australian university with a regional Lake Macquarie campus (postcode 2265, Category 2 regional) and a Sydney nursing campus.',
    summaryBn:
      'বেসরকারি অস্ট্রেলিয়ান বিশ্ববিদ্যালয় — লেক ম্যাকুয়ারি (ক্যাটাগরি ২ রিজিওনাল) ও সিডনি ক্যাম্পাসসহ।',
  }),
  makeUni({
    slug: 'bond-university',
    name: 'Bond University',
    legalName: 'Bond University Limited',
    teqsaProviderId: 'PRV12072',
    state: 'QLD',
    states: ['QLD'],
    cities: ['Gold Coast'],
    campuses: [{ city: 'Gold Coast', state: 'QLD', campusName: 'Robina Campus (Gold Coast)', isRegional: true }],
    type: 'Private',
    regionalStatus: 'Regional',
    officialWebsite: 'https://www.bond.edu.au',
    internationalPage: 'https://bond.edu.au/study/bond-for-international-students',
    cricosCode: '00017B',
    summaryEn:
      'Private not-for-profit university on the Gold Coast (Category 2 regional) running three semesters per year.',
    summaryBn:
      'গোল্ড কোস্টে (ক্যাটাগরি ২ রিজিওনাল) অবস্থিত বেসরকারি অলাভজনক বিশ্ববিদ্যালয়, যেখানে বছরে তিনটি সেমিস্টার চালু থাকে।',
  }),
  makeUni({
    slug: 'charles-darwin-university',
    name: 'Charles Darwin University',
    legalName: 'Charles Darwin University',
    teqsaProviderId: 'PRV12069',
    state: 'NT',
    states: ['NT', 'NSW', 'QLD'],
    cities: ['Darwin', 'Alice Springs', 'Sydney', 'Brisbane'],
    campuses: [
      { city: 'Darwin', state: 'NT', campusName: 'Casuarina & Waterfront Campuses', isRegional: true },
      { city: 'Darwin', state: 'NT', campusName: 'Palmerston Campus', isRegional: true },
      { city: 'Alice Springs', state: 'NT', campusName: 'Alice Springs Campus', isRegional: true },
      { city: 'Sydney', state: 'NSW', campusName: 'Sydney Campus', isRegional: false },
      { city: 'Brisbane', state: 'QLD', campusName: 'Brisbane Campus', isRegional: false },
    ],
    type: 'Public',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.cdu.edu.au',
    internationalPage: 'https://www.cdu.edu.au/international',
    cricosCode: '00300K',
    summaryEn:
      'Northern Territory’s dual-sector public university with Category 3 regional campuses in Darwin and Alice Springs plus metro campuses in Sydney and Brisbane.',
    summaryBn:
      'নর্দার্ন টেরিটরির ডুয়াল-সেক্টর সরকারি বিশ্ববিদ্যালয় — ডারউইন ও অ্যালিস স্প্রিংসে ক্যাটাগরি ৩ রিজিওনাল ক্যাম্পাস এবং সিডনি ও ব্রিসবেনে ক্যাম্পাস রয়েছে।',
  }),
  makeUni({
    slug: 'charles-sturt-university',
    name: 'Charles Sturt University',
    legalName: 'Charles Sturt University',
    teqsaProviderId: 'PRV12018',
    state: 'NSW',
    states: ['NSW', 'VIC', 'ACT'],
    cities: ['Bathurst', 'Albury-Wodonga', 'Port Macquarie', 'Orange', 'Dubbo', 'Sydney', 'Melbourne', 'Canberra'],
    campuses: [
      { city: 'Bathurst', state: 'NSW', campusName: 'Bathurst Campus', isRegional: true },
      { city: 'Albury-Wodonga', state: 'NSW', campusName: 'Albury-Wodonga Campus', isRegional: true },
      { city: 'Port Macquarie', state: 'NSW', campusName: 'Port Macquarie Campus', isRegional: true },
      { city: 'Orange', state: 'NSW', campusName: 'Orange Campus', isRegional: true },
      { city: 'Dubbo', state: 'NSW', campusName: 'Dubbo Campus', isRegional: true },
      { city: 'Sydney', state: 'NSW', campusName: 'North Sydney Campus', isRegional: false },
      { city: 'Melbourne', state: 'VIC', campusName: 'Melbourne Study Centre', isRegional: false },
      { city: 'Canberra', state: 'ACT', campusName: 'Canberra (St Marks)', isRegional: true },
    ],
    type: 'RUN',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.csu.edu.au',
    internationalPage: 'https://study.csu.edu.au/international',
    cricosCode: '00005F',
    summaryEn:
      'Regional Universities Network member based across regional NSW (Bathurst, Albury-Wodonga, Port Macquarie, Orange, Dubbo) with partner study centres in Sydney and Melbourne.',
    summaryBn:
      'রিজিওনাল ইউনিভার্সিটিজ নেটওয়ার্কভুক্ত সরকারি বিশ্ববিদ্যালয় — রিজিওনাল NSW-এর একাধিক শহর এবং সিডনি ও মেলবোর্নে স্টাডি সেন্টারসহ।',
  }),
  makeUni({
    slug: 'cquniversity',
    name: 'CQUniversity',
    legalName: 'Central Queensland University',
    teqsaProviderId: 'PRV12073',
    state: 'QLD',
    states: ['QLD', 'SA'],
    cities: ['Rockhampton', 'Cairns', 'Mackay', 'Bundaberg', 'Gladstone', 'Brisbane', 'Adelaide'],
    campuses: [
      { city: 'Rockhampton', state: 'QLD', campusName: 'Rockhampton Campus', isRegional: true },
      { city: 'Cairns', state: 'QLD', campusName: 'Cairns Campus', isRegional: true },
      { city: 'Mackay', state: 'QLD', campusName: 'Mackay Campus', isRegional: true },
      { city: 'Bundaberg', state: 'QLD', campusName: 'Bundaberg Campus', isRegional: true },
      { city: 'Gladstone', state: 'QLD', campusName: 'Gladstone Campus', isRegional: true },
      { city: 'Brisbane', state: 'QLD', campusName: 'Brisbane Campus', isRegional: false },
      { city: 'Adelaide', state: 'SA', campusName: 'Adelaide Campus', isRegional: true },
    ],
    type: 'RUN',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.cqu.edu.au',
    internationalPage: 'https://www.cqu.edu.au/international-students',
    cricosCode: '00219C',
    summaryEn:
      'Regional Universities Network member headquartered in Rockhampton with CRICOS campuses across regional Queensland, Brisbane, and Adelaide.',
    summaryBn:
      'রকহ্যাম্পটনে প্রধান কার্যালয়সহ রিজিওনাল ইউনিভার্সিটিজ নেটওয়ার্কভুক্ত বিশ্ববিদ্যালয়; রিজিওনাল কুইন্সল্যান্ড, ব্রিসবেন ও অ্যাডিলেডে CRICOS ক্যাম্পাস আছে।',
  }),
  makeUni({
    slug: 'curtin-university',
    name: 'Curtin University',
    legalName: 'Curtin University',
    teqsaProviderId: 'PRV12158',
    state: 'WA',
    states: ['WA'],
    cities: ['Perth', 'Kalgoorlie'],
    campuses: [
      { city: 'Perth', state: 'WA', campusName: 'Bentley Campus (Perth)', isRegional: true },
      { city: 'Perth', state: 'WA', campusName: 'Perth City Campus', isRegional: true },
      { city: 'Kalgoorlie', state: 'WA', campusName: 'Kalgoorlie Campus (WA School of Mines)', isRegional: true },
    ],
    type: 'ATN',
    regionalStatus: 'Regional',
    officialWebsite: 'https://www.curtin.edu.au',
    internationalPage: 'https://www.curtin.edu.au/study/international-students/',
    cricosCode: '00301J',
    summaryEn:
      'Australian Technology Network university in Perth (Category 2 regional) and Kalgoorlie (Category 3 regional), known for engineering, mining, health, and IT.',
    summaryBn:
      'পার্থ (ক্যাটাগরি ২ রিজিওনাল) ও কালগুর্লিতে (ক্যাটাগরি ৩) অবস্থিত ATN বিশ্ববিদ্যালয় — ইঞ্জিনিয়ারিং, মাইনিং, হেলথ ও আইটির জন্য সুপরিচিত।',
  }),
  makeUni({
    slug: 'deakin-university',
    name: 'Deakin University',
    legalName: 'Deakin University',
    teqsaProviderId: 'PRV12124',
    state: 'VIC',
    states: ['VIC'],
    cities: ['Geelong', 'Melbourne', 'Warrnambool'],
    campuses: [
      { city: 'Geelong', state: 'VIC', campusName: 'Geelong Waterfront & Waurn Ponds Campuses', isRegional: true },
      { city: 'Melbourne', state: 'VIC', campusName: 'Melbourne Burwood Campus', isRegional: false },
      { city: 'Warrnambool', state: 'VIC', campusName: 'Warrnambool Campus', isRegional: true },
    ],
    type: 'ATN',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.deakin.edu.au',
    internationalPage: 'https://www.deakin.edu.au/study-at-deakin/international-students',
    cricosCode: '00113B',
    summaryEn:
      'Australian Technology Network university with a metro campus in Melbourne (Burwood) and regional campuses in Geelong (Category 2) and Warrnambool (Category 3).',
    summaryBn:
      'মেলবোর্ন (বারউড) এবং জিলং (ক্যাটাগরি ২) ও ওয়ার্নাম্বুল (ক্যাটাগরি ৩) রিজিওনাল ক্যাম্পাসসহ ATN সরকারি বিশ্ববিদ্যালয়।',
  }),
  makeUni({
    slug: 'edith-cowan-university',
    name: 'Edith Cowan University',
    legalName: 'Edith Cowan University',
    teqsaProviderId: 'PRV12160',
    state: 'WA',
    states: ['WA'],
    cities: ['Perth', 'Bunbury'],
    campuses: [
      { city: 'Perth', state: 'WA', campusName: 'Joondalup Campus', isRegional: true },
      { city: 'Perth', state: 'WA', campusName: 'ECU City & Mount Lawley Campuses', isRegional: true },
      { city: 'Bunbury', state: 'WA', campusName: 'South West Campus (Bunbury)', isRegional: true },
    ],
    type: 'Public',
    regionalStatus: 'Regional',
    officialWebsite: 'https://www.ecu.edu.au',
    internationalPage: 'https://www.ecu.edu.au/degrees/international',
    cricosCode: '00279B',
    summaryEn:
      'Public Western Australian university with campuses in Perth (Category 2 regional) and Bunbury (Category 3 regional), offering nursing, cyber security, engineering, and education.',
    summaryBn:
      'পার্থ (ক্যাটাগরি ২) ও বানবারিতে (ক্যাটাগরি ৩) ক্যাম্পাসসহ ওয়েস্টার্ন অস্ট্রেলিয়ার সরকারি বিশ্ববিদ্যালয় — নার্সিং, সাইবার সিকিউরিটি, ইঞ্জিনিয়ারিং ও শিক্ষার জন্য জনপ্রিয়।',
  }),
  makeUni({
    slug: 'federation-university-australia',
    name: 'Federation University Australia',
    legalName: 'Federation University Australia',
    teqsaProviderId: 'PRV12151',
    state: 'VIC',
    states: ['VIC', 'NSW', 'QLD'],
    cities: ['Ballarat', 'Gippsland', 'Melbourne', 'Sydney', 'Brisbane'],
    campuses: [
      { city: 'Ballarat', state: 'VIC', campusName: 'Ballarat (Mount Helen) Campus', isRegional: true },
      { city: 'Gippsland', state: 'VIC', campusName: 'Gippsland (Churchill) Campus', isRegional: true },
      { city: 'Melbourne', state: 'VIC', campusName: 'Berwick & Melbourne Campuses', isRegional: false },
      { city: 'Sydney', state: 'NSW', campusName: 'Sydney Campus', isRegional: false },
      { city: 'Brisbane', state: 'QLD', campusName: 'Brisbane Campus', isRegional: false },
    ],
    type: 'RUN',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.federation.edu.au',
    internationalPage: 'https://www.federation.edu.au/study/information/international-students/',
    cricosCode: '00103D',
    summaryEn:
      'Regional Universities Network dual-sector university headquartered in Ballarat with regional Victoria (Ballarat, Gippsland) and metro campuses.',
    summaryBn:
      'ব্যালারাটে প্রধান কার্যালয়সহ রিজিওনাল ইউনিভার্সিটিজ নেটওয়ার্কের ডুয়াল-সেক্টর বিশ্ববিদ্যালয়; ব্যালারাট, গিপসল্যান্ড ও মেট্রো শহরে ক্যাম্পাস রয়েছে।',
  }),
  makeUni({
    slug: 'flinders-university',
    name: 'Flinders University',
    legalName: 'Flinders University',
    teqsaProviderId: 'PRV12097',
    state: 'SA',
    states: ['SA', 'NT'],
    cities: ['Adelaide', 'Darwin'],
    campuses: [
      { city: 'Adelaide', state: 'SA', campusName: 'Bedford Park Campus', isRegional: true },
      { city: 'Adelaide', state: 'SA', campusName: 'Flinders City & Tonsley Campuses', isRegional: true },
      { city: 'Darwin', state: 'NT', campusName: 'Northern Territory Medical Program (Darwin)', isRegional: true },
    ],
    type: 'IRU',
    regionalStatus: 'Regional',
    officialWebsite: 'https://www.flinders.edu.au',
    internationalPage: 'https://www.flinders.edu.au/international',
    cricosCode: '00114A',
    summaryEn:
      'Innovative Research Universities member in Adelaide (Category 2 regional) with medical/health presence in Darwin (Category 3 regional).',
    summaryBn:
      'অ্যাডিলেডে (ক্যাটাগরি ২ রিজিওনাল) অবস্থিত IRU বিশ্ববিদ্যালয়; ডারউইনেও (ক্যাটাগরি ৩) মেডিকেল প্রোগ্রাম রয়েছে।',
  }),
  makeUni({
    slug: 'griffith-university',
    name: 'Griffith University',
    legalName: 'Griffith University',
    teqsaProviderId: 'PRV12076',
    state: 'QLD',
    states: ['QLD'],
    cities: ['Gold Coast', 'Brisbane'],
    campuses: [
      { city: 'Gold Coast', state: 'QLD', campusName: 'Gold Coast Campus (Southport)', isRegional: true },
      { city: 'Brisbane', state: 'QLD', campusName: 'Nathan, Brisbane City & Logan Campuses', isRegional: false },
    ],
    type: 'IRU',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.griffith.edu.au',
    internationalPage: 'https://www.griffith.edu.au/international',
    cricosCode: '00233E',
    summaryEn:
      'Innovative Research Universities member spanning South East Queensland with a regional Gold Coast campus (Category 2) and metropolitan Brisbane campuses.',
    summaryBn:
      'দক্ষিণ-পূর্ব কুইন্সল্যান্ডে অবস্থিত IRU বিশ্ববিদ্যালয় — গোল্ড কোস্ট (ক্যাটাগরি ২ রিজিওনাল) এবং ব্রিসবেন মেট্রো ক্যাম্পাসসহ।',
  }),
  makeUni({
    slug: 'james-cook-university',
    name: 'James Cook University',
    legalName: 'James Cook University',
    teqsaProviderId: 'PRV12077',
    state: 'QLD',
    states: ['QLD'],
    cities: ['Townsville', 'Cairns', 'Brisbane'],
    campuses: [
      { city: 'Townsville', state: 'QLD', campusName: 'Townsville Campus (Douglas)', isRegional: true },
      { city: 'Cairns', state: 'QLD', campusName: 'Cairns Campus (Smithfield)', isRegional: true },
      { city: 'Brisbane', state: 'QLD', campusName: 'Brisbane Campus', isRegional: false },
    ],
    type: 'IRU',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.jcu.edu.au',
    internationalPage: 'https://www.jcu.edu.au/international/',
    cricosCode: '00117J',
    summaryEn:
      'Tropical research university (IRU) with main Category 3 regional campuses in Townsville and Cairns plus a Brisbane campus.',
    summaryBn:
      'টাউন্সভিল ও কেয়ার্নসে (ক্যাটাগরি ৩ রিজিওনাল) প্রধান ক্যাম্পাস এবং ব্রিসবেনে ক্যাম্পাসসহ IRU গবেষণা বিশ্ববিদ্যালয়।',
  }),
  makeUni({
    slug: 'la-trobe-university',
    name: 'La Trobe University',
    legalName: 'La Trobe University',
    teqsaProviderId: 'PRV12132',
    state: 'VIC',
    states: ['VIC', 'NSW'],
    cities: ['Melbourne', 'Bendigo', 'Albury-Wodonga', 'Mildura', 'Shepparton', 'Sydney'],
    campuses: [
      { city: 'Melbourne', state: 'VIC', campusName: 'Melbourne (Bundoora) & City Campuses', isRegional: false },
      { city: 'Bendigo', state: 'VIC', campusName: 'Bendigo Campus', isRegional: true },
      { city: 'Albury-Wodonga', state: 'VIC', campusName: 'Albury-Wodonga Campus', isRegional: true },
      { city: 'Mildura', state: 'VIC', campusName: 'Mildura Campus', isRegional: true },
      { city: 'Shepparton', state: 'VIC', campusName: 'Shepparton Campus', isRegional: true },
      { city: 'Sydney', state: 'NSW', campusName: 'Sydney Campus', isRegional: false },
    ],
    type: 'IRU',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.latrobe.edu.au',
    internationalPage: 'https://www.latrobe.edu.au/international',
    cricosCode: '00115M',
    summaryEn:
      'Innovative Research Universities member with Melbourne and Sydney campuses alongside Category 3 regional Victorian campuses in Bendigo, Albury-Wodonga, Mildura, and Shepparton.',
    summaryBn:
      'মেলবোর্ন ও সিডনি ক্যাম্পাসের পাশাপাশি ভিক্টোরিয়ার রিজিওনাল শহর বেন্ডিগো, অ্যালবারি-উডঙ্গা, মিল্ডুরা ও শেপার্টনে ক্যাম্পাসসহ IRU বিশ্ববিদ্যালয়।',
  }),
  makeUni({
    slug: 'macquarie-university',
    name: 'Macquarie University',
    legalName: 'Macquarie University',
    teqsaProviderId: 'PRV12032',
    state: 'NSW',
    states: ['NSW'],
    cities: ['Sydney'],
    campuses: [
      { city: 'Sydney', state: 'NSW', campusName: 'Wallumattagal Campus (North Ryde)', isRegional: false },
      { city: 'Sydney', state: 'NSW', campusName: 'Sydney City Campus', isRegional: false },
    ],
    type: 'Public',
    regionalStatus: 'Metropolitan',
    officialWebsite: 'https://www.mq.edu.au',
    internationalPage: 'https://www.mq.edu.au/study/information-for/international',
    cricosCode: '00002J',
    summaryEn:
      'Public research university in metropolitan Sydney (North Ryde and Sydney CBD), well known for accounting, actuarial studies, finance, and IT.',
    summaryBn:
      'সিডনি মেট্রোপলিটনে (নর্থ রাইড ও সিডনি সিবিডি) অবস্থিত সরকারি গবেষণা বিশ্ববিদ্যালয় — অ্যাকাউন্টিং, ফাইন্যান্স ও আইটির জন্য পরিচিত।',
  }),
  makeUni({
    slug: 'monash-university',
    name: 'Monash University',
    legalName: 'Monash University',
    teqsaProviderId: 'PRV12140',
    state: 'VIC',
    states: ['VIC'],
    cities: ['Melbourne'],
    campuses: [
      { city: 'Melbourne', state: 'VIC', campusName: 'Clayton, Caulfield, Parkville & Peninsula Campuses', isRegional: false },
    ],
    type: 'Go8',
    regionalStatus: 'Metropolitan',
    officialWebsite: 'https://www.monash.edu.au',
    internationalPage: 'https://www.monash.edu/study/international',
    cricosCode: '00008C',
    summaryEn:
      'Australia’s largest Group of Eight research university with metropolitan campuses across Melbourne (Clayton, Caulfield, Parkville, Peninsula).',
    summaryBn:
      'মেলবোর্নে একাধিক মেট্রোপলিটন ক্যাম্পাসসহ (ক্লেটন, কলফিল্ড, পার্কভিল, পেনিনসুলা) অস্ট্রেলিয়ার বৃহত্তম গ্রুপ অব এইট গবেষণা বিশ্ববিদ্যালয়।',
  }),
  makeUni({
    slug: 'murdoch-university',
    name: 'Murdoch University',
    legalName: 'Murdoch University',
    teqsaProviderId: 'PRV12163',
    state: 'WA',
    states: ['WA'],
    cities: ['Perth', 'Mandurah'],
    campuses: [
      { city: 'Perth', state: 'WA', campusName: 'Perth (South Street) Campus', isRegional: true },
      { city: 'Mandurah', state: 'WA', campusName: 'Mandurah Campus', isRegional: true },
    ],
    type: 'IRU',
    regionalStatus: 'Regional',
    officialWebsite: 'https://www.murdoch.edu.au',
    internationalPage: 'https://www.murdoch.edu.au/study/international-students',
    cricosCode: '00125J',
    summaryEn:
      'Innovative Research Universities member in Perth (Category 2 regional) and Mandurah (Category 2/3 regional WA).',
    summaryBn:
      'পার্থ (ক্যাটাগরি ২ রিজিওনাল) ও ম্যান্ডুরাহে ক্যাম্পাসসহ ওয়েস্টার্ন অস্ট্রেলিয়ার IRU সরকারি বিশ্ববিদ্যালয়।',
  }),
  makeUni({
    slug: 'queensland-university-of-technology',
    name: 'Queensland University of Technology',
    legalName: 'Queensland University of Technology',
    teqsaProviderId: 'PRV12079',
    state: 'QLD',
    states: ['QLD'],
    cities: ['Brisbane'],
    campuses: [
      { city: 'Brisbane', state: 'QLD', campusName: 'Gardens Point Campus', isRegional: false },
      { city: 'Brisbane', state: 'QLD', campusName: 'Kelvin Grove Campus', isRegional: false },
    ],
    type: 'Public',
    regionalStatus: 'Metropolitan',
    officialWebsite: 'https://www.qut.edu.au',
    internationalPage: 'https://www.qut.edu.au/international',
    cricosCode: '00213J',
    summaryEn:
      'Major public metropolitan university in inner Brisbane (Gardens Point and Kelvin Grove), known for applied IT, engineering, design, and health.',
    summaryBn:
      'ব্রিসবেনের কেন্দ্রস্থলে (গার্ডেনস পয়েন্ট ও কেলভিন গ্রোভ) অবস্থিত সরকারি বিশ্ববিদ্যালয় — আইটি, ইঞ্জিনিয়ারিং, ডিজাইন ও হেলথের জন্য পরিচিত।',
  }),
  makeUni({
    slug: 'rmit-university',
    name: 'RMIT University',
    legalName: 'Royal Melbourne Institute of Technology',
    teqsaProviderId: 'PRV12145',
    state: 'VIC',
    states: ['VIC'],
    cities: ['Melbourne', 'Bendigo'],
    campuses: [
      { city: 'Melbourne', state: 'VIC', campusName: 'Melbourne City, Brunswick & Bundoora Campuses', isRegional: false },
      { city: 'Bendigo', state: 'VIC', campusName: 'Bendigo Flight Training Site', isRegional: true },
    ],
    type: 'ATN',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.rmit.edu.au',
    internationalPage: 'https://www.rmit.edu.au/study-with-us/international-students',
    cricosCode: '00122A',
    summaryEn:
      'Australian Technology Network dual-sector university in Melbourne CBD, Brunswick, and Bundoora (plus aviation training in Bendigo).',
    summaryBn:
      'মেলবোর্ন সিবিডি, ব্রান্সউইক ও বান্ডুরায় ক্যাম্পাসসহ ATN ডুয়াল-সেক্টর বিশ্ববিদ্যালয় (বেন্ডিগোতে এভিয়েশন প্রশিক্ষণসহ)।',
  }),
  makeUni({
    slug: 'southern-cross-university',
    name: 'Southern Cross University',
    legalName: 'Southern Cross University',
    teqsaProviderId: 'PRV12043',
    state: 'NSW',
    states: ['NSW', 'QLD', 'VIC', 'WA'],
    cities: ['Lismore', 'Coffs Harbour', 'Gold Coast', 'Sydney', 'Melbourne', 'Brisbane', 'Perth'],
    campuses: [
      { city: 'Lismore', state: 'NSW', campusName: 'Lismore Campus', isRegional: true },
      { city: 'Coffs Harbour', state: 'NSW', campusName: 'Coffs Harbour Campus', isRegional: true },
      { city: 'Gold Coast', state: 'QLD', campusName: 'Gold Coast Campus (Bilinga)', isRegional: true },
      { city: 'Perth', state: 'WA', campusName: 'Perth Campus', isRegional: true },
      { city: 'Sydney', state: 'NSW', campusName: 'The Hotel School Sydney', isRegional: false },
      { city: 'Melbourne', state: 'VIC', campusName: 'The Hotel School Melbourne', isRegional: false },
      { city: 'Brisbane', state: 'QLD', campusName: 'The Hotel School Brisbane', isRegional: false },
    ],
    type: 'RUN',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.scu.edu.au',
    internationalPage: 'https://www.scu.edu.au/study/international-study/',
    cricosCode: '01241G',
    summaryEn:
      'Regional Universities Network university with regional campuses in Lismore, Coffs Harbour, Gold Coast, and Perth, plus metro Hotel School campuses.',
    summaryBn:
      'লিসমোর, কফস হারবার, গোল্ড কোস্ট ও পার্থে রিজিওনাল ক্যাম্পাসসহ RUN সরকারি বিশ্ববিদ্যালয়।',
  }),
  makeUni({
    slug: 'swinburne-university-of-technology',
    name: 'Swinburne University of Technology',
    legalName: 'Swinburne University of Technology',
    teqsaProviderId: 'PRV12148',
    state: 'VIC',
    states: ['VIC'],
    cities: ['Melbourne'],
    campuses: [
      { city: 'Melbourne', state: 'VIC', campusName: 'Hawthorn, Croydon & Wantirna Campuses', isRegional: false },
    ],
    type: 'Public',
    regionalStatus: 'Metropolitan',
    officialWebsite: 'https://www.swinburne.edu.au',
    internationalPage: 'https://www.swinburne.edu.au/international-students/',
    cricosCode: '00111D',
    summaryEn:
      'Dual-sector metropolitan university in Melbourne (Hawthorn, Croydon, Wantirna) focused on technology, engineering, design, and industry placements.',
    summaryBn:
      'মেলবোর্নের (হথর্ন, ক্রয়ডন, ওয়ান্টিরনা) ডুয়াল-সেক্টর সরকারি বিশ্ববিদ্যালয় — প্রযুক্তি, ইঞ্জিনিয়ারিং ও ডিজাইনের জন্য পরিচিত।',
  }),
  makeUni({
    slug: 'torrens-university-australia',
    name: 'Torrens University Australia',
    legalName: 'Torrens University Australia Ltd',
    teqsaProviderId: 'PRV12209',
    state: 'NSW',
    states: ['NSW', 'VIC', 'QLD', 'SA'],
    cities: ['Sydney', 'Melbourne', 'Brisbane', 'Adelaide', 'Blue Mountains'],
    campuses: [
      { city: 'Sydney', state: 'NSW', campusName: 'Surry Hills Campus (Sydney)', isRegional: false },
      { city: 'Blue Mountains', state: 'NSW', campusName: 'Leura Campus (Blue Mountains)', isRegional: true },
      { city: 'Melbourne', state: 'VIC', campusName: 'Flinders Street Campus (Melbourne)', isRegional: false },
      { city: 'Brisbane', state: 'QLD', campusName: 'Fortitude Valley Campus (Brisbane)', isRegional: false },
      { city: 'Adelaide', state: 'SA', campusName: 'Wakefield Street Campus (Adelaide)', isRegional: true },
    ],
    type: 'Private',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.torrens.edu.au',
    internationalPage: 'https://www.torrens.edu.au/studying-with-us/international-students',
    cricosCode: '03389E',
    summaryEn:
      'Private Australian university with campuses in Sydney, Melbourne, Brisbane, Adelaide (Category 2 regional), and Leura in the Blue Mountains (Category 3 regional).',
    summaryBn:
      'বেসরকারি অস্ট্রেলিয়ান বিশ্ববিদ্যালয় — সিডনি, মেলবোর্ন, ব্রিসবেন, অ্যাডিলেড (ক্যাটাগরি ২ রিজিওনাল) ও ব্লু মাউন্টেনসে ক্যাম্পাসসহ।',
  }),
  makeUni({
    slug: 'university-of-canberra',
    name: 'University of Canberra',
    legalName: 'University of Canberra',
    teqsaProviderId: 'PRV12003',
    state: 'ACT',
    states: ['ACT', 'NSW', 'QLD'],
    cities: ['Canberra', 'Sydney', 'Brisbane'],
    campuses: [
      { city: 'Canberra', state: 'ACT', campusName: 'Bruce Campus (Canberra)', isRegional: true },
      { city: 'Sydney', state: 'NSW', campusName: 'Sydney Hills & St Leonards Partner Campuses', isRegional: false },
      { city: 'Brisbane', state: 'QLD', campusName: 'TAFE Queensland Partner Campuses', isRegional: false },
    ],
    type: 'IRU',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.canberra.edu.au',
    internationalPage: 'https://www.canberra.edu.au/future-students/study-at-uc/international',
    cricosCode: '00212K',
    summaryEn:
      'Innovative Research Universities member headquartered in Canberra (Category 2 regional ACT) with partner delivery sites in Sydney and Brisbane.',
    summaryBn:
      'ক্যানবেরায় (ক্যাটাগরি ২ রিজিওনাল ACT) প্রধান ক্যাম্পাস এবং সিডনি ও ব্রিসবেনে পার্টনার ক্যাম্পাসসহ IRU সরকারি বিশ্ববিদ্যালয়।',
  }),
  makeUni({
    slug: 'university-of-divinity',
    name: 'University of Divinity',
    legalName: 'University of Divinity',
    teqsaProviderId: 'PRV12135',
    state: 'VIC',
    states: ['VIC', 'SA'],
    cities: ['Melbourne', 'Adelaide'],
    campuses: [
      { city: 'Melbourne', state: 'VIC', campusName: 'Melbourne Member Colleges (Box Hill / Parkville)', isRegional: false },
      { city: 'Adelaide', state: 'SA', campusName: 'St Barnabas College (Adelaide)', isRegional: true },
    ],
    type: 'Specialist',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.divinity.edu.au',
    internationalPage: 'https://divinity.edu.au/study/overseas-students',
    cricosCode: '01037A',
    summaryEn:
      'Specialist Australian university of theology and philosophy operating through collegiate campuses in Melbourne and Adelaide.',
    summaryBn:
      'মেলবোর্ন ও অ্যাডিলেডে কলেজিয়েট ক্যাম্পাসসহ থিওলজি ও দর্শনের বিশেষায়িত অস্ট্রেলিয়ান বিশ্ববিদ্যালয়।',
  }),
  makeUni({
    slug: 'university-of-melbourne',
    name: 'The University of Melbourne',
    legalName: 'The University of Melbourne',
    teqsaProviderId: 'PRV12150',
    state: 'VIC',
    states: ['VIC'],
    cities: ['Melbourne'],
    campuses: [
      { city: 'Melbourne', state: 'VIC', campusName: 'Parkville, Southbank & Burnley Campuses', isRegional: false },
    ],
    type: 'Go8',
    regionalStatus: 'Metropolitan',
    officialWebsite: 'https://www.unimelb.edu.au',
    internationalPage: 'https://study.unimelb.edu.au/student-life/international-students',
    cricosCode: '00116K',
    summaryEn:
      'Group of Eight public research university in inner Melbourne (Parkville, Southbank, Burnley).',
    summaryBn:
      'মেলবোর্নের কেন্দ্রস্থলে (পার্কভিল, সাউথব্যাংক, বার্নলি) অবস্থিত গ্রুপ অব এইট সরকারি গবেষণা বিশ্ববিদ্যালয়।',
  }),
  makeUni({
    slug: 'university-of-new-england',
    name: 'University of New England',
    legalName: 'University of New England',
    teqsaProviderId: 'PRV12054',
    state: 'NSW',
    states: ['NSW', 'SA'],
    cities: ['Armidale', 'Sydney', 'Adelaide'],
    campuses: [
      { city: 'Armidale', state: 'NSW', campusName: 'Armidale Campus', isRegional: true },
      { city: 'Sydney', state: 'NSW', campusName: 'Parramatta Campus (UNE Sydney)', isRegional: false },
      { city: 'Adelaide', state: 'SA', campusName: 'Adelaide Study Centre', isRegional: true },
    ],
    type: 'RUN',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.une.edu.au',
    internationalPage: 'https://www.une.edu.au/international',
    cricosCode: '00003G',
    summaryEn:
      'Regional Universities Network public university headquartered in Armidale (Category 3 regional NSW) with study centres in Parramatta (Sydney) and Adelaide.',
    summaryBn:
      'আর্মিডেলে (ক্যাটাগরি ৩ রিজিওনাল NSW) প্রধান ক্যাম্পাস এবং প্যারামাটা (সিডনি) ও অ্যাডিলেডে স্টাডি সেন্টারসহ RUN সরকারি বিশ্ববিদ্যালয়।',
  }),
  makeUni({
    slug: 'unsw-sydney',
    name: 'UNSW Sydney',
    legalName: 'University of New South Wales',
    teqsaProviderId: 'PRV12055',
    state: 'NSW',
    states: ['NSW', 'ACT'],
    cities: ['Sydney', 'Canberra'],
    campuses: [
      { city: 'Sydney', state: 'NSW', campusName: 'Kensington & Paddington (Art & Design) Campuses', isRegional: false },
      { city: 'Canberra', state: 'ACT', campusName: 'UNSW Canberra & Canberra City Campuses', isRegional: true },
    ],
    type: 'Go8',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.unsw.edu.au',
    internationalPage: 'https://www.unsw.edu.au/study/international-students',
    cricosCode: '00098G',
    summaryEn:
      'Group of Eight public research university with main campuses in Sydney (Kensington, Paddington) and a campus in Canberra (Category 2 regional ACT).',
    summaryBn:
      'সিডনি (কেনসিংটন, প্যাডিংটন) এবং ক্যানবেরায় (ক্যাটাগরি ২ রিজিওনাল ACT) ক্যাম্পাসসহ গ্রুপ অব এইট সরকারি গবেষণা বিশ্ববিদ্যালয়।',
  }),
  makeUni({
    slug: 'university-of-newcastle',
    name: 'University of Newcastle',
    legalName: 'University of Newcastle',
    teqsaProviderId: 'PRV12056',
    state: 'NSW',
    states: ['NSW'],
    cities: ['Newcastle', 'Central Coast', 'Sydney'],
    campuses: [
      { city: 'Newcastle', state: 'NSW', campusName: 'Callaghan & Newcastle City Campuses', isRegional: true },
      { city: 'Central Coast', state: 'NSW', campusName: 'Ourimbah & Gosford Campuses', isRegional: true },
      { city: 'Sydney', state: 'NSW', campusName: 'Sydney CBD Campus', isRegional: false },
    ],
    type: 'ATN',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.newcastle.edu.au',
    internationalPage: 'https://www.newcastle.edu.au/study/international',
    cricosCode: '00109J',
    summaryEn:
      'Australian Technology Network university based in Newcastle (Category 2 regional) and Central Coast (Category 3 regional), plus a Sydney CBD campus.',
    summaryBn:
      'নিউক্যাসল (ক্যাটাগরি ২) ও সেন্ট্রাল কোস্টে (ক্যাটাগরি ৩) রিজিওনাল ক্যাম্পাস এবং সিডনি সিবিডি ক্যাম্পাসসহ ATN সরকারি বিশ্ববিদ্যালয়।',
  }),
  makeUni({
    slug: 'university-of-notre-dame-australia',
    name: 'The University of Notre Dame Australia',
    legalName: 'The University of Notre Dame Australia',
    teqsaProviderId: 'PRV12170',
    state: 'WA',
    states: ['WA', 'NSW'],
    cities: ['Perth', 'Broome', 'Sydney'],
    campuses: [
      { city: 'Perth', state: 'WA', campusName: 'Fremantle Campus (Greater Perth)', isRegional: true },
      { city: 'Broome', state: 'WA', campusName: 'Broome Campus', isRegional: true },
      { city: 'Sydney', state: 'NSW', campusName: 'Broadway & Darlinghurst Campuses (Sydney)', isRegional: false },
    ],
    type: 'Private',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.notredame.edu.au',
    internationalPage: 'https://www.notredame.edu.au/study/international-students',
    cricosCode: '01032F',
    summaryEn:
      'Private Catholic Australian university with campuses in Fremantle/Perth (Category 2 regional), Broome (Category 3 regional), and Sydney.',
    summaryBn:
      'ফ্রিম্যান্টল/পার্থ (ক্যাটাগরি ২), ব্রুম (ক্যাটাগরি ৩) এবং সিডনিতে ক্যাম্পাসসহ বেসরকারি অস্ট্রেলিয়ান বিশ্ববিদ্যালয়।',
  }),
  makeUni({
    slug: 'university-of-queensland',
    name: 'The University of Queensland',
    legalName: 'The University of Queensland',
    teqsaProviderId: 'PRV12080',
    state: 'QLD',
    states: ['QLD'],
    cities: ['Brisbane', 'Gatton'],
    campuses: [
      { city: 'Brisbane', state: 'QLD', campusName: 'St Lucia, Herston, Dutton Park & Brisbane City Campuses', isRegional: false },
      { city: 'Gatton', state: 'QLD', campusName: 'Gatton Campus (Lockyer Valley)', isRegional: true },
    ],
    type: 'Go8',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.uq.edu.au',
    internationalPage: 'https://study.uq.edu.au/information-resources/international-students',
    cricosCode: '00025B',
    secondaryCricosCodes: ['04039H'],
    summaryEn:
      'Group of Eight public research university in Brisbane (St Lucia, Herston, Dutton Park) with a regional agricultural/veterinary campus at Gatton (Category 3 regional QLD).',
    summaryBn:
      'ব্রিসবেনে (সেন্ট লুসিয়া, হার্স্টন) এবং গ্যাটনে (ক্যাটাগরি ৩ রিজিওনাল) ক্যাম্পাসসহ গ্রুপ অব এইট সরকারি গবেষণা বিশ্ববিদ্যালয়।',
  }),
  makeUni({
    slug: 'university-of-southern-queensland',
    name: 'University of Southern Queensland',
    legalName: 'University of Southern Queensland',
    teqsaProviderId: 'PRV12081',
    state: 'QLD',
    states: ['QLD'],
    cities: ['Toowoomba', 'Ipswich'],
    campuses: [
      { city: 'Toowoomba', state: 'QLD', campusName: 'Toowoomba Campus', isRegional: true },
      { city: 'Ipswich', state: 'QLD', campusName: 'Ipswich & Springfield Campuses', isRegional: true },
    ],
    type: 'RUN',
    regionalStatus: 'Regional',
    officialWebsite: 'https://www.usq.edu.au',
    internationalPage: 'https://www.unisq.edu.au/international',
    cricosCode: '00244B',
    secondaryCricosCodes: ['02225M'],
    summaryEn:
      'Regional Universities Network public university (UniSQ) with campuses in Toowoomba (Category 3 regional) and Ipswich/Springfield (Category 2 regional QLD).',
    summaryBn:
      'টুউম্বা (ক্যাটাগরি ৩ রিজিওনাল) ও ইপসউইচ/স্প্রিংফিল্ডে (ক্যাটাগরি ২ রিজিওনাল) ক্যাম্পাসসহ RUN সরকারি বিশ্ববিদ্যালয় (UniSQ)।',
  }),
  makeUni({
    slug: 'university-of-sydney',
    name: 'The University of Sydney',
    legalName: 'The University of Sydney',
    teqsaProviderId: 'PRV12057',
    state: 'NSW',
    states: ['NSW'],
    cities: ['Sydney'],
    campuses: [
      { city: 'Sydney', state: 'NSW', campusName: 'Camperdown/Darlington, CBD, Parramatta & Camden Campuses', isRegional: false },
    ],
    type: 'Go8',
    regionalStatus: 'Metropolitan',
    officialWebsite: 'https://www.sydney.edu.au',
    internationalPage: 'https://www.sydney.edu.au/study/international-students.html',
    cricosCode: '00026A',
    summaryEn:
      'Australia’s oldest university and Group of Eight member located in metropolitan Sydney (Camperdown/Darlington, CBD, Westmead, Camden).',
    summaryBn:
      'অস্ট্রেলিয়ার প্রাচীনতম ও গ্রুপ অব এইটভুক্ত সরকারি গবেষণা বিশ্ববিদ্যালয় — সিডনি মেট্রোপলিটনে অবস্থিত।',
  }),
  makeUni({
    slug: 'university-of-tasmania',
    name: 'University of Tasmania',
    legalName: 'University of Tasmania',
    teqsaProviderId: 'PRV12110',
    state: 'TAS',
    states: ['TAS', 'NSW', 'VIC'],
    cities: ['Hobart', 'Launceston', 'Burnie', 'Sydney', 'Melbourne'],
    campuses: [
      { city: 'Hobart', state: 'TAS', campusName: 'Hobart (Sandy Bay & City) Campuses', isRegional: true },
      { city: 'Launceston', state: 'TAS', campusName: 'Launceston (Inveresk & Newnham) Campuses', isRegional: true },
      { city: 'Burnie', state: 'TAS', campusName: 'Cradle Coast Campus (Burnie)', isRegional: true },
      { city: 'Sydney', state: 'NSW', campusName: 'Sydney (Rozelle / Ultimo) Campuses', isRegional: false },
      { city: 'Melbourne', state: 'VIC', campusName: 'Melbourne Study Centre', isRegional: false },
    ],
    type: 'Public',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.utas.edu.au',
    internationalPage: 'https://www.utas.edu.au/international',
    cricosCode: '00586B',
    summaryEn:
      'Tasmania’s public university with Category 2 regional campuses in Hobart and Category 3 regional campuses in Launceston and Burnie, plus Sydney/Melbourne sites.',
    summaryBn:
      'তাসমানিয়ার সরকারি বিশ্ববিদ্যালয় — হোবার্ট (ক্যাটাগরি ২), লনসেস্টন ও বার্নি (ক্যাটাগরি ৩) এবং সিডনি/মেলবোর্নে ক্যাম্পাসসহ।',
  }),
  makeUni({
    slug: 'university-of-technology-sydney',
    name: 'University of Technology Sydney',
    legalName: 'University of Technology Sydney',
    teqsaProviderId: 'PRV12060',
    state: 'NSW',
    states: ['NSW'],
    cities: ['Sydney'],
    campuses: [
      { city: 'Sydney', state: 'NSW', campusName: 'City Campus (Ultimo) & Moore Park Precinct', isRegional: false },
    ],
    type: 'ATN',
    regionalStatus: 'Metropolitan',
    officialWebsite: 'https://www.uts.edu.au',
    internationalPage: 'https://www.uts.edu.au/for-students/international',
    cricosCode: '00099F',
    summaryEn:
      'Australian Technology Network public university in central Sydney (Ultimo), known for engineering, computing, nursing, and business.',
    summaryBn:
      'সেন্ট্রাল সিডনিতে (আল্টিমো) অবস্থিত ATN সরকারি বিশ্ববিদ্যালয় — ইঞ্জিনিয়ারিং, কম্পিউটিং, নার্সিং ও বিজনেসের জন্য পরিচিত।',
  }),
  makeUni({
    slug: 'university-of-the-sunshine-coast',
    name: 'University of the Sunshine Coast',
    legalName: 'University of the Sunshine Coast',
    teqsaProviderId: 'PRV12082',
    state: 'QLD',
    states: ['QLD', 'SA', 'NSW'],
    cities: ['Sunshine Coast', 'Brisbane', 'Adelaide', 'Sydney'],
    campuses: [
      { city: 'Sunshine Coast', state: 'QLD', campusName: 'Sunshine Coast (Sippy Downs), Caboolture, Gympie & Fraser Coast Campuses', isRegional: true },
      { city: 'Brisbane', state: 'QLD', campusName: 'Moreton Bay Campus (Petrie)', isRegional: true },
      { city: 'Adelaide', state: 'SA', campusName: 'UniSC Adelaide', isRegional: true },
      { city: 'Sydney', state: 'NSW', campusName: 'UniSC Sydney', isRegional: false },
    ],
    type: 'Public',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.usc.edu.au',
    internationalPage: 'https://www.unisc.edu.au/international/international-students',
    cricosCode: '01595D',
    summaryEn:
      'Public Queensland university (UniSC) with regional campuses across the Sunshine Coast (Category 2), Moreton Bay, Gympie, Fraser Coast, and Adelaide, plus Sydney.',
    summaryBn:
      'সানশাইন কোস্ট (ক্যাটাগরি ২ রিজিওনাল), মোরটন বে, জিম্পি, ফ্রেজার কোস্ট, অ্যাডিলেড ও সিডনিতে ক্যাম্পাসসহ কুইন্সল্যান্ডের সরকারি বিশ্ববিদ্যালয় (UniSC)।',
  }),
  makeUni({
    slug: 'university-of-western-australia',
    name: 'The University of Western Australia',
    legalName: 'The University of Western Australia',
    teqsaProviderId: 'PRV12169',
    state: 'WA',
    states: ['WA'],
    cities: ['Perth', 'Albany'],
    campuses: [
      { city: 'Perth', state: 'WA', campusName: 'Crawley Campus (Perth)', isRegional: true },
      { city: 'Albany', state: 'WA', campusName: 'Albany Centre', isRegional: true },
    ],
    type: 'Go8',
    regionalStatus: 'Regional',
    officialWebsite: 'https://www.uwa.edu.au',
    internationalPage: 'https://www.uwa.edu.au/study/support-information/international-students',
    cricosCode: '00126G',
    summaryEn:
      'Group of Eight public research university in Perth (Category 2 regional WA) with a regional centre in Albany (Category 3 regional).',
    summaryBn:
      'পার্থে (ক্যাটাগরি ২ রিজিওনাল) এবং অ্যালবানিতে (ক্যাটাগরি ৩) ক্যাম্পাসসহ ওয়েস্টার্ন অস্ট্রেলিয়ার গ্রুপ অব এইট গবেষণা বিশ্ববিদ্যালয়।',
  }),
  makeUni({
    slug: 'university-of-wollongong',
    name: 'University of Wollongong',
    legalName: 'University of Wollongong',
    teqsaProviderId: 'PRV12062',
    state: 'NSW',
    states: ['NSW'],
    cities: ['Wollongong', 'Sydney'],
    campuses: [
      { city: 'Wollongong', state: 'NSW', campusName: 'Wollongong Campus (Northfields)', isRegional: true },
      { city: 'Sydney', state: 'NSW', campusName: 'Sydney CBD & Liverpool Campuses', isRegional: false },
    ],
    type: 'Public',
    regionalStatus: 'Both',
    officialWebsite: 'https://www.uow.edu.au',
    internationalPage: 'https://www.uow.edu.au/study/international/',
    cricosCode: '00102E',
    summaryEn:
      'Public NSW university headquartered in Wollongong (Category 2 regional) with additional campuses in Sydney CBD, Liverpool, and regional southern NSW.',
    summaryBn:
      'উলংগংয়ে (ক্যাটাগরি ২ রিজিওনাল) প্রধান ক্যাম্পাস এবং সিডনি সিবিডি ও লিভারপুলে ক্যাম্পাসসহ NSW-এর সরকারি বিশ্ববিদ্যালয়।',
  }),
  makeUni({
    slug: 'victoria-university',
    name: 'Victoria University',
    legalName: 'Victoria University',
    teqsaProviderId: 'PRV12152',
    state: 'VIC',
    states: ['VIC', 'NSW'],
    cities: ['Melbourne', 'Sydney'],
    campuses: [
      { city: 'Melbourne', state: 'VIC', campusName: 'Footscray Park, City Tower, St Albans, Sunshine & Werribee Campuses', isRegional: false },
      { city: 'Sydney', state: 'NSW', campusName: 'VU Sydney (CRICOS 02475D)', isRegional: false },
    ],
    type: 'Public',
    regionalStatus: 'Metropolitan',
    officialWebsite: 'https://www.vu.edu.au',
    internationalPage: 'https://www.vu.edu.au/apply-to-study/information-hubs/international-students',
    cricosCode: '00124K',
    secondaryCricosCodes: ['02475D'],
    summaryEn:
      'Dual-sector public university in Melbourne (Footscray, City Tower, St Albans, Sunshine, Werribee) and Sydney, using the Block Model teaching format.',
    summaryBn:
      'মেলবোর্ন ও সিডনিতে ক্যাম্পাসসহ ডুয়াল-সেক্টর সরকারি বিশ্ববিদ্যালয়, যা ব্লক মডেল শিক্ষাপদ্ধতির জন্য পরিচিত।',
  }),
  makeUni({
    slug: 'western-sydney-university',
    name: 'Western Sydney University',
    legalName: 'Western Sydney University',
    teqsaProviderId: 'PRV12061',
    state: 'NSW',
    states: ['NSW', 'VIC'],
    cities: ['Sydney', 'Melbourne'],
    campuses: [
      { city: 'Sydney', state: 'NSW', campusName: 'Parramatta, Penrith, Bankstown City, Campbelltown, Liverpool, Hawkesbury & Sydney City Campuses', isRegional: false },
      { city: 'Melbourne', state: 'VIC', campusName: 'Melbourne Partner Campus (ATMC)', isRegional: false },
    ],
    type: 'IRU',
    regionalStatus: 'Metropolitan',
    officialWebsite: 'https://www.westernsydney.edu.au',
    internationalPage: 'https://www.westernsydney.edu.au/international/discover',
    cricosCode: '00917K',
    summaryEn:
      'Innovative Research Universities member across Greater Western Sydney (Parramatta, Penrith, Campbelltown, Liverpool, Bankstown, Sydney City) and Melbourne.',
    summaryBn:
      'গ্রেটার ওয়েস্টার্ন সিডনি (প্যারামাটা, পেনরিথ, ক্যাম্পবেলটাউন, লিভারপুল, ব্যাংকসটাউন) ও মেলবোর্নে ক্যাম্পাসসহ IRU সরকারি বিশ্ববিদ্যালয়।',
  }),
]

/** Only records with at least one verified official source are exposed to the UI. */
export const ALL_UNIVERSITIES: readonly UniversityRecord[] = RAW_UNIVERSITIES.filter(hasOfficialSources)

export const UNIVERSITY_STATES: readonly AustralianState[] = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'ACT', 'TAS', 'NT']

export const UNIVERSITY_CITIES: readonly string[] = Array.from(
  new Set(ALL_UNIVERSITIES.flatMap((u) => u.cities)),
).sort((a, b) => a.localeCompare(b))

export const UNIVERSITY_DIRECTORY_SOURCES: NonEmptySources = [
  SOURCE_TEQSA_REGISTER,
  SOURCE_TEQSA_DATASET,
  SOURCE_CRICOS_HOME,
  SOURCE_STUDY_AUSTRALIA_UNIS,
  SOURCE_GO8,
  SOURCE_ATN,
  SOURCE_IRU,
  SOURCE_RUN,
]

export function getUniversityBySlug(slug: string): UniversityRecord | undefined {
  return ALL_UNIVERSITIES.find((u) => u.slug === slug)
}

export function getUniversitiesByCity(cityName: string): UniversityRecord[] {
  const target = cityName.toLowerCase()
  return ALL_UNIVERSITIES.filter((u) => u.cities.some((c) => c.toLowerCase() === target))
}

export function collectUniversitySources(): OfficialSource[] {
  return [...UNIVERSITY_DIRECTORY_SOURCES, ...ALL_UNIVERSITIES.flatMap((u) => [...u.sources])]
}
