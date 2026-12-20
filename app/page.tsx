import type { Metadata } from 'next'
import { HomePage } from '@/components/home'
import { SITE_URL } from '@/lib/content'

export const metadata: Metadata = {
  title: '觉思集 Lumcog — Light of Cognition',
  description: '多年想过的问题，慢慢集结在这里。公众号「觉思行者」发精要，这里放全文。',
  alternates: { canonical: SITE_URL },
}

export default function Home() {
  return <HomePage lang="zh" />
}
