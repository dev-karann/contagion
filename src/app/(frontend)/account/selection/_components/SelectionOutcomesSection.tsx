import React from 'react'
import Link from 'next/link'
import Label from '@/components/ui/Label'
import styles from './Selection.module.css'

interface OutcomeItem {
  title: string
  description: string
  tintClass: string
  href: string
  icon: React.ReactNode
}

const OUTCOMES: OutcomeItem[] = [
  {
    title: 'Submitted',
    description: "We've received it and will be in touch.",
    tintClass: styles.tSky,
    href: '/account/status/submitted',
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
        <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6" />
      </svg>
    ),
  },
  {
    title: 'Selected',
    description: 'Your offer, fee and seat.',
    tintClass: styles.tLemon,
    href: '/account/status/selected',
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
        <path d="M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8.5 14L7 22l5-3 5 3-1.5-8" />
      </svg>
    ),
  },
  {
    title: 'On hold',
    description: 'Shortlisted; a seat or a conversation is pending.',
    tintClass: styles.tPeach,
    href: '/account/status/on-hold',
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
        <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2" />
      </svg>
    ),
  },
  {
    title: 'Not selected',
    description: 'Not this time, with clear next steps.',
    tintClass: styles.tLilac,
    href: '/account/status/not-selected',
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
]

export const SelectionOutcomesSection: React.FC = () => {
  return (
    <section className="mt-14">
      <div className="flex flex-col gap-2">
        <Label dot>After you apply</Label>
        <h2 className="d3">
          Four possible <span className="grey">outcomes</span>
        </h2>
      </div>

      <div className="mt-8 grid gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
        {OUTCOMES.map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className={`${styles.icard} ${item.tintClass} block group hover:no-underline`}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="ico !bg-[#D7E2F1] !text-[#132855] !shadow-none" aria-hidden="true">
                {item.icon}
              </span>
            </div>
            <h3>{item.title}</h3>
            <div className={styles.icardBody}>{item.description}</div>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default SelectionOutcomesSection
