'use client'

import React, { forwardRef } from 'react'
import { ChevronDown } from 'lucide-react'

export interface SelectOption {
  label: string
  value: string
}

export interface SelectInputProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  sizeVariant?: 'sm' | 'lg'
  options: Array<string | SelectOption>
  hasError?: boolean
}

export const SelectInput = forwardRef<HTMLSelectElement, SelectInputProps>(
  (
    {
      sizeVariant = 'lg',
      options,
      hasError = false,
      className = '',
      id,
      children,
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
        <select
          ref={ref}
          id={id}
          className={`w-full appearance-none transition-colors font-sans cursor-pointer focus:border-[var(--yellow)] focus:outline-none focus:ring-0 ${sizeClasses} ${errorClasses} ${className}`}
          {...props}
        >
          {children}
          {options.map((opt) => {
            const isObj = typeof opt === 'object' && opt !== null
            const label = isObj ? opt.label : opt
            const value = isObj ? opt.value : opt

            return (
              <option key={value} value={value}>
                {label}
              </option>
            )
          })}
        </select>

        <div
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink ${
            isSm ? 'right-3' : 'right-4'
          }`}
        >
          <ChevronDown className={isSm ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        </div>
      </div>
    )
  }
)

SelectInput.displayName = 'SelectInput'

export default SelectInput
