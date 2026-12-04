import React from 'react'
import Link from 'next/link'
import Label from '@/components/ui/Label'
import PixelArrow from '@/components/ui/PixelArrow'
import styles from './AccountDashboard.module.css'

export interface CardItem {
  id: string
  number: string
  title: string
  description: string
  href: string
  readTime: string
  isRead: boolean
  tintClass: string
  icon: React.ReactNode
}

const CARDS_DATA: CardItem[] = [
  {
    id: 'programme',
    number: '01',
    title: "What you'll learn and build",
    description: 'The three levels in more depth, the 16 portfolio pieces and the capstone gates.',
    href: '/account/programme',
    readTime: '5 min read',
    isRead: true,
    tintClass: styles.tSky,
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'studio',
    number: '02',
    title: 'How the studio works',
    description: 'A typical week, your pod, faculty time, self-study and the learning platform.',
    href: '/account/studio',
    readTime: '4 min read',
    isRead: true,
    tintClass: styles.tLilac,
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M16 3.5a4 4 0 0 1 0 7.5M22 21v-1a6 6 0 0 0-4-5.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'selection',
    number: '03',
    title: 'How selection works',
    description: 'The five stages, what we look for, and how scholarships are awarded.',
    href: '/account/selection',
    readTime: '3 min read',
    isRead: false,
    tintClass: styles.tPeach,
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'fees',
    number: '04',
    title: 'Your fee and scholarship',
    description: 'Full fee, the launch floor, instalments, and your fee so far.',
    href: '/account/fees',
    readTime: '3 min read',
    isRead: false,
    tintClass: styles.tMint,
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M3 7h15a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H3zM3 7l12-4v4M16 14h2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'credits',
    number: '05',
    title: 'Earn credits',
    description: "What you've earned, what's next, and how credits come off your fee.",
    href: '/account/credits',
    readTime: '2 min read',
    isRead: false,
    tintClass: styles.tRose,
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M3 9h18v4H3zM5 13h14v8H5zM12 9v12M12 9c-2-4-6-4-6-1.5S10 9 12 9zM12 9c2-4 6-4 6-1.5S14 9 12 9z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
]

export interface FiveCardsSectionProps {
  cards?: CardItem[]
  readCount?: number
  totalCount?: number
  readCards?: string[]
  isAssessmentInProgress?: boolean
  inProgressStep?: number
  isAssessmentSubmitted?: boolean
  isChecklistAccepted?: boolean
  studentStatus?: string
}

export const FiveCardsSection: React.FC<FiveCardsSectionProps> = ({
  cards = CARDS_DATA,
  readCount,
  totalCount = 5,
  readCards,
  isAssessmentInProgress = false,
  inProgressStep = 0,
  isAssessmentSubmitted = false,
  isChecklistAccepted = false,
  studentStatus,
}) => {
  const effectiveCards = cards.map((c) => ({
    ...c,
    isRead: readCards ? readCards.includes(c.id) : c.isRead,
  }))

  const actualReadCount =
    typeof readCount === 'number'
      ? readCount
      : readCards
        ? readCards.length
        : effectiveCards.filter((c) => c.isRead).length

  const progressPercent = Math.min(100, Math.round((actualReadCount / totalCount) * 100))

  // Derive status presentation for completed assessment card
  let assessCardTitle = 'Assessment completed'
  let assessCardSubtitle =
    'Your adaptive assessment and speaking video are under faculty review by Juily and JB.'
  let assessBadgeText = 'Done · In Review'
  let assessBtnText = 'See evaluation'
  let assessHref = '/account/status/submitted'

  if (studentStatus === 'selected' || studentStatus === 'enrolled') {
    assessCardTitle = "You're selected!"
    assessCardSubtitle =
      'Your seat is offered. Review your scholarship and fee breakdown to lock your seat reservation.'
    assessBadgeText = 'Offer Available'
    assessBtnText = 'See selection offer'
    assessHref = '/account/status/selected'
  } else if (studentStatus === 'on_hold') {
    assessCardTitle = 'Application on hold'
    assessCardSubtitle =
      'Your application is on our priority shortlist for upcoming seat allocations.'
    assessBadgeText = 'On Shortlist'
    assessBtnText = 'See evaluation status'
    assessHref = '/account/status/on-hold'
  } else if (studentStatus === 'rejected' || studentStatus === 'not_selected') {
    assessCardTitle = 'Application decision'
    assessCardSubtitle =
      'Review your evaluation feedback and pathways for future cohort admissions.'
    assessBadgeText = 'Decision Available'
    assessBtnText = 'See evaluation & decision'
    assessHref = '/account/status/not-selected'
  }

  return (
    <section
      id="five-cards"
      className="mt-14 sm:mt-20 rounded-[36px] bg-white border border-[var(--line-2)] p-6 sm:p-10 md:p-12 shadow-sm"
      aria-labelledby="cards-heading"
    >
      {/* Top Header & Read Progress Bar */}
      <div className="flex flex-wrap items-end justify-between gap-6 pb-2">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-[var(--yellow)] ring-1 ring-[var(--yellow-ring)] inline-block flex-none" />
            <span className="font-mono text-xs uppercase tracking-wider text-[#5A6178]">
              READ THESE FIRST
            </span>
          </div>
          <h2
            id="cards-heading"
            className="text-[clamp(28px,3.5vw,54px)] font-bold text-ink tracking-tight"
          >
            Five cards, <span className="text-[#7f8699] font-normal">about 20 minutes.</span>
          </h2>
        </div>

        {/* Top-Right Read Counter and Dual-Tone Progress Bar */}
        <div className="flex flex-col items-start gap-2 w-full sm:w-auto">
          <span className="font-mono text-xs uppercase tracking-wider text-fg-3">
            {actualReadCount} OF {totalCount} READ
          </span>
          <div
            className="h-1.5 w-full sm:w-44 bg-[#d7dce8] rounded-full overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="h-full bg-ink rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Grid of 5 Exploration Cards + 1 Assessment Action Card */}
      <div className="mt-10 grid gap-x-[18px] gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {effectiveCards.map((card) => (
          <Link
            key={card.id}
            href={card.href}
            className={`${styles.dcard} ${card.tintClass} group`}
          >
            {/* Read / Unread Status Ribbon */}
            <span className={`${styles.ribbon} ${card.isRead ? styles.ribbonDone : ''}`}>
              {card.isRead ? (
                <>
                  <svg
                    className="inline-block flex-none"
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    aria-hidden="true"
                    focusable="false"
                    style={{ verticalAlign: '-2px' }}
                  >
                    <path
                      d="M2.5 7.4l2.9 2.9 6.1-6.6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Read
                </>
              ) : (
                'Not read yet'
              )}
            </span>

            {/* Background Number */}
            <span className={styles.num} aria-hidden="true">
              {card.number}
            </span>

            {/* Icon */}
            <span className={styles.cardIcon} aria-hidden="true">
              {card.icon}
            </span>

            {/* Title & Description */}
            <h3>{card.title}</h3>
            <p>{card.description}</p>

            {/* Footer / Read Time CTA */}
            <span className={styles.go}>
              <Label>{card.readTime}</Label>
              <span
                className="px px-sm px-light transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              >
                <svg
                  width="9"
                  height="8"
                  viewBox="0 0 9 8"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M0 3.91211H8.16667M4.66667 7.41211L8.16667 3.91211L4.66667 0.412109"
                    strokeWidth="1.16667"
                    stroke="#132855"
                  />
                </svg>
              </span>
            </span>
          </Link>
        ))}

        {/* 6th Card: Primary Assessment Action Card */}
        {isAssessmentSubmitted ? (
          <div className="flex flex-col justify-between gap-4 p-6 sm:p-7 rounded-[26px] bg-[#132855] text-white min-h-[250px] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
            <span className="flex items-center justify-between gap-3">
              <span className="font-mono text-2xs uppercase tracking-wider text-white/80 font-medium">
                {assessBadgeText}
              </span>
              <span className="font-mono font-bold text-[11px] px-3 py-1 rounded-full bg-[#FFFED8] border border-[#FFFC6A] text-[#132855] leading-none inline-flex items-center">
                ✓ Earned
              </span>
            </span>

            <span
              className="flex items-center justify-center w-9 h-9 text-white"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" focusable="false" className="!h-6 !w-6 text-white">
                <path
                  d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>

            <div>
              <h3 className="text-[22px] sm:text-[24px] font-semibold leading-tight tracking-[-0.035em] text-white">
                {assessCardTitle}
              </h3>
              <p className="mt-2 text-[14px] sm:text-[14.5px] text-white/80 leading-relaxed">
                {assessCardSubtitle}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 flex-wrap pt-2">
              <Link href={assessHref} className="btn btn-primary btn-with-arrow self-start">
                <span>{assessBtnText}</span>
                <PixelArrow sizeVariant="sm" variant="dark" />
              </Link>
              <Link
                href={assessHref}
                className="text-xs font-semibold text-white/90 underline underline-offset-[3px] hover:text-[var(--yellow)]"
              >
                View status breakdown →
              </Link>
            </div>
          </div>
        ) : (
          <Link
            href={isAssessmentInProgress || isChecklistAccepted ? '/account/assessment' : '/account/before-you-begin'}
            className="flex flex-col justify-between gap-4 p-6 sm:p-7 rounded-[26px] bg-[#132855] text-white min-h-[250px] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg group"
          >
            <span className="flex items-center justify-between gap-3">
              <span className="font-mono text-2xs uppercase tracking-wider text-white/80 font-medium">
                {isAssessmentInProgress
                  ? `In progress · Step ${inProgressStep + 1} of 16`
                  : 'Then · your next step'}
              </span>
              <span className="font-mono font-medium text-[11px] px-3 py-1 rounded-full bg-[#FFFED8] border border-[#FFFC6A] text-[#132855] leading-none inline-flex items-center">
                +₹4,000
              </span>
            </span>

            <span
              className="flex items-center justify-center w-9 h-9 text-white"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" focusable="false" className="!h-6 !w-6 text-white">
                <path
                  d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>

            <div>
              <h3 className="text-[22px] sm:text-[24px] font-semibold leading-tight tracking-[-0.035em] text-white">
                {isAssessmentInProgress ? 'Resume assessment' : 'Take the assessment'}
              </h3>
              <p className="mt-2 text-[14px] sm:text-[14.5px] text-white/80 leading-relaxed">
                {isAssessmentInProgress
                  ? `Pick up right where you left off at Step ${inProgressStep + 1}. All previous answers are saved.`
                  : '20–25 minutes, one attempt. Adds ₹4,000 to your credits and starts your selection.'}
              </p>
            </div>

            <div className="pt-2">
              <span className="btn btn-primary btn-with-arrow self-start">
                <span>
                  {isAssessmentInProgress
                    ? `Resume assessment (Step ${inProgressStep + 1})`
                    : 'Start the assessment'}
                </span>
                <PixelArrow sizeVariant="sm" variant="dark" />
              </span>
            </div>
          </Link>
        )}
      </div>
    </section>
  )
}

export default FiveCardsSection
