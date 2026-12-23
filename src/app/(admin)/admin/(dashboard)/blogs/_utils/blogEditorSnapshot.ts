import { FaqItem } from '../_components/types'

export interface BlogEditorStateSnapshot {
  title: string
  slug: string
  categorySlug: string
  tags: string[]
  contentMarkdown: string
  preText: string
  inShortLabel: string
  inShortText: string
  authorName: string
  authorRole: string
  authorBio: string
  authorUserId: number | null
  featuredImage: string
  featuredImageAlt: string
  showFeaturedImageOnPage?: boolean
  showPreTextOnPage?: boolean
  showInShortOnPage?: boolean
  faqs: FaqItem[]
  faqTitle?: string
  metaTitle: string
  metaDescription: string
  keywords: string
  status: 'draft' | 'published' | 'scheduled'
  sidebarCohortOverride?: any
  updatedDateText?: string
  publishedDateIso?: string
  publishedTimeIst?: string
}

/**
 * Computes a standardized, deterministic JSON snapshot of the blog editor state.
 * Used for accurate dirty checking and baseline change detection.
 */
export function computeEditorSnapshot(state: Partial<BlogEditorStateSnapshot>): string {
  return JSON.stringify({
    title: state.title || '',
    slug: state.slug || '',
    categorySlug: state.categorySlug || 'agentic-ai',
    tags: Array.isArray(state.tags) ? state.tags : [],
    contentMarkdown: state.contentMarkdown || '',
    preText: state.preText || '',
    inShortLabel: state.inShortLabel || '',
    inShortText: state.inShortText || '',
    authorName: state.authorName || '',
    authorRole: state.authorRole || '',
    authorBio: state.authorBio || '',
    authorUserId: state.authorUserId ?? null,
    featuredImage: state.featuredImage || '',
    featuredImageAlt: state.featuredImageAlt || '',
    showFeaturedImageOnPage: state.showFeaturedImageOnPage ?? true,
    showPreTextOnPage: state.showPreTextOnPage ?? true,
    showInShortOnPage: state.showInShortOnPage ?? true,
    faqs: Array.isArray(state.faqs) ? state.faqs : [],
    faqTitle: state.faqTitle || '',
    metaTitle: state.metaTitle || '',
    metaDescription: state.metaDescription || '',
    keywords: state.keywords || '',
    status: state.status || 'draft',
    sidebarCohortOverride: state.sidebarCohortOverride || {},
    updatedDateText: state.updatedDateText || '',
    publishedDateIso: state.publishedDateIso || '',
    publishedTimeIst: state.publishedTimeIst || '',
  })
}
