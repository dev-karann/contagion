export interface AeoPageAudit {
  routePath: string
  pageName: string
  category: string
  score: number
  hasDirectAnswer: boolean
  hasKeyTakeaways: boolean
  faqCount: number
  hasComparisonTable: boolean
  hasAnswerableHeading: boolean
  hasProgrammeCta: boolean
  wordCount: number
  keyQueries: string[]
}

export interface AeoOverview {
  averageScore: number
  totalAudited: number
  directAnswerCoveragePct: number
  faqCoveragePct: number
  llmsTxtSynced: boolean
  aiBotPolicies: Record<string, 'allow' | 'disallow'>
  pages: AeoPageAudit[]
}

export interface SchemaSyncItem {
  id?: number
  routePath: string
  title: string
  category: string
  existingSchemas: string[]
  recommendedSchemas: string[]
  status: 'synced' | 'missing' | 'partial'
  schemaCount: number
  latestSchemaId?: number
}

export interface InternalLinkOpportunity {
  id: string
  sourceSlug: string
  sourceTitle: string
  targetTitle: string
  targetUrl: string
  recommendedAnchorText: string
  reason: string
  opportunityType: 'programme_cta' | 'cross_article' | 'session_booking'
  alreadyLinked: boolean
}

export interface MetaAuditItem {
  routePath: string
  title: string
  category: string
  metaTitle: string
  metaTitleLength: number
  metaTitleStatus: 'optimal' | 'too_short' | 'too_long' | 'missing'
  metaDescription: string
  metaDescriptionLength: number
  metaDescStatus: 'optimal' | 'too_short' | 'too_long' | 'missing'
  ogImage: string | null
  suggestedTitle?: string
  suggestedDescription?: string
}

export interface AiSeoOverviewPayload {
  siteUrl: string
  autonomousSeoEnabled: boolean
  aeo: AeoOverview
  schemas: SchemaSyncItem[]
  internalLinks: InternalLinkOpportunity[]
  metaAudit: MetaAuditItem[]
  stats: {
    totalArticles: number
    totalCorePages: number
    activeSchemasCount: number
    linkOpportunitiesCount: number
    metaFixesNeededCount: number
  }
}
