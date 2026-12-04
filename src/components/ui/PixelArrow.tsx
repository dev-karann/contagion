import React from 'react'

export interface PixelArrowProps {
  /**
   * 'dark': Black/ink circle (#14171f) with electric yellow marching pixels (used in primary buttons)
   * 'light': Translucent light circle (rgba(19,40,85,0.08)) with navy ink marching pixels (used in ghost buttons)
   * 'auto': Inherits style from parent .btn-primary or .btn-ghost via CSS (default)
   */
  variant?: 'dark' | 'light' | 'auto'
  /**
   * 'md': 42px outer circle, 14px SVG (standard buttons)
   * 'sm': 34px outer circle, 13px SVG (small buttons)
   * 'xs': 28px outer circle, 11px SVG (compact card CTAs)
   */
  sizeVariant?: 'md' | 'sm' | 'xs'
  className?: string
  /** Explicit override for inner SVG pixel grid size */
  size?: number
}

export const PixelArrow: React.FC<PixelArrowProps> = ({
  variant = 'auto',
  sizeVariant = 'md',
  className = '',
  size,
}) => {
  const variantClass =
    variant === 'dark' ? 'px-dark' : variant === 'light' ? 'px-light' : ''

  const sizeClass =
    sizeVariant === 'xs' ? 'px-xs' : sizeVariant === 'sm' ? 'px-sm' : 'px-md'

  const resolvedSize =
    size !== undefined
      ? size
      : sizeVariant === 'xs'
        ? 11
        : sizeVariant === 'sm'
          ? 13
          : 14

  return (
    <span
      className={`px ${sizeClass} ${variantClass} ${className}`.trim()}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 5 5"
        width={resolvedSize}
        height={resolvedSize}
        shapeRendering="crispEdges"
      >
        <rect x="0.12" y="0.12" width="0.76" height="0.76" style={{ ['--c' as string]: 0 }} />
        <rect x="2.12" y="0.12" width="0.76" height="0.76" style={{ ['--c' as string]: 2 }} />
        <rect x="1.12" y="1.12" width="0.76" height="0.76" style={{ ['--c' as string]: 1 }} />
        <rect x="3.12" y="1.12" width="0.76" height="0.76" style={{ ['--c' as string]: 3 }} />
        <rect x="2.12" y="2.12" width="0.76" height="0.76" style={{ ['--c' as string]: 2 }} />
        <rect x="4.12" y="2.12" width="0.76" height="0.76" style={{ ['--c' as string]: 4 }} />
        <rect x="1.12" y="3.12" width="0.76" height="0.76" style={{ ['--c' as string]: 1 }} />
        <rect x="3.12" y="3.12" width="0.76" height="0.76" style={{ ['--c' as string]: 3 }} />
        <rect x="0.12" y="4.12" width="0.76" height="0.76" style={{ ['--c' as string]: 0 }} />
        <rect x="2.12" y="4.12" width="0.76" height="0.76" style={{ ['--c' as string]: 2 }} />
      </svg>
    </span>
  )
}

export default PixelArrow
