/**
 * Formats a number into Indian Rupee currency string, e.g. 150000 -> ₹1,50,000
 */
export function formatINR(amount: number | null | undefined): string {
  if (amount == null || isNaN(amount)) return '₹0'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Formats a Date object or ISO string to standard human-readable format, e.g. "04 Jan 2027"
 */
export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return '—'
  const d = typeof date === 'string' ? new Date(date) : date
  if (isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

/**
 * Formats Date to HTML input date string "YYYY-MM-DD"
 */
export function toInputDate(date: Date | string | null | undefined): string {
  if (!date) return ''
  const d = typeof date === 'string' ? new Date(date) : date
  if (isNaN(d.getTime())) return ''
  return d.toISOString().split('T')[0]
}

/**
 * Converts a person's name or string into clean Title Case (e.g. "krishna paralkar" -> "Krishna Paralkar")
 */
export function toTitleCase(input?: string | null): string {
  if (!input) return ''
  return input
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

/**
 * Calculates relative days remaining until a deadline.
 */
export function getDaysRemaining(targetDate: Date | string | null | undefined): {
  days: number
  label: string
  isPast: boolean
  isUrgent: boolean
} {
  if (!targetDate) {
    return { days: 0, label: 'No deadline', isPast: false, isUrgent: false }
  }

  const target = typeof targetDate === 'string' ? new Date(targetDate) : targetDate
  if (isNaN(target.getTime())) {
    return { days: 0, label: 'Invalid date', isPast: false, isUrgent: false }
  }

  const now = new Date()
  // Compare at start of day
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const startOfTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime()

  const diffMs = startOfTarget - startOfToday
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays < 0) {
    const passed = Math.abs(diffDays)
    return {
      days: diffDays,
      label: passed === 1 ? 'Closed yesterday' : `Closed ${passed} days ago`,
      isPast: true,
      isUrgent: false,
    }
  }

  if (diffDays === 0) {
    return {
      days: 0,
      label: 'Closes today',
      isPast: false,
      isUrgent: true,
    }
  }

  if (diffDays === 1) {
    return {
      days: 1,
      label: '1 day remaining',
      isPast: false,
      isUrgent: true,
    }
  }

  return {
    days: diffDays,
    label: `${diffDays} days remaining`,
    isPast: false,
    isUrgent: diffDays <= 7,
  }
}
