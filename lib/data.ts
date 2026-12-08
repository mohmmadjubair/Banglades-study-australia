export const SNAPSHOT_DATE = '8 December 2026'
export const BDT_PER_AUD = 79

export type University = {
  name: string
  city: string
  state: string
  scholarship: number
  scholarshipLabel: string
  detail: string
  tuition: string
  fields: string[]
  courses: string
  source: string
  sourceName: string
}

export const CITIES = ['Melbourne', 'Sydney', 'Brisbane', 'Gold Coast', 'Canberra', 'Regional']
export const FIELDS = ['IT & Data', 'Business', 'Engineering', 'Health & Nursing', 'Accounting']

export const UNIVERSITIES: University[] = [
  {
    name: 'RMIT University',
    city: 'Melbourne',
    state: 'VIC',
    scholarship: 20,
    scholarshipLabel: '20% Future Leaders — for Bangladesh',
    detail:
      'Citizens of Bangladesh, India, Sri Lanka, Bhutan, Nepal or Pakistan with a Bachelor or Master by coursework offer from 2026. No separate application.',
    tuition: 'A$38,000–49,000 / yr',
    fields: ['IT & Data', 'Business', 'Engineering', 'Accounting'],
    courses: 'IT, Engineering, Business, Design, Media',
    source: 'https://www.rmit.edu.au/scholarships/international-scholarships/future-leaders-scholarship',
    sourceName: 'RMIT official',
  },
  {
    name: 'University of Queensland',
    city: 'Brisbane',
    state: 'QLD',
    scholarship: 25,
    scholarshipLabel: '25% International Excellence',
    detail:
      'High-achieving international students, UG & PG coursework, full duration. Automatically assessed with your application.',
    tuition: 'A$41,000–55,000 / yr',
    fields: ['IT & Data', 'Business', 'Engineering', 'Health & Nursing', 'Accounting'],
    courses: 'Data Science, Business, Engineering, Health',
    source: 'https://scholarships.uq.edu.au/scholarship/uq-international-excellence-scholarship',
    sourceName: 'UQ official',
  },
  {
    name: 'University of Sydney',
    city: 'Sydney',
    state: 'NSW',
    scholarship: 20,
    scholarshipLabel: '20% Sydney International Student Award — Bangladesh eligible',
    detail:
      'Bangladesh is a listed country. Plus 100% Academic Excellence Scholarship (~20/yr worldwide, separate application). BSc fee 2027: A$59,100–63,600/yr.',
    tuition: 'A$50,000–63,600 / yr',
    fields: ['IT & Data', 'Business', 'Engineering', 'Health & Nursing'],
    courses: 'Science, Commerce, Engineering, Health',
    source: 'https://www.pickmyuni.com/university/the-university-of-sydney-main-10932/scholarships',
    sourceName: 'Scholarship summary',
  },
  {
    name: 'Monash University',
    city: 'Melbourne',
    state: 'VIC',
    scholarship: 100,
    scholarshipLabel: 'A$15,000/yr Merit · Up to 100% Leadership',
    detail:
      'International Merit: A$15,000/yr (a fixed amount, not a %). Leadership: 100% tuition (4/yr). 2027 Study Grants: A$5,000 / 10,000 / 15,000 one-off for new students from Bangladesh & South Asia.',
    tuition: 'A$42,000–55,000 / yr',
    fields: ['IT & Data', 'Business', 'Engineering', 'Health & Nursing', 'Accounting'],
    courses: 'IT, Pharmacy, Business, Engineering',
    source: 'https://amet.com.au/scholarships/',
    sourceName: 'Checked vs official pages',
  },
  {
    name: 'Deakin University',
    city: 'Melbourne',
    state: 'VIC',
    scholarship: 25,
    scholarshipLabel: '20–25% South Asia Merit + up to 100% VC',
    detail:
      "South Asia: 20% at WAM 70–74.9, 25% at 75+. Excellence 25%. Vice-Chancellor's 50% or 100% (separate application, 85%+).",
    tuition: 'A$34,000–44,000 / yr',
    fields: ['IT & Data', 'Business', 'Health & Nursing', 'Engineering'],
    courses: 'IT, Nursing, Business, Engineering',
    source: 'https://navigator.deakin.edu.au/top-scholarships-for-international-students-in-australia/',
    sourceName: 'Deakin official',
  },
  {
    name: 'La Trobe University',
    city: 'Melbourne',
    state: 'VIC',
    scholarship: 25,
    scholarshipLabel: '20–25% High Achiever — automatic',
    detail: 'WAM 60–74.9 = 20%, WAM 75+ = 25%, for full duration, 2026/27 intakes. Also Sydney campus.',
    tuition: 'A$33,000–43,000 / yr',
    fields: ['IT & Data', 'Business', 'Health & Nursing', 'Accounting'],
    courses: 'IT, Business, Nursing, Accounting',
    source: 'https://www.latrobe.edu.au/study/scholarships/other/la-trobe-high-achiever-scholarship',
    sourceName: 'La Trobe official',
  },
  {
    name: 'Griffith University',
    city: 'Gold Coast',
    state: 'QLD',
    scholarship: 20,
    scholarshipLabel: '20% Academic Merit + 50% VC',
    detail:
      "Academic Merit 20% (GPA 4.5/7+, no separate application, 2026/27). Vice-Chancellor's 50% for exceptional students (application required).",
    tuition: 'A$33,000–42,000 / yr',
    fields: ['IT & Data', 'Business', 'Health & Nursing', 'Engineering'],
    courses: 'IT, Business, Nursing, Engineering',
    source:
      'https://www.griffith.edu.au/international/scholarships-finance/scholarships/international-academic-merit-scholarship',
    sourceName: 'Griffith official',
  },
  {
    name: 'CQUniversity',
    city: 'Regional',
    state: 'QLD / VIC / NSW',
    scholarship: 25,
    scholarshipLabel: '15–25% International Merit — 25% at regional campuses',
    detail:
      '15–25% based on prior results / English. 25% at regional campuses like Rockhampton & Cairns — also helps regional 485 pathway.',
    tuition: 'A$25,000–35,000 / yr',
    fields: ['IT & Data', 'Business', 'Engineering', 'Health & Nursing'],
    courses: 'IT, Business, Engineering, Nursing',
    source:
      'https://www.cqu.edu.au/study/prepare/scholarships/find-a-scholarship/745776/international-merit-scholarship',
    sourceName: 'CQU official',
  },
  {
    name: 'Western Sydney University',
    city: 'Sydney',
    state: 'NSW',
    scholarship: 50,
    scholarshipLabel: 'Up to 50% VC Academic Excellence',
    detail:
      '50% tuition (UG up to 3 yrs, PG up to 2 yrs) for high achievers — ATAR 90 equiv. for UG. Other awards A$3,000–6,000/yr also available.',
    tuition: 'A$29,000–40,000 / yr',
    fields: ['IT & Data', 'Business', 'Engineering', 'Health & Nursing'],
    courses: 'IT, Business, Engineering, Nursing',
    source:
      'https://www.westernsydney.edu.au/international/applying/fees-and-costs/scholarships/sdg-international-undergraduate-scholarship',
    sourceName: 'WSU official',
  },
  {
    name: 'University of Melbourne',
    city: 'Melbourne',
    state: 'VIC',
    scholarship: 20,
    scholarshipLabel: '20% International Undergraduate (from 2027)',
    detail:
      'Bangladesh qualifies (GDP test). 20% fee remission for full duration for awards from 2027; 25% for earlier awards. Automatic with unconditional offer, Bachelor only.',
    tuition: 'A$45,000–58,000 / yr',
    fields: ['IT & Data', 'Business', 'Engineering', 'Accounting'],
    courses: 'Commerce, Science, Design, Engineering',
    source: 'https://mirrorprep.com/scholarships/australia/melbourne-ug',
    sourceName: 'Verified vs official page',
  },
  {
    name: 'Australian National University',
    city: 'Canberra',
    state: 'ACT',
    scholarship: 50,
    scholarshipLabel: "25% or 50% Chancellor's International",
    detail:
      '25% or 50% tuition for full degree, automatically considered. Achievement Award also 20% / 25% / 50% tiers. Canberra = Category 2 regional benefits.',
    tuition: 'A$42,000–53,000 / yr',
    fields: ['IT & Data', 'Business', 'Engineering', 'Accounting'],
    courses: 'Computing, Business, Engineering, Law',
    source: 'https://amet.com.au/go8/',
    sourceName: 'Checked vs official pages',
  },
  {
    name: 'Federation University',
    city: 'Regional',
    state: 'VIC',
    scholarship: 25,
    scholarshipLabel: '25% Merit + 50% VC Award for South Asia',
    detail:
      'Merit 25% at 75%+ average (2027). VC Award 50% for South Asia citizens offshore with 90%+ (interview if shortlisted). Lower regional living costs.',
    tuition: 'A$26,000–36,000 / yr',
    fields: ['IT & Data', 'Business', 'Engineering', 'Health & Nursing'],
    courses: 'IT, Engineering, Nursing, Business',
    source: 'https://amet.com.au/scholarships/',
    sourceName: 'Checked vs official pages',
  },
]

export const KEY_FIGURES = [
  {
    value: 'A$29,710',
    en: 'Living cost you must evidence for 12 months — student only, since 10 May 2024',
    bn: '১২ মাসের জীবনযাত্রার খরচ যা দেখাতে হবে — শুধু শিক্ষার্থী, ১০ মে ২০২৪ থেকে',
  },
  {
    value: 'Level 3',
    en: 'Bangladesh Evidence Level from 8 Jan 2026 — full financial + English evidence now expected',
    bn: '৮ জানুয়ারি ২০২৬ থেকে বাংলাদেশের এভিডেন্স লেভেল — পূর্ণ আর্থিক ও ইংরেজি প্রমাণ লাগবে',
  },
  {
    value: '48 hrs',
    en: 'Work per fortnight while your course is in session; unlimited in scheduled breaks',
    bn: 'কোর্স চলাকালীন প্রতি দুই সপ্তাহে কাজের সীমা; নির্ধারিত ছুটিতে সীমাহীন',
  },
  {
    value: '2–3 yrs',
    en: 'Post-study work (485): 2 yrs Bachelor / Master coursework, 3 yrs research Master / PhD',
    bn: 'পড়াশোনার পর কাজ (৪৮৫): ব্যাচেলর/মাস্টার্স কোর্সওয়ার্কে ২ বছর, রিসার্চে ৩ বছর',
  },
]

export const LEVEL3_SOURCES = [
  {
    label: 'The Business Standard',
    href: 'https://www.tbsnews.net/bangladesh/australia-shifts-bangladesh-india-nepal-and-bhutan-highest-risk-category-student-visa',
  },
  {
    label: 'Educli / DHA data summary',
    href: 'https://www.educli.com/resources/australia-is-rejecting-students-at-record-rates/',
  },
  {
    label: 'Dhaka Stream',
    href: 'https://www.dhakastream.net/bangladesh/australia-downgrades-student-visa-evidentiary-level-bangladesh-l-3-higher-risk-189639',
  },
]

export const VISA_FUNDS: { item: string; amount: string; note?: boolean }[] = [
  { item: 'Living — you', amount: '29,710' },
  { item: 'Living — partner (if included)', amount: '10,394' },
  { item: 'Living — each child', amount: '4,449' },
  { item: 'Schooling — each school-age child', amount: '13,502' },
  { item: 'Travel — applying outside Australia', amount: '2,000 / person' },
  { item: 'Course fees', amount: 'First 12 months on CoE, minus deposit' },
  { item: 'Alternative: parent / partner income', amount: '87,856 (102,500 with family)', note: true },
]

export const CHECKLIST = [
  'Passport + HSC / Bachelor transcripts & certificates (certified, verified)',
  'English test — IELTS / PTE / TOEFL at the score your course requires (commonly IELTS 6.5, no band < 6.0 for Masters)',
  'Bank statements / FDR / education loan showing genuine access to funds — expect manual verification at Level 3',
  'Sponsor income & tax documents, relationship evidence',
  'Genuine Student answers — course choice, provider choice, benefit, ties & future plans',
  'CoE, OSHC policy, health & character documents if requested',
]

export const TIMELINE = [
  {
    when: 'Months 1–2',
    title: 'Shortlist & English',
    body: 'Pick 3–4 universities using the finder, book IELTS/PTE, gather HSC/Bachelor documents and get them certified.',
  },
  {
    when: 'Months 3–4',
    title: 'Apply',
    body: 'Apply direct or via the university portal. Most 20–25% scholarships are automatic with your offer — check the offer letter shows the discount.',
  },
  {
    when: 'Months 5–6',
    title: 'Offer & finances',
    body: 'Accept offer, arrange funds/loan with a clear paper trail, pay deposit, receive CoE, buy OSHC.',
  },
  {
    when: 'Month 7',
    title: 'Lodge visa',
    body: 'Complete Genuine Student answers carefully, attach full Level 3 evidence, lodge Subclass 500. Allow 3–8 weeks.',
  },
  {
    when: 'Months 8–10',
    title: 'Prepare',
    body: 'Book flights after grant (not before), arrange housing, join Bangladeshi student groups in your city, set up TFN & bank on arrival.',
  },
  {
    when: 'Arrival',
    title: 'Settle & protect your visa',
    body: 'Enrol, attend orientation, keep work ≤48 hrs/fortnight in session, keep address updated, maintain OSHC & course progress.',
  },
]

export const UPDATES = [
  {
    date: '8 Jan 2026',
    tag: 'Visa risk',
    title: 'Bangladesh moved to Evidence Level 3',
    body: 'From Level 1 straight to Level 3. Full financial + English evidence, manual bank verification, 3–8 week processing expected.',
    href: 'https://www.tbsnews.net/bangladesh/australia-shifts-bangladesh-india-nepal-and-bhutan-highest-risk-category-student-visa',
  },
  {
    date: '14 Nov 2025',
    tag: 'Processing',
    title: 'Ministerial Direction No. 115',
    body: 'Offshore Subclass 500 applications are now prioritised by provider tier. A lower-priority provider can mean a slower decision even with perfect documents.',
    href: 'https://www.migrationstar.com.au/student-visa-subclass-500',
  },
  {
    date: '30 Sep 2025',
    tag: 'Context',
    title: 'Bangladesh had just been promoted to Level 1',
    body: 'The September 2025 update put Bangladesh at Level 1 — which is why the January reversal was so abrupt. Levels can change out-of-cycle, without a public announcement.',
    href: 'https://www.idp.com/australia/study-to-migrate/student-visa-assessment-levels-australia/',
  },
  {
    date: '10 May 2024',
    tag: 'Money',
    title: 'Living-cost figure rose to A$29,710',
    body: 'Up from A$24,505. This is the figure still used for evidence in Dec 2026, plus A$10,394 for a partner and A$4,449 per child.',
    href: 'https://magpieconsultants.com.au/student-visa-financial-requirements-australia-how-much-evidence/',
  },
]

export const STUDY_FAQ = [
  {
    q: 'Can I get a 100% scholarship from Bangladesh?',
    a: 'Rarely, and competitively: Monash Leadership (4/yr, 100% tuition), Sydney Academic Excellence (~20/yr, 100% tuition), Deakin VC (50% or 100%), plus Australia Awards for Masters (government, country round). For most students, plan around a 20–25% automatic discount and budget the rest.',
  },
  {
    q: 'Does Level 3 mean my visa will be refused?',
    a: "No. It means more evidence is checked. Bangladesh's grant rate was ~92.4% (Sep–Nov 2025, primary applicants) before the change. A complete, consistent, well-explained application is now essential.",
  },
  {
    q: 'Can I work and pay my tuition from part-time work?',
    a: 'You can work 48 hrs/fortnight in session, but tuition must be evidenced upfront without relying on future earnings. Treat work income as help with living costs, not as your tuition plan.',
  },
  {
    q: 'Which city is cheapest?',
    a: 'Regional cities and Adelaide/Brisbane are usually cheaper than Sydney/Melbourne, and regional study can lead to a second 485 visa (extra 1–2 years). Weigh rent + job availability + your course, not rent alone.',
  },
]
