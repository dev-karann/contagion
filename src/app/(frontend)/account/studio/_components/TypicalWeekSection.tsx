import React from 'react'
import Label from '@/components/ui/Label'
import styles from './AccountStudio.module.css'

interface DayPlan {
  day: number
  type: string
  title: string
  desc: string
  isDark: boolean
  icon: React.ReactNode
}

const DAYS: DayPlan[] = [
  {
    day: 1,
    type: 'Studio',
    title: 'Morning studio',
    desc: 'Morning session with Juily and JB: short input, then building, critique and close.',
    isDark: true,
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" className="h-4 w-4">
        <path
          d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M16 3.5a4 4 0 0 1 0 7.5M22 21v-1a6 6 0 0 0-4-5.6"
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
    day: 2,
    type: 'Studio',
    title: 'Morning studio',
    desc: 'Morning session: build sprint in your pod, with faculty moving between pods.',
    isDark: true,
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" className="h-4 w-4">
        <path
          d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"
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
    day: 3,
    type: 'Studio',
    title: 'Morning studio',
    desc: "Morning session: reviews, roleplays and the week's checkpoint.",
    isDark: true,
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" className="h-4 w-4">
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
  {
    day: 4,
    type: 'Practice',
    title: 'Practice day',
    desc: 'Labs and catch-up with support, and time on your capstone.',
    isDark: false,
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" className="h-4 w-4">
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
]

export const TypicalWeekSection: React.FC = () => {
  return (
    <section className="mt-14">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <Label dot>Your rhythm</Label>
        <h2 className="d3">A typical week</h2>
      </div>

      {/* Grid of 4 days */}
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {DAYS.map((d) => (
          <div
            key={d.day}
            className={`flex min-h-[200px] flex-col gap-3 rounded-[24px] p-6 ${
              d.isDark ? 'bg-ink text-white' : 'border border-[var(--line)] bg-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`ico sm ${
                  d.isDark
                    ? '!bg-[#263963] !text-[var(--yellow)]'
                    : '!bg-[#ECEEF1] !text-[#132855]'
                }`}
                aria-hidden="true"
              >
                {d.icon}
              </span>
              <span
                className={`font-mono text-[10.5px] uppercase tracking-[0.14em] ${
                  d.isDark ? 'text-si-yellow' : 'text-fg-3'
                }`}
              >
                Day {d.day} · {d.type}
              </span>
            </div>

            <strong
              className={`text-[18px] font-semibold tracking-[-0.02em] ${
                d.isDark ? 'text-white' : 'text-ink'
              }`}
            >
              {d.title}
            </strong>

            <span
              className={`text-[14.5px] leading-snug ${d.isDark ? 'text-[#C9D2E3]' : 'text-fg-2'}`}
            >
              {d.desc}
            </span>
          </div>
        ))}
      </div>

      {/* Footnote */}
      <p className="mt-4 text-[14px] text-fg-3">
        Plus self-paced videos, quizzes and home practice before most sessions (74 of the 320
        hours).{' '}
      </p>
    </section>
  )
}

export default TypicalWeekSection
