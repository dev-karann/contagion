'use client'

import React from 'react'
import { Loader2 } from 'lucide-react'

export interface AdminButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md'
  isLoading?: boolean
  icon?: React.ReactNode
}

export function AdminButton({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  children,
  className = '',
  disabled,
  ...props
}: AdminButtonProps) {
  const baseClasses =
    'inline-flex items-center justify-center gap-1.5 rounded-xl font-bold transition-all shadow-xs cursor-pointer select-none active:scale-95 disabled:opacity-50 disabled:pointer-events-none'

  const sizeClasses = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-xs'

  const variantClasses = {
    primary: 'bg-[var(--yellow)] text-[var(--ink)] hover:bg-[#fff945]',
    secondary:
      'border border-[var(--line-2)] bg-white hover:bg-slate-50 text-[var(--fg-2)] hover:text-[var(--ink)]',
    ghost: 'text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-slate-100 shadow-none',
    danger: 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200',
  }[variant]

  return (
    <button
      {...props}
      disabled={disabled || isLoading}
      className={`${baseClasses} ${sizeClasses} ${variantClasses} ${className}`}
    >
      {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : icon}
      {children}
    </button>
  )
}

export default AdminButton
