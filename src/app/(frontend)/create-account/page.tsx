import React from 'react'
import type { Metadata } from 'next'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import Chip from '@/components/ui/Chip'
import Label from '@/components/ui/Label'
import AnswerCard from '@/components/ui/AnswerCard'
import AccessTimeline from '@/components/auth/AccessTimeline'
import CreateAccountForm from './_components/CreateAccountForm'
import { getAuthenticatedStudent } from '@/app/(frontend)/_actions/studentAuth'
import { getCampusSettingsAction, getPublicAdmissionDetailsAction } from '@/app/(admin)/_actions/settingsActions'
import { COHORT_FINANCE_DEFAULTS } from '@/lib/cohortFinance'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Create Your Account: Request Access | Studio Incubator',
  description:
    'Request access to the gated programme area: full programme details, your fee and scholarship details, and the application assessment. Details are verified before a password is shared.',
  alternates: {
    canonical: 'https://www.studioincubator.com/create-account',
  },
  openGraph: {
    title: 'Create Your Account: Request Access | Studio Incubator',
    description:
      'Request access to the gated programme area: full programme details, your fee and scholarship details, and the application assessment. Details are verified before a password is shared.',
    url: 'https://www.studioincubator.com/create-account',
    siteName: 'Studio Incubator',
    locale: 'en_IN',
    type: 'website',
  },
}

export default async function CreateAccountPage() {
  const student = await getAuthenticatedStudent()
  if (student) {
    redirect('/account')
  }

  const [admissionDetails, settings] = await Promise.all([
    getPublicAdmissionDetailsAction().catch(() => null),
    getCampusSettingsAction().catch(() => null),
  ])

  const cohort = admissionDetails?.activeCohort || {
    name: COHORT_FINANCE_DEFAULTS.name,
    termLabel: COHORT_FINANCE_DEFAULTS.termLabel,
    deadlineLabel: COHORT_FINANCE_DEFAULTS.deadlineLabel,
    seatCapacity: COHORT_FINANCE_DEFAULTS.seatCapacity,
    launchOfferFee: settings?.launchOfferFee ?? COHORT_FINANCE_DEFAULTS.launchOfferFee,
    standardFee: settings?.standardFee ?? COHORT_FINANCE_DEFAULTS.standardFee,
    depositAmount: settings?.depositAmount ?? COHORT_FINANCE_DEFAULTS.depositAmount,
  }

  const formattedBonus = `₹${COHORT_FINANCE_DEFAULTS.signupCredit.toLocaleString('en-IN')}`
  const formattedFee = '₹' + (cohort.launchOfferFee || COHORT_FINANCE_DEFAULTS.launchOfferFee).toLocaleString('en-IN')

  return (
    <section className="wrap pt-10 pb-[clamp(80px,9vw,120px)]">
      {/* Breadcrumb Navigation */}
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Create account' },
        ]}
      />

      {/* Main Two-Column Layout */}
      <div className="mt-8 grid items-start gap-[clamp(28px,4vw,56px)] lg:grid-cols-[1.05fr_.95fr]">
        {/* Left Column: Context, Heading, Verification FAQ & Access Steps */}
        <div className="flex flex-col gap-7">
          {/* Status & Cohort Chips */}
          <div className="flex flex-wrap gap-2.5">
            <Chip variant="light-yellow">Gated programme area</Chip>
            <Chip>{cohort.name} · apply by {cohort.deadlineLabel}</Chip>
          </div>

          {/* Page Display Heading */}
          <h1 className="d1">
            Start with <span className="grey">{formattedBonus}.</span>
          </h1>

          {/* Quick FAQ / Why do we verify */}
          <AnswerCard label="In short · Why do we verify?">
            The full module plan, fees for your band and the application assessment
            are only for genuine applicants. Request access with your LinkedIn
            profile; once our team verifies you, we email your password and add your{' '}
            {formattedBonus} credit, which brings a one-time {cohort.name} fee down towards{' '}
            {formattedFee}.
          </AnswerCard>

          {/* Timeline Card: How access works */}
          <div className="card rounded-[28px] border border-[var(--line)] bg-white p-6">
            <Label variant="ink">How access works</Label>
            <div className="mt-6">
              <AccessTimeline creditBonusText={`Plus your ${formattedBonus} credit`} />
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Create Account Form Card */}
        <div className="lg:sticky lg:top-28">
          <CreateAccountForm settings={settings} />
        </div>
      </div>
    </section>
  )
}
