import type { Metadata } from 'next'
import { SegmentPage, segmentMetadata, segmentStaticParams } from '@/components/segment'

type Props = { params: Promise<{ segment: string }> }

export function generateStaticParams() {
  return segmentStaticParams('en')
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { segment } = await params
  return segmentMetadata(segment, 'en')
}

export default async function SegmentRouteEn({ params }: Props) {
  const { segment } = await params
  return <SegmentPage segment={segment} lang="en" />
}
