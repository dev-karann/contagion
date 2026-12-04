'use client'

import React, { forwardRef, useState } from 'react'

export interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  sizeVariant?: 'sm' | 'lg'
  hasError?: boolean
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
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
    const [showPassword, setShowPassword] = useState(false)
    const isSm = sizeVariant === 'sm'

    const sizeClasses = isSm
      ? 'h-9 rounded-xl px-3 text-xs pr-16'
      : 'min-h-[52px] rounded-[14px] px-4 text-[15.5px] pr-20'

    const errorClasses = hasError
      ? 'border border-[#c2410c] bg-orange-50/30 text-[#9a3412]'
      : 'border border-[var(--line-2)] bg-white text-ink'

    return (
      <div className="relative flex items-center w-full">
        <input
          ref={ref}
          id={id}
          type={showPassword ? 'text' : 'password'}
          className={`w-full transition-colors font-sans placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none focus:ring-0 ${sizeClasses} ${errorClasses} ${className}`}
          {...props}
        />
        <button
          id={id ? `${id}-toggle-btn` : 'password-toggle-btn'}
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full px-3 py-1.5 text-[13px] font-semibold text-ink hover:bg-black/5 transition-colors cursor-pointer select-none"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? 'Hide' : 'Show'}
        </button>
      </div>
    )
  }
)

PasswordInput.displayName = 'PasswordInput'

export default PasswordInput
