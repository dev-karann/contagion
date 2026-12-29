'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { CustomHtmlSection } from '@/components/case-study/sections/items/CustomHtmlSection'
import {
  BookOpen,
  FolderTree,
  Tag,
  Boxes,
  Plus,
  Search,
  Copy,
  Check,
  ExternalLink,
  AlertCircle,
  Trash2,
  Edit2,
  Lock,
  Shield,
  Eye,
  Sparkles,
  Layers,
  X,
  Save,
  Info,
} from 'lucide-react'
import {
  type ContentBlockWithUsage,
  type ArticleUsageItem,
  saveContentBlockAction,
  deleteContentBlockAction,
} from '@/app/(admin)/_actions/blogComponentActions'
import {
  ArticleCalloutCard,
  ArticleTakeaways,
  CustomHtmlRenderer,
  ArticleQuoteCard,
  ArticleStatCard,
  ArticleNoticeBanner,
  ArticleVideoCard,
} from '@/components/blog'
import { Drawer } from '@/components/ui/Drawer'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { interpolateBlogVariables } from '@/lib/blog/blogVariables'

interface ComponentManagerClientProps {
  initialBlocks: ContentBlockWithUsage[]
  variables?: Record<string, string>
}

const CATEGORY_TABS = [
  'All',
  'Custom HTML',
  'CTA',
  'Quotes',
  'Metrics',
  'Notices',
  'Admissions',
  'Summary',
  'Media',
]

export interface ComponentArchetype {
  id: string
  name: string
  icon: string
  tag: string
  badge: string
  description: string
  defaultCategory: string
  defaultProps: Record<string, any>
  defaultBody: string
}

export const COMPONENT_ARCHETYPES: ComponentArchetype[] = [
  {
    id: 'custom_html',
    name: 'Custom HTML & Tailwind',
    icon: '💻',
    tag: 'Freeform Code',
    badge: 'Any Component',
    description: 'Build any bespoke component with custom HTML markup and Tailwind CSS classes.',
    defaultCategory: 'Custom HTML',
    defaultProps: {},
    defaultBody: `<div class="p-6 rounded-2xl border border-slate-200 bg-white shadow-2xs">
  <div class="flex items-center gap-2 mb-2">
    <span class="px-2.5 py-0.5 rounded-full bg-yellow text-ink text-2xs font-mono font-bold uppercase tracking-wider">★ Featured</span>
    <span class="text-xs text-slate-500 font-mono">12-Week Programme</span>
  </div>
  <h4 class="text-base font-bold text-ink">Design Autonomous AI Agents</h4>
  <p class="text-xs text-slate-600 mt-1 leading-relaxed">
    Write any custom HTML structure with Tailwind CSS classes directly in this block.
  </p>
  <div class="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
    <span class="text-xs font-mono font-bold text-ink">Starts {{cohort_start_date}}</span>
    <a href="/ai-programme" class="px-3.5 py-1.5 rounded-xl bg-yellow text-ink text-xs font-bold hover:opacity-90 transition-opacity">Learn more →</a>
  </div>
</div>`,
  },
  {
    id: 'callout',
    name: 'Callout Banner Card',
    icon: '⚡',
    tag: 'CTA Banner',
    badge: 'Admissions & CTA',
    description: 'High-impact CTA card with headline, description, action button, and optional hero photo.',
    defaultCategory: 'CTA',
    defaultProps: {
      variant: 'white',
      overline: 'Learn it by building it',
      title: 'Build your own AI agent in 12 weeks, in Pune.',
      ctaText: 'See details',
      ctaHref: '/ai-programme',
      imageSrc: '/images/card-designers-ai-product-design-course-pune.jpg',
    },
    defaultBody: 'Studio-led, faculty in the room. Cohort 1 begins {{cohort_start_date}} with {{seat_capacity}} seats.',
  },
  {
    id: 'quote',
    name: 'Quote / Testimonial',
    icon: '💬',
    tag: 'Testimonial',
    badge: 'Social Proof',
    description: 'Pull quote or student/mentor testimonial with photo, name, and role attribution.',
    defaultCategory: 'Quotes',
    defaultProps: {
      authorName: 'Aditi Sharma',
      authorRole: 'Senior Product Designer',
      company: 'Razorpay',
      avatarSrc: '',
    },
    defaultBody: 'Studio Incubator gave me the mental models to design agents people actually trust, not just chat bubbles.',
  },
  {
    id: 'stat',
    name: 'Stat / Metric Highlight',
    icon: '📊',
    tag: 'Metric',
    badge: 'High Impact',
    description: 'Bold numeric stat counter (e.g. ₹2,000, 100%, 12 Weeks) with label and subtext.',
    defaultCategory: 'Metrics',
    defaultProps: {
      value: '₹2,000',
      label: 'Instant Tuition Credit',
      subtext: 'Granted automatically upon finishing the five-minute self-check.',
      trendBadge: 'Instant Onboarding',
      variant: 'navy',
    },
    defaultBody: '',
  },
  {
    id: 'notice',
    name: 'Notice / Alert Banner',
    icon: '💡',
    tag: 'Advisory',
    badge: 'Editorial',
    description: 'Highlight box with advisory icon (Tip, Important Note, Advisory Warning, or Notice).',
    defaultCategory: 'Notices',
    defaultProps: {
      variant: 'tip',
      title: 'Important Note for Applicants',
    },
    defaultBody: 'Admissions are reviewed on a rolling basis. Early applicants get priority cohort pod placements.',
  },
  {
    id: 'takeaways',
    name: 'Key Takeaways Box',
    icon: '📝',
    tag: 'Summary',
    badge: 'Article Recap',
    description: 'Curated bullet points highlighting core insights from the section or article.',
    defaultCategory: 'Summary',
    defaultProps: {
      title: 'Key takeaways',
    },
    defaultBody: '- Agentic AI is given a goal and acts; a chatbot mostly answers.\n- Goal, tools, memory, steps and hand-offs make something an agent.\n- Designing an agent is designing trust: what it may do, when it asks, how it recovers.\n- You don\'t need to code to design or prototype one.',
  },
  {
    id: 'video',
    name: 'Video & Media Embed',
    icon: '🎬',
    tag: 'Media',
    badge: 'Interactive',
    description: 'Responsive video player card for YouTube, Vimeo, or Loom with title and caption.',
    defaultCategory: 'Media',
    defaultProps: {
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      title: 'Walkthrough: Level 2 Agentic Prototype',
      caption: 'Juily Gite demonstrates human-in-the-loop validation gates.',
    },
    defaultBody: '',
  },
]

export const HTML_STARTER_BLUEPRINTS = [
  {
    name: 'Feature 2-Column Grid',
    html: `<div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
  <div class="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs">
    <span class="inline-block px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 text-2xs font-mono font-bold mb-2">01 · Module</span>
    <h4 class="text-sm font-bold text-ink">Human-in-the-Loop Control</h4>
    <p class="text-xs text-slate-600 mt-1 leading-relaxed">Design how agents request human confirmation before critical API actions.</p>
  </div>
  <div class="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs">
    <span class="inline-block px-2 py-0.5 rounded-lg bg-blue-100 text-blue-900 text-2xs font-mono font-bold mb-2">02 · System</span>
    <h4 class="text-sm font-bold text-ink">Autonomous Task Hand-Offs</h4>
    <p class="text-xs text-slate-600 mt-1 leading-relaxed">Manage memory, state machines, and fail-safes when agents branch.</p>
  </div>
</div>`,
  },
  {
    name: 'Dark Navy CTA Banner',
    html: `<div class="my-4 rounded-2xl bg-[#081330] p-6 text-white border border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
  <div>
    <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#fffc6a] text-[#132855] text-2xs font-mono font-bold uppercase tracking-wider">
      ★ Limited Seats
    </span>
    <h4 class="text-base font-bold mt-2 text-white">Cohort 1 Admissions Open</h4>
    <p class="text-xs text-slate-300 mt-1">Only 12 seats per pod in our Shivajinagar studio.</p>
  </div>
  <a href="/ai-programme" class="px-4 py-2 rounded-xl bg-[#fffc6a] text-[#132855] font-bold text-xs hover:opacity-90 transition-opacity shrink-0">
    Apply Now →
  </a>
</div>`,
  },
  {
    name: 'Checklist / Comparison Card',
    html: `<div class="my-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 shadow-2xs">
  <div class="text-xs font-mono uppercase font-bold text-[#132855] tracking-wider mb-3">What You Will Build</div>
  <ul class="space-y-2 text-xs text-slate-700">
    <li class="flex items-center gap-2"><span class="text-emerald-600 font-bold">✓</span> Multi-agent supervisor workflow</li>
    <li class="flex items-center gap-2"><span class="text-emerald-600 font-bold">✓</span> Human confirmation gates for sensitive API tools</li>
    <li class="flex items-center gap-2"><span class="text-emerald-600 font-bold">✓</span> State recovery when external tools fail</li>
  </ul>
</div>`,
  },
  {
    name: 'Stat Metric Bar',
    html: `<div class="my-4 grid grid-cols-3 gap-3 p-4 rounded-2xl border border-slate-200 bg-white text-center">
  <div>
    <div class="text-2xl font-extrabold text-[#132855]">12</div>
    <div class="text-[11px] text-slate-500 font-medium">Weeks</div>
  </div>
  <div class="border-x border-slate-100">
    <div class="text-2xl font-extrabold text-[#132855]">₹2,000</div>
    <div class="text-[11px] text-slate-500 font-medium">Credit</div>
  </div>
  <div>
    <div class="text-2xl font-extrabold text-[#132855]">12</div>
    <div class="text-[11px] text-slate-500 font-medium">Seats / Pod</div>
  </div>
</div>`,
  },
  {
    name: 'Empty Custom Canvas',
    html: `<div class="p-6 rounded-2xl border border-slate-200 bg-white">
  <h4 class="text-base font-bold text-[#132855]">New Custom Component</h4>
  <p class="text-xs text-slate-600 mt-1">Design any custom layout here with Tailwind classes.</p>
</div>`,
  },
]

function renderBlockVisual(
  type: string,
  rawProps: Record<string, any>,
  rawContentBody: string,
  name?: string,
  variables?: Record<string, string>
) {
  const contentBody = variables ? interpolateBlogVariables(rawContentBody, variables) : rawContentBody
  const props: Record<string, any> = {}
  for (const [k, v] of Object.entries(rawProps || {})) {
    props[k] = typeof v === 'string' && variables ? interpolateBlogVariables(v, variables) : v
  }

  if (type === 'custom_html' || type === 'html') {
    return <CustomHtmlSection html={contentBody} />
  }

  if (type === 'quote' || type === 'testimonial') {
    return (
      <ArticleQuoteCard
        quote={contentBody || props.quote || 'Quote body text goes here...'}
        authorName={props.authorName || 'Author Name'}
        authorRole={props.authorRole || 'Designation'}
        avatarSrc={props.avatarSrc}
        company={props.company}
      />
    )
  }

  if (type === 'stat' || type === 'metric') {
    return (
      <ArticleStatCard
        value={props.value || '₹2,000'}
        label={props.label || name || 'Metric Label'}
        subtext={props.subtext || contentBody}
        trendBadge={props.trendBadge}
        variant={props.variant || 'white'}
      />
    )
  }

  if (type === 'notice' || type === 'alert') {
    return (
      <ArticleNoticeBanner
        variant={props.variant || 'tip'}
        title={props.title}
        content={contentBody || 'Advisory notice description...'}
      />
    )
  }

  if (type === 'video' || type === 'media') {
    return (
      <ArticleVideoCard
        videoUrl={props.videoUrl || ''}
        title={props.title || name}
        caption={props.caption || contentBody}
      />
    )
  }

  if (type === 'takeaways') {
    return (
      <ArticleTakeaways
        title={props.title || 'Key takeaways'}
        items={
          contentBody
            ? contentBody
                .split('\n')
                .map((l) => l.replace(/^[-*•]\s*/, '').trim())
                .filter(Boolean)
            : ['Takeaway point 1', 'Takeaway point 2']
        }
      />
    )
  }

  // Default to Callout
  return (
    <ArticleCalloutCard
      variant={props.variant || 'white'}
      overline={props.overline || 'Learn it by building it'}
      title={props.title || name || 'Callout Title'}
      description={contentBody || 'Description text...'}
      ctaText={props.ctaText || 'Learn more'}
      ctaHref={props.ctaHref || '/'}
      imageSrc={props.imageSrc}
      imageAlt={props.imageAlt}
    />
  )
}

export default function ComponentManagerClient({ initialBlocks, variables }: ComponentManagerClientProps) {
  const [blocks, setBlocks] = useState<ContentBlockWithUsage[]>(initialBlocks)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null)

  // Drawer & Modal States
  const [editingBlock, setEditingBlock] = useState<ContentBlockWithUsage | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [inspectUsageBlock, setInspectUsageBlock] = useState<ContentBlockWithUsage | null>(null)
  const [deleteConfirmBlock, setDeleteConfirmBlock] = useState<ContentBlockWithUsage | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  // Form Fields for Drawer
  const [formName, setFormName] = useState('')
  const [formSlug, setFormSlug] = useState('')
  const [formCategory, setFormCategory] = useState('Custom HTML')
  const [formBlockMode, setFormBlockMode] = useState<'global_synced' | 'local_template'>('global_synced')
  const [formComponentType, setFormComponentType] = useState('custom_html')
  const [formDescription, setFormDescription] = useState('')
  const [formProps, setFormProps] = useState<Record<string, any>>({})
  const [formContentBody, setFormContentBody] = useState('')

  // Open Drawer for Create
  const handleOpenCreate = (initialArchetypeId?: string) => {
    const archId = typeof initialArchetypeId === 'string' ? initialArchetypeId : 'custom_html'
    const defaultArch =
      COMPONENT_ARCHETYPES.find((a) => a.id === archId) || COMPONENT_ARCHETYPES[0]
    setEditingBlock(null)
    setFormName(defaultArch.name)
    setFormSlug(defaultArch.id === 'custom_html' ? 'custom-component' : defaultArch.id + '-block')
    setFormCategory(defaultArch.defaultCategory)
    setFormBlockMode('global_synced')
    setFormComponentType(defaultArch.id)
    setFormDescription('')
    setFormProps(defaultArch.defaultProps)
    setFormContentBody(defaultArch.defaultBody)
    setSaveError(null)
    setIsDrawerOpen(true)
  }

  // Open Drawer for Edit
  const handleOpenEdit = (block: ContentBlockWithUsage) => {
    setEditingBlock(block)
    setFormName(block.name)
    setFormSlug(block.slug)
    setFormCategory(block.category)
    setFormBlockMode(block.blockMode as any)
    setFormComponentType(block.componentType)
    setFormDescription(block.description || '')
    setFormProps(block.props || {})
    setFormContentBody(block.contentBody || '')
    setSaveError(null)
    setIsDrawerOpen(true)
  }

  const handleCopyTag = (slug: string) => {
    const tag = `[[block:${slug}]]`
    navigator.clipboard.writeText(tag)
    setCopiedSlug(slug)
    setTimeout(() => setCopiedSlug(null), 2000)
  }

  // Save Block
  const handleSaveBlock = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formName.trim()) {
      setSaveError('Component name is required')
      return
    }

    setIsSaving(true)
    setSaveError(null)

    const payload = {
      id: editingBlock?.id,
      name: formName.trim(),
      slug: formSlug.trim() || formName.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-'),
      category: formCategory,
      blockMode: formBlockMode,
      componentType: formComponentType,
      description: formDescription.trim() || null,
      props: formProps,
      contentBody: formContentBody.trim() || null,
      isSystem: editingBlock?.isSystem ?? false,
    }

    const res = await saveContentBlockAction(payload)
    setIsSaving(false)

    if (res.success && res.data) {
      setBlocks((prev) => {
        const updated = res.data!
        const existingIdx = prev.findIndex((b) => b.id === updated.id)
        if (existingIdx >= 0) {
          const clone = [...prev]
          clone[existingIdx] = {
            ...clone[existingIdx],
            ...updated,
          }
          return clone
        } else {
          return [
            ...prev,
            {
              ...updated,
              usedCount: 0,
              usedInArticles: [],
            },
          ]
        }
      })
      setIsDrawerOpen(false)
    } else {
      setSaveError(res.error || 'Failed to save component block')
    }
  }

  // Handle Delete
  const handleDeleteConfirm = async () => {
    if (!deleteConfirmBlock) return
    setIsDeleting(true)
    setDeleteError(null)

    const res = await deleteContentBlockAction(deleteConfirmBlock.id)
    setIsDeleting(false)

    if (res.success) {
      setBlocks((prev) => prev.filter((b) => b.id !== deleteConfirmBlock.id))
      setDeleteConfirmBlock(null)
    } else {
      setDeleteError(res.error || 'Failed to delete component block')
    }
  }

  // Filtered Blocks
  const filteredBlocks = blocks.filter((b) => {
    const q = search.toLowerCase().trim()
    const matchesSearch =
      !q ||
      b.name.toLowerCase().includes(q) ||
      b.slug.toLowerCase().includes(q) ||
      (b.description && b.description.toLowerCase().includes(q))
    const matchesCategory = selectedCategory === 'All' || b.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="space-y-6 font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              Blog Components &amp; Reusable Blocks
            </h1>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-fg-2 font-mono font-medium">
              {blocks.length} Blocks
            </span>
          </div>
          <p className="text-xs sm:text-sm text-fg-2 max-w-xl">
            Manage global synced CTAs and starter content templates used across articles and website pages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* View Switcher Tabs: Articles | Categories | Components */}
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 border border-[var(--line-2)]/60">
            <Link
              href="/admin/blogs"
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-fg-3 hover:text-ink transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Articles</span>
            </Link>
            <Link
              href="/admin/blogs/categories"
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-fg-3 hover:text-ink transition-colors"
            >
              <FolderTree className="w-3.5 h-3.5" />
              <span>Categories</span>
            </Link>
            <Link
              href="/admin/blogs/tags"
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-fg-3 hover:text-ink transition-colors"
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Tags</span>
            </Link>
            <div className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-ink shadow-2xs">
              <Boxes className="w-3.5 h-3.5 text-amber-500" />
              <span>Components</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleOpenCreate()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-yellow hover:opacity-90 text-ink font-bold text-xs tracking-tight transition-all shadow-2xs cursor-pointer active:scale-[0.99]"
          >
            <Plus className="w-4 h-4" />
            <span>New Component</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 rounded-2xl border border-[var(--line-2)] bg-white shadow-2xs">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0">
          {CATEGORY_TABS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-ink text-white shadow-2xs'
                  : 'text-fg-2 hover:bg-slate-100 hover:text-ink'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search component by name or slug..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-[var(--line-2)] bg-slate-50/50 text-ink placeholder:text-[var(--dim)] focus:outline-none focus:border-[var(--yellow)]"
          />
        </div>
      </div>

      {/* Blocks Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredBlocks.map((block) => {
          const isSynced = block.blockMode === 'global_synced'

          return (
            <div
              key={block.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--line-2)] bg-white p-5 shadow-2xs hover:shadow-md transition-shadow relative group"
            >
              <div className="space-y-4">
                {/* Header: Type Badge + Category + Action menu */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                        isSynced
                          ? 'bg-blue-50 text-blue-800 border-blue-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {isSynced ? '⚡ Global Synced' : '📝 Local Template'}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-fg-3 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                      {block.category}
                    </span>
                    {block.isSystem && (
                      <span className="flex items-center gap-1 text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200" title="Core system block">
                        <Lock className="w-2.5 h-2.5" />
                        System
                      </span>
                    )}
                  </div>

                  {/* Used Count Badge */}
                  <button
                    type="button"
                    onClick={() => setInspectUsageBlock(block)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-fg-2 hover:text-ink transition-colors cursor-pointer border border-slate-200/80"
                    title="Click to view articles using this component"
                  >
                    <Eye className="w-3 h-3 text-blue-link" />
                    <span>
                      Used in <strong className="text-ink font-bold">{block.usedCount}</strong> {block.usedCount === 1 ? 'article' : 'articles'}
                    </span>
                  </button>
                </div>

                {/* Component Name & Shortcode copy bar */}
                <div>
                  <h3 className="text-base font-bold text-ink leading-tight">{block.name}</h3>
                  {block.description && (
                    <p className="text-xs text-fg-3 mt-1 line-clamp-2">{block.description}</p>
                  )}
                  <div className="flex items-center gap-2 mt-2.5">
                    <code className="text-xs font-mono font-bold text-ink bg-slate-100 border border-slate-200/90 px-2.5 py-1 rounded-lg select-all">
                      [[block:{block.slug}]]
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyTag(block.slug)}
                      className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg border border-[var(--line-2)] hover:bg-slate-50 text-fg-2 hover:text-ink transition-colors cursor-pointer"
                      title="Copy shortcode to clipboard"
                    >
                      {copiedSlug === block.slug ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-slate-500" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Miniature Component Visual Preview */}
                <div className="rounded-xl border border-[var(--line-2)]/60 bg-slate-50/60 p-3 overflow-hidden">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-fg-3 mb-2 flex items-center justify-between">
                    <span>Visual Preview</span>
                    <span className="font-semibold text-ink bg-slate-200/80 px-1.5 py-0.2 rounded">
                      {block.componentType}
                    </span>
                  </div>

                  <div className="scale-[0.92] origin-top-left pointer-events-none select-none max-h-56 overflow-hidden">
                    {renderBlockVisual(
                      block.componentType,
                      block.props || {},
                      block.contentBody || '',
                      block.name,
                      variables
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Card Footer Actions */}
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-[var(--line-2)] text-xs">
                <span className="text-[11px] text-fg-3">
                  Updated {new Date(block.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(block)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-ink transition-colors cursor-pointer shadow-3xs"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                    <span>Edit Defaults</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError(null)
                      setDeleteConfirmBlock(block)
                    }}
                    disabled={block.isSystem}
                    className={`inline-flex items-center gap-1 p-2 rounded-xl border transition-colors cursor-pointer ${
                      block.isSystem
                        ? 'border-transparent text-slate-300 cursor-not-allowed'
                        : 'border-slate-200 hover:border-rose-200 hover:bg-rose-50 text-slate-400 hover:text-rose-600'
                    }`}
                    title={block.isSystem ? 'System components cannot be deleted' : 'Delete component'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* DRAWER: Create / Edit Component */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        size="lg"
        title={editingBlock ? `Edit: ${editingBlock.name}` : 'New Reusable Component'}
        description={
          formBlockMode === 'global_synced'
            ? 'Updating a Global Synced Block automatically updates every article and landing page.'
            : 'Local templates act as starter blueprints for authors to customize per article.'
        }
        badge={
          <span
            className={`font-mono text-2xs px-2 py-0.5 rounded-full border font-semibold ${
              formBlockMode === 'global_synced'
                ? 'bg-blue-50 text-blue-800 border-blue-200'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
            }`}
          >
            {formBlockMode === 'global_synced' ? '⚡ Global Synced' : '📝 Local Template'}
          </span>
        }
        footer={
          <div className="flex items-center justify-between w-full">
            <button
              type="button"
              onClick={() => setIsDrawerOpen(false)}
              className="px-4 py-2 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-fg-2 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveBlock}
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-yellow text-ink text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer shadow-2xs disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving...' : editingBlock ? 'Save Changes' : 'Create Component'}</span>
            </button>
          </div>
        }
      >
        <form onSubmit={handleSaveBlock} className="space-y-5 font-sans pb-6">
          {saveError && (
            <div className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-xs text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

          {/* Archetype Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-ink uppercase tracking-wider">
                1. Select Component Archetype
              </label>
              <span className="text-[11px] text-fg-3">
                Choose what type of component you want to build
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {COMPONENT_ARCHETYPES.map((arch) => {
                const isSelected = formComponentType === arch.id
                return (
                  <button
                    key={arch.id}
                    type="button"
                    onClick={() => {
                      setFormComponentType(arch.id)
                      if (!editingBlock) {
                        setFormName(arch.name)
                        setFormSlug(
                          arch.id === 'custom_html'
                            ? `custom-${Date.now().toString().slice(-4)}`
                            : `${arch.id}-${Date.now().toString().slice(-4)}`
                        )
                      }
                      setFormCategory(arch.defaultCategory)
                      setFormProps(arch.defaultProps)
                      setFormContentBody(arch.defaultBody)
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative ${
                      isSelected
                        ? 'border-ink bg-slate-900 text-white shadow-sm ring-1 ring-ink'
                        : 'border-[var(--line-2)] bg-white hover:bg-slate-50 text-ink'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xl select-none">{arch.icon}</span>
                      <span
                        className={`text-[9.5px] font-mono uppercase font-bold px-1.5 py-0.2 rounded ${
                          isSelected ? 'bg-yellow text-ink' : 'bg-slate-100 text-fg-3'
                        }`}
                      >
                        {arch.tag}
                      </span>
                    </div>
                    <div className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-ink'}`}>
                      {arch.name}
                    </div>
                    <p
                      className={`text-[10.5px] mt-0.5 line-clamp-2 leading-relaxed ${
                        isSelected ? 'text-slate-300' : 'text-fg-3'
                      }`}
                    >
                      {arch.description}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Block Mode Switcher: Global Synced vs Local Template */}
          <div>
            <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-2">
              2. Component Mode
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormBlockMode('global_synced')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  formBlockMode === 'global_synced'
                    ? 'border-blue-500 bg-blue-50/60 shadow-2xs'
                    : 'border-[var(--line-2)] bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-ink flex items-center gap-1">
                    ⚡ Global Synced
                  </span>
                  {formBlockMode === 'global_synced' && <Check className="w-3.5 h-3.5 text-blue-600" />}
                </div>
                <p className="text-[11px] text-fg-3 mt-1 leading-relaxed">
                  Single source of truth. Edit here, and it updates across all articles automatically.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setFormBlockMode('local_template')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  formBlockMode === 'local_template'
                    ? 'border-emerald-500 bg-emerald-50/60 shadow-2xs'
                    : 'border-[var(--line-2)] bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-ink flex items-center gap-1">
                    📝 Local Template
                  </span>
                  {formBlockMode === 'local_template' && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                </div>
                <p className="text-[11px] text-fg-3 mt-1 leading-relaxed">
                  Starter template. When inserted into an article, authors can customize its text locally.
                </p>
              </button>
            </div>
          </div>

          {/* Name & Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                Component Name *
              </label>
              <input
                type="text"
                value={formName}
                onChange={(e) => {
                  setFormName(e.target.value)
                  if (!editingBlock) {
                    setFormSlug(e.target.value.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-'))
                  }
                }}
                placeholder="e.g. Cohort 1 Launch Callout"
                className="w-full rounded-xl border border-[var(--line-2)] p-2.5 text-xs font-semibold text-ink focus:border-[var(--yellow)] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                Shortcode Slug *
              </label>
              <input
                type="text"
                value={formSlug}
                onChange={(e) => setFormSlug(e.target.value)}
                placeholder="e.g. cohort-1-launch"
                disabled={editingBlock?.isSystem}
                className="w-full rounded-xl border border-[var(--line-2)] p-2.5 text-xs font-mono text-ink focus:border-[var(--yellow)] focus:outline-none disabled:bg-slate-100 disabled:text-slate-500"
                required
              />
              <span className="text-[11px] text-fg-3 mt-0.5 block">
                Inserted in articles as <code className="font-mono bg-slate-100 px-1 rounded">[[block:{formSlug || 'slug'}]]</code>
              </span>
            </div>
          </div>

          {/* Category & Widget Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                Category
              </label>
              <CustomSelect
                value={formCategory}
                onChange={setFormCategory}
                options={[
                  { value: 'Custom HTML', label: 'Custom HTML & Tailwind' },
                  { value: 'CTA', label: 'Call to Action (CTA)' },
                  { value: 'Quotes', label: 'Quotes & Testimonials' },
                  { value: 'Metrics', label: 'Metrics & Stats' },
                  { value: 'Notices', label: 'Notices & Advisories' },
                  { value: 'Admissions', label: 'Admissions & Cohorts' },
                  { value: 'Summary', label: 'Summary & Takeaways' },
                  { value: 'Media', label: 'Media & Video' },
                ]}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                Widget Archetype
              </label>
              <CustomSelect
                value={formComponentType}
                onChange={(val) => {
                  const arch = COMPONENT_ARCHETYPES.find((a) => a.id === val)
                  setFormComponentType(val)
                  if (arch) {
                    setFormCategory(arch.defaultCategory)
                    setFormProps(arch.defaultProps)
                    setFormContentBody(arch.defaultBody)
                  }
                }}
                options={COMPONENT_ARCHETYPES.map((a) => ({
                  value: a.id,
                  label: `${a.icon} ${a.name}`,
                }))}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
              Editorial Usage Guidelines
            </label>
            <input
              type="text"
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="e.g. Insert near the 30% mark of long-form articles to promote admissions."
              className="w-full rounded-xl border border-[var(--line-2)] p-2.5 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none"
            />
          </div>

          {/* DYNAMIC FORM SECTION PER ARCHETYPE */}

          {/* 1. Custom HTML & Tailwind Builder */}
          {(formComponentType === 'custom_html' || formComponentType === 'html') && (
            <div className="rounded-xl border border-[var(--line-2)] p-4 space-y-3 bg-slate-50/50">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-ink uppercase tracking-wider flex items-center gap-1.5">
                  <span>💻</span>
                  <span>Custom HTML &amp; Tailwind Markup</span>
                </h4>
                <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">
                  Tailwind Supported
                </span>
              </div>

              {/* Starter Blueprints */}
              <div>
                <div className="text-[11px] font-mono text-fg-3 mb-1.5 font-medium">
                  Load Starter Blueprint:
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {HTML_STARTER_BLUEPRINTS.map((bp) => (
                    <button
                      key={bp.name}
                      type="button"
                      onClick={() => setFormContentBody(bp.html)}
                      className="px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-white text-[11px] font-medium text-fg-2 hover:text-ink hover:border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer shadow-3xs"
                    >
                      + {bp.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-2xs font-bold text-ink uppercase mb-1">
                  HTML &amp; Tailwind Code
                </label>
                <textarea
                  value={formContentBody}
                  onChange={(e) => setFormContentBody(e.target.value)}
                  rows={9}
                  placeholder='<div class="p-6 rounded-2xl border border-slate-200 bg-white">...</div>'
                  className="w-full rounded-xl border border-slate-700 p-3 text-xs font-mono leading-relaxed bg-slate-900 text-emerald-300 focus:outline-none focus:ring-1 focus:ring-yellow resize-y"
                  spellCheck={false}
                />
                <span className="text-[11px] text-fg-3 mt-1 block">
                  You can use standard HTML tags and any Tailwind classes (`rounded-2xl`, `bg-midnight`, `text-yellow`, `grid`, etc.).
                </span>
              </div>
            </div>
          )}

          {/* 2. Callout Card */}
          {formComponentType === 'callout' && (
            <div className="rounded-xl border border-[var(--line-2)] p-4 space-y-4 bg-slate-50/50">
              <h4 className="text-xs font-bold text-ink uppercase tracking-wider flex items-center gap-1.5">
                <span>⚡</span>
                <span>Callout Card Properties</span>
              </h4>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-2xs font-bold text-ink uppercase mb-1">Theme Variant</label>
                  <CustomSelect
                    value={formProps.variant || 'white'}
                    onChange={(val) => setFormProps((p) => ({ ...p, variant: val }))}
                    options={[
                      { value: 'white', label: 'White Surface (Subtle)' },
                      { value: 'navy', label: 'Midnight Navy (High Impact)' },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-2xs font-bold text-ink uppercase mb-1">Overline Badge</label>
                  <input
                    type="text"
                    value={formProps.overline || ''}
                    onChange={(e) => setFormProps((p) => ({ ...p, overline: e.target.value }))}
                    placeholder="e.g. Learn it by building it"
                    className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-2xs font-bold text-ink uppercase mb-1">Card Title</label>
                <input
                  type="text"
                  value={formProps.title || ''}
                  onChange={(e) => setFormProps((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Build your own AI agent in 12 weeks, in Pune."
                  className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs font-semibold text-ink focus:border-[var(--yellow)] focus:outline-none bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-2xs font-bold text-ink uppercase mb-1">CTA Button Text</label>
                  <input
                    type="text"
                    value={formProps.ctaText || ''}
                    onChange={(e) => setFormProps((p) => ({ ...p, ctaText: e.target.value }))}
                    placeholder="e.g. See the programme"
                    className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none bg-white"
                  />
                </div>
                <div>
                  <label className="block text-2xs font-bold text-ink uppercase mb-1">CTA Button Link</label>
                  <input
                    type="text"
                    value={formProps.ctaHref || ''}
                    onChange={(e) => setFormProps((p) => ({ ...p, ctaHref: e.target.value }))}
                    placeholder="e.g. /ai-programme"
                    className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none bg-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-2xs font-bold text-ink uppercase mb-1">Image Source (Optional)</label>
                <input
                  type="text"
                  value={formProps.imageSrc || ''}
                  onChange={(e) => setFormProps((p) => ({ ...p, imageSrc: e.target.value }))}
                  placeholder="e.g. /images/card-designers-ai-product-design-course-pune.jpg"
                  className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none bg-white font-mono"
                />
              </div>

              <div>
                <label className="block text-2xs font-bold text-ink uppercase mb-1">Body Description</label>
                <textarea
                  value={formContentBody}
                  onChange={(e) => setFormContentBody(e.target.value)}
                  rows={2}
                  placeholder="Supporting text inside the card..."
                  className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none bg-white"
                />
              </div>
            </div>
          )}

          {/* 3. Quote / Testimonial */}
          {(formComponentType === 'quote' || formComponentType === 'testimonial') && (
            <div className="rounded-xl border border-[var(--line-2)] p-4 space-y-4 bg-slate-50/50">
              <h4 className="text-xs font-bold text-ink uppercase tracking-wider flex items-center gap-1.5">
                <span>💬</span>
                <span>Quote &amp; Testimonial Properties</span>
              </h4>

              <div>
                <label className="block text-2xs font-bold text-ink uppercase mb-1">Quote Text *</label>
                <textarea
                  value={formContentBody}
                  onChange={(e) => setFormContentBody(e.target.value)}
                  rows={3}
                  placeholder="Write the quote statement or student testimonial..."
                  className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none bg-white"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-2xs font-bold text-ink uppercase mb-1">Author Name</label>
                  <input
                    type="text"
                    value={formProps.authorName || ''}
                    onChange={(e) => setFormProps((p) => ({ ...p, authorName: e.target.value }))}
                    placeholder="e.g. Aditi Sharma"
                    className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none bg-white font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-2xs font-bold text-ink uppercase mb-1">Role &amp; Designation</label>
                  <input
                    type="text"
                    value={formProps.authorRole || ''}
                    onChange={(e) => setFormProps((p) => ({ ...p, authorRole: e.target.value }))}
                    placeholder="e.g. Senior Product Designer"
                    className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-2xs font-bold text-ink uppercase mb-1">Company / Cohort</label>
                  <input
                    type="text"
                    value={formProps.company || ''}
                    onChange={(e) => setFormProps((p) => ({ ...p, company: e.target.value }))}
                    placeholder="e.g. Razorpay or Cohort 1"
                    className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none bg-white"
                  />
                </div>
                <div>
                  <label className="block text-2xs font-bold text-ink uppercase mb-1">Avatar Image URL (Optional)</label>
                  <input
                    type="text"
                    value={formProps.avatarSrc || ''}
                    onChange={(e) => setFormProps((p) => ({ ...p, avatarSrc: e.target.value }))}
                    placeholder="e.g. /images/avatars/aditi.jpg"
                    className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none bg-white font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 4. Stat & Metric Highlight */}
          {(formComponentType === 'stat' || formComponentType === 'metric') && (
            <div className="rounded-xl border border-[var(--line-2)] p-4 space-y-4 bg-slate-50/50">
              <h4 className="text-xs font-bold text-ink uppercase tracking-wider flex items-center gap-1.5">
                <span>📊</span>
                <span>Stat &amp; Metric Highlight Properties</span>
              </h4>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-2xs font-bold text-ink uppercase mb-1">Big Numeric Stat *</label>
                  <input
                    type="text"
                    value={formProps.value || ''}
                    onChange={(e) => setFormProps((p) => ({ ...p, value: e.target.value }))}
                    placeholder="e.g. ₹2,000 or 12 Weeks or 100%"
                    className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs font-bold text-ink focus:border-[var(--yellow)] focus:outline-none bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-2xs font-bold text-ink uppercase mb-1">Card Theme Variant</label>
                  <CustomSelect
                    value={formProps.variant || 'navy'}
                    onChange={(val) => setFormProps((p) => ({ ...p, variant: val }))}
                    options={[
                      { value: 'navy', label: 'Midnight Navy (Dark)' },
                      { value: 'yellow', label: 'Electric Yellow' },
                      { value: 'white', label: 'White Surface' },
                    ]}
                  />
                </div>
              </div>

              <div>
                <label className="block text-2xs font-bold text-ink uppercase mb-1">Metric Label *</label>
                <input
                  type="text"
                  value={formProps.label || ''}
                  onChange={(e) => setFormProps((p) => ({ ...p, label: e.target.value }))}
                  placeholder="e.g. Instant Tuition Credit Awarded"
                  className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs font-semibold text-ink focus:border-[var(--yellow)] focus:outline-none bg-white"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-2xs font-bold text-ink uppercase mb-1">Trend Badge (Optional)</label>
                  <input
                    type="text"
                    value={formProps.trendBadge || ''}
                    onChange={(e) => setFormProps((p) => ({ ...p, trendBadge: e.target.value }))}
                    placeholder="e.g. Instant Onboarding"
                    className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none bg-white"
                  />
                </div>
                <div>
                  <label className="block text-2xs font-bold text-ink uppercase mb-1">Supporting Subtext</label>
                  <input
                    type="text"
                    value={formProps.subtext || formContentBody || ''}
                    onChange={(e) => {
                      setFormProps((p) => ({ ...p, subtext: e.target.value }))
                      setFormContentBody(e.target.value)
                    }}
                    placeholder="e.g. Automatically deducted from your first invoice."
                    className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none bg-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 5. Notice / Alert Banner */}
          {(formComponentType === 'notice' || formComponentType === 'alert') && (
            <div className="rounded-xl border border-[var(--line-2)] p-4 space-y-4 bg-slate-50/50">
              <h4 className="text-xs font-bold text-ink uppercase tracking-wider flex items-center gap-1.5">
                <span>💡</span>
                <span>Notice &amp; Alert Banner Properties</span>
              </h4>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-2xs font-bold text-ink uppercase mb-1">Notice Variant</label>
                  <CustomSelect
                    value={formProps.variant || 'tip'}
                    onChange={(val) => setFormProps((p) => ({ ...p, variant: val }))}
                    options={[
                      { value: 'tip', label: '💡 Pro Tip (Yellow highlight)' },
                      { value: 'info', label: 'ℹ️ Important Note (Blue highlight)' },
                      { value: 'warning', label: '⚠️ Advisory Warning (Rose highlight)' },
                      { value: 'neutral', label: '📌 General Notice (Slate highlight)' },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-2xs font-bold text-ink uppercase mb-1">Banner Title</label>
                  <input
                    type="text"
                    value={formProps.title || ''}
                    onChange={(e) => setFormProps((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Important Note for Applicants"
                    className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs font-semibold text-ink focus:border-[var(--yellow)] focus:outline-none bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-2xs font-bold text-ink uppercase mb-1">Notice Message *</label>
                <textarea
                  value={formContentBody}
                  onChange={(e) => setFormContentBody(e.target.value)}
                  rows={3}
                  placeholder="Detailed explanation or advisory message..."
                  className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none bg-white"
                  required
                />
              </div>
            </div>
          )}

          {/* 6. Takeaways Box */}
          {formComponentType === 'takeaways' && (
            <div className="rounded-xl border border-[var(--line-2)] p-4 space-y-4 bg-slate-50/50">
              <h4 className="text-xs font-bold text-ink uppercase tracking-wider flex items-center gap-1.5">
                <span>📝</span>
                <span>Key Takeaways Properties</span>
              </h4>
              <div>
                <label className="block text-2xs font-bold text-ink uppercase mb-1">Title</label>
                <input
                  type="text"
                  value={formProps.title || 'Key takeaways'}
                  onChange={(e) => setFormProps((p) => ({ ...p, title: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs font-semibold text-ink focus:border-[var(--yellow)] focus:outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-2xs font-bold text-ink uppercase mb-1">Default Bullet Points (One per line)</label>
                <textarea
                  value={formContentBody}
                  onChange={(e) => setFormContentBody(e.target.value)}
                  rows={4}
                  placeholder="- Point 1\n- Point 2\n- Point 3"
                  className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs font-mono text-ink focus:border-[var(--yellow)] focus:outline-none bg-white"
                />
              </div>
            </div>
          )}

          {/* 7. Video Embed */}
          {(formComponentType === 'video' || formComponentType === 'media') && (
            <div className="rounded-xl border border-[var(--line-2)] p-4 space-y-4 bg-slate-50/50">
              <h4 className="text-xs font-bold text-ink uppercase tracking-wider flex items-center gap-1.5">
                <span>🎬</span>
                <span>Video &amp; Media Embed Properties</span>
              </h4>

              <div>
                <label className="block text-2xs font-bold text-ink uppercase mb-1">Video URL *</label>
                <input
                  type="text"
                  value={formProps.videoUrl || ''}
                  onChange={(e) => setFormProps((p) => ({ ...p, videoUrl: e.target.value }))}
                  placeholder="https://www.youtube.com/watch?v=... or https://loom.com/share/..."
                  className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs font-mono text-ink focus:border-[var(--yellow)] focus:outline-none bg-white"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-2xs font-bold text-ink uppercase mb-1">Video Title</label>
                  <input
                    type="text"
                    value={formProps.title || ''}
                    onChange={(e) => setFormProps((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Walkthrough: Level 2 Agentic Prototype"
                    className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none bg-white font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-2xs font-bold text-ink uppercase mb-1">Caption / Subtitle</label>
                  <input
                    type="text"
                    value={formProps.caption || ''}
                    onChange={(e) => setFormProps((p) => ({ ...p, caption: e.target.value }))}
                    placeholder="e.g. Demonstration of agent supervisory controls"
                    className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs text-fg-3 focus:border-[var(--yellow)] focus:outline-none bg-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Live Preview in Drawer */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-ink uppercase tracking-wider">
                Live Interactive Preview
              </label>
              <span className="text-[10px] font-mono text-fg-3 uppercase font-semibold">
                Type: {formComponentType}
              </span>
            </div>
            <div className="rounded-2xl border border-[var(--line-2)] p-4 sm:p-5 bg-canvas overflow-hidden">
              {renderBlockVisual(
                formComponentType,
                formProps,
                formContentBody,
                formName || 'Preview Component',
                variables
              )}
            </div>
          </div>
        </form>
      </Drawer>

      {/* DRAWER: Article Usage Inspector */}
      {inspectUsageBlock && (
        <Drawer
          isOpen={!!inspectUsageBlock}
          onClose={() => setInspectUsageBlock(null)}
          size="md"
          title={`Usage: ${inspectUsageBlock.name}`}
          description={`Actively embedded in ${inspectUsageBlock.usedCount} article(s).`}
          footer={
            <div className="flex justify-end w-full">
              <button
                type="button"
                onClick={() => setInspectUsageBlock(null)}
                className="px-4 py-2 rounded-xl bg-ink text-white text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          }
        >
          <div className="space-y-4 font-sans">
            <div className="p-3 rounded-xl bg-slate-50 border border-[var(--line-2)] text-xs text-fg-2">
              <span className="font-semibold text-ink">Shortcode Tag: </span>
              <code className="font-mono bg-white px-2 py-0.5 rounded border border-slate-200">
                [[block:{inspectUsageBlock.slug}]]
              </code>
            </div>

            {inspectUsageBlock.usedInArticles.length === 0 ? (
              <div className="text-center py-10 text-xs text-fg-3">
                No published or draft articles are currently embedding this block.
              </div>
            ) : (
              <div className="space-y-2.5">
                {inspectUsageBlock.usedInArticles.map((art) => (
                  <div
                    key={art.id}
                    className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 transition-colors"
                  >
                    <div className="min-w-0 pr-3">
                      <h5 className="text-xs font-bold text-ink truncate">{art.title}</h5>
                      <span className="font-mono text-[11px] text-fg-3">/blog/{art.slug}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded-full border ${
                          art.status === 'published'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {art.status}
                      </span>
                      <Link
                        href={`/admin/blogs/${art.uuid || art.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg border border-[var(--line-2)] text-ink hover:bg-white hover:border-slate-400 transition-colors"
                        title="Open article in dedicated editor"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Drawer>
      )}

      {/* MODAL: Delete Protection & Confirmation */}
      {deleteConfirmBlock && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl border border-[var(--line-2)] bg-white p-5 shadow-2xl space-y-4">
            {deleteConfirmBlock.usedCount > 0 ? (
              // PROTECTED FROM DELETE
              <>
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-rose-100 text-rose-600 shrink-0 mt-0.5">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-ink">Cannot Delete Active Component</h4>
                    <p className="text-xs text-fg-3 mt-1 leading-relaxed">
                      <strong className="text-ink">{deleteConfirmBlock.name}</strong> is currently embedded in{' '}
                      <strong className="text-rose-600">{deleteConfirmBlock.usedCount} article(s)</strong>.
                    </p>
                    <p className="text-xs text-fg-3 mt-1">
                      Deleting this component would break live articles. Please remove or replace the block in those articles before deleting.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--line-2)]">
                  <button
                    type="button"
                    onClick={() => {
                      const b = deleteConfirmBlock
                      setDeleteConfirmBlock(null)
                      setInspectUsageBlock(b)
                    }}
                    className="px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition-colors cursor-pointer"
                  >
                    View Affected Articles
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmBlock(null)}
                    className="px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-fg-2 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </>
            ) : (
              // SAFE TO DELETE
              <>
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-amber-100 text-amber-700 shrink-0 mt-0.5">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-ink">Delete Component?</h4>
                    <p className="text-xs text-fg-3 mt-1 leading-relaxed">
                      Are you sure you want to permanently delete <strong className="text-ink">{deleteConfirmBlock.name}</strong>?
                      This component is not currently used in any articles.
                    </p>
                  </div>
                </div>

                {deleteError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    {deleteError}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--line-2)]">
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmBlock(null)}
                    disabled={isDeleting}
                    className="px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-fg-2 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteConfirm}
                    disabled={isDeleting}
                    className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-colors cursor-pointer shadow-2xs disabled:opacity-50"
                  >
                    {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
