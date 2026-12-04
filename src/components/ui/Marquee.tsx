import React from 'react'

export interface MarqueeProps {
  children: React.ReactNode
  /** Duration of full loop scroll in seconds (default: 60) */
  speed?: number
  /** Pause animation on hover and keyboard focus (default: true) */
  pauseOnHover?: boolean
  /** Scroll direction (default: 'left') */
  direction?: 'left' | 'right'
  /** Apply horizontal gradient edge fading masks (default: false) */
  fadeMask?: boolean
  /** Additional CSS class on the outer container */
  className?: string
  /** Additional CSS class on the inner animated track */
  trackClassName?: string
  /** Number of sets to duplicate for seamless looping (default: 2) */
  repeat?: number
  /** Accessibility label for the marquee region */
  ariaLabel?: string
  /** Accessibility role (default: undefined) */
  role?: string
  /** Accessibility hidden on the outer container */
  ariaHidden?: boolean
}

export const Marquee: React.FC<MarqueeProps> = ({
  children,
  speed = 60,
  pauseOnHover = true,
  direction = 'left',
  fadeMask = false,
  className = '',
  trackClassName = '',
  repeat = 2,
  ariaLabel,
  role,
  ariaHidden,
}) => {
  const trackStyle: React.CSSProperties = {
    animationDuration: `${speed}s`,
    animationDirection: direction === 'right' ? 'reverse' : 'normal',
    ...(pauseOnHover ? {} : { animationPlayState: 'running' }),
  }

  const maskStyle: React.CSSProperties = fadeMask
    ? {
        WebkitMaskImage:
          'linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent)',
        maskImage:
          'linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent)',
      }
    : {}

  // Function to clone children for duplicated sets with tabIndex={-1} and aria-hidden="true"
  const cloneWithAriaHidden = (nodes: React.ReactNode, setIdx: number): React.ReactNode => {
    return React.Children.map(nodes, (child, itemIdx) => {
      if (!React.isValidElement(child)) return child

      // Type-safe clone props
      const cloneProps: Record<string, unknown> = {
        key: `marquee-clone-${setIdx}-${itemIdx}`,
        tabIndex: -1,
        'aria-hidden': true,
      }

      return React.cloneElement(child, cloneProps)
    })
  }

  return (
    <div
      role={role}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      className={`relative overflow-hidden ${className}`.trim()}
      style={maskStyle}
    >
      <div className={`flex w-max ${trackClassName}`.trim()} style={trackStyle}>
        {/* Set 1: Primary Interactive Elements */}
        {children}

        {/* Set 2+: Inaccessible duplicated clones for seamless infinite looping */}
        {Array.from({ length: Math.max(1, repeat - 1) }).map((_, setIndex) => (
          <React.Fragment key={`marquee-set-${setIndex}`}>
            {cloneWithAriaHidden(children, setIndex)}
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

export default Marquee
