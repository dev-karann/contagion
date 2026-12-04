'use client'

import React from 'react'
import Button from '@/components/ui/Button'
import Label from '@/components/ui/Label'

export interface UiUxCrashCourseBannerProps {
  id?: string
  className?: string
  /**
   * Optional custom add-on fee
   */
  uiuxAddonFee?: number
  /**
   * Optional custom standard fee for reference
   */
  standardFee?: number
  /**
   * Optional custom label above the headline
   * Defaults to "Optional add-on · ₹20,000 plus GST if applicable"
   */
  label?: React.ReactNode
  /**
   * Optional custom headline
   * Defaults to "No UI/UX background? Take the AI-first UI/UX crash course alongside."
   */
  title?: React.ReactNode
  /**
   * Optional description text below headline. Set false to omit.
   * Defaults to "It runs alongside the programme and gives you the design basics the AI work builds on. Not part of the ₹1,50,000 programme fee."
   */
  description?: React.ReactNode | false
  /**
   * Optional custom button text (defaults to "About the crash course")
   */
  buttonText?: string
  /**
   * Optional custom button destination href (defaults to "/uiux-training-pune")
   */
  buttonHref?: string
  /**
   * Optional custom leading icon (defaults to the 52x52 yellow/navy screen icon)
   */
  icon?: React.ReactNode
}

export const UiUxCrashCourseBanner: React.FC<UiUxCrashCourseBannerProps> = ({
  id = 'uiux-addon-banner',
  className = '',
  uiuxAddonFee = 20000,
  standardFee = 150000,
  label,
  title = 'No UI/UX background? Take the AI-first UI/UX crash course alongside.',
  description,
  buttonText = 'About the crash course',
  buttonHref = '/uiux-training-pune',
  icon,
}) => {
  const formattedAddon = `₹${uiuxAddonFee.toLocaleString('en-IN')}`
  const formattedStandard = `₹${standardFee.toLocaleString('en-IN')}`
  const defaultLabel = `Optional add-on · ${formattedAddon} plus GST if applicable`
  const defaultDescription = `It runs alongside the programme and gives you the design basics the AI work builds on. Not part of the ${formattedStandard} programme fee.`
  return (
    <div
      id={id}
      className={`addon group relative grid grid-cols-1 items-center gap-5 rounded-[28px] border border-[var(--line-2)] bg-[linear-gradient(90deg,#f6f1ff_0%,#f6f1ff_50%,#ecfbff_100%)] p-[clamp(20px,2.6vw,30px)] md:grid-cols-[auto_1fr_auto] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:shadow-[0_20px_40px_-20px_rgba(19,40,85,0.22)] transform-gpu will-change-transform ${className}`.trim()}
    >
      {/* Icon Badge */}
      {icon || (
        <svg
          width="52"
          height="52"
          viewBox="0 0 52 52"
          aria-hidden="true"
          className="flex-none"
        >
          <rect width="52" height="52" rx="16" fill="var(--yellow, #FFFC6A)" />
          <rect
            x="13"
            y="15"
            width="26"
            height="20"
            rx="4"
            fill="none"
            stroke="var(--ink, #132855)"
            strokeWidth="1.8"
          />
          <path
            d="M13 21h26M19 39h14"
            stroke="var(--ink, #132855)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      )}

      {/* Content Column */}
      <div className="flex flex-col gap-1.5">
        <Label variant="ink">{label ?? defaultLabel}</Label>
        <strong className="text-[clamp(19px,1.8vw,23px)] font-semibold tracking-[-0.03em] text-ink">
          {title}
        </strong>
        {description !== false && (
          <p className="text-[15px] leading-relaxed text-fg-2">
            {description ?? defaultDescription}
          </p>
        )}
      </div>

      {/* Ghost CTA Action with Animated Pixel Arrow */}
      <Button
        href={buttonHref}
        variant="ghost"
        size="sm"
        className="self-start md:self-center shrink-0"
      >
        {buttonText}
      </Button>
    </div>
  )
}

export default UiUxCrashCourseBanner
