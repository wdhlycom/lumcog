import type { MetadataRoute } from 'next'
import { BOARDS, SITE_URL, boardHref, getPosts, postHref, type Lang } from '@/lib/content'

export default function sitemap(): MetadataRoute.Sitemap {
  const langs: Lang[] = ['zh', 'en']
  const pages: MetadataRoute.Sitemap = []
  for (const lang of langs) {
    const base = lang === 'en' ? '/en' : ''
    pages.push(
      { url: `${SITE_URL}${base || '/'}`, lastModified: new Date() },
      ...BOARDS.map((board) => ({
        url: `${SITE_URL}${boardHref(board, lang)}`,
        lastModified: new Date(),
      })),
      ...['about', 'archive'].map((path) => ({
        url: `${SITE_URL}${base}/${path}`,
        lastModified: new Date(),
      })),
    )
  }

  const posts: MetadataRoute.Sitemap = []
  for (const lang of langs) {
    posts.push(
      ...getPosts(undefined, lang).map((post) => ({
        url: `${SITE_URL}${postHref(post)}`,
        lastModified: post.date ? new Date(post.date) : new Date(),
      })),
    )
  }

  return [...pages, ...posts]
}
