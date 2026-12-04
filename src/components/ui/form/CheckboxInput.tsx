'use client'

import React, { forwardRef } from 'react'
import { Check } from 'lucide-react'

export interface CheckboxInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: React.ReactNode
  description?: React.ReactNode
  hasError?: boolean
  variant?: 'card' | 'inline'
  actionSlot?: React.ReactNode
}

export const CheckboxInput = forwardRef<HTMLInputElement, CheckboxInputProps>(
  (
    {
      label,
      description,
      hasError = false,
      checked = false,
      variant = 'inline',
      actionSlot,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const isCard = variant === 'card'

    const checkboxMarkup = (
      <label
        htmlFor={id}
        className={
          isCard
            ? `flex items-start gap-3 p-3.5 rounded-[14px] border transition-colors cursor-pointer select-none ${
                hasError
                  ? 'border-[#c2410c] bg-orange-50/20'
                  : checked
                    ? 'border-[var(--ink)] bg-blue-50/30'
                    : 'border-[var(--line-2)] bg-white/90 hover:bg-slate-50'
              } ${actionSlot ? '' : className}`
            : `flex items-center gap-3 text-[14px] text-fg-2 cursor-pointer select-none ${
                hasError ? 'text-[#c2410c]' : ''
              } ${actionSlot ? '' : className}`
        }
      >
        <div className="relative flex items-center justify-center shrink-0 mt-0.5">
          <input
            ref={ref}
            id={id}
            type="checkbox"
            checked={checked}
            className="sr-only peer"
            {...props}
          />
          <div
            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
              checked
                ? 'bg-[var(--ink)] border-[var(--ink)] text-[var(--yellow)] shadow-2xs'
                : hasError
                  ? 'border-[#c2410c] bg-white'
                  : 'border-[var(--line-2)] bg-white hover:border-slate-400'
            }`}
          >
            {checked && <Check className="w-3.5 h-3.5 text-[var(--yellow)] stroke-[3]" />}
          </div>
        </div>

        <div
          className={`space-y-0.5 select-text ${isCard ? 'text-xs' : 'text-[14px] leading-relaxed'}`}
          onClick={(e) => {
            if ((e.target as HTMLElement).tagName === 'A') {
              e.stopPropagation()
            }
          }}
        >
          {typeof label === 'string' && (label.includes('<') || label.includes('&lt;')) ? (
            <span
              className={`${isCard ? 'font-semibold text-[var(--ink)]' : 'text-fg-2 font-normal'} block leading-relaxed [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-[3px] [&_a:hover]:text-blue-link`}
              dangerouslySetInnerHTML={{ __html: label }}
            />
          ) : (
            <span
              className={`${isCard ? 'font-semibold text-[var(--ink)]' : 'text-fg-2 font-normal'} block leading-relaxed`}
            >
              {label}
            </span>
          )}
          {description && (
            typeof description === 'string' && (description.includes('<') || description.includes('&lt;')) ? (
              <span
                className="text-[11.5px] text-[var(--dim)] block leading-relaxed [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-[2px] [&_a:hover]:text-blue-link"
                dangerouslySetInnerHTML={{ __html: description }}
              />
            ) : typeof description === 'string' ? (
              <span className="text-[11.5px] text-[var(--dim)] block leading-relaxed">
                {description}
              </span>
            ) : (
              <div className="text-[11.5px] text-[var(--dim)] block leading-relaxed">
                {description}
              </div>
            )
          )}
        </div>
      </label>
    )

    if (actionSlot) {
      return (
        <div className={`flex flex-wrap items-center justify-between gap-2 text-[13.5px] w-full ${className}`}>
          {checkboxMarkup}
          <div className="shrink-0">{actionSlot}</div>
        </div>
      )
    }

    return checkboxMarkup
  }
)

CheckboxInput.displayName = 'CheckboxInput'

export default CheckboxInput
