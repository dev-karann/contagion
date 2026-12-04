import React from 'react'
import Link from 'next/link'
import Label from '@/components/ui/Label'
import Button from '@/components/ui/Button'
import styles from './CardNav.module.css'

export interface CardNextStepProps {
  currentCard: number
  totalCards?: number
  title: string
  nextHref: string
  nextLabel: string
}

export const CardNextStep: React.FC<CardNextStepProps> = ({
  currentCard,
  totalCards = 5,
  title,
  nextHref,
  nextLabel,
}) => {
  const percent = Math.round((currentCard / totalCards) * 100)

  return (
    <div className={styles.nextstep}>
      <div className="flex min-w-0 flex-col gap-2">
        <Label>
          Card {currentCard} of {totalCards}
        </Label>
        <span className={styles.nbar}>
          <i style={{ width: `${percent}%` }} />
        </span>
        <strong className="text-[20px] tracking-[-0.03em] text-ink">
          {title}
        </strong>
      </div>

      <Button href={nextHref} variant="primary">
        {nextLabel}
      </Button>
    </div>
  )
}

export default CardNextStep

