export const MAIN_NAV = [
  { href: '/universities', en: 'Universities', bn: 'বিশ্ববিদ্যালয়' },
  { href: '/cities', en: 'Cities', bn: 'শহর' },
  { href: '/occupations', en: 'Occupations', bn: 'পেশা' },
  { href: '/courses', en: 'Courses', bn: 'কোর্স' },
  { href: '/services', en: 'Services', bn: 'সেবাসমূহ' },
  { href: '/about', en: 'About', bn: 'আমাদের কথা' },
  { href: '/contact', en: 'Contact', bn: 'যোগাযোগ' },
]

export const FOOTER_SITE_NAV = [
  { href: '/about', en: 'About', bn: 'আমাদের কথা' },
  { href: '/references', en: 'Official references', bn: 'অফিশিয়াল রেফারেন্স' },
  { href: '/contact', en: 'Contact', bn: 'যোগাযোগ' },
]

export const SERVICE_NAV = [
  { href: '/services', en: 'Overview', bn: 'সংক্ষেপে' },
  { href: '/services/universities', en: 'Universities', bn: 'বিশ্ববিদ্যালয়' },
  { href: '/services/visa', en: 'Visa', bn: 'ভিসা' },
  { href: '/services/costs', en: 'Costs', bn: 'খরচ' },
  { href: '/services/timeline', en: 'Timeline', bn: 'সময়সূচি' },
  { href: '/services/updates', en: 'Updates', bn: 'আপডেট' },
]

export function isActive(pathname: string, href: string, exact = false) {
  if (exact || href === '/') return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}
