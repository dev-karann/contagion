/**
 * Convert a file name or object key into a clean, human-readable title.
 * Used for alt text auto-extraction and display fallback when no alt text is provided.
 * E.g. 'card-designers-ai-product-design-course-pune.jpg' -> 'Card Designers AI Product Design Course Pune'
 * E.g. '1793782215539-mosaic-1.jpg' -> 'Mosaic 1'
 */
export function cleanTitleFromFilename(filename: string): string {
  if (!filename) return ''
  // Strip path or folder prefix if present
  const basename = filename.split('/').pop() || filename
  // Strip timestamp prefixes like 1793782215539- or 1793782215_
  const withoutTs = basename.replace(/^\d{10,14}[-_]/, '')
  // Strip file extension
  const withoutExt = withoutTs.replace(/\.[^/.]+$/, '')
  // Replace hyphens, underscores, dots, %20 with space
  const spaced = withoutExt.replace(/[-_.%20]+/g, ' ').trim()
  if (!spaced) return basename
  // Title-case words
  return spaced
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}
