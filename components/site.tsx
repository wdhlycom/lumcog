import Link from 'next/link'
import { BookOpen, Feather, Gem, MessageCircle, Sparkles } from 'lucide-react'
import { LanguageToggle, ThemeToggle } from './site-controls'
import { boardHref, postHref, type Board, type Lang, type Post } from '@/lib/content'

// 界面文案：中文站用 zh，英文站用 en。正文内容由内容层按 lang 提供。
// 铁律：zh 只写中文，en 只写英文，绝不中英并排。
export const UI = {
  zh: {
    aboutNav: '关于',
    home: '返回首页',
    backHome: '返回首页',
    chambersTitle: '六间思维室',
    chambersRange: '01 — 06',
    recentTitle: '最近更新',
    viewAll: '查看全部 →',
    empty: '这一间还空着，慢慢来。',
    draft: '草稿 · 仅在本地可见',
    minutes: (n: number) => `约 ${n} 分钟`,
    leadTag: '导读',
    seriesNav: (s: string) => `同一主题 · ${s}`,
    columnNav: '本栏目其它文章',
    prevLabel: '上一篇',
    nextLabel: '下一篇',
    navLabel: '同一主题的上下篇',
    joinTitle: '加入讨论',
    joinDesc: '评论区即将开放。想聊聊，扫页脚二维码加行者微信，或去公众号「觉思行者」留言。',
    share: '分享',
    copyLink: '复制链接',
    copied: '已复制',
    heroTag: 'A living index of thought',
    heroZh: '觉思集',
    heroSub: 'Light of Cognition',
    heroLine: '心智启明，集录所思',
    heroDesc: '多年想过的问题，慢慢集结在这里。公众号「觉思行者」发精要，这里放全文。',
    footerMid: 'Light of Cognition · 心智启明',
    boardCount: (n: number) => `共 ${n} 篇`,
    postsLabel: '篇',
    navEssays: '长文',
    navSeeds: '随想',
    navNotes: '读思',
    navAll: '全部',
    featuredLabel: '本期主打',
    startHere: '第一次来，先读这三篇',
    chambersCta: '六间思维室',
    seriesTitle: '主题线',
    starNote: '六间思维室，是六颗星。星的大小随篇数生长。',
    latestLabel: '最新',
    unlit: '尚未点亮 · 来提问',
    startReading: '先读这几篇',
    bySeries: '按主题读',
    allInChamber: '全部文章',
    otherChambers: '其他思维室',
    keepReading: '接着读',
  },
  en: {
    aboutNav: 'About',
    home: 'Home',
    backHome: 'Back to home',
    chambersTitle: 'Six chambers',
    chambersRange: '01 — 06',
    recentTitle: 'Recent updates',
    viewAll: 'View all →',
    empty: 'This chamber is still empty. Posts will appear here once they are added.',
    draft: 'Draft · local only',
    minutes: (n: number) => `~ ${n} min read`,
    leadTag: 'Lead',
    seriesNav: (s: string) => `Same series · ${s}`,
    columnNav: 'More in this chamber',
    prevLabel: 'Previous',
    nextLabel: 'Next',
    navLabel: 'More from the same series',
    joinTitle: 'Join the conversation',
    joinDesc: 'Essence versions are posted on the WeChat account 觉思行者 (ID: www-lumcog-com); the full text lives here.',
    share: 'Share',
    copyLink: 'Copy link',
    copied: 'Copied',
    heroTag: 'A living index of thought',
    heroZh: 'Lumcog',
    heroSub: 'Light of Cognition',
    heroLine: 'Where thought is gathered and kept',
    heroDesc: 'A digital garden for ideas, books, essays, and conversations.',
    footerMid: 'Light of Cognition',
    boardCount: (n: number) => `${n} posts`,
    postsLabel: 'posts',
    navEssays: 'Essays',
    navSeeds: 'Seeds',
    navNotes: 'Notes',
    navAll: 'All',
    featuredLabel: 'Featured',
    startHere: 'New here? Start with these three',
    chambersCta: 'Six chambers',
    seriesTitle: 'Threads',
    starNote: 'Six chambers, six stars. Each star grows with its posts.',
    latestLabel: 'Latest',
    unlit: 'Not lit yet — ask a question',
    startReading: 'Start here',
    bySeries: 'Read by thread',
    allInChamber: 'All posts',
    otherChambers: 'Other chambers',
    keepReading: 'Keep reading',
  },
} as const

export type Chamber = {
  key?: Board
  href: string
  zh: string
  en: string
  desc: string
  descEn: string
  icon: typeof Feather
  tone: 'pink' | 'cyan' | 'gold'
}

export const chambers: Chamber[] = [
  { key: 'seeds', href: '/seeds', zh: '随想', en: 'Seeds', desc: '一闪而过的念头，也值得被留下。', descEn: 'A fleeting thought, worth keeping.', icon: Feather, tone: 'pink' },
  { key: 'notes', href: '/notes', zh: '读思', en: 'Notes', desc: '与书相遇，在页边写下回声。', descEn: 'Meeting books, writing echoes in the margin.', icon: BookOpen, tone: 'cyan' },
  { key: 'essays', href: '/essays', zh: '长文', en: 'Essays', desc: '把一个问题想得更远一些。', descEn: 'Thinking one question a little further.', icon: Sparkles, tone: 'gold' },
  { key: 'nonsense', href: '/nonsense', zh: '胡说', en: 'Nonsense', desc: '我的原创观点，杂七杂八，不装严肃。', descEn: 'My own opinions, all over the map, no pretense of seriousness.', icon: MessageCircle, tone: 'cyan' },
  { key: 'dialogues', href: '/dialogues', zh: '问答', en: 'Dialogues', desc: '从对话中提炼真正的问题。', descEn: 'Distilling real questions from dialogue.', icon: MessageCircle, tone: 'cyan' },
  { key: 'curated', href: '/curated', zh: '拾遗', en: 'Curated', desc: '发现、概括，并加入自己的注脚。', descEn: 'Found, summarized, annotated with your own footnote.', icon: Gem, tone: 'pink' },
]

export const TONE_COLOR: Record<Chamber['tone'], string> = {
  pink: 'var(--tone-pink)',
  cyan: 'var(--tone-cyan)',
  gold: 'var(--tone-gold)',
}

export function BoardLabel({ board, lang = 'zh' }: { board: Board; lang?: Lang }) {
  const item = chambers.find((chamber) => chamber.key === board)
  if (!item) return <>{board}</>
  return <>{lang === 'en' ? item.en : item.zh}</>
}

export function Header({ lang = 'zh' }: { lang?: Lang }) {
  const ui = UI[lang]
  const base = lang === 'en' ? '/en' : ''
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
      <Link href={base || '/'} className="group flex items-center gap-3" aria-label="Lumcog home">
        <img src="/images/logo.png" alt="觉思集" className="size-9 object-contain drop-shadow-[0_0_12px_rgba(255,209,102,.28)]" />
        <span>
          <span className="font-cjk text-lg font-semibold tracking-[.18em]">{lang === 'en' ? 'LUMCOG' : '觉思集'}</span>
          {lang === 'zh' ? (
            <span className="ml-2 font-display text-xs tracking-[.25em] text-muted-foreground">LUMCOG</span>
          ) : null}
        </span>
      </Link>
      <nav className="flex items-center gap-1 sm:gap-2" aria-label="Site">
        <Link href={boardHref('essays', lang)} className="rounded-full px-2 py-2 text-sm text-muted-foreground hover:text-foreground sm:px-3">{ui.navEssays}</Link>
        <Link href={boardHref('seeds', lang)} className="hidden rounded-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground md:block">{ui.navSeeds}</Link>
        <Link href={boardHref('notes', lang)} className="hidden rounded-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground md:block">{ui.navNotes}</Link>
        <Link href={`${base}/archive`} className="rounded-full px-2 py-2 text-sm text-muted-foreground hover:text-foreground sm:px-3">{ui.navAll}</Link>
        <Link href={`${base}/about`} className="hidden rounded-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground sm:block">{ui.aboutNav}</Link>
        <LanguageToggle />
        <ThemeToggle />
      </nav>
    </header>
  )
}

export function PostList({ posts, lang = 'zh' }: { posts: Post[]; lang?: Lang }) {
  const ui = UI[lang]
  if (posts.length === 0) {
    return <p className="border-b border-border/70 py-10 text-sm text-muted-foreground">{ui.empty}</p>
  }
  return (
    <div className="flex flex-col">
      {posts.map((post) => (
        <Link
          key={`${post.board}/${post.slug}`}
          href={postHref(post)}
          className="group grid gap-2 border-b border-border/70 py-5 sm:grid-cols-[9rem_7rem_1fr] sm:items-baseline"
        >
          <time className="font-display text-xs tracking-wider text-muted-foreground">{post.dateLabel}</time>
          <span className="font-display text-xs uppercase tracking-widest text-primary">
            <BoardLabel board={post.board} lang={lang} />
          </span>
          <span>
            <span className="font-cjk text-lg leading-8 transition-colors group-hover:text-primary">{post.title}</span>
            {post.status === 'draft' ? (
              <span className="ml-2 rounded-full border border-[var(--tone-pink)] px-2 py-0.5 align-middle font-display text-[10px] uppercase tracking-widest text-[var(--tone-pink)]">{ui.draft}</span>
            ) : null}
            {post.summary ? <span className="mt-1 block text-sm leading-6 text-muted-foreground">{post.summary}</span> : null}
          </span>
        </Link>
      ))}
    </div>
  )
}

export function RecentUpdates({ posts, lang = 'zh' }: { posts: Post[]; lang?: Lang }) {
  const ui = UI[lang]
  const base = lang === 'en' ? '/en' : ''
  return (
    <section className="mx-auto max-w-6xl px-6 pb-20 pt-24" aria-labelledby="updates-title">
      <div className="mb-8 flex items-end justify-between border-b border-border pb-4">
        <div>
          <p className="font-display text-xs uppercase tracking-[.3em] text-primary">Field notes</p>
          <h2 id="updates-title" className="mt-2 font-cjk text-2xl font-semibold">{ui.recentTitle}</h2>
        </div>
        {posts.length > 0 ? (
          <Link href={`${base}/archive`} className="text-sm text-primary hover:underline">{ui.viewAll}</Link>
        ) : null}
      </div>
      <PostList posts={posts} lang={lang} />
    </section>
  )
}

export function Footer({ lang = 'zh' }: { lang?: Lang }) {
  const ui = UI[lang]
  const base = lang === 'en' ? '/en' : ''
  return (
    <footer className="border-t border-border/70 px-6 py-8">
      <nav className="mx-auto mb-6 flex max-w-6xl flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground" aria-label="Chambers">
        {chambers.map((chamber) =>
          chamber.key ? (
            <Link key={chamber.key} href={boardHref(chamber.key, lang)} className="hover:text-primary">
              {lang === 'en' ? chamber.en : chamber.zh}
            </Link>
          ) : null,
        )}
        <Link href={`${base}/archive`} className="hover:text-primary">{ui.navAll}</Link>
        <Link href={`${base}/about`} className="hover:text-primary">{ui.aboutNav}</Link>
      </nav>
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 text-xs text-muted-foreground sm:flex-row">
        <span className="font-display tracking-widest">{lang === 'en' ? 'LUMCOG' : '觉思集 LUMCOG'}</span>
        {lang === 'en' ? (
          <span>{ui.footerMid}</span>
        ) : (
          <span className="flex items-center gap-3">
            <img src="/images/wechat-qr.jpg" alt="行者微信二维码" className="size-14 rounded-md border border-border bg-white object-cover" />
            <span>行者微信 · 公众号「觉思行者」ID www-lumcog-com</span>
          </span>
        )}
      </div>
    </footer>
  )
}

export function WechatCard({ lang = 'zh' }: { lang?: Lang }) {
  if (lang === 'en') return null
  return (
    <section className="mx-auto max-w-6xl px-6 pb-20" aria-label="公众号">
      <div className="glass-royal rounded-xl p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div>
          <h2 className="font-cjk text-xl font-semibold">在微信里读精要版</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            公众号「觉思行者」（ID：www-lumcog-com）发每一篇的精要，这里放全文。
          </p>
        </div>
        <span className="mt-4 flex shrink-0 items-center gap-3 sm:mt-0">
          <img src="/images/wechat-qr.jpg" alt="行者微信二维码" className="size-20 rounded-md border border-border bg-white object-cover" />
          <span className="text-sm text-muted-foreground">行者微信<br />扫码添加</span>
        </span>
      </div>
    </section>
  )
}
