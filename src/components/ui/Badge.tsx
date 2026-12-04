import React from 'react'

export type BadgeVariant = 'new' | 'chip' | 'chip-yellow' | 'ink'
export type BadgeSize = 'sm' | 'md' | 'lg'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children?: React.ReactNode
  text?: React.ReactNode
  /**
   * Badge style variant:
   * - 'new' (default): Electric yellow pill with dark text and blinking dot (.new-badge)
   * - 'chip': Neutral translucent pill (.chip)
   * - 'chip-yellow': Yellow solid pill (.chip.yellow)
   * - 'ink': Deep navy pill with yellow text (.assess-badge)
   */
  variant?: BadgeVariant
  /**
   * Size variant:
   * - 'sm' (default): 20px height, 9.5px font (.new-badge)
   * - 'lg': 28px height, 11px font (.new-badge.big)
   */
  size?: BadgeSize
  /**
   * Convenience boolean for large size (alias for size="lg")
   */
  big?: boolean
  /**
   * Whether to display the indicator dot (default: true for 'new' variant, false for chips)
   */
  dot?: boolean
  /**
   * Whether the dot blinks (default: true for 'new')
   */
  dotBlink?: boolean
  /**
   * Custom dot color (default: #14171f for 'new')
   */
  dotColor?: string
  /**
   * Custom dot size in px (default: 5)
   */
  dotSize?: number
  /**
   * Custom dot className
   */
  dotClassName?: string
  /**
   * Custom dot styles
   */
  dotStyle?: React.CSSProperties
  /**
   * Custom className
   */
  className?: string
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  text,
  variant = 'new',
  size = 'sm',
  big = false,
  dot,
  dotBlink = true,
  dotColor,
  dotSize = 5,
  dotClassName = '',
  dotStyle,
  className = '',
  ...restProps
}) => {
  const content = children ?? text ?? (variant === 'new' ? 'New' : '')
  const isBig = big || size === 'lg'
  const showDot = dot !== undefined ? dot : variant === 'new'

  let variantClasses = ''
  if (variant === 'new') {
    variantClasses = `new-badge ${isBig ? 'big' : ''} ${showDot ? 'has-badge-dot' : 'no-dot'}`
  } else if (variant === 'chip') {
    variantClasses = 'chip'
  } else if (variant === 'chip-yellow') {
    variantClasses = 'chip yellow'
  } else if (variant === 'ink') {
    variantClasses = 'assess-badge'
  }

  const computedDotStyle: React.CSSProperties = {
    width: `${dotSize}px`,
    height: `${dotSize}px`,
    borderRadius: '50%',
    backgroundColor: dotColor || 'var(--ink)',
    flexShrink: 0,
    animation: dotBlink ? 'blink 1.6s ease-in-out infinite' : 'none',
    ...dotStyle,
  }

  return (
    <span
      className={`${variantClasses} ${className}`.trim()}
      {...restProps}
    >
      {showDot && (
        <span
          className={`badge-dot ${dotClassName}`.trim()}
          style={computedDotStyle}
          aria-hidden="true"
        />
      )}
      <span className="badge-text">{content}</span>
    </span>
  )
}

export interface NewBadgeProps extends Omit<BadgeProps, 'variant'> {
  big?: boolean
}

export const NewBadge: React.FC<NewBadgeProps> = ({
  big = false,
  size = big ? 'lg' : 'sm',
  children = 'New',
  ...props
}) => {
  return (
    <Badge variant="new" size={size} big={big} {...props}>
      {children}
    </Badge>
  )
}

export { Chip } from './Chip'
export type { ChipProps, ChipVariant } from './Chip'

export default Badge
