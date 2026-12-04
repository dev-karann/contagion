import React from 'react'
import Link, { LinkProps } from 'next/link'
import PixelArrow, { PixelArrowProps } from '@/components/ui/PixelArrow'

export type ButtonVariant = 'primary' | 'ghost'
export type ButtonSize = 'md' | 'sm'

interface BaseButtonProps {
  /**
   * Button styling variation:
   * - 'primary' (default): Electric yellow background, dark text, glowing shadow, black badge with yellow marching arrow
   * - 'ghost': Frosted translucent glass, navy border & text, light badge with navy marching arrow
   */
  variant?: ButtonVariant
  /**
   * Button size:
   * - 'md' (default): min-height 52px, padding 26px, text 15px
   * - 'sm': min-height 44px, padding 18px, text 14px (.btn-sm)
   */
  size?: ButtonSize
  /**
   * Toggles the marching pixel arrow animation (default: true for primary, false for ghost)
   */
  withArrow?: boolean
  /**
   * Explicit pixel arrow variant override:
   * - 'dark': Dark badge circle (#14171f) with yellow marching pixels
   * - 'light': Frosted light circle (rgba(19,40,85,0.08)) with navy ink marching pixels
   * - 'auto': Matches button variant automatically (primary -> dark, ghost -> light)
   */
  arrowVariant?: PixelArrowProps['variant']
  /**
   * Optional custom icon to render instead of the default PixelArrow
   */
  icon?: React.ReactNode
  /**
   * Position of the icon/arrow: 'right' (default) or 'left'
   */
  iconPosition?: 'left' | 'right'
  /**
   * Disabled state: adds opacity-40 and pointer-events-none
   */
  disabled?: boolean
  /**
   * Additional custom CSS classes
   */
  className?: string
  /**
   * Content / label
   */
  children?: React.ReactNode
}

export type ButtonAsButtonProps = BaseButtonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseButtonProps> & {
    href?: undefined
  }

export type ButtonAsLinkProps = BaseButtonProps &
  Omit<LinkProps, keyof BaseButtonProps | 'href'> &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseButtonProps | 'href'> & {
    href: string
  }

export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  withArrow,
  arrowVariant = 'auto',
  icon,
  iconPosition = 'right',
  disabled = false,
  className = '',
  children,
  href,
  ...restProps
}) => {
  // Determine variant classes
  const variantClass = variant === 'ghost' ? 'btn-ghost' : 'btn-primary'
  const sizeClass = size === 'sm' ? 'btn-sm' : ''
  const disabledClass = disabled ? 'opacity-40 pointer-events-none' : ''

  // Ghost buttons globally omit pixel arrow by default; primary buttons include it
  const hasPixelArrowChild = React.Children.toArray(children).some((child) => React.isValidElement(child) && (child.type === PixelArrow || (child.type as any)?.displayName === 'PixelArrow' || (child.type as any)?.name === 'PixelArrow'))
  const hasArrow = (withArrow !== undefined ? withArrow : variant !== 'ghost') && !hasPixelArrowChild
  const arrowClass = hasArrow && iconPosition === 'right' && !icon ? 'btn-with-arrow' : ''

  const combinedClasses = `btn ${variantClass} ${sizeClass} ${arrowClass} ${disabledClass} ${className}`
    .trim()
    .replace(/\s+/g, ' ')

  // Resolve pixel arrow variant if not explicitly forced
  const resolvedArrowVariant =
    arrowVariant !== 'auto'
      ? arrowVariant
      : variant === 'ghost'
        ? 'light'
        : 'dark'

  const renderedIcon = icon ? (
    icon
  ) : hasArrow ? (
    <PixelArrow variant={resolvedArrowVariant} size={14} />
  ) : null

  const content = (
    <>
      {iconPosition === 'left' && renderedIcon}
      {children}
      {iconPosition === 'right' && renderedIcon}
    </>
  )

  if (href && !disabled) {
    return (
      <Link href={href} className={combinedClasses} {...(restProps as Omit<ButtonAsLinkProps, 'href'>)}>
        {content}
      </Link>
    )
  }

  return (
    <button
      type={(restProps as React.ButtonHTMLAttributes<HTMLButtonElement>).type || 'button'}
      disabled={disabled}
      className={combinedClasses}
      {...(restProps as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {content}
    </button>
  )
}

export default Button
