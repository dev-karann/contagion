'use client'

import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { lockScroll, unlockScroll } from '@/lib/scrollLock'

export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | 'full'

export interface DrawerProps {
  isOpen: boolean
  onClose: () => void
  title?: React.ReactNode
  description?: React.ReactNode
  badge?: React.ReactNode
  headerActions?: React.ReactNode
  subHeader?: React.ReactNode
  size?: DrawerSize
  children: React.ReactNode
  footer?: React.ReactNode
  className?: string
  hideCloseButton?: boolean
  closeOnBackdropClick?: boolean
  closeOnEscape?: boolean
}

const sizeClasses: Record<DrawerSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
  full: 'max-w-full',
}

/**
 * Reusable slide-over Drawer component with portal mounting, body scroll locking,
 * keyboard accessibility, and Studio Incubator design system styling.
 */
export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  description,
  badge,
  headerActions,
  subHeader,
  size = 'lg',
  children,
  footer,
  className = '',
  hideCloseButton = false,
  closeOnBackdropClick = true,
  closeOnEscape = true,
}) => {
  const [mounted, setMounted] = useState(false)

  // Ensure portal only mounts on client
  useEffect(() => {
    setMounted(true)
  }, [])

  // Lock body scroll when drawer is open using global reference counter
  useEffect(() => {
    if (!isOpen) return
    lockScroll()

    return () => {
      unlockScroll()
    }
  }, [isOpen])

  // Handle Escape key
  useEffect(() => {
    if (!isOpen || !closeOnEscape) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, closeOnEscape, onClose])

  if (!mounted || !isOpen) return null

  const drawerContent = (
    <div
      onClick={closeOnBackdropClick ? onClose : undefined}
      className="fixed inset-0 !m-0 !top-0 !left-0 !right-0 !bottom-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end animate-in fade-in duration-200 font-sans"
      style={{ margin: 0 }}
      role="dialog"
      aria-modal="true"
    >
      {/* Slide-in Panel */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${sizeClasses[size]} bg-white h-full shadow-2xl flex flex-col border-l border-[var(--line-2)] overflow-hidden animate-in slide-in-from-right duration-250 ${className}`}
        style={{ margin: 0 }}
      >
        {/* Header */}
        {(title || !hideCloseButton) && (
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--line-2)] bg-[var(--canvas-subtle)] shrink-0">
            <div className="flex items-center gap-2 min-w-0 pr-2">
              <span className="w-2 h-2 rounded-full bg-[var(--yellow)] shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {typeof title === 'string' ? (
                    <h3 className="text-sm font-bold text-[var(--ink)] truncate" title={title}>
                      {title}
                    </h3>
                  ) : (
                    title
                  )}
                  {badge}
                </div>
                {description && (
                  <p className="text-2xs text-[var(--fg-3)] mt-0.5 truncate">{description}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {headerActions}
              {!hideCloseButton && (
                <button
                  type="button"
                  onClick={onClose}
                  className="text-[var(--dim)] hover:text-[var(--ink)] p-1 rounded-lg hover:bg-black/5 transition-colors cursor-pointer"
                  title="Close (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Pinned SubHeader / Tabs */}
        {subHeader && (
          <div className="border-b border-[var(--line-2)] bg-white shrink-0 px-5">
            {subHeader}
          </div>
        )}

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">{children}</div>

        {/* Docked Sticky Footer */}
        {footer && (
          <div className="p-4 border-t border-[var(--line-2)] bg-[var(--canvas-subtle)] shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  )

  return createPortal(drawerContent, document.body)
}

export default Drawer
