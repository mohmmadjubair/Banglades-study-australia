import { ArrowLink, PageHeader, Container } from '@/components/ui'

export default function NotFound() {
  return (
    <>
      <PageHeader eyebrow="404" title="This page isn't in the guide." intro="It may have moved when the guide was split into pages." />
      <Container>
        <ArrowLink href="/">Back to home</ArrowLink>
      </Container>
    </>
  )
}
