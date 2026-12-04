'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Label from '@/components/ui/Label'
import Button from '@/components/ui/Button'
import styles from './BeforeYouBegin.module.css'
import { updateStudentChecklistAction } from '@/app/(frontend)/_actions/studentAuth'

export interface AssessmentChecklistSectionProps {
  isAssessmentInProgress?: boolean
  inProgressStep?: number
  isAssessmentSubmitted?: boolean
  startDateLabel?: string
  initialChecked?: {
    c1?: boolean
    c2?: boolean
    c3?: boolean
    c4?: boolean
    c5?: boolean
  }
}

export const AssessmentChecklistSection: React.FC<AssessmentChecklistSectionProps> = ({
  isAssessmentInProgress = false,
  inProgressStep = 1,
  isAssessmentSubmitted = false,
  startDateLabel = 'TBA',
  initialChecked,
}) => {
  const router = useRouter()
  const [checkedItems, setCheckedItems] = useState({
    c1: initialChecked?.c1 ?? isAssessmentInProgress,
    c2: initialChecked?.c2 ?? isAssessmentInProgress,
    c3: initialChecked?.c3 ?? isAssessmentInProgress,
    c4: initialChecked?.c4 ?? isAssessmentInProgress,
    c5: initialChecked?.c5 ?? isAssessmentInProgress,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleToggle = (id: keyof typeof checkedItems) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const tickedCount = Object.values(checkedItems).filter(Boolean).length
  const totalCount = 5
  const allTicked = tickedCount === totalCount
  const progressPercent = Math.round((tickedCount / totalCount) * 100)

  const handleBegin = async (e: React.MouseEvent) => {
    if (!allTicked || isSubmitting) {
      e.preventDefault()
      return
    }

    setIsSubmitting(true)

    // Push GTM dataLayer event for assessment checklist start
    if (typeof window !== 'undefined') {
      const win = window as unknown as { dataLayer?: Record<string, unknown>[] }
      win.dataLayer = win.dataLayer || []
      win.dataLayer.push({
        event: 'form_submission',
        form_id: 'assessment-checklist-form',
        form_name: 'before_you_begin_checklist',
      })
    }

    await updateStudentChecklistAction({
      checklistHardware: checkedItems.c1,
      checklistTools: checkedItems.c2,
      checklistAttendance: checkedItems.c3,
      checklistIntegrity: checkedItems.c4,
      checklistDiscoveryBooked: checkedItems.c5,
    })

    router.refresh()
    router.push('/account/assessment')
  }

  return (
    <>
      {/* Lightbulb Thought Banner */}
      <p className="mt-8 flex items-center gap-3 text-[16px] font-medium text-ink">
        <span className="ico sm" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false" className="!h-5 !w-5">
            <path
              d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        We&apos;re evaluating how you think, not how perfect your answers are.
      </p>

      {/* Interactive Glass Confirmation Form */}
      <form
        id="assessment-checklist-form"
        className="glass mt-8 flex flex-col gap-4 rounded-[28px] p-7"
        aria-labelledby="ready-h"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="ready-h" className="text-[22px] font-semibold tracking-[-0.03em] text-ink">
            Before you start, confirm:
          </h2>
          <Label>
            <b className="font-semibold text-ink">{tickedCount}</b> of {totalCount} ticked
          </Label>
        </div>

        {/* Progress Bar */}
        <span className={styles.pbar}>
          <i style={{ width: `${progressPercent}%` }} />
        </span>

        {/* Checkbox 1 */}
        <label
          htmlFor="c1"
          className="flex cursor-pointer items-start gap-3 text-[15.5px] text-fg select-none"
        >
          <input
            id="c1"
            type="checkbox"
            checked={checkedItems.c1}
            onChange={() => handleToggle('c1')}
            className="mt-1 h-5 w-5 accent-[#132855] rounded cursor-pointer"
          />
          <span>
            I&apos;ve read{' '}
            <Link
              className="underline underline-offset-[3px] text-ink hover:text-ink/80 transition-colors"
              href="/account/programme"
            >
              what I&apos;ll learn and build
            </Link>
          </span>
        </label>

        {/* Checkbox 2 */}
        <label
          htmlFor="c2"
          className="flex cursor-pointer items-start gap-3 text-[15.5px] text-fg select-none"
        >
          <input
            id="c2"
            type="checkbox"
            checked={checkedItems.c2}
            onChange={() => handleToggle('c2')}
            className="mt-1 h-5 w-5 accent-[#132855] rounded cursor-pointer"
          />
          <span>
            I understand{' '}
            <Link
              className="underline underline-offset-[3px] text-ink hover:text-ink/80 transition-colors"
              href="/account/selection"
            >
              how selection works
            </Link>
          </span>
        </label>

        {/* Checkbox 3 */}
        <label
          htmlFor="c3"
          className="flex cursor-pointer items-start gap-3 text-[15.5px] text-fg select-none"
        >
          <input
            id="c3"
            type="checkbox"
            checked={checkedItems.c3}
            onChange={() => handleToggle('c3')}
            className="mt-1 h-5 w-5 accent-[#132855] rounded cursor-pointer"
          />
          <span>
            I&apos;ve seen{' '}
            <Link
              className="underline underline-offset-[3px] text-ink hover:text-ink/80 transition-colors"
              href="/account/fees"
            >
              the fees, instalments and scholarship details
            </Link>
          </span>
        </label>

        {/* Checkbox 4 */}
        <label
          htmlFor="c4"
          className="flex cursor-pointer items-start gap-3 text-[15.5px] text-fg select-none"
        >
          <input
            id="c4"
            type="checkbox"
            checked={checkedItems.c4}
            onChange={() => handleToggle('c4')}
            className="mt-1 h-5 w-5 accent-[#132855] rounded cursor-pointer"
          />
          <span>I can attend in person in Pune from {startDateLabel}</span>
        </label>

        {/* Checkbox 5 */}
        <label
          htmlFor="c5"
          className="flex cursor-pointer items-start gap-3 text-[15.5px] text-fg select-none"
        >
          <input
            id="c5"
            type="checkbox"
            checked={checkedItems.c5}
            onChange={() => handleToggle('c5')}
            className="mt-1 h-5 w-5 accent-[#132855] rounded cursor-pointer"
          />
          <span>I&apos;m ready to complete this in one attempt, in my own words</span>
        </label>

        {/* Action Button & Note */}
        <div className="mt-2 flex flex-wrap items-center gap-4">
          <Button
            id="begin"
            variant="primary"
            disabled={!allTicked || isAssessmentSubmitted}
            onClick={isAssessmentSubmitted ? undefined : handleBegin}
            className={(!allTicked || isAssessmentSubmitted) ? '!opacity-40 !pointer-events-none' : ''}
            aria-disabled={!allTicked || isAssessmentSubmitted}
          >
            {isAssessmentSubmitted
              ? 'Assessment already completed ✓'
              : isAssessmentInProgress
              ? `Resume assessment (Step ${inProgressStep} of 16)`
              : 'Begin the assessment'}
          </Button>
          <span className="text-[13.5px] text-fg-3">
            {isAssessmentSubmitted
              ? 'Your assessment has been submitted. You cannot start another attempt without faculty approval.'
              : isAssessmentInProgress
              ? `You previously reached Step ${inProgressStep}. Click to resume where you left off.`
              : 'The button turns on when all five are ticked.'}
          </span>
        </div>
      </form>

      {/* Navigation Return */}
      <div className="mt-8">
        <Button href="/account" variant="ghost">
          Back to dashboard
        </Button>
      </div>
    </>
  )
}

export default AssessmentChecklistSection

