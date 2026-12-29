'use client'

import React from 'react'
import { sanitizeCustomHtml } from '@/lib/security/sanitizeCustomHtml'

/**
 * 1. Custom HTML & Tailwind Renderer
 * Renders raw HTML with Tailwind CSS utilities.
 */
export const CustomHtmlRenderer: React.FC<{
  html: string
  compiledCss?: string
  className?: string
}> = ({ html, compiledCss, className = '' }) => {
  if (!html) return null
  const safeHtml = sanitizeCustomHtml(html)
  return (
    <div className={`custom-component-block my-5 ${className}`.trim()}>
      {compiledCss && <style dangerouslySetInnerHTML={{ __html: compiledCss }} />}
      <div dangerouslySetInnerHTML={{ __html: safeHtml }} />
    </div>
  )
}

/**
 * 2. Quote & Testimonial Card
 */
export interface ArticleQuoteCardProps {
  quote: string
  authorName?: string
  authorRole?: string
  avatarSrc?: string
  company?: string
  className?: string
}

export const ArticleQuoteCard: React.FC<ArticleQuoteCardProps> = ({
  quote,
  authorName,
  authorRole,
  avatarSrc,
  company,
  className = '',
}) => {
  if (!quote) return null

  return (
    <figure
      className={`my-6 rounded-2xl border border-[var(--line-2)] bg-slate-50/70 p-6 md:p-7 relative overflow-hidden shadow-2xs ${className}`.trim()}
    >
      <div
        aria-hidden="true"
        className="absolute -top-3 right-5 font-serif text-6xl text-slate-200/80 select-none pointer-events-none"
      >
        “
      </div>
      <blockquote className="relative z-10 text-base md:text-lg font-medium text-ink leading-relaxed italic">
        &ldquo;{quote}&rdquo;
      </blockquote>
      {(authorName || authorRole) && (
        <figcaption className="mt-4 pt-4 border-t border-[var(--line-2)]/60 flex items-center gap-3">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={authorName || 'Author avatar'}
              className="w-10 h-10 rounded-full object-cover border border-[var(--line-2)] shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-yellow border border-amber-300 text-ink font-bold grid place-items-center text-xs shrink-0 font-mono">
              {authorName ? authorName[0].toUpperCase() : '“'}
            </div>
          )}
          <div>
            {authorName && <div className="text-xs font-bold text-ink">{authorName}</div>}
            {(authorRole || company) && (
              <div className="text-[11px] text-fg-3">
                {authorRole}
                {company ? ` · ${company}` : ''}
              </div>
            )}
          </div>
        </figcaption>
      )}
    </figure>
  )
}

/**
 * 3. Stat & Metric Highlight Card
 */
export interface ArticleStatCardProps {
  value: string
  label: string
  subtext?: string
  trendBadge?: string
  variant?: 'yellow' | 'navy' | 'white'
  className?: string
}

export const ArticleStatCard: React.FC<ArticleStatCardProps> = ({
  value,
  label,
  subtext,
  trendBadge,
  variant = 'white',
  className = '',
}) => {
  const isNavy = variant === 'navy'
  const isYellow = variant === 'yellow'

  return (
    <div
      className={`my-6 rounded-2xl p-6 md:p-7 border shadow-2xs transition-all ${
        isNavy
          ? 'bg-midnight text-white border-slate-800'
          : isYellow
          ? 'bg-yellow text-ink border-amber-300'
          : 'bg-white text-ink border-[var(--line-2)]'
      } ${className}`.trim()}
    >
      {trendBadge && (
        <div className="mb-2">
          <span
            className={`font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
              isNavy
                ? 'bg-white/10 text-yellow border-white/20'
                : isYellow
                ? 'bg-ink text-white border-ink'
                : 'bg-amber-50 text-amber-900 border-amber-200'
            }`}
          >
            {trendBadge}
          </span>
        </div>
      )}
      <div
        className={`font-sans text-3xl md:text-4xl font-extrabold tracking-tight ${
          isNavy ? 'text-yellow' : 'text-ink'
        }`}
      >
        {value}
      </div>
      <div className={`text-sm md:text-base font-bold mt-1 ${isNavy ? 'text-white' : 'text-ink'}`}>
        {label}
      </div>
      {subtext && (
        <p
          className={`text-xs mt-1.5 leading-relaxed ${
            isNavy ? 'text-slate-300' : isYellow ? 'text-ink/80' : 'text-fg-3'
          }`}
        >
          {subtext}
        </p>
      )}
    </div>
  )
}

/**
 * 4. Notice & Advisory Banner
 */
export interface ArticleNoticeBannerProps {
  variant?: 'tip' | 'info' | 'warning' | 'neutral'
  title?: string
  content: string
  className?: string
}

export const ArticleNoticeBanner: React.FC<ArticleNoticeBannerProps> = ({
  variant = 'tip',
  title,
  content,
  className = '',
}) => {
  const styles = {
    tip: {
      container: 'bg-amber-50/70 border-amber-200 text-amber-950',
      icon: '💡',
      defaultTitle: 'Pro Tip',
    },
    info: {
      container: 'bg-blue-50/70 border-blue-200 text-blue-950',
      icon: 'ℹ️',
      defaultTitle: 'Important Note',
    },
    warning: {
      container: 'bg-rose-50/70 border-rose-200 text-rose-950',
      icon: '⚠️',
      defaultTitle: 'Advisory',
    },
    neutral: {
      container: 'bg-slate-50 border-[var(--line-2)] text-ink',
      icon: '📌',
      defaultTitle: 'Notice',
    },
  }[variant] || {
    container: 'bg-amber-50/70 border-amber-200 text-amber-950',
    icon: '💡',
    defaultTitle: 'Pro Tip',
  }

  return (
    <div className={`my-5 rounded-2xl border p-4 sm:p-5 shadow-2xs ${styles.container} ${className}`.trim()}>
      <div className="flex items-start gap-3">
        <span className="text-xl select-none shrink-0 mt-0.5">{styles.icon}</span>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider font-mono">
            {title || styles.defaultTitle}
          </div>
          <p className="text-xs sm:text-sm leading-relaxed opacity-90">{content}</p>
        </div>
      </div>
    </div>
  )
}

/**
 * 5. Media & Video Embed Card
 */
export interface ArticleVideoCardProps {
  videoUrl: string
  title?: string
  caption?: string
  captionsUrl?: string
  className?: string
}

export const ArticleVideoCard: React.FC<ArticleVideoCardProps> = ({
  videoUrl,
  title,
  caption,
  captionsUrl,
  className = '',
}) => {
  const isDirectVideo = Boolean(
    videoUrl &&
      (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(videoUrl) ||
        videoUrl.startsWith('data:video') ||
        videoUrl.startsWith('blob:') ||
        (!videoUrl.includes('youtube') &&
          !videoUrl.includes('youtu.be') &&
          !videoUrl.includes('vimeo') &&
          !videoUrl.includes('loom') &&
          (videoUrl.includes('/media/') || videoUrl.includes('/uploads/'))))
  )

  const getEmbedUrl = (url: string) => {
    if (!url) return ''
    // YouTube watch
    if (url.includes('youtube.com/watch')) {
      const match = url.match(/[?&]v=([^&]+)/)
      const id = match ? match[1] : ''
      return id ? `https://www.youtube.com/embed/${id}` : url
    }
    // YouTube shorts
    if (url.includes('youtube.com/shorts/')) {
      const id = url.split('shorts/')[1]?.split('?')[0]
      return id ? `https://www.youtube.com/embed/${id}` : url
    }
    // youtu.be shortlinks
    if (url.includes('youtu.be/')) {
      const id = url.split('youtu.be/')[1]?.split('?')[0]
      return id ? `https://www.youtube.com/embed/${id}` : url
    }
    // Vimeo
    if (url.includes('vimeo.com/')) {
      const match = url.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^\/]*)\/videos\/|album\/(?:\d+)\/video\/|video\/|)(\d+)/)
      const id = match ? match[1] : url.split('vimeo.com/')[1]?.split('?')[0]
      return id ? `https://player.vimeo.com/video/${id}` : url
    }
    // Loom
    if (url.includes('loom.com/share/')) {
      const id = url.split('share/')[1]?.split('?')[0]
      return id ? `https://www.loom.com/embed/${id}` : url
    }
    return url
  }

  const embedSrc = !isDirectVideo ? getEmbedUrl(videoUrl) : ''

  return (
    <figure
      className={`my-6 rounded-2xl border border-[var(--line-2)] bg-white overflow-hidden shadow-2xs ${className}`.trim()}
    >
      <div className="relative aspect-video w-full bg-slate-900 flex items-center justify-center">
        {isDirectVideo ? (
          <video
            controls
            preload="metadata"
            className="w-full h-full object-contain"
            title={title || 'Video Player'}
          >
            <source src={videoUrl} />
            {captionsUrl && (
              <track
                kind="captions"
                src={captionsUrl}
                srcLang="en"
                label="English"
                default
              />
            )}
            Your browser does not support HTML5 video playback.
          </video>
        ) : embedSrc ? (
          <iframe
            src={embedSrc}
            title={title || 'Embedded video'}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="grid h-full place-items-center text-xs text-slate-400 font-mono p-4 text-center">
            Enter a valid YouTube, Vimeo, Loom, or direct video file URL
          </div>
        )}
      </div>

      {(title || caption || captionsUrl) && (
        <figcaption className="p-3 bg-slate-50 border-t border-[var(--line-2)] flex flex-wrap items-center justify-between gap-2 text-xs text-fg-2">
          <div className="min-w-0">
            {title && <span className="font-bold text-ink block">{title}</span>}
            {caption && <span className="text-[11px] text-fg-3 mt-0.5 block">{caption}</span>}
          </div>
          {captionsUrl && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-200 text-fg-2 shrink-0">
              CC Subtitles Active
            </span>
          )}
        </figcaption>
      )}
    </figure>
  )
}
