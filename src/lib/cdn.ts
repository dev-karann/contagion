/**
 * CDN Asset Resolver & Storage Provider Adapter
 *
 * Dynamically resolves asset paths based on the Primary Storage Driver:
 * - When Cloud (Cloudflare R2): routes assets through https://media.studioincubator.com/...
 * - When Local: serves assets from local Next.js /public directory (/images/..., /videos/...)
 *
 * Controlled directly by the "Primary Storage Driver" toggle in Admin Settings.
 */

export interface CdnResolverOptions {
  /**
   * Explicit override for active storage driver ('r2' | 'local').
   * Defaults to window.__STORAGE_DRIVER__, NEXT_PUBLIC_STORAGE_DRIVER, or 'r2'.
   */
  driver?: 'r2' | 'local'
  /**
   * Explicit override for CDN base URL.
   * Defaults to window.__CDN_BASE__, NEXT_PUBLIC_CDN_URL, or 'https://media.studioincubator.com'.
   */
  cdnBase?: string
}

const DEFAULT_CDN_BASE = (process.env.NEXT_PUBLIC_CDN_URL || '').replace(/\/+$/, '')

const DEFAULT_DRIVER: 'r2' | 'local' =
  (process.env.NEXT_PUBLIC_STORAGE_DRIVER as 'r2' | 'local') || 'local'

const GLOBAL_CDN_KEY = '__CONTAGION_CDN_CONFIG__'

function getGlobalServerConfig(): { driver?: 'r2' | 'local'; cdnBase?: string } | null {
  return (globalThis as Record<string, unknown>)[GLOBAL_CDN_KEY] as {
    driver?: 'r2' | 'local'
    cdnBase?: string
  } | null
}

/**
 * Sync server-side layout settings to globalThis cache for consistent SSR output
 * across both RSC and Client Component SSR module graphs.
 */
export function setCdnConfig(config: { driver?: 'r2' | 'local'; cdnBase?: string }) {
  ;(globalThis as Record<string, unknown>)[GLOBAL_CDN_KEY] = config
}

/**
 * Universal asset URL resolver for Client & Server components.
 * Dynamically respects the Primary Storage Driver setting from the database.
 *
 * @example
 * cdnAsset('/images/role-7.webp')
 * // Cloud (R2): "https://media.studioincubator.com/site-assets/role-7.webp"
 * // Local:      "/images/role-7.webp"
 *
 * @example
 * cdnAsset('/videos/Studio Worries.webp')
 * // Cloud (R2): "https://media.studioincubator.com/site-assets/Studio_Worries.webp"
 * // Local:      "/videos/Studio Worries.webp"
 */
export function cdnAsset(path?: string | null, options?: CdnResolverOptions): string {
  if (!path) return ''

  // Absolute or data URLs remain untouched
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:') ||
    path.startsWith('blob:')
  ) {
    return path
  }

  let driver = options?.driver
  let cdnBase = options?.cdnBase

  // 1. Browser client runtime check (hydrated via RootLayout from live DB settings)
  if (typeof window !== 'undefined') {
    const win = window as any
    if (!driver && win.__STORAGE_DRIVER__) driver = win.__STORAGE_DRIVER__
    if (!cdnBase && win.__CDN_BASE__) cdnBase = win.__CDN_BASE__
  } else {
    const serverConfig = getGlobalServerConfig()
    if (serverConfig) {
      // 2. Server-side SSR check (synced via setCdnConfig from RootLayout)
      if (!driver && serverConfig.driver) driver = serverConfig.driver
      if (!cdnBase && serverConfig.cdnBase) cdnBase = serverConfig.cdnBase
    }
  }

  driver = driver || DEFAULT_DRIVER
  cdnBase = (cdnBase || DEFAULT_CDN_BASE).replace(/\/+$/, '')
  if (driver === 'local' || !cdnBase) {
    return path.startsWith('/') ? path : `/${path}`
  }

  const clean = path.replace(/^\/+/, '')

  // 1. Direct R2 folder keys: site-assets/*, blog-assets/*, campus-studio/*, etc.
  const R2_PREFIXES = [
    'site-assets/',
    'blog-assets/',
    'campus-studio/',
    'student-work/',
    'applicant-videos/',
    'faculty/',
    'documents/',
    'seo-social/',
    'email-assets/',
  ]
  for (const prefix of R2_PREFIXES) {
    if (clean.startsWith(prefix)) {
      return `${cdnBase}/${clean.replace(/\s+/g, '_')}`
    }
  }

  // 2. Uploads folder: /uploads/* -> ${cdnBase}/uploads/* (or direct key)
  if (clean.startsWith('uploads/')) {
    const filename = clean.replace(/^uploads\//, '')
    return `${cdnBase}/${filename}`
  }

  // 3. Static site images: /images/*, /images/logos/*, /images/studio/* -> ${cdnBase}/site-assets/*
  // All flat local images and subdirectories (logos, studio) were mapped directly to site-assets/<filename> in R2.
  if (clean.startsWith('images/')) {
    const filename = clean.split('/').pop() || clean
    const sanitizedFilename = filename.replace(/\s+/g, '_')
    return `${cdnBase}/site-assets/${sanitizedFilename}`
  }

  // 4. Videos: /videos/* -> ${cdnBase}/site-assets/*
  // Preserve exact filename spaces without forcing underscores
  if (clean.startsWith('videos/')) {
    const filename = clean.split('/').pop() || clean
    return `${cdnBase}/site-assets/${encodeURI(filename)}`
  }

  // 5. Bare filename or other path fallback: map to site-assets
  const sanitized = clean.replace(/\s+/g, '_')
  return `${cdnBase}/site-assets/${sanitized}`
}

/**
 * Server-only asset resolver that queries active Primary Storage Driver
 * directly from the database settings.
 */
export async function resolveServerAsset(path?: string | null): Promise<string> {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) return path

  try {
    const { getCampusSettingsAction } = await import(
      '@/app/(admin)/_actions/settingsActions'
    )
    const settings = await getCampusSettingsAction()
    const driver = (settings.storageDriver as 'r2' | 'local') || 'r2'
    const cdnBase = settings.r2CustomDomain?.trim()
      ? `https://${settings.r2CustomDomain.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`
      : settings.publicEdgeUrl?.trim() || DEFAULT_CDN_BASE

    return cdnAsset(path, { driver, cdnBase })
  } catch {
    return cdnAsset(path)
  }
}
