import { type BlogPost, type BlogCategory, type ContentBlock } from '@/db/schema'
import { type AdminUserData } from '@/app/(admin)/admin/_actions/userActions'

export type BlogEditorTab = 'content' | 'meta' | 'images' | 'faqs' | 'seo'

export interface FaqItem {
  id: string
  question: string
  answer: string
}

export interface BlogEditorClientProps {
  initialPost?: BlogPost | null
  categories: BlogCategory[]
  contentBlocks?: ContentBlock[]
  authors?: AdminUserData[]
  currentUserId?: number
  activeCohort?: any
}

export function calculateReadingTime(markdown: string): string {
  if (!markdown) return '1 min read'
  const clean = markdown
    .replace(/\[\[block:[\s\S]*?\]\]/g, '')
    .replace(/\[\[\/block\]\]/g, '')
    .replace(/:::[\s\S]*?:::/g, '')
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .replace(/[#*_`]/g, '')
    .trim()
  const words = clean.split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.ceil(words / 200))
  return `${minutes} min read`
}

export function parseToIsoDate(val?: Date | string | null): string {
  if (!val) {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  }

  if (val instanceof Date) {
    if (isNaN(val.getTime())) {
      const now = new Date()
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    }
    return `${val.getFullYear()}-${String(val.getMonth() + 1).padStart(2, '0')}-${String(val.getDate()).padStart(2, '0')}`
  }

  const str = String(val).trim()
  if (!str) {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  }

  // Already YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return str
  }

  // ISO timestamp (YYYY-MM-DDTHH:mm:ss...)
  if (/^\d{4}-\d{2}-\d{2}T/.test(str)) {
    const parsed = new Date(str)
    if (!isNaN(parsed.getTime())) {
      return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`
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
    return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`
  }

  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function formatIsoToDisplay(isoString?: string | null): string {
  if (!isoString) return ''
  const str = String(isoString).trim()
  const parts = str.split('-')
  if (parts.length === 3 && parts[0].length === 4) {
    const year = parseInt(parts[0], 10)
    const month = parseInt(parts[1], 10) - 1
    const day = parseInt(parts[2], 10)
    const d = new Date(year, month, day)
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  }
  const d = new Date(str)
  if (isNaN(d.getTime())) return str
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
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

/**
 * Evaluates whether a blog post should be treated/badged as "Scheduled".
 * An article is only scheduled if:
 * 1. Its status is explicitly 'scheduled', OR
 * 2. It is not draft/archived, and its publish date is strictly a FUTURE calendar day (tomorrow or later).
 * Today's date is publication day and is never considered scheduled.
 */
export function isBlogScheduled(
  status?: string | null,
  publishedAt?: Date | string | null
): boolean {
  if (status === 'draft' || status === 'archived') return false
  if (status === 'scheduled') return true
  if (!publishedAt) return false

  const publishIso = parseToIsoDate(publishedAt)
  const todayIso = parseToIsoDate(new Date())

  // An article is only scheduled if its publish calendar day is in the future (tomorrow or later)
  return publishIso > todayIso
}

export const PICKER_CATEGORY_TABS = [
  'All',
  'Custom HTML',
  'CTA',
  'Quotes',
  'Metrics',
  'Notices',
  'Admissions',
  'Summary',
  'Media',
]
