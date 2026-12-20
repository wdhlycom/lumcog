import type { CSSProperties } from 'react'
import Link from 'next/link'
import { BoardLabel, Footer, Header, RecentUpdates, UI, WechatCard, chambers } from '@/components/site'
import {
  BOARDS,
  boardHref,
  getBoardCount,
  getFeaturedPosts,
  getPosts,
  getSeriesGroups,
  postHref,
  type Board,
  type Lang,
  type Post,
} from '@/lib/content'

const TONE_HEX = { pink: '#FF3D9A', cyan: '#35E0FF', gold: '#FFD166' } as const

/**
 * 星的直径随篇数自动缩放：新增文章不用改代码，星自己长大。
 * sqrt 让早期增长明显、后期不失控；clamp 保证 1 篇也看得见、再多也不溢出。
 * 例：0 篇 46px（虚线空心）· 2 篇 ~60px · 5 篇 ~69px · 14 篇 ~85px · 25 篇封顶 98px。
 */
export function starDiameter(count: number): number {
  return Math.round(Math.min(98, Math.max(46, 44 + 11 * Math.sqrt(count))))
}

/** 六颗星的固定位置（百分比坐标，布局稳定，不随篇数漂移）。 */
const STAR_POS: Record<Board, { x: number; y: number }> = {
  essays: { x: 79, y: 17 },
  seeds: { x: 17, y: 15 },
  notes: { x: 87, y: 58 },
  nonsense: { x: 13, y: 63 },
  curated: { x: 63, y: 87 },
  dialogues: { x: 33, y: 87 },
}

function FeaturedCard({ post, lang, large = false }: { post: Post; lang: Lang; large?: boolean }) {
  const ui = UI[lang]
  return (
    <Link href={postHref(post)} className="glass-royal lift group flex flex-col overflow-hidden rounded-xl">
      {post.cover ? (
        <img src={post.cover} alt="" className={`w-full object-cover ${large ? 'h-64 sm:h-80' : 'h-40'}`} />
      ) : null}
      <span className="flex flex-1 flex-col p-5 sm:p-6">
        <span className="font-display text-[11px] uppercase tracking-[.3em] text-primary">
          {large ? `${ui.featuredLabel} · ` : ''}
          <BoardLabel board={post.board} lang={lang} /> · {post.dateLabel}
        </span>
        <span
          className={`mt-3 font-cjk font-semibold leading-snug group-hover:text-primary ${
            large ? 'text-2xl sm:text-3xl' : 'text-lg leading-7'
          }`}
        >
          {post.title}
        </span>
        {post.summary ? (
          <span className="mt-3 text-sm leading-7 text-muted-foreground">{post.summary}</span>
        ) : null}
      </span>
    </Link>
  )
}

/**
 * 首页混搭（中英共用）：编辑杂志风主体（主打 1 大 2 小 + 主题线）
 * + 思维星图区（六间思维室）+ 最近更新（与主打去重）+ 微信卡（仅中文）。
 */
export function HomePage({ lang }: { lang: Lang }) {
  const ui = UI[lang]
  const all = getPosts(undefined, lang)
  const main = getPosts('essays', lang)[0] ?? all[0]
  const secondary = all.filter((post) => post.slug !== main?.slug).slice(0, 2)
  const featuredSlugs = new Set([main?.slug, ...secondary.map((post) => post.slug)])
  const recent = all.filter((post) => !featuredSlugs.has(post.slug)).slice(0, 6)
  const startHere = getFeaturedPosts('essays', lang).slice(0, 3)
  const seriesGroups = getSeriesGroups(all)
  const total = all.length

  return (
    <>
      <Header lang={lang} />
      <main>
        {/* Hero 收小：左文案，右主打文章大封面 */}
        <section className="relative overflow-hidden px-6 pb-16 pt-10 sm:pt-16">
          <div className="nebula pointer-events-none absolute left-1/2 top-0 size-[34rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,61,154,.3),rgba(53,224,255,.16)_38%,transparent_68%)] blur-2xl" />
          <div className="starfield pointer-events-none absolute inset-0 opacity-70" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1fr_1.15fr]">
            <div>
              <p className="font-display text-xs uppercase tracking-[.45em] text-primary">{ui.heroTag}</p>
              <h1 className="text-glow mt-5 font-cjk text-5xl font-semibold tracking-[.12em] sm:text-6xl">
                {ui.heroZh}
              </h1>
              <p className="mt-4 font-display text-base tracking-[.18em] text-primary">{ui.heroSub}</p>
              <p className="mt-2 font-cjk text-sm tracking-[.28em] text-muted-foreground">{ui.heroLine}</p>
              <p className="mt-6 max-w-md text-sm leading-7 text-muted-foreground">{ui.heroDesc}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="#start-here"
                  className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
                >
                  {ui.startHere}
                </Link>
                <Link
                  href="#chambers"
                  className="rounded-full border border-border px-5 py-2.5 text-sm text-muted-foreground hover:border-primary hover:text-primary"
                >
                  {ui.chambersCta} →
                </Link>
              </div>
              {startHere.length > 0 ? (
                <ol id="start-here" className="mt-8 scroll-mt-8 space-y-2.5">
                  {startHere.map((post, index) => (
                    <li key={post.slug} className="flex items-baseline gap-3 text-sm">
                      <span className="font-display text-xs tracking-widest text-primary">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <Link href={postHref(post)} className="font-cjk leading-6 hover:text-primary">
                        {post.title}
                      </Link>
                    </li>
                  ))}
                </ol>
              ) : null}
            </div>
            {main ? <FeaturedCard post={main} lang={lang} large /> : null}
          </div>
        </section>

        {/* 主打区另外两篇 */}
        {secondary.length > 0 ? (
          <section className="mx-auto grid max-w-6xl gap-3 px-6 sm:grid-cols-2">
            {secondary.map((post) => (
              <FeaturedCard key={post.slug} post={post} lang={lang} />
            ))}
          </section>
        ) : null}

        {/* 主题线 */}
        {seriesGroups.length > 0 ? (
          <section className="mx-auto max-w-6xl px-6 pt-14" aria-labelledby="home-series">
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-3 border-y border-border/70 py-5">
              <h2 id="home-series" className="font-display text-xs uppercase tracking-[.3em] text-primary">
                {ui.seriesTitle}
              </h2>
              {seriesGroups.map(({ series, posts }) => (
                <Link
                  key={series}
                  href={`${boardHref(posts[0].board, lang)}#series-${series}`}
                  className="font-cjk text-sm text-muted-foreground hover:text-primary"
                >
                  {series}
                  <span className="ml-1.5 font-display text-[11px] tracking-widest">
                    {posts.length} {ui.postsLabel}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {/* 思维星图：六间思维室 */}
        <section id="chambers" className="mx-auto max-w-6xl scroll-mt-8 px-6 pt-20" aria-labelledby="chambers-title">
          <div className="mb-4 flex items-end justify-between border-b border-border pb-4">
            <div>
              <p className="font-display text-xs uppercase tracking-[.3em] text-primary">The chambers</p>
              <h2 id="chambers-title" className="mt-2 font-cjk text-2xl font-semibold">{ui.chambersTitle}</h2>
            </div>
            <span className="font-display text-xs text-muted-foreground">{ui.chambersRange}</span>
          </div>
          <p className="mb-2 text-sm text-muted-foreground">{ui.starNote}</p>

          <div className="starmap">
            <svg
              className="starmap-lines"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {BOARDS.map((board) => (
                <line
                  key={board}
                  x1="50"
                  y1="48"
                  x2={STAR_POS[board].x}
                  y2={STAR_POS[board].y}
                  stroke="rgba(255,209,102,.28)"
                  strokeWidth="0.18"
                  strokeDasharray={getBoardCount(board, lang) === 0 ? '1 1.2' : undefined}
                />
              ))}
            </svg>
            <div className="starmap-center" aria-hidden="true">
              <span className="font-cjk text-2xl font-semibold tracking-[.18em]">{ui.heroZh}</span>
              <span className="mt-1 font-display text-[10px] tracking-[.3em] text-primary">
                {ui.boardCount(total)}
              </span>
            </div>
            {chambers.map((chamber) => {
              const board = chamber.key as Board
              const count = getBoardCount(board, lang)
              const latest = getPosts(board, lang)[0]
              const diameter = starDiameter(count)
              const hex = TONE_HEX[chamber.tone]
              const Icon = chamber.icon
              return (
                <Link
                  key={board}
                  href={boardHref(board, lang)}
                  className="starnode group"
                  style={{ '--x': `${STAR_POS[board].x}%`, '--y': `${STAR_POS[board].y}%` } as CSSProperties}
                >
                  <span
                    className="starnode-star"
                    style={{
                      width: diameter,
                      height: diameter,
                      borderColor: hex,
                      borderStyle: count === 0 ? 'dashed' : 'solid',
                      background:
                        count === 0
                          ? 'transparent'
                          : `radial-gradient(circle, ${hex}59, ${hex}0d 70%)`,
                      color: hex,
                    }}
                  >
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="mt-2 block font-cjk text-base font-semibold group-hover:text-primary">
                    {lang === 'en' ? chamber.en : chamber.zh}
                    <span className="ml-1.5 font-display text-[11px] font-normal tracking-widest text-muted-foreground">
                      {ui.boardCount(count)}
                    </span>
                  </span>
                  <span className="mt-1 line-clamp-2 block text-xs leading-5 text-muted-foreground">
                    {latest ? `${ui.latestLabel}：${latest.title}` : ui.unlit}
                  </span>
                </Link>
              )
            })}
          </div>
        </section>

        <RecentUpdates posts={recent} lang={lang} />
        <WechatCard lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  )
}
