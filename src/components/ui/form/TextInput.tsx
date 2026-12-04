'use client'

import React, { forwardRef } from 'react'

export interface TextInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  sizeVariant?: 'sm' | 'lg'
  prefixAddon?: string
  suffixAddon?: string
  icon?: React.ComponentType<{ className?: string }>
  hasError?: boolean
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  (
    {
      sizeVariant = 'lg',
      prefixAddon,
      suffixAddon,
      icon: Icon,
      hasError = false,
      className = '',
      id,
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

    return (
      <div className="relative flex items-center w-full">
        {prefixAddon && (
          <span
            className={`grid place-items-center rounded-l-[14px] border-y border-l border-[var(--line-2)] bg-canvas-subtle font-mono font-medium text-[var(--fg-2)] select-none shrink-0 ${
              isSm ? 'h-9 px-2.5 text-[11px]' : 'min-h-[52px] px-3.5 text-[14px]'
            }`}
          >
            {prefixAddon}
          </span>
        )}

        {Icon && (
          <div
            className={`absolute pointer-events-none text-[var(--dim)] ${
              prefixAddon ? 'left-16' : 'left-3.5'
            }`}
          >
            <Icon className={isSm ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          </div>
        )}

        <input
          ref={ref}
          id={id}
          className={`w-full transition-colors font-sans placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none focus:ring-0 ${sizeClasses} ${errorClasses} ${
            prefixAddon ? 'rounded-l-none' : ''
          } ${suffixAddon ? 'rounded-r-none' : ''} ${
            Icon ? (isSm ? 'pl-9' : 'pl-11') : ''
          } ${className}`}
          {...props}
        />

        {suffixAddon && (
          <span
            className={`grid place-items-center rounded-r-[14px] border-y border-r border-[var(--line-2)] bg-canvas-subtle font-mono text-[var(--dim)] select-none shrink-0 ${
              isSm ? 'h-9 px-2 text-[10.5px]' : 'min-h-[52px] px-3 text-[12px]'
            }`}
          >
            {suffixAddon}
          </span>
        )}
      </div>
    )
  }
)

TextInput.displayName = 'TextInput'

export default TextInput
