import React from 'react'
import type { Metadata } from 'next'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import Chip from '@/components/ui/Chip'
import Label from '@/components/ui/Label'
import AnswerCard from '@/components/ui/AnswerCard'
import ResetPasswordForm from './_components/ResetPasswordForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Set New Password | Studio Incubator',
  description: 'Enter your verification token and set a new password for your Studio Incubator account.',
  alternates: {
    canonical: 'https://www.studioincubator.com/reset-password',
  },
}

interface ResetPasswordPageProps {
  searchParams: Promise<{
    token?: string
    email?: string
  }>
}

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const resolvedParams = await searchParams
  const token = resolvedParams?.token || ''
  const email = resolvedParams?.email || ''

  return (
    <section className="wrap pt-10 pb-[clamp(80px,9vw,120px)]">
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Log in', href: '/log-in' },
          { label: 'Reset password' },
        ]}
      />

      <div className="mt-8 grid items-start gap-[clamp(28px,4vw,56px)] lg:grid-cols-[1.05fr_.95fr]">
        {/* Left Column: Security Advice */}
        <div className="flex flex-col gap-7">
          <div className="flex flex-wrap gap-2.5">
            <Chip variant="yellow">Credential Security</Chip>
            <Chip>Encrypted bcrypt storage</Chip>
          </div>

          <h1 className="d1">
            Choose a new <span className="grey">password.</span>
          </h1>

          <AnswerCard label="In short · Password security advice">
            Use a unique password with a mix of letters, numbers, and symbols. We recommend keeping it at least 8 characters long for extra safety.
          </AnswerCard>

          <div className="card rounded-[28px] border border-[var(--line)] bg-white p-6 space-y-4">
            <Label variant="ink">Candidate Access Reminder</Label>
            <p className="text-xs text-[var(--fg-2)] leading-relaxed">
              Once updated, your new password will immediately apply to both the candidate dashboard, project submissions, and any milestone review sessions.
            </p>
          </div>
        </div>

        {/* Right Column: Reset Form */}
        <div className="lg:sticky lg:top-28">
          <ResetPasswordForm initialToken={token} initialEmail={email} />
        </div>
      </div>
    </section>
  )
}
