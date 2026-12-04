/**
 * Attribution & Marketing Tracking Engine
 * Captures, normalizes, and persists first-touch and last-touch campaign parameters
 * across internal navigation and form submissions for Google Ads offline conversions,
 * Meta, and ROI reporting.
 */

export interface AttributionSnapshot {
  utm_source?: string | null
  utm_medium?: string | null
  utm_campaign?: string | null
  utm_term?: string | null
  utm_content?: string | null
  gclid?: string | null
  gbraid?: string | null
  wbraid?: string | null
  adgroup?: string | null
  keyword?: string | null
  fbclid?: string | null
  msclkid?: string | null
  ttclid?: string | null
  landing_page?: string | null
  referrer?: string | null
  timestamp?: string | null
}

export interface AttributionBundle extends AttributionSnapshot {
  first_utm_source?: string | null
  first_utm_medium?: string | null
  first_utm_campaign?: string | null
  first_utm_term?: string | null
  first_utm_content?: string | null
  first_gclid?: string | null
  first_gbraid?: string | null
  first_wbraid?: string | null
  first_adgroup?: string | null
  first_keyword?: string | null
  first_landing_page?: string | null
  first_referrer?: string | null
  first_timestamp?: string | null
  first_touch?: AttributionSnapshot | null
  last_touch?: AttributionSnapshot | null
}

const FIRST_TOUCH_KEY = '_si_first_attr'
const LAST_TOUCH_KEY = '_si_last_attr'

const TRACKING_PARAM_KEYS = [
  'gclid',
  'gbraid',
  'wbraid',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'adgroup',
  'adgroup_id',
  'utm_adgroup',
  'keyword',
  'utm_keyword',
  'fbclid',
  'msclkid',
  'ttclid',
] as const

/**
 * Helper to read a cookie value safely in browser
 */
function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(new RegExp('(^|;\\s*)(' + name + ')=([^;]*)'))
  return match ? decodeURIComponent(match[3]) : null
}

/**
 * Helper to write a first-party cookie
 */
function setCookie(name: string, value: string, maxAgeSecs: number): void {
  if (typeof document === 'undefined') return
  try {
    document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${maxAgeSecs}; path=/; SameSite=Lax`
  } catch {
    // ignore in restricted environments
  }
}

/**
 * Read JSON from storage with fallback
 */
function readStorageJson<T>(storage: Storage | null, key: string, cookieFallbackKey?: string): T | null {
  try {
    if (storage) {
      const val = storage.getItem(key)
      if (val) return JSON.parse(val) as T
    }
  } catch {}

  if (cookieFallbackKey) {
    const rawCookie = getCookie(cookieFallbackKey)
    if (rawCookie) {
      try {
        return JSON.parse(rawCookie) as T
      } catch {}
    }
  }
  return null
}

/**
 * Write JSON to storage and cookie
 */
function writeStorageJson(
  storage: Storage | null,
  key: string,
  data: Record<string, unknown>,
  cookieKey?: string,
  cookieMaxAgeSecs = 2592000 // 30 days
): void {
  const json = JSON.stringify(data)
  try {
    if (storage) storage.setItem(key, json)
  } catch {}

  if (cookieKey) {
    setCookie(cookieKey, json, cookieMaxAgeSecs)
  }
}

/**
 * Parse tracking parameters from a URL search string or window.location.search
 */
export function extractParamsFromUrl(searchStr?: string): Partial<AttributionSnapshot> | null {
  if (typeof window === 'undefined' && !searchStr) return null

  const query = searchStr !== undefined ? searchStr : window.location.search
  if (!query || !query.includes('=')) return null

  const params = new URLSearchParams(query)
  let foundAny = false
  const raw: Record<string, string> = {}

  TRACKING_PARAM_KEYS.forEach((key) => {
    const val = params.get(key)
    if (val && val.trim() !== '' && val !== '$undefined' && val !== 'undefined') {
      raw[key] = val.trim()
      foundAny = true
    }
  })

  if (!foundAny) return null

  // Normalize synonyms
  const normalized: Partial<AttributionSnapshot> = {}

  // Google Click IDs
  if (raw.gclid) normalized.gclid = raw.gclid
  if (raw.gbraid) normalized.gbraid = raw.gbraid
  if (raw.wbraid) normalized.wbraid = raw.wbraid

  // Other Ad Clicks
  if (raw.fbclid) normalized.fbclid = raw.fbclid
  if (raw.msclkid) normalized.msclkid = raw.msclkid
  if (raw.ttclid) normalized.ttclid = raw.ttclid

  // UTM Parameters
  normalized.utm_source = raw.utm_source || (raw.gclid || raw.gbraid || raw.wbraid ? 'google' : raw.fbclid ? 'facebook' : null)
  normalized.utm_medium = raw.utm_medium || (raw.gclid || raw.gbraid || raw.wbraid ? 'cpc' : raw.fbclid ? 'paid_social' : null)
  if (raw.utm_campaign) normalized.utm_campaign = raw.utm_campaign
  if (raw.utm_content) normalized.utm_content = raw.utm_content

  // Keyword / Term normalization
  const term = raw.keyword || raw.utm_keyword || raw.utm_term
  if (term) {
    normalized.keyword = term
    normalized.utm_term = term
  }

  // Adgroup normalization
  const adgroup = raw.adgroup || raw.adgroup_id || raw.utm_adgroup
  if (adgroup) {
    normalized.adgroup = adgroup
  }

  return normalized
}

/**
 * Capture tracking parameters on landing and persist them through internal navigation.
 * Preserves the original first-touch attribution separately from later campaign visits.
 */
export function captureAndPersistAttribution(): AttributionBundle {
  if (typeof window === 'undefined') {
    return {}
  }

  const urlParams = extractParamsFromUrl(window.location.search)
  const pathname = window.location.pathname
  const referrer = document.referrer || null
  const now = new Date().toISOString()

  let firstTouch = readStorageJson<AttributionSnapshot>(
    typeof localStorage !== 'undefined' ? localStorage : null,
    FIRST_TOUCH_KEY,
    FIRST_TOUCH_KEY
  )

  let lastTouch = readStorageJson<AttributionSnapshot>(
    typeof sessionStorage !== 'undefined' ? sessionStorage : null,
    LAST_TOUCH_KEY,
    LAST_TOUCH_KEY
  )

  // 1. If this arrival has campaign parameters in the URL:
  if (urlParams && Object.keys(urlParams).length > 0) {
    const currentSnapshot: AttributionSnapshot = {
      gclid: urlParams.gclid || null,
      gbraid: urlParams.gbraid || null,
      wbraid: urlParams.wbraid || null,
      utm_source: urlParams.utm_source || null,
      utm_medium: urlParams.utm_medium || null,
      utm_campaign: urlParams.utm_campaign || null,
      utm_term: urlParams.utm_term || null,
      utm_content: urlParams.utm_content || null,
      adgroup: urlParams.adgroup || null,
      keyword: urlParams.keyword || null,
      fbclid: urlParams.fbclid || null,
      msclkid: urlParams.msclkid || null,
      ttclid: urlParams.ttclid || null,
      landing_page: pathname,
      referrer,
      timestamp: now,
    }

    // Update last touch (always updates on a fresh campaign arrival)
    lastTouch = currentSnapshot
    writeStorageJson(
      typeof sessionStorage !== 'undefined' ? sessionStorage : null,
      LAST_TOUCH_KEY,
      lastTouch as Record<string, unknown>,
      LAST_TOUCH_KEY,
      2592000 // 30 days
    )
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(LAST_TOUCH_KEY, JSON.stringify(lastTouch))
      } catch {}
    }

    // Set first touch ONLY if not already set (preserves original attribution)
    if (!firstTouch || (!firstTouch.utm_source && !firstTouch.gclid && !firstTouch.utm_campaign)) {
      firstTouch = currentSnapshot
      writeStorageJson(
        typeof localStorage !== 'undefined' ? localStorage : null,
        FIRST_TOUCH_KEY,
        firstTouch as Record<string, unknown>,
        FIRST_TOUCH_KEY,
        31536000 // 1 year
      )
    }
  } else {
    // 2. No URL parameters on this page (e.g. internal navigation)
    // If first touch has never been recorded, record direct/organic arrival
    if (!firstTouch) {
      firstTouch = {
        utm_source: referrer && !referrer.includes(window.location.hostname) ? referrer : 'direct',
        utm_medium: referrer && !referrer.includes(window.location.hostname) ? 'referral' : 'none',
        utm_campaign: null,
        utm_term: null,
        utm_content: null,
        gclid: null,
        gbraid: null,
        wbraid: null,
        adgroup: null,
        keyword: null,
        fbclid: null,
        msclkid: null,
        ttclid: null,
        landing_page: pathname,
        referrer,
        timestamp: now,
      }
      writeStorageJson(
        typeof localStorage !== 'undefined' ? localStorage : null,
        FIRST_TOUCH_KEY,
        firstTouch as Record<string, unknown>,
        FIRST_TOUCH_KEY,
        31536000
      )
    }

    // Ensure lastTouch is initialized from localStorage if sessionStorage was empty
    if (!lastTouch && typeof localStorage !== 'undefined') {
      const persistedLast = readStorageJson<AttributionSnapshot>(localStorage, LAST_TOUCH_KEY, LAST_TOUCH_KEY)
      if (persistedLast) {
        lastTouch = persistedLast
        try {
          if (typeof sessionStorage !== 'undefined') {
            sessionStorage.setItem(LAST_TOUCH_KEY, JSON.stringify(lastTouch))
          }
        } catch {}
      }
    }
  }

  return getAttributionValues()
}

/**
 * Retrieve current and first-touch attribution values for populating forms.
 * Prioritizes URL query params > sessionStorage > localStorage > cookies.
 */
export function getAttributionValues(): AttributionBundle {
  if (typeof window === 'undefined') {
    return {}
  }

  const urlParams = extractParamsFromUrl(window.location.search) || {}

  const lastTouch =
    readStorageJson<AttributionSnapshot>(
      typeof sessionStorage !== 'undefined' ? sessionStorage : null,
      LAST_TOUCH_KEY,
      LAST_TOUCH_KEY
    ) ||
    readStorageJson<AttributionSnapshot>(
      typeof localStorage !== 'undefined' ? localStorage : null,
      LAST_TOUCH_KEY
    ) ||
    {}

  const firstTouch =
    readStorageJson<AttributionSnapshot>(
      typeof localStorage !== 'undefined' ? localStorage : null,
      FIRST_TOUCH_KEY,
      FIRST_TOUCH_KEY
    ) || {}

  // Resolve current active value: URL param > lastTouch > firstTouch
  const resolveVal = (key: keyof AttributionSnapshot): string | null => {
    const fromUrl = urlParams[key]
    if (fromUrl && fromUrl !== '$undefined' && fromUrl !== 'undefined') return fromUrl
    const fromLast = lastTouch[key]
    if (fromLast && fromLast !== '$undefined' && fromLast !== 'undefined') return fromLast
    const fromFirst = firstTouch[key]
    if (fromFirst && fromFirst !== '$undefined' && fromFirst !== 'undefined') return fromFirst
    return null
  }

  return {
    gclid: resolveVal('gclid'),
    gbraid: resolveVal('gbraid'),
    wbraid: resolveVal('wbraid'),
    utm_source: resolveVal('utm_source'),
    utm_medium: resolveVal('utm_medium'),
    utm_campaign: resolveVal('utm_campaign'),
    utm_term: resolveVal('utm_term'),
    utm_content: resolveVal('utm_content'),
    adgroup: resolveVal('adgroup'),
    keyword: resolveVal('keyword'),
    fbclid: resolveVal('fbclid'),
    msclkid: resolveVal('msclkid'),
    ttclid: resolveVal('ttclid'),
    landing_page: lastTouch.landing_page || firstTouch.landing_page || window.location.pathname,
    referrer: lastTouch.referrer || firstTouch.referrer || document.referrer || null,
    timestamp: lastTouch.timestamp || firstTouch.timestamp || null,

    first_utm_source: firstTouch.utm_source || null,
    first_utm_medium: firstTouch.utm_medium || null,
    first_utm_campaign: firstTouch.utm_campaign || null,
    first_utm_term: firstTouch.utm_term || null,
    first_utm_content: firstTouch.utm_content || null,
    first_gclid: firstTouch.gclid || null,
    first_gbraid: firstTouch.gbraid || null,
    first_wbraid: firstTouch.wbraid || null,
    first_adgroup: firstTouch.adgroup || null,
    first_keyword: firstTouch.keyword || null,
    first_landing_page: firstTouch.landing_page || null,
    first_referrer: firstTouch.referrer || null,
    first_timestamp: firstTouch.timestamp || null,

    first_touch: Object.keys(firstTouch).length > 0 ? firstTouch : null,
    last_touch: Object.keys(lastTouch).length > 0 ? lastTouch : null,
  }
}

/**
 * Check if a field name corresponds to a known tracking or attribution parameter
 */
export function isTrackingFieldName(name: string): boolean {
  const clean = name.toLowerCase().trim()
  return (
    clean === 'utm_source' ||
    clean === 'utm_medium' ||
    clean === 'utm_campaign' ||
    clean === 'utm_term' ||
    clean === 'utm_content' ||
    clean === 'gclid' ||
    clean === 'gbraid' ||
    clean === 'wbraid' ||
    clean === 'adgroup' ||
    clean === 'keyword' ||
    clean === 'fbclid' ||
    clean === 'msclkid' ||
    clean === 'ttclid' ||
    clean === 'first_touch_attribution' ||
    clean === 'last_touch_attribution'
  )
}
