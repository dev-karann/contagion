import React from 'react'
import Label from '@/components/ui/Label'

export interface AnswerCardProps {
  label: React.ReactNode
  children: React.ReactNode
  className?: string
  id?: string
}

/**
 * AnswerCard (In-Short Callout Box)
 * A clean callout box with a prominent yellow left border accent,
 * an uppercase DM Mono label, and balanced body text for fast-reading answers.
 */
export const AnswerCard: React.FC<AnswerCardProps> = ({
  label,
  children,
  className = '',
  id,
}) => {
  return (
    <div id={id} className={`answer ${className}`.trim()}>
      <Label variant="ink" className="mb-2">
        {label}
      </Label>
      <p>{children}</p>
    </div>
  )
}

export default AnswerCard

