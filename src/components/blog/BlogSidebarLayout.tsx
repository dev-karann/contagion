import React from 'react'
import BlogLeftSidebar from './BlogLeftSidebar'
import BlogRightSidebar from './BlogRightSidebar'

export interface BlogSidebarLayoutProps {
  children: React.ReactNode
  leftSidebar?: React.ReactNode
  rightSidebar?: React.ReactNode
  className?: string
  centerClassName?: string
}

export const BlogSidebarLayout: React.FC<BlogSidebarLayoutProps> = ({
  children,
  leftSidebar,
  rightSidebar,
  className = '',
  centerClassName = '',
}) => {
  return (
    <div
      className={`mt-8 grid gap-10 pb-[clamp(64px,8vw,104px)] lg:grid-cols-[250px_minmax(0,700px)_290px] lg:justify-between w-full ${className}`.trim()}
    >
      {/* Left Sidebar (Desktop only) */}
      <div className="hidden lg:block">
        <div className="sticky top-28">
          {leftSidebar !== undefined ? leftSidebar : <BlogLeftSidebar />}
        </div>
      </div>

      {/* Center Main Article Column */}
      <article
        id="post-body"
        className={`flex min-w-0 flex-col gap-7 ${centerClassName}`.trim()}
      >
        {children}
      </article>

      {/* Right Sidebar (Desktop only) */}
      <div className="hidden lg:block">
        <div className="sticky top-28">
          {rightSidebar !== undefined ? rightSidebar : <BlogRightSidebar />}
        </div>
      </div>
    </div>
  )
}

export default BlogSidebarLayout
