/**
 * Global Reference-Counted Scroll Lock Manager
 *
 * Prevents nested modals, drawers, and confirmation dialogs from clobbering
 * document.body.style.overflow when closing in arbitrary or simultaneous order.
 */

let activeLocks = 0
let originalOverflow: string | null = null

export function lockScroll(): void {
  if (typeof document === 'undefined') return

  if (activeLocks === 0) {
    originalOverflow = document.body.style.overflow || ''
    document.body.style.overflow = 'hidden'
  }
  activeLocks++
}

export function unlockScroll(): void {
  if (typeof document === 'undefined') return

  activeLocks = Math.max(0, activeLocks - 1)
  if (activeLocks === 0) {
    document.body.style.overflow = originalOverflow ?? ''
    originalOverflow = null
  }
}

/**
 * Emergency reset to safely clear any stuck scroll lock
 */
export function forceResetScroll(): void {
  if (typeof document === 'undefined') return
  activeLocks = 0
  document.body.style.overflow = ''
  originalOverflow = null
}
