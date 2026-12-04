'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export interface JourneyStep {
  id: string
  status: 'done' | 'now' | 'next' | 'later'
  label: string
  title: string
  detail?: string
  chipText?: string
  icon?: React.ReactNode
}

export interface JourneyTimelineSectionProps {
  currentStepIndex?: number
  totalSteps?: number
  fillPercentage?: number
  steps?: JourneyStep[]
}

const DEFAULT_STEPS: JourneyStep[] = [
  {
    id: 'signup',
    status: 'done',
    label: 'DONE',
    title: 'Sign up',
    detail: 'Registration completed',
  },
  {
    id: 'explore',
    status: 'done',
    label: 'DONE',
    title: 'Explore the five cards',
    detail: '5 of 5 read · about 20 min',
  },
  {
    id: 'assessment',
    status: 'done',
    label: 'DONE',
    title: 'Assessment',
    detail: '+₹4,000 credit added',
  },
  {
    id: 'conversation',
    status: 'now',
    label: 'IN REVIEW',
    title: 'Conversation',
    detail: 'With Juily or JB',
    chipText: 'In review',
  },
  {
    id: 'offer',
    status: 'later',
    label: 'BY 20 DEC 2026',
    title: 'Offer and seat',
    detail: 'Cohort allocation',
  },
]

function renderStepIcon(stepId: string, index: number, isCompact = false) {
  const iconClass = isCompact ? 'h-[20px] w-auto' : 'h-[22px] sm:h-[30px] w-auto'

  // Step 1: Sign up (Shield Check)
  if (stepId === 'signup' || index === 0) {
    return (
      <svg
        viewBox="0 0 26 31"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={iconClass}
        aria-hidden="true"
      >
        <path
          d="M12.7063 0.75L24.6627 6.37857V14.4194C24.6627 21.6561 19.7395 26.4806 12.7063 29.6969C5.6732 26.4806 0.75 21.6561 0.75 14.4194V6.37857L12.7063 0.75Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M7.19531 16.0148L11.329 20.0482L18.2184 11.9814"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  // Step 2: Explore the five cards (Open Booklet / Cards)
  if (stepId === 'explore' || index === 1) {
    return (
      <svg
        viewBox="0 0 32 30"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={iconClass}
        aria-hidden="true"
      >
        <path
          d="M4.71666 0.686523H27.2854C29.5112 0.686523 31.3155 2.49088 31.3155 4.71666V24.8673C31.3155 27.0931 29.5112 28.8975 27.2854 28.8975H4.71666C2.49088 28.8975 0.686523 27.0931 0.686523 24.8673V4.71666C0.686523 2.49088 2.49088 0.686523 4.71666 0.686523Z"
          stroke="currentColor"
          strokeWidth="1.37318"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16.0013 3.91016V25.6729M5.52295 8.74632H11.1651M5.52295 13.5825H11.1651M20.8375 8.74632H26.4796M20.8375 13.5825H26.4796"
          stroke="currentColor"
          strokeWidth="1.37318"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  // Step 3: Assessment (Clipboard / Checklist)
  if (stepId === 'assessment' || index === 2) {
    return (
      <svg
        viewBox="0 0 26 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={iconClass}
        aria-hidden="true"
      >
        <path
          d="M4.7717 3.16309H20.8585C23.0796 3.16309 24.8802 4.96366 24.8802 7.18479V32.9237C24.8802 35.1448 23.0796 36.9454 20.8585 36.9454H4.7717C2.55058 36.9454 0.75 35.1448 0.75 32.9237V7.18479C0.75 4.96366 2.55058 3.16309 4.7717 3.16309Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M7.18496 3.16302V0.75H18.4457V3.16302M6.38062 13.6194H10.4023M15.2284 13.6194H19.2501M6.38062 20.0542H10.4023M15.2284 20.0542H19.2501M6.38062 26.4889H10.4023M15.2284 26.4889H19.2501"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  // Step 4: Conversation (Speech Bubble)
  if (stepId === 'conversation' || index === 3) {
    return (
      <svg
        viewBox="0 0 33 37"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={iconClass}
        aria-hidden="true"
      >
        <path
          d="M0.775505 6.46179C0.775505 4.94693 1.37728 3.49411 2.44845 2.42295C3.51962 1.35178 4.97244 0.75 6.4873 0.75H26.0706C27.5854 0.75 29.0383 1.35178 30.1094 2.42295C31.1806 3.49411 31.7824 4.94693 31.7824 6.46179V23.5972C31.7824 25.112 31.1806 26.5648 30.1094 27.636C29.0383 28.7072 27.5854 29.309 26.0706 29.309H13.831L4.03939 35.8367V29.309C2.97289 28.8095 2.08685 27.9926 1.50257 26.9701C0.918296 25.9476 0.664349 24.7696 0.775505 23.5972V6.46179Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8.93555 12.1738H23.623M8.93555 18.7016H19.5432"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  // Step 5: Offer and seat (Pennant Flag with Checkmark)
  return (
    <svg
      viewBox="0 0 27 37"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={iconClass}
      aria-hidden="true"
    >
      <path
        d="M0.75 0.75V35.8363M1.51275 3.03824H25.9206L19.0559 12.1912L25.9206 21.3441H1.51275"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.01147 12.2806L8.82521 16.0943L15.6899 7.7041"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export const JourneyTimelineSection: React.FC<JourneyTimelineSectionProps> = ({
  currentStepIndex = 4,
  totalSteps = 5,
  fillPercentage,
  steps = DEFAULT_STEPS,
}) => {
  // Identify the active step ('now') or fallback to current index
  const defaultActiveIndex = steps.findIndex((s) => s.status === 'now')
  const completedCount = steps.filter((s) => s.status === 'done').length
  const stepTarget = defaultActiveIndex >= 0 ? defaultActiveIndex : completedCount
  const calculatedFill =
    typeof fillPercentage === 'number'
      ? fillPercentage
      : Math.min(100, Math.max(0, (stepTarget / (steps.length - 1)) * 100))

  // Mobile slider state & ref
  const sliderRef = useRef<HTMLDivElement>(null)
  const [activeMobileIndex, setActiveMobileIndex] = useState<number>(
    defaultActiveIndex >= 0 ? defaultActiveIndex : 0
  )

  const scrollToStep = useCallback(
    (index: number, behavior: ScrollBehavior = 'smooth') => {
      if (!sliderRef.current) return
      const validIndex = Math.max(0, Math.min(steps.length - 1, index))
      const targetCard = sliderRef.current.children[validIndex] as HTMLElement
      if (targetCard) {
        const container = sliderRef.current
        const scrollLeft =
          targetCard.offsetLeft - container.offsetWidth / 2 + targetCard.offsetWidth / 2
        container.scrollTo({ left: Math.max(0, scrollLeft), behavior })
        setActiveMobileIndex(validIndex)
      }
    },
    [steps.length]
  )

  // Auto-center the active ('now') step on mobile mount
  useEffect(() => {
    const initialIndex = defaultActiveIndex >= 0 ? defaultActiveIndex : 0
    setActiveMobileIndex(initialIndex)
    const timer = setTimeout(() => {
      scrollToStep(initialIndex, 'auto')
    }, 60)
    return () => clearTimeout(timer)
  }, [defaultActiveIndex, scrollToStep])

  // Track active slide on swipe scroll
  const handleScroll = () => {
    if (!sliderRef.current) return
    const container = sliderRef.current
    const scrollCenter = container.scrollLeft + container.offsetWidth / 2

    let closestIndex = 0
    let minDistance = Infinity

    for (let i = 0; i < container.children.length; i++) {
      const child = container.children[i] as HTMLElement
      const childCenter = child.offsetLeft + child.offsetWidth / 2
      const distance = Math.abs(scrollCenter - childCenter)
      if (distance < minDistance) {
        minDistance = distance
        closestIndex = i
      }
    }

    if (closestIndex !== activeMobileIndex) {
      setActiveMobileIndex(closestIndex)
    }
  }

  return (
    <section className="mt-14 sm:mt-20 py-4" aria-label="Application journey progression">
      {/* Header */}
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <h2 className="text-[clamp(28px,3.8vw,64px)] font-bold text-ink tracking-tight">
          Your journey
        </h2>

        {/* Desktop Step Marker */}
        <span className="hidden md:inline-block font-mono text-xs uppercase tracking-widest text-[#000000] font-regular">
          STEP {currentStepIndex} OF {totalSteps}
        </span>

        {/* Mobile Stepper Controls */}
        <div className="flex md:hidden items-center gap-2">
          <span className="font-mono text-2xs uppercase tracking-wider text-[var(--fg-2)] font-medium">
            {activeMobileIndex + 1} / {totalSteps}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollToStep(activeMobileIndex - 1)}
              disabled={activeMobileIndex === 0}
              aria-label="Previous step"
              className="w-7 h-7 rounded-full border border-[var(--line-2)] bg-white text-[var(--ink)] flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors shadow-3xs"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToStep(activeMobileIndex + 1)}
              disabled={activeMobileIndex >= steps.length - 1}
              aria-label="Next step"
              className="w-7 h-7 rounded-full border border-[var(--line-2)] bg-white text-[var(--ink)] flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors shadow-3xs"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* DESKTOP VIEW: Full 5-Column Connected Grid (Zero-Scroll) */}
      {/* ======================================================== */}
      <div className="hidden md:block relative w-full pb-6 pt-3 overflow-x-clip">
        <div className="relative w-full">
          {/* Horizontal Track Line connecting node centers (10% to 90% = col 1 center to col 5 center) */}
          <div
            className="absolute top-[28px] lg:top-[32px] left-[10%] right-[10%] h-[2px] bg-[#d7dce8] -z-0"
            aria-hidden="true"
          >
            <div
              className="h-full bg-[#254384] transition-all duration-700 ease-out"
              style={{ width: `${calculatedFill}%` }}
            />
          </div>

          {/* 5 Nodes in 5-Column Grid */}
          <ol className="relative z-10 grid grid-cols-5 w-full" aria-label="Application steps">
            {steps.map((step, index) => {
              const isDone = step.status === 'done'
              const isNow = step.status === 'now'

              return (
                <li
                  key={step.id}
                  className="flex flex-col items-center text-center px-1 min-w-0"
                >
                  {/* Node Circle (56px on md, 64px on lg) */}
                  <div className="relative mb-3 lg:mb-4 flex items-center justify-center">
                    {isDone ? (
                      /* Completed State: bg #254384, icon white, circle with dashed outer ring */
                      <div className="relative flex items-center justify-center flex-none">
                        <span
                          className="absolute -inset-[4px] lg:-inset-[5px] rounded-full border border-dashed border-[#cccccc] pointer-events-none"
                          aria-hidden="true"
                        />
                        <div className="h-[56px] w-[56px] lg:h-[64px] lg:w-[64px] rounded-full bg-[#254384] text-white flex items-center justify-center shadow-xs flex-none">
                          {renderStepIcon(step.id, index)}
                        </div>
                      </div>
                    ) : isNow ? (
                      /* Active State: bg #FFFE54, icon #254384, border #254384 */
                      <div className="h-[56px] w-[56px] lg:h-[64px] lg:w-[64px] rounded-full bg-[#FFFE54] text-[#254384] border border-[#254384] flex items-center justify-center shadow-xs flex-none">
                        {renderStepIcon(step.id, index)}
                      </div>
                    ) : (
                      /* Disabled State: bg #E9E8DF, icon #8B92A6, no border */
                      <div className="h-[56px] w-[56px] lg:h-[64px] lg:w-[64px] rounded-full bg-[#E9E8DF] text-[#8B92A6] border-0 flex items-center justify-center flex-none">
                        {renderStepIcon(step.id, index)}
                      </div>
                    )}
                  </div>

                  {/* Status Label */}
                  <span className="font-mono text-[10px] lg:text-[11px] font-normal uppercase tracking-wider text-[#5a6178] leading-tight text-center truncate max-w-full">
                    {step.label}
                  </span>

                  {/* Title */}
                  <strong className="text-xs md:text-sm lg:text-[15.5px] font-semibold text-ink leading-snug mt-1 text-center break-words max-w-full">
                    {step.title}
                  </strong>
                </li>
              )
            })}
          </ol>
        </div>
      </div>

      {/* ======================================================== */}
      {/* MOBILE VIEW: Interactive Touch Carousel Slider          */}
      {/* ======================================================== */}
      <div className="block md:hidden">
        {/* Track Line / Micro Progress Bar */}
        <div className="w-full h-1 bg-[#e2e6f0] rounded-full overflow-hidden mb-3">
          <div
            className="h-full bg-[#254384] transition-all duration-500 ease-out"
            style={{ width: `${((activeMobileIndex + 1) / totalSteps) * 100}%` }}
          />
        </div>

        {/* Horizontal Snap Scroll Cards */}
        <div
          ref={sliderRef}
          onScroll={handleScroll}
          className="flex gap-3 overflow-x-auto snap-x snap-mandatory py-2 px-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {steps.map((step, index) => {
            const isDone = step.status === 'done'
            const isNow = step.status === 'now'
            const isCurrentView = activeMobileIndex === index

            return (
              <div
                key={step.id}
                onClick={() => scrollToStep(index)}
                className={`w-[74vw] max-w-[270px] shrink-0 snap-center rounded-2xl border p-4 transition-all duration-200 cursor-pointer flex flex-col justify-between select-none ${
                  isNow
                    ? 'bg-white border-[#254384] shadow-sm ring-1 ring-[#254384]/20'
                    : isCurrentView
                    ? 'bg-white border-[var(--line-2)] shadow-xs'
                    : 'bg-white/80 border-[var(--line-2)] opacity-75'
                }`}
              >
                {/* Card Top: Node Icon & Status Pill */}
                <div className="flex items-center justify-between mb-3">
                  {/* Icon Circle */}
                  <div className="relative flex items-center justify-center flex-none">
                    {isDone ? (
                      <div className="relative flex items-center justify-center">
                        <span
                          className="absolute -inset-[3px] rounded-full border border-dashed border-[#cccccc] pointer-events-none"
                          aria-hidden="true"
                        />
                        <div className="h-[46px] w-[46px] rounded-full bg-[#254384] text-white flex items-center justify-center shadow-2xs">
                          {renderStepIcon(step.id, index, true)}
                        </div>
                      </div>
                    ) : isNow ? (
                      <div className="h-[46px] w-[46px] rounded-full bg-[#FFFE54] text-[#254384] border border-[#254384] flex items-center justify-center shadow-2xs">
                        {renderStepIcon(step.id, index, true)}
                      </div>
                    ) : (
                      <div className="h-[46px] w-[46px] rounded-full bg-[#E9E8DF] text-[#8B92A6] flex items-center justify-center">
                        {renderStepIcon(step.id, index, true)}
                      </div>
                    )}
                  </div>

                  {/* Status Badge */}
                  <span
                    className={`font-mono text-2xs uppercase tracking-wider px-2 py-0.5 rounded-full font-semibold ${
                      isDone
                        ? 'bg-[#254384]/10 text-[#254384] border border-[#254384]/20'
                        : isNow
                        ? 'bg-[#FFFE54] text-[#132855] border border-[#132855]/30'
                        : 'bg-slate-100 text-[#7f8699]'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>

                {/* Card Body: Title and Detail */}
                <div className="space-y-1">
                  <span className="font-mono text-2xs text-[var(--fg-3)] uppercase tracking-wider">
                    Step {index + 1} of {totalSteps}
                  </span>
                  <h3 className="text-[15.5px] font-bold text-ink leading-snug">
                    {step.title}
                  </h3>
                  {step.detail && (
                    <p className="text-xs text-[var(--fg-2)] leading-relaxed">
                      {step.detail}
                    </p>
                  )}
                </div>

                {/* Card Footer: Chip or Indicator */}
                {step.chipText && (
                  <div className="mt-3 pt-2 border-t border-[var(--line-2)] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#254384] animate-pulse" />
                    <span className="font-mono text-2xs font-semibold uppercase tracking-wider text-[#254384]">
                      {step.chipText}
                    </span>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Pagination Dots */}
        <div className="flex items-center justify-center gap-1.5 pt-3" aria-hidden="true">
          {steps.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => scrollToStep(i)}
              aria-label={`Go to step ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                activeMobileIndex === i
                  ? 'w-5 bg-[#254384]'
                  : 'w-1.5 bg-[#d7dce8] hover:bg-slate-400'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default JourneyTimelineSection
