import React from 'react'
import Label from '@/components/ui/Label'

export interface BlogLeftSidebarPlaceholderProps {
  className?: string
  title?: string
  description?: string
}

export const BlogLeftSidebarPlaceholder: React.FC<BlogLeftSidebarPlaceholderProps> = ({
  className = '',
  title = 'Table of Contents',
  description = 'Article navigation, reading progress & quick anchor links.',
}) => {
  return (
    <aside
      aria-label="Left sidebar placeholder"
      className={`sticky top-24 self-start h-fit z-10 hidden xl:block w-[240px] 2xl:w-[260px] shrink-0 ${className}`.trim()}
    >
      <div className="flex flex-col gap-4 rounded-[22px] border border-[var(--line-2)]/60 bg-white/75 p-4 shadow-2xs backdrop-blur-md">
        {/* Placeholder Header */}
        <div className="flex items-center justify-between">
          <Label dot dotVariant="yellow">
            Sidebar · Left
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

        {/* Skeleton Wireframe Lines */}
        <div
          className="flex flex-col gap-2.5 border-t border-[var(--line-2)] pt-3"
          aria-hidden="true"
        >
          <div className="h-3 w-4/5 rounded bg-black/5 animate-pulse" />
          <div className="h-3 w-3/4 rounded bg-black/5 animate-pulse delay-75" />
          <div className="h-3 w-5/6 rounded bg-black/5 animate-pulse delay-150" />
          <div className="h-3 w-2/3 rounded bg-black/5 animate-pulse delay-200" />
        </div>

        {/* Social / Reading Slot */}
        <div className="border-t border-[var(--line-2)] pt-3 flex flex-col gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">
            Share &amp; Reading
          </span>
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-full border border-[var(--line-2)] bg-white/60 text-xs font-mono text-fg-3">
              ↗
            </div>
            <div className="grid h-8 w-8 place-items-center rounded-full border border-[var(--line-2)] bg-white/60 text-xs font-mono text-fg-3">
              ♥
            </div>
            <div className="grid h-8 w-8 place-items-center rounded-full border border-[var(--line-2)] bg-white/60 text-xs font-mono text-fg-3">
              ⚡
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default BlogLeftSidebarPlaceholder
