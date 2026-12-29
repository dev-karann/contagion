import type { CaseStudySectionInstance } from '@/db/schema'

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

    return result.css || ''
  } catch (err) {
    console.warn('[compileTailwindUtilitiesForHtml] Failed to compile Tailwind CSS:', err)
    return ''
  }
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
      const html = typeof section.data?.html === 'string' ? section.data.html : ''
      if (!html.trim()) {
        return {
          ...section,
          data: { ...section.data, compiledCss: '' },
        }
      }

      const compiled = await compileTailwindUtilitiesForHtml(html)
      return {
        ...section,
        data: {
          ...section.data,
          compiledCss: compiled || (typeof section.data?.compiledCss === 'string' ? section.data.compiledCss : ''),
        },
      }
    })
  )
}
