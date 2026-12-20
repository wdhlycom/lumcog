import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { marked } from 'marked'

export type Lang = 'zh' | 'en'

const CONTENT_DIR: Record<Lang, string> = {
  zh: path.join(process.cwd(), 'content'),
  en: path.join(process.cwd(), 'content-en'),
}

export const BOARDS = ['seeds', 'notes', 'essays', 'nonsense', 'dialogues', 'curated'] as const
export type Board = (typeof BOARDS)[number]

/** 全站唯一主域名：canonical / sitemap / robots 都从这里取。 */
export const SITE_URL = 'https://www.lumcog.com'

export function isBoard(segment: string): segment is Board {
  return (BOARDS as readonly string[]).includes(segment)
}

/**
 * 扁平 URL：文章 /<slug>（英文 /en/<slug>），支柱页 /<board>（英文 /en/<board>）。
 * 所有内链都经这两个函数生成，不要再手拼路径。
 */
export function postHref(post: Pick<Post, 'slug' | 'lang'>): string {
  return post.lang === 'en' ? `/en/${post.slug}` : `/${post.slug}`
}

export function boardHref(board: Board, lang: Lang = 'zh'): string {
  return lang === 'en' ? `/en/${board}` : `/${board}`
}

/** slug 不能占用的词：board 名与静态路由。 */
const RESERVED_SLUGS = new Set<string>([...BOARDS, 'about', 'archive', 'en', 'post'])

/**
 * 扁平 URL 的前提：同语言内 slug 全站唯一、且不与保留词撞名。
 * 构建期（getPosts 被调用时）校验，出问题直接抛错并指出文件。
 */
function validateSlugs(lang: Lang): void {
  const seen = new Map<string, string>()
  for (const board of BOARDS) {
    const dir = path.join(CONTENT_DIR[lang], board)
    if (!fs.existsSync(dir)) continue
    for (const file of fs.readdirSync(dir)) {
      if (!file.endsWith('.md') || file.startsWith('_')) continue
      const slug = file.replace(/\.md$/i, '')
      const where = `${lang === 'en' ? 'content-en' : 'content'}/${board}/${file}`
      if (RESERVED_SLUGS.has(slug)) {
        throw new Error(
          `[lumcog] slug "${slug}" 是保留词（board 名或静态路由），不能用作文章 slug。请改名：${where}`,
        )
      }
      const prev = seen.get(slug)
      if (prev) {
        throw new Error(
          `[lumcog] slug "${slug}" 在 ${lang} 站内重复，扁平 URL 会撞车：${prev} 与 ${where}。请改其中一个文件名。`,
        )
      }
      seen.set(slug, where)
    }
  }
}

export type Post = {
  lang: Lang
  board: Board
  slug: string
  title: string
  subtitle: string
  titleEn: string
  subtitleEn: string
  date: string
  dateLabel: string
  summary: string
  lead: string
  series: string
  cover: string
  tags: string[]
  status: 'draft' | 'published'
  html: string
  readingMinutes: number
}

function isoDate(value: unknown): string {
  const d = value instanceof Date ? value : new Date(String(value ?? ''))
  if (Number.isNaN(d.getTime())) return ''
  return d.toISOString().slice(0, 10)
}

function textLength(text: string, lang: Lang): number {
  const plain = text
    .replace(/```[\s\S]*?```/g, '')
    .replace(/[#>*`\-[\]()!]/g, '')
    .replace(/\s+/g, '')
  // 英文按词数估算阅读时长，中文按字符数。
  if (lang === 'en') return plain.split(/\s+/).filter(Boolean).length
  return plain.length
}

function readBoard(board: Board, lang: Lang): Post[] {
  const dir = path.join(CONTENT_DIR[lang], board)
  if (!fs.existsSync(dir)) return []

  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.md') && !file.startsWith('_'))
    .map((file) => {
      const raw = fs.readFileSync(path.join(dir, file), 'utf8')
      const { data, content } = matter(raw)
      const date = isoDate(data.date)
      const [year = '', month = '', day = ''] = date.split('-')

      return {
        lang,
        board,
        slug: file.replace(/\.md$/i, ''),
        title: String(data.title ?? '无标题'),
        subtitle: String(data.subtitle ?? ''),
        titleEn: String(data.title_en ?? ''),
        subtitleEn: String(data.subtitle_en ?? ''),
        date,
        dateLabel: date ? `${year}.${month}.${day}` : '',
        summary: String(data.summary ?? ''),
        lead: String(data.lead ?? ''),
        series: String(data.series ?? ''),
        cover: String(data.cover ?? ''),
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        status: data.status === 'published' ? 'published' : 'draft',
        html: marked.parse(content) as string,
        readingMinutes: Math.max(1, Math.round(textLength(content, lang) / (lang === 'en' ? 200 : 400))),
      } satisfies Post
    })
}

/** 本地开发时会连草稿一起显示，正式构建时只显示已发布的内容。 */
export function showDrafts(): boolean {
  return process.env.NODE_ENV !== 'production'
}

export function getPosts(board?: Board, lang: Lang = 'zh'): Post[] {
  validateSlugs(lang)
  const list = board ? readBoard(board, lang) : BOARDS.flatMap((boardKey) => readBoard(boardKey, lang))
  return list
    .filter((post) => showDrafts() || post.status === 'published')
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
}

export function getPost(board: string, slug: string, lang: Lang = 'zh'): Post | null {
  if (!BOARDS.includes(board as Board)) return null
  return getPosts(board as Board, lang).find((post) => post.slug === slug) ?? null
}

export function getBoardCount(board: Board, lang: Lang = 'zh'): number {
  return getPosts(board, lang).length
}

/**
 * 只有当文章属于同一个 `series`（主题相近的多篇）时，才在文末出现「上一篇 / 下一篇」。
 * 单篇（没写 series）不与任何文章互链——不同主题、不同栏目不该被串成上下篇。
 * 顺序按日期由早到晚，同日按文件名。
 */
export function getAdjacentPosts(post: Post): { prev: Post | null; next: Post | null } {
  if (!post.series) return { prev: null, next: null }

  const pool = getPosts(post.board, post.lang)
    .filter((item) => item.series === post.series)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1
      return a.slug.localeCompare(b.slug)
    })

  const index = pool.findIndex((item) => item.slug === post.slug)
  if (index < 0) return { prev: null, next: null }
  return {
    prev: index > 0 ? pool[index - 1] : null,
    next: index < pool.length - 1 ? pool[index + 1] : null,
  }
}

/** 文末相关文章：同系列优先，其次同标签，再同栏目，取 3 篇。 */
export function getRelatedPosts(post: Post, limit = 3): Post[] {
  const pool = getPosts(undefined, post.lang).filter(
    (item) => !(item.board === post.board && item.slug === post.slug),
  )
  const score = (item: Post) =>
    (post.series && item.series === post.series ? 4 : 0) +
    item.tags.filter((tag) => post.tags.includes(tag)).length * 2 +
    (item.board === post.board ? 1 : 0)
  return pool
    .map((item) => ({ item, score: score(item) }))
    .filter(({ score: value }) => value > 0)
    .sort((a, b) => b.score - a.score || (a.item.date < b.item.date ? 1 : -1))
    .slice(0, limit)
    .map(({ item }) => item)
}

/** 扁平 URL 下按 slug 全站找文章（slug 已校验唯一）。 */
export function getPostBySlug(slug: string, lang: Lang = 'zh'): Post | null {
  return getPosts(undefined, lang).find((post) => post.slug === slug) ?? null
}

/** 支柱页导读：content/<board>/_index.md（下划线开头，不会被当成文章）。 */
export type BoardIntro = {
  description: string
  featured: string[]
  html: string
}

export function getBoardIntro(board: Board, lang: Lang = 'zh'): BoardIntro | null {
  const file = path.join(CONTENT_DIR[lang], board, '_index.md')
  if (!fs.existsSync(file)) return null
  const { data, content } = matter(fs.readFileSync(file, 'utf8'))
  return {
    description: String(data.description ?? ''),
    featured: Array.isArray(data.featured) ? data.featured.map(String) : [],
    html: marked.parse(content) as string,
  }
}

/** 支柱页「先读这几篇」：按 _index.md 里 featured 的顺序，跳过本语言不存在的 slug。 */
export function getFeaturedPosts(board: Board, lang: Lang = 'zh'): Post[] {
  const intro = getBoardIntro(board, lang)
  if (!intro) return []
  const pool = getPosts(board, lang)
  return intro.featured
    .map((slug) => pool.find((post) => post.slug === slug))
    .filter((post): post is Post => Boolean(post))
}

/** series 主题分组（>=2 篇才成组），组内按日期由早到晚（阅读顺序），组间按最新一篇倒序。 */
export function getSeriesGroups(posts: Post[]): { series: string; posts: Post[] }[] {
  const map = new Map<string, Post[]>()
  for (const post of posts) {
    if (!post.series) continue
    const list = map.get(post.series) ?? []
    list.push(post)
    map.set(post.series, list)
  }
  return [...map.entries()]
    .filter(([, list]) => list.length >= 2)
    .map(([series, list]) => ({
      series,
      posts: [...list].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)),
    }))
    .sort((a, b) => {
      const latestA = a.posts[a.posts.length - 1]?.date ?? ''
      const latestB = b.posts[b.posts.length - 1]?.date ?? ''
      return latestA < latestB ? 1 : latestA > latestB ? -1 : 0
    })
}
