import React from 'react'
import type { Metadata } from 'next'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { cohorts } from '@/db/schema'
import Label from '@/components/ui/Label'
import Button from '@/components/ui/Button'
import StatusBadge from '../_components/StatusBadge'
import { getAuthenticatedStudent } from '@/app/(frontend)/_actions/studentAuth'
import { formatINR, toTitleCase } from '@/app/(admin)/admin/_utils/formatters'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Application on hold | Studio Incubator',
  description:
    'In-person AI course in Pune: 12 weeks, 320 hours, AI Product Design and Agentic AI. Build and defend a real AI capstone. No coding needed.',
  alternates: {
    canonical: 'https://www.studioincubator.com/account/status/on-hold',
  },
}

export default async function AccountStatusOnHoldPage() {
  const student = await getAuthenticatedStudent()
  const displayName = toTitleCase(student?.name?.split(' ')[0] || 'there')
  const credits = student?.creditsEarned ?? 2000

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
          <StatusBadge variant="on-hold" />

          {/* Heading & Lead */}
          <h1 className="d2">
            You&apos;re on our shortlist, {displayName}.{' '}
            <span className="grey">We need a little more time.</span>
          </h1>

          <p className="lead max-w-[62ch]">
            Your application is strong enough to keep open. Either all {seatCapacity} seats
            in {cohortName} are currently offered, or we&apos;d like one more conversation before
            finalizing.
          </p>

          {/* 3 Status Cards */}
          <div className="grid gap-[18px] sm:grid-cols-3">
            <div className="card flex flex-col gap-2 p-6">
              <Label variant="ink">If a seat opens</Label>
              <p className="text-[15px] text-fg-2">
                We&apos;ll notify you here on your dashboard and by email straight away.
              </p>
            </div>

            <div className="card flex flex-col gap-2 p-6">
              <Label variant="ink">If we need to talk</Label>
              <p className="text-[15px] text-fg-2">
                Juily or JB will message you directly to set up a quick 15-minute call.
              </p>
            </div>

            <div className="card flex flex-col gap-2 p-6">
              <Label variant="ink">Your credits</Label>
              <p className="text-[15px] text-fg-2">
                Your earned {formatINR(credits)} credits stay locked and carry forward unconditionally.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 mt-2">
            <Button href="/start-a-project#enquiry" variant="primary">
              Talk to us
            </Button>
            <Button href="/account" variant="ghost">
              Back to dashboard
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
