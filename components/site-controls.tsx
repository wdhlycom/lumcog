'use client'
import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Moon, Sun } from 'lucide-react'

/**
 * 语言切换规则：目标语言没有对应页面（未翻译）时，不显示切换按钮。
 */
export function LanguageToggle() {
  const pathname = usePathname()
  const router = useRouter()
  // 扁平 URL：/<slug> ↔ /en/<slug>、/<board> ↔ /en/<board>、/ ↔ /en。
  // 注意精确匹配 /en 前缀，避免 slug 以 en 开头时误判。
  const isEn = pathname === '/en' || pathname.startsWith('/en/')
  const switchTo = isEn
    ? pathname.replace(/^\/en/, '') || '/'
    : pathname === '/'
      ? '/en'
      : `/en${pathname}`
  const [available, setAvailable] = useState(isEn)

  useEffect(() => {
    if (isEn) {
      setAvailable(true)
      return
    }
    let cancelled = false
    fetch(switchTo, { method: 'HEAD' })
      .then((res) => {
        if (!cancelled) setAvailable(res.ok)
      })
      .catch(() => {
        if (!cancelled) setAvailable(false)
      })
    return () => {
      cancelled = true
    }
  }, [isEn, switchTo])

  if (!available) return null
  return (
    <button
      type="button"
      onClick={() => router.push(switchTo)}
      className="rounded-full border border-border px-3 py-2 text-xs tracking-widest text-muted-foreground hover:border-primary hover:text-primary"
      aria-label="Switch language"
    >
      {isEn ? '中文' : 'English'}
    </button>
  )
}

export function ThemeToggle() {
  const [light, setLight] = useState(false)
  return (
    <button
      type="button"
      onClick={() => {
        document.documentElement.classList.toggle('light')
        setLight(!light)
      }}
      className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground hover:border-primary hover:text-primary"
      aria-label="Toggle color theme"
    >
      {light ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </button>
  )
}
