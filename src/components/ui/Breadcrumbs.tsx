import React from 'react'
import Link from 'next/link'

export interface BreadcrumbItem {
  label: string
  href?: string
}

export interface BreadcrumbsProps extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[]
  className?: string
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items,
  className = '',
  ...restProps
}) => {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`crumbs ${className}`.trim()}
      {...restProps}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1

        return (
          <React.Fragment key={item.label}>
            {index === 0 ? (
              item.href && !isLast ? (
                <Link href={item.href}>{item.label}</Link>
              ) : (
                <span className={isLast ? 'text-ink' : undefined}>{item.label}</span>
              )
            ) : (
              <span className="flex gap-2">
                <span aria-hidden="true">/</span>
                {item.href && !isLast ? (
                  <Link href={item.href}>{item.label}</Link>
                ) : (
                  <span
                    aria-current={isLast ? 'page' : undefined}
                    className={isLast ? 'text-ink' : undefined}
                  >
                    {item.label}
                  </span>
                )}
              </span>
            )}
          </React.Fragment>
        )
      })}
    </nav>
  )
}

export default Breadcrumbs

