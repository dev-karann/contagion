import React from 'react'
import styles from './AccountStudio.module.css'

interface AspectCard {
  title: string
  desc: string
  tintClass: string
  icon: React.ReactNode
}

const ASPECTS: AspectCard[] = [
  {
    title: 'Your pod',
    desc: 'Two people from different backgrounds, mixed on purpose, working like a small AI product team.',
    tintClass: styles.tSky,
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" className="h-5 w-5">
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
    title: 'Faculty time',
    desc: 'Juily and JB teach every studio session in person. You get feedback on your work, not only answers to questions.',
    tintClass: styles.tLilac,
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" className="h-5 w-5">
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
    title: 'Self-study kit',
    desc: 'Short videos, quizzes, activities and printable notebooks before most sessions, so studio time is for doing.',
    tintClass: styles.tPeach,
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" className="h-5 w-5">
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
  {
    title: 'Learning platform',
    desc: "Your videos, quizzes, cohort polls and progress live on the studio's learning platform. A cohort leaderboard runs some months, by choice.",
    tintClass: styles.tMint,
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" className="h-5 w-5">
        <path
          d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5"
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
    title: 'Using AI',
    desc: 'Allowed everywhere in the programme, and expected. Hiding it is not.',
    tintClass: styles.tLemon,
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" className="h-5 w-5">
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
    title: 'Pace',
    desc: 'Sessions are planned in logical chunks; some weeks have an extra practice day. Holidays and catch-ups are planned in, so nobody is rushed.',
    tintClass: styles.tRose,
    icon: (
      <svg viewBox="0 0 24 24" focusable="false" className="h-5 w-5">
        <path
          d="M4 6h16v15H4zM4 10h16M8 3v5M16 3v5"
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

export const StudioAspectsSection: React.FC = () => {
  return (
    <section className="mt-[18px] grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
      {ASPECTS.map((aspect, index) => (
        <div
          key={index}
          className={`${styles.icard} ${aspect.tintClass}`}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="ico !bg-[#D6E0EE] !text-[#132855] !shadow-none" aria-hidden="true">
              {aspect.icon}
            </span>
          </div>
          <h3>{aspect.title}</h3>
          <div className={styles.icardBody}>{aspect.desc}</div>
        </div>
      ))}
    </section>
  )
}

export default StudioAspectsSection

