'use client'

import React, { forwardRef } from 'react'

export interface TextareaInputProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  sizeVariant?: 'sm' | 'lg'
  maxLength?: number
  showCharCount?: boolean
  hasError?: boolean
}

export const TextareaInput = forwardRef<HTMLTextAreaElement, TextareaInputProps>(
  (
    {
      sizeVariant = 'lg',
      maxLength,
      showCharCount = false,
      hasError = false,
      className = '',
      id,
      value = '',
      rows = 4,
      ...props
    },
    ref
  ) => {
    const isSm = sizeVariant === 'sm'

    const sizeClasses = isSm
      ? 'rounded-xl p-2.5 text-xs'
      : 'min-h-[120px] rounded-[14px] p-4 text-[15.5px]'

    const errorClasses = hasError
      ? 'border border-[#c2410c] bg-orange-50/30 text-[#9a3412]'
      : 'border border-[var(--line-2)] bg-white text-ink'

    const currentLength = typeof value === 'string' ? value.length : 0

    return (
      <div className="relative w-full space-y-1">
        <textarea
          ref={ref}
          id={id}
          rows={isSm ? 3 : rows}
          maxLength={maxLength}
          value={value}
          className={`w-full transition-colors font-sans leading-relaxed placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none focus:ring-0 ${sizeClasses} ${errorClasses} ${className}`}
          {...props}
        />

        {showCharCount && maxLength && (
          <div className="flex justify-end text-[10.5px] font-mono text-[var(--dim)]">
            <span>
              {currentLength} / {maxLength}
            </span>
          </div>
        )}
      </div>
    )
  }
)

TextareaInput.displayName = 'TextareaInput'

export default TextareaInput
