/**
 * Transforms any Google Maps link (search URL, place URL, share link, embed URL, or <iframe> tag)
 * into a valid Google Maps embed iframe URL without requiring an API key.
 *
 * Supported formats:
 * - Direct embed URL: https://www.google.com/maps/embed?pb=...
 * - Iframe embed code: <iframe src="https://www.google.com/maps/embed?pb=..." ...></iframe>
 * - Search URL: https://www.google.com/maps/search/?api=1&query=Studio+Incubator+Ghole+Road+Shivajinagar+Pune
 * - Query URL: https://maps.google.com/?q=...
 * - Place URL: https://www.google.com/maps/place/Studio+Incubator/@18.5276,73.8427,17z
 * - Plain address or coordinates fallback
 */
export function getGoogleMapsEmbedUrl(
  mapUrl?: string | null,
  fallbackLocation?: string | null
): string {
  const raw = (mapUrl || '').trim()

  // 1. If full <iframe> snippet was pasted, extract the src attribute
  const iframeSrcMatch = raw.match(/src=["']([^"']+)["']/i)
  if (iframeSrcMatch && iframeSrcMatch[1]) {
    return iframeSrcMatch[1]
  }

  // 2. If it is already a direct embed URL
  if (raw.includes('/maps/embed')) {
    return raw
  }

  // 3. Default place query for Studio Incubator campus in Shivajinagar, Pune
  let targetQuery = 'Studio Incubator - UI UX and AI Design Institute, Ghole Road, Shivajinagar, Pune'

  // 4. Try parsing query param from standard Google Maps URLs
  if (raw) {
    try {
      const urlObj = new URL(raw)
      const q =
        urlObj.searchParams.get('query') ||
        urlObj.searchParams.get('q') ||
        urlObj.searchParams.get('daddr')

      if (q) {
        targetQuery = q
      } else {
        // Place URL format: /maps/place/Name/...
        const placeMatch = raw.match(/\/place\/([^/@?]+)/)
        if (placeMatch && placeMatch[1]) {
          targetQuery = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '))
        }
      }
    } catch {
      targetQuery = raw
    }
  } else if (fallbackLocation) {
    targetQuery = fallbackLocation
  }

  return `https://maps.google.com/maps?q=${encodeURIComponent(targetQuery)}&t=&z=16&ie=UTF8&iwloc=&output=embed`
}
