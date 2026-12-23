import React from 'react'
import Link from 'next/link'

export type PrimaryButtonSize = 'sm' | 'md' | 'lg'
export type PrimaryButtonSurface = 'transparent' | 'glass-dark' | 'glass-light' | 'nav'

export interface PrimaryButtonProps {
  children: React.ReactNode
  href?: string
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void
  type?: 'button' | 'submit' | 'reset'
  className?: string
  ariaLabel?: string
  size?: PrimaryButtonSize
  surface?: PrimaryButtonSurface
  showChevrons?: boolean
  showLeftChevrons?: boolean
  showRightChevrons?: boolean
  hideChevronsOnMobile?: boolean
  dark?: boolean
  variant?: 'gradient' | 'outline'
}

const ChevronRightIcon = () => (
  <svg width="12" height="19" viewBox="0 0 12 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path
      d="M1 21L11 11L1 1"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const ChevronLeftIcon = () => (
  <svg width="12" height="19" viewBox="0 0 12 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path
      d="M11 21L1 11L11 1"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const DiagonalArrow = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="shrink-0"
    aria-hidden="true"
  >
    <path
      d="M3.5 16.5L16.5 3.5M16.5 3.5H6M16.5 3.5V14"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  children,
  href,
  onClick,
  type = 'button',
  className = '',
  ariaLabel,
  size = 'md',
  surface = 'transparent',
  showChevrons,
  showLeftChevrons,
  showRightChevrons,
  hideChevronsOnMobile = false,
  dark = false,
  variant = 'gradient',
}) => {
  const defaultChevrons = showChevrons ?? size === 'md'
  const renderLeft = showLeftChevrons ?? defaultChevrons
  const renderRight = showRightChevrons ?? defaultChevrons
  const hasChevrons = renderLeft || renderRight

  const btnClass = [
    'primary-button',
    size === 'sm' ? 'primary-button--sm' : '',
    size === 'lg' ? 'primary-button--lg' : '',
    surface !== 'transparent' ? `primary-button--${surface}` : '',
    dark ? 'primary-button--dark' : '',
    variant === 'outline' ? 'primary-button--outline' : '',
    !hasChevrons ? className : '',
  ]
    .filter(Boolean)
    .join(' ')

  const buttonEl = href ? (
    <Link href={href} className={btnClass} aria-label={ariaLabel}>
      <span>{children}</span>
      <DiagonalArrow />
    </Link>
  ) : (
    <button
      type={type}
      onClick={onClick}
      className={btnClass}
      aria-label={ariaLabel}
    >
      <span>{children}</span>
      <DiagonalArrow />
    </button>
  )

  if (!hasChevrons) {
    return buttonEl
  }

  return (
    <div className={`primary-button-group ${className}`.trim()}>
      {renderLeft && (
        <span
          className={`primary-button-chevrons primary-button-chevrons--left ${
            hideChevronsOnMobile ? 'max-[599px]:!hidden' : ''
          }`.trim()}
          aria-hidden="true"
        >
          <ChevronRightIcon />
          <ChevronRightIcon />
          <ChevronRightIcon />
          <ChevronRightIcon />
        </span>
      )}
      {buttonEl}
      {renderRight && (
        <span
          className={`primary-button-chevrons primary-button-chevrons--right ${
            hideChevronsOnMobile ? 'max-[599px]:!hidden' : ''
          }`.trim()}
          aria-hidden="true"
        >
          <ChevronLeftIcon />
          <ChevronLeftIcon />
          <ChevronLeftIcon />
          <ChevronLeftIcon />
        </span>
      )}
    </div>
  )
}

export default PrimaryButton
