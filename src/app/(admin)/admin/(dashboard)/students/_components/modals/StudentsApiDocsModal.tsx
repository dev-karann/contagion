'use client'

import React, { useState } from 'react'
import { Code2, Copy, Check, X, Globe, Key } from 'lucide-react'

const SAMPLE_STUDENT_JSON = JSON.stringify(
  {
    success: true,
    count: 1,
    cohortsCount: 1,
    totalCount: 1,
    cohorts: [
      {
        id: 1,
        slug: 'cohort-1',
        name: 'Cohort 1 (Winter 2027)',
        status: 'open',
        startDate: '2027-01-18T00:00:00.000Z',
        endDate: '2027-04-16T00:00:00.000Z',
        applicationDeadline: '2027-01-11T00:00:00.000Z',
        seatCapacity: 12,
        standardFee: 150000,
        launchOfferFee: 130000,
        depositAmount: 10000,
        maxCredits: 10000,
        metrics: {
          totalApplicants: 1,
          verifiedCount: 1,
          underReviewCount: 1,
          selectedCount: 0,
          enrolledCount: 0,
          seatConfirmedCount: 0,
          seatsRemaining: 12,
        },
        studentsCount: 1,
        students: [
          {
            id: 42,
            uuid: '8b2e3a10-4f8c-4c3b-9e6a-1d2c3b4a5e6f',
            name: 'Aarav Sharma',
            email: 'aarav@example.com',
            phone: '+91 98765 43210',
            linkedin: 'https://linkedin.com/in/aarav',
            background: 'UX & UI Designers',
            status: 'under_review',
            isVerified: true,
            isSuspended: false,
            cohort: 'cohort-1',
            cohortSlug: 'cohort-1',
            assignedPod: 'unassigned',
            creditsEarned: 6000,
            scholarshipBand: 'none',
            scholarshipAmount: 0,
            additionalDiscount: 0,
            hasUiuxAddon: false,
            netPayableFee: 124000,
            finalFee: 124000,
            paymentOption: 'unpaid',
            depositPaid: false,
            seatConfirmed: false,
            gatesProgress: { gate1_aptitude: true },
            checklist: {
              hardware: true,
              tools: true,
              attendance: true,
              integrity: true,
              discoveryBooked: false,
              submittedAt: null,
            },
            cardsExplored: ['programme', 'studio', 'selection', 'fees', 'credits'],
            activeJourneyStage: 4,
            assessmentSubmitted: true,
            dossierUrl: 'https://www.studioincubator.com/admin/students/42',
            journeyPosition: {
              stageNumber: 4,
              stageName: 'Admissions Evaluation',
              substepNumber: 'Substep 4.1: Faculty Review',
              nextTriggerKey: 'app_submitted',
              cardsExploredCount: 5,
              assessmentStep: 16,
              hasVideo: true,
              videoStatus: 'completed',
            },
            latestAssessment: {
              attemptId: 'att_9f82a1',
              status: 'submitted',
              routeTrack: 'design',
              routeLevel: 'core',
              autoScoreScenarios: 70,
              autoScoreSpotProblem: 15,
              totalAutoScore: 85,
              videoPublicUrl: 'https://media.studioincubator.com/...',
              answers: [{ key: 'role', section: 'Basic Profile', answer: 'Designer' }],
              scoringDetails: {},
              facultyRatings: {},
            },
            recentActivities: [],
          },
        ],
      },
    ],
  },
  null,
  2
)

const QUERY_PARAMS = [
  {
    name: 'cohort',
    example:
      'all (default) | upcoming (1 next cohort) | upcoming_all (all upcoming) | inprogress (started) | active (running + next upcoming) | slug e.g. cohort-1',
  },
  {
    name: 'all / allCohorts',
    example: 'true to return all upcoming cohorts instead of only 1 (e.g. ?cohort=upcoming&all=true)',
  },
  {
    name: 'cohortStatus',
    example: 'all | upcoming | upcoming_all | inprogress | active | open | waitlist | in_session | completed | draft',
  },
  {
    name: 'status',
    example:
      'all | pending_verification | under_review | selected | enrolled | ongoing (post-enrollment) | active | alumni',
  },
  { name: 'id / uuid / email', example: 'Exact single-student lookup' },
  { name: 'search', example: 'Match name, email, or phone' },
  { name: 'isVerified / isSuspended', example: 'true | false' },
  { name: 'depositPaid / seatConfirmed', example: 'true | false' },
  { name: 'assessmentSubmitted', example: 'true | false' },
  { name: 'updatedSince', example: 'ISO-8601 timestamp for n8n delta sync' },
  { name: 'limit / offset', example: 'limit (default 50, max 200), offset (default 0)' },
]

export function StudentsApiDocsModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState('all')
  const [cohortFilter, setCohortFilter] = useState<
    'all' | 'upcoming' | 'upcoming_all' | 'inprogress' | 'active' | 'cohort-1'
  >('upcoming')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const queryParts: string[] = []
  if (cohortFilter !== 'all') queryParts.push(`cohort=${cohortFilter}`)
  if (statusFilter !== 'all') queryParts.push(`status=${statusFilter}`)

  const endpointPath =
    queryParts.length > 0
      ? `/api/students/requests?${queryParts.join('&')}`
      : '/api/students/requests'

  const curlCommand = `curl -X GET "https://www.studioincubator.com${endpointPath}" \\
  -H "x-api-key: YOUR_API_KEY" \\
  -H "Accept: application/json"`

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(label)
      setTimeout(() => setCopiedKey(null), 2200)
    } catch {
      // Ignore clipboard permission errors
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-medium bg-white border border-[var(--line-2)] text-[var(--ink)] hover:border-[var(--ink)] transition-colors shadow-2xs cursor-pointer"
        title="View Student Data REST GET API for n8n, Zapier & automations"
      >
        <Code2 className="w-3.5 h-3.5 text-[var(--fg-2)]" />
        <span>Students GET API</span>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="students-api-docs-title"
        >
          <div className="bg-white border border-[var(--line-2)] rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[var(--line-2)] bg-[var(--canvas-subtle)]">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-2xs font-mono font-medium bg-[var(--yellow)] text-[var(--ink)]">
                  <Globe className="w-3 h-3" />
                  <span>External Automation &amp; Webhook API</span>
                </div>
                <h2
                  id="students-api-docs-title"
                  className="text-lg font-bold text-[var(--ink)] tracking-tight"
                >
                  Student Dossier Data GET API
                </h2>
                <p className="text-xs text-[var(--fg-2)]">
                  Query full candidate profiles, adaptive assessment answers, video URLs, credits, fees, gates, checklists, readiness bookings, and document links.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-[var(--fg-3)] hover:text-[var(--ink)] hover:bg-white border border-transparent hover:border-[var(--line-2)] transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {/* Endpoint Quick Status & Cohort Switcher */}
              <div className="space-y-3 p-3.5 rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[var(--fg-2)]">
                    <Key className="w-3.5 h-3.5 text-[var(--ink)]" />
                    <span>
                      Auth: <code className="font-mono text-[var(--ink)]">x-api-key</code> or <code className="font-mono text-[var(--ink)]">Bearer</code> (scope: <code className="font-mono font-semibold text-[var(--ink)]">students:read</code>)
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-[var(--line-2)]">
                  <span className="text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
                    Cohort Scope:
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(
                      [
                        { id: 'upcoming', label: 'upcoming (next 1)' },
                        { id: 'upcoming_all', label: 'upcoming_all (all)' },
                        { id: 'inprogress', label: 'inprogress (started)' },
                        { id: 'active', label: 'active (live)' },
                        { id: 'cohort-1', label: 'cohort-1' },
                        { id: 'all', label: 'all cohorts' },
                      ] as const
                    ).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCohortFilter(c.id)}
                        className={`px-2 py-1 rounded-md text-2xs font-mono transition-colors cursor-pointer ${
                          cohortFilter === c.id
                            ? 'bg-[var(--ink)] text-white font-semibold'
                            : 'bg-white text-[var(--fg-2)] border border-[var(--line-2)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-[var(--line-2)]">
                  <span className="text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
                    Student Status:
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(
                      [
                        'all',
                        'pending_verification',
                        'under_review',
                        'selected',
                        'enrolled',
                        'ongoing',
                        'alumni',
                      ] as const
                    ).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`px-2 py-1 rounded-md text-2xs font-mono transition-colors cursor-pointer ${
                          statusFilter === st
                            ? 'bg-[var(--yellow)] text-[var(--ink)] font-semibold'
                            : 'bg-white text-[var(--fg-2)] border border-[var(--line-2)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Endpoint Box */}
              <div className="rounded-xl border border-[var(--line-2)] overflow-hidden bg-midnight text-midnight-fg">
                <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-white/10 font-mono text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold text-2xs shrink-0">
                      GET
                    </span>
                    <span className="text-white font-semibold truncate">{endpointPath}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(curlCommand, 'curl')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-2xs font-mono text-white shrink-0 cursor-pointer"
                  >
                    {copiedKey === 'curl' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'curl' ? 'Copied' : 'Copy cURL'}</span>
                  </button>
                </div>
                <div className="p-4 overflow-x-auto font-mono text-xs text-midnight-fg">
                  <pre>{curlCommand}</pre>
                </div>
              </div>

              <p className="text-xs text-[var(--fg-3)]">
                Aliases supported: <code className="font-mono text-[var(--ink)] bg-[var(--canvas-subtle)] px-1.5 py-0.5 rounded">/api/students</code>,{' '}
                <code className="font-mono text-[var(--ink)] bg-[var(--canvas-subtle)] px-1.5 py-0.5 rounded">/api/students/requests</code>, and{' '}
                <code className="font-mono text-[var(--ink)] bg-[var(--canvas-subtle)] px-1.5 py-0.5 rounded">/api/students/:id</code>. For cohort metadata &amp; live seat counts:{' '}
                <code className="font-mono text-[var(--ink)] bg-[var(--canvas-subtle)] px-1.5 py-0.5 rounded">/api/cohorts?status=upcoming</code>.
              </p>

              {/* Supported Query Filters */}
              <div className="border border-[var(--line-2)] rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 bg-[var(--canvas-subtle)] border-b border-[var(--line-2)] font-mono text-2xs uppercase tracking-wider text-[var(--fg-3)]">
                  Supported Query Parameters
                </div>
                <div className="divide-y divide-[var(--line-2)]">
                  {QUERY_PARAMS.map((q) => (
                    <div key={q.name} className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-4 py-2.5">
                      <code className="font-mono font-medium text-[var(--ink)]">{q.name}</code>
                      <span className="sm:col-span-2 text-[var(--fg-2)]">{q.example}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* JSON Response Structure */}
              <div className="rounded-xl border border-[var(--line-2)] overflow-hidden bg-midnight text-midnight-fg">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 font-mono text-xs">
                  <span className="text-white font-semibold">JSON Response Structure</span>
                  <button
                    type="button"
                    onClick={() => copyText(SAMPLE_STUDENT_JSON, 'json')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-2xs font-mono text-white cursor-pointer"
                  >
                    {copiedKey === 'json' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'json' ? 'Copied' : 'Copy JSON'}</span>
                  </button>
                </div>
                <div className="p-4 max-h-60 overflow-y-auto font-mono text-xs text-emerald-400">
                  <pre>{SAMPLE_STUDENT_JSON}</pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
