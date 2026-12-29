'use client'

import React, { useMemo, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  Layers,
  Briefcase,
  Globe,
  CheckCircle2,
  AlertCircle,
  X,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Trash2,
} from 'lucide-react'
import type { CaseStudyRevision, CaseStudySectionInstance } from '@/db/schema'
import { saveCaseStudyFullAction } from '@/app/(admin)/_actions/caseStudyActions'
import { createSectionInstance } from '@/components/case-study/sections/presets'
import { useSplitResizer } from '@/app/(admin)/admin/(dashboard)/blogs/_hooks/useSplitResizer'
import type {
  CaseStudyCategorySummary,
  CaseStudyStatus,
  CaseStudyWithCategories,
  CaseStudyWorkType,
} from '../../../_components/types'
import { CaseStudyEditorHeader } from './CaseStudyEditorHeader'
import { CaseStudyPreviewPane } from './CaseStudyPreviewPane'
import { SectionStackSidebar } from './SectionStackSidebar'
import { SectionInspectorForm } from './SectionInspectorForm'
import { AddSectionModal } from './AddSectionModal'
import { CaseStudyDetailsTab } from './CaseStudyDetailsTab'
import { CaseStudySeoTab } from './CaseStudySeoTab'
import { CaseStudyRevisionsDrawer } from './CaseStudyRevisionsDrawer'

interface CaseStudyEditorClientProps {
  initialCaseStudy: CaseStudyWithCategories
  categories: CaseStudyCategorySummary[]
  contentBlocks: Array<{ slug: string; name: string; componentType: string }>
  initialPageSeo?: {
    metaTitle?: string | null
    metaDescription?: string | null
    ogImage?: string | null
    canonicalUrl?: string | null
    keywords?: string | null
  } | null
}

type EditorTab = 'sections' | 'details' | 'seo'

export function CaseStudyEditorClient({
  initialCaseStudy,
  categories,
  contentBlocks,
  initialPageSeo,
}: CaseStudyEditorClientProps) {
  const router = useRouter()
  const [isSaving, startSaving] = useTransition()
  const [activeTab, setActiveTab] = useState<EditorTab>('sections')
  const [viewMode, setViewMode] = useState<'split' | 'editor' | 'preview'>('split')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isRevisionsOpen, setIsRevisionsOpen] = useState(false)
  const [isDirty, setIsDirty] = useState(false)
  const [lastSavedText, setLastSavedText] = useState<string | undefined>(undefined)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  )

  const { splitPercent, isDragging, containerRef, handleMouseDown } = useSplitResizer(33)
  const leftScrollRef = useRef<HTMLDivElement>(null)

  const [title, setTitle] = useState(initialCaseStudy.title)
  const [slug, setSlug] = useState(initialCaseStudy.slug)
  const [status, setStatus] = useState<CaseStudyStatus>(
    initialCaseStudy.status === 'published' || initialCaseStudy.status === 'archived'
      ? initialCaseStudy.status
      : 'draft'
  )
  const [sections, setSections] = useState<CaseStudySectionInstance[]>(
    Array.isArray(initialCaseStudy.sections) ? initialCaseStudy.sections : []
  )
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null)
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null)
  const [insertAtIndex, setInsertAtIndex] = useState<number | null>(null)

  const [details, setDetails] = useState({
    clientName: initialCaseStudy.clientName || '',
    year: initialCaseStudy.year || '',
    workType: (initialCaseStudy.workType === 'concept' ? 'concept' : 'commissioned') as CaseStudyWorkType,
    excerpt: initialCaseStudy.excerpt || '',
    categorySlugs: initialCaseStudy.categorySlugs,
    primaryCategorySlug: initialCaseStudy.primaryCategorySlug || '',
    coverImage: initialCaseStudy.coverImage || '',
    coverImageAlt: initialCaseStudy.coverImageAlt || '',
    hoverImage: initialCaseStudy.hoverImage || '',
    deliverables: Array.isArray(initialCaseStudy.deliverables) ? initialCaseStudy.deliverables : [],
    isFeatured: Boolean(initialCaseStudy.isFeatured),
    displayOrder: initialCaseStudy.displayOrder ?? 0,
  })

  const [seo, setSeo] = useState({
    metaTitle: initialPageSeo?.metaTitle || initialCaseStudy.metaTitle || '',
    metaDescription: initialPageSeo?.metaDescription || initialCaseStudy.metaDescription || '',
    ogImage: initialPageSeo?.ogImage || initialCaseStudy.ogImage || '',
    canonicalUrl: initialPageSeo?.canonicalUrl || initialCaseStudy.canonicalUrl || '',
    keywords: initialPageSeo?.keywords || '',
  })

  const editingSectionIndex = sections.findIndex((s) => s.id === editingSectionId)
  const editingSection = editingSectionIndex >= 0 ? sections[editingSectionIndex] : null

  const liveCaseStudy: CaseStudyWithCategories = useMemo(
    () => ({
      ...initialCaseStudy,
      title,
      slug,
      status,
      clientName: details.clientName || null,
      year: details.year || null,
      workType: details.workType,
      excerpt: details.excerpt || null,
      primaryCategorySlug: details.primaryCategorySlug || null,
      coverImage: details.coverImage || null,
      coverImageAlt: details.coverImageAlt || null,
      hoverImage: details.hoverImage || null,
      deliverables: details.deliverables,
      isFeatured: details.isFeatured,
      displayOrder: details.displayOrder,
      categorySlugs: details.categorySlugs,
      categories: categories
        .filter((c) => details.categorySlugs.includes(c.slug))
        .map((c) => ({ id: c.id, slug: c.slug, name: c.name })),
      sections,
    }),
    [initialCaseStudy, title, slug, status, details, categories, sections]
  )

  const markDirty = () => setIsDirty(true)

  const openAddModalAt = (index: number | null) => {
    setInsertAtIndex(index)
    setIsAddModalOpen(true)
  }

  const handleAddSection = (type: string) => {
    const newSec = createSectionInstance(type)
    const next = [...sections]
    if (insertAtIndex !== null && insertAtIndex >= 0 && insertAtIndex <= next.length) {
      next.splice(insertAtIndex, 0, newSec)
    } else {
      next.push(newSec)
    }
    setSections(next)
    setSelectedSectionId(newSec.id)
    setEditingSectionId(newSec.id)
    setInsertAtIndex(null)
    markDirty()
  }

  const handleToggleVisibility = (id: string) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isVisible: s.isVisible === false } : s))
    )
    markDirty()
  }

  const handleMoveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= sections.length) return
    const next = [...sections]
    ;[next[index], next[target]] = [next[target], next[index]]
    setSections(next)
    markDirty()
  }

  const handleReorderSection = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= sections.length ||
      toIndex >= sections.length
    ) {
      return
    }
    const next = [...sections]
    const [moved] = next.splice(fromIndex, 1)
    next.splice(toIndex, 0, moved)
    setSections(next)
    markDirty()
  }

  const handleDuplicateSection = (index: number) => {
    const source = sections[index]
    if (!source) return
    const copy: CaseStudySectionInstance = {
      ...JSON.parse(JSON.stringify(source)),
      id: `sec-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      adminLabel: `${source.adminLabel || source.type} (Copy)`,
    }
    const next = [...sections]
    next.splice(index + 1, 0, copy)
    setSections(next)
    setSelectedSectionId(copy.id)
    markDirty()
  }

  const handleRemoveSection = (id: string) => {
    const next = sections.filter((s) => s.id !== id)
    setSections(next)
    if (selectedSectionId === id) {
      setSelectedSectionId(next[0]?.id || null)
    }
    if (editingSectionId === id) {
      setEditingSectionId(null)
    }
    markDirty()
  }

  const handleUpdateSection = (updated: CaseStudySectionInstance) => {
    setSections((prev) => prev.map((s) => (s.id === updated.id ? updated : s)))
    markDirty()
  }

  const handleSave = (targetStatus: CaseStudyStatus) => {
    setFeedback(null)
    startSaving(async () => {
      const res = await saveCaseStudyFullAction({
        id: initialCaseStudy.id,
        title,
        slug,
        clientName: details.clientName,
        excerpt: details.excerpt,
        primaryCategorySlug: details.primaryCategorySlug,
        categorySlugs: details.categorySlugs,
        coverImage: details.coverImage,
        coverImageAlt: details.coverImageAlt,
        hoverImage: details.hoverImage,
        workType: details.workType,
        year: details.year,
        deliverables: details.deliverables,
        sections,
        metaTitle: seo.metaTitle,
        metaDescription: seo.metaDescription,
        ogImage: seo.ogImage,
        canonicalUrl: seo.canonicalUrl,
        keywords: seo.keywords,
        status: targetStatus,
        isFeatured: details.isFeatured,
        displayOrder: details.displayOrder,
      })

      if (!res.success) {
        setFeedback({ type: 'error', message: res.error || 'Failed to save case study.' })
        return
      }

      setStatus(targetStatus)
      setIsDirty(false)
      setLastSavedText(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
      setFeedback({
        type: 'success',
        message: targetStatus === 'published' ? 'Case study published.' : 'Draft saved.',
      })
      router.refresh()
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white overflow-hidden w-screen h-screen font-sans">
      <CaseStudyEditorHeader
        title={title}
        onTitleChange={(val) => {
          setTitle(val)
          markDirty()
        }}
        slug={slug}
        uuid={initialCaseStudy.uuid}
        status={status}
        isDirty={isDirty}
        isSaving={isSaving}
        lastSavedText={lastSavedText}
        viewMode={viewMode}
        setViewMode={setViewMode}
        onOpenRevisions={() => setIsRevisionsOpen(true)}
        onSave={handleSave}
      />

      {feedback && (
        <div
          className={`px-4 py-2 border-b flex items-center justify-between text-xs shrink-0 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Split Workspace Body */}
      <div ref={containerRef} className="flex-1 min-h-0 flex overflow-hidden relative select-none">
        {/* Left Pane: Section Stack + Inspector / Details / SEO */}
        <div
          style={{
            width: viewMode === 'editor' ? '100%' : viewMode === 'preview' ? '0%' : `${splitPercent}%`,
            display: viewMode === 'preview' ? 'none' : 'flex',
          }}
          className="flex flex-col min-h-0 border-r border-[var(--line-2)] bg-white overflow-hidden select-text"
        >
          {/* Underline Tabs matching BlogEditorClient */}
          <div className="flex items-center gap-1 border-b border-[var(--line-2)] bg-slate-50/50 px-4 shrink-0 overflow-x-auto [scrollbar-width:none]">
            {[
              { id: 'sections' as const, label: `Sections (${sections.length})`, icon: Layers },
              { id: 'details' as const, label: 'Project & Media', icon: Briefcase },
              { id: 'seo' as const, label: 'SEO & Social', icon: Globe },
            ].map((tab) => {
              const Icon = tab.icon
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[var(--ink)] text-[var(--ink)]'
                      : 'border-transparent text-slate-500 hover:text-[var(--ink)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>

          <div ref={leftScrollRef} className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3">
            {activeTab === 'sections' && !editingSection && (
              <SectionStackSidebar
                sections={sections}
                selectedId={selectedSectionId}
                onSelect={(id) => {
                  setSelectedSectionId(id)
                  document.getElementById(`cs-preview-sec-${id}`)?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                  })
                }}
                onEdit={(id) => {
                  setSelectedSectionId(id)
                  setEditingSectionId(id)
                }}
                onAddClick={() => openAddModalAt(null)}
                onInsertAt={(idx) => openAddModalAt(idx)}
                onToggleVisibility={handleToggleVisibility}
                onReorder={handleReorderSection}
                onDuplicate={handleDuplicateSection}
                onRemove={handleRemoveSection}
              />
            )}

            {activeTab === 'sections' && editingSection && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 bg-slate-50 border border-[var(--line-2)] rounded-xl px-2.5 py-2">
                  <button
                    type="button"
                    onClick={() => setEditingSectionId(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)] hover:text-blue-link cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>All Sections</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <span className="text-[11px] font-mono text-[var(--fg-3)] mr-1">
                      #{editingSectionIndex + 1} of {sections.length}
                    </span>
                    <button
                      type="button"
                      disabled={editingSectionIndex <= 0}
                      onClick={() => {
                        const prev = sections[editingSectionIndex - 1]
                        if (prev) {
                          setSelectedSectionId(prev.id)
                          setEditingSectionId(prev.id)
                        }
                      }}
                      className="p-1 rounded border border-[var(--line-2)] bg-white text-[var(--ink)] disabled:opacity-35 cursor-pointer"
                      title="Previous section"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={editingSectionIndex >= sections.length - 1}
                      onClick={() => {
                        const next = sections[editingSectionIndex + 1]
                        if (next) {
                          setSelectedSectionId(next.id)
                          setEditingSectionId(next.id)
                        }
                      }}
                      className="p-1 rounded border border-[var(--line-2)] bg-white text-[var(--ink)] disabled:opacity-35 cursor-pointer"
                      title="Next section"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleVisibility(editingSection.id)}
                      className={`p-1 rounded border border-[var(--line-2)] bg-white cursor-pointer ${
                        editingSection.isVisible !== false ? 'text-emerald-700' : 'text-[var(--dim)]'
                      }`}
                      title={editingSection.isVisible !== false ? 'Visible' : 'Hidden'}
                    >
                      {editingSection.isVisible !== false ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveSection(editingSection.id)}
                      className="p-1 rounded border border-rose-200 bg-rose-50 text-rose-600 cursor-pointer"
                      title="Remove section"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <SectionInspectorForm
                  section={editingSection}
                  contentBlocks={contentBlocks}
                  onUpdateSection={handleUpdateSection}
                />
              </div>
            )}

            {activeTab === 'details' && (
              <CaseStudyDetailsTab
                caseStudyId={initialCaseStudy.id}
                title={title}
                onTitleChange={(val) => {
                  setTitle(val)
                  markDirty()
                }}
                slug={slug}
                onSlugChange={(val) => {
                  setSlug(val)
                  markDirty()
                }}
                status={status}
                onStatusChange={(val) => {
                  setStatus(val)
                  markDirty()
                }}
                {...details}
                categories={categories}
                onChange={(patch) => {
                  setDetails((prev) => ({ ...prev, ...patch }))
                  markDirty()
                }}
              />
            )}

            {activeTab === 'seo' && (
              <CaseStudySeoTab
                slug={slug}
                title={title}
                excerpt={details.excerpt}
                {...seo}
                onChange={(field, val) => {
                  setSeo((prev) => ({ ...prev, [field]: val }))
                  markDirty()
                }}
              />
            )}
          </div>
        </div>

        {/* Draggable Splitter Bar */}
        {viewMode === 'split' && (
          <div
            onMouseDown={handleMouseDown}
            className={`w-2.5 hover:w-3 cursor-col-resize flex items-center justify-center transition-all shrink-0 z-20 ${
              isDragging
                ? 'bg-[var(--yellow)]'
                : 'bg-slate-200 hover:bg-slate-300 border-x border-[var(--line-2)]/60'
            }`}
            title="Drag to resize editor and preview panes"
          >
            <div className="w-0.5 h-8 bg-slate-400 rounded-full" />
          </div>
        )}

        {/* Right Pane: Live Interactive Section Preview */}
        <CaseStudyPreviewPane
          viewMode={viewMode}
          splitPercent={splitPercent}
          caseStudy={liveCaseStudy}
          sections={sections}
          selectedSectionId={selectedSectionId}
          onSelectSection={(id) => {
            setSelectedSectionId(id)
            setEditingSectionId(id)
            setActiveTab('sections')
            if (viewMode === 'preview') {
              setViewMode('split')
            }
            leftScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          onInsertAt={(idx) => openAddModalAt(idx)}
          contentBlocks={contentBlocks}
        />
      </div>

      <AddSectionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSelect={handleAddSection}
      />

      <CaseStudyRevisionsDrawer
        isOpen={isRevisionsOpen}
        onClose={() => setIsRevisionsOpen(false)}
        caseStudyId={initialCaseStudy.id}
        onRestore={(rev: CaseStudyRevision) => {
          const snap = (rev.metaSnapshot || {}) as Record<string, unknown>
          setTitle(rev.title)
          setSlug(rev.slug)
          setSections(Array.isArray(rev.sections) ? rev.sections : [])
          setSelectedSectionId(rev.sections?.[0]?.id || null)
          setEditingSectionId(null)
          setDetails((prev) => ({
            ...prev,
            clientName: typeof snap.clientName === 'string' ? snap.clientName : prev.clientName,
            year: typeof snap.year === 'string' ? snap.year : prev.year,
            workType:
              snap.workType === 'concept' || snap.workType === 'commissioned'
                ? snap.workType
                : prev.workType,
            excerpt: typeof snap.excerpt === 'string' ? snap.excerpt : prev.excerpt,
            coverImage: typeof snap.coverImage === 'string' ? snap.coverImage : prev.coverImage,
            coverImageAlt:
              typeof snap.coverImageAlt === 'string' ? snap.coverImageAlt : prev.coverImageAlt,
            hoverImage: typeof snap.hoverImage === 'string' ? snap.hoverImage : prev.hoverImage,
            deliverables: Array.isArray(snap.deliverables)
              ? (snap.deliverables as string[])
              : prev.deliverables,
            categorySlugs: Array.isArray(snap.categorySlugs)
              ? (snap.categorySlugs as string[])
              : prev.categorySlugs,
            primaryCategorySlug:
              typeof snap.primaryCategorySlug === 'string'
                ? snap.primaryCategorySlug
                : prev.primaryCategorySlug,
          }))
          setSeo((prev) => ({
            ...prev,
            metaTitle: typeof snap.metaTitle === 'string' ? snap.metaTitle : prev.metaTitle,
            metaDescription:
              typeof snap.metaDescription === 'string'
                ? snap.metaDescription
                : prev.metaDescription,
            ogImage: typeof snap.ogImage === 'string' ? snap.ogImage : prev.ogImage,
            canonicalUrl:
              typeof snap.canonicalUrl === 'string' ? snap.canonicalUrl : prev.canonicalUrl,
            keywords: typeof snap.keywords === 'string' ? snap.keywords : prev.keywords,
          }))
          markDirty()
          setFeedback({
            type: 'success',
            message: 'Restored revision into editor — review in Live Preview and click Save to keep.',
          })
        }}
      />
    </div>
  )
}
