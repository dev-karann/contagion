import React from 'react'
import Label from '@/components/ui/Label'
import { formatINR } from '@/lib/utils'
import styles from './AccountFees.module.css'

export interface SeatTimelineStep {
  id: string
  label: string
  title: string
  detail: string
  icon: React.ReactNode
}

export interface SeatReservationTimelineSectionProps {
  depositAmount?: number
  cohortName?: string
  startDateLabel?: string
  deadlineDate?: string
  balanceDueDate?: string
}

export const SeatReservationTimelineSection: React.FC<SeatReservationTimelineSectionProps> = ({
  depositAmount = 10000,
  cohortName = 'Cohort 1 (Winter 2027)',
  startDateLabel = 'TBA',
  deadlineDate = 'TBA',
  balanceDueDate = 'TBA',
}) => {
  const seatSteps: SeatTimelineStep[] = [
    {
      id: 'offer',
      label: `By ${deadlineDate}`,
      title: 'Your offer',
      detail: 'Fee after credits and scholarship',
      icon: (
        <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
          <path
            d="M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8.5 14L7 22l5-3 5 3-1.5-8"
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
      id: 'seat-deposit',
      label: 'When you accept',
      title: `Pay ${formatINR(depositAmount)}`,
      detail: 'Counts towards your fee',
      icon: (
        <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
          <path
            d="M3 7h15a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H3zM3 7l12-4v4M16 14h2"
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
      id: 'balance',
      label: `By ${balanceDueDate}`,
      title: 'Pay the rest',
      detail: 'Balance, or all four cheques',
      icon: (
        <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
          <path
            d="M6 4h12M6 9h12M9 4c6 0 6 10 0 10H6l9 7"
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
      id: 'start',
      label: startDateLabel,
      title: 'Start',
      detail: `${cohortName} in the studio`,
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
  ]

  return (
    <section className="mt-14 rounded-[32px] border border-[var(--line)] bg-white p-[clamp(22px,3vw,36px)] shadow-sm">
      <div className="mb-8 flex flex-col gap-2">
        <Label dot>Taking your seat</Label>
        <h2 className="d3">
          {formatINR(depositAmount)} <span className="grey">holds your place</span>
        </h2>
      </div>

      <ol
        className={styles.tl}
        aria-label="Seat booking"
        style={{ '--n': 4, '--fill': 0 } as React.CSSProperties}
      >
        {seatSteps.map((step) => (
          <li key={step.id} className={styles.tlLater}>
            <span className={styles.tlNode}>
              <span className="ico sm !bg-transparent !shadow-none !text-ink" aria-hidden="true">
                {step.icon}
              </span>
            </span>

            <span className={styles.tlBody}>
              <Label>{step.label}</Label>
              <strong>{step.title}</strong>
              <span className={styles.tlText}>{step.detail}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default SeatReservationTimelineSection

