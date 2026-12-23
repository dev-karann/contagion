/**
 * Replaces Unicode curly quotes, typographic dashes, and non-breaking spaces
 * with standard ASCII punctuation equivalents.
 */
export function normalizeSmartPunctuation(value: string): string {
  return value
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/\u00A0/g, ' ')
}

/**
 * Convert a file name or object key into a clean, human-readable title.
 * Used for alt text auto-extraction and display fallback when no alt text is provided.
 * E.g. 'card-designers-ai-product-design-course-pune.jpg' -> 'Card Designers AI Product Design Course Pune'
 * E.g. '1793782215539-mosaic-1.jpg' -> 'Mosaic 1'
 */
export function cleanTitleFromFilename(filename: string): string {
  if (!filename) return ''
  // Strip path or folder prefix if present
  const basename = filename.split(/[/\\]/).pop() || filename
  // Strip timestamp prefixes like 1793782215539- or 1793782215_
  const withoutTs = basename.replace(/^\d{10,14}[-_]/, '')
  // Strip file extension
  const withoutExt = withoutTs.replace(/\.[^/.]+$/, '')
  // Decode %20 before collapsing separator characters so digits 2 and 0 are preserved
  const decoded = normalizeSmartPunctuation(withoutExt).replace(/%20/gi, ' ')
  const spaced = decoded.replace(/[-_.]+/g, ' ').replace(/\s+/g, ' ').trim()
  if (!spaced) return basename
  // Title-case words
  return spaced
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

function generateRandomHex4(): string {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    const bytes = new Uint8Array(2)
    globalThis.crypto.getRandomValues(bytes)
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  }
  return Math.floor(Math.random() * 0x10000)
    .toString(16)
    .padStart(4, '0')
}

function formatDateTimeStamp(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}${month}${day}_${hours}${minutes}${seconds}`
}

/**
 * Generates a URL-safe, symbol-proof, collision-free storage filename
 * with a timestamp and 4-char random suffix (`base_YYYYMMDD_HHmmss_xxxx.ext`).
 */
export function buildSafeStorageFilename(
  originalFilename: string,
  options?: { now?: Date; randomSuffix?: string }
): { filenameWithSuffix: string; sanitizedBase: string; sanitizedExt: string } {
  const basename = (originalFilename || '').split(/[/\\]/).pop() || ''
  const dotIdx = basename.lastIndexOf('.')
  const rawBase = dotIdx > 0 ? basename.slice(0, dotIdx) : basename
  const rawExt = dotIdx > 0 ? basename.slice(dotIdx + 1) : ''

  const normalizedBase = normalizeSmartPunctuation(rawBase)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^[_-]+|[_-]+$/g, '')
    .slice(0, 80)
    .replace(/^[_-]+|[_-]+$/g, '')

  const sanitizedBase = normalizedBase || 'asset'

  const cleanExt = rawExt
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 10)
  const sanitizedExt = cleanExt ? `.${cleanExt}` : ''

  const dtSuffix = formatDateTimeStamp(options?.now || new Date())
  const suffix = (options?.randomSuffix || generateRandomHex4())
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 8) || generateRandomHex4()

  return {
    filenameWithSuffix: `${sanitizedBase}_${dtSuffix}_${suffix}${sanitizedExt}`,
    sanitizedBase,
    sanitizedExt,
  }
}

/**
 * Encodes each segment of an object storage key for safe HTTP URL construction
 * while leaving clean ASCII keys and path slashes untouched.
 */
export function encodeStorageKeyForUrl(key: string): string {
  return (key || '')
    .replace(/^\/+/, '')
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/')
}
