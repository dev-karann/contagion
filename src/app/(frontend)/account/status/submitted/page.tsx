import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import Label from '@/components/ui/Label'
import Button from '@/components/ui/Button'
import StatusBadge from '../_components/StatusBadge'
import styles from '../_components/Status.module.css'
import { getAuthenticatedStudent } from '@/app/(frontend)/_actions/studentAuth'
import { formatINR, toTitleCase } from '@/app/(admin)/admin/_utils/formatters'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Application submitted | Studio Incubator',
  description:
    'In-person AI course in Pune: 12 weeks, 320 hours, AI Product Design and Agentic AI. Build and defend a real AI capstone. No coding needed.',
  alternates: {
    canonical: 'https://www.studioincubator.com/account/status/submitted',
  },
}

export default async function AccountStatusSubmittedPage() {
  const student = await getAuthenticatedStudent()
  const displayName = toTitleCase(student?.name?.split(' ')[0] || 'there')
  const credits = student?.creditsEarned ?? 2000

  return (
    <>
      <div className="wrap pt-12 pb-24 font-sans">
        <div className="mx-auto flex max-w-[880px] flex-col gap-6">
          {/* Status Badge */}
          <StatusBadge variant="submitted" />

          {/* Heading */}
          <h1 className="d2">
            Thank you, {displayName}.{' '}
            <span className="grey">We&apos;ve got your application.</span>
          </h1>

          {/* Answer / Credits Callout */}
          <div className="answer">
            <p>
              ₹4,000 has been added to your credits. You now have {formatINR(credits)} off a
              one-time fee.
            </p>
          </div>

          {/* 3-Step Timeline */}
          <ol
            className={`${styles.steps} mt-4`}
            style={{ '--n': 3 } as React.CSSProperties}
          >
            <li>
              <Label variant="ink">Now</Label>
              <strong className="text-[19px] text-ink">
                We review your answers
              </strong>
              <span className="text-[14.5px] text-fg-2">
                Within 3 working days.
              </span>
            </li>
            <li>
              <Label>Next</Label>
              <strong className="text-[19px] text-ink">A conversation</strong>
              <span className="text-[14.5px] text-fg-2">
                Juily or JB will email or call you to set a time.
              </span>
            </li>
            <li>
              <Label>Then</Label>
              <strong className="text-[19px] text-ink">Your decision</strong>
              <span className="text-[14.5px] text-fg-2">
                Shown here, with your scholarship amount and net fee if selected.
              </span>
            </li>
          </ol>

          {/* Action Cards Grid */}
          <div className="mt-4 grid gap-[18px] sm:grid-cols-2">
            <div className="card flex flex-col gap-2 p-6">
              <Label variant="ink">While you wait</Label>
              <p className="text-[15px] text-fg-2">
                Come to a free readiness session and see the full module plan in
                person.
              </p>
              <Button
                href="/book-a-session"
                variant="ghost"
                className="btn-sm self-start mt-auto"
              >
                Book a session
              </Button>
            </div>

            <div className="card flex flex-col gap-2 p-6">
              <Label variant="ink">Questions?</Label>
              <p className="text-[15px] text-fg-2">
                Ask SIA, our AI assistant, in the chat any time.
              </p>
              <button
                type="button"
                data-sia-open="true"
                className="btn btn-ghost btn-sm self-start mt-auto cursor-pointer"
              >
                Ask SIA
              </button>
            </div>
          </div>

          {/* Back to Dashboard */}
          <Button href="/account" variant="primary" className="self-start mt-2">
            Back to dashboard
          </Button>
        </div>
      </div>
    </>
  )
}
