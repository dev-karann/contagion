'use client'

import React, { useState } from 'react'
import { WebsiteSectionsTab } from './types'
import LogosTab from './tabs/LogosTab'
import TestimonialsTab from './tabs/TestimonialsTab'
import StudioPhotosTab from './tabs/StudioPhotosTab'
import {
  type WebsiteSectionData,
  updateWebsiteSectionAction,
} from '@/app/(admin)/_actions/websiteSectionActions'
import { Check, Loader2, ExternalLink, Sparkles, Building2, MessageSquare, Camera } from 'lucide-react'

interface WebsiteSectionsClientProps {
  initialData: {
    hiredBy: WebsiteSectionData
    testimonials: WebsiteSectionData
    studioPhotos: WebsiteSectionData
  }
}

export default function WebsiteSectionsClient({ initialData }: WebsiteSectionsClientProps) {
  const [activeTab, setActiveTab] = useState<WebsiteSectionsTab>('logos')
  const [hiredBy, setHiredBy] = useState<WebsiteSectionData>(initialData.hiredBy)
  const [testimonials, setTestimonials] = useState<WebsiteSectionData>(initialData.testimonials)
  const [studioPhotos, setStudioPhotos] = useState<WebsiteSectionData>(initialData.studioPhotos)

  const [isSaving, setIsSaving] = useState(false)
  const [saveStatus, setSaveStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  // Save current active tab or all
  const handleSave = async () => {
    setIsSaving(true)
    setSaveStatus(null)
    try {
      let res
      if (activeTab === 'logos') {
        res = await updateWebsiteSectionAction('hired_by', hiredBy)
      } else if (activeTab === 'testimonials') {
        res = await updateWebsiteSectionAction('testimonials', testimonials)
      } else {
        res = await updateWebsiteSectionAction('studio_photos', studioPhotos)
      }

      if (res.success) {
        setSaveStatus({ type: 'success', message: `${activeTab.toUpperCase()} section saved and pages revalidated.` })
        setTimeout(() => setSaveStatus(null), 4000)
      } else {
        setSaveStatus({ type: 'error', message: res.message || 'Failed to save changes.' })
      }
    } catch (err: any) {
      setSaveStatus({ type: 'error', message: err?.message || 'Unexpected error while saving.' })
    } finally {
      setIsSaving(false)
    }
  }

  // Quick stats
  const activeLogosCount = hiredBy.items.filter((i) => i.isActive).length
  const activeReviewsCount = testimonials.items.filter((i) => i.isActive).length
  const activePhotosCount = studioPhotos.items.filter((i) => i.isActive).length

  return (
    <div className="space-y-6 font-sans w-full">
      {/* Top Header Bar */}
      <div className="bg-white border border-[var(--line-2)] rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-2xs font-mono font-medium bg-[var(--yellow)]/30 text-[var(--ink)] border border-[var(--yellow)]">
              <Sparkles className="w-3 h-3 text-[var(--ink)]" />
              MARKETING SHOWCASES
            </span>
            <span className="text-2xs font-mono text-fg-3 uppercase">Dynamic Content Studio</span>
          </div>
          <h1 className="text-xl font-bold text-ink">Website Sections</h1>
          <p className="text-xs-plus text-fg-2 mt-0.5">
            Configure partner logos, alumni testimonials, and studio photos across home and course pages.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-fg-2 hover:text-ink bg-canvas hover:bg-canvas-subtle border border-[var(--line-2)] rounded-lg transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Preview Live</span>
          </a>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--yellow)] hover:brightness-95 text-ink transition-all shadow-sm disabled:opacity-50"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Save Section</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Save feedback toast */}
      {saveStatus && (
        <div
          className={`px-4 py-2.5 rounded-lg text-xs font-medium border flex items-center justify-between ${
            saveStatus.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          <span>{saveStatus.message}</span>
          <button
            onClick={() => setSaveStatus(null)}
            className="text-2xs underline hover:opacity-80 ml-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Compact Segmented Tabs */}
      <div className="flex border-b border-[var(--line-2)] gap-2">
        <button
          onClick={() => setActiveTab('logos')}
          className={`flex items-center gap-2 pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
            activeTab === 'logos'
              ? 'border-[var(--ink)] text-ink'
              : 'border-transparent text-fg-2 hover:text-ink'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Company Logos</span>
          <span className="px-1.5 py-0.5 rounded-full text-2xs bg-canvas font-mono text-fg-3">
            {activeLogosCount}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('testimonials')}
          className={`flex items-center gap-2 pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
            activeTab === 'testimonials'
              ? 'border-[var(--ink)] text-ink'
              : 'border-transparent text-fg-2 hover:text-ink'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Alumni Testimonials</span>
          <span className="px-1.5 py-0.5 rounded-full text-2xs bg-canvas font-mono text-fg-3">
            {activeReviewsCount}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('photos')}
          className={`flex items-center gap-2 pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
            activeTab === 'photos'
              ? 'border-[var(--ink)] text-ink'
              : 'border-transparent text-fg-2 hover:text-ink'
          }`}
        >
          <Camera className="w-4 h-4" />
          <span>Inside the Studio</span>
          <span className="px-1.5 py-0.5 rounded-full text-2xs bg-canvas font-mono text-fg-3">
            {activePhotosCount}
          </span>
        </button>
      </div>

      {/* Active Tab Panel */}
      <div>
        {activeTab === 'logos' && (
          <LogosTab
            label={hiredBy.label || ''}
            title={hiredBy.title || ''}
            subtitle={hiredBy.subtitle || ''}
            items={hiredBy.items}
            onUpdateHeader={(fields) => setHiredBy((prev) => ({ ...prev, ...fields }))}
            onUpdateItems={(items) => setHiredBy((prev) => ({ ...prev, items }))}
          />
        )}

        {activeTab === 'testimonials' && (
          <TestimonialsTab
            label={testimonials.label || ''}
            title={testimonials.title || ''}
            subtitle={testimonials.subtitle || ''}
            config={testimonials.config || {}}
            items={testimonials.items}
            onUpdateHeader={(fields) => setTestimonials((prev) => ({ ...prev, ...fields }))}
            onUpdateItems={(items) => setTestimonials((prev) => ({ ...prev, items }))}
          />
        )}

        {activeTab === 'photos' && (
          <StudioPhotosTab
            label={studioPhotos.label || ''}
            title={studioPhotos.title || ''}
            subtitle={studioPhotos.subtitle || ''}
            config={studioPhotos.config || {}}
            items={studioPhotos.items}
            onUpdateHeader={(fields) => setStudioPhotos((prev) => ({ ...prev, ...fields }))}
            onUpdateItems={(items) => setStudioPhotos((prev) => ({ ...prev, items }))}
          />
        )}
      </div>
    </div>
  )
}
