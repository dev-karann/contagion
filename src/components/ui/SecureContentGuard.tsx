'use client'

import React, { useEffect, useState } from 'react'

interface SecureContentGuardProps {
  children: React.ReactNode
  preventRightClick?: boolean
  preventShortcuts?: boolean
  preventSelection?: boolean
  className?: string
  warningMessage?: string
}

export const SecureContentGuard: React.FC<SecureContentGuardProps> = ({
  children,
  preventRightClick = true,
  preventShortcuts = true,
  preventSelection = true,
  className = '',
  warningMessage = 'Right-click is disabled to protect content.',
}) => {
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur))
    }, 2500)
  }

  useEffect(() => {
    if (!preventRightClick && !preventShortcuts) return

    const handleContextMenu = (e: MouseEvent) => {
      if (preventRightClick) {
        e.preventDefault()
        showToast(warningMessage)
        return false
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!preventShortcuts) return
      const key = e.key ? e.key.toLowerCase() : ''
      const isCtrlOrMeta = e.ctrlKey || e.metaKey

      // Ctrl+S / Cmd+S (Save)
      if (isCtrlOrMeta && key === 's') {
        e.preventDefault()
        showToast('Saving is disabled for protected content.')
        return false
      }
      // Ctrl+P / Cmd+P (Print)
      if (isCtrlOrMeta && key === 'p') {
        e.preventDefault()
        showToast('Printing is disabled for protected content.')
        return false
      }
      // Ctrl+U / Cmd+U (View Source)
      if (isCtrlOrMeta && key === 'u') {
        e.preventDefault()
        return false
      }
      // F12 or Ctrl+Shift+I (DevTools)
      if (e.key === 'F12' || (isCtrlOrMeta && e.shiftKey && key === 'i')) {
        e.preventDefault()
        return false
      }
    }

    document.addEventListener('contextmenu', handleContextMenu)
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [preventRightClick, preventShortcuts, warningMessage])

  return (
    <div
      className={`${preventSelection ? 'select-none' : ''} ${className}`}
      onContextMenu={(e) => {
        if (preventRightClick) {
          e.preventDefault()
          showToast(warningMessage)
        }
      }}
    >
      {children}

      {/* Floating Warning Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[var(--ink)] text-[var(--yellow)] border border-[var(--yellow)]/40 text-xs font-semibold shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-150 pointer-events-none">
          {toastMessage}
        </div>
      )}
    </div>
  )
}

export default SecureContentGuard
