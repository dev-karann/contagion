'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import Label from '@/components/ui/Label'
import { cn } from '@/lib/utils'
import { COHORT_FINANCE_DEFAULTS } from '@/lib/cohortFinance'

export interface AccountCtaBannerProps {
  id?: string
  className?: string
  /**
   * Optional active cohort metadata for dynamic dates/seats
   */
  activeCohort?: {
    name?: string
    termLabel?: string
    startDateLabel?: string
    deadlineLabel?: string
    deadlineShortLabel?: string
    seatCapacity?: number
    signupCredit?: number
  } | null
  /**
   * Optional custom label above the headline (defaults to Cohort 1 dates & seats)
   */
  label?: React.ReactNode
  /**
   * Optional custom headline (defaults to "Start with your free account, get ₹2,000.")
   */
  title?: React.ReactNode
  /**
   * Optional supporting copy rendered beneath the headline
   */
  description?: React.ReactNode
  /**
   * Optional custom primary CTA text
   */
  primaryCtaText?: string
  /**
   * Optional custom primary CTA link
   */
  primaryCtaHref?: string
  /**
   * Optional custom secondary CTA text
   */
  secondaryCtaText?: string
  /**
   * Optional custom secondary CTA link
   */
  secondaryCtaHref?: string
  /**
   * Visual treatment for secondary CTA ('ghost' button or inline underlined 'link')
   */
  secondaryCtaVariant?: 'ghost' | 'link'
  /**
   * Optional image source for the right column
   */
  imageSrc?: string
  /**
   * Optional image alt text
   */
  imageAlt?: string
  /**
   * Whether to display the image column on the right (default: true)
   */
  showImage?: boolean
  /**
   * Optional image width (defaults to 1957)
   */
  imageWidth?: number
  /**
   * Optional image height (defaults to 1413)
   */
  imageHeight?: number
}

export const AccountCtaBanner: React.FC<AccountCtaBannerProps> = ({
  id = 'final-cta',
  className = '',
  activeCohort,
  label,
  title,
  description,
  primaryCtaText = 'Create free account',
  primaryCtaHref = '/create-account',
  secondaryCtaText = 'Book a free session',
  secondaryCtaHref = '/book-a-session',
  secondaryCtaVariant = 'ghost',
  imageSrc = '/images/component-img.webp',
  imageAlt = 'Studio Incubator learner working on AI product design in Pune',
  showImage = true,
  imageWidth = 1957,
  imageHeight = 1413,
}) => {
  const [clientCohort, setClientCohort] = React.useState<AccountCtaBannerProps['activeCohort']>(activeCohort)

  React.useEffect(() => {
    if (activeCohort) {
      setClientCohort(activeCohort)
    } else {
      // Lazy fetch dynamic cohort from DB if parent page didn't supply it
      import('@/app/(admin)/_actions/settingsActions')
        .then(({ getPublicAdmissionDetailsAction }) => getPublicAdmissionDetailsAction())
        .then((details) => {
          if (details?.activeCohort) {
            setClientCohort(details.activeCohort)
          }
        })
        .catch(() => {})
    }
  }, [activeCohort])

  const cohort = clientCohort || activeCohort

  const cohortName = cohort?.name || COHORT_FINANCE_DEFAULTS.name
  const termLabel = cohort?.termLabel || COHORT_FINANCE_DEFAULTS.termLabel
  const seatCapacity = cohort?.seatCapacity || COHORT_FINANCE_DEFAULTS.seatCapacity
  const deadlineLabel =
    cohort?.deadlineLabel ||
    (cohort?.deadlineShortLabel ? `${cohort.deadlineShortLabel} 2027` : COHORT_FINANCE_DEFAULTS.deadlineLabel)
  const deadlineShort =
    cohort?.deadlineShortLabel ||
    (deadlineLabel ? deadlineLabel.replace(/ \d{4}$/, '') : '11 Jan')
  const startDate =
    cohort?.startDateLabel && cohort.startDateLabel !== 'TBA'
      ? cohort.startDateLabel
      : COHORT_FINANCE_DEFAULTS.startDateLabel
  const signupCredit = cohort?.signupCredit || COHORT_FINANCE_DEFAULTS.signupCredit
  const formattedCredit = `₹${signupCredit.toLocaleString('en-IN')}`

  const defaultLabel = `${cohortName} · ${termLabel} · ${seatCapacity} seats · apply by ${deadlineLabel}`

  const renderCtaButtons = (wrapperClassName: string) => (
    <div className={wrapperClassName}>
      <Button href={primaryCtaHref} variant="primary">
        {primaryCtaText}
      </Button>
      {secondaryCtaVariant === 'link' ? (
        <Link
          href={secondaryCtaHref}
          className="inline-flex items-center gap-1.5 px-2 py-2.5 text-[15px] font-semibold text-blue-link underline decoration-2 underline-offset-4 hover:text-ink transition-colors"
        >
          <span>{secondaryCtaText}</span>
          <span aria-hidden="true">&rarr;</span>
        </Link>
      ) : (
        <Button href={secondaryCtaHref} variant="ghost" withArrow={false}>
          {secondaryCtaText}
        </Button>
      )}
    </div>
  )

  return (
    <section
      className={cn('wrap pb-[clamp(40px,4.5vw,60px)]', className)}
      aria-labelledby={`${id}-heading`}
    >
      <div className="glass flex flex-col gap-9 rounded-[44px] p-[clamp(28px,4vw,56px)] shadow-card">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-8 lg:gap-12 items-center">
          <div className="flex flex-col gap-[18px] min-w-0">
            <Label dot>
              {label || defaultLabel}
            </Label>
            <h2 id={`${id}-heading`} className="d2">
              {title || (
                <>
                  Start with your free account, <span className="grad">get {formattedCredit}.</span>
                </>
              )}
            </h2>

            {description && (
              <p className="text-[16.5px] leading-relaxed text-fg-2 max-w-[48ch]">
                {description}
              </p>
            )}

            {showImage && renderCtaButtons('flex flex-wrap items-center gap-3 pt-1')}
          </div>

          {showImage && imageSrc && (
            <div className="w-full overflow-hidden mt-0 lg:-mt-24">
              <Image
                src={imageSrc}
                alt={imageAlt}
                width={imageWidth}
                height={imageHeight}
                sizes="(max-width: 1024px) 100vw, 700px"
                className="w-full h-auto object-cover"
              />
            </div>
          )}

          {!showImage && (
            <div className="flex flex-col gap-4">
              {renderCtaButtons('flex flex-wrap items-center gap-3')}
            </div>
          )}
        </div>

        {/* 3 Steps Process Timeline with Glowing Concentric Halo Markers */}
        <ol className="steps grid grid-cols-1 border-t border-[var(--line-2)] md:grid-cols-3">
          {/* STEP 1 */}
          <li className="relative flex flex-col gap-1.5 py-7 pr-6 md:border-r md:border-[var(--line-2)]">
            <span
              className="absolute -top-[6px] left-0 h-[11px] w-[11px] rounded-full bg-yellow shadow-[0_0_0_1px_rgba(160,150,0,0.5),0_0_0_5px_rgba(255,252,106,0.3)]"
              aria-hidden="true"
            />
            <span className="lbl text-fg-3">01 · Today</span>
            <strong className="text-[22px] font-semibold tracking-[-0.03em] text-ink">
              Create your free account
            </strong>
            <span className="text-[14.5px] leading-relaxed text-fg-2">
              Verified within 1 working hour; {formattedCredit} credit added. Want to see the studio first?
              Book a free Saturday session.
            </span>
          </li>

          {/* STEP 2 */}
          <li className="relative flex flex-col gap-1.5 py-7 md:border-r md:border-[var(--line-2)] md:px-6">
            <span
              className="absolute -top-[6px] left-0 h-[11px] w-[11px] rounded-full bg-yellow shadow-[0_0_0_1px_rgba(160,150,0,0.5),0_0_0_5px_rgba(255,252,106,0.3)] md:left-6"
              aria-hidden="true"
            />
            <span className="lbl text-fg-3">02 · By {deadlineShort}</span>
            <strong className="text-[22px] font-semibold tracking-[-0.03em] text-ink">
              Take the assessment
            </strong>
            <span className="text-[14.5px] leading-relaxed text-fg-2">
              About 20–25 minutes, then a conversation with Juily or JB.
            </span>
          </li>

          {/* STEP 3 */}
          <li className="relative flex flex-col gap-1.5 py-7 md:pl-6">
            <span
              className="absolute -top-[6px] left-0 h-[11px] w-[11px] rounded-full bg-yellow shadow-[0_0_0_1px_rgba(160,150,0,0.5),0_0_0_5px_rgba(255,252,106,0.3)] md:left-6"
              aria-hidden="true"
            />
            <span className="lbl text-fg-3">
              03 · {startDate}
            </span>
            <strong className="text-[22px] font-semibold tracking-[-0.03em] text-ink">
              Start in the studio
            </strong>
            <span className="text-[14.5px] leading-relaxed text-fg-2">
              Twelve weeks, pods of four, faculty in the room.
            </span>
          </li>
        </ol>
      </div>
    </section>
  )
}

export default AccountCtaBanner
