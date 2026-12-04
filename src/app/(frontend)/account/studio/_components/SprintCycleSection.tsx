import React from 'react'
import Label from '@/components/ui/Label'
import styles from './AccountStudio.module.css'

interface SprintStage {
  duration: string
  title: string
  desc: string
  icon: React.ReactNode
}

const STAGES: SprintStage[] = [
  {
    duration: '15 min',
    title: 'Plan',
    desc: 'Short input from faculty and the goal for today',
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" className="h-4 w-4">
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
    duration: '90 min',
    title: 'Build',
    desc: 'Your pod works on the real thing',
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
    duration: '45 min',
    title: 'Critique',
    desc: 'Pods show work; faculty and peers push back',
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
    duration: '15 min',
    title: 'Close',
    desc: "What changed, and what's next",
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" className="h-4 w-4">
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
]

export const SprintCycleSection: React.FC = () => {
  return (
    <section className="mt-14 rounded-[32px] border border-[var(--line)] bg-white p-[clamp(22px,3vw,36px)]">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-2">
        <Label dot>Inside one session</Label>
        <h2 className="d3">
          Plan, build, critique, <span className="grey">close.</span>
        </h2>
      </div>

      {/* 4-Stage Timeline */}
      <ol
        className={styles.tl}
        aria-label="How a studio session runs"
        style={{ '--n': 4, '--fill': 0 } as React.CSSProperties}
      >
        {STAGES.map((s, index) => (
          <li key={index} className="tl-later">
            <span className={styles.tlNode}>
              <span className="ico sm !bg-transparent !shadow-none !text-ink" aria-hidden="true">
                {s.icon}
              </span>
            </span>
            <span className={styles.tlBody}>
              <Label>{s.duration}</Label>
              <strong>{s.title}</strong>
              <span className={styles.tlText}>{s.desc}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default SprintCycleSection
