'use client'

import React, { useEffect, useRef, useState } from 'react'

export interface CounterProps {
  /** The target number to count up to */
  to: number
  /** The starting number (default: 0) */
  from?: number
  /** Duration of animation in milliseconds (default: 1300ms) */
  duration?: number
  /** Optional prefix text or element (e.g. "₹", "+") */
  prefix?: React.ReactNode
  /** Optional suffix text or element (e.g. "+", " yrs", "%") */
  suffix?: React.ReactNode
  /** Additional classes for prefix wrapper */
  prefixClassName?: string
  /** Additional classes for suffix wrapper */
  suffixClassName?: string
  /** Locale for number formatting (default: 'en-IN'). Pass false to disable comma separators (e.g. for year "2022") */
  locale?: string | false
  /** Number of decimal places to display (default: 0) */
  decimals?: number
  /** IntersectionObserver threshold to trigger animation (default: 0.3) */
  threshold?: number
  /** Trigger animation only once when visible (default: true) */
  once?: boolean
  /** Additional CSS class names for the container */
  className?: string
  /** Optional custom formatter function */
  formatValue?: (value: number) => string
}

export const Counter: React.FC<CounterProps> = ({
  to,
  from = 0,
  duration = 1300,
  prefix,
  suffix,
  prefixClassName = '',
  suffixClassName = '',
  locale = 'en-IN',
  decimals = 0,
  threshold = 0.3,
  once = true,
  className = '',
  formatValue,
}) => {
  // SSR default: render the final target number so search engines & initial HTML have real data
  const [displayValue, setDisplayValue] = useState<number>(to)
  const [hasAnimated, setHasAnimated] = useState<boolean>(false)
  const containerRef = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    // Check user preference for reduced motion
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion) {
      setDisplayValue(to)
      return
    }

    const element = containerRef.current
    if (!element) return

    // IntersectionObserver to trigger animation when visible on screen
    let animationFrameId: number | null = null

    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0]
        if (entry.isIntersecting) {
          if (once && hasAnimated) return

          // Reset to start
          setDisplayValue(from)
          const startTime = performance.now()

          const step = (currentTime: number) => {
            const elapsed = currentTime - startTime
            const progress = Math.min(1, elapsed / duration)

            // Ease-out cubic: 1 - (1 - p)^3
            const ease = 1 - Math.pow(1 - progress, 3)
            const currentValue = from + (to - from) * ease

            setDisplayValue(currentValue)

            if (progress < 1) {
              animationFrameId = requestAnimationFrame(step)
            } else {
              setDisplayValue(to)
              setHasAnimated(true)
            }
          }

          animationFrameId = requestAnimationFrame(step)

          if (once) {
            observer.disconnect()
          }
        }
      },
      { threshold }
    )

    observer.observe(element)

    return () => {
      observer.disconnect()
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId)
      }
    }
  }, [to, from, duration, threshold, once, hasAnimated])

  // Formatting logic
  const formattedNumber = React.useMemo(() => {
    if (formatValue) {
      return formatValue(displayValue)
    }

    if (decimals > 0) {
      const fixed = displayValue.toFixed(decimals)
      if (locale) {
        const [intPart, decPart] = fixed.split('.')
        const formattedInt = Number(intPart).toLocaleString(locale)
        return `${formattedInt}.${decPart}`
      }
      return fixed
    }

    const rounded = Math.round(displayValue)
    if (locale) {
      return rounded.toLocaleString(locale)
    }
    return String(rounded)
  }, [displayValue, decimals, locale, formatValue])

  return (
    <span
      ref={containerRef}
      className={`inline-flex items-baseline tabular-nums ${className}`.trim()}
    >
      {prefix && <span className={prefixClassName}>{prefix}</span>}
      <span>{formattedNumber}</span>
      {suffix && <span className={suffixClassName}>{suffix}</span>}
    </span>
  )
}

export default Counter
