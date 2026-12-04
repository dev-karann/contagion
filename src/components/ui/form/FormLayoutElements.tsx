'use client'

import React from 'react'
import {
  ShieldCheck,
  Info,
  AlertTriangle,
  CheckCircle2,
  Star,
  Sparkles,
  Lock,
  Bell,
  Mail,
} from 'lucide-react'

// 1. SECTION HEADING
export interface SectionHeadingProps {
  title: string
  subtitle?: string
  badge?: string
  className?: string
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  title,
  subtitle,
  badge,
  className = '',
}) => {
  const isStepHeading = /^[1-9]\./.test(title.trim())

  return (
    <div className={`col-span-12 flex flex-col gap-0.5 ${isStepHeading ? 'pt-1 pb-0' : 'py-1'} ${className}`}>
      <div className="flex items-center gap-2.5">
        {isStepHeading ? (
          <h3 className="text-[15px] font-semibold text-ink leading-tight">
            {title}
          </h3>
        ) : (
          <h2 className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.035em] text-ink">
            {title}
          </h2>
        )}
        {badge && (
          <span className="text-[10.5px] font-mono font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-slate-100 text-fg-2 border border-slate-200">
            {badge}
          </span>
        )}
      </div>
      {subtitle && (
        <p className="text-[14.5px] text-fg-2 leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  )
}

// 2. PARAGRAPH / RICH SUBTEXT BLOCK (HTML OR TEXT)
export interface ParagraphBlockProps {
  content?: string
  html?: string
  className?: string
}

export const ParagraphBlock: React.FC<ParagraphBlockProps> = ({
  content,
  html,
  className = '',
}) => {
  if (html) {
    return (
      <div
        className={`col-span-12 text-[13.5px] text-fg-2 leading-relaxed [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-[3px] [&_a:hover]:text-ink/80 [&_button]:text-ink [&_button]:underline [&_button]:underline-offset-[3px] [&_strong]:text-ink [&_strong]:font-semibold ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    )
  }

  return (
    <div className={`col-span-12 text-[13.5px] text-fg-2 leading-relaxed ${className}`}>
      {content}
    </div>
  )
}

// 3. CALLOUT CARD (MATCHES FRONTEND VERIFICATION NOTICE CARD)
export type CalloutVariant =
  | 'yellow'
  | 'blue'
  | 'green'
  | 'purple'
  | 'orange'
  | 'neutral'
  | 'midnight'

export type CalloutIcon =
  | 'shield'
  | 'check'
  | 'info'
  | 'alert'
  | 'star'
  | 'sparkles'
  | 'lock'
  | 'bell'
  | 'mail'
  | 'none'

export type CalloutIconBg = 'ink' | 'yellow' | 'white' | 'none'
export type CalloutIconColor = 'yellow' | 'ink' | 'white' | 'emerald' | 'blue' | 'current'

export interface CalloutCardProps {
  variant?: CalloutVariant
  icon?: CalloutIcon
  iconBg?: CalloutIconBg
  iconColor?: CalloutIconColor
  title?: string
  description: string
  className?: string
  children?: React.ReactNode
}

export const CalloutCard: React.FC<CalloutCardProps> = ({
  variant = 'yellow',
  icon = 'shield',
  iconBg = 'ink',
  iconColor = 'yellow',
  title,
  description,
  className = '',
  children,
}) => {
  const variantStyles: Record<CalloutVariant, string> = {
    // 100% authentic frontend replica of .verify-note
    yellow: 'bg-[#fffdc2] border border-[rgba(160,150,0,0.3)] text-ink',
    blue: 'bg-[#eef4ff] border border-blue-200 text-blue-950',
    green: 'bg-[#edfdf4] border border-emerald-200 text-emerald-950',
    purple: 'bg-[#fbf5ff] border border-purple-200 text-purple-950',
    orange: 'bg-[#fff7ed] border border-orange-200 text-orange-950',
    neutral: 'bg-canvas-subtle border border-[var(--line-2)] text-ink',
    midnight: 'bg-[#081330] border border-[#1a284e] text-white',
  }

  const IconComponent = {
    shield: ShieldCheck,
    check: CheckCircle2,
    info: Info,
    alert: AlertTriangle,
    star: Star,
    sparkles: Sparkles,
    lock: Lock,
    bell: Bell,
    mail: Mail,
    none: () => null,
  }[icon] || ShieldCheck

  const iconBadgeStyles: Record<CalloutIconBg, string> = {
    // Exact .ico.sm: 40px circle, bg #14171f, shadow 0 16px 28px -12px rgba(20,23,31,0.55)
    ink: 'w-10 h-10 rounded-full bg-[#14171f] text-[var(--yellow)] shadow-[0_16px_28px_-12px_rgba(20,23,31,0.55)] flex items-center justify-center shrink-0',
    yellow: 'w-10 h-10 rounded-full bg-[var(--yellow)] text-ink shadow-xs flex items-center justify-center shrink-0',
    white: 'w-10 h-10 rounded-full bg-white text-ink shadow-xs border border-slate-200/80 flex items-center justify-center shrink-0',
    none: 'flex items-center justify-center shrink-0 mt-0.5',
  }

  const iconColorStyles: Record<CalloutIconColor, string> = {
    yellow: 'text-[var(--yellow)]',
    ink: 'text-ink',
    white: 'text-white',
    emerald: 'text-emerald-500',
    blue: 'text-blue-500',
    current: 'text-current',
  }

  return (
    <div
      role="note"
      className={`col-span-12 rounded-[18px] p-4 sm:p-4.5 flex items-start gap-3.5 transition-colors ${variantStyles[variant] || variantStyles.yellow} ${className}`}
    >
      {icon !== 'none' && (
        <span className={iconBadgeStyles[iconBg] || iconBadgeStyles.ink} aria-hidden="true">
          <IconComponent
            className={`w-5 h-5 ${
              iconBg === 'none'
                ? iconColorStyles[iconColor] || 'text-current'
                : iconBg === 'yellow'
                  ? 'text-ink'
                  : 'text-[var(--yellow)]'
            }`}
          />
        </span>
      )}
      <div className="flex-1 text-[14px] leading-[1.5] text-current">
        {title && <strong className="font-bold text-inherit">{title} </strong>}
        {description && (description.includes('<') || description.includes('&lt;')) ? (
          <span
            className="opacity-95 [&_strong]:font-bold [&_strong]:text-inherit [&_a]:underline [&_a]:underline-offset-[2px]"
            dangerouslySetInnerHTML={{ __html: description }}
          />
        ) : (
          <span className="opacity-95">{description}</span>
        )}
        {children}
      </div>
    </div>
  )
}

// 4. DIVIDER LINE
export interface FormDividerProps {
  label?: string
  className?: string
}

export const FormDivider: React.FC<FormDividerProps> = ({ label, className = '' }) => {
  if (label) {
    return (
      <div className={`col-span-12 relative flex items-center py-2 ${className}`}>
        <div className="flex-grow border-t border-[var(--line-2)]" />
        <span className="shrink-0 px-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--dim)] bg-white rounded-full border border-[var(--line-2)]">
          {label}
        </span>
        <div className="flex-grow border-t border-[var(--line-2)]" />
      </div>
    )
  }

  return (
    <div className={`col-span-12 py-1 ${className}`}>
      <hr className="border-t border-[var(--line-2)]" />
    </div>
  )
}
