'use client'

import React from 'react'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { byKey } from '../adaptiveRouting'

export interface OpenStepsViewProps {
  step: number // 0, 1, or 2
  def: {
    title: string
    sub: string
    keys: string[]
  }
  answers: Record<string, any>
  missingFields: string[]
  onInputChange: (key: string, val: any) => void
}

export const OpenStepsView: React.FC<OpenStepsViewProps> = ({
  step,
  def,
  answers,
  missingFields,
  onInputChange,
}) => {
  // ---------------------------------------------------------------------------
  // Step 0: "About you" (Custom tailored 2-column layout)
  // ---------------------------------------------------------------------------
  if (step === 0) {
    const roleQ = byKey['role']
    const yearsQ = byKey['years']
    const educationQ = byKey['education']
    const currentQ = byKey['current']
    const cityQ = byKey['city']
    const linkQ = byKey['link']

    const isRoleMissing = missingFields.includes('role')
    const isYearsMissing = missingFields.includes('years')
    const isEducationMissing = missingFields.includes('education')
    const isCurrentMissing = missingFields.includes('current')
    const isCityMissing = missingFields.includes('city')

    return (
      <div className="flex flex-col gap-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight mb-1.5">
            {def.title}
          </h2>
          <p className="text-sm sm:text-base text-fg-2 leading-relaxed">{def.sub}</p>
        </div>

        {/* 1. Role Selection Grid (2 Columns on tablet/desktop) */}
        {roleQ && roleQ.opts && (
          <div
            id="q-field-role"
            className={`flex flex-col gap-3 p-4 sm:p-5 rounded-2xl transition-all ${
              isRoleMissing
                ? 'border border-[#c2410c] bg-orange-50/20 shadow-2xs'
                : 'border border-[var(--line-2)] bg-white'
            }`}
          >
            <label className="text-base font-semibold text-ink flex items-center justify-between gap-2 flex-wrap">
              <span>{roleQ.text}</span>
              {isRoleMissing && (
                <span className="text-2xs font-mono font-bold text-[#c2410c] uppercase tracking-wider bg-orange-100/90 px-2 py-0.5 rounded">
                  Please select one
                </span>
              )}
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {roleQ.opts.map((opt) => {
                const isSelected = answers['role'] === opt
                return (
                  <label
                    key={opt}
                    className={`flex items-start gap-3 p-3.5 sm:p-4 rounded-xl border cursor-pointer text-sm leading-snug transition-all ${
                      isSelected
                        ? 'border-ink bg-canvas-subtle font-semibold text-ink shadow-2xs'
                        : isRoleMissing
                        ? 'border-[#c2410c]/40 bg-white hover:border-[#c2410c]'
                        : 'border-[var(--line-2)] hover:border-ink/40 text-fg bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={opt}
                      checked={isSelected}
                      onChange={() => onInputChange('role', opt)}
                      className="accent-ink h-4 w-4 mt-0.5 flex-none"
                    />
                    <span className="break-words flex-1 min-w-0">{opt}</span>
                  </label>
                )
              })}
            </div>
          </div>
        )}

        {/* 2. Experience & Education (2-Column Grid) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {yearsQ && yearsQ.opts && (
            <div
              id="q-field-years"
              className={`flex flex-col gap-2 p-4 rounded-2xl transition-all ${
                isYearsMissing
                  ? 'border border-[#c2410c] bg-orange-50/20 shadow-2xs'
                  : 'border border-[var(--line-2)] bg-white'
              }`}
            >
              <label className="text-sm font-semibold text-ink flex items-center justify-between gap-2">
                <span>{yearsQ.text}</span>
                {isYearsMissing && (
                  <span className="text-2xs font-mono font-bold text-[#c2410c] uppercase">Required</span>
                )}
              </label>
              <CustomSelect
                id="input-years"
                value={answers['years'] || ''}
                onChange={(val) => onInputChange('years', String(val))}
                options={yearsQ.opts}
                placeholder="Select experience"
                sizeVariant="md"
                hasError={isYearsMissing}
                className="w-full text-sm sm:text-base"
              />
            </div>
          )}

          {educationQ && educationQ.opts && (
            <div
              id="q-field-education"
              className={`flex flex-col gap-2 p-4 rounded-2xl transition-all ${
                isEducationMissing
                  ? 'border border-[#c2410c] bg-orange-50/20 shadow-2xs'
                  : 'border border-[var(--line-2)] bg-white'
              }`}
            >
              <label className="text-sm font-semibold text-ink flex items-center justify-between gap-2">
                <span>{educationQ.text}</span>
                {isEducationMissing && (
                  <span className="text-2xs font-mono font-bold text-[#c2410c] uppercase">Required</span>
                )}
              </label>
              <CustomSelect
                id="input-education"
                value={answers['education'] || ''}
                onChange={(val) => onInputChange('education', String(val))}
                options={educationQ.opts}
                placeholder="Select qualification"
                sizeVariant="md"
                hasError={isEducationMissing}
                className="w-full text-sm sm:text-base"
              />
            </div>
          )}
        </div>

        {/* 3. Current Role & City (2-Column Grid) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {currentQ && (
            <div
              id="q-field-current"
              className={`flex flex-col gap-2 p-4 rounded-2xl transition-all ${
                isCurrentMissing
                  ? 'border border-[#c2410c] bg-orange-50/20 shadow-2xs'
                  : 'border border-[var(--line-2)] bg-white'
              }`}
            >
              <label className="text-sm font-semibold text-ink flex items-center justify-between gap-2">
                <span className="truncate">{currentQ.text}</span>
                {isCurrentMissing && (
                  <span className="text-2xs font-mono font-bold text-[#c2410c] uppercase">Required</span>
                )}
              </label>
              <input
                id="input-current"
                type="text"
                value={answers['current'] || ''}
                onChange={(e) => onInputChange('current', e.target.value)}
                placeholder="e.g. UX Designer at Acme Corp, or Student at COEP"
                className={`w-full text-sm sm:text-base bg-white rounded-xl p-3 text-ink focus:outline-none focus:border-[var(--yellow)] placeholder:text-[var(--dim)] ${
                  isCurrentMissing
                    ? 'border border-[#c2410c] bg-orange-50/30'
                    : 'border border-[var(--line-2)]'
                }`}
              />
            </div>
          )}

          {cityQ && (
            <div
              id="q-field-city"
              className={`flex flex-col gap-2 p-4 rounded-2xl transition-all ${
                isCityMissing
                  ? 'border border-[#c2410c] bg-orange-50/20 shadow-2xs'
                  : 'border border-[var(--line-2)] bg-white'
              }`}
            >
              <label className="text-sm font-semibold text-ink flex items-center justify-between gap-2">
                <span>{cityQ.text}</span>
                {isCityMissing && (
                  <span className="text-2xs font-mono font-bold text-[#c2410c] uppercase">Required</span>
                )}
              </label>
              <input
                id="input-city"
                type="text"
                value={answers['city'] || ''}
                onChange={(e) => onInputChange('city', e.target.value)}
                placeholder="e.g. Pune, Mumbai, Bangalore"
                className={`w-full text-sm sm:text-base bg-white rounded-xl p-3 text-ink focus:outline-none focus:border-[var(--yellow)] placeholder:text-[var(--dim)] ${
                  isCityMissing
                    ? 'border border-[#c2410c] bg-orange-50/30'
                    : 'border border-[var(--line-2)]'
                }`}
              />
            </div>
          )}
        </div>

        {/* 4. Portfolio or LinkedIn Link (Full-width) */}
        {linkQ && (
          <div
            id="q-field-link"
            className="flex flex-col gap-2 p-4 rounded-2xl border border-[var(--line-2)] bg-white"
          >
            <label className="text-sm font-semibold text-ink flex items-center justify-between gap-2">
              <span>
                {linkQ.text}{' '}
                <span className="font-normal text-xs text-dim">(Optional)</span>
              </span>
            </label>
            <input
              id="input-link"
              type="text"
              value={answers['link'] || ''}
              onChange={(e) => onInputChange('link', e.target.value)}
              placeholder="https://linkedin.com/in/... or portfolio URL"
              className="w-full text-sm sm:text-base bg-white rounded-xl p-3 text-ink focus:outline-none focus:border-[var(--yellow)] placeholder:text-[var(--dim)] border border-[var(--line-2)]"
            />
          </div>
        )}
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // Step 1: "Can you make it?" (Commitment checks) & Step 2: "You and AI"
  // ---------------------------------------------------------------------------
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight mb-1.5">
          {def.title}
        </h2>
        <p className="text-sm sm:text-base text-fg-2 leading-relaxed">{def.sub}</p>
      </div>

      <div className="flex flex-col gap-6">
        {def.keys.map((k) => {
          const q = byKey[k]
          if (!q) return null
          const isMissing = missingFields.includes(k)

          return (
            <div
              key={k}
              id={`q-field-${k}`}
              className={`flex flex-col gap-3 p-4 sm:p-5 rounded-2xl transition-all ${
                isMissing
                  ? 'border border-[#c2410c] bg-orange-50/20 shadow-2xs'
                  : 'border border-[var(--line-2)] bg-white'
              }`}
            >
              <label className="text-base font-semibold text-ink flex items-start justify-between gap-2 flex-wrap">
                <span className="flex-1 leading-snug">
                  {q.text}
                  {q.optional && (
                    <span className="ml-2 text-xs font-normal text-dim">(Optional)</span>
                  )}
                </span>
                {isMissing && (
                  <span className="text-2xs font-mono font-bold text-[#c2410c] uppercase tracking-wider bg-orange-100/90 px-2 py-0.5 rounded flex-none">
                    Please answer this
                  </span>
                )}
              </label>

              {/* Single Select Options (Rendered in responsive 2-col grid with flexible height for long text) */}
              {q.typ === 'Single Select' && q.opts && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.opts.map((opt) => {
                    const isSelected = answers[k] === opt
                    return (
                      <label
                        key={opt}
                        className={`flex items-start gap-3 p-3.5 sm:p-4 rounded-xl border cursor-pointer text-sm leading-snug transition-all ${
                          isSelected
                            ? 'border-ink bg-canvas-subtle font-semibold text-ink shadow-2xs'
                            : isMissing
                            ? 'border-[#c2410c]/40 bg-white hover:border-[#c2410c]'
                            : 'border-[var(--line-2)] hover:border-ink/40 text-fg bg-white'
                        }`}
                      >
                        <input
                          type="radio"
                          name={k}
                          value={opt}
                          checked={isSelected}
                          onChange={() => onInputChange(k, opt)}
                          className="accent-ink h-4 w-4 mt-0.5 flex-none"
                        />
                        <span className="break-words flex-1 min-w-0">{opt}</span>
                      </label>
                    )
                  })}
                </div>
              )}

              {/* Multiple Select Options (Checkboxes with flexible text wrapping) */}
              {q.typ === 'Multiple Select' && q.opts && (
                <div
                  className={`grid gap-2.5 ${
                    q.opts.length > 6
                      ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
                      : 'grid-cols-1 sm:grid-cols-2'
                  }`}
                >
                  {q.opts.map((opt) => {
                    const currentArr: string[] = answers[k] || []
                    const isChecked = currentArr.includes(opt)
                    return (
                      <label
                        key={opt}
                        className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer text-sm leading-snug transition-all ${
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
                              onInputChange(k, [...currentArr, opt])
                            } else {
                              onInputChange(
                                k,
                                currentArr.filter((x) => x !== opt)
                              )
                            }
                          }}
                          className="accent-ink h-4 w-4 rounded mt-0.5 flex-none"
                        />
                        <span className="break-words flex-1 min-w-0">{opt}</span>
                      </label>
                    )
                  })}
                </div>
              )}

              {/* Dropdown Options */}
              {q.typ === 'Dropdown' && q.opts && (
                <CustomSelect
                  id={`input-${k}`}
                  value={answers[k] || ''}
                  onChange={(val) => onInputChange(k, String(val))}
                  options={q.opts}
                  placeholder="Choose one"
                  sizeVariant="md"
                  hasError={isMissing}
                  className="w-full text-base"
                />
              )}

              {/* Text Input */}
              {(q.typ === 'Text' || q.typ === 'Short Answer') && (
                <input
                  id={`input-${k}`}
                  type="text"
                  value={answers[k] || ''}
                  onChange={(e) => onInputChange(k, e.target.value)}
                  placeholder="Your answer..."
                  className={`w-full text-base bg-white rounded-xl p-3 text-ink focus:outline-none focus:border-[var(--yellow)] placeholder:text-[var(--dim)] ${
                    isMissing
                      ? 'border border-[#c2410c] bg-orange-50/30'
                      : 'border border-[var(--line-2)]'
                  }`}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Step 3 Adaptive Locking Warning Callout */}
      {step === 2 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3">
          <span className="text-xl flex-none">🔒</span>
          <div className="text-xs sm:text-sm leading-relaxed">
            <strong className="font-semibold block mb-0.5 text-amber-900">
              Adaptive Routing Checkpoint
            </strong>
            When you click &ldquo;Continue to your questions&rdquo;, our algorithm locks your background track and draws scenarios suited to your experience. The first three pages cannot be altered after this step.
          </div>
        </div>
      )}
    </div>
  )
}
export default OpenStepsView
