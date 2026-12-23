export const BLOG_TIMEZONE = 'Asia/Kolkata'

function getIstParts(date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BLOG_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date)

  const get = (type: string) => parts.find((p) => p.type === type)?.value || '00'
  const rawHour = get('hour')
  const hour = rawHour === '24' ? '00' : rawHour
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour,
    minute: get('minute'),
  }
}

function formatDateIstIso(date: Date): string {
  const p = getIstParts(date)
  return `${p.year}-${p.month}-${p.day}`
}

function formatTimeIstHHmm(date: Date): string {
  const p = getIstParts(date)
  return `${p.hour}:${p.minute}`
}

export function parseToIsoDate(val?: Date | string | null): string {
  if (!val) {
    return formatDateIstIso(new Date())
  }

  if (val instanceof Date) {
    if (isNaN(val.getTime())) {
      return formatDateIstIso(new Date())
    }
    return formatDateIstIso(val)
  }

  const str = String(val).trim()
  if (!str) {
    return formatDateIstIso(new Date())
  }

  // Already YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return str
  }

  // ISO timestamp (YYYY-MM-DDTHH:mm:ss...)
  if (/^\d{4}-\d{2}-\d{2}T/.test(str)) {
    const parsed = new Date(str)
    if (!isNaN(parsed.getTime())) {
      return formatDateIstIso(parsed)
    }
    return str.slice(0, 10)
  }

  // DD-MM-YYYY or DD/MM/YYYY
  const dmyMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/)
  if (dmyMatch) {
    const [, d, m, y] = dmyMatch
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
  }

  // Textual dates e.g. "17 Nov 2026", "3 Nov 2026"
  const parsed = new Date(str)
  if (!isNaN(parsed.getTime())) {
    return formatDateIstIso(parsed)
  }

  return formatDateIstIso(new Date())
}

export function parseToIstTime(val?: Date | string | null): string {
  if (!val) {
    return formatTimeIstHHmm(new Date())
  }

  if (val instanceof Date) {
    if (isNaN(val.getTime())) {
      return formatTimeIstHHmm(new Date())
    }
    return formatTimeIstHHmm(val)
  }

  const str = String(val).trim()
  if (!str) {
    return formatTimeIstHHmm(new Date())
  }

  // Date-only string defaults to 09:00 IST
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return '09:00'
  }

  const parsed = new Date(str)
  if (!isNaN(parsed.getTime())) {
    return formatTimeIstHHmm(parsed)
  }

  return formatTimeIstHHmm(new Date())
}

export function formatIsoToDisplay(isoString?: string | null): string {
  if (!isoString) return ''
  const str = String(isoString).trim()
  const parts = str.split('-')
  if (parts.length === 3 && parts[0].length === 4) {
    const year = parseInt(parts[0], 10)
    const month = parseInt(parts[1], 10) - 1
    const day = parseInt(parts[2], 10)
    const d = new Date(Date.UTC(year, month, day, 12, 0, 0))
    return d.toLocaleDateString('en-GB', {
      timeZone: BLOG_TIMEZONE,
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }
  const d = new Date(str)
  if (isNaN(d.getTime())) return str
  return d.toLocaleDateString('en-GB', {
    timeZone: BLOG_TIMEZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatIstTimeDisplay(val?: Date | string | null): string {
  if (!val) return ''
  const date = val instanceof Date ? val : new Date(String(val).trim())
  if (isNaN(date.getTime())) return ''
  const formatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: BLOG_TIMEZONE,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
    .format(date)
    .replace(/\b(am|pm)\b/gi, (m) => m.toUpperCase())
  return `${formatted} IST`
}

export function formatIstDateTimeDisplay(val?: Date | string | null): string {
  if (!val) return ''
  const date = val instanceof Date ? val : new Date(String(val).trim())
  if (isNaN(date.getTime())) return ''
  const dateStr = formatIsoToDisplay(parseToIsoDate(date))
  const timeStr = formatIstTimeDisplay(date)
  return timeStr ? `${dateStr}, ${timeStr}` : dateStr
}

export function isoDateToDbDate(isoDateStr?: string | null): Date {
  if (!isoDateStr) return new Date()
  const str = String(isoDateStr).trim()
  const todayIso = parseToIsoDate(new Date())
  // If the publish date is today, use the current timestamp
  if (str === todayIso) {
    return new Date()
  }
  const parts = str.split('-')
  if (parts.length === 3 && parts[0].length === 4) {
    const year = parseInt(parts[0], 10)
    const month = parseInt(parts[1], 10) - 1
    const day = parseInt(parts[2], 10)
    // 12:00:00 UTC prevents timezone flips anywhere on earth
    return new Date(Date.UTC(year, month, day, 12, 0, 0))
  }
  const d = new Date(str)
  return isNaN(d.getTime()) ? new Date() : d
}

export function isoDateAndTimeToDbDate(
  isoDateStr?: string | null,
  timeIstStr?: string | null
): Date {
  const dateStr = (isoDateStr || '').trim()
  const timeStr = (timeIstStr || '').trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr) && /^([01]\d|2[0-3]):([0-5]\d)$/.test(timeStr)) {
    const d = new Date(`${dateStr}T${timeStr}:00+05:30`)
    if (!isNaN(d.getTime())) {
      return d
    }
  }
  return isoDateToDbDate(isoDateStr)
}

export function isFutureIstDateTime(
  isoDateStr?: string | null,
  timeIstStr?: string | null,
  nowMs = Date.now()
): boolean {
  return isoDateAndTimeToDbDate(isoDateStr, timeIstStr).getTime() > nowMs
}

/**
 * Evaluates whether a blog post should be treated/badged as "Scheduled".
 * An article is scheduled if:
 * 1. Its status is explicitly 'scheduled', OR
 * 2. It is not draft/archived/trash, and its publish timestamp/date is strictly in the future.
 */
export function isBlogScheduled(
  status?: string | null,
  publishedAt?: Date | string | null,
  publishedTimeIst?: string | null,
  nowMs = Date.now()
): boolean {
  if (status === 'draft' || status === 'archived' || status === 'trash') return false
  if (status === 'scheduled') return true
  if (!publishedAt) return false

  if (publishedAt instanceof Date) {
    return !isNaN(publishedAt.getTime()) && publishedAt.getTime() > nowMs
  }

  const str = String(publishedAt).trim()
  if (/^\d{4}-\d{2}-\d{2}T/.test(str)) {
    const d = new Date(str)
    return !isNaN(d.getTime()) && d.getTime() > nowMs
  }

  if (
    /^\d{4}-\d{2}-\d{2}$/.test(str) &&
    publishedTimeIst &&
    /^([01]\d|2[0-3]):([0-5]\d)$/.test(publishedTimeIst.trim())
  ) {
    return isoDateAndTimeToDbDate(str, publishedTimeIst).getTime() > nowMs
  }

  const publishIso = parseToIsoDate(str)
  const todayIso = parseToIsoDate(new Date(nowMs))
  return publishIso > todayIso
}
