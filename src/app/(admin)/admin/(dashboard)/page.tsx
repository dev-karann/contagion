import React from 'react'
import Link from 'next/link'
import {
  Users,
  Clock,
  Layers,
  CalendarDays,
  ArrowRight,
  FolderTree,
  Mail,
  Inbox,
  ChevronRight,
  Image as ImageIcon,
} from 'lucide-react'
import { db } from '@/db'
import {
  students,
  cohorts,
  readinessSessions,
  readinessBookings,
} from '@/db/schema'
import { desc, asc, eq, and, ne } from 'drizzle-orm'
import { isSessionDateInPast } from '@/lib/sessions/bookingRules'
import AdmissionsFunnel from './_components/AdmissionsFunnel'
import AdmissionsTriageDeck, { TriageItem } from './_components/AdmissionsTriageDeck'
import GatesBenchmarkGrid, { GateMetric } from './_components/GatesBenchmarkGrid'
import CandidateQueueTable, { CandidateQueueItem } from './_components/CandidateQueueTable'
import AdmissionsFinanceCard from './_components/AdmissionsFinanceCard'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  let totalApplicants = 0
  let unreviewedCount = 0
  let confirmedCount = 0
  let seatCapacity = 12
  let depositAmount = 10000
  let launchOfferFee = 130000
  let depositsCollected = 0
  let scholarshipsCommitted = 0
  let creditsRedeemed = 0

  let registeredCount = 0
  let checklistCount = 0
  let assessmentCount = 0
  let offersCount = 0
  let enrolledCount = 0

  let nextSessionId: number | null = null
  let nextSessionLabel = 'Upcoming Saturday'
  let nextSessionTime = '10:30 AM – 12:30 PM'
  let nextSessionCapacity = 16
  let nextSessionBooked = 0

  let triageItems: TriageItem[] = []
  let candidateQueueItems: CandidateQueueItem[] = []
  let liveGates: GateMetric[] = []
  let allUpcomingSessions: Array<typeof readinessSessions.$inferSelect> = []

  try {
    // 1. Fetch Students
    const allStudents = await db
      .select()
      .from(students)
      .orderBy(desc(students.createdAt))

    totalApplicants = allStudents.length

    // 2. Fetch Active Cohort (Cohort 1)
    const [c1] = await db
      .select()
      .from(cohorts)
      .where(eq(cohorts.slug, 'cohort-1'))
      .limit(1)

    if (c1) {
      seatCapacity = c1.seatCapacity
      depositAmount = c1.depositAmount
      launchOfferFee = c1.launchOfferFee
    }

    // 3. Funnel stage counts
    registeredCount = totalApplicants
    checklistCount = allStudents.filter(
      (s) =>
        s.checklistSubmittedAt ||
        (s.checklistHardware && s.checklistTools && s.checklistAttendance && s.checklistIntegrity)
    ).length
    assessmentCount = allStudents.filter(
      (s) => s.assessmentSubmitted || Boolean(s.speakingTaskUrl && s.speakingTaskUrl.length > 0)
    ).length
    offersCount = allStudents.filter((s) => s.status === 'selected').length
    enrolledCount = allStudents.filter(
      (s) => s.seatConfirmed || s.status === 'enrolled'
    ).length
    confirmedCount = enrolledCount

    // 4. Financial ledger
    depositsCollected = confirmedCount * depositAmount
    scholarshipsCommitted = allStudents.reduce((acc, s) => acc + (s.scholarshipAmount || 0), 0)
    creditsRedeemed = allStudents.reduce((acc, s) => acc + (s.creditsEarned || 0), 0)

    // 5. Triage queue (items needing staff review)
    triageItems = allStudents
      .filter((s) => {
        const needsVerification = s.status === 'pending_verification' || !s.isVerified
        const hasVideo = Boolean(s.speakingTaskUrl && s.speakingTaskUrl.length > 0)
        const needsVideoScoring = hasVideo && s.speakingTaskScore == null
        const isUnderReview = s.status === 'under_review' || s.status === 'pending_verification'
        return needsVerification || needsVideoScoring || isUnderReview
      })
      .slice(0, 5)
      .map((s) => ({
        id: s.id,
        name: s.name,
        email: s.email,
        background: s.background,
        status: s.status,
        hasVideo: Boolean(s.speakingTaskUrl && s.speakingTaskUrl.length > 0),
        needsVideoScoring: Boolean(s.speakingTaskUrl && s.speakingTaskScore == null),
        needsVerification: s.status === 'pending_verification' || !s.isVerified,
        appliedDate: s.appliedDate || s.createdAt,
      }))

    unreviewedCount = triageItems.length

    // 6. Candidate Queue Table Data
    candidateQueueItems = allStudents.slice(0, 5).map((s) => ({
      id: s.id,
      name: s.name,
      email: s.email,
      phone: s.phone,
      background: s.background,
      status: s.status,
      creditsEarned: s.creditsEarned || 0,
      seatConfirmed: Boolean(s.seatConfirmed),
      hasVideo: Boolean(s.speakingTaskUrl && s.speakingTaskUrl.length > 0),
      appliedDate: s.appliedDate || s.createdAt,
    }))

    // 7. Live Gates 1–8 Aggregation
    const gateDefs = [
      { id: 1, key: 'gate1_aptitude', stage: 'Gate 1', name: 'Aptitude & Logic' },
      { id: 2, key: 'gate2_creative', stage: 'Gate 2', name: 'Creative Portfolio' },
      { id: 3, key: 'gate3_speaking', stage: 'Gate 3', name: 'Spoken Video Pitch' },
      { id: 4, key: 'gate4_literacy', stage: 'Gate 4', name: 'AI Literacy Baseline' },
      { id: 5, key: 'gate5_readiness', stage: 'Gate 5', name: 'Saturday Immersion' },
      { id: 6, key: 'gate6_interview', stage: 'Gate 6', name: 'Faculty Interview' },
      { id: 7, key: 'gate7_technical', stage: 'Gate 7', name: 'Technical Setup' },
      { id: 8, key: 'gate8_board', stage: 'Gate 8', name: 'Academic Board' },
    ]

    liveGates = gateDefs.map((def) => {
      const passedCount = allStudents.filter((s) => {
        const gp = s.gatesProgress as Record<string, boolean> | null
        return gp && gp[def.key] === true
      }).length
      const passRate = totalApplicants > 0 ? Math.round((passedCount / totalApplicants) * 100) : 0
      return {
        ...def,
        passedCount,
        totalCount: totalApplicants,
        passRate,
      }
    })

    // 8. Fetch Readiness Sessions & Bookings
    const sessions = await db
      .select()
      .from(readinessSessions)
      .orderBy(asc(readinessSessions.date))

    allUpcomingSessions = sessions.filter(
      (s) => (s.status === 'open' || s.status === 'full') && !isSessionDateInPast(s.date)
    )

    const openSessions = allUpcomingSessions.filter((s) => s.status === 'open')
    const spotlightSession = openSessions[0] || allUpcomingSessions[0]
    if (spotlightSession) {
      nextSessionId = spotlightSession.id
      nextSessionLabel = spotlightSession.label
      nextSessionTime = spotlightSession.timeSlot
      nextSessionCapacity = spotlightSession.maxCapacity

      const bookings = await db
        .select({ id: readinessBookings.id })
        .from(readinessBookings)
        .where(
          and(
            eq(readinessBookings.sessionId, spotlightSession.id),
            ne(readinessBookings.status, 'cancelled')
          )
        )

      nextSessionBooked = bookings.length
    }
  } catch (err) {
    console.error('Failed to query dashboard statistics:', err)
  }

  const seatsRemaining = Math.max(0, seatCapacity - confirmedCount)
  const occupancyPercentage = Math.round((confirmedCount / seatCapacity) * 100)

  const quickNavWorkspaces = [
    {
      title: 'Cohorts & Pricing',
      desc: 'Capacities & discounts',
      href: '/admin/cohorts',
      icon: Layers,
      badge: `${seatsRemaining} open`,
    },
    {
      title: 'Email Templates',
      desc: 'Candidate triggers',
      href: '/admin/email-templates',
      icon: Mail,
      badge: 'Automated',
    },
    {
      title: 'Web Leads & CRM',
      desc: 'Inquiries & downloads',
      href: '/admin/leads',
      icon: Inbox,
      badge: 'Inbound',
    },
    {
      title: 'Media Library',
      desc: 'Campus & PDF assets',
      href: '/admin/media',
      icon: ImageIcon,
      badge: 'R2 CDN',
    },
  ]

  return (
    <div className="space-y-3.5 font-sans max-w-full">
      {/* 1. Compact Operations Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-1">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--ink)] tracking-tight">
              Admissions Command Center
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--yellow)]/30 text-[var(--ink)] border border-[var(--yellow)]">
              Cohort 1 · Winter 2027
            </span>
          </div>
          <p className="text-xs text-[var(--fg-2)] mt-0.5">
            Admissions pipeline, qualification gates, Saturday sessions, and tuition ledger.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/students"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--yellow)] hover:bg-[#fff940] text-[var(--ink)] font-bold text-xs tracking-tight transition-colors shadow-2xs cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Manage Candidates</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* 2. Unified 2/3 and 1/3 Layout (Starts immediately below header) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 items-start">
        {/* Left Column (2/3 width, lg:col-span-2): KPIs, Funnel, Triage, Candidates, Gates */}
        <div className="lg:col-span-2 space-y-3.5">
          {/* Row 1: Top 3 Admissions KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
            {/* Total Candidates */}
            <div className="bg-white border border-[var(--line-2)] rounded-xl p-3 sm:p-3.5 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11.5px] text-[var(--fg-3)] font-medium">Total Applicants</span>
                <Users className="w-3.5 h-3.5 text-[var(--dim)]" />
              </div>
              <div>
                <div className="text-2xl font-bold text-[var(--ink)] tracking-tight leading-none">
                  {totalApplicants}
                </div>
                <div className="mt-1.5 text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Registered pipeline</span>
                </div>
              </div>
            </div>

            {/* Action Required (Triage Queue) */}
            <div className="bg-white border border-[var(--line-2)] rounded-xl p-3 sm:p-3.5 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11.5px] text-[var(--fg-3)] font-medium">Action Required</span>
                <Clock className="w-3.5 h-3.5 text-[var(--dim)]" />
              </div>
              <div>
                <div className="text-2xl font-bold text-[var(--ink)] tracking-tight leading-none">
                  {unreviewedCount}
                </div>
                <div className="mt-1.5 text-[11px] font-medium">
                  {unreviewedCount > 0 ? (
                    <span className="text-amber-800 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      <span>Pending review</span>
                    </span>
                  ) : (
                    <span className="text-emerald-700 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>All caught up</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Cohort 1 Seats */}
            <div className="bg-white border border-[var(--line-2)] rounded-xl p-3 sm:p-3.5 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11.5px] text-[var(--fg-3)] font-medium">Cohort 1 Seats</span>
                <Layers className="w-3.5 h-3.5 text-[var(--dim)]" />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-[var(--ink)] tracking-tight leading-none">
                    {confirmedCount}
                  </span>
                  <span className="text-[11px] text-[var(--dim)]">
                    / {seatCapacity} confirmed
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--yellow)] transition-all duration-300 rounded-full"
                    style={{ width: `${occupancyPercentage}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10.5px] text-[var(--fg-3)] leading-none">
                  <span>{seatsRemaining} open</span>
                  <span>{occupancyPercentage}% filled</span>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Live 5-Stage Admissions Funnel */}
          <AdmissionsFunnel
            registeredCount={registeredCount}
            checklistCount={checklistCount}
            assessmentCount={assessmentCount}
            offersCount={offersCount}
            enrolledCount={enrolledCount}
          />

          {/* Row 3: Action Required Triage Deck */}
          <AdmissionsTriageDeck items={triageItems} />

          {/* Row 4: Active Candidates Queue Table */}
          <CandidateQueueTable
            candidates={candidateQueueItems}
            totalCandidates={totalApplicants}
          />

          {/* Row 5: Real Selection Gates 1–8 Framework */}
          <GatesBenchmarkGrid gates={liveGates} />
        </div>

        {/* Right Column (1/3 width, lg:col-span-1): Saturday Sessions, Financial Ledger, Quick Workspaces */}
        <div className="space-y-3.5">
          {/* Saturday Sessions Hub */}
          <div className="bg-white border border-[var(--line-2)] rounded-xl p-3.5 sm:p-4 shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--line-2)]">
              <div>
                <h3 className="text-xs font-semibold text-[var(--ink)]">
                  Saturday Sessions
                </h3>
                <p className="text-[10.5px] text-[var(--fg-3)]">
                  Free 10:30 AM Offline Immersions
                </p>
              </div>
              <Link
                href="/admin/readiness-sessions"
                className="text-[11px] font-medium text-[var(--ink)] hover:underline inline-flex items-center gap-0.5"
              >
                <span>Manage</span>
                <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            {/* Next Up Spotlight */}
            <div className="p-2.5 rounded-lg bg-[var(--yellow)]/15 border border-[var(--yellow)] space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--ink)]">
                  {nextSessionLabel}
                </span>
                <span className="text-[9px] px-1.5 py-0.2 rounded-full font-bold uppercase tracking-wider bg-[var(--yellow)] text-[var(--ink)]">
                  Next Up
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[var(--ink)] font-medium">
                <span>{nextSessionTime}</span>
                <span>{nextSessionBooked}/{nextSessionCapacity} booked</span>
              </div>
            </div>

            {/* Other Upcoming Sessions List */}
            {allUpcomingSessions.filter((s) => s.id !== nextSessionId).length > 0 && (
              <div className="space-y-1 pt-0.5">
                {allUpcomingSessions
                  .filter((s) => s.id !== nextSessionId)
                  .slice(0, 2)
                  .map((session) => (
                  <div
                    key={session.id}
                    className="p-2 rounded-lg bg-slate-50 border border-[var(--line-2)] flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[var(--ink)] text-[11.5px]">
                        {session.label}
                      </p>
                      <p className="text-[10.5px] text-[var(--fg-3)]">
                        {session.timeSlot}
                      </p>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.2 rounded font-medium bg-white border border-slate-200 text-[var(--fg-3)]">
                      Cap: {session.maxCapacity}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-1 border-t border-[var(--line-2)]">
              <Link
                href="/admin/readiness-sessions"
                className="w-full py-1.5 px-2.5 rounded-lg bg-[var(--canvas-subtle)] hover:bg-[var(--yellow)] text-[var(--ink)] font-semibold text-xs flex items-center justify-center gap-1 transition-colors"
              >
                <span>View Session Attendee Roster</span>
                <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Admissions Financial Ledger */}
          <AdmissionsFinanceCard
            confirmedSeats={confirmedCount}
            totalSeats={seatCapacity}
            depositAmount={depositAmount}
            depositsCollected={depositsCollected}
            scholarshipsCommitted={scholarshipsCommitted}
            creditsRedeemed={creditsRedeemed}
            launchOfferFee={launchOfferFee}
          />

          {/* Quick Workspaces Shortcuts (Compact 2x2 grid) */}
          <div className="bg-white border border-[var(--line-2)] rounded-xl p-3.5 sm:p-4 shadow-2xs space-y-2">
            <span className="text-xs font-semibold text-[var(--ink)] block">
              Related Workspaces
            </span>
            <div className="grid grid-cols-2 gap-2">
              {quickNavWorkspaces.map((ws) => {
                const Icon = ws.icon
                return (
                  <Link
                    key={ws.href}
                    href={ws.href}
                    className="p-2 rounded-lg bg-slate-50 hover:bg-[var(--canvas-subtle)] border border-[var(--line-2)] transition-all group flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <Icon className="w-3.5 h-3.5 text-[var(--ink)]" />
                      <span className="text-[9px] px-1 py-0.2 rounded bg-white font-medium text-[var(--fg-3)] border border-slate-200">
                        {ws.badge}
                      </span>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-[var(--ink)] group-hover:text-blue-700 truncate">
                        {ws.title}
                      </p>
                      <p className="text-[9.5px] text-[var(--fg-3)] truncate mt-0.5">
                        {ws.desc}
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
