'use client'

import React, { useState, useMemo } from 'react'
import { X, Sparkles, Copy, Check } from 'lucide-react'
import { DEFAULT_AI_EDITORIAL_PROMPT } from '@/db/aiGatewayMigration'
import {
  BLOG_VARIABLE_DEFINITIONS,
  type BlogVariableDefinition,
} from '@/lib/blog/blogVariables'
import type { BlogCategory, ContentBlock } from '@/db/schema'
import type { BlogEngineAuthorSummary } from '../types'

interface MasterPromptModalProps {
  isOpen: boolean
  onClose: () => void
  customPrompt?: string | null
  categories?: BlogCategory[]
  allowedCategorySlugs?: string[]
  contentBlocks?: ContentBlock[]
  authors?: BlogEngineAuthorSummary[]
  editorialVariables?: BlogVariableDefinition[]
  defaultAuthorName?: string
  defaultAuthorRole?: string
}

const IMPORT_JSON_CONTRACT = `---

### 7. Exact JSON Output Schema (For Manual 1-Click AI Import)
When generating output for **1-Click AI Import** (rather than calling \`create_blog\` directly), respond with ONLY one valid JSON block using this exact structure:
\`\`\`json
{
  "title": "Descriptive headline (25-90 chars)",
  "slug": "url-friendly-slug",
  "categorySlug": "agentic-ai",
  "tags": ["AI agents", "AI product design", "For designers"],
  "status": "draft",
  "updatedDateText": "3 Dec 2026",
  "readingTime": "5 min read",
  "authorName": "Juily Gite",
  "featuredImage": "/images/card-designers-ai-product-design-course-pune.jpg",
  "featuredImageAlt": "Descriptive alt text for image",
  "showFeaturedImageOnPage": true,
  "preText": "1-2 opening hook paragraphs rendered before Mobile TOC and In-Short card.",
  "showPreTextOnPage": true,
  "inShortLabel": "In short · Topic Title",
  "inShortText": "2-3 punchy standalone sentences summarizing the article takeaway.",
  "showInShortOnPage": true,
  "contentMarkdown": "## First Section\\n\\nMarkdown body using {{cohort_start_date}} variables and [[block:cohort-1-launch]] shortcodes.",
  "faqTitle": "Questions about agentic AI",
  "faqs": [
    { "question": "Question 1?", "answer": "Practical studio-led answer." }
  ],
  "metaTitle": "SEO Title | Studio Incubator",
  "metaDescription": "120-155 char Google/OG summary description.",
  "keywords": "Agentic AI, AI Product Design, UI UX Pune",
  "sidebarCohortOverride": { "hide": false }
}
\`\`\``

export function MasterPromptModal({
  isOpen,
  onClose,
  customPrompt,
  categories = [],
  allowedCategorySlugs = [],
  contentBlocks = [],
  authors = [],
  editorialVariables = [],
  defaultAuthorName = 'Juily Gite',
  defaultAuthorRole = 'Faculty & Design Lead',
}: MasterPromptModalProps) {
  const [copied, setCopied] = useState(false)
  const [includeLiveContext, setIncludeLiveContext] = useState(true)
  const [includeJsonSchema, setIncludeJsonSchema] = useState(true)

  const promptText = useMemo(() => {
    const base = (customPrompt || DEFAULT_AI_EDITORIAL_PROMPT).trim()
    const sections: string[] = [base]

    if (includeLiveContext) {
      const effectiveCategories =
        allowedCategorySlugs.length > 0
          ? categories.filter((c) => allowedCategorySlugs.includes(c.slug))
          : categories

      const catLines =
        effectiveCategories.length > 0
          ? effectiveCategories.map((c) => `  - \`${c.slug}\` (${c.name})`).join('\n')
          : '  - `agentic-ai` (Agentic AI), `building-ai` (Building AI)'

      const blockLines =
        contentBlocks.length > 0
          ? contentBlocks
              .map((b) => `  - \`[[block:${b.slug}]]\` — ${b.name} (${b.blockMode === 'global_synced' ? 'Global Synced' : 'Local Template'})`)
              .join('\n')
          : '  - `[[block:cohort-1-launch]]`, `[[block:fee-credit-banner]]`, `[[block:takeaways]]`'

      const authorLines =
        authors.length > 0
          ? authors
              .map((a) => `  - ID \`${a.id}\`: **${a.name}** (${a.jobTitle || a.role || 'Faculty'})`)
              .join('\n')
          : `  - **${defaultAuthorName}** (${defaultAuthorRole})`

      const activeVars =
        editorialVariables.length > 0 ? editorialVariables : BLOG_VARIABLE_DEFINITIONS
      const groupedVars = new Map<string, BlogVariableDefinition[]>()
      for (const item of activeVars) {
        const list = groupedVars.get(item.category) || []
        list.push(item)
        groupedVars.set(item.category, list)
      }

      const variableLines = Array.from(groupedVars.entries())
        .map(([cat, items]) => {
          const tokens = items
            .map((v) => {
              const singleLineVal = (v.defaultValue || '').replace(/\s+/g, ' ').trim()
              const shortVal =
                singleLineVal.length > 60 ? `${singleLineVal.slice(0, 57)}...` : singleLineVal
              return shortVal ? `\`${v.token}\` ("${shortVal}")` : `\`${v.token}\``
            })
            .join(', ')
          return `  - **${cat}**: ${tokens}`
        })
        .join('\n')

      sections.push(
        `---

### LIVE WORKSPACE CONTEXT (Synced from Studio Incubator Database)
- **Allowed Category Slugs**:
${catLines}
- **Registered Content Blocks**:
${blockLines}
- **Available Staff Authors** (Default: ${defaultAuthorName}, ${defaultAuthorRole}):
${authorLines}
- **Live Editorial Global Variables (Cohort, Studio, URLs, Alumni & Custom)**:
${variableLines}`
      )
    }

    if (includeJsonSchema) {
      sections.push(IMPORT_JSON_CONTRACT)
    }

    return sections.join('\n\n')
  }, [
    customPrompt,
    includeLiveContext,
    includeJsonSchema,
    categories,
    allowedCategorySlugs,
    contentBlocks,
    authors,
    editorialVariables,
    defaultAuthorName,
    defaultAuthorRole,
  ])

  if (!isOpen) return null

  const handleCopy = () => {
    navigator.clipboard.writeText(promptText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-yellow/40 border border-yellow flex items-center justify-center text-ink">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-ink">Ready-to-Copy Master AI Kickoff Prompt</h3>
              <p className="text-xs text-slate-500">
                Paste into Claude, ChatGPT, or Cursor for live MCP publishing or 1-Click AI Import JSON output.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-ink hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sync Controls */}
        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-700 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeLiveContext}
              onChange={(e) => setIncludeLiveContext(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-slate-300 text-ink accent-[var(--ink)] cursor-pointer"
            />
            <span className="font-semibold">Include live Categories, Blocks, Authors &amp; Variables</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeJsonSchema}
              onChange={(e) => setIncludeJsonSchema(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-slate-300 text-ink accent-[var(--ink)] cursor-pointer"
            />
            <span className="font-semibold">Include 1-Click Import JSON blueprint</span>
          </label>
        </div>

        <div className="mt-3 relative">
          <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-y-auto max-h-96 leading-relaxed border border-slate-800 whitespace-pre-wrap">
            {promptText}
          </pre>
          <button
            type="button"
            onClick={handleCopy}
            className="absolute top-3 right-3 px-3 py-1.5 text-xs font-bold text-ink bg-yellow hover:bg-[#fff945] rounded-lg shadow flex items-center gap-1.5 transition-all cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-800" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied Prompt' : 'Copy Master Prompt'}
          </button>
        </div>

        <div className="pt-4 flex items-center justify-between text-xs text-slate-500">
          <span>Synced with all Blog CMS fields, display toggles, sidebar overrides, variables, and shortcodes.</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
