import {
  SOURCE_CRICOS_HOME,
  SOURCE_HA_REGIONAL,
  SOURCE_HA_VISA_485,
  SOURCE_HA_VISA_491,
  SOURCE_STUDY_AUSTRALIA_LIFE,
  STATE_MIGRATION_SOURCES,
  hasOfficialSources,
  type NonEmptySources,
  type OfficialSource,
} from '@/lib/sources'
import {
  ALL_UNIVERSITIES,
  STATE_LABELS,
  UNIVERSITY_STATES,
  getUniversitiesByCity,
  type AustralianState,
  type UniversityRecord,
} from '@/lib/universities'

export type RegionalCategory = 'Category 1' | 'Category 2' | 'Category 3'

export type CityRecord = {
  slug: string
  name: string
  state: AustralianState
  regionalCategory: RegionalCategory
  postcodeNoteEn: string
  postcodeNoteBn: string
  studentLifeEn: string
  studentLifeBn: string
  sources: NonEmptySources
}

export const REGIONAL_CATEGORY_INFO: Record<
  RegionalCategory,
  {
    labelEn: string
    labelBn: string
    shortEn: string
    shortBn: string
    benefitEn: string
    benefitBn: string
  }
> = {
  'Category 1': {
    labelEn: 'Category 1 — Major Cities (Not Regional)',
    labelBn: 'ক্যাটাগরি ১ — মেজর সিটি (রিজিওনাল নয়)',
    shortEn: 'Major City (Cat 1)',
    shortBn: 'মেজর সিটি (ক্যাটাগরি ১)',
    benefitEn:
      'Sydney, Melbourne, and Brisbane are excluded from designated regional areas. No regional study points or second Subclass 485 regional extension apply.',
    benefitBn:
      'সিডনি, মেলবোর্ন ও ব্রিসবেন নির্ধারিত রিজিওনাল এলাকার বাইরে। এখানে রিজিওনাল স্টাডি পয়েন্ট বা দ্বিতীয় সাবক্লাস ৪৮৫ এক্সটেনশন প্রযোজ্য নয়।',
  },
  'Category 2': {
    labelEn: 'Category 2 — Cities & Major Regional Centres',
    labelBn: 'ক্যাটাগরি ২ — শহর ও প্রধান রিজিওনাল কেন্দ্র',
    shortEn: 'Regional Cat 2',
    shortBn: 'রিজিওনাল ক্যাটাগরি ২',
    benefitEn:
      'Designated regional area for migration: eligible for regional study points (5 points if meeting criteria), Subclass 491/494 regional visas, and potential 1-year second Subclass 485 Post-Higher Education Work extension (confirm current rules on Home Affairs).',
    benefitBn:
      'মাইগ্রেশনের জন্য নির্ধারিত রিজিওনাল এলাকা: শর্ত পূরণ সাপেক্ষে রিজিওনাল স্টাডি পয়েন্ট, সাবক্লাস ৪৯১/৪৯৪ এবং দ্বিতীয় ৪৮৫ এক্সটেনশনের জন্য যোগ্য হতে পারে (Home Affairs-এ বর্তমান নিয়ম যাচাই করুন)।',
  },
  'Category 3': {
    labelEn: 'Category 3 — Regional Centres & Other Regional Areas',
    labelBn: 'ক্যাটাগরি ৩ — রিজিওনাল সেন্টার ও অন্যান্য রিজিওনাল এলাকা',
    shortEn: 'Regional Cat 3',
    shortBn: 'রিজিওনাল ক্যাটাগরি ৩',
    benefitEn:
      'Designated regional area with the highest regional incentives: eligible for regional study points, Subclass 491/494 regional pathways, and potential 2-year second Subclass 485 extension (confirm current rules on Home Affairs).',
    benefitBn:
      'সর্বোচ্চ রিজিওনাল সুবিধাসম্পন্ন এলাকা: শর্ত পূরণ সাপেক্ষে রিজিওনাল স্টাডি পয়েন্ট, সাবক্লাস ৪৯১/৪৯৪ এবং সম্ভাব্য ২ বছরের দ্বিতীয় ৪৮৫ এক্সটেনশন (Home Affairs-এ যাচাই করুন)।',
  },
}

function citySources(state: AustralianState): NonEmptySources {
  return [
    SOURCE_HA_REGIONAL,
    STATE_MIGRATION_SOURCES[state],
    SOURCE_STUDY_AUSTRALIA_LIFE,
    SOURCE_HA_VISA_491,
    SOURCE_HA_VISA_485,
    SOURCE_CRICOS_HOME,
  ]
}

type CityInput = Omit<CityRecord, 'sources'>

function makeCity(input: CityInput): CityRecord {
  return {
    ...input,
    sources: citySources(input.state),
  }
}

const RAW_CITIES: CityRecord[] = [
  // NSW
  makeCity({
    slug: 'sydney',
    name: 'Sydney',
    state: 'NSW',
    regionalCategory: 'Category 1',
    postcodeNoteEn: 'Greater Sydney metropolitan postcodes are Category 1 (not designated regional).',
    postcodeNoteBn: 'গ্রেটার সিডনির মেট্রোপলিটন পোস্টকোডগুলো ক্যাটাগরি ১ (রিজিওনাল নয়)।',
    studentLifeEn:
      'Australia’s largest city and financial hub with the widest choice of universities, strong part-time hospitality/retail/corporate jobs, and a large Bangladeshi community (especially in Lakemba, Campsie, Rockdale, and Parramatta), paired with the highest rents in Australia.',
    studentLifeBn:
      'অস্ট্রেলিয়ার বৃহত্তম শহর ও অর্থনৈতিক কেন্দ্র — সবচেয়ে বেশি বিশ্ববিদ্যালয়, পার্ট-টাইম চাকরির সুযোগ এবং বড় বাংলাদেশি কমিউনিটি (ল্যাকেম্বা, ক্যাম্পসি, রকডেল, প্যারামাটা), তবে বাসাভাড়া সবচেয়ে বেশি।',
  }),
  makeCity({
    slug: 'newcastle',
    name: 'Newcastle',
    state: 'NSW',
    regionalCategory: 'Category 2',
    postcodeNoteEn: 'Newcastle and Lake Macquarie postcodes (2264–2308) are designated Category 2 regional.',
    postcodeNoteBn: 'নিউক্যাসল ও লেক ম্যাকুয়ারি পোস্টকোড (২২৬৪–২৩০৮) ক্যাটাগরি ২ রিজিওনাল।',
    studentLifeEn:
      'Coastal university city two hours north of Sydney by train, combining lower rents than Sydney with beaches, healthcare/engineering employers, and Category 2 regional migration eligibility.',
    studentLifeBn:
      'সিডনির ২ ঘণ্টা উত্তরে উপকূলীয় বিশ্ববিদ্যালয় শহর — সিডনির চেয়ে কম ভাড়া, হেলথকেয়ার ও ইঞ্জিনিয়ারিং কাজের সুযোগ এবং ক্যাটাগরি ২ রিজিওনাল সুবিধা।',
  }),
  makeCity({
    slug: 'wollongong',
    name: 'Wollongong',
    state: 'NSW',
    regionalCategory: 'Category 2',
    postcodeNoteEn: 'Wollongong and Illawarra postcodes (2500–2526, 2528–2535) are designated Category 2 regional.',
    postcodeNoteBn: 'উলংগং ও ইলাওয়ারা পোস্টকোড (২৫০০–২৫২৬, ২৫২৮–২৫৩৫) ক্যাটাগরি ২ রিজিওনাল।',
    studentLifeEn:
      'Relaxed coastal city about 90 minutes south of Sydney with free local shuttle buses, strong campus culture around UOW, and Category 2 regional status.',
    studentLifeBn:
      'সিডনি থেকে প্রায় ৯০ মিনিট দক্ষিণে সমুদ্রতীরবর্তী শহর — ফ্রি শাটল বাস, UOW-কেন্দ্রিক শিক্ষার্থী পরিবেশ এবং ক্যাটাগরি ২ রিজিওনাল স্ট্যাটাস।',
  }),
  makeCity({
    slug: 'central-coast',
    name: 'Central Coast',
    state: 'NSW',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Gosford and Ourimbah postcodes (2250–2258, 2260–2263) are designated Category 3 regional.',
    postcodeNoteBn: 'গসফোর্ড ও অরিম্বাহ পোস্টকোড (২২৫০–২২৫৮, ২২৬০–২২৬৩) ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Quiet coastal region located directly between Sydney and Newcastle on the rail corridor, offering lower living costs and Category 3 regional status.',
    studentLifeBn:
      'সিডনি ও নিউক্যাসলের মাঝামাঝি শান্ত উপকূলীয় অঞ্চল — রেল সংযোগ, তুলনামূলক কম খরচ এবং ক্যাটাগরি ৩ রিজিওনাল স্ট্যাটাস।',
  }),
  makeCity({
    slug: 'armidale',
    name: 'Armidale',
    state: 'NSW',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Armidale (2350–2351) is in NSW Category 3 designated regional postcodes (2311–2490).',
    postcodeNoteBn: 'আর্মিডেল (২৩৫০–২৩৫১) NSW ক্যাটাগরি ৩ রিজিওনাল পোস্টকোডের অন্তর্ভুক্ত।',
    studentLifeEn:
      'Cool-climate New England tablelands university town built around UNE with residential colleges, lower rent, and a tight-knit student community.',
    studentLifeBn:
      'UNE-কে কেন্দ্র করে গড়ে ওঠা শান্ত ও শীতল জলবায়ুর বিশ্ববিদ্যালয় শহর — কম বাসাভাড়া ও ঘনিষ্ঠ শিক্ষার্থী কমিউনিটি।',
  }),
  makeCity({
    slug: 'bathurst',
    name: 'Bathurst',
    state: 'NSW',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Bathurst (2795) is in NSW Category 3 designated regional postcodes (2773–2898).',
    postcodeNoteBn: 'বাথার্স্ট (২৭৯৫) NSW ক্যাটাগরি ৩ রিজিওনাল পোস্টকোডের অন্তর্ভুক্ত।',
    studentLifeEn:
      'Historic regional NSW city west of the Blue Mountains serving as a main hub for Charles Sturt University with affordable housing and quieter campus life.',
    studentLifeBn:
      'ব্লু মাউন্টেনসের পশ্চিমে ঐতিহাসিক রিজিওনাল শহর ও চার্লস স্টার্ট ইউনিভার্সিটির প্রধান কেন্দ্র — সাশ্রয়ী আবাসন ও শান্ত ক্যাম্পাস জীবন।',
  }),
  makeCity({
    slug: 'albury-wodonga',
    name: 'Albury-Wodonga',
    state: 'NSW',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Both Albury NSW (2640) and Wodonga VIC (3690) are Category 3 regional postcodes.',
    postcodeNoteBn: 'অ্যালবারি NSW (২৬৪০) এবং উডঙ্গা VIC (৩৬৯০) উভয়ই ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Twin border cities on the Murray River between Melbourne and Sydney, hosting both Charles Sturt University and La Trobe University with lower living costs and healthcare/regional job demand.',
    studentLifeBn:
      'মেলবোর্ন ও সিডনির মধ্যবর্তী মারে নদীর তীরের যমজ শহর — চার্লস স্টার্ট ও লা ট্রোব বিশ্ববিদ্যালয়, কম জীবনযাত্রার খরচ এবং হেলথকেয়ার কাজের চাহিদা।',
  }),
  makeCity({
    slug: 'port-macquarie',
    name: 'Port Macquarie',
    state: 'NSW',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Port Macquarie (2444) is in NSW Category 3 designated regional postcodes (2311–2490).',
    postcodeNoteBn: 'পোর্ট ম্যাকুয়ারি (২৪৪৪) NSW ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Growing NSW Mid North Coast city with beaches, a modern CSU campus, and strong aged-care/hospitality part-time work options.',
    studentLifeBn:
      'NSW মিড নর্থ কোস্টের ক্রমবর্ধমান উপকূলীয় শহর — আধুনিক CSU ক্যাম্পাস ও হসপিটালিটি/এজড-কেয়ারে পার্ট-টাইম কাজের সুযোগ।',
  }),
  makeCity({
    slug: 'orange',
    name: 'Orange',
    state: 'NSW',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Orange (2800) is in NSW Category 3 designated regional postcodes (2773–2898).',
    postcodeNoteBn: 'অরেঞ্জ (২৮০০) NSW ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Regional Central West NSW hub focused on health, medicine, agriculture, and hospitality with four distinct seasons.',
    studentLifeBn:
      'সেন্ট্রাল ওয়েস্ট NSW-এর রিজিওনাল কেন্দ্র — হেলথ, মেডিসিন ও কৃষিশিক্ষার জন্য পরিচিত।',
  }),
  makeCity({
    slug: 'dubbo',
    name: 'Dubbo',
    state: 'NSW',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Dubbo (2830) is in NSW Category 3 designated regional postcodes (2773–2898).',
    postcodeNoteBn: 'ডাব্বো (২৮৩০) NSW ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Major regional service centre in western NSW with health and nursing placements and significantly lower housing costs than capital cities.',
    studentLifeBn:
      'পশ্চিম NSW-এর প্রধান রিজিওনাল সার্ভিস সেন্টার — নার্সিং/হেলথ প্লেসমেন্ট ও বড় শহরের চেয়ে অনেক কম আবাসন খরচ।',
  }),
  makeCity({
    slug: 'lismore',
    name: 'Lismore',
    state: 'NSW',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Lismore (2480) is in NSW Category 3 designated regional postcodes (2311–2490).',
    postcodeNoteBn: 'লিসমোর (২৪৮০) NSW ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Northern Rivers NSW regional centre and headquarters of Southern Cross University, close to Byron Bay and the Queensland border.',
    studentLifeBn:
      'নর্দার্ন রিভার্স NSW-এর রিজিওনাল কেন্দ্র এবং সাউদার্ন ক্রস ইউনিভার্সিটির প্রধান কার্যালয়।',
  }),
  makeCity({
    slug: 'coffs-harbour',
    name: 'Coffs Harbour',
    state: 'NSW',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Coffs Harbour (2450) is in NSW Category 3 designated regional postcodes (2311–2490).',
    postcodeNoteBn: 'কফস হারবার (২৪৫০) NSW ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Subtropical coastal regional city halfway between Sydney and Brisbane with marine science, nursing, and education study options.',
    studentLifeBn:
      'সিডনি ও ব্রিসবেনের মাঝামাঝি উপকূলীয় রিজিওনাল শহর — মেরিন সায়েন্স, নার্সিং ও শিক্ষাবিজ্ঞানের সুযোগ।',
  }),
  makeCity({
    slug: 'blue-mountains',
    name: 'Blue Mountains',
    state: 'NSW',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Leura (2780) is in NSW Category 3 designated regional postcodes (2773–2898).',
    postcodeNoteBn: 'লিউরা (২৭৮০) NSW ক্যাটাগরি ৩ রিজিওনাল পোস্টকোডের অন্তর্ভুক্ত।',
    studentLifeEn:
      'Scenic mountain region west of Sydney hosting Torrens University’s Leura hotel management campus with hospitality training and train links to Sydney.',
    studentLifeBn:
      'সিডনির পশ্চিমে পাহাড়ি এলাকা — টরেন্স ইউনিভার্সিটির হোটেল ম্যানেজমেন্ট ক্যাম্পাস ও সিডনির সাথে ট্রেন সংযোগ।',
  }),

  // VIC
  makeCity({
    slug: 'melbourne',
    name: 'Melbourne',
    state: 'VIC',
    regionalCategory: 'Category 1',
    postcodeNoteEn: 'Greater Melbourne metropolitan postcodes are Category 1 (not designated regional).',
    postcodeNoteBn: 'গ্রেটার মেলবোর্নের মেট্রোপলিটন পোস্টকোডগুলো ক্যাটাগরি ১ (রিজিওনাল নয়)।',
    studentLifeEn:
      'Australia’s highest concentration of universities, extensive tram/train networks, strong tech and healthcare job markets, and a large Bangladeshi student community (Footscray, Clayton, Bundoora, Dandenong, Tarneit).',
    studentLifeBn:
      'অস্ট্রেলিয়ার সবচেয়ে বেশি বিশ্ববিদ্যালয়ের শহর — চমৎকার ট্রাম/ট্রেন ব্যবস্থা, আইটি ও হেলথকেয়ার চাকরির বাজার এবং বড় বাংলাদেশি কমিউনিটি।',
  }),
  makeCity({
    slug: 'geelong',
    name: 'Geelong',
    state: 'VIC',
    regionalCategory: 'Category 2',
    postcodeNoteEn: 'Geelong postcodes (3211–3232) are designated Category 2 regional.',
    postcodeNoteBn: 'জিলং পোস্টকোড (৩২১১–৩২৩২) ক্যাটাগরি ২ রিজিওনাল।',
    studentLifeEn:
      'Victoria’s second-largest city, one hour from Melbourne by V/Line train, anchored by Deakin University’s Waterfront and Waurn Ponds campuses with Category 2 regional benefits.',
    studentLifeBn:
      'ভিক্টোরিয়ার দ্বিতীয় বৃহত্তম শহর — মেলবোর্ন থেকে ট্রেনে ১ ঘণ্টা, ডিকিন ইউনিভার্সিটির প্রধান ক্যাম্পাস এবং ক্যাটাগরি ২ রিজিওনাল সুবিধা।',
  }),
  makeCity({
    slug: 'ballarat',
    name: 'Ballarat',
    state: 'VIC',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Ballarat (3350–3355) is in VIC Category 3 designated regional postcodes (3345–3424).',
    postcodeNoteBn: 'ব্যালারাট (৩৩৫০–৩৩৫৫) VIC ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Major regional Victorian city about 90 minutes from Melbourne by train, home to Federation University and ACU’s Ballarat campus with much lower rent and Category 3 status.',
    studentLifeBn:
      'মেলবোর্ন থেকে ট্রেনে প্রায় ৯০ মিনিট দূরে ভিক্টোরিয়ার প্রধান রিজিওনাল শহর — ফেডারেশন ইউনিভার্সিটি ও ACU ক্যাম্পাস, কম ভাড়া এবং ক্যাটাগরি ৩ স্ট্যাটাস।',
  }),
  makeCity({
    slug: 'bendigo',
    name: 'Bendigo',
    state: 'VIC',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Bendigo (3550–3555) is in VIC Category 3 designated regional postcodes (3430–3799).',
    postcodeNoteBn: 'বেন্ডিগো (৩৫৫০–৩৫৫৫) VIC ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Well-connected regional Victorian hub with La Trobe University’s largest regional campus, a major regional hospital, affordable rent, and direct rail access to Melbourne.',
    studentLifeBn:
      'লা ট্রোব ইউনিভার্সিটির বৃহত্তম রিজিওনাল ক্যাম্পাস, বড় হাসপাতাল, সাশ্রয়ী বাসাভাড়া এবং মেলবোর্নের সাথে সরাসরি ট্রেন সংযোগ।',
  }),
  makeCity({
    slug: 'gippsland',
    name: 'Gippsland',
    state: 'VIC',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Churchill / Latrobe Valley (3842) is in VIC Category 3 regional postcodes (3809–3909).',
    postcodeNoteBn: 'চার্চিল / ল্যাট্রোব ভ্যালি (৩৮৪২) VIC ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Quiet eastern Victorian regional campus area (Churchill) with Federation University, low rent, and Category 3 regional migration benefits.',
    studentLifeBn:
      'পূর্ব ভিক্টোরিয়ার শান্ত রিজিওনাল এলাকা (চার্চিল) — ফেডারেশন ইউনিভার্সিটি, কম ভাড়া ও ক্যাটাগরি ৩ রিজিওনাল সুবিধা।',
  }),
  makeCity({
    slug: 'mildura',
    name: 'Mildura',
    state: 'VIC',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Mildura (3500) is in VIC Category 3 designated regional postcodes (3430–3799).',
    postcodeNoteBn: 'মিল্ডুরা (৩৫০০) VIC ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Sunny Murray River regional hub in north-west Victoria hosting La Trobe University with low living costs and strong regional healthcare/education demand.',
    studentLifeBn:
      'উত্তর-পশ্চিম ভিক্টোরিয়ার রিজিওনাল শহর — লা ট্রোব ক্যাম্পাস, কম জীবনযাত্রার খরচ এবং হেলথ/শিক্ষায় চাহিদা।',
  }),
  makeCity({
    slug: 'shepparton',
    name: 'Shepparton',
    state: 'VIC',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Shepparton (3630) is in VIC Category 3 designated regional postcodes (3430–3799).',
    postcodeNoteBn: 'শেপার্টন (৩৬৩০) VIC ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Multicultural regional city in northern Victoria with a La Trobe campus, regional hospital placements, and direct train/coach connections to Melbourne.',
    studentLifeBn:
      'উত্তর ভিক্টোরিয়ার বহুজাতিক রিজিওনাল শহর — লা ট্রোব ক্যাম্পাস ও মেলবোর্নের সাথে রেল/কোচ সংযোগ।',
  }),
  makeCity({
    slug: 'warrnambool',
    name: 'Warrnambool',
    state: 'VIC',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Warrnambool (3280) is in VIC Category 3 designated regional postcodes (3241–3325).',
    postcodeNoteBn: 'ওয়ার্নাম্বুল (৩২৮০) VIC ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Coastal regional city along the Great Ocean Road hosting Deakin University’s Warrnambool campus with peaceful student life and Category 3 status.',
    studentLifeBn:
      'গ্রেট ওশান রোড সংলগ্ন উপকূলীয় রিজিওনাল শহর — ডিকিন ইউনিভার্সিটির ক্যাম্পাস ও ক্যাটাগরি ৩ রিজিওনাল স্ট্যাটাস।',
  }),

  // QLD
  makeCity({
    slug: 'brisbane',
    name: 'Brisbane',
    state: 'QLD',
    regionalCategory: 'Category 1',
    postcodeNoteEn: 'Inner/metropolitan Brisbane postcodes are Category 1 (outer Moreton Bay postcodes may be Category 2 — verify exact campus postcode).',
    postcodeNoteBn: 'মেট্রোপলিটন ব্রিসবেন ক্যাটাগরি ১ (বাইরের মোরটন বে পোস্টকোড ক্যাটাগরি ২ হতে পারে — নির্দিষ্ট ক্যাম্পাস পোস্টকোড যাচাই করুন)।',
    studentLifeEn:
      'Warm, fast-growing subtropical capital with major universities (UQ, QUT, Griffith), lower rents than Sydney, and an expanding Bangladeshi community ahead of the 2032 Olympics.',
    studentLifeBn:
      'উষ্ণ ও দ্রুত বর্ধনশীল রাজধানী — UQ, QUT ও গ্রিফিথসহ বড় বিশ্ববিদ্যালয়, সিডনির চেয়ে কম ভাড়া এবং ক্রমবর্ধমান বাংলাদেশি কমিউনিটি।',
  }),
  makeCity({
    slug: 'gold-coast',
    name: 'Gold Coast',
    state: 'QLD',
    regionalCategory: 'Category 2',
    postcodeNoteEn: 'Gold Coast postcodes (4207–4275) are designated Category 2 regional.',
    postcodeNoteBn: 'গোল্ড কোস্ট পোস্টকোড (৪২০৭–৪২৭৫) ক্যাটাগরি ২ রিজিওনাল।',
    studentLifeEn:
      'Large coastal city one hour south of Brisbane with Griffith, Bond, and Southern Cross campuses, light-rail transit, strong tourism/hospitality part-time work, and Category 2 regional benefits.',
    studentLifeBn:
      'ব্রিসবেনের ১ ঘণ্টা দক্ষিণে উপকূলীয় শহর — গ্রিফিথ, বন্ড ও SCU ক্যাম্পাস, হসপিটালিটিতে প্রচুর পার্ট-টাইম কাজ এবং ক্যাটাগরি ২ রিজিওনাল সুবিধা।',
  }),
  makeCity({
    slug: 'sunshine-coast',
    name: 'Sunshine Coast',
    state: 'QLD',
    regionalCategory: 'Category 2',
    postcodeNoteEn: 'Sunshine Coast postcodes (4550–4551, 4553–4562, 4564–4569, 4571–4575) are Category 2 regional.',
    postcodeNoteBn: 'সানশাইন কোস্ট পোস্টকোড ক্যাটাগরি ২ রিজিওনাল।',
    studentLifeEn:
      'Laid-back coastal region north of Brisbane anchored by UniSC (Sippy Downs) with beaches, health/hospital jobs, and Category 2 regional eligibility.',
    studentLifeBn:
      'ব্রিসবেনের উত্তরে শান্ত উপকূলীয় অঞ্চল — UniSC-এর প্রধান ক্যাম্পাস ও ক্যাটাগরি ২ রিজিওনাল সুবিধা।',
  }),
  makeCity({
    slug: 'ipswich',
    name: 'Ipswich',
    state: 'QLD',
    regionalCategory: 'Category 2',
    postcodeNoteEn: 'Ipswich and Springfield postcodes (4300–4301, 4303–4305) are Category 2 regional.',
    postcodeNoteBn: 'ইপসউইচ ও স্প্রিংফিল্ড পোস্টকোড (৪৩০০–৪৩০১, ৪৩০৩–৪৩০৫) ক্যাটাগরি ২ রিজিওনাল।',
    studentLifeEn:
      'Growing South East Queensland city west of Brisbane with UniSQ’s Ipswich and Springfield campuses, suburban rail to Brisbane, and Category 2 regional classification.',
    studentLifeBn:
      'ব্রিসবেনের পশ্চিমে ক্রমবর্ধমান শহর — UniSQ ক্যাম্পাস, ব্রিসবেনের সাথে ট্রেন সংযোগ এবং ক্যাটাগরি ২ রিজিওনাল স্ট্যাটাস।',
  }),
  makeCity({
    slug: 'toowoomba',
    name: 'Toowoomba',
    state: 'QLD',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Toowoomba (4350) is in QLD Category 3 designated regional postcodes (4306–4498).',
    postcodeNoteBn: 'টুউম্বা (৪৩৫০) QLD ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Australia’s largest inland regional city in Queensland (about 90 minutes west of Brisbane), home to UniSQ’s main campus with low rents and Category 3 regional incentives.',
    studentLifeBn:
      'কুইন্সল্যান্ডের বৃহত্তম অভ্যন্তরীণ রিজিওনাল শহর — UniSQ-এর মূল ক্যাম্পাস, কম বাসাভাড়া এবং ক্যাটাগরি ৩ রিজিওনাল সুবিধা।',
  }),
  makeCity({
    slug: 'townsville',
    name: 'Townsville',
    state: 'QLD',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Townsville (4810–4815) is in QLD Category 3 designated regional postcodes (4580–4895).',
    postcodeNoteBn: 'টাউন্সভিল (৪৮১০–৪৮১৫) QLD ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Tropical North Queensland city hosting James Cook University’s main campus, a major tertiary hospital, and lower rents with Category 3 regional status.',
    studentLifeBn:
      'নর্থ কুইন্সল্যান্ডের প্রধান শহর — জেমস কুক ইউনিভার্সিটির মূল ক্যাম্পাস, বড় হাসপাতাল, কম ভাড়া ও ক্যাটাগরি ৩ রিজিওনাল স্ট্যাটাস।',
  }),
  makeCity({
    slug: 'cairns',
    name: 'Cairns',
    state: 'QLD',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Cairns (4870, 4878) is in QLD Category 3 designated regional postcodes (4580–4895).',
    postcodeNoteBn: 'কেয়ার্নস (৪৮৭০, ৪৮৭৮) QLD ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Tropical tourism gateway hosting both JCU and CQUniversity campuses, offering hospitality part-time jobs, warm climate year-round, and Category 3 regional status.',
    studentLifeBn:
      'পর্যটন শহর যেখানে JCU ও CQUniversity-র ক্যাম্পাস আছে — হসপিটালিটিতে কাজের সুযোগ, উষ্ণ আবহাওয়া ও ক্যাটাগরি ৩ স্ট্যাটাস।',
  }),
  makeCity({
    slug: 'rockhampton',
    name: 'Rockhampton',
    state: 'QLD',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Rockhampton (4700–4702) is in QLD Category 3 designated regional postcodes (4580–4895).',
    postcodeNoteBn: 'রকহ্যাম্পটন (৪৭০০–৪৭০২) QLD ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Central Queensland regional centre and headquarters of CQUniversity with affordable housing, engineering/health employers, and Category 3 regional migration benefits.',
    studentLifeBn:
      'সেন্ট্রাল কুইন্সল্যান্ডের রিজিওনাল শহর ও CQUniversity-র প্রধান কার্যালয় — সাশ্রয়ী আবাসন ও ক্যাটাগরি ৩ রিজিওনাল সুবিধা।',
  }),
  makeCity({
    slug: 'mackay',
    name: 'Mackay',
    state: 'QLD',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Mackay (4740) is in QLD Category 3 designated regional postcodes (4580–4895).',
    postcodeNoteBn: 'ম্যাকে (৪৭৪০) QLD ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Coastal Central Queensland city with CQUniversity campuses and strong engineering, mining-services, and healthcare sectors.',
    studentLifeBn:
      'সেন্ট্রাল কুইন্সল্যান্ডের উপকূলীয় শহর — CQUniversity ক্যাম্পাস এবং ইঞ্জিনিয়ারিং ও হেলথকেয়ার খাত।',
  }),
  makeCity({
    slug: 'bundaberg',
    name: 'Bundaberg',
    state: 'QLD',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Bundaberg (4670) is in QLD Category 3 designated regional postcodes (4580–4895).',
    postcodeNoteBn: 'বান্ডাবার্গ (৪৬৭০) QLD ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Warm regional Queensland coastal city with a CQUniversity campus, low cost of living, and Category 3 regional status.',
    studentLifeBn:
      'উষ্ণ রিজিওনাল উপকূলীয় শহর — CQUniversity ক্যাম্পাস, কম জীবনযাত্রার খরচ ও ক্যাটাগরি ৩ স্ট্যাটাস।',
  }),
  makeCity({
    slug: 'gladstone',
    name: 'Gladstone',
    state: 'QLD',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Gladstone (4680) is in QLD Category 3 designated regional postcodes (4580–4895).',
    postcodeNoteBn: 'গ্ল্যাডস্টোন (৪৬৮০) QLD ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Industrial port city in Central Queensland with a CQUniversity marina campus focused on engineering, trades, and environmental science.',
    studentLifeBn:
      'সেন্ট্রাল কুইন্সল্যান্ডের বন্দর শহর — ইঞ্জিনিয়ারিং ও ট্রেডস শিক্ষার জন্য CQUniversity ক্যাম্পাস।',
  }),
  makeCity({
    slug: 'gatton',
    name: 'Gatton',
    state: 'QLD',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Gatton (4343) is in QLD Category 3 designated regional postcodes (4306–4498).',
    postcodeNoteBn: 'গ্যাটন (৪৩৪৩) QLD ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Rural Lockyer Valley town hosting The University of Queensland’s agriculture, food science, and veterinary science campus.',
    studentLifeBn:
      'লকিয়ার ভ্যালির শান্ত রিজিওনাল শহর — ইউনিভার্সিটি অব কুইন্সল্যান্ডের কৃষি ও ভেটেরিনারি সায়েন্স ক্যাম্পাস।',
  }),

  // WA
  makeCity({
    slug: 'perth',
    name: 'Perth',
    state: 'WA',
    regionalCategory: 'Category 2',
    postcodeNoteEn: 'Greater Perth postcodes (6000–6038, 6050–6083, 6090–6182) are Category 2 regional.',
    postcodeNoteBn: 'গ্রেটার পার্থ পোস্টকোড (৬০০০–৬০৩৮, ৬০৫০–৬০৮৩, ৬০৯০–৬১৮২) ক্যাটাগরি ২ রিজিওনাল।',
    studentLifeEn:
      'Major sunny capital city with five universities (UWA, Curtin, ECU, Murdoch, Notre Dame), strong mining/engineering/health wages, a friendly Bangladeshi community, and Category 2 regional migration status — only 2 hours ahead of Dhaka.',
    studentLifeBn:
      'পাঁচটি বিশ্ববিদ্যালয়সমৃদ্ধ প্রধান রাজধানী শহর — মাইনিং, ইঞ্জিনিয়ারিং ও হেলথে ভালো আয়, ক্যাটাগরি ২ রিজিওনাল সুবিধা এবং ঢাকার সাথে মাত্র ২ ঘণ্টার সময়ের পার্থক্য।',
  }),
  makeCity({
    slug: 'mandurah',
    name: 'Mandurah',
    state: 'WA',
    regionalCategory: 'Category 2',
    postcodeNoteEn: 'Mandurah postcodes (6208–6211) are designated Category 2 regional.',
    postcodeNoteBn: 'ম্যান্ডুরাহ পোস্টকোড (৬২০৮–৬২১১) ক্যাটাগরি ২ রিজিওনাল।',
    studentLifeEn:
      'Coastal city south of Perth connected by direct Mandurah Line rail, hosting Murdoch University’s nursing/health campus.',
    studentLifeBn:
      'পার্থের দক্ষিণে উপকূলীয় শহর — সরাসরি ট্রেন সংযোগ ও মারডক ইউনিভার্সিটির নার্সিং/হেলথ ক্যাম্পাস।',
  }),
  makeCity({
    slug: 'bunbury',
    name: 'Bunbury',
    state: 'WA',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Bunbury (6230) is in WA Category 3 designated regional postcodes (all WA outside Category 2).',
    postcodeNoteBn: 'বানবারি (৬২৩০) WA ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Western Australia’s largest regional city outside Perth, home to ECU’s South West campus with affordable housing and Category 3 status.',
    studentLifeBn:
      'পার্থের বাইরে WA-এর বৃহত্তম রিজিওনাল শহর — ECU সাউথ ওয়েস্ট ক্যাম্পাস, কম ভাড়া ও ক্যাটাগরি ৩ স্ট্যাটাস।',
  }),
  makeCity({
    slug: 'kalgoorlie',
    name: 'Kalgoorlie',
    state: 'WA',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Kalgoorlie (6430) is in WA Category 3 designated regional postcodes.',
    postcodeNoteBn: 'কালগুর্লি (৬৪৩০) WA ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Historic Goldfields mining centre hosting Curtin University’s WA School of Mines with direct industry links for mining and metallurgical engineers.',
    studentLifeBn:
      'কার্টিন ইউনিভার্সিটির WA স্কুল অব মাইনস অবস্থিত খনি-শিল্পকেন্দ্রিক রিজিওনাল শহর।',
  }),
  makeCity({
    slug: 'albany',
    name: 'Albany',
    state: 'WA',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Albany (6330) is in WA Category 3 designated regional postcodes.',
    postcodeNoteBn: 'অ্যালবানি (৬৩৩০) WA ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Scenic southern WA coastal town with UWA’s Albany Centre, calm student lifestyle, and Category 3 regional incentives.',
    studentLifeBn:
      'দক্ষিণ WA-এর মনোরম উপকূলীয় শহর — UWA অ্যালবানি সেন্টার ও ক্যাটাগরি ৩ রিজিওনাল সুবিধা।',
  }),
  makeCity({
    slug: 'broome',
    name: 'Broome',
    state: 'WA',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Broome (6725) is in WA Category 3 designated regional postcodes.',
    postcodeNoteBn: 'ব্রুম (৬৭২৫) WA ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Remote tropical Kimberley town hosting The University of Notre Dame Australia’s Broome campus, focusing on nursing, education, and Indigenous studies.',
    studentLifeBn:
      'কিম্বার্লি অঞ্চলের গ্রীষ্মমণ্ডলীয় শহর — নটর ডেম ইউনিভার্সিটির নার্সিং ও শিক্ষাবিষয়ক ক্যাম্পাস।',
  }),

  // SA
  makeCity({
    slug: 'adelaide',
    name: 'Adelaide',
    state: 'SA',
    regionalCategory: 'Category 2',
    postcodeNoteEn: 'Greater Adelaide postcodes (5000–5171, 5173–5174, 5231–5235, 5240–5252) are Category 2 regional.',
    postcodeNoteBn: 'গ্রেটার অ্যাডিলেড পোস্টকোড ক্যাটাগরি ২ রিজিওনাল।',
    studentLifeEn:
      'Very popular with Bangladeshi students for its manageable size, lower living costs than Sydney/Melbourne, active Bangladeshi community, Group of Eight Adelaide University + Flinders University, and Category 2 regional migration status.',
    studentLifeBn:
      'বাংলাদেশি শিক্ষার্থীদের কাছে অত্যন্ত জনপ্রিয় শহর — সিডনি/মেলবোর্নের চেয়ে কম খরচ, সক্রিয় বাংলাদেশি কমিউনিটি, অ্যাডিলেড ইউনিভার্সিটি ও ফ্লিন্ডার্স এবং ক্যাটাগরি ২ রিজিওনাল সুবিধা।',
  }),
  makeCity({
    slug: 'mount-gambier',
    name: 'Mount Gambier',
    state: 'SA',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Mount Gambier (5290) is in SA Category 3 designated regional postcodes (all SA outside Category 2).',
    postcodeNoteBn: 'মাউন্ট গ্যাম্বিয়ার (৫২৯০) SA ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'South Australia’s second-largest city in the Limestone Coast region, hosting an Adelaide University campus with low rent and Category 3 regional incentives.',
    studentLifeBn:
      'সাউথ অস্ট্রেলিয়ার দ্বিতীয় বৃহত্তম শহর — অ্যাডিলেড ইউনিভার্সিটির ক্যাম্পাস, কম ভাড়া ও ক্যাটাগরি ৩ রিজিওনাল সুবিধা।',
  }),
  makeCity({
    slug: 'whyalla',
    name: 'Whyalla',
    state: 'SA',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Whyalla (5600–5608) is in SA Category 3 designated regional postcodes.',
    postcodeNoteBn: 'হোয়াইআলা (৫৬০০–৫৬০৮) SA ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Regional Spencer Gulf city hosting an Adelaide University campus with nursing, engineering, and social work programs and Category 3 status.',
    studentLifeBn:
      'স্পেন্সার গালফ অঞ্চলের রিজিওনাল শহর — নার্সিং, ইঞ্জিনিয়ারিং ও সোশ্যাল ওয়ার্ক প্রোগ্রামসহ অ্যাডিলেড ইউনিভার্সিটির ক্যাম্পাস।',
  }),

  // ACT
  makeCity({
    slug: 'canberra',
    name: 'Canberra',
    state: 'ACT',
    regionalCategory: 'Category 2',
    postcodeNoteEn: 'All postcodes in the Australian Capital Territory (ACT) are designated Category 2 regional.',
    postcodeNoteBn: 'অস্ট্রেলিয়ান ক্যাপিটাল টেরিটরির (ACT) সব পোস্টকোড ক্যাটাগরি ২ রিজিওনাল।',
    studentLifeEn:
      'Australia’s planned capital city with ANU, University of Canberra, UNSW Canberra, and ACU — safe, green, high graduate salaries, strong public-sector/IT demand, and Category 2 regional migration status.',
    studentLifeBn:
      'অস্ট্রেলিয়ার পরিকল্পিত রাজধানী — ANU, ইউনিভার্সিটি অব ক্যানবেরা, UNSW ক্যানবেরা ও ACU; নিরাপদ পরিবেশ, ভালো আয় এবং ক্যাটাগরি ২ রিজিওনাল সুবিধা।',
  }),

  // TAS
  makeCity({
    slug: 'hobart',
    name: 'Hobart',
    state: 'TAS',
    regionalCategory: 'Category 2',
    postcodeNoteEn: 'Hobart postcodes (7000, 7004–7026, 7030–7109, 7140–7151, 7170–7177) are Category 2 regional.',
    postcodeNoteBn: 'হোবার্ট পোস্টকোড ক্যাটাগরি ২ রিজিওনাল।',
    studentLifeEn:
      'Compact harbour capital with cool temperate climate, University of Tasmania’s main campus, growing Bangladeshi community, and established Tasmanian state nomination pathways for graduates.',
    studentLifeBn:
      'মনোরম শীতল রাজধানী — ইউনিভার্সিটি অব তাসমানিয়ার প্রধান ক্যাম্পাস, বাংলাদেশি কমিউনিটি এবং গ্র্যাজুয়েটদের জন্য তাসমানিয়া স্টেট নমিনেশন পথ।',
  }),
  makeCity({
    slug: 'launceston',
    name: 'Launceston',
    state: 'TAS',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Launceston (7248–7250) is in TAS Category 3 designated regional postcodes (all TAS outside Category 2).',
    postcodeNoteBn: 'লনসেস্টন (৭২৪৮–৭২৫০) TAS ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Northern Tasmania’s hub hosting UTAS Inveresk and Australian Maritime College campuses with lower rents than Hobart and Category 3 regional incentives.',
    studentLifeBn:
      'উত্তর তাসমানিয়ার প্রধান শহর — UTAS ইনভারেস্ক ও অস্ট্রেলিয়ান মেরিটাইম কলেজ, হোবার্টের চেয়ে কম ভাড়া ও ক্যাটাগরি ৩ স্ট্যাটাস।',
  }),
  makeCity({
    slug: 'burnie',
    name: 'Burnie',
    state: 'TAS',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'Burnie / Cradle Coast (7320) is in TAS Category 3 designated regional postcodes.',
    postcodeNoteBn: 'বার্নি / ক্র্যাডল কোস্ট (৭৩২০) TAS ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Quiet north-west Tasmanian coastal town hosting UTAS’s Cradle Coast campus with low living costs and Category 3 status.',
    studentLifeBn:
      'উত্তর-পশ্চিম তাসমানিয়ার শান্ত উপকূলীয় শহর — UTAS ক্র্যাডল কোস্ট ক্যাম্পাস ও ক্যাটাগরি ৩ স্ট্যাটাস।',
  }),

  // NT
  makeCity({
    slug: 'darwin',
    name: 'Darwin',
    state: 'NT',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'All postcodes in the Northern Territory (NT) are designated Category 3 regional.',
    postcodeNoteBn: 'নর্দার্ন টেরিটরির (NT) সব পোস্টকোড ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Warm tropical capital (similar climate to Bangladesh) anchored by Charles Darwin University, with Category 3 regional incentives and NT’s graduate state nomination pathways.',
    studentLifeBn:
      'বাংলাদেশের মতো উষ্ণ গ্রীষ্মমণ্ডলীয় আবহাওয়ার রাজধানী — চার্লস ডারউইন ইউনিভার্সিটি, ক্যাটাগরি ৩ রিজিওনাল সুবিধা এবং NT গ্র্যাজুয়েট স্টেট নমিনেশন।',
  }),
  makeCity({
    slug: 'alice-springs',
    name: 'Alice Springs',
    state: 'NT',
    regionalCategory: 'Category 3',
    postcodeNoteEn: 'All postcodes in the Northern Territory (NT), including Alice Springs (0870), are Category 3 regional.',
    postcodeNoteBn: 'অ্যালিস স্প্রিংসসহ (০৮৭০) নর্দার্ন টেরিটরির সব পোস্টকোড ক্যাটাগরি ৩ রিজিওনাল।',
    studentLifeEn:
      'Central Australian regional town with a Charles Darwin University campus focused on health, hospitality, trades, and community services under Category 3 status.',
    studentLifeBn:
      'সেন্ট্রাল অস্ট্রেলিয়ার রিজিওনাল শহর — চার্লস ডারউইন ইউনিভার্সিটির ক্যাম্পাস ও ক্যাটাগরি ৩ রিজিওনাল স্ট্যাটাস।',
  }),
]

/** Only cities with verified official sources are exposed. */
export const ALL_CITIES: readonly CityRecord[] = RAW_CITIES.filter(hasOfficialSources)

export const CITY_DIRECTORY_SOURCES: NonEmptySources = [
  SOURCE_HA_REGIONAL,
  SOURCE_STUDY_AUSTRALIA_LIFE,
  SOURCE_HA_VISA_491,
  SOURCE_HA_VISA_485,
  SOURCE_CRICOS_HOME,
  ...UNIVERSITY_STATES.map((st) => STATE_MIGRATION_SOURCES[st]),
]

export function getCityBySlug(slug: string): CityRecord | undefined {
  return ALL_CITIES.find((c) => c.slug === slug)
}

export function getCityByName(name: string): CityRecord | undefined {
  const target = name.toLowerCase()
  return ALL_CITIES.find((c) => c.name.toLowerCase() === target)
}

export function getCitiesByState(): {
  state: AustralianState
  labelEn: string
  labelBn: string
  cities: (CityRecord & { universities: UniversityRecord[] })[]
}[] {
  return UNIVERSITY_STATES.map((state) => ({
    state,
    labelEn: STATE_LABELS[state].en,
    labelBn: STATE_LABELS[state].bn,
    cities: ALL_CITIES.filter((c) => c.state === state).map((city) => ({
      ...city,
      universities: getUniversitiesByCity(city.name),
    })),
  })).filter((group) => group.cities.length > 0)
}

export function collectCitySources(): OfficialSource[] {
  return [...CITY_DIRECTORY_SOURCES, ...ALL_CITIES.flatMap((c) => [...c.sources])]
}

export function ensureEveryUniversityCityHasCityRecord(): string[] {
  const missing: string[] = []
  for (const u of ALL_UNIVERSITIES) {
    for (const c of u.cities) {
      if (!getCityByName(c)) missing.push(c)
    }
  }
  return Array.from(new Set(missing))
}
