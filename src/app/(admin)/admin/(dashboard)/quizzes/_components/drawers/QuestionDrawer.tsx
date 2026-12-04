'use client'

import React, { useState, useEffect } from 'react'
import { Plus, Trash2, Check, ChevronDown, ChevronUp } from 'lucide-react'
import { Drawer } from '@/components/ui/Drawer'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import {
  type AssessmentQuestion,
  STAGE_SECTION_OPTIONS,
  TRACK_SELECT_OPTIONS,
} from '../types'
import {
  createQuestionAction,
  updateQuestionAction,
} from '@/app/(admin)/_actions/assessmentBankActions'

interface QuestionDrawerProps {
  isOpen: boolean
  question: AssessmentQuestion | null
  defaultSection?: string
  onClose: () => void
  onSaved: (saved: AssessmentQuestion) => void
}

export default function QuestionDrawer({
  isOpen,
  question,
  defaultSection,
  onClose,
  onSaved,
}: QuestionDrawerProps) {
  const isEditing = Boolean(question)

  const [text, setText] = useState('')
  const [type, setType] = useState<'Single Select' | 'Multiple Select' | 'Short Answer'>('Single Select')
  const [options, setOptions] = useState<string[]>(['', '', '', ''])
  const [correctAnswer, setCorrectAnswer] = useState<any>(1)
  const [section, setSection] = useState('Judgement Scenario')
  const [track, setTrack] = useState('all')
  const [scoreWeight, setScoreWeight] = useState(10)

  // Advanced / Optional settings
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [key, setKey] = useState('')
  const [description, setDescription] = useState('')
  const [isActive, setIsActive] = useState(true)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (question) {
      setText(question.text)
      setType(
        question.type === 'Multiple Select'
          ? 'Multiple Select'
          : question.type === 'Short Answer'
          ? 'Short Answer'
          : 'Single Select'
      )
      setOptions(Array.isArray(question.options) && question.options.length > 0 ? question.options : ['', '', '', ''])
      setCorrectAnswer(question.correctAnswer !== undefined ? question.correctAnswer : 1)
      const normalizedSection = ['Basic Profile', 'Commitment Check', 'Quick-Fit Screening'].includes(question.section)
        ? 'Basic Profile'
        : ['AI Task', 'Short Answers'].includes(question.section)
        ? 'AI Task'
        : question.section || 'Judgement Scenario'
      setSection(normalizedSection)
      setTrack(question.track || 'all')
      setScoreWeight(question.scoreWeight ?? 10)
      setKey(question.key)
      setDescription(question.description || '')
      setIsActive(question.isActive)
      setShowAdvanced(false)
    } else {
      setText('')
      setType('Single Select')
      setOptions(['', '', '', ''])
      setCorrectAnswer(1)
      const normalizedSection = ['Basic Profile', 'Commitment Check', 'Quick-Fit Screening'].includes(defaultSection || '')
        ? 'Basic Profile'
        : ['AI Task', 'Short Answers'].includes(defaultSection || '')
        ? 'AI Task'
        : defaultSection || 'Judgement Scenario'
      setSection(normalizedSection)
      setTrack('all')
      setScoreWeight(10)
      setKey('')
      setDescription('')
      setIsActive(true)
      setShowAdvanced(false)
    }
    setErrorMsg(null)
  }, [question, defaultSection, isOpen])

  if (!isOpen) return null

  const handleOptionChange = (index: number, val: string) => {
    const updated = [...options]
    updated[index] = val
    setOptions(updated)
  }

  const handleAddOption = () => {
    setOptions((prev) => [...prev, ''])
  }

  const handleRemoveOption = (index: number) => {
    if (options.length <= 2) return
    const updated = options.filter((_, i) => i !== index)
    setOptions(updated)

    if (type === 'Single Select') {
      if (correctAnswer === index + 1) setCorrectAnswer(1)
      else if (correctAnswer > index + 1) setCorrectAnswer(correctAnswer - 1)
    } else if (type === 'Multiple Select' && Array.isArray(correctAnswer)) {
      setCorrectAnswer(
        correctAnswer
          .filter((idx) => idx !== index + 1)
          .map((idx) => (idx > index + 1 ? idx - 1 : idx))
      )
    }
  }

  const handleToggleMultiCorrect = (index: number) => {
    const optIndex = index + 1
    const current = Array.isArray(correctAnswer) ? [...correctAnswer] : []
    if (current.includes(optIndex)) {
      setCorrectAnswer(current.filter((i) => i !== optIndex))
    } else {
      setCorrectAnswer([...current, optIndex].sort((a, b) => a - b))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!text.trim()) {
      setErrorMsg('Please enter the question text.')
      return
    }

    const cleanedOptions = options.map((o) => o.trim()).filter(Boolean)

    if (['Single Select', 'Multiple Select'].includes(type) && cleanedOptions.length < 2) {
      setErrorMsg('Please provide at least 2 answer choices.')
      return
    }

    setIsSubmitting(true)
    try {
      if (isEditing && question) {
        const res = await updateQuestionAction(question.id, {
          key: key.trim().toLowerCase() || question.key,
          section,
          track,
          type,
          text: text.trim(),
          description: description.trim() || null,
          options: cleanedOptions,
          correctAnswer,
          scoreWeight: Number(scoreWeight) || 10,
          isActive,
        })
        if (!res.success || !res.data) throw new Error(res.error || 'Failed to update question')
        onSaved(res.data)
      } else {
        const res = await createQuestionAction({
          key: key.trim().toLowerCase() || undefined,
          section,
          track,
          type,
          text: text.trim(),
          description: description.trim() || undefined,
          options: cleanedOptions,
          correctAnswer,
          scoreWeight: Number(scoreWeight) || 10,
          isActive,
        })
        if (!res.success || !res.data) throw new Error(res.error || 'Failed to create question')
        onSaved(res.data)
      }
      onClose()
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'An error occurred while saving.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

  const drawerFooter = (
    <div className="flex items-center justify-end gap-3 w-full">
      <button
        type="button"
        onClick={onClose}
        disabled={isSubmitting}
        className="px-4 py-2 text-xs font-semibold text-fg-2 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
      >
        Cancel
      </button>
      <button
        type="button"
        disabled={isSubmitting}
        onClick={() => {
          const form = document.getElementById('question-drawer-form') as HTMLFormElement
          if (form) form.requestSubmit()
        }}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-yellow text-ink hover:bg-[#fff945] transition-all shadow-xs cursor-pointer select-none active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
      >
        <span>{isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Save Question'}</span>
      </button>
    </div>
  )

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={isEditing ? 'Edit Assessment Question' : 'Add Assessment Question'}
      description={
        isEditing
          ? 'Modify question prompt, choices, and answer key target'
          : 'Create a new question and designate the correct answer target'
      }
      badge={
        <span className="font-mono text-3xs font-bold px-2 py-0.5 rounded bg-yellow text-ink uppercase">
          Studio
        </span>
      }
      footer={drawerFooter}
    >
      <form id="question-drawer-form" onSubmit={handleSubmit} className="flex flex-col gap-5 py-2">
        {errorMsg && (
          <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl">
            {errorMsg}
          </div>
        )}

        {/* 1. Question Text */}
        <div>
          <label className="block text-xs font-bold text-ink mb-1.5">
            Question / Scenario Prompt <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={3}
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. A user asks an AI assistant to email sensitive patient records. What should the assistant do?"
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[var(--line-2)] bg-white placeholder:text-[var(--dim)] focus:border-yellow focus:outline-none"
            required
          />
        </div>

        {/* 2. Question Type Selector */}
        <div>
          <label className="block text-xs font-bold text-ink mb-1.5">Question Type</label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setType('Single Select')}
              className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                type === 'Single Select'
                  ? 'bg-ink text-white border-ink shadow-2xs'
                  : 'bg-white text-fg-2 border-[var(--line-2)] hover:bg-slate-50'
              }`}
            >
              Single Choice
            </button>
            <button
              type="button"
              onClick={() => setType('Multiple Select')}
              className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                type === 'Multiple Select'
                  ? 'bg-ink text-white border-ink shadow-2xs'
                  : 'bg-white text-fg-2 border-[var(--line-2)] hover:bg-slate-50'
              }`}
            >
              Multi-Select
            </button>
            <button
              type="button"
              onClick={() => setType('Short Answer')}
              className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                type === 'Short Answer'
                  ? 'bg-ink text-white border-ink shadow-2xs'
                  : 'bg-white text-fg-2 border-[var(--line-2)] hover:bg-slate-50'
              }`}
            >
              Written Text
            </button>
          </div>
        </div>

        {/* 3. Options & Correct Answer (for Choice types) */}
        {['Single Select', 'Multiple Select'].includes(type) && (
          <div className="flex flex-col gap-2.5 p-4 rounded-2xl bg-canvas border border-[var(--line-2)]">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-ink">Answer Choices</h4>
                <p className="text-3xs text-fg-3">
                  {type === 'Single Select'
                    ? 'Click the circle to designate the correct answer'
                    : 'Check all options that must be selected for full credit'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddOption}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-2xs font-bold text-ink bg-white border border-[var(--line)] rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Option</span>
              </button>
            </div>

            <div className="flex flex-col gap-2 mt-1">
              {options.map((opt, idx) => {
                const optNum = idx + 1
                const isChecked =
                  type === 'Multiple Select'
                    ? Array.isArray(correctAnswer) && correctAnswer.includes(optNum)
                    : correctAnswer === optNum

                return (
                  <div
                    key={idx}
                    className={`flex items-center gap-2.5 p-2 rounded-xl border transition-all ${
                      isChecked
                        ? 'border-emerald-300 bg-emerald-50/80 shadow-2xs'
                        : 'border-[var(--line-2)] bg-white'
                    }`}
                  >
                    {/* Designated correct selector */}
                    <button
                      type="button"
                      onClick={() => {
                        if (type === 'Multiple Select') {
                          handleToggleMultiCorrect(idx)
                        } else {
                          setCorrectAnswer(optNum)
                        }
                      }}
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border cursor-pointer transition-all ${
                        isChecked
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                          : 'bg-white border-slate-300 text-transparent hover:border-slate-400'
                      }`}
                      title={isChecked ? 'Marked as correct answer' : 'Click to mark as correct answer'}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>

                    <span className="font-mono text-2xs font-bold text-fg-3 w-4 shrink-0 text-center">
                      {letters[idx] || `#${optNum}`}
                    </span>

                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      placeholder={`Option ${letters[idx] || optNum} text...`}
                      className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[var(--line-2)] bg-white placeholder:text-[var(--dim)] focus:border-yellow focus:outline-none"
                    />

                    {isChecked && (
                      <span className="text-3xs font-mono font-bold text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-200 shrink-0">
                        ✓ Correct
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleRemoveOption(idx)}
                      disabled={options.length <= 2}
                      className="p-1.5 text-slate-400 hover:text-red-600 disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer"
                      title="Remove choice"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* 4. Section, Track, and Points with CustomSelect */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-1">
            <label className="block text-2xs font-bold text-ink mb-1">Evaluation Section</label>
            <CustomSelect
              options={STAGE_SECTION_OPTIONS}
              value={section}
              onChange={(val) => setSection(String(val))}
              placeholder="Select Section..."
              sizeVariant="sm"
            />
          </div>

          <div className="md:col-span-1">
            <label className="block text-2xs font-bold text-ink mb-1">Track Assignment</label>
            <CustomSelect
              options={TRACK_SELECT_OPTIONS}
              value={track}
              onChange={(val) => setTrack(String(val))}
              placeholder="Select Track..."
              sizeVariant="sm"
            />
          </div>

          <div className="md:col-span-1">
            <label className="block text-2xs font-bold text-ink mb-1">Score Points</label>
            <input
              type="number"
              min="0"
              max="100"
              value={scoreWeight}
              onChange={(e) => setScoreWeight(Number(e.target.value))}
              className="w-full px-3 py-1.5 text-xs rounded-xl border border-[var(--line-2)] bg-white h-[36px]"
            />
          </div>
        </div>

        {/* 5. Additional Settings Accordion */}
        <div className="border-t border-[var(--line-2)] pt-3">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-1.5 text-xs font-semibold text-fg-3 hover:text-ink cursor-pointer"
          >
            {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>{showAdvanced ? 'Hide Additional Settings' : '⚙️ Additional Settings (Custom Key, Helper Hint)'}</span>
          </button>

          {showAdvanced && (
            <div className="flex flex-col gap-3 mt-3 p-3.5 rounded-xl bg-canvas border border-[var(--line-2)] animate-in fade-in">
              <div>
                <label className="block text-3xs font-bold text-ink mb-1">
                  Custom Question Key ID (Optional — auto-generated if blank)
                </label>
                <input
                  type="text"
                  value={key}
                  disabled={isEditing}
                  onChange={(e) => setKey(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'))}
                  placeholder="e.g. j_privacy_check"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line-2)] bg-white font-mono placeholder:text-[var(--dim)] disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="block text-3xs font-bold text-ink mb-1">
                  Helper Subtext / Context (Optional)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Consider privacy laws and human agency."
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line-2)] bg-white placeholder:text-[var(--dim)]"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-semibold text-ink">Active in Exam</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-ink"></div>
                </label>
              </div>
            </div>
          )}
        </div>
      </form>
    </Drawer>
  )
}
