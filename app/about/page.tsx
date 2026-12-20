import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { chambers, Footer, Header, WechatCard } from '@/components/site'

export const metadata: Metadata = {
  title: '关于',
  description: '觉思集 — 多年想过的问题，慢慢集结在这里。公众号「觉思行者」发精要，这里放全文。',
  alternates: { canonical: 'https://www.lumcog.com/about' },
}

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-6 pb-24">
        <Link href="/" className="inline-flex items-center gap-2 py-6 text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft aria-hidden="true" />
          返回首页
        </Link>

        <section className="border-b border-border pb-10">
          <p className="font-display text-xs uppercase tracking-[.35em] text-primary">About</p>
          <h1 className="mt-4 font-cjk text-5xl font-semibold">关于</h1>
        </section>

        <div className="article mt-10">
          <p>我是行者，数十年金融专业经验。这里是「觉思集」——多年想过的问题，慢慢集结在这里。</p>
          <p>
            不追热点，不设更新节奏。想清楚一点，就写下来一点；没想清楚的，先留着，
            等它自己长出形状。写下来的东西按时间留下，算是给自己的人生留一份沉淀。
          </p>
          <p>六间思维室：</p>
          <ul>
            {chambers.filter((chamber) => chamber.key).map((chamber) => (
              <li key={chamber.href}>
                <strong>{chamber.zh}</strong>—— {chamber.desc}
              </li>
            ))}
          </ul>
          <p>
            公众号也叫「觉思集」（ID：www-lumcog-com），发每一篇的精要；
            这里放全文。想聊聊，扫页脚二维码加我微信。
          </p>
          <p>英文站名 Lumcog 取自 Light of Cognition，心智启明，集录所思。</p>
          <p>观点为作者本人思考，由 AI 整理成稿。</p>
        </div>
      </main>
      <WechatCard />
      <Footer />
    </>
  )
}
