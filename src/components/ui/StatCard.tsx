'use client'

import React from 'react'
import Counter from '@/components/ui/Counter'

export type StatCardVariant = 'default' | 'highlight' | 'lemon'

export interface StatCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'prefix'> {
  /**
   * Icon element to display in the dark circular badge
   */
  icon?: React.ReactNode
  /**
   * Custom className for the icon badge container
   */
  iconClassName?: string
  /**
   * Custom className for the label
   */
  labelClassName?: string
  /**
   * Monospace category or section label (e.g. "Qquench · projects")
   */
  label: React.ReactNode
  /**
   * The stat value: number for animated counter, or string (e.g. "UN")
   */
  value: number | string
  /**
   * Optional prefix before the number (e.g. "₹")
   */
  prefix?: React.ReactNode
  /**
   * Optional suffix after the number (e.g. "+", "+ yrs", "× ISO")
   */
  suffix?: React.ReactNode
  /**
   * Descriptive text below the stat number
   */
  description?: React.ReactNode
  /**
   * Visual variant:
   * - 'default': Dark translucent surface with subtle white border
   * - 'highlight': Dark surface with brand yellow border (e.g. 3× ISO)
   * - 'lemon': Solid yellow surface with dark text (.stat.lemon)
   */
  variant?: StatCardVariant
  /**
   * Whether the card spans 2 columns on tablets/desktops (wide layout)
   */
  wide?: boolean
  /**
   * Whether to animate the number using Counter when scrolled into view (default: true for numbers)
   */
  animate?: boolean
  /**
   * Whether to format numbers with commas (default: true; set false for years like 2022)
   */
  locale?: string | false
  /**
   * Custom className
   */
  className?: string
}

export const StatCard: React.FC<StatCardProps> = ({
  icon,
  iconClassName = '',
  labelClassName = '',
  label,
  value,
  prefix,
  suffix,
  description,
  variant = 'default',
  wide = false,
  animate = true,
  locale,
  className = '',
  ...restProps
}) => {
  const isLemon = variant === 'lemon'
  const isHighlight = variant === 'highlight'

  // Variant styling
  const variantStyles = isLemon
    ? 'bg-yellow border-yellow text-[#14171f]'
    : isHighlight
      ? 'bg-white/[0.07] border-yellow text-white'
      : 'bg-white/[0.07] border-white/[0.14] text-white'

  const labelColor = isLemon ? '!text-[#14171f]' : '!text-[#9fb0cc]'
  const numColor = isLemon ? 'text-[#14171f]' : 'text-white'
  const descColor = isLemon ? 'text-[#14171f]' : 'text-[#c9d2e3]'
  const suffixColor = isLemon ? 'text-[#14171f]' : isHighlight ? 'text-[#9fb0cc]' : 'text-yellow'

  const isNumeric = typeof value === 'number'

  // Standardize suffix node if string
  const renderedSuffix =
    typeof suffix === 'string' ? (
      <small className={`ml-1 text-[0.45em] tracking-[-0.02em] ${suffixColor}`}>{suffix}</small>
    ) : (
      suffix
    )

  return (
    <div
      className={`stat group relative flex min-h-[230px] flex-col justify-between gap-4.5 overflow-hidden rounded-[26px] border p-[26px] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:shadow-lg ${
        wide ? 'sm:col-span-2' : ''
      } ${variantStyles} ${className}`.trim()}
      {...restProps}
    >
      {/* Top Row: Icon Badge & Label */}
      <span className="mb-[10px] flex items-center gap-4">
        {icon && (
          <span
            className={`grid h-[42px] w-[42px] place-items-center flex-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:-rotate-12 ${
              iconClassName
                ? iconClassName
                : isLemon
                  ? 'rounded-full bg-[#14171f] text-yellow'
                  : 'rounded-xl bg-[#3D4C70] text-[#FFFC6A]'
            }`.trim()}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        <span className={`lbl leading-[1.75] ${labelColor} ${labelClassName}`.trim()}>
          {label}
        </span>
      </span>

      {/* Bottom Area: Large Number & Description */}
      <div>
        <div
          className={`font-sans font-medium leading-[0.9] tracking-[-0.06em] tabular-nums ${numColor} ${
            isNumeric ? 'text-[clamp(54px,6vw,88px)]' : 'text-[clamp(40px,4vw,58px)]'
          }`}
        >
          {prefix}
          {isNumeric && animate ? (
            <Counter
              to={value}
              suffix={renderedSuffix}
              locale={locale === false ? false : typeof locale === 'string' ? locale : undefined}
            />
          ) : (
            <>
              {value}
              {renderedSuffix}
            </>
          )}
        </div>
        {description && (
          <p className={`mt-3 max-w-[34ch] text-[14.5px] leading-relaxed ${descColor}`}>
            {description}
          </p>
        )}
      </div>
    </div>
  )
}

export default StatCard
