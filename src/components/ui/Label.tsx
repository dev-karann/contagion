import React from 'react'

export type LabelVariant = 'default' | 'ink' | 'open' | 'muted' | 'light-yellow'
export type LabelDotVariant = 'yellow' | 'ink' | 'blue' | 'green'

export interface LabelProps extends React.HTMLAttributes<HTMLElement> {
  /**
   * Label text content
   */
  children?: React.ReactNode
  /**
   * Alternative text prop
   */
  text?: React.ReactNode
  /**
   * Whether to display the indicator dot (default: false)
   */
  dot?: boolean
  /**
   * Preset variant for the indicator dot:
   * - 'yellow' (default): Electric yellow with concentric ring glow (matching ref-code)
   * - 'ink': Deep navy dot
   * - 'blue': Brand blue dot (#4C8FE0)
   * - 'green': Active / online green dot (#10B981)
   */
  dotVariant?: LabelDotVariant
  /**
   * Custom dot color (overrides preset background)
   */
  dotColor?: string
  /**
   * Indicator dot size in pixels (default: 7)
   */
  dotSize?: number
  /**
   * Whether the dot has the concentric halo/ring aura (default: true for yellow)
   */
  dotGlow?: boolean
  /**
   * Whether the dot has a subtle breathing/blinking animation (default: false)
   */
  dotPulse?: boolean
  /**
   * Custom CSS class specifically for the dot element
   */
  dotClassName?: string
  /**
   * Custom inline styles for the dot element
   */
  dotStyle?: React.CSSProperties
  /**
   * Typography and color variant of the label text:
   * - 'default': Text color var(--fg-3), 11px DM Mono, tracking 0.12em (.lbl)
   * - 'ink': Text color var(--ink), font-weight 500 (.lbl.ink)
   * - 'open': Text color var(--fg-2), 10.5px DM Mono, tracking 0.14em (.open)
   * - 'muted': Text color var(--dim)
   */
  variant?: LabelVariant
  /**
   * Tag to render: 'span' (default), 'div', 'p', 'label'
   */
  as?: 'span' | 'div' | 'p' | 'label'
  /**
   * Custom className for the container
   */
  className?: string
}

export const Label: React.FC<LabelProps> = ({
  children,
  text,
  dot = false,
  dotVariant = 'yellow',
  dotColor,
  dotSize = 7,
  dotGlow = true,
  dotPulse = false,
  dotClassName = '',
  dotStyle,
  variant = 'default',
  as: Component = 'span',
  className = '',
  ...restProps
}) => {
  const content = children ?? text

  // Resolve base class according to variant
  let variantClass = 'lbl'
  if (variant === 'open') {
    variantClass = 'open'
  } else if (variant === 'ink') {
    variantClass = 'lbl ink'
  } else if (variant === 'muted') {
    variantClass = 'lbl !text-[var(--dim)]'
  } else if (variant === 'light-yellow') {
    variantClass = 'chip light-yellow'
  }
  if (dot) {
    variantClass += ' has-lbl-dot'
  }

  // Resolve dot background and glow
  let bg = dotColor
  let shadow = 'none'

  if (!bg) {
    switch (dotVariant) {
      case 'yellow':
        bg = 'var(--yellow)'
        if (dotGlow) {
          shadow = '0 0 0 1px rgba(160, 150, 0, 0.55), 0 0 0 4px rgba(255, 252, 106, 0.35)'
        }
        break
      case 'blue':
        bg = '#4C8FE0'
        if (dotGlow) {
          shadow = '0 0 0 1px rgba(76, 143, 224, 0.55), 0 0 0 3px rgba(76, 143, 224, 0.25)'
        }
        break
      case 'green':
        bg = '#10B981'
        if (dotGlow) {
          shadow = '0 0 0 1px rgba(16, 185, 129, 0.55), 0 0 0 3px rgba(16, 185, 129, 0.25)'
        }
        break
      case 'ink':
        bg = 'var(--ink)'
        if (dotGlow) {
          shadow = '0 0 0 1px rgba(19, 40, 85, 0.25)'
        }
        break
    }
  }

  const computedDotStyle: React.CSSProperties = {
    width: `${dotSize}px`,
    height: `${dotSize}px`,
    borderRadius: '50%',
    backgroundColor: bg,
    boxShadow: shadow,
    flexShrink: 0,
    ...dotStyle,
  }

  const dotAnimationClass = dotPulse ? 'animate-pulse' : ''

  return (
    <Component
      className={`${variantClass} ${className}`.trim()}
      {...restProps}
    >
      {dot && (
        <span
          className={`lbl-dot ${dotAnimationClass} ${dotClassName}`.trim()}
          style={computedDotStyle}
          aria-hidden="true"
        />
      )}
      <span className="lbl-text">{content}</span>
    </Component>
  )
}

export default Label
