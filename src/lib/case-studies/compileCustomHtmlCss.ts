import type { CaseStudySectionInstance } from '@/db/schema'
import { sanitizeCompiledCss, sanitizeCustomHtml } from '@/lib/security/sanitizeCustomHtml'

/**
 * Compiles only the Tailwind utility classes used in an HTML snippet
 * (with preflight disabled so it never resets global site styles).
 */
export async function compileTailwindUtilitiesForHtml(html: string): Promise<string> {
  const trimmed = html?.trim()
  if (!trimmed) return ''

  try {
    const [{ default: postcss }, { default: tailwindcss }] = await Promise.all([
      import('postcss'),
      import('tailwindcss'),
    ])

    const result = await postcss([
      tailwindcss({
        content: [{ raw: trimmed, extension: 'html' }],
        corePlugins: { preflight: false },
      }),
    ]).process('@tailwind utilities;', { from: undefined })

    return sanitizeCompiledCss(result.css || '')
  } catch (err) {
    console.warn('[compileTailwindUtilitiesForHtml] Failed to compile Tailwind CSS:', err)
    return ''
  }
}

/**
 * Compiles Tailwind utility CSS for all `custom_html` sections in a case study
 * and stores it in `section.data.compiledCss`.
 */
/**
 * Extracts inline `[[block:custom_html]]...[[/block]]` snippets from blog markdown
 * and compiles their Tailwind utility classes for native DOM rendering.
 */
export async function compileInlineBlogHtmlCss(markdown: string): Promise<string> {
  if (!markdown) return ''
  const regex = /\[\[block:(?:custom_html|html)\b[^\]]*\]\]([\s\S]*?)\[\[\/block\]\]/gi
  const snippets: string[] = []
  let match: RegExpExecArray | null
  while ((match = regex.exec(markdown)) !== null) {
    if (match[1]?.trim()) {
      snippets.push(match[1])
    }
  }
  if (snippets.length === 0) return ''
  return compileTailwindUtilitiesForHtml(snippets.join('\n'))
}

/**
 * Compiles Tailwind utility CSS for all `custom_html` sections in a case study
 * and stores it in `section.data.compiledCss`.
 */
export async function compileCustomHtmlSections(
  sections: CaseStudySectionInstance[]
): Promise<CaseStudySectionInstance[]> {
  if (!Array.isArray(sections) || sections.length === 0) return []

  return Promise.all(
    sections.map(async (section) => {
      if (section.type !== 'custom_html') return section
      const rawHtml = typeof section.data?.html === 'string' ? section.data.html : ''
      const html = sanitizeCustomHtml(rawHtml)
      if (!html.trim()) {
        return {
          ...section,
          data: { ...section.data, html: '', compiledCss: '' },
        }
      }

      const compiled = await compileTailwindUtilitiesForHtml(html)
      return {
        ...section,
        data: {
          ...section.data,
          html,
          compiledCss: compiled || (typeof section.data?.compiledCss === 'string' ? section.data.compiledCss : ''),
        },
      }
    })
  )
}
