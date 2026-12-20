import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArticlePage, postMetadata } from '@/components/article'
import { PillarPage, pillarMetadata } from '@/components/pillar'
import { BOARDS, getPostBySlug, getPosts, isBoard, type Lang } from '@/lib/content'

/**
 * 扁平 URL 的单动态段解析：segment 是 board 名 → 支柱页，
 * 是文章 slug → 文章页，否则 404。静态段（about/archive/en）由 Next 优先匹配。
 */
export function segmentStaticParams(lang: Lang) {
  return [
    ...BOARDS.map((board) => ({ segment: board })),
    ...getPosts(undefined, lang).map((post) => ({ segment: post.slug })),
  ]
}

export function segmentMetadata(segment: string, lang: Lang): Metadata {
  if (isBoard(segment)) return pillarMetadata(segment, lang)
  const post = getPostBySlug(segment, lang)
  if (post) return postMetadata(post)
  return { title: lang === 'en' ? 'Not found' : '未找到' }
}

export function SegmentPage({ segment, lang }: { segment: string; lang: Lang }) {
  if (isBoard(segment)) return <PillarPage board={segment} lang={lang} />
  const post = getPostBySlug(segment, lang)
  if (post) return <ArticlePage post={post} />
  notFound()
}
