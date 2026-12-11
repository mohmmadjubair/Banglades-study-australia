export type StudyFieldSlug =
  | 'health-and-nursing'
  | 'engineering'
  | 'ict'
  | 'agriculture-and-environment'
  | 'accounting-and-finance'
  | 'education'
  | 'science'
  | 'social-work-and-community'
  | 'architecture-and-construction'
  | 'law'
  | 'hospitality-and-tourism'
  | 'creative-arts-and-media'
  | 'transport-and-maritime'
  | 'trades-and-technical'

export type StudyFieldMeta = {
  slug: StudyFieldSlug
  en: string
  bn: string
  descriptionEn: string
  descriptionBn: string
}

export const ALL_STUDY_FIELDS: readonly StudyFieldMeta[] = [
  {
    slug: 'health-and-nursing',
    en: 'Health & Nursing',
    bn: 'স্বাস্থ্য ও নার্সিং',
    descriptionEn:
      'Registered nursing, midwifery, medicine, dentistry, pharmacy, physiotherapy, occupational therapy, radiography, optometry, speech pathology, dietetics, and allied health.',
    descriptionBn:
      'রেজিস্টার্ড নার্সিং, মিডওয়াইফারি, মেডিসিন, ডেন্টিস্ট্রি, ফার্মাসি, ফিজিওথেরাপি, অকুপেশনাল থেরাপি, রেডিওগ্রাফি, অপটোমেট্রি, স্পিচ প্যাথলজি ও অ্যালাইড হেলথ।',
  },
  {
    slug: 'engineering',
    en: 'Engineering',
    bn: 'ইঞ্জিনিয়ারিং',
    descriptionEn:
      'Civil, structural, mechanical, electrical, electronics, chemical, mining, biomedical, environmental, aeronautical, and telecommunications engineering.',
    descriptionBn:
      'সিভিল, স্ট্রাকচারাল, মেকানিক্যাল, ইলেকট্রিক্যাল, ইলেকট্রনিক্স, কেমিক্যাল, মাইনিং, বায়োমেডিকেল, এনভায়রনমেন্টাল ও টেলিকমিউনিকেশন ইঞ্জিনিয়ারিং।',
  },
  {
    slug: 'ict',
    en: 'ICT & Data',
    bn: 'আইটি ও ডেটা',
    descriptionEn:
      'Software engineering, computer science, developer and analyst programming, cyber security, business and systems analysis, computer networks, and data science.',
    descriptionBn:
      'সফটওয়্যার ইঞ্জিনিয়ারিং, কম্পিউটার সায়েন্স, প্রোগ্রামিং, সাইবার সিকিউরিটি, বিজনেস ও সিস্টেমস অ্যানালিসিস, নেটওয়ার্ক ও ডেটা সায়েন্স।',
  },
  {
    slug: 'agriculture-and-environment',
    en: 'Agriculture, Veterinary & Environment',
    bn: 'কৃষি, ভেটেরিনারি ও পরিবেশ',
    descriptionEn:
      'Veterinary medicine, agricultural science, agronomy, forestry, environmental science, conservation, aquaculture, and farm management.',
    descriptionBn:
      'ভেটেরিনারি মেডিসিন, এগ্রিকালচারাল সায়েন্স, এগ্রোনমি, ফরেস্ট্রি, এনভায়রনমেন্টাল সায়েন্স, কনজারভেশন ও অ্যাকুয়াকালচার।',
  },
  {
    slug: 'accounting-and-finance',
    en: 'Accounting, Finance & Business',
    bn: 'অ্যাকাউন্টিং, ফিন্যান্স ও বিজনেস',
    descriptionEn:
      'Accounting, external and internal auditing, actuarial science, banking and finance, economics, human resources, marketing, and supply chain management.',
    descriptionBn:
      'অ্যাকাউন্টিং, অডিটিং, অ্যাকচুয়ারিয়াল সায়েন্স, ব্যাংকিং ও ফিন্যান্স, ইকোনমিক্স, এইচআর, মার্কেটিং ও সাপ্লাই চেইন ম্যানেজমেন্ট।',
  },
  {
    slug: 'education',
    en: 'Education & Teaching',
    bn: 'শিক্ষা ও শিক্ষকতা',
    descriptionEn:
      'Early childhood, primary, secondary, special education, TESOL, and higher education teaching pathways.',
    descriptionBn:
      'আর্লি চাইল্ডহুড, প্রাইমারি, সেকেন্ডারি, স্পেশাল এডুকেশন, TESOL ও উচ্চশিক্ষায় শিক্ষকতা।',
  },
  {
    slug: 'science',
    en: 'Natural & Physical Sciences',
    bn: 'প্রাকৃতিক ও ভৌত বিজ্ঞান',
    descriptionEn:
      'Medical laboratory science, chemistry, biotechnology, food science, geology, physics, mathematics, statistics, and biological sciences.',
    descriptionBn:
      'মেডিকেল ল্যাবরেটরি সায়েন্স, কেমিস্ট্রি, বায়োটেকনোলজি, ফুড সায়েন্স, জিওলজি, ফিজিক্স, গণিত, পরিসংখ্যান ও জীববিজ্ঞান।',
  },
  {
    slug: 'social-work-and-community',
    en: 'Social Work, Psychology & Community',
    bn: 'সোশ্যাল ওয়ার্ক, সাইকোলজি ও কমিউনিটি',
    descriptionEn:
      'Social work, psychology, counselling, community and youth work, translating and interpreting, policy analysis, and curatorial studies.',
    descriptionBn:
      'সোশ্যাল ওয়ার্ক, সাইকোলজি, কাউন্সেলিং, কমিউনিটি ও ইয়ুথ ওয়ার্ক, ট্রান্সলেটিং ও ইন্টারপ্রেটিং এবং পাবলিক পলিসি।',
  },
  {
    slug: 'architecture-and-construction',
    en: 'Architecture, Surveying & Construction',
    bn: 'আর্কিটেকচার, সার্ভেয়িং ও কনস্ট্রাকশন',
    descriptionEn:
      'Architecture, landscape architecture, urban and regional planning, surveying, quantity surveying, construction management, and property valuation.',
    descriptionBn:
      'আর্কিটেকচার, ল্যান্ডস্কেপ আর্কিটেকচার, আরবান প্ল্যানিং, সার্ভেয়িং, কোয়ান্টিটি সার্ভেয়িং, কনস্ট্রাকশন ম্যানেজমেন্ট ও ভ্যালুয়েশন।',
  },
  {
    slug: 'law',
    en: 'Law & Legal Services',
    bn: 'আইন ও লিগ্যাল সার্ভিসেস',
    descriptionEn:
      'Solicitors, barristers, intellectual property lawyers, conveyancers, and legal practice pathways.',
    descriptionBn:
      'সলিসিটর, ব্যারিস্টার, ইন্টেলেকচুয়াল প্রপার্টি লইয়ার, কনভেয়্যান্সার ও লিগ্যাল প্র্যাকটিস।',
  },
  {
    slug: 'hospitality-and-tourism',
    en: 'Hospitality, Culinary & Tourism',
    bn: 'হসপিটালিটি, কালিনারি ও ট্যুরিজম',
    descriptionEn:
      'Hotel and hospitality management, commercial cookery, chefs, cooks, bakers, and accommodation managers.',
    descriptionBn:
      'হোটেল ও হসপিটালিটি ম্যানেজমেন্ট, কমার্শিয়াল কুকারি, শেফ, কুক, বেকার ও অ্যাকোমোডেশন ম্যানেজার।',
  },
  {
    slug: 'creative-arts-and-media',
    en: 'Creative Arts, Design & Media',
    bn: 'ক্রিয়েটিভ আর্টস, ডিজাইন ও মিডিয়া',
    descriptionEn:
      'Graphic design, industrial and fashion design, journalism, music, film and television, performing arts, and sports.',
    descriptionBn:
      'গ্রাফিক ডিজাইন, ইন্ডাস্ট্রিয়াল ও ফ্যাশন ডিজাইন, জার্নালিজম, মিউজিক, ফিল্ম ও পারফর্মিং আর্টস।',
  },
  {
    slug: 'transport-and-maritime',
    en: 'Aviation, Maritime & Transport',
    bn: 'এভিয়েশন, মেরিটাইম ও ট্রান্সপোর্ট',
    descriptionEn:
      'Aeroplane and helicopter pilots, air traffic controllers, aircraft maintenance engineers, and maritime ship officers.',
    descriptionBn:
      'পাইলট, এয়ার ট্রাফিক কন্ট্রোলার, এয়ারক্রাফট মেইনটেন্যান্স ইঞ্জিনিয়ার ও মেরিটাইম জাহাজ অফিসার।',
  },
  {
    slug: 'trades-and-technical',
    en: 'Trades & Vocational',
    bn: 'ট্রেডস ও ভোকেশনাল',
    descriptionEn:
      'Licensed trades including electricians, carpenters, plumbers, mechanics, welders, cabinetmakers, and technicians — typically studied through TAFE or CRICOS RTOs.',
    descriptionBn:
      'ইলেকট্রিশিয়ান, কার্পেন্টার, প্লাম্বার, মেকানিক, ওয়েল্ডার ও টেকনিশিয়ান — যা সাধারণত TAFE বা CRICOS RTO-তে পড়ানো হয়।',
  },
]

const FIELD_MAP = new Map<StudyFieldSlug, StudyFieldMeta>(ALL_STUDY_FIELDS.map((f) => [f.slug, f]))

export function getStudyFieldBySlug(slug: string): StudyFieldMeta | undefined {
  return FIELD_MAP.get(slug as StudyFieldSlug)
}

export function getStudyFieldLabel(slug: StudyFieldSlug): { en: string; bn: string } {
  const f = FIELD_MAP.get(slug)
  return f ? { en: f.en, bn: f.bn } : { en: slug, bn: slug }
}
