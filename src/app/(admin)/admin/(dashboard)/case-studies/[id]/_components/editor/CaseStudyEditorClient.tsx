'use client'

import React, { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Layers, Briefcase, Globe, CheckCircle2, AlertCircle, X } from 'lucide-react'
import type { CaseStudySectionInstance } from '@/db/schema'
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

interface CaseStudyEditorClientProps {
  initialCaseStudy: CaseStudyWithCategories
  categories: CaseStudyCategorySummary[]
  contentBlocks: Array<{ slug: string; name: string; componentType: string }>
}

type EditorTab = 'sections' | 'details' | 'seo'

export function CaseStudyEditorClient({
  initialCaseStudy,
  categories,
  contentBlocks,
}: CaseStudyEditorClientProps) {
  const router = useRouter()
  const [isSaving, startSaving] = useTransition()
  const [activeTab, setActiveTab] = useState<EditorTab>('sections')
  const [viewMode, setViewMode] = useState<'split' | 'editor' | 'preview'>('split')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isDirty, setIsDirty] = useState(false)
  const [lastSavedText, setLastSavedText] = useState<string | undefined>(undefined)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  )

  const { splitPercent, isDragging, containerRef, handleMouseDown } = useSplitResizer(33)

  const [title, setTitle] = useState(initialCaseStudy.title)
  const [slug] = useState(initialCaseStudy.slug)
  const [status, setStatus] = useState<CaseStudyStatus>(
    initialCaseStudy.status === 'published' || initialCaseStudy.status === 'archived'
      ? initialCaseStudy.status
      : 'draft'
  )
  const [sections, setSections] = useState<CaseStudySectionInstance[]>(
    Array.isArray(initialCaseStudy.sections) ? initialCaseStudy.sections : []
  )
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    initialCaseStudy.sections?.[0]?.id || null
  )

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
    metaTitle: initialCaseStudy.metaTitle || '',
    metaDescription: initialCaseStudy.metaDescription || '',
    ogImage: initialCaseStudy.ogImage || '',
    canonicalUrl: initialCaseStudy.canonicalUrl || '',
  })

  const selectedSection = sections.find((s) => s.id === selectedSectionId) || null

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

  const handleAddSection = (type: string) => {
    const newSec = createSectionInstance(type)
    const idx = sections.findIndex((s) => s.id === selectedSectionId)
    const next = [...sections]
    if (idx >= 0) {
      next.splice(idx + 1, 0, newSec)
    } else {
      next.push(newSec)
    }
    setSections(next)
    setSelectedSectionId(newSec.id)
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

          <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
            {activeTab === 'sections' && (
              <>
                <SectionStackSidebar
                  sections={sections}
                  selectedId={selectedSectionId}
                  onSelect={setSelectedSectionId}
                  onAddClick={() => setIsAddModalOpen(true)}
                  onToggleVisibility={handleToggleVisibility}
                  onMove={handleMoveSection}
                  onReorder={handleReorderSection}
                  onDuplicate={handleDuplicateSection}
                  onRemove={handleRemoveSection}
                />

                <SectionInspectorForm
                  section={selectedSection}
                  contentBlocks={contentBlocks}
                  onUpdateSection={handleUpdateSection}
                />
              </>
            )}

            {activeTab === 'details' && (
              <CaseStudyDetailsTab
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
            setActiveTab('sections')
          }}
          contentBlocks={contentBlocks}
        />
      </div>

      <AddSectionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSelect={handleAddSection}
      />
    </div>
  )
}
