import { verifyAiGatewayRequest, checkMasterKillswitch } from './authMiddleware'
import { MCP_TOOLS_MANIFEST } from './mcpToolsManifest'
import type { AiApiKey, AiGatewaySetting } from '@/db/schema'
import { formatAiError } from './responseFormatter'
import { logAiAudit } from '@/lib/ai-gateway/auditService'
import {
  listBlogsForAi,
  getBlogForAi,
  createBlogForAi,
  updateBlogForAi,
  deleteBlogForAi,
  auditBlogForAi,
  updateBlogFaqsForAi,
  regenerateSectionForAi,
} from './services/blogService'
import {
  listComponentsForAi,
  getComponentForAi,
  createComponentForAi,
  updateComponentForAi,
  deleteComponentForAi,
} from './services/componentService'
import {
  listCategoriesForAi,
  createCategoryForAi,
  updateCategoryForAi,
  deleteCategoryForAi,
  listTagsForAi,
  createTagForAi,
  updateTagForAi,
  deleteTagForAi,
} from './services/taxonomyService'
import { searchMediaForAi, uploadMediaFromUrl } from '@/lib/ai-gateway/services/mediaService'
import { computeAiSeoOverview, runBatchSyncBlogSchemas } from './services/seoService'
import { getEditorialBlogVariablesAction } from '@/app/(admin)/_actions/blogVariableActions'
import type { AiGatewayScope, AiResponse } from './types'

export function getRequiredScopeForTool(name: string, args: Record<string, any>): AiGatewayScope {
  switch (name) {
    case 'list_blogs':
    case 'get_blog':
    case 'audit_blog':
      return 'blogs:read'
    case 'create_blog':
      if (args.status === 'published') return 'blogs:publish'
      if (args.status === 'scheduled') return 'blogs:schedule'
      return 'blogs:create'
    case 'update_blog':
    case 'update_blog_faqs':
    case 'regenerate_blog_section':
      if (args.status === 'published') return 'blogs:publish'
      return 'blogs:update'
    case 'publish_blog':
      return 'blogs:publish'
    case 'schedule_blog':
      return 'blogs:schedule'
    case 'delete_blog':
      return 'blogs:delete'
    case 'list_components':
    case 'get_component':
      return 'components:read'
    case 'create_component':
    case 'update_component':
      return 'components:write'
    case 'delete_component':
      return 'components:delete'
    case 'search_media':
      return 'media:read'
    case 'upload_media_from_url':
      return 'media:upload'
    case 'list_categories':
    case 'list_tags':
      return 'categories:read'
    case 'list_variables':
      return 'blogs:read'
    case 'create_category':
    case 'update_category':
    case 'create_tag':
    case 'update_tag':
      return 'categories:write'
    case 'delete_category':
    case 'delete_tag':
      return 'categories:delete'
    case 'audit_seo_health':
    case 'recommend_internal_links':
      return 'seo:read'
    case 'batch_sync_blog_schemas':
      return 'seo:write'
    default:
      return 'blogs:read'
  }
}

export function filterPermittedMcpTools(
  apiKey: AiApiKey,
  settings: AiGatewaySetting
) {
  const grantedScopes = new Set(apiKey.scopes || [])
  return MCP_TOOLS_MANIFEST.filter((tool) => {
    const scope = getRequiredScopeForTool(tool.name, {})
    if (!grantedScopes.has(scope)) return false
    return checkMasterKillswitch(scope, settings) === null
  })
}

export async function executeMcpTool(
  toolName: string,
  args: Record<string, any>,
  req: Request
): Promise<AiResponse> {
  const requiredScope = getRequiredScopeForTool(toolName, args)
  const auth = await verifyAiGatewayRequest(req, requiredScope)

  if (!auth.authenticated) {
    await logAiAudit({
      apiKeyId: null,
      action: `mcp:${toolName}`,
      status: 'denied',
      endpoint: '/api/mcp',
      details: { toolName, error: auth.error },
    })
    return auth.error
  }

  const { apiKey, settings } = auth

  let result: AiResponse

  try {
    switch (toolName) {
      // --- BLOGS ---
      case 'list_blogs':
        result = await listBlogsForAi(args)
        break

      case 'get_blog':
        result = await getBlogForAi(args)
        break

      case 'create_blog':
        result = await createBlogForAi(args as any, apiKey.id, settings)
        break

      case 'update_blog':
        result = await updateBlogForAi(args, args as any, settings)
        break

      case 'publish_blog':
        result = await updateBlogForAi(args, { status: 'published' }, settings)
        break

      case 'schedule_blog':
        result = await updateBlogForAi(
          args,
          {
            status: 'scheduled',
            scheduledAt: args.scheduledAt,
            publishedAt: args.publishedAt,
          },
          settings
        )
        break

      case 'delete_blog':
        result = await deleteBlogForAi(args)
        break

      case 'audit_blog':
        result = await auditBlogForAi(args)
        break

      case 'update_blog_faqs':
        result = await updateBlogFaqsForAi(args, args.faqs)
        break

      case 'regenerate_blog_section':
        result = await regenerateSectionForAi(args, args.sectionHeading, args.newSectionMarkdown)
        break

      // --- COMPONENTS ---
      case 'list_components':
        result = await listComponentsForAi()
        break

      case 'get_component':
        result = await getComponentForAi(args.slug)
        break

      case 'create_component':
        result = await createComponentForAi(args as any)
        break

      case 'update_component':
        result = await updateComponentForAi(args.slug, args)
        break

      case 'delete_component':
        result = await deleteComponentForAi(args.slug)
        break

      // --- MEDIA ---
      case 'search_media': {
        const mediaRes = await searchMediaForAi(args.query, args.folderSlug)
        result = mediaRes.success
          ? { success: true, code: 'MEDIA_FOUND', message: `Found ${mediaRes.data.length} assets.`, data: mediaRes.data }
          : formatAiError({ code: 'MEDIA_ERROR', issue: mediaRes.error || 'Failed to search media.', resolution: 'Try another query.' })
        break
      }

      case 'upload_media_from_url': {
        const uploadRes = await uploadMediaFromUrl(args as any)
        result = uploadRes.success
          ? { success: true, code: 'MEDIA_UPLOADED', message: `Image uploaded as ${uploadRes.filename}`, data: uploadRes }
          : formatAiError({ code: 'UPLOAD_FAILED', issue: uploadRes.error || 'Upload failed.', resolution: 'Verify URL is accessible.' })
        break
      }

      // --- TAXONOMY ---
      case 'list_categories':
        result = await listCategoriesForAi()
        break

      case 'create_category':
        result = await createCategoryForAi(args as any)
        break

      case 'update_category':
        result = await updateCategoryForAi(args.slug, args)
        break

      case 'delete_category':
        result = await deleteCategoryForAi(args.slug)
        break

      case 'list_tags':
        result = await listTagsForAi()
        break

      case 'create_tag':
        result = await createTagForAi(args as any)
        break

      case 'update_tag':
        result = await updateTagForAi(args.slug, args)
        break

      case 'delete_tag':
        result = await deleteTagForAi(args.slug, args.reassignToSlug)
        break

      case 'list_variables': {
        const varRes = await getEditorialBlogVariablesAction()
        result = {
          success: true,
          code: 'VARIABLES_LISTED',
          message: `Retrieved ${varRes.variables.length} curated editorial global variables.`,
          data: {
            variables: varRes.variables,
          },
        }
        break
      }

      // --- SEO & SCHEMAS ---
      case 'audit_seo_health': {
        const seoRes = await computeAiSeoOverview()
        result = seoRes.success
          ? { success: true, code: 'SEO_AUDITED', message: 'SEO health and AEO readiness audit completed.', data: seoRes.data }
          : formatAiError({ code: 'SEO_AUDIT_FAILED', issue: seoRes.error || 'Failed to audit SEO.', resolution: 'Retry request.' })
        break
      }

      case 'batch_sync_blog_schemas': {
        const batchRes = await runBatchSyncBlogSchemas()
        result = batchRes.success
          ? { success: true, code: 'SCHEMAS_SYNCED', message: `Article & FAQ schemas synced. Created: ${batchRes.createdCount}, Updated: ${batchRes.updatedCount}`, data: batchRes }
          : formatAiError({ code: 'SCHEMA_SYNC_FAILED', issue: batchRes.error || 'Schema sync failed.', resolution: 'Verify database connection.' })
        break
      }

      case 'recommend_internal_links': {
        const linksRes = await computeAiSeoOverview()
        result = linksRes.success
          ? { success: true, code: 'LINKS_RECOMMENDED', message: `Found ${linksRes.data?.internalLinks?.length || 0} contextual link opportunities.`, data: linksRes.data?.internalLinks }
          : formatAiError({ code: 'LINK_AUDIT_FAILED', issue: linksRes.error || 'Failed to scan links.', resolution: 'Retry request.' })
        break
      }

      default:
        result = formatAiError({
          code: 'UNKNOWN_TOOL',
          issue: `No MCP tool registered with name '${toolName}'.`,
          resolution: 'Call tools/list to see all available tools.',
        })
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    result = formatAiError({
      code: 'TOOL_EXECUTION_EXCEPTION',
      issue: `Unexpected failure while executing tool '${toolName}': ${msg}`,
      resolution: 'Check parameters and retry.',
    })
  }

  // Record audit log
  await logAiAudit({
    apiKeyId: apiKey.id,
    action: `mcp:${toolName}`,
    status: result.success ? 'success' : 'error',
    endpoint: '/api/mcp',
    details: {
      toolName,
      code: result.code,
      success: result.success,
    },
  })

  return result
}
