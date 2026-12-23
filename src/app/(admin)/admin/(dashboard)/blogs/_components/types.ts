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

export {
  parseToIsoDate,
  parseToIstTime,
  formatIsoToDisplay,
  formatIstTimeDisplay,
  formatIstDateTimeDisplay,
  isoDateToDbDate,
  isoDateAndTimeToDbDate,
  isFutureIstDateTime,
  isBlogScheduled,
} from '@/lib/blog/blogScheduleUtils'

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
