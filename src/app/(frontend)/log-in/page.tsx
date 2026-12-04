import React from 'react'
import type { Metadata } from 'next'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import Chip from '@/components/ui/Chip'
import Label from '@/components/ui/Label'
import AnswerCard from '@/components/ui/AnswerCard'
import AccessTimeline from '@/components/auth/AccessTimeline'
import LoginForm from './_components/LoginForm'
import { getAuthenticatedStudent } from '@/app/(frontend)/_actions/studentAuth'
import { getCampusSettingsAction, getPublicAdmissionDetailsAction } from '@/app/(admin)/_actions/settingsActions'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Log In | Studio Incubator',
  description:
    'Log in to your Studio Incubator account with the password we emailed after verification.',
  alternates: {
    canonical: 'https://www.studioincubator.com/log-in',
  },
  openGraph: {
    title: 'Log In | Studio Incubator',
    description:
      'Log in to your Studio Incubator account with the password we emailed after verification.',
    url: 'https://www.studioincubator.com/log-in',
    siteName: 'Studio Incubator',
    locale: 'en_IN',
    type: 'website',
  },
}

interface LoginPageProps {
  searchParams?: Promise<{ redirect?: string }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const resolvedParams = searchParams ? await searchParams : {}
  const targetDestination =
    resolvedParams.redirect &&
    resolvedParams.redirect.startsWith('/') &&
    !resolvedParams.redirect.startsWith('//')
      ? resolvedParams.redirect
      : '/account'

  const student = await getAuthenticatedStudent()
  if (student) {
    redirect(targetDestination)
  }

  const [admissionDetails, settings] = await Promise.all([
    getPublicAdmissionDetailsAction().catch(() => null),
    getCampusSettingsAction().catch(() => null),
  ])

  const cohort = admissionDetails?.activeCohort || {
    name: 'Cohort 1',
    deadlineLabel: 'TBA',
  }

  const hoursNotice = settings?.enquiriesHours || 'Mon–Sat, 9 am–6 pm'

  return (
    <section className="wrap pt-10 pb-[clamp(80px,9vw,120px)]">
      {/* Breadcrumb Navigation */}
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Log in' }]} />

      {/* Main Two-Column Layout */}
      <div className="mt-8 grid items-start gap-[clamp(28px,4vw,56px)] lg:grid-cols-[1.05fr_.95fr]">
        {/* Left Column: Context, Heading, Password Help & Access Steps */}
        <div className="flex flex-col gap-7">
          {/* Status & Cohort Chips */}
          <div className="flex flex-wrap gap-2.5">
            <Chip variant="light-yellow">Gated programme area</Chip>
            <Chip>{cohort.name} · apply by {cohort.deadlineLabel}</Chip>
          </div>

          {/* Page Display Heading */}
          <h1 className="d1">
            Welcome <span className="grey">back.</span>
          </h1>

          {/* Quick FAQ / Where is my password */}
          <AnswerCard label="In short · Where is my password?">
            We email it once our team has verified your details, usually within
            1 working hour of your request ({hoursNotice}). Check your spam
            folder if you can&apos;t see it.
          </AnswerCard>

          {/* Timeline Card: How access works */}
          <div className="card rounded-[28px] border border-[var(--line)] bg-white p-6">
            <Label variant="ink">How access works</Label>
            <div className="mt-6">
              <AccessTimeline creditBonusText="Plus your ₹2,000 credit" />
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Log In Form Card */}
        <div className="lg:sticky lg:top-28">
          <LoginForm />
        </div>
      </div>
    </section>
  )
}
