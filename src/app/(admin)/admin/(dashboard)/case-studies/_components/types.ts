import type {
  CaseStudyCategorySummary,
  CaseStudyWithCategories,
} from '@/lib/case-studies/queries'

export type { CaseStudyCategorySummary, CaseStudyWithCategories }

export type CaseStudyStatus = 'draft' | 'published' | 'archived'
export type CaseStudyWorkType = 'commissioned' | 'concept'
export type CaseStudiesTab = 'pages' | 'categories'

export const STATUS_OPTIONS: Array<{ value: CaseStudyStatus; label: string; dotColor: string }> = [
  { value: 'draft', label: 'Draft', dotColor: 'bg-amber-500' },
  { value: 'published', label: 'Published', dotColor: 'bg-emerald-500' },
  { value: 'archived', label: 'Archived', dotColor: 'bg-slate-400' },
]

export const WORK_TYPE_OPTIONS: Array<{ value: CaseStudyWorkType; label: string }> = [
  { value: 'commissioned', label: 'Commissioned Work' },
  { value: 'concept', label: 'Self-Initiated Concept' },
]
