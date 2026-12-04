import React from 'react'

export type ChipVariant = 'neutral' | 'yellow' | 'light-yellow'

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  children?: React.ReactNode
  variant?: ChipVariant
  /** Optional indicator dot */
  dot?: boolean
  dotVariant?: 'yellow' | 'ink'
  className?: string
}

export const Chip: React.FC<ChipProps> = ({
  children,
  variant = 'neutral',
  dot = false,
  dotVariant = 'yellow',
  className = '',
  ...restProps
}) => {
  const variantClass =
    variant === 'yellow'
      ? 'chip yellow'
      : variant === 'light-yellow'
        ? 'chip light-yellow'
        : 'chip'

  return (
    <span
      className={`${variantClass} ${className}`.trim()}
      {...restProps}
    >
      {dot && (
        <span
          className="lbl-dot"
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: dotVariant === 'yellow' ? 'var(--yellow)' : 'var(--ink)',
            marginRight: '6px',
          }}
          aria-hidden="true"
        />
      )}
      <span className="chip-text">{children}</span>
    </span>
  )
}

export default Chip
