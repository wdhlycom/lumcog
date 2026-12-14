import type { Metadata } from 'next'
import { ChamberGrid, Footer, Header, Hero, RecentUpdates, WechatCard } from '@/components/site'
import { BOARDS, getBoardCount, getPosts, type Board } from '@/lib/content'

export const metadata: Metadata = {
  title: '觉思集 Lumcog — Light of Cognition',
  description: '多年想过的问题，慢慢集结在这里。公众号「觉思行者」发精要，这里放全文。',
  alternates: { canonical: 'https://lumcog.com' },
}

export default function Home() {
  const posts = getPosts().slice(0, 6)
  const counts = BOARDS.reduce<Partial<Record<Board, number>>>((acc, board) => {
    acc[board] = getBoardCount(board)
    return acc
  }, {})

  return (
    <>
      <Header />
      <main>
        <Hero />
        <ChamberGrid counts={counts} />
        <RecentUpdates posts={posts} />
        <WechatCard />
      </main>
      <Footer />
    </>
  )
}
