export const MAIN_NAV = [
  { href: '/about', en: 'About', bn: 'আমাদের কথা' },
  { href: '/services', en: 'Services', bn: 'সেবাসমূহ' },
  { href: '/pricing', en: 'Pricing', bn: 'মূল্য' },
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
