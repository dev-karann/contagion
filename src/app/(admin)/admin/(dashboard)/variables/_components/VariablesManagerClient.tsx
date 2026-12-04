'use client'

import React, { useState, useMemo } from 'react'
import {
  GlobalVariableItem,
  updateGlobalVariableAction,
  resetGlobalVariableAction,
  createCustomGlobalVariableAction,
  deleteCustomGlobalVariableAction,
} from '@/app/(admin)/_actions/variableActions'
import {
  CATEGORY_TABS,
  VariableCategory,
  VariablesManagerClientProps,
} from './types'
import { VariableTableRow } from './VariableTableRow'
import { AddVariableModal } from './AddVariableModal'
import {
  Search,
  Plus,
  Braces,
  Globe,
  Building2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Filter,
} from 'lucide-react'

export const VariablesManagerClient: React.FC<VariablesManagerClientProps> = ({
  initialVariables,
}) => {
  const [variables, setVariables] = useState<GlobalVariableItem[]>(initialVariables)
  const [selectedCategory, setSelectedCategory] = useState<VariableCategory>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [onlyCustomized, setOnlyCustomized] = useState(false)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message })
    setTimeout(() => setToast((prev) => (prev?.message === message ? null : prev)), 3500)
  }

  // Summary Metrics
  const metrics = useMemo(() => {
    const total = variables.length
    const urlsCount = variables.filter(
      (v) =>
        v.key.includes('url') ||
        v.key.includes('link') ||
        v.value.startsWith('http') ||
        v.value.startsWith('/')
    ).length
    const studioCount = variables.filter((v) => v.category === 'studio').length
    const customizedCount = variables.filter((v) => v.value !== v.defaultValue).length

    return { total, urlsCount, studioCount, customizedCount }
  }, [variables])

  // Filtered Variables
  const filteredVariables = useMemo(() => {
    return variables.filter((v) => {
      // Customized only filter
      if (onlyCustomized && v.value === v.defaultValue) {
        return false
      }

      // Category filter
      if (selectedCategory === 'urls') {
        const isUrlItem =
          v.category === 'urls' ||
          [
            'programme_url', 'booking_url', 'student_work_url', 'fees_url', 'apply_url',
            'faqs_url', 'portal_url', 'login_url', 'assessment_url', 'site_url',
            'privacy_url', 'terms_url'
          ].includes(v.key)
        if (!isUrlItem) return false
      } else if (selectedCategory === 'social') {
        if (!['linkedin_url', 'instagram_url', 'facebook_url', 'youtube_url', 'twitter_url'].includes(v.key) && v.category !== 'social') {
          return false
        }
      } else if (selectedCategory === 'studio') {
        if (v.category !== 'studio') return false
      } else if (selectedCategory === 'brand') {
        if (v.category !== 'brand' && !['video_url', 'video_title', 'logo_url', 'programme_schedule', 'duration'].includes(v.key)) {
          return false
        }
      } else if (selectedCategory === 'alumni') {
        if (v.category !== 'alumni' && !v.key.startsWith('alumni_')) return false
      } else if (selectedCategory === 'custom') {
        if (v.isSystem && v.category !== 'custom') return false
      } else if (selectedCategory !== 'all') {
        if (v.category !== selectedCategory) return false
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim()
        const matchKey = v.key.toLowerCase().includes(q)
        const matchToken = v.token.toLowerCase().includes(q)
        const matchLabel = v.label.toLowerCase().includes(q)
        const matchDesc = (v.description || '').toLowerCase().includes(q)
        const matchVal = (v.value || '').toLowerCase().includes(q)
        return matchKey || matchToken || matchLabel || matchDesc || matchVal
      }

      return true
    })
  }, [variables, selectedCategory, searchQuery, onlyCustomized])

  // Handlers
  const handleSaveVariable = async (key: string, value: string): Promise<boolean> => {
    const res = await updateGlobalVariableAction(key, value)
    if (res.success && res.variable) {
      setVariables((prev) =>
        prev.map((v) => (v.key === key ? res.variable! : v))
      )
      showToast('success', `Updated {{${key}}} successfully!`)
      return true
    } else {
      showToast('error', res.error || 'Failed to save variable.')
      return false
    }
  }

  const handleResetVariable = async (key: string): Promise<boolean> => {
    const res = await resetGlobalVariableAction(key)
    if (res.success && res.variable) {
      setVariables((prev) =>
        prev.map((v) => (v.key === key ? res.variable! : v))
      )
      showToast('success', `Reset {{${key}}} to default value.`)
      return true
    } else {
      showToast('error', res.error || 'Failed to reset variable.')
      return false
    }
  }

  const handleCreateCustomVariable = async (data: {
    key: string
    label: string
    category: string
    value: string
    description?: string
  }): Promise<boolean> => {
    const res = await createCustomGlobalVariableAction(data)
    if (res.success && res.variable) {
      setVariables((prev) => [...prev, res.variable!])
      showToast('success', `Created custom variable {{${res.variable.key}}}!`)
      return true
    } else {
      showToast('error', res.error || 'Failed to create variable.')
      return false
    }
  }

  const handleDeleteCustomVariable = async (key: string): Promise<boolean> => {
    const res = await deleteCustomGlobalVariableAction(key)
    if (res.success) {
      setVariables((prev) => prev.filter((v) => v.key !== key))
      showToast('success', `Deleted custom variable {{${key}}}.`)
      return true
    } else {
      showToast('error', res.error || 'Failed to delete variable.')
      return false
    }
  }

  return (
    <div className="space-y-5 max-w-7xl mx-auto font-sans pb-20">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold animate-in fade-in slide-in-from-bottom-3 duration-200 ${
            toast.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
              : 'bg-red-50 text-red-900 border-red-300'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--yellow)]/30 border border-[var(--yellow)] flex items-center justify-center text-[var(--ink)] shadow-2xs">
              <Braces className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[var(--ink)] tracking-tight">
                Global Variables &amp; Fixed Values
              </h1>
              <p className="text-xs text-[var(--fg-2)] mt-0.5">
                Central registry for fixed URLs, institute details, and template tokens. Changes resolve immediately across journeys and portals.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff945] border border-[var(--yellow)] shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Custom Variable</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-white shadow-2xs">
          <div className="flex items-center justify-between text-[var(--dim)] mb-1">
            <span className="text-2xs font-mono uppercase tracking-wider font-semibold">Total Variables</span>
            <Braces className="w-4 h-4 text-[var(--ink)]" />
          </div>
          <div className="text-xl font-bold text-[var(--ink)] font-mono">{metrics.total}</div>
          <div className="text-3xs text-[var(--dim)] mt-0.5">System &amp; custom tokens</div>
        </div>

        <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-white shadow-2xs">
          <div className="flex items-center justify-between text-[var(--dim)] mb-1">
            <span className="text-2xs font-mono uppercase tracking-wider font-semibold">Configured URLs</span>
            <Globe className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-xl font-bold text-blue-700 font-mono">{metrics.urlsCount}</div>
          <div className="text-3xs text-[var(--dim)] mt-0.5">Syllabus, booking &amp; legal links</div>
        </div>

        <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-white shadow-2xs">
          <div className="flex items-center justify-between text-[var(--dim)] mb-1">
            <span className="text-2xs font-mono uppercase tracking-wider font-semibold">Campus &amp; Social</span>
            <Building2 className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-xl font-bold text-purple-700 font-mono">{metrics.studioCount}</div>
          <div className="text-3xs text-[var(--dim)] mt-0.5">Phone, WhatsApp, address &amp; socials</div>
        </div>

        <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-white shadow-2xs">
          <div className="flex items-center justify-between text-[var(--dim)] mb-1">
            <span className="text-2xs font-mono uppercase tracking-wider font-semibold">Custom Overrides</span>
            <Sparkles className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-bold text-emerald-700 font-mono">{metrics.customizedCount}</div>
          <div className="text-3xs text-[var(--dim)] mt-0.5">Customized vs defaults</div>
        </div>
      </div>

      {/* Filter Bar & Search */}
      <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-white shadow-2xs space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--dim)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by variable token (e.g. {{programme_url}}), label, or URL..."
              className="w-full pl-9 pr-14 py-2 rounded-lg border border-[var(--line-2)] bg-slate-50 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:outline-none focus:border-[var(--yellow)] focus:bg-white transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-2xs text-[var(--dim)] hover:text-[var(--ink)] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Quick Filter: Show Customized Only */}
          <button
            type="button"
            onClick={() => setOnlyCustomized((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer shrink-0 ${
              onlyCustomized
                ? 'bg-amber-100 text-amber-900 border-amber-300'
                : 'bg-white text-[var(--fg-2)] border-[var(--line-2)] hover:bg-slate-50'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Customized ({metrics.customizedCount})</span>
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
          {CATEGORY_TABS.map((tab) => {
            const isActive = selectedCategory === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[var(--ink)] text-[var(--yellow)] shadow-xs'
                    : 'bg-slate-100 text-[var(--fg-2)] hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Variables Table Treatment */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-2xs text-[var(--fg-3)] px-1">
          <span>
            Showing <strong className="text-[var(--ink)]">{filteredVariables.length}</strong> of {variables.length} variables
          </span>
          <span className="font-mono text-3xs text-[var(--dim)]">
            Click any token badge to copy tag
          </span>
        </div>

        <div className="rounded-2xl border border-[var(--line-2)] bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto max-h-[720px] overflow-y-auto">
            <table className="w-full text-left border-collapse min-w-[880px]">
              <thead className="sticky top-0 z-10 bg-slate-100/95 backdrop-blur-xs border-b border-[var(--line-2)] shadow-2xs">
                <tr className="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-3)]">
                  <th className="py-3 px-4 font-semibold w-[220px]">Variable Token</th>
                  <th className="py-3 px-4 font-semibold w-[200px]">Label &amp; Purpose</th>
                  <th className="py-3 px-3 font-semibold w-[100px]">Category</th>
                  <th className="py-3 px-4 font-semibold min-w-[280px]">Live Configured Value</th>
                  <th className="py-3 px-3 font-semibold w-[90px] text-center">Status</th>
                  <th className="py-3 px-4 font-semibold w-[130px] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line-2)]/60 bg-white">
                {filteredVariables.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500">
                      <Braces className="w-8 h-8 text-[var(--dim)] mx-auto mb-2 opacity-60" />
                      <div className="text-xs font-bold text-[var(--ink)]">No variables found</div>
                      <div className="text-2xs text-[var(--fg-2)] mt-1">
                        Try adjusting your search query or category filter.
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredVariables.map((variable) => (
                    <VariableTableRow
                      key={variable.key}
                      variable={variable}
                      onSave={handleSaveVariable}
                      onReset={handleResetVariable}
                      onDelete={handleDeleteCustomVariable}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Custom Variable Modal */}
      <AddVariableModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleCreateCustomVariable}
      />
    </div>
  )
}
