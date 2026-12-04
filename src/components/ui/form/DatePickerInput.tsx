'use client'

import React, { forwardRef } from 'react'
import { Calendar } from 'lucide-react'

export interface DatePickerInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  sizeVariant?: 'sm' | 'lg'
  hasError?: boolean
}

export const DatePickerInput = forwardRef<HTMLInputElement, DatePickerInputProps>(
  (
    {
      sizeVariant = 'lg',
      hasError = false,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const isSm = sizeVariant === 'sm'

    const sizeClasses = isSm
      ? 'h-9 rounded-xl pl-3 pr-8 text-xs'
      : 'min-h-[52px] rounded-[14px] pl-4 pr-10 text-[15.5px]'

    const errorClasses = hasError
      ? 'border border-[#c2410c] bg-orange-50/30 text-[#9a3412]'
      : 'border border-[var(--line-2)] bg-white text-ink'

    return (
      <div className="relative w-full">
        <input
          ref={ref}
          id={id}
          type="date"
          className={`w-full transition-colors font-sans focus:border-[var(--yellow)] focus:outline-none focus:ring-0 [color-scheme:light] [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer ${sizeClasses} ${errorClasses} ${className}`}
          {...props}
        />
        <div className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--dim)]">
          <Calendar className={isSm ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        </div>
      </div>
    )
  }
)

DatePickerInput.displayName = 'DatePickerInput'

export default DatePickerInput
