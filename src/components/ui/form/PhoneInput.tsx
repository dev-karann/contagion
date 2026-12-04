'use client'

import React, { forwardRef } from 'react'

export interface PhoneInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'onChange'> {
  sizeVariant?: 'sm' | 'lg'
  countryCode?: string
  value?: string
  onChange?: (value: string) => void
  hasError?: boolean
}

export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(
  (
    {
      sizeVariant = 'lg',
      countryCode = '+91',
      value = '',
      onChange,
      hasError = false,
      className = '',
      id,
      placeholder = '98XXXXXXXX',
      ...props
    },
    ref
  ) => {
    const isSm = sizeVariant === 'sm'

    const sizeClasses = isSm
      ? 'h-9 rounded-xl px-3 text-xs'
      : 'min-h-[52px] rounded-[14px] px-4 text-[15.5px]'

    const errorClasses = hasError
      ? 'border border-[#c2410c] bg-orange-50/30 text-[#9a3412]'
      : 'border border-[var(--line-2)] bg-white text-ink'

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value
      // Restrict to numeric digits, max 10
      const cleaned = raw.replace(/\D/g, '').slice(0, 10)
      if (onChange) {
        onChange(cleaned)
      }
    }

    return (
      <div className="flex gap-2 w-full">
        <span
          className={`grid place-items-center rounded-[14px] border border-[var(--line-2)] bg-canvas-subtle font-medium text-fg-2 select-none shrink-0 ${
            isSm ? 'h-9 px-2.5 text-xs' : 'min-h-[52px] px-3.5 text-[15px]'
          }`}
          title="Country code (India)"
        >
          {countryCode}
        </span>

        <input
          ref={ref}
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          pattern="[6-9][0-9]{9}"
          maxLength={10}
          value={value}
          onChange={handleInputChange}
          placeholder={placeholder}
          className={`w-full transition-colors font-sans placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none focus:ring-0 ${sizeClasses} ${errorClasses} ${className}`}
          {...props}
        />
      </div>
    )
  }
)

PhoneInput.displayName = 'PhoneInput'

export default PhoneInput
