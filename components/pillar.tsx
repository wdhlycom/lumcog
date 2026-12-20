import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Footer, Header, PostList, TONE_COLOR, UI, chambers } from '@/components/site'
import {
  SITE_URL,
  boardHref,
  getBoardCount,
  getBoardIntro,
  getFeaturedPosts,
  getPosts,
  getSeriesGroups,
  postHref,
  type Board,
  type Lang,
} from '@/lib/content'

function findChamber(board: Board) {
  return chambers.find((chamber) => chamber.key === board)
}

export function pillarMetadata(board: Board, lang: Lang): Metadata {
  const item = findChamber(board)
  const intro = getBoardIntro(board, lang)
  const title = item ? (lang === 'en' ? item.en : item.zh) : board
  return {
    title,
    description: intro?.description || (item ? (lang === 'en' ? item.descEn : item.desc) : title),
    alternates: { canonical: `${SITE_URL}${boardHref(board, lang)}` },
  }
}

/**
 * 支柱页（中英共用）：导读 + 先读这几篇 + 按主题分组 + 全部文章 + 其他思维室。
 * 导读来自 content/<board>/_index.md；0 篇板块靠导读成立，不显示空状态。
 */
export function PillarPage({ board, lang }: { board: Board; lang: Lang }) {
  const ui = UI[lang]
  const item = findChamber(board)
  const intro = getBoardIntro(board, lang)
  const posts = getPosts(board, lang)
  const featured = getFeaturedPosts(board, lang)
  const seriesGroups = getSeriesGroups(posts)
  const others = chambers.filter((chamber) => chamber.key && chamber.key !== board)

  return (
    <>
      <Header lang={lang} />
      <main className="mx-auto max-w-6xl px-6 pb-24">
        <Link
          href={lang === 'en' ? '/en' : '/'}
          className="inline-flex items-center gap-2 py-6 text-sm text-muted-foreground hover:text-primary"
        >
          <ArrowLeft aria-hidden="true" />
          {ui.backHome}
        </Link>

        <section className="border-b border-border pb-10">
          <p className="font-display text-xs uppercase tracking-[.35em] text-primary">{item?.en}</p>
          <h1 className="mt-4 font-cjk text-5xl font-semibold">{lang === 'en' ? item?.en : item?.zh}</h1>
          <p className="mt-5 max-w-xl leading-7 text-muted-foreground">
            {lang === 'en' ? item?.descEn : item?.desc}
          </p>
          <p className="mt-4 font-display text-xs tracking-widest text-muted-foreground">
            {ui.boardCount(posts.length)}
          </p>
          {intro ? (
            <div
              className="article mt-8 max-w-3xl"
              dangerouslySetInnerHTML={{ __html: intro.html }}
            />
          ) : null}
        </section>

        {featured.length > 0 ? (
          <section className="mt-14" aria-labelledby="pillar-featured">
            <h2 id="pillar-featured" className="font-cjk text-2xl font-semibold">{ui.startReading}</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((post, index) => (
                <Link
                  key={post.slug}
                  href={postHref(post)}
                  className="glass-royal lift group flex flex-col overflow-hidden rounded-xl"
                >
                  {post.cover ? (
                    <img src={post.cover} alt="" className="h-36 w-full object-cover" />
                  ) : null}
                  <span className="flex flex-1 flex-col p-5">
                    <span className="font-display text-[11px] tracking-widest text-primary">
                      {String(index + 1).padStart(2, '0')} · {post.dateLabel}
                    </span>
                    <span className="mt-2 font-cjk text-lg font-semibold leading-7 group-hover:text-primary">
                      {post.title}
                    </span>
                    {post.summary ? (
                      <span className="mt-2 text-sm leading-6 text-muted-foreground">{post.summary}</span>
                    ) : null}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {seriesGroups.length > 0 ? (
          <section className="mt-16" aria-labelledby="pillar-series">
            <h2 id="pillar-series" className="font-cjk text-2xl font-semibold">{ui.bySeries}</h2>
            <div className="mt-6 flex flex-col gap-12">
              {seriesGroups.map(({ series, posts: group }) => (
                <div key={series} id={`series-${series}`} className="scroll-mt-8">
                  <h3 className="mb-2 flex items-center gap-3 border-b border-border pb-3">
                    <span className="font-cjk text-xl font-semibold">{series}</span>
                    <span className="font-display text-xs tracking-widest text-muted-foreground">
                      {ui.boardCount(group.length)}
                    </span>
                  </h3>
                  <PostList posts={group} lang={lang} />
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {posts.length > 0 ? (
          <section className="mt-16" aria-labelledby="pillar-all">
            <h2 id="pillar-all" className="mb-2 font-cjk text-2xl font-semibold">{ui.allInChamber}</h2>
            <PostList posts={posts} lang={lang} />
          </section>
        ) : null}

        <section className="mt-16" aria-labelledby="pillar-others">
          <h2 id="pillar-others" className="font-cjk text-2xl font-semibold">{ui.otherChambers}</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((chamber) => {
              const key = chamber.key as Board
              const Icon = chamber.icon
              return (
                <Link
                  key={key}
                  href={boardHref(key, lang)}
                  className="glass-royal lift group relative flex min-h-32 flex-col justify-between rounded-xl p-5"
                >
                  <span className="flex items-start justify-between">
                    <span style={{ color: TONE_COLOR[chamber.tone] }}>
                      <Icon aria-hidden="true" />
                    </span>
                    <span className="font-display text-[11px] tracking-widest text-muted-foreground">
                      {ui.boardCount(getBoardCount(key, lang))}
                    </span>
                  </span>
                  <span>
                    <span className="font-cjk text-xl font-semibold">
                      {lang === 'en' ? chamber.en : chamber.zh}
                    </span>
                    <span className="mt-2 block text-sm leading-6 text-muted-foreground">
                      {lang === 'en' ? chamber.descEn : chamber.desc}
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="absolute bottom-5 right-5 text-muted-foreground transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </Link>
              )
            })}
          </div>
        </section>
      </main>
      <Footer lang={lang} />
    </>
  )
}
