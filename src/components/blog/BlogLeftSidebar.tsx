'use client'

import React, { useState, useEffect } from 'react'
import { Check } from 'lucide-react'

export interface TocItem {
  id: string
  title: string
  level?: 2 | 3
}

export interface BlogLeftSidebarProps {
  className?: string
  tocItems?: TocItem[]
  shareTitle?: string
  shareUrl?: string
}

const DEFAULT_TOC: TocItem[] = [
  { id: 'different-from-chatgpt', title: 'How is an AI agent different from ChatGPT?' },
  { id: 'design-problem', title: 'Why is agentic AI a design problem?' },
  { id: 'autonomy-ladder', title: 'How much should an AI agent do on its own?' },
  { id: 'where-to-start', title: 'Where do designers start?' },
  { id: 'faqs', title: 'Questions about agentic AI' },
]

export const BlogLeftSidebar: React.FC<BlogLeftSidebarProps> = ({
  className = '',
  tocItems = DEFAULT_TOC,
  shareTitle = 'What is agentic AI? A plain guide for designers | Studio Incubator',
  shareUrl,
}) => {
  const [activeId, setActiveId] = useState<string>('different-from-chatgpt')
  const [copied, setCopied] = useState<boolean>(false)
  const [liked, setLiked] = useState<boolean>(false)
  const [readingProgress, setReadingProgress] = useState<number>(0)
  const [currentUrl, setCurrentUrl] = useState<string>(shareUrl || '')

  // Set current URL on client
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentUrl(shareUrl || window.location.href)
    }
  }, [shareUrl])

  // Track scroll position for reading progress and active TOC heading
  useEffect(() => {
    const handleScroll = () => {
      // 1. Reading progress percentage
      const totalScroll = document.documentElement.scrollTop || document.body.scrollTop
      const windowHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight
      if (windowHeight > 0) {
        const progress = Math.min(100, Math.max(0, Math.round((totalScroll / windowHeight) * 100)))
        setReadingProgress(progress)
      }

      // 2. Active TOC item detection
      const headingElements = tocItems
        .map((item) => document.getElementById(item.id))
        .filter((el): el is HTMLElement => el !== null)

      const scrollPosition = window.scrollY + 160

      for (let i = headingElements.length - 1; i >= 0; i--) {
        const el = headingElements[i]
        if (el && el.offsetTop <= scrollPosition) {
          setActiveId(el.id)
          return
        }
      }

      if (headingElements.length > 0 && window.scrollY < (headingElements[0]?.offsetTop || 300)) {
        setActiveId(headingElements[0]?.id || '')
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()

    return () => window.removeEventListener('scroll', handleScroll)
  }, [tocItems])

  // Handle smooth scroll to section
  const handleScrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault()
    const target = document.getElementById(id)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setActiveId(id)
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', `#${id}`)
      }
    }
  }

  // Workable copy link handler
  const handleCopyLink = async () => {
    const url = currentUrl || (typeof window !== 'undefined' ? window.location.href : '')
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url)
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = url
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
      }
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      // Ignore copy error
    }
  }

  const shareToTwitter = () => {
    const url = currentUrl || (typeof window !== 'undefined' ? window.location.href : '')
    if (typeof window !== 'undefined') {
      window.open(
        `https://twitter.com/intent/tweet?text=${encodeURIComponent(
          shareTitle
        )}&url=${encodeURIComponent(url)}`,
        '_blank',
        'width=600,height=500,noopener,noreferrer'
      )
    }
  }

  const shareToLinkedIn = () => {
    const url = currentUrl || (typeof window !== 'undefined' ? window.location.href : '')
    if (typeof window !== 'undefined') {
      window.open(
        `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
        '_blank',
        'width=600,height=500,noopener,noreferrer'
      )
    }
  }

  const shareToWhatsApp = () => {
    const url = currentUrl || (typeof window !== 'undefined' ? window.location.href : '')
    if (typeof window !== 'undefined') {
      window.open(
        `https://api.whatsapp.com/send?text=${encodeURIComponent(shareTitle + ' ' + url)}`,
        '_blank',
        'width=600,height=500,noopener,noreferrer'
      )
    }
  }

  const handleLike = () => {
    setLiked((prev) => !prev)
  }

  return (
    <aside
      aria-label="Table of contents and article actions"
      className={`w-full select-none ${className}`.trim()}
    >
      {/* Main Card with Refined Frosted Glass Finish */}
      <div className="flex flex-col gap-3 rounded-[22px] border border-[var(--line-2)]/60 bg-white/75 p-4 sm:p-4.5 shadow-2xs backdrop-blur-md max-h-[calc(100vh-7rem)] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {/* TOC Header with Reading Progress */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-3">
              On this page
            </span>
          </div>

          {/* Progress Bar Line matching design reference */}
          <div className="h-[3.5px] w-full overflow-hidden rounded-full bg-[var(--line)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#4f5bd5] to-[#766cd5] transition-all duration-150"
              style={{ width: `${readingProgress}%` }}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Table of Contents Navigation List with continuous left border track */}
        <nav
          aria-label="Table of contents"
          className="relative flex flex-col border-l border-[var(--line-2)] my-1"
        >
          {tocItems.map((item) => {
            const isActive = activeId === item.id
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleScrollToSection(e, item.id)}
                className={`group relative flex items-center py-2 pl-3.5 pr-1 text-[13px] leading-[1.35] transition-colors ${
                  isActive
                    ? 'font-semibold text-ink'
                    : 'text-fg-2 hover:text-ink'
                }`}
              >
                {/* Active Indicator Accent Bar on the continuous border line (same 1px stroke as track) */}
                <span
                  className={`absolute -left-[1px] top-1/2 -translate-y-1/2 h-4 w-[1px] transition-all duration-150 ${
                    isActive
                      ? 'bg-ink opacity-100'
                      : 'bg-transparent opacity-0'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.title}</span>
              </a>
            )
          })}
        </nav>

        {/* Share & Reading Section: Clean all-circle single-row layout */}
        <div className="border-t border-[var(--line-2)]/40 pt-3 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">
              Share &amp; Reading
            </span>
            {copied && (
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-emerald-600 font-semibold flex items-center gap-1 animate-in fade-in duration-150">
                <Check className="w-3 h-3" /> Copied
              </span>
            )}
            {liked && !copied && (
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-rose-500 font-semibold animate-in fade-in duration-150">
                Liked
              </span>
            )}
          </div>

          {/* Single Row: [ ↗ Copy ] [ X ] [ in ] [ wa ] [ ♥ Like ] */}
          <div className="flex items-center gap-2">
            {/* Copy Link Circle [↗] */}
            <button
              type="button"
              onClick={handleCopyLink}
              title={copied ? 'Link copied!' : 'Copy article link'}
              aria-label="Copy article link"
              className={`grid h-8 w-8 place-items-center rounded-full border transition-all duration-150 cursor-pointer text-xs font-mono shrink-0 ${
                copied
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-600 font-semibold'
                  : 'border-[var(--line-2)]/40 bg-white/80 text-fg-2 hover:text-ink hover:border-ink/40 hover:bg-white'
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : '↗'}
            </button>

            {/* X (Twitter) Circle */}
            <button
              type="button"
              onClick={shareToTwitter}
              title="Share on X (Twitter)"
              aria-label="Share on X (Twitter)"
              className="grid h-8 w-8 place-items-center rounded-full border border-[var(--line-2)]/40 bg-white/80 text-fg-2 hover:text-ink hover:border-ink/40 hover:bg-white transition-all duration-150 cursor-pointer shrink-0"
            >
              <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </button>

            {/* LinkedIn Circle */}
            <button
              type="button"
              onClick={shareToLinkedIn}
              title="Share on LinkedIn"
              aria-label="Share on LinkedIn"
              className="grid h-8 w-8 place-items-center rounded-full border border-[var(--line-2)]/40 bg-white/80 text-fg-2 hover:text-ink hover:border-ink/40 hover:bg-white transition-all duration-150 cursor-pointer shrink-0"
            >
              <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
            </button>

            {/* WhatsApp Circle */}
            <button
              type="button"
              onClick={shareToWhatsApp}
              title="Share on WhatsApp"
              aria-label="Share on WhatsApp"
              className="grid h-8 w-8 place-items-center rounded-full border border-[var(--line-2)]/40 bg-white/80 text-fg-2 hover:text-ink hover:border-ink/40 hover:bg-white transition-all duration-150 cursor-pointer shrink-0"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24M8.53 7.33c-.16 0-.35.06-.53.25-.19.19-.71.69-.71 1.69 0 1 .73 1.96.83 2.1.1.13 1.41 2.21 3.47 3.07 1.71.72 2.06.58 2.43.54.37-.03 1.19-.48 1.36-.95.17-.46.17-.86.12-.95-.05-.08-.18-.13-.37-.23s-1.19-.59-1.37-.66c-.19-.06-.32-.1-.45.1-.13.19-.51.66-.63.79-.12.13-.24.15-.43.05-.19-.1-.8-.3-1.52-.94-.56-.5-9.4-1.12-1.04-1.31-.1-.19-.01-.3.08-.39.09-.09.19-.23.29-.35.1-.11.13-.19.19-.32.06-.13.03-.25-.01-.35-.05-.1-.45-1.09-.62-1.49-.16-.39-.33-.34-.45-.34z" />
              </svg>
            </button>

            {/* Like Button Circle [♥] placed at end of row */}
            <button
              type="button"
              onClick={handleLike}
              title={liked ? 'Unlike guide' : 'Like guide'}
              aria-label="Like guide"
              className={`grid h-8 w-8 place-items-center rounded-full border transition-all duration-150 cursor-pointer text-xs font-mono shrink-0 ${
                liked
                  ? 'border-rose-300 bg-rose-50 text-rose-500'
                  : 'border-[var(--line-2)]/40 bg-white/80 text-fg-2 hover:text-rose-500 hover:border-rose-300 hover:bg-white'
              }`}
            >
              ♥
            </button>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default BlogLeftSidebar
