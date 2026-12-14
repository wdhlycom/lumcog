import Link from 'next/link'
import { Footer, Header } from '@/components/site'

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-6 pb-24 pt-16 text-center">
        <p className="font-display text-xs uppercase tracking-[.35em] text-primary">Not found</p>
        <h1 className="mt-4 font-cjk text-4xl font-semibold">这一页还没有</h1>
        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-muted-foreground">
          可能还没写，也可能英文版还没译。先回中文版看看。
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary hover:text-primary">
            返回首页
          </Link>
          <Link href="/archive" className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary hover:text-primary">
            全部文章
          </Link>
        </div>
      </main>
      <Footer />
    </>
  )
}
