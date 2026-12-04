import React from 'react'
import Link from 'next/link'

export interface SecondaryButtonProps {
  children: React.ReactNode
  href?: string
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void
  type?: 'button' | 'submit' | 'reset'
  className?: string
  ariaLabel?: string
}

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

export const SecondaryButton: React.FC<SecondaryButtonProps> = ({
  children,
  href,
  onClick,
  type = 'button',
  className = '',
  ariaLabel,
}) => {
  const inner = (
    <>
      <span className="secondary-button-row">
        <span>{children}</span>
        <DiagonalArrow />
      </span>
      <span className="secondary-button-underline" aria-hidden="true">
        <span className="secondary-button-dot" />
        <span className="secondary-button-track">
          <span className="secondary-button-line" />
        </span>
      </span>
    </>
  )

  if (href) {
    return (
      <Link
        href={href}
        className={`secondary-button ${className}`.trim()}
        aria-label={ariaLabel}
      >
        {inner}
      </Link>
    )
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={`secondary-button ${className}`.trim()}
      aria-label={ariaLabel}
    >
      {inner}
    </button>
  )
}

export default SecondaryButton
