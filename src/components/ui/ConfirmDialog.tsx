'use client'

import React, { useEffect, useState, useTransition } from 'react'
import { createPortal } from 'react-dom'
import { Sparkles, AlertCircle, Loader2, Info } from 'lucide-react'
import { lockScroll, unlockScroll } from '@/lib/scrollLock'

export interface ConfirmDialogConfig {
  isOpen: boolean
  title: string
  description: React.ReactNode
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'yellow' | 'danger' | 'info'
  hideCancelButton?: boolean
  requireConfirmationText?: string | boolean
  confirmationPlaceholder?: string
  onConfirm: () => void | Promise<void>
}

export interface ConfirmDialogProps {
  dialog: ConfirmDialogConfig | null
  onClose: () => void
  isLoading?: boolean
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  dialog,
  onClose,
  isLoading = false,
}) => {
  const [mounted, setMounted] = useState(false)
  const [confirmInput, setConfirmInput] = useState('')
  const [isPending, startTransition] = useTransition()

  // Ensure portal only renders client-side
  useEffect(() => {
    setMounted(true)
  }, [])

  // Reset confirmation input when dialog opens/closes
  useEffect(() => {
    setConfirmInput('')
  }, [dialog?.isOpen, dialog?.title])

  // Lock body scroll when dialog is visible using global reference counter
  useEffect(() => {
    if (!dialog?.isOpen) return
    lockScroll()

    return () => {
      unlockScroll()
    }
  }, [dialog?.isOpen])

  // Handle ESC key
  useEffect(() => {
    if (!dialog?.isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading && !isPending) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [dialog?.isOpen, isLoading, isPending, onClose])

  if (!dialog?.isOpen || !mounted) return null

  const isBusy = isLoading || isPending

  const handleConfirmClick = () => {
    const onConfirm = dialog.onConfirm
    startTransition(async () => {
      try {
        await onConfirm()
      } finally {
        onClose()
      }
    })
  }

  const isDanger = dialog.variant === 'danger'
  const isInfo = dialog.variant === 'info'

  const targetConfirmWord =
    typeof dialog.requireConfirmationText === 'string'
      ? dialog.requireConfirmationText
      : dialog.requireConfirmationText === true
      ? 'CONFIRM'
      : undefined

  const isConfirmationMatched =
    !targetConfirmWord ||
    confirmInput.trim().toUpperCase() === targetConfirmWord.trim().toUpperCase()

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[9999] w-screen h-screen flex items-center justify-center p-4 bg-[#081330]/65 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto"
      onClick={() => {
        if (!isBusy) onClose()
      }}
    >
      <div
        className="bg-white rounded-2xl border border-[var(--line-2)] shadow-2xl max-w-md w-full p-6 space-y-4 font-sans text-left my-auto animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isDanger
                ? 'bg-red-50 text-red-600 border border-red-200'
                : isInfo
                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                : 'bg-amber-50 text-amber-600 border border-amber-200'
            }`}
          >
            {isDanger ? (
              <AlertCircle className="w-5 h-5" />
            ) : isInfo ? (
              <Info className="w-5 h-5" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-[var(--ink)] tracking-tight">
              {dialog.title}
            </h3>
            <div className="text-xs text-[var(--fg-2)] mt-1.5 leading-relaxed">
              {dialog.description}
            </div>
          </div>
        </div>

        {/* Optional Typed Confirmation Verification Input */}
        {targetConfirmWord && (
          <div className="pt-1 pb-1 space-y-1.5">
            <label className="text-xs text-[var(--fg-2)] block leading-normal">
              To confirm this action, please type{' '}
              <span className="font-mono font-bold text-red-600 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded text-[11px] select-all">
                {targetConfirmWord}
              </span>{' '}
              below:
            </label>
            <input
              type="text"
              value={confirmInput}
              onChange={(e) => setConfirmInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && isConfirmationMatched && !isBusy) {
                  e.preventDefault()
                  handleConfirmClick()
                }
              }}
              placeholder={
                dialog.confirmationPlaceholder ||
                `Type "${targetConfirmWord}" to confirm`
              }
              autoFocus
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-[var(--line-2)] text-[var(--ink)] placeholder:text-[var(--dim)]/70 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-[var(--yellow)] transition-colors"
            />
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--line-2)]">
          {!dialog.hideCancelButton && (
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="px-3.5 py-1.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-medium text-[var(--fg-2)] hover:text-[var(--ink)] transition-colors cursor-pointer shadow-2xs disabled:opacity-40"
            >
              {dialog.cancelLabel || 'Cancel'}
            </button>
          )}

          <button
            type="button"
            onClick={handleConfirmClick}
            disabled={isBusy || !isConfirmationMatched}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold shadow-2xs transition-all inline-flex items-center gap-1.5 ${
              !isConfirmationMatched
                ? 'opacity-40 cursor-not-allowed bg-slate-200 text-slate-500'
                : isDanger
                ? 'bg-red-600 hover:bg-red-700 text-white cursor-pointer'
                : isInfo
                ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
                : 'bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] border border-transparent cursor-pointer'
            }`}
          >
            {isBusy && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />}
            <span>{dialog.confirmLabel || (dialog.hideCancelButton ? 'OK' : 'Confirm')}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

/**
 * Hook to imperatively trigger custom confirm and alert dialogs.
 * Drop-in replacement for window.confirm and window.alert.
 *
 * Example:
 * const { confirm, alert, ConfirmDialogComponent } = useConfirmDialog()
 * ...
 * const ok = await confirm({ title: 'Delete user?', description: 'Are you sure?', variant: 'danger' })
 * if (!ok) return
 * ...
 * return <div>...{ConfirmDialogComponent}</div>
 */
export function useConfirmDialog() {
  const [dialogState, setDialogState] = useState<ConfirmDialogConfig | null>(null)
  const [resolver, setResolver] = useState<((val: boolean) => void) | null>(null)

  const confirm = (options: {
    title: string
    description: React.ReactNode
    confirmLabel?: string
    cancelLabel?: string
    variant?: 'yellow' | 'danger' | 'info'
    requireConfirmationText?: string | boolean
    confirmationPlaceholder?: string
  }): Promise<boolean> => {
    return new Promise((resolve) => {
      setResolver(() => resolve)
      setDialogState({
        isOpen: true,
        title: options.title,
        description: options.description,
        confirmLabel: options.confirmLabel || 'Confirm',
        cancelLabel: options.cancelLabel || 'Cancel',
        variant: options.variant || 'yellow',
        hideCancelButton: false,
        requireConfirmationText: options.requireConfirmationText,
        confirmationPlaceholder: options.confirmationPlaceholder,
        onConfirm: () => {
          resolve(true)
        },
      })
    })
  }

  const alert = (options: {
    title: string
    description: React.ReactNode
    confirmLabel?: string
    variant?: 'yellow' | 'danger' | 'info'
  }): Promise<void> => {
    return new Promise((resolve) => {
      setResolver(() => () => resolve())
      setDialogState({
        isOpen: true,
        title: options.title,
        description: options.description,
        confirmLabel: options.confirmLabel || 'OK',
        variant: options.variant || 'info',
        hideCancelButton: true,
        onConfirm: () => {
          resolve()
        },
      })
    })
  }

  const handleClose = () => {
    if (resolver) {
      resolver(false)
    }
    setDialogState(null)
  }

  const ConfirmDialogComponent = (
    <ConfirmDialog dialog={dialogState} onClose={handleClose} />
  )

  return {
    confirm,
    alert,
    ConfirmDialogComponent,
    setConfirmDialog: setDialogState,
    confirmDialog: dialogState,
    closeConfirmDialog: handleClose,
  }
}
