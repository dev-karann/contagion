import React from 'react'
import type { Metadata } from 'next'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { cohorts } from '@/db/schema'
import Label from '@/components/ui/Label'
import Button from '@/components/ui/Button'
import StatusBadge from '../_components/StatusBadge'
import { getAuthenticatedStudent } from '@/app/(frontend)/_actions/studentAuth'
import { toTitleCase } from '@/app/(admin)/admin/_utils/formatters'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Application decision | Studio Incubator',
  description:
    'In-person AI course in Pune: 12 weeks, 320 hours, AI Product Design and Agentic AI. Build and defend a real AI capstone. No coding needed.',
  alternates: {
    canonical: 'https://www.studioincubator.com/account/status/not-selected',
  },
}

export default async function AccountStatusNotSelectedPage() {
  const student = await getAuthenticatedStudent()
  const displayName = toTitleCase(student?.name?.split(' ')[0] || 'there')

  let cohort = null
  try {
    const slug = student?.cohortSlug
    if (slug) {
      const [c] = await db.select().from(cohorts).where(eq(cohorts.slug, slug)).limit(1)
      cohort = c
    }
    if (!cohort) {
      const [c] = await db.select().from(cohorts).where(eq(cohorts.status, 'open')).limit(1)
      cohort = c
    }
  } catch {}

  const cohortName = cohort?.name || 'Cohort 1'
  const seatCapacity = cohort?.seatCapacity || 12

  return (
    <>
      <div className="wrap pt-12 pb-24 font-sans">
        <div className="mx-auto flex max-w-[880px] flex-col gap-6">
          {/* Status Badge */}
          <StatusBadge variant="not-selected" />

          {/* Heading & Lead */}
          <h1 className="d2">
            Thank you, {displayName}.{' '}
            <span className="grey">It&apos;s not a fit for this cohort.</span>
          </h1>

          <p className="lead max-w-[62ch]">
            This isn&apos;t a judgement on your potential. With only {seatCapacity}{' '}
            seats in {cohortName}, we look for a balanced mix and the right mutual timing. Here are positive
            next steps.
          </p>

          {/* Personalized Faculty Feedback Card if provided in CMS */}
          {student?.feedbackToCandidate && (
            <div className="rounded-[20px] border border-[var(--line-2)] bg-white p-6 shadow-card">
              <Label variant="ink">Personal Feedback from Juily &amp; JB</Label>
              <p className="mt-2 text-[15px] leading-relaxed text-ink font-medium">
                {student.feedbackToCandidate}
              </p>
            </div>
          )}

          {/* 4 Cards Grid */}
          <div className="mt-2 grid gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
            <div className="card flex flex-col gap-2 p-6">
              <Label variant="ink">Ask for feedback</Label>
              <p className="text-[15px] text-fg-2">
                Message us and Juily or JB will share what would strengthen your
                next application.
              </p>
              <Button
                href="/start-a-project#enquiry"
                variant="ghost"
                className="btn-sm mt-auto self-start"
              >
                Ask for feedback
              </Button>
            </div>

            <div className="card flex flex-col gap-2 p-6">
              <Label variant="ink">Build a foundation</Label>
              <p className="text-[15px] text-fg-2">
                Practise UX and AI tools on your own, then reapply for a later
                cohort with stronger work. We can suggest where to start.
              </p>
              <Button
                href="/start-a-project#enquiry"
                variant="ghost"
                className="btn-sm mt-auto self-start"
              >
                Ask us where to start
              </Button>
            </div>

            <div className="card flex flex-col gap-2 p-6">
              <Label variant="ink">Apply again</Label>
              <p className="text-[15px] text-fg-2">
                You can apply for a later cohort. Your earned credits carry forward.
              </p>
              <Button
                href="/account"
                variant="ghost"
                className="btn-sm mt-auto self-start"
              >
                Back to dashboard
              </Button>
            </div>

            <div className="card flex flex-col gap-2 p-6">
              <Label variant="ink">Keep learning</Label>
              <p className="text-[15px] text-fg-2">
                Our plain-language guides on agentic AI, RAG and AI careers.
              </p>
              <Button
                href="/blog"
                variant="ghost"
                className="btn-sm mt-auto self-start"
              >
                Read the blog
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
