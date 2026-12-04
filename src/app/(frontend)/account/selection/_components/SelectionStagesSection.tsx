import React from 'react'
import Label from '@/components/ui/Label'
import styles from './Selection.module.css'

export interface StageItem {
  number: string
  duration: string
  title: string
  description: string
  status: 'done' | 'now' | 'later'
  chip?: string
  icon: React.ReactNode
}

const STAGES: StageItem[] = [
  {
    number: '01',
    duration: '5 min',
    title: 'Basic details',
    description: 'Your background, current work or studies, and what you want from the programme.',
    status: 'done',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false">
        <path
          d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '02',
    duration: '2 min video',
    title: 'Speaking task',
    description:
      'A short video answer, about two minutes. We look at clarity of thought, not perfect English.',
    status: 'now',
    chip: 'You are here',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false">
        <path
          d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '03',
    duration: '15 min',
    title: 'Thinking and observation',
    description:
      'Multiple-choice and short questions on how you notice problems and reason about them.',
    status: 'later',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false">
        <path
          d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '04',
    duration: '3 min',
    title: 'Your direction',
    description:
      'Choose your likely capstone route: A, Builder (a working AI product) or B, Transformation (diagnosis, governance and roadmap).',
    status: 'later',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false">
        <path
          d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '05',
    duration: '30 min',
    title: 'Conversation',
    description: 'A conversation with Juily or JB about fit, the weekly rhythm and your questions.',
    status: 'later',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false">
        <path
          d="M4 5h16v11H9l-5 4z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
]

export interface SelectionStagesSectionProps {
  activeStageIndex?: number
}

export const SelectionStagesSection: React.FC<SelectionStagesSectionProps> = ({
  activeStageIndex = 2,
}) => {
  const currentActive = Math.max(1, Math.min(5, activeStageIndex))
  const fillPercentage = ((currentActive - 1) / 4) * 100

  return (
    <section className="mt-14 rounded-[32px] border border-[var(--line)] bg-white p-[clamp(22px,3vw,36px)]">
      <div className="mb-8 flex flex-col gap-2">
        <Label dot>Five stages</Label>
        <h2 className="d3">
          From sign-up <span className="grey">to your offer</span>
        </h2>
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
              style={{ width: `${fillPercentage}%` }}
            />
          </div>

          {/* 5 Nodes in 5-Column Grid */}
          <ol className="relative z-10 grid grid-cols-5 w-full gap-2 lg:gap-4" aria-label="Selection stages">
            {STAGES.map((stage, idx) => {
              const stageNum = idx + 1
              const status =
                stageNum < currentActive ? 'done' : stageNum === currentActive ? 'now' : 'later'
              const isDone = status === 'done'
              const isNow = status === 'now'

              const statusClass =
                status === 'done'
                  ? styles.tlDone
                  : status === 'now'
                    ? styles.tlNow
                    : styles.tlLater

              return (
                <li
                  key={stage.number}
                  className={`flex flex-col items-center text-center px-1 min-w-0 ${statusClass}`}
                  aria-current={isNow ? 'step' : undefined}
                >
                  {/* Node Circle */}
                  <div className="relative mb-3 lg:mb-4 flex items-center justify-center">
                    {isDone ? (
                      /* Completed State */
                      <div className="relative flex items-center justify-center flex-none">
                        <span
                          className="absolute -inset-[4px] lg:-inset-[5px] rounded-full border border-dashed border-[#cccccc] pointer-events-none"
                          aria-hidden="true"
                        />
                        <div className="h-[56px] w-[56px] lg:h-[64px] lg:w-[64px] rounded-full bg-[#254384] text-white flex items-center justify-center shadow-xs flex-none [&_svg]:h-5 lg:[&_svg]:h-6 [&_svg]:w-auto">
                          {stage.icon}
                        </div>
                      </div>
                    ) : isNow ? (
                      /* Active State */
                      <div className="h-[56px] w-[56px] lg:h-[64px] lg:w-[64px] rounded-full bg-[#FFFE54] text-[#254384] border border-[#254384] flex items-center justify-center shadow-xs flex-none [&_svg]:h-5 lg:[&_svg]:h-6 [&_svg]:w-auto">
                        {stage.icon}
                      </div>
                    ) : (
                      /* Disabled State */
                      <div className="h-[56px] w-[56px] lg:h-[64px] lg:w-[64px] rounded-full bg-[#E9E8DF] text-[#8B92A6] border-0 flex items-center justify-center flex-none [&_svg]:h-5 lg:[&_svg]:h-6 [&_svg]:w-auto">
                        {stage.icon}
                      </div>
                    )}
                  </div>

                  <span className={`${styles.tlBody} max-w-full`}>
                    <span className="lbl text-[10px] lg:text-[11px] truncate max-w-full">
                      Stage {stage.number} · {stage.duration}
                    </span>
                    <strong className="text-xs md:text-sm lg:text-[16px] leading-tight mt-1 break-words max-w-full">{stage.title}</strong>
                    <span className={`${styles.tlText} text-xs lg:text-[13.5px] mt-1 break-words max-w-full`}>{stage.description}</span>
                    {isNow && <span className={`${styles.tlChip} mt-2`}>You are here</span>}
                  </span>
                </li>
              )
            })}
          </ol>
        </div>
      </div>

      {/* ======================================================== */}
      {/* MOBILE VIEW: Vertical Flow Stepper (Zero Horizontal Squish) */}
      {/* ======================================================== */}
      <div className="block md:hidden relative w-full pt-2">
        <ol className="relative space-y-6" aria-label="Selection stages mobile">
          {/* Vertical Connecting Line */}
          <div
            className="absolute left-[23px] top-[24px] bottom-[24px] w-[2px] bg-[#d7dce8] -z-0"
            aria-hidden="true"
          />

          {STAGES.map((stage, idx) => {
            const stageNum = idx + 1
            const status =
              stageNum < currentActive ? 'done' : stageNum === currentActive ? 'now' : 'later'
            const isDone = status === 'done'
            const isNow = status === 'now'

            return (
              <li
                key={stage.number}
                className="relative z-10 flex items-start gap-4"
                aria-current={isNow ? 'step' : undefined}
              >
                {/* Node Circle */}
                <div className="relative flex-none">
                  {isDone ? (
                    <div className="relative flex items-center justify-center">
                      <span
                        className="absolute -inset-[3px] rounded-full border border-dashed border-[#cccccc] pointer-events-none"
                        aria-hidden="true"
                      />
                      <div className="h-[48px] w-[48px] rounded-full bg-[#254384] text-white flex items-center justify-center shadow-xs [&_svg]:h-5 [&_svg]:w-auto">
                        {stage.icon}
                      </div>
                    </div>
                  ) : isNow ? (
                    <div className="h-[48px] w-[48px] rounded-full bg-[#FFFE54] text-[#254384] border border-[#254384] flex items-center justify-center shadow-xs [&_svg]:h-5 [&_svg]:w-auto">
                      {stage.icon}
                    </div>
                  ) : (
                    <div className="h-[48px] w-[48px] rounded-full bg-[#E9E8DF] text-[#8B92A6] border-0 flex items-center justify-center [&_svg]:h-5 [&_svg]:w-auto">
                      {stage.icon}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="pt-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="lbl text-2xs">
                      Stage {stage.number} · {stage.duration}
                    </span>
                    {isNow && (
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[var(--yellow)] text-[var(--ink)] font-semibold">
                        Current
                      </span>
                    )}
                  </div>
                  <strong className="text-[15px] font-bold text-ink block leading-snug">
                    {stage.title}
                  </strong>
                  <p className="text-xs text-[var(--fg-2)] leading-relaxed">
                    {stage.description}
                  </p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

export default SelectionStagesSection
