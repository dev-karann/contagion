'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Calendar } from 'lucide-react'
import Label from '@/components/ui/Label'
import Chip from '@/components/ui/Chip'
import Button from '@/components/ui/Button'
import { interpolateStepCopy } from '@/lib/constants/defaultJourneySteps'
import { toTitleCase } from '@/lib/cohortFinance'
import { cdnAsset } from '@/lib/cdn'
import styles from './AccountDashboard.module.css'

export interface AccountHeroSectionProps {
  studentName?: string
  credits?: string
  readCount?: number
  totalCards?: number
  cohortName?: string
  cohortDates?: string
  cohortStartDate?: string
  deadlineDate?: string
  deadlineDateIso?: string
  seatCapacity?: number
  studentStatus?: string
  isAssessmentInProgress?: boolean
  isAssessmentSubmitted?: boolean
  inProgressStep?: number
  conversationStatus?: string
  conversationDate?: string | Date | null
  isConversationScheduled?: boolean
  isSeatConfirmed?: boolean
  isChecklistAccepted?: boolean
  scholarshipAmount?: number
  finalFee?: number
  journeyStepsConfig?: Record<string, any>
}

function getRemainingCardsWord(count: number): string {
  switch (count) {
    case 1:
      return 'one'
    case 2:
      return 'two'
    case 3:
      return 'three'
    case 4:
      return 'four'
    default:
      return `${count}`
  }
}

export const AccountHeroSection: React.FC<AccountHeroSectionProps> = ({
  studentName = 'Aditi',
  credits = '₹2,000',
  readCount = 0,
  totalCards = 5,
  cohortName = 'Cohort 1',
  cohortDates = 'TBA',
  cohortStartDate = 'TBA',
  deadlineDate = 'TBA',
  deadlineDateIso = '',
  seatCapacity = 12,
  studentStatus = 'registered',
  isAssessmentInProgress = false,
  isAssessmentSubmitted = false,
  inProgressStep = 0,
  conversationStatus = 'not_scheduled',
  conversationDate,
  isConversationScheduled = false,
  isSeatConfirmed = false,
  isChecklistAccepted = false,
  scholarshipAmount = 0,
  finalFee,
  journeyStepsConfig,
}) => {
  const initialDaysLeft = React.useMemo(() => {
    const target = new Date(`${deadlineDateIso}T23:59:59+05:30`).getTime()
    const diff = Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24))
    return !isNaN(diff) && diff > 0 ? diff : 0
  }, [deadlineDateIso])
  const [daysLeft, setDaysLeft] = useState<number>(initialDaysLeft)
  const [hasVisitedOffer, setHasVisitedOffer] = useState<boolean>(false)

  useEffect(() => {
    const target = new Date(`${deadlineDateIso}T23:59:59+05:30`).getTime()
    const diff = Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24))
    if (!isNaN(diff) && diff >= 0) {
      setDaysLeft(diff)
    }

    if (typeof window !== 'undefined') {
      const visited = localStorage.getItem(`studio_offer_visited_${studentName}`)
      if (visited === 'true') {
        setHasVisitedOffer(true)
      }
    }
  }, [deadlineDateIso, studentName])

  const deadlineShort = deadlineDate.replace(' 2026', '').replace(' 2027', '')

  // Determine Lifecycle Stage:
  // 1. enrolled: seat confirmed
  // 2. offer_return: offer already viewed, seat pending
  // 3. offer_initial: offer ready, initial congratulations
  // 4. conversation_scheduled: interview booked
  // 5. conversation_pending: assessment submitted, conversation awaiting booking
  // 6. assessment_in_progress: student has started assessment
  // 7. cards_completed: all 5 cards read, ready for assessment
  // 8. cards_in_progress: 1-4 cards read
  // 9. initial: 0 cards read

  let stage:
    | 'initial'
    | 'cards_in_progress'
    | 'cards_completed'
    | 'assessment_in_progress'
    | 'conversation_pending'
    | 'conversation_scheduled'
    | 'offer_initial'
    | 'offer_return'
    | 'enrolled' = 'initial'

  if (isSeatConfirmed || studentStatus === 'enrolled') {
    stage = 'enrolled'
  } else if (studentStatus === 'selected') {
    stage = hasVisitedOffer ? 'offer_return' : 'offer_initial'
  } else if (isAssessmentSubmitted) {
    if (
      isConversationScheduled ||
      conversationStatus === 'scheduled' ||
      Boolean(conversationDate)
    ) {
      stage = 'conversation_scheduled'
    } else {
      stage = 'conversation_pending'
    }
  } else if (isAssessmentInProgress) {
    stage = 'assessment_in_progress'
  } else if (readCount >= totalCards) {
    stage = 'cards_completed'
  } else if (readCount > 0) {
    stage = 'cards_in_progress'
  } else {
    stage = 'initial'
  }

  // Derive dynamic headline, subtitle, lead copy and CTA button
  const formattedName = toTitleCase(studentName)
  let greeting = `Welcome, ${formattedName}.`
  let subtitle = 'Your journey starts here.'
  let description =
    "Read five short cards to understand the programme, fees and selection process. Once completed, you'll unlock the 20–25 minute adaptive assessment and take your first step towards selection."
  let ctaText = 'Start exploring'
  let ctaHref = '#five-cards'

  const remainingCards = Math.max(1, totalCards - readCount)
  const remainingWord = getRemainingCardsWord(remainingCards)
  const displayAssessmentStep = Math.min(
    16,
    Math.max(1, inProgressStep >= 16 ? 16 : inProgressStep + 1),
  )

  const bluePillClass =
    'font-mono text-[11px] sm:text-[12px] px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[#b8ceef] text-[#132855] font-medium tracking-normal'
  const neutralPillClass =
    'font-mono text-[11px] sm:text-[12px] px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[#dfe6f1] border border-[#cbd5e2] text-[#132855] font-medium tracking-normal'
  const whitePillClass =
    'font-mono text-[11px] sm:text-[12px] px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-white border border-[#cbd5e2] text-[#132855] font-medium tracking-normal'

  if (stage === 'cards_in_progress') {
    greeting = `Welcome back, ${formattedName}.`
    subtitle = 'Continue where you left off.'
    description = `You've completed ${readCount} of ${totalCards} cards. Read the remaining ${remainingWord} to unlock your adaptive assessment.`
    ctaText = 'Continue reading'
    ctaHref = '#five-cards'
  } else if (stage === 'cards_completed') {
    greeting = `Welcome back, ${formattedName}.`
    subtitle = "You're ready for the next step."
    description =
      "You've completed all five cards! Your 20–25 minute adaptive assessment is now unlocked. Complete it to earn an additional ₹4,000 in credits and move forward in the selection process."
    ctaText = 'Start assessment'
    ctaHref = isChecklistAccepted ? '/account/assessment' : '/account/before-you-begin'
  } else if (stage === 'assessment_in_progress') {
    greeting = `Welcome back, ${formattedName}.`
    subtitle = 'Pick up where you left off.'
    description = `You're on Step ${displayAssessmentStep} of 16, and your previous answers are saved. Complete your assessment to earn an additional ₹4,000 in credits and move forward in the selection process.`
    ctaText = 'Resume Assessment'
    ctaHref = '/account/assessment'
  } else if (stage === 'conversation_pending') {
    greeting = `Welcome back, ${formattedName}.`
    subtitle = 'Your conversation is the next step.'
    description =
      "You've completed your assessment! Now it’s time to connect with our team, discuss your goals and explore how Studio fits your career plans."
    ctaText = 'Schedule Your Conversation'
    ctaHref = '/book-a-session'
  } else if (stage === 'conversation_scheduled') {
    greeting = `Welcome back, ${formattedName}.`
    subtitle = 'Your conversation is scheduled.'
    description =
      "You're one step closer! Your conversation with the Studio team is confirmed. Review your booking details and get ready to discuss your goals."
    ctaText = 'View Conversation Details'
    ctaHref = '/account/status/submitted'
  } else if (stage === 'offer_initial') {
    greeting = `Congratulations, ${formattedName}!`
    subtitle = 'Your Studio offer is ready.'
    description =
      "You've completed the selection process! Review your offer, scholarship details and programme fee to take the final step towards securing your seat."
    ctaText = 'View Your Offer'
    ctaHref = '/account/status/selected'
  } else if (stage === 'offer_return') {
    greeting = `Welcome back, ${formattedName}.`
    subtitle = 'Your seat is waiting.'
    description = `Your offer is ready, and you’re just one step away from joining Studio. Complete your seat confirmation before the deadline to secure your place in ${cohortName}.`
    ctaText = 'View Your Offer'
    ctaHref = '/account/status/selected'
  } else if (stage === 'enrolled') {
    greeting = `Congratulations, ${formattedName}!`
    subtitle = 'Your seat at Studio is confirmed.'
    description = `You're officially joining ${cohortName}! Your selection journey is complete, and your next chapter begins on ${cohortStartDate}. Get ready to learn, build and grow with Studio.`
    ctaText = 'View Your Onboarding Details'
    ctaHref = '/account/status/selected'
  }

  // Admin-customized journey step copy override
  const customConfig = journeyStepsConfig?.[stage]
  if (customConfig) {
    const vars = {
      name: formattedName,
      readCount,
      totalCards,
      remainingCards,
      remainingWord,
      step: displayAssessmentStep,
      cohortName,
      cohortDates,
      cohortStartDate,
      deadlineDate,
      credits,
      scholarship: scholarshipAmount > 0 ? `₹${scholarshipAmount.toLocaleString('en-IN')}` : '₹0',
      scholarshipAmount: scholarshipAmount > 0 ? scholarshipAmount.toLocaleString('en-IN') : '0',
      finalFee: typeof finalFee === 'number' && finalFee > 0 ? `₹${finalFee.toLocaleString('en-IN')}` : undefined,
      assessmentCredit: '₹4,000',
      maxCredits: '₹10,000',
    }
    if (customConfig.greeting) greeting = interpolateStepCopy(customConfig.greeting, vars)
    if (customConfig.subtitle) subtitle = interpolateStepCopy(customConfig.subtitle, vars)
    if (customConfig.description) description = interpolateStepCopy(customConfig.description, vars)
    if (customConfig.ctaText) ctaText = interpolateStepCopy(customConfig.ctaText, vars)
    if (customConfig.ctaHref) ctaHref = customConfig.ctaHref
  }

  const isCtaHidden = Boolean(customConfig?.hideCta) || !ctaText?.trim()

  const handleCtaClick = () => {
    if (stage === 'offer_initial' && typeof window !== 'undefined') {
      localStorage.setItem(`studio_offer_visited_${studentName}`, 'true')
    }
  }

  return (
    <section className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
      {/* Left Column: Heading, Lead & Chips */}
      <div className="flex min-w-0 flex-col gap-5">
        <Label dot>AI Product Design and Agentic AI · {cohortName}</Label>

        <ul className="flex flex-wrap gap-2.5">
          <li>
            <Chip variant="yellow">
              {cohortName} · {cohortDates}
            </Chip>
          </li>
          <li>
            <Chip>Apply by {deadlineDate}</Chip>
          </li>
          <li>
            <Chip>{seatCapacity} seats</Chip>
          </li>
        </ul>

        <h1 className="d2">
          {greeting}
          <span className="grey block text-[26px] sm:text-[32px] mt-1.5 font-normal tracking-normal">
            {subtitle}
          </span>
        </h1>

        <p className="lead max-w-[56ch] mt-3 text-[#132855]">{description}</p>

        {/* Dynamic Progress Indicator / Badges */}
        {stage === 'cards_in_progress' ? (
          <div className="w-full max-w-[420px] pt-1">
            <div className="font-mono text-2xs uppercase tracking-widest text-[#5a6178] font-semibold mb-2">
              {readCount} OF {totalCards} READ
            </div>
            <div
              className="h-1.5 w-full bg-[#d7dce8] rounded-full overflow-hidden"
              aria-hidden="true"
            >
              <div
                className="h-full bg-ink rounded-full transition-all duration-500 ease-out"
                style={{ width: `${(readCount / totalCards) * 100}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {stage === 'initial' && (
              <>
                <span className={bluePillClass}>
                  {readCount} of {totalCards} cards read
                </span>
                <span className={whitePillClass}>Assessment locked</span>
              </>
            )}

            {stage === 'cards_completed' && (
              <>
                <span className={bluePillClass}>
                  {readCount} of {totalCards} cards read
                </span>
                <span className={whitePillClass}>Assessment unlocked</span>
              </>
            )}

            {stage === 'assessment_in_progress' && (
              <>
                <span className={bluePillClass}>
                  {readCount} of {totalCards} cards read
                </span>
                <span className={neutralPillClass}>
                  Assessment in progress · Step {displayAssessmentStep} of 16
                </span>
              </>
            )}

            {stage === 'conversation_pending' && (
              <>
                <span className={bluePillClass}>Assessment completed</span>
                <span className={neutralPillClass}>Conversation pending</span>
              </>
            )}

            {stage === 'conversation_scheduled' && (
              <span className={bluePillClass}>Conversation scheduled</span>
            )}

            {stage === 'offer_initial' && (
              <>
                <span className={bluePillClass}>Offer received</span>
                <span className={neutralPillClass}>Seat confirmation pending</span>
              </>
            )}

            {stage === 'offer_return' && (
              <>
                <span className={bluePillClass}>Offer received</span>
                <span className={neutralPillClass}>Seat not yet confirmed</span>
              </>
            )}

            {stage === 'enrolled' && (
              <>
                <span className={bluePillClass}>Seat confirmed</span>
                <span className={bluePillClass}>All 5 steps completed</span>
              </>
            )}
          </div>
        )}

        {/* Primary CTA Button */}
        {!isCtaHidden && (
          <div className="pt-2" onClick={handleCtaClick}>
            <Button href={ctaHref} variant="primary">
              {ctaText}
            </Button>
          </div>
        )}
      </div>

      {/* Right Column: 3 Student Photos Collage & Mini Cohort Card */}
      <div className="flex flex-col">
        {/* Collage Frame */}
        <div className="relative isolate z-0 h-[280px] sm:h-[320px] w-full max-w-[480px] mx-auto lg:mx-0">
          {/* Photo 1: Top-left man waving */}
          <div className="absolute left-0 top-0 w-[46%] h-[60%] z-10">
            <Image
              src={cdnAsset('/images/si-learner-2-ai-course-pune.jpg')}
              alt="Studio Incubator cohort member collaborating"
              fill
              sizes="(max-width: 768px) 180px, 220px"
              className="object-cover rounded-[24px] border-[3px] border-white shadow-md"
            />
          </div>

          {/* Photo 2: Right smiling woman with coffee mug */}
          <div className="absolute right-0 top-0 w-[56%] h-[95%] z-0">
            <Image
              src={cdnAsset('/images/si-learner-1-ai-course-pune.jpg')}
              alt="Studio Incubator student learning in Pune"
              fill
              sizes="(max-width: 768px) 220px, 260px"
              priority
              className="object-cover rounded-[28px] border-[4px] border-white shadow-lg"
            />
          </div>

          {/* Photo 3: Bottom-left smiling woman outdoors */}
          <div className="absolute left-[8%] bottom-0 w-[45%] h-[58%] z-20">
            <Image
              src={cdnAsset('/images/si-learner-4-ai-course-pune.jpg')}
              alt="Studio Incubator learner working on an AI agent project"
              fill
              sizes="(max-width: 768px) 180px, 220px"
              className="object-cover rounded-[24px] border-[3px] border-white shadow-md"
            />
          </div>

          {/* Floating Pill Badge over bottom-left image */}
          <span className={styles.abadge}>
            <span className="ico sm !h-7 !w-7" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false" className="!h-4 !w-4">
                <path
                  d="M3 9h18v4H3zM5 13h14v8H5zM12 9v12M12 9c-2-4-6-4-6-1.5S10 9 12 9zM12 9c2-4 6-4 6-1.5S14 9 12 9z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span>{credits} credits</span>
          </span>
        </div>

        {/* Mini Cohort Stats Card */}
        <div className="mt-6 rounded-[28px] border border-[var(--line-2)] bg-white p-5 sm:p-6 shadow-sm max-w-[480px] mx-auto lg:mx-0 w-full">
          {/* Header with full rounded #EFF2F9 bg for icon */}
          <div className="flex items-center gap-3 text-ink">
            <span
              className="h-9 w-9 rounded-full bg-[#EFF2F9] flex items-center justify-center flex-none"
              aria-hidden="true"
            >
              <Calendar className="h-4 w-4 text-ink" />
            </span>
            <span className="font-semibold text-[15px] sm:text-[16px] text-ink">
              {cohortName} · {cohortDates}
            </span>
          </div>

          {/* 3 Stats Columns with #EFEFEF dividers */}
          <div className="mt-5 flex items-center justify-between gap-3 sm:gap-5">
            {/* Column 1: Days Left in Soft Blue Pill */}
            <div className="rounded-xl bg-[#DFECFE] px-3.5 sm:px-4 py-2 sm:py-2.5 text-center flex-none">
              <div className="text-[20px] sm:text-[22px] font-bold text-ink leading-tight">{daysLeft}</div>
              <div className="text-[11.5px] sm:text-[12px] text-[#4d5670] font-medium leading-tight mt-0.5 whitespace-nowrap">
                days left
              </div>
            </div>

            {/* Divider 1 */}
            <div className="h-9 sm:h-10 w-[1px] bg-[#EFEFEF] flex-none" aria-hidden="true" />

            {/* Column 2: Seats Remaining */}
            <div className="flex-1 min-w-0 pl-1">
              <div className="text-[20px] sm:text-[22px] font-bold text-ink leading-tight">{seatCapacity}</div>
              <div className="text-[11.5px] sm:text-[12px] text-[#4d5670] font-medium leading-tight mt-0.5 whitespace-nowrap">
                seats remaining
              </div>
            </div>

            {/* Divider 2 */}
            <div className="h-9 sm:h-10 w-[1px] bg-[#EFEFEF] flex-none" aria-hidden="true" />

            {/* Column 3: Apply By */}
            <div className="flex-1 min-w-0 pl-1">
              <div className="text-[20px] sm:text-[22px] font-bold text-ink leading-tight whitespace-nowrap">{deadlineShort}</div>
              <div className="text-[11.5px] sm:text-[12px] text-[#4d5670] font-medium leading-tight mt-0.5 whitespace-nowrap">
                Apply by
              </div>
            </div>
          </div>

          {/* Footer Link */}
          <div className="mt-4 pt-1">
            <Link
              href="/ai-programme"
              className="inline-block text-[13px] sm:text-sm font-semibold text-ink underline underline-offset-4 hover:text-blue-link transition-colors"
            >
              View details
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AccountHeroSection
