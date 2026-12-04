import React from 'react'
import Link from 'next/link'

export interface GuideItem {
  tag?: string
  title: string
  href?: string
}

export interface TopicItem {
  name: string
  href: string
  active?: boolean
}

export interface StudioCohortWidget {
  studio?: string
  title?: string
  details?: string
  ctaText?: string
  ctaHref?: string
}

export interface BlogRightSidebarProps {
  className?: string
  guides?: GuideItem[]
  allGuidesHref?: string
  topics?: TopicItem[]
  inThisGuide?: string[]
  cohort?: StudioCohortWidget | null
}

const DEFAULT_GUIDES: GuideItem[] = [
  {
    tag: 'COMING SOON',
    title: 'RAG explained without code',
    href: '/blog',
  },
  {
    tag: 'COMING SOON',
    title: 'AI product design vs UX design: what actually changes',
    href: '/blog',
  },
]

const DEFAULT_TOPICS: TopicItem[] = [
  { name: 'Agentic AI', href: '/blog?topic=agentic-ai', active: true },
]

const DEFAULT_IN_THIS_GUIDE: string[] = [
  'AI agents',
  'AI product design',
  'For designers',
]

const DEFAULT_COHORT: StudioCohortWidget = {
  studio: 'SHIVAJINAGAR STUDIO',
  title: 'Cohort 1 · 18 Jan 2027',
  details: '12 seats · apply by 11 Jan 2027',
  ctaText: 'See the programme',
  ctaHref: '/ai-programme',
}

export const BlogRightSidebar: React.FC<BlogRightSidebarProps> = ({
  className = '',
  guides = DEFAULT_GUIDES,
  allGuidesHref = '/blog',
  topics = DEFAULT_TOPICS,
  inThisGuide = DEFAULT_IN_THIS_GUIDE,
  cohort = DEFAULT_COHORT,
}) => {
  // Enforce latest 2 guides only
  const visibleGuides = guides.slice(0, 2)

  return (
    <aside
      aria-label="Related guides and studio announcements"
      className={`w-full select-none ${className}`.trim()}
    >
      <div className="flex flex-col gap-3.5 rounded-[22px] border border-[var(--line-2)]/60 bg-white/75 p-4 shadow-2xs backdrop-blur-md max-h-[calc(100vh-7rem)] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {/* Section 1: Latest Guides (Max 2 Guides) */}
        <section aria-label="Latest Guides" className="flex flex-col gap-2">
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-3">
            Latest Guides
          </h3>

          <div className="flex flex-col gap-1.5">
            {visibleGuides.map((guide, idx) => (
              <div
                key={idx}
                className="group flex flex-col gap-0.5 rounded-[12px] border border-[var(--line-2)]/30 bg-white/80 p-2.5 transition-all hover:border-ink/40"
              >
                {guide.tag && (
                  <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-fg-3">
                    {guide.tag}
                  </span>
                )}
                {guide.href ? (
                  <Link
                    href={guide.href}
                    className="text-[12.5px] font-medium leading-snug text-ink transition-colors group-hover:text-blue-link"
                  >
                    {guide.title}
                  </Link>
                ) : (
                  <span className="text-[12.5px] font-medium leading-snug text-ink">
                    {guide.title}
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="pt-0.5">
            <Link
              href={allGuidesHref}
              className="text-[12.5px] font-medium text-ink underline underline-offset-2 transition-colors hover:text-blue-link"
            >
              All guides
            </Link>
          </div>
        </section>

        {/* Section 2: Browse By Topic (Max 2 Rows) */}
        {topics && topics.length > 0 && (
          <section
            aria-label="Browse By Topic"
            className="flex flex-col gap-2 border-t border-[var(--line-2)]/40 pt-3"
          >
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-3">
              Browse by Topic
            </h3>

            <div className="flex flex-wrap gap-1.5 max-h-[60px] overflow-hidden">
              {topics.map((topic, idx) => (
                <Link
                  key={idx}
                  href={topic.href}
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] transition-all ${
                    topic.active
                      ? 'bg-[#132855] font-medium text-white'
                      : 'border border-[var(--line-2)]/40 bg-white font-medium text-ink hover:border-ink/50'
                  }`}
                >
                  {topic.name}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Section 3: In This Guide */}
        {inThisGuide && inThisGuide.length > 0 && (
          <section
            aria-label="In This Guide"
            className="flex flex-col gap-2 border-t border-[var(--line-2)]/40 pt-3"
          >
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-3">
              In this Guide
            </h3>

            <div className="flex flex-wrap gap-1.5">
              {inThisGuide.map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center rounded-full border border-[var(--line-2)]/40 bg-transparent px-2.5 py-0.5 text-[11px] text-fg-2"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Section 4: Shivajinagar Studio Cohort Box */}
        {cohort && (
          <section
            aria-label="Studio Cohort Information"
            className="rounded-[16px] border border-[var(--line-2)]/30 bg-white/85 p-3 text-center flex flex-col items-center gap-1"
          >
            {cohort.studio && (
              <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-fg-3">
                {cohort.studio}
              </span>
            )}
            {cohort.title && (
              <span className="text-[13px] font-semibold text-ink leading-tight">
                {cohort.title}
              </span>
            )}
            {cohort.details && (
              <span className="text-[11px] text-fg-3 leading-tight">
                {cohort.details}
              </span>
            )}
            {cohort.ctaText && cohort.ctaHref && (
              cohort.ctaHref.startsWith('http://') || cohort.ctaHref.startsWith('https://') ? (
                <a
                  href={cohort.ctaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center justify-center rounded-full bg-[var(--yellow)] px-3.5 py-1.5 text-[12px] font-semibold text-ink transition-all hover:brightness-95 active:scale-95"
                >
                  {cohort.ctaText}
                </a>
              ) : (
                <Link
                  href={cohort.ctaHref}
                  className="mt-1 inline-flex items-center justify-center rounded-full bg-[var(--yellow)] px-3.5 py-1.5 text-[12px] font-semibold text-ink transition-all hover:brightness-95 active:scale-95"
                >
                  {cohort.ctaText}
                </Link>
              )
            )}
          </section>
        )}
      </div>
    </aside>
  )
}

export default BlogRightSidebar
