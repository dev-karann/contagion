'use client'

import React from 'react'
import { AlertCircle } from 'lucide-react'
import { FormFieldWidth } from '@/app/(admin)/admin/(dashboard)/leads/_components/types'

export interface FormFieldProps {
  id?: string
  label?: string
  name: string
  required?: boolean
  showAsterisk?: boolean
  showOptionalBadge?: boolean
  width?: FormFieldWidth
  hint?: string | React.ReactNode
  error?: string
  className?: string
  children: React.ReactNode
}

export const FormField: React.FC<FormFieldProps> = ({
  id,
  label,
  name,
  required = false,
  showAsterisk = false,
  showOptionalBadge = false,
  width = '100',
  hint,
  error,
  className = '',
  children,
}) => {
  const fieldId = id || `field-${name}`

  const gridSpan =
    width === '50'
      ? 'col-span-12 sm:col-span-6'
      : width === '33'
        ? 'col-span-12 sm:col-span-4'
        : width === '66'
          ? 'col-span-12 sm:col-span-8'
          : 'col-span-12'

  return (
    <div className={`flex flex-col gap-1.5 ${gridSpan} ${className}`}>
      {label && (
        <label
          htmlFor={fieldId}
          className="text-[14px] font-medium text-ink flex items-center justify-between gap-2"
        >
          <span className="flex items-center">
            {typeof label === 'string' && (label.includes('<') || label.includes('&lt;')) ? (
              <span
                className="[&_a]:text-ink [&_a]:underline [&_a]:underline-offset-[2px] [&_a:hover]:text-blue-link"
                dangerouslySetInnerHTML={{ __html: label }}
              />
            ) : (
              <span>{label}</span>
            )}
            {required && showAsterisk ? (
              <span className="text-[#c2410c] font-bold ml-1" title="Required field">
                *
              </span>
            ) : !required && showOptionalBadge ? (
              <span className="text-[10.5px] font-mono text-[var(--dim)] ml-2 px-1.5 py-0.5 rounded bg-slate-100 select-none">
                Optional
              </span>
            ) : null}
          </span>
        </label>
      )}

      {/* Input slot */}
      <div className="relative w-full">{children}</div>

      {/* Error message (transitions to yellow border on user focus via styles.css) */}
      {error && (
        <p
          id={`${fieldId}-error`}
          role="alert"
          className="text-[12px] font-medium text-[#c2410c] flex items-center gap-1.5 animate-in fade-in duration-150 mt-0.5"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      {/* Helper text / Subtext (matches frontend text-[12.5px] font-normal text-fg-3) */}
      {!error && hint && (
        <div className="text-[12.5px] font-normal text-fg-3 leading-relaxed mt-0.5">
          {hint}
        </div>
      )}
    </div>
  )
}

export default FormField
