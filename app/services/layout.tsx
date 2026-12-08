import { ServicesNav } from '@/components/services-nav'

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ServicesNav />
      {children}
    </>
  )
}
