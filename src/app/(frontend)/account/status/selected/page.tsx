import React from 'react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { cohorts, students } from '@/db/schema'
import Button from '@/components/ui/Button'
import StatusBadge from '../_components/StatusBadge'
import { SelectedPortalClient } from './_components/SelectedPortalClient'
import { getAuthenticatedStudent } from '@/app/(frontend)/_actions/studentAuth'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { formatDate } from '@/app/(admin)/admin/_utils/formatters'
import { computeNetPayableFee, COHORT_FINANCE_DEFAULTS, toTitleCase } from '@/lib/cohortFinance'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: "You're selected | Studio Incubator",
  description:
    'In-person AI course in Pune: 12 weeks, 320 hours, AI Product Design and Agentic AI. Build and defend a real AI capstone. No coding needed.',
  alternates: {
    canonical: 'https://www.studioincubator.com/account/status/selected',
  },
}

export default async function AccountStatusSelectedPage() {
  const [student, settings] = await Promise.all([
    getAuthenticatedStudent(),
    getCampusSettingsAction().catch(() => null),
  ])

  // Route protection: candidates can only view the formal offer & fee structure once "Issue Seat Offer" is executed
  if (!student || (student.status !== 'selected' && student.status !== 'enrolled')) {
    redirect('/account')
  }

  // Fetch student's assigned cohort or current active cohort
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
    if (!cohort) {
      const [c] = await db.select().from(cohorts).limit(1)
      cohort = c
    }
  } catch (err) {
    console.error('Failed to query cohort in selected page:', err)
  }

  const cohortName = cohort?.name || COHORT_FINANCE_DEFAULTS.name
  const seatCapacity = cohort?.seatCapacity || COHORT_FINANCE_DEFAULTS.seatCapacity
  const cohortStartDate = cohort?.startDate ? formatDate(cohort.startDate) : COHORT_FINANCE_DEFAULTS.startDateLabel
  const deadlineDate = cohort?.applicationDeadline ? formatDate(cohort.applicationDeadline) : COHORT_FINANCE_DEFAULTS.deadlineLabel

  const standardFee = cohort?.standardFee ?? settings?.standardFee ?? COHORT_FINANCE_DEFAULTS.standardFee
  const launchOfferFee = cohort?.launchOfferFee ?? settings?.launchOfferFee ?? COHORT_FINANCE_DEFAULTS.launchOfferFee
  const depositAmount = cohort?.depositAmount ?? settings?.depositAmount ?? COHORT_FINANCE_DEFAULTS.depositAmount

  const displayName = toTitleCase(student?.name?.split(' ')[0] || 'there')
  const credits = student?.creditsEarned ?? COHORT_FINANCE_DEFAULTS.signupCredit
  const scholarship = student?.scholarshipAmount ?? 0
  const additionalDiscount = student?.additionalDiscount ?? 0
  const hasUiuxAddon = Boolean(student?.hasUiuxAddon)
  const uiuxAddonFee = student?.uiuxAddonFee || settings?.uiuxAddonFee || COHORT_FINANCE_DEFAULTS.uiuxAddonFee

  // Recalculate using unified single source of truth
  const calculatedNetFee = computeNetPayableFee({
    launchOfferFee,
    credits,
    scholarshipAmount: scholarship,
    additionalDiscount,
    hasUiuxAddon,
    uiuxAddonFee,
  })
  const finalFee = calculatedNetFee

  const isEmiPlan = student?.paymentOption === 'instalments_4x'
  const expectedDbFee = isEmiPlan
    ? computeNetPayableFee({
        launchOfferFee,
        credits: student?.applyCreditsToEmi ? credits : 0,
        scholarshipAmount: student?.applyScholarshipToEmi ? scholarship : 0,
        additionalDiscount,
        hasUiuxAddon,
        uiuxAddonFee,
      })
    : calculatedNetFee

  // Self-heal student finalFee and netPayableFee in DB if drifted
  if (student?.id && (student.finalFee !== expectedDbFee || student.netPayableFee !== expectedDbFee)) {
    db.update(students)
      .set({ finalFee: expectedDbFee, netPayableFee: expectedDbFee, updatedAt: new Date() })
      .where(eq(students.id, student.id))
      .catch((err) => console.error('[SelectedPortal] Error updating student fee in DB:', err))
  }
  const isSeatConfirmed = Boolean(student?.seatConfirmed || student?.status === 'enrolled')

  // Resolve assigned payment gateway / bank account for this candidate
  const gateways = settings?.paymentGateways || []
  const defaultGateway = gateways.find((g) => g.isDefault) || gateways[0]
  const assignedGateway =
    (student?.paymentGatewayId && gateways.find((g) => g.id === student.paymentGatewayId)) ||
    defaultGateway

  return (
    <div className="wrap pt-10 pb-24 font-sans">
      <div className="w-full max-w-7xl mx-auto flex flex-col gap-8">
        {/* Top Header & Offer Celebration */}
        <div className="space-y-4">
          <StatusBadge variant={isSeatConfirmed ? 'selected' : 'selected'} />

          <h1 className="d2">
            Congratulations, {displayName}.{' '}
            <span className="grey">You have a seat in {cohortName}.</span>
          </h1>

          <p className="lead max-w-[70ch]">
            You&apos;re one of {seatCapacity} people starting on {cohortStartDate}. Review your complete offer, payment options and confirm your seat reservation below.
          </p>
        </div>

        {/* 2-Column Master Grid orchestrated by SelectedPortalClient */}
        <SelectedPortalClient
          initialSeatConfirmed={isSeatConfirmed}
          initialPaymentOption={student?.paymentOption || 'unpaid'}
          cohortName={cohortName}
          standardFee={standardFee}
          launchOfferFee={launchOfferFee}
          credits={credits}
          scholarship={scholarship}
          additionalDiscount={additionalDiscount}
          additionalDiscountReason={student?.additionalDiscountReason}
          hasUiuxAddon={hasUiuxAddon}
          uiuxAddonFee={uiuxAddonFee}
          finalFee={finalFee}
          depositAmount={depositAmount}
          depositPaid={Boolean(student?.depositPaid)}
          remainingPaid={Boolean(student?.remainingPaid)}
          deadlineDate={deadlineDate}
          cohortStartDate={cohortStartDate}
          applyCreditsToEmi={Boolean(student?.applyCreditsToEmi)}
          applyScholarshipToEmi={Boolean(student?.applyScholarshipToEmi)}
          displayName={displayName}
          studentName={student?.name || displayName}
          studentEmail={student?.email || ''}
          existingUtr={student?.depositTransactionRef}
          upiEnabled={assignedGateway ? assignedGateway.upiEnabled : (settings?.upiEnabled ?? true)}
          upiId={assignedGateway?.upiId || settings?.upiId || 'studioincubator@icici'}
          upiPayeeName={assignedGateway?.upiPayeeName || settings?.upiPayeeName || 'Studio Incubator'}
          bankTransferEnabled={assignedGateway ? assignedGateway.bankTransferEnabled : (settings?.bankTransferEnabled ?? true)}
          bankAccountNumber={assignedGateway?.bankAccountNumber || settings?.bankAccountNumber || '001234567890'}
          bankIfsc={assignedGateway?.bankIfsc || settings?.bankIfsc || 'ICIC0000012'}
          bankName={assignedGateway?.bankName || settings?.bankName || 'ICICI Bank'}
          bankBranch={assignedGateway?.bankBranch || settings?.bankBranch || 'Shivajinagar, Pune'}
          bankBeneficiaryName={assignedGateway?.bankBeneficiaryName || settings?.bankBeneficiaryName || 'Studio Incubator Pvt Ltd'}
          whatsappPhone={assignedGateway?.paymentContactWhatsapp || settings?.whatsappPhone || '+91 70305 08822'}
          supportEmail={assignedGateway?.paymentContactEmail || settings?.supportEmail || 'hello@studioincubator.com'}
          initialShares={student?.creditEvents?.socialShares as any}
        />

        {/* Back to Dashboard Navigation */}
        <div className="pt-2">
          <Button href="/account" variant="ghost" className="self-start">
            ← Back to dashboard
          </Button>
        </div>
      </div>
    </div>
  )
}
