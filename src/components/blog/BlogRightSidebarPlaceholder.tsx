import React from 'react'
import Label from '@/components/ui/Label'

export interface BlogRightSidebarPlaceholderProps {
  className?: string
  title?: string
  description?: string
  cohortLabel?: string
  cohortDate?: string
}

export const BlogRightSidebarPlaceholder: React.FC<BlogRightSidebarPlaceholderProps> = ({
  className = '',
  title = 'Programme & Guides',
  description = 'Cohort 1 highlights, related guides & studio announcements.',
  cohortLabel = 'Shivajinagar Studio',
  cohortDate = 'Cohort 1 · TBA',
}) => {
  return (
    <aside
      aria-label="Right sidebar placeholder"
      className={`sticky top-24 self-start h-fit z-10 hidden xl:block w-[260px] 2xl:w-[280px] shrink-0 ${className}`.trim()}
    >
      <div className="flex flex-col gap-4 rounded-[22px] border border-[var(--line-2)]/60 bg-white/75 p-4 shadow-2xs backdrop-blur-md">
        {/* Placeholder Header */}
        <div className="flex items-center justify-between">
          <Label dot dotVariant="ink">
            Sidebar · Right
          </Label>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">
            Slot
          </span>
        </div>

        {/* Placeholder Title */}
        <div className="flex flex-col gap-1">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink">
            {title}
          </p>
          <p className="text-xs text-fg-2 leading-relaxed">{description}</p>
        </div>

        {/* Skeleton Wireframe Cards */}
        <div
          className="flex flex-col gap-2.5 border-t border-[var(--line-2)] pt-3"
          aria-hidden="true"
        >
          <div className="rounded-xl border border-[var(--line-2)] bg-white/70 p-3 flex flex-col gap-1.5">
            <div className="h-2 w-1/3 rounded bg-[var(--yellow)]" />
            <div className="h-3 w-5/6 rounded bg-black/5" />
            <div className="h-2.5 w-2/3 rounded bg-black/5" />
          </div>
          <div className="rounded-xl border border-[var(--line-2)] bg-white/70 p-3 flex flex-col gap-1.5">
            <div className="h-2 w-1/4 rounded bg-black/10" />
            <div className="h-3 w-4/5 rounded bg-black/5" />
            <div className="h-2.5 w-1/2 rounded bg-black/5" />
          </div>
        </div>

        {/* Studio Cohort Widget Slot */}
        <div className="border-t border-[var(--line-2)] pt-3">
          <div className="rounded-xl border border-[var(--line-2)] bg-canvas-subtle p-3 text-center">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3 block mb-0.5">
              {cohortLabel}
            </span>
            <span className="text-[13px] font-semibold text-ink block">
              {cohortDate}
            </span>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default BlogRightSidebarPlaceholder
