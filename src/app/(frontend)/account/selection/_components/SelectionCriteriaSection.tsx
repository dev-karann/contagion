import React from 'react'
import Label from '@/components/ui/Label'
import styles from './Selection.module.css'

interface CriterionItem {
  title: string
  tintClass: string
  icon: React.ReactNode
}

const CRITERIA: CriterionItem[] = [
  {
    title: 'Clarity',
    tintClass: styles.tSky,
    icon: (
      <svg
        viewBox="0 0 24 24"
        focusable="false"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
      </svg>
    ),
  },
  {
    title: 'Curiosity',
    tintClass: styles.tLemon,
    icon: (
      <svg
        viewBox="0 0 24 24"
        focusable="false"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z" />
      </svg>
    ),
  },
  {
    title: 'Problem-solving',
    tintClass: styles.tPeach,
    icon: (
      <svg
        viewBox="0 0 24 24"
        focusable="false"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z" />
      </svg>
    ),
  },
  {
    title: 'Commitment',
    tintClass: styles.tMint,
    icon: (
      <svg
        viewBox="0 0 24 24"
        focusable="false"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
      </svg>
    ),
  },
  {
    title: 'Willingness to learn',
    tintClass: styles.tLilac,
    icon: (
      <svg
        viewBox="0 0 24 24"
        focusable="false"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4zM20 4h-6M20 4v15h-6" />
      </svg>
    ),
  },
]

export const SelectionCriteriaSection: React.FC = () => {
  return (
    <section className="mt-14">
      <div className="flex flex-col gap-2">
        <Label dot>What we look for</Label>
        <h2 className="d3">
          Potential, <span className="grey">not perfection.</span>
        </h2>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {CRITERIA.map((item) => (
          <div key={item.title} className={`${styles.icard} ${item.tintClass}`}>
            <div className="flex items-center justify-between gap-3">
              <span className="ico !bg-[#D7E2F1] !text-[#132855] !shadow-none" aria-hidden="true">
                {item.icon}
              </span>
            </div>
            <h3>{item.title}</h3>
          </div>
        ))}
      </div>

      <p className="mt-4 text-[15px] text-fg-2">
        Freshers and experienced people are judged on the same things.
      </p>
    </section>
  )
}

export default SelectionCriteriaSection
