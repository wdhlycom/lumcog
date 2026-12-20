import type { Metadata } from 'next'
import { HomePage } from '@/components/home'
import { SITE_URL } from '@/lib/content'

export const metadata: Metadata = {
  title: 'Lumcog — Light of Cognition',
  description: 'A bilingual digital garden for ideas, books, essays, and conversations. Light of Cognition · 心智启明，集录所思。',
  alternates: { canonical: `${SITE_URL}/en` },
}

export default function HomeEn() {
  return <HomePage lang="en" />
}
