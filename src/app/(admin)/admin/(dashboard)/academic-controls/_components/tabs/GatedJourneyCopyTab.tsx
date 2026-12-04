'use client'

import React, { useState } from 'react'
import {
  Sparkles,
  RotateCcw,
  Eye,
  Info,
} from 'lucide-react'
import {
  DEFAULT_JOURNEY_STEPS_CONFIG,
  JourneyStepCopyItem,
  interpolateStepCopy,
} from '@/lib/constants/defaultJourneySteps'
import Label from '@/components/ui/Label'
import Chip from '@/components/ui/Chip'
import PixelArrow from '@/components/ui/PixelArrow'

interface GatedJourneyCopyTabProps {
  config: Record<string, JourneyStepCopyItem>
  setConfig: React.Dispatch<React.SetStateAction<Record<string, JourneyStepCopyItem>>>
  isEditMode: boolean
  onNotify: (type: 'success' | 'info' | 'error', msg: string) => void
}

const STEP_KEYS = [
  'initial',
  'cards_in_progress',
  'cards_completed',
  'assessment_in_progress',
  'conversation_pending',
  'conversation_scheduled',
  'offer_initial',
  'offer_return',
  'enrolled',
] as const

const VARIABLE_PILLS: Array<{ tag: string; label: string; example: string }> = [
  { tag: '{{name}}', label: 'First Name', example: 'Aarav' },
  { tag: '{{readCount}}', label: 'Cards Read', example: '3' },
  { tag: '{{totalCards}}', label: 'Total Cards', example: '5' },
  { tag: '{{remainingCards}}', label: 'Cards Remaining', example: '2' },
  { tag: '{{remainingWord}}', label: 'Remaining in Words', example: 'two' },
  { tag: '{{step}}', label: 'Assessment Step', example: '8' },
  { tag: '{{cohortName}}', label: 'Cohort Name', example: 'Cohort 1' },
  { tag: '{{cohortDates}}', label: 'Cohort Dates', example: '4 Jan – 2 Apr 2027' },
  { tag: '{{cohortStartDate}}', label: 'Cohort Start Date', example: '4 January 2027' },
  { tag: '{{deadlineDate}}', label: 'Application Deadline', example: '20 Dec 2026' },
  { tag: '{{credits}}', label: 'Credits Earned', example: '₹2,000' },
  { tag: '{{scholarship}}', label: 'Merit Scholarship', example: '₹20,000' },
  { tag: '{{scholarshipAmount}}', label: 'Scholarship Amount', example: '20,000' },
  { tag: '{{finalFee}}', label: 'Net Payable Tuition', example: '₹1,48,000' },
  { tag: '{{assessmentCredit}}', label: 'Assessment Credit', example: '₹4,000' },
  { tag: '{{maxCredits}}', label: 'Max Milestone Credits', example: '₹8,000' },
]

export const GatedJourneyCopyTab: React.FC<GatedJourneyCopyTabProps> = ({
  config,
  setConfig,
  isEditMode,
  onNotify,
}) => {
  const [selectedKey, setSelectedKey] = useState<string>('initial')
  const currentItem = config[selectedKey] || DEFAULT_JOURNEY_STEPS_CONFIG[selectedKey]

  const handleChange = (field: keyof JourneyStepCopyItem, value: any) => {
    setConfig((prev) => ({
      ...prev,
      [selectedKey]: {
        ...prev[selectedKey],
        [field]: value,
      },
    }))
  }

  const handleResetCurrentStep = () => {
    const def = DEFAULT_JOURNEY_STEPS_CONFIG[selectedKey]
    setConfig((prev) => ({
      ...prev,
      [selectedKey]: { ...def },
    }))
    onNotify('info', `Reset "${def.stageTitle}" to Studio default copy.`)
  }

  const handleInsertTag = (tag: string, targetField: 'greeting' | 'subtitle' | 'description' | 'ctaText') => {
    if (!isEditMode) return
    const cur = currentItem[targetField] || ''
    handleChange(targetField, `${cur} ${tag}`.trim())
  }

  // Simulated live sample data for candidate preview card
  const sampleVars = {
    name: 'Aarav',
    readCount: selectedKey === 'cards_in_progress' ? 3 : selectedKey === 'cards_completed' ? 5 : 0,
    totalCards: 5,
    remainingCards: selectedKey === 'cards_in_progress' ? 2 : 0,
    remainingWord: 'two',
    step: 8,
    cohortName: 'Cohort 1 (Winter 2027)',
    cohortDates: 'TBA',
    cohortStartDate: 'TBA',
    deadlineDate: 'TBA',
    credits: '₹2,000',
    scholarship: '₹20,000',
    scholarshipAmount: '20,000',
    finalFee: '₹1,48,000',
    assessmentCredit: '₹4,000',
    maxCredits: '₹8,000',
  }

  const previewGreeting = interpolateStepCopy(currentItem.greeting || '', sampleVars)
  const previewSubtitle = interpolateStepCopy(currentItem.subtitle || '', sampleVars)
  const previewDescription = interpolateStepCopy(currentItem.description || '', sampleVars)
  const previewCta = interpolateStepCopy(currentItem.ctaText || '', sampleVars)
  const isCtaHidden = Boolean(currentItem.hideCta)

  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-150">
      {/* Intro Banner */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h2 className="text-sm font-bold text-[var(--ink)]">Gated Journey Stages Dynamic Content (CMS)</h2>
          </div>
          <p className="text-[11.5px] text-[var(--fg-3)] mt-1">
            Customize the dynamic greetings, subtitles, lead descriptions, and call-to-action buttons across all 9 applicant states.
          </p>
        </div>

        <button
          type="button"
          disabled={!isEditMode}
          onClick={handleResetCurrentStep}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-[var(--ink)] transition-colors disabled:opacity-50 cursor-pointer shadow-2xs self-start sm:self-center"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[var(--dim)]" />
          <span>Reset Stage to Default</span>
        </button>
      </div>

      {/* Main Split: Stage Selector Left, Editor & Preview Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: 9 Journey Stages Rail */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[var(--line-2)] p-3 shadow-2xs space-y-1">
          <div className="px-3 py-2 border-b border-[var(--line-2)] mb-1">
            <span className="font-mono text-2xs uppercase tracking-wider text-[var(--fg-3)] font-semibold">
              Candidate Lifecycle Stages ({STEP_KEYS.length})
            </span>
          </div>

          {STEP_KEYS.map((key) => {
            const item = config[key] || DEFAULT_JOURNEY_STEPS_CONFIG[key]
            const isSelected = selectedKey === key

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedKey(key)}
                className={`w-full text-left p-2.5 rounded-xl transition-all cursor-pointer flex flex-col gap-1 ${
                  isSelected
                    ? 'bg-[var(--ink)] text-white shadow-xs'
                    : 'text-[var(--fg-2)] hover:bg-slate-50 hover:text-[var(--ink)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold truncate leading-tight">
                    {item.stageTitle}
                  </span>
                  <span
                    className={`font-mono text-3xs px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      isSelected
                        ? 'bg-white/20 text-white font-semibold'
                        : 'bg-slate-100 text-[var(--dim)]'
                    }`}
                  >
                    {item.stageNumber}
                  </span>
                </div>
                <p
                  className={`text-2xs line-clamp-1 leading-snug ${
                    isSelected ? 'text-white/70' : 'text-[var(--dim)]'
                  }`}
                >
                  {item.subtitle}
                </p>
              </button>
            )
          })}
        </div>

        {/* Right Column: Editor & Live Preview */}
        <div className="lg:col-span-8 space-y-6">
          {/* Copy Editor Card */}
          <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
              <div>
                <span className="font-mono text-2xs uppercase tracking-wider text-[var(--dim)]">
                  {currentItem.stageNumber}
                </span>
                <h3 className="text-sm font-bold text-[var(--ink)]">{currentItem.stageTitle}</h3>
              </div>
              <span className="font-mono text-2xs px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                Key: {selectedKey}
              </span>
            </div>

            {/* Variable Insertion Tag Cloud */}
            <div className="p-3.5 rounded-xl bg-[var(--canvas-subtle)]/70 border border-[var(--line-2)] space-y-2">
              <div className="flex items-center gap-1.5 text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                <Info className="w-3.5 h-3.5 text-blue-600" />
                <span>Available Dynamic Tags (Click to insert):</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {VARIABLE_PILLS.map((pill) => (
                  <button
                    key={pill.tag}
                    type="button"
                    disabled={!isEditMode}
                    onClick={() => handleInsertTag(pill.tag, 'description')}
                    className="font-mono text-3xs px-2 py-0.5 rounded-md bg-white border border-[var(--line)] text-[var(--ink)] hover:border-[var(--yellow)] hover:bg-[var(--yellow)]/20 transition-all cursor-pointer disabled:cursor-not-allowed"
                    title={`Example: "${pill.example}"`}
                  >
                    <span className="font-semibold text-blue-700">{pill.tag}</span>
                    <span className="text-[var(--dim)] ml-1">({pill.label})</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                    Greeting Headline
                  </label>
                  <span className="text-3xs text-[var(--dim)]">E.g. &ldquo;Welcome, &#123;name&#125;.&rdquo;</span>
                </div>
                <input
                  type="text"
                  disabled={!isEditMode}
                  value={currentItem.greeting || ''}
                  onChange={(e) => handleChange('greeting', e.target.value)}
                  placeholder="Welcome, {{name}}."
                  className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-semibold focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                    Subtitle (Second Line of Hero)
                  </label>
                  <span className="text-3xs text-[var(--dim)]">Rendered in dimmed font below greeting</span>
                </div>
                <input
                  type="text"
                  disabled={!isEditMode}
                  value={currentItem.subtitle || ''}
                  onChange={(e) => handleChange('subtitle', e.target.value)}
                  placeholder="Your journey starts here."
                  className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                    Lead Body Paragraph
                  </label>
                  <span className="text-3xs text-[var(--dim)]">Clear instructions explaining candidate&apos;s current position</span>
                </div>
                <textarea
                  rows={3}
                  disabled={!isEditMode}
                  value={currentItem.description || ''}
                  onChange={(e) => handleChange('description', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] leading-relaxed focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
                />
              </div>

              {/* CTA Button Settings */}
              <div className="pt-3 border-t border-[var(--line-2)] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                      CTA Button Visibility
                    </label>
                    <p className="text-3xs text-[var(--dim)] mt-0.5">
                      Enable or hide the primary Call-to-Action button on the student dashboard for this stage.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xs font-mono font-medium text-[var(--fg-2)]">
                      {isCtaHidden ? 'Hidden' : 'Visible'}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={!isCtaHidden}
                      disabled={!isEditMode}
                      onClick={() => handleChange('hideCta', !isCtaHidden)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${
                        !isCtaHidden ? 'bg-emerald-500' : 'bg-slate-300'
                      }`}
                      title={!isCtaHidden ? 'Button is visible. Click to hide.' : 'Button is hidden. Click to show.'}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          !isCtaHidden ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {!isCtaHidden ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <div>
                      <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                        CTA Button Label
                      </label>
                      <input
                        type="text"
                        disabled={!isEditMode}
                        value={currentItem.ctaText || ''}
                        onChange={(e) => handleChange('ctaText', e.target.value)}
                        placeholder="Start exploring"
                        className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-semibold focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
                      />
                    </div>

                    <div>
                      <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                        CTA Button Target Link
                      </label>
                      <input
                        type="text"
                        disabled={!isEditMode}
                        value={currentItem.ctaHref || ''}
                        onChange={(e) => handleChange('ctaHref', e.target.value)}
                        placeholder="#five-cards"
                        className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-[var(--canvas-subtle)] border border-dashed border-[var(--line-2)] text-2xs text-[var(--dim)] font-mono flex items-center justify-between">
                    <span>CTA Button is hidden for this stage. No button will be rendered in the student hero.</span>
                    <button
                      type="button"
                      disabled={!isEditMode}
                      onClick={() => handleChange('hideCta', false)}
                      className="text-xs text-[var(--blue-link)] underline font-semibold disabled:opacity-50 cursor-pointer"
                    >
                      Show Button
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Student Dashboard Live Preview Card */}
          <div className="bg-[var(--canvas-subtle)] rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-1.5 text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold pb-2 border-b border-[var(--line-2)]">
              <Eye className="w-3.5 h-3.5 text-emerald-600" />
              <span>Live Student Portal Hero Preview</span>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-4">
              <Label dot dotVariant="yellow">AI Product Design and Agentic AI · Cohort 1</Label>

              <div className="space-y-1">
                <h3 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
                  {previewGreeting}
                  <span className="block text-lg font-normal text-[var(--dim)] mt-1">
                    {previewSubtitle}
                  </span>
                </h3>
              </div>

              <p className="text-xs text-[var(--ink)] leading-relaxed max-w-xl">
                {previewDescription}
              </p>

              {!isCtaHidden && previewCta.trim() ? (
                <div className="pt-2">
                  <button
                    type="button"
                    className="btn btn-primary !min-h-[44px] !px-6 text-xs font-semibold cursor-default"
                  >
                    <span>{previewCta}</span>
                    <PixelArrow />
                  </button>
                </div>
              ) : (
                <div className="pt-2">
                  <span className="text-2xs font-mono text-[var(--dim)] italic bg-[var(--canvas-subtle)] px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] inline-block">
                    No CTA button rendered for this stage
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
