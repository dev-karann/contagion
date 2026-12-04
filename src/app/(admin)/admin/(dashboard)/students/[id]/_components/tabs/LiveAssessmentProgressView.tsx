'use client'

import React, { useState, useMemo } from 'react'
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  Video,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  FileQuestion,
  Sparkles,
  Layers,
  History,
  RotateCcw,
  Check,
  Compass,
  ArrowRight,
  Search,
  Filter,
} from 'lucide-react'
import { StudentDetail } from '../types'
import { byKey } from '@/app/(frontend)/account/assessment/_components/adaptiveRouting'

export interface LiveAssessmentProgressViewProps {
  student: StudentDetail
}

interface AssessmentStepDef {
  id: number
  title: string
  shortLabel: string
  phase: string
  subtitle: string
  keys: string[]
  isVideoStep?: boolean
}

const ASSESSMENT_STEPS: AssessmentStepDef[] = [
  {
    id: 1,
    title: 'Step 1: Background & Experience',
    shortLabel: '1. About You',
    phase: 'Phase 1 · Background & Fit',
    subtitle: 'Current role, experience level, activity, education, and portfolio links.',
    keys: ['role', 'years', 'current', 'education', 'city', 'link'],
  },
  {
    id: 2,
    title: 'Step 2: Studio Logistics & Readiness',
    shortLabel: '2. Logistics',
    phase: 'Phase 1 · Background & Fit',
    subtitle: 'In-person studio attendance in Pune, home hours, laptop, and AI tools budget.',
    keys: ['g_studio', 'g_home', 'g_laptop', 'g_tools'],
  },
  {
    id: 3,
    title: 'Step 3: AI Curiosity & Baseline',
    shortLabel: '3. You & AI',
    phase: 'Phase 1 · Background & Fit',
    subtitle: 'Real-world AI usage, tools explored, 12-week goal, and problem-solving style.',
    keys: ['ai_use', 'ai_tools', 'goal', 'excites', 'stuck'],
  },
  {
    id: 4,
    title: 'Steps 4–11: Real-World Scenarios',
    shortLabel: '4–11. Scenarios',
    phase: 'Phase 2 · Judgement Cases',
    subtitle: '8 adaptive workplace scenarios testing prompt intuition, UX trade-offs, and critical decisions.',
    keys: [], // Dynamically populated from picked questions or answers
  },
  {
    id: 14,
    title: 'Step 14: 2-Minute Speaking Task',
    shortLabel: '14. Speaking Video',
    phase: 'Phase 3 · Tasks & Video',
    subtitle: 'Self-recorded webcam or mobile video prompt evaluating spoken communication and studio drive.',
    keys: ['video_submission'],
    isVideoStep: true,
  },
]

export const LiveAssessmentProgressView: React.FC<LiveAssessmentProgressViewProps> = ({
  student,
}) => {
  const progress = student.assessmentProgress
  const currentStep = progress?.step !== undefined ? Number(progress.step) + 1 : 0
  const totalQuestions = 16
  const percentComplete = Math.min(100, Math.round((currentStep / totalQuestions) * 100))
  const answers = useMemo(() => progress?.answers || {}, [progress?.answers])
  const answerKeys = useMemo(() => Object.keys(answers), [answers])
  const minutesSpent = Math.max(1, Math.round((progress?.elapsedSeconds || 0) / 60))
  const videoData = progress?.videoData
  const hasVideo = Boolean(videoData?.url || student.speakingTaskUrl)
  const effectiveVideoUrl = videoData?.url || student.speakingTaskUrl || ''

  // Selected Step View State: 'all' or step number (1, 2, 3, 4, 14)
  const [selectedStepId, setSelectedStepId] = useState<number | 'all'>('all')
  const [searchFilter, setSearchFilter] = useState('')
  const [showOnlyAnswered, setShowOnlyAnswered] = useState(false)

  const formatDateTime = (dateVal?: string | number | null) => {
    if (!dateVal) return 'Recently'
    try {
      const d = new Date(dateVal)
      return isNaN(d.getTime())
        ? 'Recently'
        : d.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          })
    } catch {
      return 'Recently'
    }
  }

  // Identify scenario keys from answers or picked questions
  const dynamicScenarioKeys = useMemo(() => {
    const knownKeys = new Set([
      'role', 'years', 'current', 'education', 'city', 'link',
      'g_studio', 'g_home', 'g_laptop', 'g_tools',
      'ai_use', 'ai_tools', 'goal', 'excites', 'stuck',
      'video_submission',
    ])
    const fromPicked = (progress?.picked || []).filter((k: string) => !knownKeys.has(k))
    const fromAnswers = answerKeys.filter((k) => !knownKeys.has(k))
    return Array.from(new Set([...fromPicked, ...fromAnswers]))
  }, [progress?.picked, answerKeys])

  // Complete step definitions with dynamic scenario keys attached
  const stepsList = useMemo(() => {
    return ASSESSMENT_STEPS.map((step) => {
      if (step.id === 4) {
        return {
          ...step,
          keys: dynamicScenarioKeys,
        }
      }
      return step
    })
  }, [dynamicScenarioKeys])

  // Count answered questions per step
  const stepStats = useMemo(() => {
    const map: Record<number, { answered: number; total: number; isCurrent: boolean }> = {}
    stepsList.forEach((st) => {
      if (st.isVideoStep) {
        map[st.id] = {
          answered: hasVideo ? 1 : 0,
          total: 1,
          isCurrent: currentStep >= 14 && currentStep <= 15,
        }
      } else {
        const answeredCount = st.keys.filter((k) => answers[k] !== undefined && answers[k] !== null && String(answers[k]).trim() !== '').length
        const isCurrent =
          st.id === 1 ? currentStep <= 1 :
          st.id === 2 ? currentStep === 2 :
          st.id === 3 ? currentStep === 3 :
          st.id === 4 ? currentStep >= 4 && currentStep <= 13 : false
        map[st.id] = {
          answered: answeredCount,
          total: st.keys.length,
          isCurrent,
        }
      }
    })
    return map
  }, [stepsList, answers, hasVideo, currentStep])

  // Current active step object for single-step navigation
  const activeStepDef = useMemo(() => {
    if (selectedStepId === 'all') return null
    return stepsList.find((s) => s.id === selectedStepId) || stepsList[0]
  }, [selectedStepId, stepsList])

  const navigateStep = (direction: 'prev' | 'next') => {
    const validIds = stepsList.map((s) => s.id)
    if (selectedStepId === 'all') {
      setSelectedStepId(direction === 'next' ? validIds[0] : validIds[validIds.length - 1])
      return
    }
    const currIdx = validIds.indexOf(selectedStepId)
    if (direction === 'prev' && currIdx > 0) {
      setSelectedStepId(validIds[currIdx - 1])
    } else if (direction === 'next' && currIdx < validIds.length - 1) {
      setSelectedStepId(validIds[currIdx + 1])
    }
  }

  // If candidate has not started at all
  if (!progress && !student.checklistSubmittedAt) {
    return (
      <div className="py-10 text-center space-y-3 bg-slate-50/50 rounded-xl border border-[var(--line-2)] p-6">
        <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-[var(--dim)]">
          <FileQuestion className="w-6 h-6" />
        </div>
        <div className="max-w-md mx-auto">
          <h3 className="text-sm font-semibold text-[var(--ink)]">
            No Assessment Submission Recorded Yet
          </h3>
          <p className="text-xs text-[var(--fg-2)] mt-1 leading-relaxed">
            Candidate has not yet launched the adaptive assessment. When they start answering questions, live step progress and draft responses will update here automatically.
          </p>
        </div>
      </div>
    )
  }

  // Helper to format any answer nicely
  const renderAnswerBadge = (key: string, val: unknown) => {
    if (val === undefined || val === null || val === '') {
      return (
        <span className="text-xs text-slate-400 italic font-sans">
          Not answered yet
        </span>
      )
    }

    // Array answers (e.g. multi-select tools or uses)
    if (Array.isArray(val)) {
      if (val.length === 0) {
        return <span className="text-xs text-slate-400 italic">None selected</span>
      }
      return (
        <div className="flex flex-wrap gap-1.5">
          {val.map((item, i) => (
            <span
              key={i}
              className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-xs font-medium text-[var(--ink)] shadow-2xs"
            >
              {String(item)}
            </span>
          ))}
        </div>
      )
    }

    const str = String(val).trim()

    // URL or links
    if (str.startsWith('http://') || str.startsWith('https://')) {
      return (
        <a
          href={str}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-50 text-blue-700 hover:text-blue-900 border border-blue-200 text-xs font-semibold underline underline-offset-2 transition-colors"
        >
          <span className="truncate max-w-xs">{str}</span>
          <ExternalLink className="w-3 h-3 shrink-0" />
        </a>
      )
    }

    // Yes/No commitments
    if (str.toLowerCase() === 'yes') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs font-semibold">
          <Check className="w-3 h-3 text-emerald-600" />
          <span>Yes (Confirmed)</span>
        </span>
      )
    }

    if (str.toLowerCase() === 'no') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-300 text-xs font-semibold">
          <span>No</span>
        </span>
      )
    }

    // Standard string or single select option
    return (
      <span className="inline-block px-3 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-[var(--ink)]">
        {str}
      </span>
    )
  }

  // Helper to render a question row
  const renderQuestionCard = (questionKey: string, stepNum: number, qIdx: number) => {
    const qDef = byKey[questionKey]
    const promptText = qDef?.text || questionKey.replace(/^g_/, '').replace(/_/g, ' ')
    const sectionTag = qDef?.sec || (questionKey.startsWith('g_') ? 'Commitment Check' : 'Profile Response')
    const answerVal = answers[questionKey]
    const hasAnswer = answerVal !== undefined && answerVal !== null && String(answerVal).trim() !== ''

    if (showOnlyAnswered && !hasAnswer) return null
    if (searchFilter.trim()) {
      const qMatch = promptText.toLowerCase().includes(searchFilter.toLowerCase())
      const aMatch = String(answerVal || '').toLowerCase().includes(searchFilter.toLowerCase())
      if (!qMatch && !aMatch) return null
    }

    return (
      <div
        key={questionKey}
        className={`p-4 rounded-xl border transition-all ${
          hasAnswer
            ? 'bg-white border-[var(--line-2)] hover:border-slate-300 shadow-2xs'
            : 'bg-slate-50/50 border-dashed border-slate-200 opacity-70'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[10.5px] font-mono font-bold text-[var(--ink)]">
                #{stepNum}.{qIdx + 1}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-3xs font-mono font-semibold uppercase">
                {sectionTag}
              </span>
              <span className="text-3xs font-mono text-[var(--dim)]">
                key: <code>{questionKey}</code>
              </span>
            </div>

            <h5 className="text-xs font-semibold text-[var(--ink)] leading-snug">
              {promptText}
            </h5>
          </div>

          <div className="sm:max-w-md shrink-0 flex items-center justify-start sm:justify-end">
            {renderAnswerBadge(questionKey, answerVal)}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Live In-Progress Status Banner */}
      <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
            <Clock className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-sm font-bold text-blue-950">
                Live Assessment In-Progress
              </h4>
              <span className="text-3xs font-mono font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-300 animate-pulse">
                Step {currentStep} of {totalQuestions} ({percentComplete}%)
              </span>
            </div>
            <p className="text-2xs text-blue-800 mt-0.5">
              Draft responses and elapsed time are being synced in real-time from the candidate&apos;s active session.
            </p>
          </div>
        </div>

        {progress?.lastSavedAt && (
          <span className="text-3xs font-mono text-blue-700 bg-white/80 px-2.5 py-1 rounded-lg border border-blue-200 self-start sm:self-auto shrink-0">
            Last Synced: {formatDateTime(progress.lastSavedAt)}
          </span>
        )}
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-2xs font-mono text-[var(--dim)]">
          <span>Candidate Completion Progress</span>
          <span className="font-semibold text-[var(--ink)]">{percentComplete}% Complete</span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-100 border border-[var(--line-2)] overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${percentComplete}%` }}
          />
        </div>
      </div>

      {/* Live Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50/50">
          <span className="block text-3xs font-mono uppercase text-[var(--dim)] font-semibold">
            Current Step
          </span>
          <div className="text-2xl font-bold text-[var(--ink)] mt-1 font-mono">
            {currentStep} <span className="text-xs font-normal text-[var(--dim)]">/ {totalQuestions}</span>
          </div>
          <span className="text-3xs text-blue-700 font-medium">
            {totalQuestions - currentStep} remaining
          </span>
        </div>

        <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50/50">
          <span className="block text-3xs font-mono uppercase text-[var(--dim)] font-semibold">
            Adaptive Track
          </span>
          <div className="text-sm font-bold text-[var(--ink)] mt-1 uppercase">
            {progress?.route?.track || 'Evaluating...'}
          </div>
          <span className="text-3xs text-[var(--fg-2)] capitalize font-mono">
            {progress?.route?.level || 'Standard'} {progress?.route?.senior ? '· Senior' : ''}
          </span>
        </div>

        <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50/50">
          <span className="block text-3xs font-mono uppercase text-[var(--dim)] font-semibold">
            Active Time Spent
          </span>
          <div className="text-2xl font-bold text-[var(--ink)] mt-1 font-mono">
            {minutesSpent} <span className="text-xs font-normal text-[var(--dim)]">mins</span>
          </div>
          <span className="text-3xs text-[var(--dim)] font-medium">
            across {progress?.sessionsCount || 1} session(s)
          </span>
        </div>

        <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50/50">
          <span className="block text-3xs font-mono uppercase text-[var(--dim)] font-semibold">
            Speaking Video
          </span>
          <div className="text-sm font-bold mt-1">
            {hasVideo ? (
              <span className="text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Recorded</span>
              </span>
            ) : (
              <span className="text-amber-700 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Pending</span>
              </span>
            )}
          </div>
          {hasVideo && effectiveVideoUrl ? (
            <a
              href={effectiveVideoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-3xs text-blue-600 hover:underline inline-flex items-center gap-0.5 mt-0.5"
            >
              <span>Watch Draft Video</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          ) : (
            <span className="text-3xs text-[var(--dim)]">2-minute studio prompt</span>
          )}
        </div>
      </div>

      {/* STEP-BY-STEP RESPONSES & NAVIGATION SECTION */}
      <div className="rounded-xl border border-[var(--line-2)] bg-white overflow-hidden shadow-2xs space-y-0">
        {/* Navigation Toolbar */}
        <div className="p-4 bg-slate-50/80 border-b border-[var(--line-2)] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[var(--ink)]" />
              <h4 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
                Candidate Responses by Step ({answerKeys.length} Saved)
              </h4>
            </div>

            {/* Prev / Next Navigation Controls */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => navigateStep('prev')}
                disabled={selectedStepId === 'all' || selectedStepId === stepsList[0].id}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-white text-xs font-semibold text-[var(--ink)] hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-2xs"
                title="Previous step"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev Step</span>
              </button>

              <button
                type="button"
                onClick={() => navigateStep('next')}
                disabled={selectedStepId === 'all' || selectedStepId === stepsList[stepsList.length - 1].id}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-white text-xs font-semibold text-[var(--ink)] hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-2xs"
                title="Next step"
              >
                <span>Next Step</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setSelectedStepId(selectedStepId === 'all' ? stepsList[0].id : 'all')}
                className={`ml-2 px-3 py-1 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  selectedStepId === 'all'
                    ? 'bg-[var(--ink)] text-[var(--yellow)] border-[var(--ink)] shadow-2xs'
                    : 'bg-white border-[var(--line-2)] text-[var(--ink)] hover:bg-slate-100'
                }`}
              >
                {selectedStepId === 'all' ? 'All Steps Expanded' : 'View All Steps'}
              </button>
            </div>
          </div>

          {/* Interactive Step Pills Rail */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
            <button
              type="button"
              onClick={() => setSelectedStepId('all')}
              className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                selectedStepId === 'all'
                  ? 'bg-[var(--ink)] text-white border-[var(--ink)] shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              All Steps ({answerKeys.length})
            </button>

            {stepsList.map((st) => {
              const stat = stepStats[st.id] || { answered: 0, total: st.keys.length, isCurrent: false }
              const isSelected = selectedStepId === st.id
              const hasAnswers = stat.answered > 0

              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedStepId(st.id)}
                  className={`shrink-0 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--ink)] text-white border-[var(--ink)] shadow-xs'
                      : hasAnswers
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100/70'
                      : stat.isCurrent
                      ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100/70'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>{st.shortLabel}</span>

                  {st.isVideoStep ? (
                    <span
                      className={`text-3xs px-1.5 py-0.2 rounded-full font-mono ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : hasVideo
                          ? 'bg-emerald-200 text-emerald-900'
                          : 'bg-amber-200 text-amber-900'
                      }`}
                    >
                      {hasVideo ? '✓ Video' : '○ Video'}
                    </span>
                  ) : (
                    <span
                      className={`text-3xs px-1.5 py-0.2 rounded-full font-mono ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : hasAnswers
                          ? 'bg-emerald-200 text-emerald-900'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {stat.answered}/{stat.total}
                    </span>
                  )}

                  {stat.isCurrent && !isSelected && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  )}
                </button>
              )
            })}
          </div>

          {/* Quick Search & Filter Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-slate-200/60 text-xs">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
              <input
                type="text"
                placeholder="Search questions or answers..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full pl-8 pr-3 py-1 rounded-lg border border-slate-200 bg-white text-xs placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 text-2xs text-[var(--dim)] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showOnlyAnswered}
                  onChange={(e) => setShowOnlyAnswered(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-0 cursor-pointer"
                />
                <span>Hide unanswered questions</span>
              </label>
            </div>
          </div>
        </div>

        {/* Content Body: Either Focused Single Step OR All Steps */}
        <div className="p-4 sm:p-5 space-y-6">
          {selectedStepId !== 'all' && activeStepDef ? (
            /* FOCUSED STEP VIEW */
            <div className="space-y-4">
              {/* Step Header Banner */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line-2)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-3xs font-mono uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-[var(--ink)] text-white">
                      {activeStepDef.phase}
                    </span>
                    {stepStats[activeStepDef.id]?.isCurrent && (
                      <span className="text-3xs font-mono font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">
                        ⚡ Active Candidate Step
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-[var(--ink)] mt-1">
                    {activeStepDef.title}
                  </h4>
                  <p className="text-2xs text-[var(--fg-2)] mt-0.5">
                    {activeStepDef.subtitle}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs font-mono font-bold text-[var(--ink)]">
                    {stepStats[activeStepDef.id]?.answered || 0} / {stepStats[activeStepDef.id]?.total || activeStepDef.keys.length} Answered
                  </span>
                </div>
              </div>

              {/* Step 14: Video Special View */}
              {activeStepDef.isVideoStep ? (
                <div className="p-5 rounded-xl border border-[var(--line-2)] bg-white space-y-3">
                  <div className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-blue-600" />
                    <h5 className="text-xs font-bold text-[var(--ink)] uppercase">
                      Candidate Speaking Video Recording
                    </h5>
                  </div>
                  {hasVideo && effectiveVideoUrl ? (
                    <div className="space-y-3">
                      <div className="rounded-xl overflow-hidden bg-black max-w-lg shadow-xs">
                        <video controls className="w-full max-h-[300px]" src={effectiveVideoUrl} />
                      </div>
                      <a
                        href={effectiveVideoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                      >
                        <span>Open Video in New Tab</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  ) : (
                    <div className="p-4 rounded-lg bg-amber-50/60 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Candidate has not completed or uploaded their 2-minute speaking video prompt yet.</span>
                    </div>
                  )}
                </div>
              ) : activeStepDef.keys.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-slate-200 text-center text-xs text-[var(--dim)]">
                  No scenario questions have been reached or answered yet. When the candidate completes Steps 1–3, scenario cases will populate here.
                </div>
              ) : (
                <div className="space-y-3">
                  {activeStepDef.keys.map((k, idx) => renderQuestionCard(k, activeStepDef.id, idx))}
                </div>
              )}
            </div>
          ) : (
            /* ALL STEPS VIEW */
            <div className="space-y-6">
              {stepsList.map((st) => {
                const stat = stepStats[st.id] || { answered: 0, total: st.keys.length, isCurrent: false }
                const isVideo = st.isVideoStep

                return (
                  <div key={st.id} className="space-y-3 border-b border-slate-200/80 pb-6 last:border-b-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[var(--ink)]">
                          {st.title}
                        </span>
                        <span className="text-3xs font-mono px-2 py-0.5 rounded bg-slate-100 text-[var(--fg-3)] border border-slate-200">
                          {st.phase}
                        </span>
                        {stat.isCurrent && (
                          <span className="text-3xs font-mono font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">
                            Active Step
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-2xs font-mono text-[var(--dim)]">
                          {isVideo ? (hasVideo ? 'Recorded ✓' : 'Pending ○') : `${stat.answered} / ${stat.total} Answered`}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedStepId(st.id)}
                          className="text-2xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                        >
                          <span>Focus Step</span>
                          <ArrowRight className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>

                    {isVideo ? (
                      <div className="p-4 rounded-xl border border-[var(--line-2)] bg-slate-50/50 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs">
                          <Video className="w-4 h-4 text-blue-600" />
                          <span className="font-semibold text-[var(--ink)]">2-Minute Speaking Task:</span>
                          <span className={hasVideo ? 'text-emerald-700 font-bold' : 'text-amber-700 font-medium'}>
                            {hasVideo ? 'Recorded & Uploaded' : 'Pending Recording'}
                          </span>
                        </div>
                        {hasVideo && effectiveVideoUrl && (
                          <a
                            href={effectiveVideoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
                          >
                            <span>Watch Video</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    ) : st.keys.length === 0 ? (
                      <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-xs text-[var(--dim)]">
                        No scenario questions recorded yet for this step.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-2.5">
                        {st.keys.map((k, idx) => renderQuestionCard(k, st.id, idx))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
