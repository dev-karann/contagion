import { logger, serializeError } from '@/lib/logger'
import { encodeStorageKeyForUrl } from '@/lib/mediaUtils'

export interface CloudflarePurgeCredentials {
  zoneId?: string | null
  apiToken?: string | null
}

/**
 * Resolves Zone ID and API Token from passed credentials or process env fallback.
 */
export function resolveCloudflareCreds(creds?: CloudflarePurgeCredentials) {
  const zoneId = creds?.zoneId?.trim() || process.env.CLOUDFLARE_ZONE_ID?.trim() || ''
  const apiToken = creds?.apiToken?.trim() || process.env.CLOUDFLARE_API_TOKEN?.trim() || ''
  return { zoneId, apiToken }
}

/**
 * Checks whether both Cloudflare Zone ID and Cache Purge API Token are available.
 */
export function hasCloudflarePurgeCredentials(creds?: CloudflarePurgeCredentials): boolean {
  const { zoneId, apiToken } = resolveCloudflareCreds(creds)
  return Boolean(zoneId && apiToken)
}

function normalizeOriginBase(domain?: string | null): string | null {
  const raw = domain?.trim().replace(/\/+$/, '')
  if (!raw) return null
  return raw.startsWith('http://') || raw.startsWith('https://') ? raw : `https://${raw}`
}

/**
 * Collects unique public HTTP(S) delivery URLs for an R2 asset so Cloudflare edge cache is purged cleanly.
 */
export function buildR2DeliveryUrls(
  publicUrl?: string | null,
  key?: string | null,
  customDomain?: string | null,
  publicEdgeUrl?: string | null
): string[] {
  const urls = new Set<string>()
  const cleanPub = publicUrl?.split('?')[0]?.trim()
  if (cleanPub && (cleanPub.startsWith('http://') || cleanPub.startsWith('https://'))) {
    urls.add(cleanPub)
  }

  const encodedKey = key ? encodeStorageKeyForUrl(key) : ''
  if (encodedKey) {
    const customBase = normalizeOriginBase(customDomain)
    if (customBase) {
      urls.add(`${customBase}/${encodedKey}`)
    }

    const edgeBase = normalizeOriginBase(publicEdgeUrl)
    if (edgeBase) {
      urls.add(`${edgeBase}/${encodedKey}`)
    }
  }

  return Array.from(urls)
}

/**
 * Purges specific file URLs from Cloudflare CDN edge cache (max 30 URLs per API request).
 * Non-fatal when credentials are not configured.
 */
export async function purgeCloudflareCacheUrls(
  urls: string[],
  creds?: CloudflarePurgeCredentials
): Promise<{ purged: boolean; count: number; error?: string }> {
  const { zoneId, apiToken } = resolveCloudflareCreds(creds)
  const validUrls = Array.from(
    new Set(
      urls
        .map((u) => u.trim())
        .filter((u) => u.startsWith('http://') || u.startsWith('https://'))
    )
  )

  if (!zoneId || !apiToken || validUrls.length === 0) {
    logger.warn('cloudflare.purge', 'Skipped Cloudflare cache purge (missing credentials or URLs)', {
      hasZoneId: Boolean(zoneId),
      hasApiToken: Boolean(apiToken),
      urlCount: validUrls.length,
    })
    return { purged: false, count: 0 }
  }

  try {
    let purgedCount = 0
    for (let i = 0; i < validUrls.length; i += 30) {
      const chunk = validUrls.slice(i, i + 30)
      const res = await fetch(
        `https://api.cloudflare.com/client/v4/zones/${encodeURIComponent(zoneId)}/purge_cache`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ files: chunk }),
        }
      )

      const data = await res.json().catch(() => ({} as Record<string, unknown>))
      if (!res.ok || data?.success === false) {
        const errArr = Array.isArray(data?.errors) ? data.errors : []
        const firstMsg =
          (errArr[0] as { message?: string } | undefined)?.message ||
          `HTTP ${res.status}`
        logger.warn('cloudflare.purge', 'Cloudflare cache purge failed', {
          zoneId,
          urls: chunk,
          status: res.status,
          error: firstMsg,
        })
        return { purged: purgedCount > 0, count: purgedCount, error: firstMsg }
      }

      purgedCount += chunk.length
    }

    logger.info('cloudflare.purge', 'Purged Cloudflare edge cache URLs', {
      zoneId,
      count: purgedCount,
      urls: validUrls,
    })
    return { purged: true, count: purgedCount }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Cloudflare cache purge failed'
    logger.warn('cloudflare.purge', 'Cloudflare cache purge request threw', {
      zoneId,
      urls: validUrls,
      error: serializeError(err),
    })
    return { purged: false, count: 0, error: msg }
  }
}

/**
 * Verifies Cloudflare Zone ID and API Token connectivity against Cloudflare Zones API.
 */
export async function testCloudflareZoneToken(
  creds?: CloudflarePurgeCredentials
): Promise<{ success: boolean; message: string; zoneName?: string }> {
  const { zoneId, apiToken } = resolveCloudflareCreds(creds)
  if (!zoneId || !apiToken) {
    return {
      success: false,
      message: 'Please provide both Cloudflare Zone ID and Cache Purge API Token.',
    }
  }

  try {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/zones/${encodeURIComponent(zoneId)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
      }
    )

    const data = await res.json().catch(() => ({} as Record<string, unknown>))
    if (!res.ok || data?.success === false) {
      const errArr = Array.isArray(data?.errors) ? data.errors : []
      const firstMsg =
        (errArr[0] as { message?: string } | undefined)?.message ||
        `HTTP ${res.status}`
      return {
        success: false,
        message: `Cloudflare Zone verification failed: ${firstMsg}`,
      }
    }

    const zoneName = (data?.result as { name?: string } | undefined)?.name
    return {
      success: true,
      zoneName,
      message: zoneName
        ? `Verified Cloudflare zone "${zoneName}" (${zoneId}). Auto-purge is ready!`
        : `Verified Cloudflare Zone ID (${zoneId}). Auto-purge is ready!`,
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Network error'
    return {
      success: false,
      message: `Cloudflare API check failed: ${msg}`,
    }
  }
}
