'use client'

import React from 'react'
import Button from '@/components/ui/Button'
import Label from '@/components/ui/Label'

export interface EducationFinanceBannerProps {
  id?: string
  className?: string
  /**
   * Monospace uppercase label above the text (defaults to "Education finance · coming soon")
   */
  label?: React.ReactNode
  /**
   * Main explanatory copy
   */
  description?: React.ReactNode
  /**
   * Editorial placeholder note (e.g. "[financing partner names, eligibility and terms]")
   */
  notes?: React.ReactNode
  /**
   * Action button text (defaults to "Ask SIA about financing")
   */
  buttonText?: string
}

export const EducationFinanceBanner: React.FC<EducationFinanceBannerProps> = ({
  id = 'financing',
  className = '',
  label = 'Education finance · coming soon',
  description = 'Prefer monthly payments? We are setting up tie-ups with education finance partners. The partner pays the fee to us on your behalf, and you repay the partner in instalments on their terms.',
  notes = '',
  buttonText = 'Ask SIA about financing',
}) => {
  const handleOpenSia = () => {
    if (typeof window !== 'undefined') {
      const panel = document.getElementById('sia-panel')
      if (panel) {
        panel.hidden = false
        const input = panel.querySelector('input')
        if (input) input.focus()
      }
    }
  }

  return (
    <div
      id={id}
      className={`glass grid items-center gap-5 rounded-[28px] p-7 md:grid-cols-[1fr_auto] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_rgba(19,40,85,0.18)] transform-gpu will-change-transform ${className}`.trim()}
    >
      <div className="flex flex-col gap-2">
        <Label variant="ink">{label}</Label>
        <p className="text-[16px] text-ink leading-relaxed">{description}</p>
        {notes && <span className="font-mono text-[13px] text-[#a33a2e]">{notes}</span>}
      </div>
      <Button
        variant="ghost"
        size="sm"
        withArrow={false}
        data-sia-open="true"
        onClick={handleOpenSia}
        className="self-start md:self-center shrink-0"
      >
        {buttonText}
      </Button>
    </div>
  )
}

export default EducationFinanceBanner
