import React from 'react'
import Link from 'next/link'
import Label from '@/components/ui/Label'
import styles from './CardNav.module.css'

export interface CardNavHeaderProps {
  currentCard: 1 | 2 | 3 | 4 | 5
  label: string
}

const CARDS_META = [
  { step: 1, title: "What you'll learn and build", href: '/account/programme' },
  { step: 2, title: 'How the studio works', href: '/account/studio' },
  { step: 3, title: 'How selection works', href: '/account/selection' },
  { step: 4, title: 'Your fee and scholarship', href: '/account/fees' },
  { step: 5, title: 'Earn credits', href: '/account/credits' },
]

export const CardNavHeader: React.FC<CardNavHeaderProps> = ({
  currentCard,
  label,
}) => {
  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <Link
          className="lbl hover:text-ink transition-colors"
          href="/account"
        >
          ← Dashboard
        </Link>

        <span
          className={styles.adots}
          aria-label={`Card ${currentCard} of 5`}
        >
          {CARDS_META.map((card) => {
            const isNow = card.step === currentCard
            const isDone = card.step < currentCard
            const dotClass = isNow ? styles.now : isDone ? styles.done : ''

            return (
              <Link
                key={card.step}
                href={card.href}
                className={dotClass}
                aria-label={card.title}
                aria-current={isNow ? 'step' : undefined}
              />
            )
          })}
        </span>
      </div>

      <Label dot>{label}</Label>
    </>
  )
}

export default CardNavHeader

