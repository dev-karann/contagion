'use client'

import React from 'react'
import Label from '@/components/ui/Label'
import Chip from '@/components/ui/Chip'
import type { Question } from '../adaptiveRouting'

export interface ScoredQuestionViewProps {
  q: Question
  n: number
  of: number
  answers: Record<string, any>
  missingFields: string[]
  onInputChange: (key: string, val: any) => void
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

export const ScoredQuestionView: React.FC<ScoredQuestionViewProps> = ({
  q,
  n,
  of,
  answers,
  missingFields,
  onInputChange,
}) => {
  const isMissing = missingFields.includes(q.key)
  const currentVal = answers[q.key]

  const isScenario = q.sec === 'Judgement Scenario'
  const isSpotProblem = q.sec === 'Spot the Problem'
  const isAiTask = q.sec === 'AI Task'
  const isShortAnswer = q.sec === 'Short Answers'

  return (
    <div className="flex flex-col gap-6">
      {/* Top Section Tag & Context Badges */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <Label dot dotVariant="yellow">
          {isScenario ? `Scenario ${n} of ${of}` : q.sec}
        </Label>
        {isAiTask && (
          <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-2xs font-bold uppercase tracking-wider border border-emerald-300">
            ✓ AI Tool Allowed Here
          </span>
        )}
        {isSpotProblem && (
          <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-2xs font-bold uppercase tracking-wider border border-sky-300">
            Critical Observation
          </span>
        )}
      </div>

      {/* Main Question Title */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight mb-2">
          {isScenario
            ? 'What would you do?'
            : isSpotProblem
            ? 'Spot the problem'
            : isAiTask
            ? 'Work with AI'
            : 'In your own words'}
        </h2>
        <p className="text-sm text-fg-2">
          {isScenario
            ? 'Read the scenario below and choose the response you would recommend as an AI product designer.'
            : isSpotProblem
            ? 'Inspect the output below. Multiple things may be wrong — tick every issue that applies.'
            : isAiTask
            ? 'Use any AI assistant of your choice (ChatGPT, Claude, Gemini, etc.) and paste your prompt, output, and critique.'
            : 'Share an honest personal reflection. Faculty reads and evaluates your response directly.'}
        </p>
      </div>

      {/* Scenario / Case Brief Box */}
      <div
        id={`q-field-${q.key}`}
        className={`p-5 sm:p-6 rounded-2xl border transition-all ${
          isMissing
            ? 'border-[#c2410c] bg-orange-50/20 shadow-2xs'
            : 'border-[var(--line-2)] bg-canvas-subtle'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="font-mono text-2xs uppercase tracking-wider font-bold text-fg-3">
            {isScenario ? 'Workplace Scenario' : isSpotProblem ? 'AI Conversation Log to Audit' : 'Task Instructions'}
          </span>
          {isMissing && (
            <span className="text-2xs font-mono font-bold text-[#c2410c] uppercase tracking-wider bg-orange-100/90 px-2 py-0.5 rounded">
              Required to continue
            </span>
          )}
        </div>

        <p className="text-base sm:text-lg text-ink font-medium leading-relaxed break-words">
          {q.text}
        </p>
      </div>

      {/* Single Select Scenarios (Options with letter badges, flexible heights for any text length) */}
      {q.typ === 'Single Select' && q.opts && (
        <div className="flex flex-col gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-fg-3 font-mono">
            Select your response:
          </span>
          <div className="flex flex-col gap-3">
            {q.opts.map((opt, optIdx) => {
              const isSelected = currentVal === opt
              const letter = OPTION_LETTERS[optIdx] || `${optIdx + 1}`

              return (
                <label
                  key={opt}
                  className={`flex items-start gap-4 p-4 sm:p-5 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-ink bg-canvas-subtle font-semibold text-ink shadow-sm'
                      : isMissing
                      ? 'border-[#c2410c]/40 bg-white hover:border-[#c2410c]'
                      : 'border-[var(--line-2)] hover:border-ink/40 text-fg bg-white'
                  }`}
                >
                  <div className="flex-none pt-0.5">
                    <span
                      className={`h-7 w-7 rounded-xl flex items-center justify-center font-mono text-xs font-bold transition-all ${
                        isSelected
                          ? 'bg-ink text-white'
                          : 'bg-slate-100 text-fg-2 border border-slate-200'
                      }`}
                    >
                      {letter}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <span className="text-sm sm:text-base leading-relaxed break-words block">
                      {opt}
                    </span>
                  </div>

                  <input
                    type="radio"
                    name={q.key}
                    value={opt}
                    checked={isSelected}
                    onChange={() => onInputChange(q.key, opt)}
                    className="sr-only"
                  />
                </label>
              )
            })}
          </div>
        </div>
      )}

      {/* Multiple Select (Spot the Problem - Responsive 2-col or stacked cards with flexible height) */}
      {q.typ === 'Multiple Select' && q.opts && (
        <div className="flex flex-col gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-fg-3 font-mono">
            Tick everything that applies:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {q.opts.map((opt) => {
              const currentArr: string[] = currentVal || []
              const isChecked = currentArr.includes(opt)

              return (
                <label
                  key={opt}
                  className={`flex items-start gap-3.5 p-4 rounded-2xl border cursor-pointer transition-all ${
                    isChecked
                      ? 'border-ink bg-canvas-subtle font-semibold text-ink shadow-2xs'
                      : isMissing
                      ? 'border-[#c2410c]/40 bg-white hover:border-[#c2410c]'
                      : 'border-[var(--line-2)] hover:border-ink/40 text-fg bg-white'
                  }`}
                >
                  <input
                    type="checkbox"
                    value={opt}
                    checked={isChecked}
                    onChange={(e) => {
                      if (e.target.checked) {
                        onInputChange(q.key, [...currentArr, opt])
                      } else {
                        onInputChange(
                          q.key,
                          currentArr.filter((x) => x !== opt)
                        )
                      }
                    }}
                    className="accent-ink h-5 w-5 rounded mt-0.5 flex-none"
                  />
                  <span className="text-sm sm:text-base leading-snug break-words flex-1 min-w-0">
                    {opt}
                  </span>
                </label>
              )
            })}
          </div>
        </div>
      )}

      {/* Textarea for AI Task or Short Answer */}
      {q.typ === 'Short Answer' && (
        <div className="flex flex-col gap-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-fg-3 font-mono">
            {isAiTask ? 'Your 3-part response:' : 'Your reflection:'}
          </label>
          <textarea
            value={currentVal || ''}
            onChange={(e) => onInputChange(q.key, e.target.value)}
            placeholder={
              isAiTask
                ? `1. YOUR PROMPT:\n[Paste the exact prompt you gave the AI tool]\n\n2. AI REPLY:\n[Paste the AI tool's response]\n\n3. WHAT YOU CHANGED & WHY:\n[Explain what you adjusted or corrected before you would use it]`
                : 'Write a few honest, authentic lines in your own words...'
            }
            rows={isAiTask ? 10 : 7}
            maxLength={2000}
            className={`w-full text-base bg-white rounded-2xl p-4 sm:p-5 text-ink focus:outline-none focus:border-[var(--yellow)] placeholder:text-[var(--dim)] leading-relaxed ${
              isMissing
                ? 'border border-[#c2410c] bg-orange-50/20'
                : 'border border-[var(--line-2)]'
            }`}
          />
          <div className="flex items-center justify-between text-xs text-dim">
            {isAiTask ? (
              <span className={String(currentVal || '').length < 80 ? 'text-amber-800 font-medium' : 'text-emerald-700 font-medium'}>
                {String(currentVal || '').length < 80
                  ? 'Min 80 characters (please paste all 3 parts)'
                  : '✓ Meets length requirement'}
              </span>
            ) : (
              <span />
            )}
            <span>{(currentVal || '').length} / 2,000 characters</span>
          </div>
        </div>
      )}
    </div>
  )
}
export default ScoredQuestionView
