'use client'

import React from 'react'
import Link from 'next/link'
import { CheckCircle2, Check } from 'lucide-react'
import PixelArrow from '@/components/ui/PixelArrow'
import { FormSubmitConfig } from '@/app/(admin)/admin/(dashboard)/leads/_components/types'

interface FormSuccessViewProps {
  submitConfig: FormSubmitConfig
  onReset: () => void
  interpolateFn: (text?: string) => string
  headerSlot?: React.ReactNode
  noWrapper?: boolean
  className?: string
}

export const FormSuccessView: React.FC<FormSuccessViewProps> = ({
  submitConfig,
  onReset,
  interpolateFn,
  headerSlot,
  noWrapper = false,
  className = '',
}) => {
  const interpolatedSuccessFootnoteHtml = submitConfig.successFootnoteHtml
    ? interpolateFn(submitConfig.successFootnoteHtml)
    : ''
  const interpolatedFootnoteHtml = submitConfig.footnoteHtml
    ? interpolateFn(submitConfig.footnoteHtml)
    : ''

  // Custom HTML variant
  if (submitConfig.actionType === 'custom_html') {
    return (
      <div className="glass rounded-[28px] p-8 sm:p-10 shadow-card border border-[var(--line-2)] text-left space-y-5 animate-in fade-in duration-200">
        <div
          className="[&_a]:text-ink [&_a]:underline [&_strong]:font-bold leading-relaxed text-[var(--fg-2)]"
          dangerouslySetInnerHTML={{
            __html:
              interpolateFn(submitConfig.customHtml) ||
              '<div class="p-4 bg-yellow/10 rounded-xl"><p class="text-ink font-bold">Thank you! Your submission has been received.</p></div>',
          }}
        />
        {submitConfig.allowReset && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onReset}
              className="px-5 py-2.5 rounded-full border border-[var(--line-2)] hover:bg-slate-50 text-xs font-semibold text-[var(--ink)] transition-colors cursor-pointer"
            >
              Send another enquiry
            </button>
          </div>
        )}
      </div>
    )
  }

  // Card Variant (default)
  return (
    <div
      className={`flex flex-col gap-5 text-left animate-in fade-in duration-200 ${
        noWrapper
          ? 'w-full'
          : 'glass rounded-[28px] p-6 sm:p-7 shadow-card border border-[var(--line-2)]'
      } ${className}`}
    >
      {headerSlot}

      {/* Style Variant A: Yellow Circle Check */}
      {submitConfig.successIconStyle === 'yellow_circle' && (
        <div className="w-14 h-14 rounded-full bg-[var(--yellow)] text-[var(--ink)] flex items-center justify-center shadow-xs">
          <Check className="w-7 h-7 stroke-[2.5]" />
        </div>
      )}

      {/* Style Variant B: Glowing Yellow Dot */}
      {submitConfig.successIconStyle === 'yellow_dot' && (
        <div className="flex items-center gap-2.5">
          <span
            className="h-3 w-3 rounded-full bg-yellow shadow-[0_0_0_3px_rgba(255,252,106,0.35)] shrink-0"
            aria-hidden="true"
          />
          <strong className="text-[22px] font-semibold text-ink">
            {interpolateFn(submitConfig.successTitle) || 'Thank you, we have your message.'}
          </strong>
        </div>
      )}

      {/* Style Variant C: Emerald Check Badge */}
      {submitConfig.successIconStyle === 'emerald_check' && (
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-2xs">
          <CheckCircle2 className="w-7 h-7" />
        </div>
      )}

      {/* Title for non-yellow_dot styles */}
      {submitConfig.successIconStyle !== 'yellow_dot' && (
        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--ink)] tracking-tight">
          {interpolateFn(submitConfig.successTitle) || "Thanks. We're verifying your details."}
        </h2>
      )}

      <div
        className="text-sm sm:text-[15.5px] text-[var(--fg-2)] leading-relaxed max-w-2xl whitespace-pre-line [&_a]:text-ink [&_a]:underline [&_strong]:font-bold"
        dangerouslySetInnerHTML={{
          __html:
            interpolateFn(submitConfig.successDescription) ||
            "You'll get an email with your password within 1 working hour (Mon–Sat, 9 am–6 pm). Then log in to see the full programme details, your fee and the assessment.",
        }}
      />

      {/* Action Buttons Row */}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        {submitConfig.primaryButtonLabel && submitConfig.primaryButtonUrl && (
          <Link
            href={submitConfig.primaryButtonUrl}
            className="btn btn-primary min-h-[48px] px-6 rounded-full bg-[var(--yellow)] hover:bg-[#fff940] text-[var(--ink)] font-bold text-sm inline-flex items-center gap-2 cursor-pointer shadow-sm transition-all"
          >
            <span>{interpolateFn(submitConfig.primaryButtonLabel)}</span>
            <PixelArrow />
          </Link>
        )}

        {submitConfig.secondaryButtonLabel && submitConfig.secondaryButtonUrl && (
          <Link
            href={submitConfig.secondaryButtonUrl}
            className="btn btn-ghost min-h-[48px] px-6 rounded-full border border-[var(--line-2)] hover:border-[var(--ink)] bg-white text-[var(--ink)] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer transition-all"
          >
            <span>{interpolateFn(submitConfig.secondaryButtonLabel)}</span>
            <PixelArrow className="text-[var(--dim)]" />
          </Link>
        )}

        {submitConfig.allowReset && (
          <button
            type="button"
            onClick={onReset}
            className="px-5 py-2.5 rounded-full border border-[var(--line-2)] hover:bg-slate-50 text-xs font-semibold text-[var(--ink)] transition-colors cursor-pointer"
          >
            Send another enquiry
          </button>
        )}
      </div>

      {/* Footnote hint on success card */}
      {(interpolatedSuccessFootnoteHtml || interpolatedFootnoteHtml) && (
        <div
          className="text-[13px] text-[var(--fg-3)] pt-3 border-t border-[var(--line-2)] [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-[3px] [&_a:hover]:text-blue-link [&_button]:text-ink [&_button]:underline [&_button]:underline-offset-[3px] [&_button:hover]:text-blue-link [&_button]:cursor-pointer"
          dangerouslySetInnerHTML={{
            __html: interpolatedSuccessFootnoteHtml || interpolatedFootnoteHtml,
          }}
        />
      )}
    </div>
  )
}

export default FormSuccessView
