'use client'

import React from 'react'
import Link from 'next/link'
import Label from '@/components/ui/Label'
import PixelArrow from '@/components/ui/PixelArrow'
import {
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  FileText,
  Calendar,
  ArrowRight,
} from 'lucide-react'
import { formatINR } from '@/app/(admin)/admin/_utils/formatters'

export interface ApplicationStatusCardProps {
  status: string
  isAssessmentSubmitted: boolean
  isAssessmentInProgress: boolean
  inProgressStep?: number
  credits: number
  cohortName?: string
  deadlineDate?: string
  scholarshipBand?: string
  finalFee?: number
}

export default function ApplicationStatusCard({
  status,
  isAssessmentSubmitted,
  isAssessmentInProgress,
  inProgressStep = 0,
  credits,
  cohortName = 'Cohort 1',
  deadlineDate = 'TBA',
  scholarshipBand,
  finalFee,
}: ApplicationStatusCardProps) {
  // Determine display configuration based on status
  let badgeText = 'Application in progress'
  let badgeVariant: 'default' | 'ink' = 'ink'
  let dotVariant: 'yellow' | 'ink' | 'blue' | 'green' = 'blue'
  let title = 'Complete your application'
  let description = 'Read the five introductory cards, then complete the 20–25 minute adaptive assessment to start your faculty evaluation.'
  let ctaText = 'Explore five cards'
  let ctaHref = '/account/programme'
  let cardBgClass = 'bg-white border-[var(--line-2)]'

  if (status === 'enrolled') {
    badgeText = 'Enrolment Confirmed'
    badgeVariant = 'ink'
    dotVariant = 'green'
    title = `Seat Confirmed for ${cohortName}`
    description = `Your seat is locked for ${cohortName}. We are preparing your onboarding materials and studio pod assignment.`
    ctaText = 'View enrolment & seat details'
    ctaHref = '/account/status/selected'
    cardBgClass = 'bg-emerald-50/40 border-emerald-200'
  } else if (status === 'selected') {
    badgeText = 'Offer Received · Action Needed'
    badgeVariant = 'default'
    dotVariant = 'green'
    title = `🎉 Congratulations! You have an offer for ${cohortName}`
    description = `Your scholarship has been approved. Review your tuition breakdown and lock your seat before ${deadlineDate}.`
    ctaText = 'Review offer & confirm seat'
    ctaHref = '/account/status/selected'
    cardBgClass = 'bg-[var(--yellow)]/15 border-[var(--yellow)]/80'
  } else if (status === 'on_hold') {
    badgeText = 'Application On Hold'
    badgeVariant = 'ink'
    dotVariant = 'yellow'
    title = `You're on our priority shortlist for ${cohortName}`
    description = 'Your application is strong enough to keep open while seats finalize. If a place opens or further discussion is needed, we will notify you here.'
    ctaText = 'View shortlist status'
    ctaHref = '/account/status/on-hold'
    cardBgClass = 'bg-amber-50/40 border-amber-200'
  } else if (status === 'rejected' || status === 'not_selected') {
    badgeText = 'Decision Available'
    badgeVariant = 'ink'
    dotVariant = 'ink'
    title = 'Application decision & next pathways'
    description = 'Thank you for your application. Review personal feedback from Juily & JB and next steps for later cohort admissions.'
    ctaText = 'View decision & feedback'
    ctaHref = '/account/status/not-selected'
    cardBgClass = 'bg-slate-50 border-[var(--line-2)]'
  } else if (isAssessmentSubmitted || status === 'under_review' || status === 'submitted') {
    badgeText = 'Faculty Review in Progress'
    badgeVariant = 'default'
    dotVariant = 'yellow'
    title = 'Your assessment is under faculty review'
    description = 'Juily and JB are currently evaluating your adaptive responses and video response. You will receive an update here within 3 working days.'
    ctaText = 'See evaluation status'
    ctaHref = '/account/status/submitted'
    cardBgClass = 'bg-white border-[var(--line-2)]'
  } else if (isAssessmentInProgress) {
    badgeText = `Assessment in Progress · Step ${inProgressStep + 1} of 16`
    badgeVariant = 'default'
    dotVariant = 'blue'
    title = 'Resume your adaptive assessment'
    description = `You left off at Step ${inProgressStep + 1}. All your previous answers are safely saved on the server and waiting for you.`
    ctaText = `Resume assessment (Step ${inProgressStep + 1})`
    ctaHref = '/account/assessment'
    cardBgClass = 'bg-[var(--yellow)]/10 border-[var(--yellow)]/60'
  }

  return (
    <section className="mb-8" aria-label="Current Application Status">
      <div
        className={`rounded-3xl border p-6 sm:p-7 shadow-2xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 ${cardBgClass}`}
      >
        {/* Left Information Column */}
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex items-center gap-2">
            <Label dot dotVariant={dotVariant} variant={badgeVariant}>
              {badgeText}
            </Label>
            {credits > 0 && (
              <span className="text-3xs font-mono font-semibold px-2 py-0.5 rounded-full bg-white border border-[var(--line-2)] text-[var(--ink)]">
                +{formatINR(credits)} credits
              </span>
            )}
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-[var(--ink)] tracking-tight">
            {title}
          </h2>

          <p className="text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed">
            {description}
          </p>

          {/* Quick Micro Status Line */}
          <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-2xs text-[var(--fg-3)]">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[var(--dim)]" />
              <span>Target: {cohortName}</span>
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[var(--dim)]" />
              <span>Deadline: {deadlineDate}</span>
            </span>
            {finalFee !== undefined && (
              <span className="flex items-center gap-1 font-semibold text-[var(--ink)]">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Net Tuition: {formatINR(finalFee)}</span>
              </span>
            )}
          </div>
        </div>

        {/* Right CTA Button */}
        <div className="shrink-0 self-start md:self-center">
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff952] border border-[var(--ink)]/15 shadow-2xs transition-all hover:translate-x-0.5 cursor-pointer"
          >
            <span>{ctaText}</span>
            <PixelArrow sizeVariant="sm" variant="dark" />
          </Link>
        </div>
      </div>
    </section>
  )
}
