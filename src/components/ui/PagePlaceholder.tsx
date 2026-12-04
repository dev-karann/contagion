import React from 'react'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import Label from '@/components/ui/Label'
import Badge from '@/components/ui/Badge'

export interface PagePlaceholderProps {
  badge?: string
  title: string
  subtitle?: string
  description?: string
  category?: 'public' | 'account' | 'legal'
  ctaText?: string
  ctaHref?: string
}

export const PagePlaceholder: React.FC<PagePlaceholderProps> = ({
  badge = 'Studio Incubator',
  title,
  subtitle,
  description = 'This page is being migrated to Next.js fullstack. Full content and interactive components are coming next.',
  category = 'public',
  ctaText = 'Create free account · get ₹2,000',
  ctaHref = '/create-account',
}) => {
  return (
    <div className="sec">
      <div className="wrap">
        <div className="card p-8 md:p-14 max-w-4xl mx-auto flex flex-col gap-8 shadow-card">
          {/* Breadcrumb / Category Tag */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="chip-yellow">{badge}</Badge>
            <span className="chip">
              {category === 'account'
                ? 'Student Portal'
                : category === 'legal'
                  ? 'Legal & Policies'
                  : 'In person · Shivajinagar, Pune'}
            </span>
          </div>

          {/* Heading & Subtitle */}
          <div className="flex flex-col gap-4">
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-ink text-balance leading-[1.08]">
              {title}
            </h1>
            {subtitle && (
              <p className="text-lg md:text-xl text-fg-2 font-medium max-w-[54ch] leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {/* Migration Status Notice Box */}
          <div className="rounded-2xl border border-[var(--line-2)] bg-white/70 p-5 md:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <Label dot dotVariant="green" dotPulse variant="ink" className="font-semibold flex items-center gap-2">
                Page Foundation Active
              </Label>
              <p className="text-sm text-fg-3 max-w-[46ch]">{description}</p>
            </div>
            <Link
              href="/"
              className="text-sm font-semibold text-ink underline underline-offset-4 hover:text-[#2a3fb8] transition-colors shrink-0"
            >
              ← Back to Homepage
            </Link>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button href={ctaHref} variant="primary">
              {ctaText}
            </Button>
            <Button href="/" variant="ghost" withArrow={false}>
              Explore studio
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PagePlaceholder
