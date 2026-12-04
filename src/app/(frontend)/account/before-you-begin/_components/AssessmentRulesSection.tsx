import React from 'react'

export interface RuleCard {
  number: string
  title: string
  description: string
  highlighted?: boolean
  icon: React.ReactNode
}

const RULES: RuleCard[] = [
  {
    number: '01',
    title: '20–25 minutes',
    description: 'Estimated time. Find a quiet place first.',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2"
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
    title: 'One attempt',
    description: "You can't restart once you begin.",
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M5 21V4M5 4h11l-2 4 2 4H5"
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
    title: 'Your own words',
    description:
      "Answer honestly. We're evaluating how you think, not how perfect your answers are.",
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3"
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
    title: 'No copy-paste or AI help',
    description: 'For this one task only. We want to hear you.',
    highlighted: true,
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4"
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
    title: 'Multiple choice',
    description: 'Plus a few short answers.',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1"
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
    number: '06',
    title: 'Short video answer',
    description: 'About two minutes. Required.',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path
          d="M3 6h13v12H3zM16 10l5-3v10l-5-3"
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

export const AssessmentRulesSection: React.FC = () => {
  return (
    <section className="mt-14 grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
      {RULES.map((rule) => {
        const bgClass = rule.highlighted
          ? 'bg-si-yellow border-si-yellow/80 shadow-sm'
          : 'border border-[var(--line)] bg-white shadow-sm'

        const textDescClass = rule.highlighted ? 'text-ink' : 'text-fg-2'

        return (
          <div
            key={rule.number}
            className={`relative flex flex-col gap-3 rounded-[26px] p-6 ${bgClass}`}
          >
            <div className="flex items-center justify-between">
              <span className="ico sm" aria-hidden="true">
                {rule.icon}
              </span>
              <span className="text-[44px] font-semibold leading-none tracking-[-0.05em] text-ink/10 select-none">
                {rule.number}
              </span>
            </div>

            <strong className="text-[20px] font-semibold tracking-[-0.03em] text-ink">
              {rule.title}
            </strong>
            <p className={`text-[14.5px] ${textDescClass}`}>{rule.description}</p>
          </div>
        )
      })}
    </section>
  )
}

export default AssessmentRulesSection

