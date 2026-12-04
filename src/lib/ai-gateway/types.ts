/**
 * Studio Incubator — AI Gateway & MCP Architecture Types
 * Aligns with modular blog architecture, granular permission scopes, and future modules.
 */

// 1. All Permission Scopes for AI Agents
export type AiBlogScope =
  | 'blogs:read'
  | 'blogs:create'
  | 'blogs:update'
  | 'blogs:publish'
  | 'blogs:schedule'
  | 'blogs:delete'

export type AiMediaScope = 'media:read' | 'media:upload'

export type AiComponentScope =
  | 'components:read'
  | 'components:write'
  | 'components:delete'

export type AiTaxonomyScope =
  | 'categories:read'
  | 'categories:write'
  | 'categories:delete'

export type AiDocumentScope =
  | 'documents:read'
  | 'documents:create_link'
  | 'documents:dispatch'

export type AiStudentScope = 'students:read'

export type AiFormScope = 'forms:read'

export type AiSessionScope = 'sessions:read'

// Future Extension Scopes (Full AI SEO Suite, AI Comments & Moderation, SIA Assistant)
export type AiFutureScope =
  | 'seo:read'
  | 'seo:write'
  | 'comments:moderate'
  | 'assistant:manage'

export type AiGatewayScope =
  | AiBlogScope
  | AiMediaScope
  | AiComponentScope
  | AiTaxonomyScope
  | AiDocumentScope
  | AiStudentScope
  | AiFormScope
  | AiSessionScope
  | AiFutureScope

export const ALL_AI_SCOPES: { id: AiGatewayScope; label: string; group: string; description: string }[] = [
  // Blogs
  { id: 'blogs:read', label: 'Read Articles', group: 'Articles', description: 'Search and inspect blog posts and metadata' },
  { id: 'blogs:create', label: 'Create Drafts', group: 'Articles', description: 'Create new articles in draft status' },
  { id: 'blogs:update', label: 'Update Articles', group: 'Articles', description: 'Modify content, FAQs, SEO, and metadata' },
  { id: 'blogs:publish', label: 'Publish Live', group: 'Articles', description: 'Publish articles directly to live website' },
  { id: 'blogs:schedule', label: 'Schedule Articles', group: 'Articles', description: 'Set scheduled publication dates for articles' },
  { id: 'blogs:delete', label: 'Delete Articles', group: 'Articles', description: 'Delete or archive blog articles' },

  // Components
  { id: 'components:read', label: 'Read Components', group: 'Components', description: 'Inspect available shortcode blocks and schemas' },
  { id: 'components:write', label: 'Create/Edit Components', group: 'Components', description: 'Create and update reusable content blocks' },
  { id: 'components:delete', label: 'Delete Components', group: 'Components', description: 'Delete unused reusable components' },

  // Media
  { id: 'media:read', label: 'Search Media Library', group: 'Media', description: 'Browse approved studio assets and photos' },
  { id: 'media:upload', label: 'Upload Media via URL', group: 'Media', description: 'Ingest and WebP-optimize images from external URLs' },

  // Categories & Taxonomy
  { id: 'categories:read', label: 'Read Categories & Tags', group: 'Taxonomy', description: 'List blog categories and existing tags' },
  { id: 'categories:write', label: 'Create/Edit Categories', group: 'Taxonomy', description: 'Create and edit blog categories' },
  { id: 'categories:delete', label: 'Delete Categories', group: 'Taxonomy', description: 'Delete blog categories' },

  // Downloadable Documents & Candidate Links
  { id: 'documents:read', label: 'Read Documents & Links', group: 'Documents', description: 'Query downloadable documents, tokens, and candidate request status' },
  { id: 'documents:create_link', label: 'Issue Expiring Links', group: 'Documents', description: 'Generate unique cryptographic 7-day download & view links' },
  { id: 'documents:dispatch', label: 'Dispatch PDF Links', group: 'Documents', description: 'Trigger document email/WhatsApp dispatches and external automations' },

  // Admissions & Student Dossiers
  { id: 'students:read', label: 'Read Student Dossiers', group: 'Students', description: 'Query full student profiles, assessments, credits, fees, gates, and journey status' },

  // Website Forms & Leads
  { id: 'forms:read', label: 'Read Forms & Submissions', group: 'Forms', description: 'Query website form submissions, leads, and nested forms data' },

  // Saturday Readiness Sessions
  { id: 'sessions:read', label: 'Read Sessions & Bookings', group: 'Sessions', description: 'Query Saturday readiness sessions, seat capacities, and attendee bookings' },

  // AI SEO Suite
  { id: 'seo:read', label: 'Read SEO Audits & Schemas', group: 'AI SEO Suite', description: 'Inspect SEO health scores, JSON-LD schemas, and SERP rankings' },
  { id: 'seo:write', label: 'Autonomous Schema & Meta Generator', group: 'AI SEO Suite', description: 'Auto-generate schema.org JSON-LD, optimize meta snippets, and audit routes' },

  // Upcoming Modules
  { id: 'comments:moderate', label: 'Moderate Comments (Preview)', group: 'Upcoming Modules', description: 'AI spam filtering and automated community replies' },
  { id: 'assistant:manage', label: 'SIA Knowledge Base (Preview)', group: 'Upcoming Modules', description: 'Sync curriculum & admissions content with student assistant SIA' },
]

// 2. Standardized AI Response Envelopes (Self-Healing Protocol)
export interface AiSuccessEnvelope<T = any> {
  success: true
  code: string
  message: string
  data: T
}

export interface AiErrorEnvelope {
  success: false
  code: string
  issue: string
  blockedScope?: string
  resolution: string
  details?: Record<string, any>
}

export type AiResponse<T = any> = AiSuccessEnvelope<T> | AiErrorEnvelope

// 3. Blog Mutation Payload Contract
export interface CreateBlogAiInput {
  title: string
  slug?: string
  categorySlug?: string
  status?: 'draft' | 'published' | 'scheduled'
  scheduledAt?: string // ISO-8601 string
  inShortText: string
  contentMarkdown: string
  featuredImage?: string
  featuredImageAlt?: string
  showFeaturedImageOnPage?: boolean
  showPreTextOnPage?: boolean
  showInShortOnPage?: boolean
  faqs?: Array<{ question: string; answer: string }>
  tags?: string[]
  metaTitle?: string
  metaDescription?: string
  authorName?: string
  authorRole?: string
  authorBio?: string
  authorUserId?: number
  authorAvatarText?: string
  authorAvatarImage?: string
}

export interface UpdateBlogAiInput extends Partial<CreateBlogAiInput> {
  id?: number
  uuid?: string
  slug?: string
}

// 4. Component Mutation Payload Contract
export interface CreateComponentAiInput {
  slug: string
  name: string
  category?: 'CTA' | 'Summary' | 'Admissions' | 'Testimonial' | 'Media' | 'Custom HTML'
  blockMode?: 'global_synced' | 'local_template'
  componentType?: 'callout' | 'takeaways' | 'quote' | 'stat_grid' | 'custom_html' | 'video'
  description?: string
  props?: Record<string, any>
  contentBody?: string
}

// 5. Taxonomy Mutation Payload Contract
export interface CreateCategoryAiInput {
  name: string
  slug?: string
  description?: string
  parentId?: number
  displayOrder?: number
}

// 6. Pluggable Future Module Interface (Architectural Hook)
export interface AiGatewayModule {
  id: string
  name: string
  version: string
  status: 'active' | 'beta' | 'future_planned'
  description: string
  scopes: AiGatewayScope[]
  // Lifecycle hook for registering MCP tools dynamically
  registerTools?: () => Array<{
    name: string
    description: string
    inputSchema: Record<string, any>
  }>
}
