'use client'

import React, { useState, useMemo } from 'react'
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Sparkles,
} from 'lucide-react'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import {
  type AssessmentQuestion,
  EVALUATION_STAGES,
  TRACK_FILTER_OPTIONS,
  STATUS_FILTER_OPTIONS,
  getSectionDisplayLabel,
} from '../types'
import {
  deleteQuestionAction,
  toggleQuestionStatusAction,
  seedDefaultSelfCheckQuestionsAction,
} from '@/app/(admin)/_actions/assessmentBankActions'

interface QuestionBankTabProps {
  questions: AssessmentQuestion[]
  onAddQuestion: (defaultSection?: string) => void
  onEditQuestion: (q: AssessmentQuestion) => void
  onDuplicateQuestion: (q: AssessmentQuestion) => void
  onDeleteQuestion: (id: number) => void
  onToggleStatus: (id: number, active: boolean) => void
  onQuestionsReload?: (reloaded: AssessmentQuestion[]) => void
}

export default function QuestionBankTab({
  questions,
  onAddQuestion,
  onEditQuestion,
  onDuplicateQuestion,
  onDeleteQuestion,
  onToggleStatus,
  onQuestionsReload,
}: QuestionBankTabProps) {
  const [selectedGroup, setSelectedGroup] = useState<string>('all')
  const [trackFilter, setTrackFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [search, setSearch] = useState<string>('')
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({})
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [togglingId, setTogglingId] = useState<number | null>(null)
  const [isSeeding, setIsSeeding] = useState(false)
  const [seedNotice, setSeedNotice] = useState<string | null>(null)

  const selfCheckQuestions = useMemo(
    () => questions.filter((q) => q.section === 'Self-Check Quiz'),
    [questions]
  )
  const missingCount = Math.max(0, 6 - selfCheckQuestions.length)

  const handleSeedSelfCheckQuestions = async () => {
    setIsSeeding(true)
    setSeedNotice(null)
    try {
      // Non-destructive: strictly false so existing custom modifications are never overwritten
      const res = await seedDefaultSelfCheckQuestionsAction(false)
      if (res.success && res.questions) {
        onQuestionsReload?.(res.questions)
        setSeedNotice(res.message)
        setTimeout(() => setSeedNotice(null), 4000)
      } else {
        alert(res.error || 'Failed to seed missing questions')
      }
    } catch {
      alert('An error occurred while seeding questions.')
    } finally {
      setIsSeeding(false)
    }
  }

  const toggleExpanded = (id: number) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  // Determine current active section for pre-selecting in drawer
  const currentGroupObj = EVALUATION_STAGES.find((g) => g.id === selectedGroup)
  const activeDefaultSection = currentGroupObj?.defaultSection || 'Judgement Scenario'

  // Filter questions
  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      // Group filter
      if (selectedGroup !== 'all') {
        const group = EVALUATION_STAGES.find((g) => g.id === selectedGroup)
        if (group && group.sections.length > 0 && !group.sections.includes(q.section)) {
          return false
        }
      }
      // Track filter
      if (trackFilter !== 'all' && q.track !== trackFilter) return false
      // Status filter
      if (statusFilter === 'active' && !q.isActive) return false
      if (statusFilter === 'inactive' && q.isActive) return false
      // Search
      if (search.trim()) {
        const query = search.toLowerCase().trim()
        const matchText = q.text?.toLowerCase().includes(query)
        const matchKey = q.key?.toLowerCase().includes(query)
        if (!matchText && !matchKey) return false
      }
      return true
    })
  }, [questions, selectedGroup, trackFilter, statusFilter, search])

  const handleDelete = async (id: number, key: string) => {
    if (!confirm(`Are you sure you want to delete question "${key}"?`)) return
    setDeletingId(id)
    try {
      const res = await deleteQuestionAction(id)
      if (res.success) {
        onDeleteQuestion(id)
      } else {
        alert(res.error || 'Failed to delete question')
      }
    } catch {
      alert('Network error while deleting question')
    } finally {
      setDeletingId(null)
    }
  }

  const handleToggle = async (id: number) => {
    setTogglingId(id)
    try {
      const res = await toggleQuestionStatusAction(id)
      if (res.success && res.isActive !== undefined) {
        onToggleStatus(id, res.isActive)
      }
    } catch {
      alert('Failed to toggle question status')
    } finally {
      setTogglingId(null)
    }
  }

  const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Control Bar: Search & Action Filters with CustomSelect */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fg-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions by text or key..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-[var(--line-2)] bg-canvas-subtle placeholder:text-[var(--dim)] focus:border-yellow focus:outline-none"
          />
        </div>

        {/* CustomSelect Filters & Add Action */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Track Filter with CustomSelect */}
          <div className="w-36">
            <CustomSelect
              options={TRACK_FILTER_OPTIONS}
              value={trackFilter}
              onChange={(val) => setTrackFilter(String(val))}
              placeholder="All Tracks"
              sizeVariant="sm"
            />
          </div>

          {/* Status Filter with CustomSelect */}
          <div className="w-36">
            <CustomSelect
              options={STATUS_FILTER_OPTIONS}
              value={statusFilter}
              onChange={(val) => setStatusFilter(String(val))}
              placeholder="All Statuses"
              sizeVariant="sm"
            />
          </div>

          {selectedGroup === 'self_check' && missingCount > 0 && (
            <button
              type="button"
              disabled={isSeeding}
              onClick={handleSeedSelfCheckQuestions}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-[var(--line-2)] bg-canvas-subtle hover:bg-slate-200 text-ink transition-all cursor-pointer select-none active:scale-95 whitespace-nowrap disabled:opacity-60"
              title="Seed missing default Self-Check questions without modifying existing ones"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{isSeeding ? 'Seeding...' : `Seed Missing Questions (${missingCount})`}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onAddQuestion(activeDefaultSection)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-yellow text-ink hover:bg-[#fff945] transition-all shadow-xs cursor-pointer select-none active:scale-95 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Question</span>
          </button>
        </div>
      </div>

      {/* Seed Status Notification Banner */}
      {seedNotice && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{seedNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setSeedNotice(null)}
            className="text-amber-800 hover:text-black font-bold text-xs cursor-pointer ml-3"
          >
            ✕
          </button>
        </div>
      )}

      {/* 2. Candidate Evaluation Stage Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {EVALUATION_STAGES.map((grp) => {
          const isSelected = selectedGroup === grp.id
          const count =
            grp.id === 'all'
              ? questions.length
              : questions.filter((q) => grp.sections.includes(q.section)).length

          return (
            <button
              key={grp.id}
              type="button"
              onClick={() => setSelectedGroup(grp.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-ink text-white shadow-2xs'
                  : 'bg-white text-fg-2 hover:bg-slate-100 border border-[var(--line-2)]'
              }`}
            >
              <span>{grp.label}</span>
              <span
                className={`text-2xs font-mono px-1.5 py-0.2 rounded-full ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-canvas-subtle text-fg-3'
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Counter & Reset Link */}
      <div className="flex items-center justify-between text-2xs text-fg-3 px-1">
        <span>
          Showing <strong>{filteredQuestions.length}</strong> of {questions.length} questions
        </span>
        {(selectedGroup !== 'all' || trackFilter !== 'all' || statusFilter !== 'all' || search) && (
          <button
            type="button"
            onClick={() => {
              setSelectedGroup('all')
              setTrackFilter('all')
              setStatusFilter('all')
              setSearch('')
            }}
            className="text-blue-link hover:underline cursor-pointer"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* 3. Question Bank Table */}
      {filteredQuestions.length === 0 ? (
        <div className="p-12 text-center rounded-3xl border border-dashed border-[var(--line-2)] bg-white">
          <AlertCircle className="w-8 h-8 text-fg-3 mx-auto mb-2 opacity-50" />
          <h3 className="text-sm font-bold text-ink">
            {selectedGroup === 'self_check' ? 'No Self-Check Questions Found' : 'No Questions Found'}
          </h3>
          <p className="text-xs text-fg-2 mt-1 max-w-md mx-auto">
            {selectedGroup === 'self_check'
              ? 'Prospective candidates on /self-check need diagnostic questions. Click below to seed the 6 default diagnostic questions.'
              : 'Try clearing your filters or add a new question.'}
          </p>
          {selectedGroup === 'self_check' ? (
            <button
              type="button"
              disabled={isSeeding}
              onClick={handleSeedSelfCheckQuestions}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-yellow text-ink hover:bg-[#fff945] transition-all shadow-xs cursor-pointer select-none active:scale-95 disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4 text-ink" />
              <span>{isSeeding ? 'Seeding Questions...' : 'Seed 6 Default Self-Check Questions'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onAddQuestion(activeDefaultSection)}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-yellow text-ink hover:bg-[#fff945] transition-all shadow-xs cursor-pointer select-none active:scale-95"
            >
              <Plus className="w-4 h-4 text-ink" />
              <span>Add Question</span>
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--line-2)] bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--line-2)] bg-slate-50/80 text-[var(--fg-3)] font-semibold">
                  <th scope="col" className="w-14 px-3 py-3 text-center">
                    Active
                  </th>
                  <th scope="col" className="px-4 py-3 min-w-[320px]">
                    Question / Scenario Prompt &amp; Correct Answer
                  </th>
                  <th scope="col" className="px-3 py-3 w-48">
                    Section
                  </th>
                  <th scope="col" className="px-3 py-3 w-28">
                    Type
                  </th>
                  <th scope="col" className="px-3 py-3 w-24">
                    Track
                  </th>
                  <th scope="col" className="px-3 py-3 w-20 text-center">
                    Points
                  </th>
                  <th scope="col" className="px-4 py-3 w-28 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line-2)]">
                {filteredQuestions.map((q) => {
                  const hasOptions = Array.isArray(q.options) && q.options.length > 0
                  const isExpanded = Boolean(expandedIds[q.id])
                  const isDeleting = deletingId === q.id
                  const isToggling = togglingId === q.id

                  // Find correct answer preview
                  let correctAnswerPreview = ''
                  if (hasOptions && q.type === 'Single Select') {
                    const idx = typeof q.correctAnswer === 'number' ? q.correctAnswer - 1 : -1
                    if (idx >= 0 && q.options![idx]) {
                      correctAnswerPreview = `${letters[idx] || '#' + (idx + 1)}: "${q.options![idx]}"`
                    }
                  } else if (hasOptions && q.type === 'Multiple Select' && Array.isArray(q.correctAnswer)) {
                    correctAnswerPreview = (q.correctAnswer as any[])
                      .map((i: any) => letters[Number(i) - 1] || '#' + i)
                      .join(', ')
                  }

                  const displaySectionLabel = getSectionDisplayLabel(q.section)

                  return (
                    <React.Fragment key={q.id}>
                      {/* Main Question Row */}
                      <tr
                        className={`transition-colors hover:bg-slate-50/70 ${
                          q.isActive ? 'bg-white' : 'bg-slate-50/40 opacity-70'
                        }`}
                      >
                        {/* 1. Active Switch */}
                        <td className="px-3 py-3 text-center align-middle">
                          <button
                            type="button"
                            onClick={() => handleToggle(q.id)}
                            disabled={isToggling}
                            className={`w-7 h-4 inline-flex items-center rounded-full p-0.5 cursor-pointer transition-colors ${
                              q.isActive ? 'bg-ink' : 'bg-slate-300'
                            }`}
                            title={q.isActive ? 'Active in exam (click to deactivate)' : 'Inactive (click to activate)'}
                          >
                            <div
                              className={`bg-white w-3 h-3 rounded-full shadow-md transform transition-transform ${
                                q.isActive ? 'translate-x-3' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </td>

                        {/* 2. Question Prompt & Answer Preview */}
                        <td className="px-4 py-3 align-middle">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-baseline gap-2">
                              <span className="font-mono text-3xs text-fg-3 shrink-0">
                                {q.key}
                              </span>
                              <span className="text-xs font-semibold text-ink leading-snug">
                                {q.text}
                              </span>
                            </div>

                            {/* Subtext Answer or Details */}
                            <div className="flex items-center gap-2 flex-wrap text-2xs pt-0.5">
                              {correctAnswerPreview ? (
                                <div className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md font-medium text-3xs">
                                  <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                                  <span className="font-bold">Answer:</span>
                                  <span className="truncate max-w-sm">{correctAnswerPreview}</span>
                                </div>
                              ) : (
                                <span className="text-fg-3 text-3xs italic">Profile / survey question</span>
                              )}

                              {hasOptions && (
                                <button
                                  type="button"
                                  onClick={() => toggleExpanded(q.id)}
                                  className="inline-flex items-center gap-0.5 text-3xs font-semibold text-blue-link hover:underline cursor-pointer"
                                >
                                  <span>{isExpanded ? 'Hide choices' : `View ${q.options!.length} choices`}</span>
                                  {isExpanded ? <ChevronUp className="w-2.5 h-2.5" /> : <ChevronDown className="w-2.5 h-2.5" />}
                                </button>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* 3. Section (Formatted to match Filter Label) */}
                        <td className="px-3 py-3 align-middle">
                          <span className="text-2xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-fg-2 border border-[var(--line)] whitespace-nowrap">
                            {displaySectionLabel}
                          </span>
                        </td>

                        {/* 4. Type */}
                        <td className="px-3 py-3 align-middle text-2xs text-fg-3">
                          {q.type}
                        </td>

                        {/* 5. Track */}
                        <td className="px-3 py-3 align-middle">
                          <span className="font-mono text-3xs uppercase font-bold px-1.5 py-0.5 rounded bg-yellow/30 text-ink">
                            {q.track || 'ALL'}
                          </span>
                        </td>

                        {/* 6. Points */}
                        <td className="px-3 py-3 text-center align-middle">
                          {q.scoreWeight > 0 ? (
                            <span className="font-mono text-2xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                              {q.scoreWeight}
                            </span>
                          ) : (
                            <span className="text-fg-3 text-2xs font-mono">-</span>
                          )}
                        </td>

                        {/* 7. Actions */}
                        <td className="px-4 py-3 text-right align-middle">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => onDuplicateQuestion(q)}
                              className="p-1 text-fg-3 hover:text-ink hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                              title="Duplicate Question"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditQuestion(q)}
                              className="p-1 text-fg-3 hover:text-ink hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                              title="Edit Question"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(q.id, q.key)}
                              disabled={isDeleting}
                              className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer disabled:opacity-30"
                              title="Delete Question"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expanded Options Drawer Sub-Row */}
                      {isExpanded && hasOptions && (
                        <tr className="bg-canvas-subtle/70 border-b border-[var(--line-2)] animate-in fade-in">
                          <td colSpan={7} className="px-6 py-3">
                            <div className="flex flex-col gap-1.5 max-w-4xl">
                              <span className="text-3xs uppercase font-mono tracking-wider text-fg-3 font-bold">
                                Configured Choices &amp; Answer Target:
                              </span>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {q.options!.map((opt, idx) => {
                                  const optNum = idx + 1
                                  const isCorrect =
                                    q.type === 'Multiple Select'
                                      ? Array.isArray(q.correctAnswer) && (q.correctAnswer as any[]).includes(optNum)
                                      : q.correctAnswer === optNum

                                  return (
                                    <div
                                      key={idx}
                                      className={`flex items-start gap-2 p-2 rounded-lg border text-2xs leading-snug ${
                                        isCorrect
                                          ? 'bg-emerald-50 border-emerald-300 font-semibold text-emerald-950 shadow-2xs'
                                          : 'bg-white border-[var(--line-2)] text-fg-2'
                                      }`}
                                    >
                                      <span className="font-mono text-3xs font-bold text-fg-3 shrink-0">
                                        {letters[idx] || `#${optNum}`}
                                      </span>
                                      <span className="flex-1">{opt}</span>
                                      {isCorrect && (
                                        <span className="text-3xs font-bold text-emerald-700 bg-white px-1.5 py-0.2 rounded border border-emerald-200 shrink-0">
                                          ✓ Correct Target
                                        </span>
                                      )}
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
