/**
 * Extensible Post Types & SEO Scope Architecture for Studio Incubator
 * Enables scoping schemas, scripts, and audits to:
 * 1. Global (Sitewide)
 * 2. Specific Post Type Collections (/blog/*, /case-studies/*, etc.)
 * 3. Individual Pages & Posts
 */

export interface PostTypeDefinition {
  id: string
  label: string
  singularLabel: string
  prefix: string
  hasCollectionScope: boolean
  collectionScopeId: string
  collectionRoutePattern: string
  defaultSchemaType: string
  badgeVariant?: 'yellow' | 'neutral' | 'blue' | 'purple'
}

/**
 * Registry of all content types in the CMS.
 * When a new post type is added in the future (e.g., 'case_study', 'event'),
 * simply add one entry here to automatically enable it in Schema Studio,
 * Script Injectors, and Scope dropdowns across the application.
 */
export const POST_TYPES: PostTypeDefinition[] = [
  {
    id: 'page',
    label: 'Core Site Pages',
    singularLabel: 'Page',
    prefix: '/',
    hasCollectionScope: false,
    collectionScopeId: 'collection_page',
    collectionRoutePattern: '/*',
    defaultSchemaType: 'WebPage',
    badgeVariant: 'neutral',
  },
  {
    id: 'blog',
    label: 'Blog & Articles',
    singularLabel: 'Blog Post',
    prefix: '/blog',
    hasCollectionScope: true,
    collectionScopeId: 'collection_blog',
    collectionRoutePattern: '/blog/*',
    defaultSchemaType: 'Article',
    badgeVariant: 'yellow',
  },
  {
    id: 'case_study',
    label: 'Case Studies',
    singularLabel: 'Case Study',
    prefix: '/case-study',
    hasCollectionScope: true,
    collectionScopeId: 'collection_case_study',
    collectionRoutePattern: '/case-study/*',
    defaultSchemaType: 'Article',
    badgeVariant: 'blue',
  },
]

export interface ScopeOption {
  value: string
  label: string
  description: string
  badge?: string
  defaultRoutePath: string
}

/**
 * Returns available scope options for schema & script dropdowns
 */
export function getAllScopeOptions(): ScopeOption[] {
  const options: ScopeOption[] = [
    {
      value: 'page',
      label: 'Single Route (Specific Page / Post)',
      description: 'Attached to one exact URL path (e.g. /ai-programme or /blog/my-post)',
      defaultRoutePath: '/',
    },
    {
      value: 'global',
      label: 'Global (Sitewide)',
      description: 'Injected sitewide on every single page and route',
      badge: 'All Pages',
      defaultRoutePath: '*',
    },
  ]

  // Add all post types that support collection-wide scoping
  POST_TYPES.filter((pt) => pt.hasCollectionScope).forEach((pt) => {
    options.push({
      value: pt.collectionScopeId,
      label: `All ${pt.label} (${pt.collectionRoutePattern})`,
      description: `Injected across all current & future published ${pt.label.toLowerCase()}`,
      badge: pt.singularLabel,
      defaultRoutePath: pt.collectionRoutePattern,
    })
  })

  return options
}

/**
 * Evaluates whether a schema or script applies to the given currentPath.
 * Handles:
 * - scope: 'global' or routePattern: '*'
 * - Wildcard patterns: '/blog/*' matches '/blog' and any subpath like '/blog/what-is-agentic-ai'
 * - Exact path match: routePattern === currentPath
 */
export function matchesRouteScope(
  routePattern: string | null | undefined,
  scope: string | null | undefined,
  currentPath: string
): boolean {
  if (!currentPath) return false
  if (scope === 'global' || routePattern === '*') return true

  const normalizedCurrent = currentPath === '/' ? '/' : currentPath.replace(/\/+$/, '')

  // Wildcard collection matching (e.g. '/blog/*', '/post/*', or '/case-studies/*')
  if (routePattern && routePattern.endsWith('/*')) {
    const basePrefix = routePattern.slice(0, -2)
    if (
      basePrefix === '/blog' &&
      (normalizedCurrent === '/post' || normalizedCurrent.startsWith('/post/'))
    ) {
      return true
    }
    if (
      basePrefix === '/case-study' &&
      (normalizedCurrent === '/case-studies' || normalizedCurrent.startsWith('/case-studies/'))
    ) {
      return true
    }
    return normalizedCurrent === basePrefix || normalizedCurrent.startsWith(`${basePrefix}/`)
  }

  // Exact path match
  if (routePattern) {
    const normalizedPattern = routePattern === '/' ? '/' : routePattern.replace(/\/+$/, '')
    return normalizedPattern === normalizedCurrent
  }

  return false
}

/**
 * Helper to compute deterministic target URL for schema preview & Google Rich Results testing
 */
export function getTargetPreviewUrl(
  scope: string,
  routePath: string,
  sampleBlogPath?: string
): string {
  const base = 'https://www.studioincubator.com'
  if (scope === 'global' || routePath === '*') return base

  if (routePath.endsWith('/*')) {
    const prefix = routePath.slice(0, -2)
    if (prefix === '/blog' && sampleBlogPath) {
      const cleanPath = sampleBlogPath.startsWith('/') ? sampleBlogPath : `/${sampleBlogPath}`
      return `${base}${cleanPath}`
    }
    return `${base}${prefix}`
  }

  return `${base}${routePath.startsWith('/') ? routePath : `/${routePath}`}`
}
