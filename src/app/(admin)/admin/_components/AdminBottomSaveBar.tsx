'use client'

import React, { useEffect } from 'react'
import {
  Save,
  RotateCcw,
  X,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  Loader2,
} from 'lucide-react'

export interface AdminBottomSaveBarProps {
  /**
   * Whether the form or screen currently has uncommitted changes.
   * Activates the primary button and optional unsaved badge.
   */
  hasChanges?: boolean

  /**
   * Number of modified fields / changes (e.g. 3 -> displays "3 changed" badge).
   */
  changesCount?: number

  /**
   * Whether a save/submit action is currently pending.
   */
  isSaving?: boolean

  /**
   * Primary save action handler. Can be async.
   */
  onSave?: () => void | Promise<void>

  /**
   * Primary action label. Defaults to "Save Changes".
   */
  saveLabel?: string

  /**
   * Primary action label while saving. Defaults to "Saving...".
   */
  savingLabel?: string

  /**
   * Custom icon for primary action. Defaults to <Save className="w-4 h-4" />.
   */
  saveIcon?: React.ReactNode

  /**
   * Explicit override for save button disabled state.
   * If omitted, defaults to: isSaving || (!hasChanges && requireChanges)
   */
  saveDisabled?: boolean

  /**
   * When true, disables the save button if hasChanges is false.
   * Defaults to false (allowing immediate saves unless explicitly requiring change detection).
   */
  requireChanges?: boolean

  /**
   * Whether to display the keyboard shortcut chip (Ctrl+S / ⌘S).
   * Defaults to true.
   */
  showShortcut?: boolean

  /**
   * Whether to automatically bind global Ctrl+S / ⌘S to onSave.
   * Defaults to true.
   */
  enableShortcut?: boolean

  /**
   * Secondary action (e.g. Reset, Cancel, Discard) handler.
   */
  onReset?: () => void | Promise<void>
  onCancel?: () => void | Promise<void>

  /**
   * Secondary action label (e.g. "Reset Defaults", "Cancel", "Discard Changes").
   */
  resetLabel?: string
  cancelLabel?: string

  /**
   * Custom icon for secondary action. Defaults to <RotateCcw className="w-3.5 h-3.5" /> or <X className="w-3.5 h-3.5" />.
   */
  resetIcon?: React.ReactNode

  /**
   * Whether the secondary button is disabled. Defaults to isSaving.
   */
  resetDisabled?: boolean

  /**
   * Explanatory text or status note displayed on the left.
   */
  message?: React.ReactNode

  /**
   * Status icon on the left (e.g. ShieldCheck, CheckCircle2, AlertCircle). Defaults to ShieldCheck.
   */
  statusIcon?: React.ReactNode

  /**
   * Displays an animated "Unsaved Changes" badge on the left when hasChanges is true.
   * Defaults to false.
   */
  showUnsavedBadge?: boolean

  /**
   * Optional last saved timestamp or string (e.g. "Last saved 2 mins ago").
   */
  lastSavedText?: string

  /**
   * Custom left slot (prepends or replaces default message area).
   */
  leftSlot?: React.ReactNode

  /**
   * Custom right slot for extra action buttons (e.g. Preview, Export).
   */
  actions?: React.ReactNode

  /**
   * Layout style variation:
   * - 'docked': Full-width bottom dock spanning main content area (standard for settings dashboards).
   * - 'floating': Floating rounded island anchored in the bottom center/right.
   */
  variant?: 'docked' | 'floating'

  /**
   * Whether the bar is visible. Defaults to true.
   */
  visible?: boolean

  /**
   * Optional custom container classes.
   */
  className?: string
}

export function AdminBottomSaveBar({
  hasChanges = false,
  changesCount,
  isSaving = false,
  onSave,
  saveLabel = 'Save Changes',
  savingLabel = 'Saving...',
  saveIcon,
  saveDisabled,
  requireChanges = false,
  showShortcut = true,
  enableShortcut = true,
  onReset,
  onCancel,
  resetLabel,
  cancelLabel,
  resetIcon,
  resetDisabled,
  message,
  statusIcon,
  showUnsavedBadge = false,
  lastSavedText,
  leftSlot,
  actions,
  variant = 'docked',
  visible = true,
  className = '',
}: AdminBottomSaveBarProps) {
  // Global Ctrl+S / ⌘S Keyboard Shortcut Listener
  useEffect(() => {
    if (!visible || !enableShortcut || !onSave) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        const isEffectivelyDisabled =
          isSaving ||
          (saveDisabled !== undefined
            ? saveDisabled
            : requireChanges && !hasChanges)

        if (!isEffectivelyDisabled) {
          onSave()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [visible, enableShortcut, onSave, isSaving, saveDisabled, requireChanges, hasChanges])

  if (!visible) return null

  // Derive shortcut platform chip text
  const isMac =
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    /Mac|iPod|iPhone|iPad/.test(navigator.platform)
  const shortcutChip = isMac ? '⌘S' : 'Ctrl+S'

  const isSaveActive =
    saveDisabled !== undefined
      ? !saveDisabled
      : requireChanges
      ? hasChanges && !isSaving
      : !isSaving

  // Secondary button handler and label resolution
  const effectiveSecondaryAction = onCancel ?? onReset
  const effectiveSecondaryLabel =
    cancelLabel ?? resetLabel ?? (onCancel ? 'Cancel' : 'Reset Defaults')
  const effectiveSecondaryIcon =
    resetIcon ??
    (onCancel ? <X className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5" />)

  // Status icon fallback
  const renderStatusIcon = () => {
    if (statusIcon !== undefined) return statusIcon
    return <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
  }

  // Floating Island Variation
  if (variant === 'floating') {
    return (
      <div
        className={`fixed bottom-6 left-0 right-0 md:left-64 lg:left-68 z-30 px-6 lg:px-8 pointer-events-none animate-in slide-in-from-bottom-4 duration-200 ${className}`}
      >
        <div className="max-w-[1600px] w-full mx-auto flex items-center justify-between pointer-events-auto">
          {/* Optional Left Note Pill */}
          {message || leftSlot || (showUnsavedBadge && hasChanges) || (changesCount && changesCount > 0) ? (
            <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/95 backdrop-blur-md border border-[var(--line-2)] shadow-xl text-xs text-[var(--fg-3)]">
              {showUnsavedBadge && hasChanges && (
                <span className="inline-flex items-center gap-1.5 font-mono text-3xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                  Unsaved
                </span>
              )}
              {changesCount !== undefined && changesCount > 0 && (
                <span className="inline-flex items-center gap-1 font-mono text-3xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-[var(--ink)] border border-[var(--line-2)]">
                  {changesCount} changed
                </span>
              )}
              {leftSlot}
              {message && <span>{message}</span>}
            </div>
          ) : (
            <div />
          )}

          {/* Action Buttons Floating Card */}
          <div className="inline-flex items-center gap-2.5 p-1.5 rounded-2xl bg-white/95 backdrop-blur-md border border-[var(--line-2)] shadow-2xl">
            {actions}

            {effectiveSecondaryAction && (
              <button
                type="button"
                onClick={effectiveSecondaryAction}
                disabled={resetDisabled ?? isSaving}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-[var(--fg-2)] transition-colors cursor-pointer disabled:opacity-50 select-none"
              >
                {effectiveSecondaryIcon}
                <span>{effectiveSecondaryLabel}</span>
              </button>
            )}

            {onSave && (
              <button
                type="button"
                onClick={onSave}
                disabled={!isSaveActive}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer select-none active:scale-95 ${
                  isSaveActive
                    ? 'bg-[var(--yellow)] text-[var(--ink)] hover:bg-[#fff945]'
                    : 'bg-slate-100 text-[var(--dim)] cursor-not-allowed border border-slate-200'
                }`}
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin text-current" />
                ) : (
                  saveIcon ?? <Save className="w-4 h-4" />
                )}
                <span>{isSaving ? savingLabel : saveLabel}</span>
                {showShortcut && (
                  <kbd className="hidden md:inline font-mono text-4xs bg-black/10 px-1.5 py-0.5 rounded text-[var(--ink)] ml-1">
                    {shortcutChip}
                  </kbd>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Standard Docked Bottom Save Bar
  return (
    <div
      className={`fixed bottom-0 left-0 right-0 md:left-64 lg:left-68 z-30 bg-white/95 backdrop-blur-md border-t border-[var(--line-2)] py-2.5 sm:py-3 px-6 lg:px-8 shadow-xl transition-all animate-in slide-in-from-bottom-2 duration-150 ${className}`}
    >
      <div className="max-w-[1600px] w-full mx-auto flex items-center justify-between gap-4">
        {/* Left Information / Message Area */}
        <div className="flex items-center gap-2.5 text-xs text-[var(--fg-3)] min-w-0">
          {leftSlot ? (
            leftSlot
          ) : (
            <>
              {renderStatusIcon()}

              {showUnsavedBadge && hasChanges && (
                <span className="inline-flex items-center gap-1.5 font-mono text-3xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                  Unsaved Changes
                </span>
              )}

              {changesCount !== undefined && changesCount > 0 && (
                <span className="inline-flex items-center gap-1 font-mono text-3xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-[var(--ink)] border border-[var(--line-2)] shrink-0">
                  {changesCount} changed
                </span>
              )}

              {message && (
                <span className="hidden sm:inline truncate">
                  {message}
                </span>
              )}

              {lastSavedText && (
                <span className="hidden md:inline text-3xs font-mono text-[var(--dim)] border-l border-[var(--line-2)] pl-2">
                  {lastSavedText}
                </span>
              )}
            </>
          )}
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0 ml-auto">
          {actions}

          {effectiveSecondaryAction && (
            <button
              type="button"
              disabled={resetDisabled ?? isSaving}
              onClick={effectiveSecondaryAction}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-[var(--fg-2)] transition-colors cursor-pointer disabled:opacity-50 select-none"
            >
              {effectiveSecondaryIcon}
              <span>{effectiveSecondaryLabel}</span>
            </button>
          )}

          {onSave && (
            <button
              type="button"
              disabled={!isSaveActive}
              onClick={onSave}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer select-none active:scale-95 ${
                isSaveActive
                  ? 'bg-[var(--yellow)] text-[var(--ink)] hover:bg-[#fff945]'
                  : 'bg-slate-100 text-[var(--dim)] cursor-not-allowed border border-slate-200'
              }`}
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin text-current" />
              ) : (
                saveIcon ?? <Save className="w-4 h-4" />
              )}
              <span>{isSaving ? savingLabel : saveLabel}</span>
              {showShortcut && (
                <kbd className="hidden md:inline font-mono text-4xs bg-black/10 px-1.5 py-0.5 rounded text-[var(--ink)] ml-1">
                  {shortcutChip}
                </kbd>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * Spacer element placed at the bottom of the page container
 * to ensure long scrollable forms are not covered by the fixed save strip.
 */
export function AdminBottomSaveBarSpacer({ className = 'h-20 sm:h-24' }: { className?: string }) {
  return <div className={className} aria-hidden="true" />
}

AdminBottomSaveBar.Spacer = AdminBottomSaveBarSpacer
export default AdminBottomSaveBar
