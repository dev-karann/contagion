'use client'

import React, { useState, useTransition, useMemo, useEffect } from 'react'
import {
  Inbox,
  Send,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  X,
  Mail,
  Users,
} from 'lucide-react'
import {
  FormSubmissionItem,
  updateLeadStatusAction,
  deleteLeadAction,
  InquiryDraftData,
} from '@/app/(admin)/admin/_actions/leadActions'
import {
  EmailBlastItem,
  AudienceCounts,
} from '@/app/(admin)/admin/_actions/blastActions'
import { AdminTabs } from '@/app/(admin)/admin/_components/AdminTabs'
import { EmailTemplateItem } from '@/app/(admin)/admin/_actions/emailActions'
import {
  FormConfigItem,
  INITIAL_FORM_CONFIGS,
  getLeadDisplayName,
} from '../../leads/_components/types'
import { EmailBlastManager } from '../../email-templates/_components/EmailBlastManager'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { ConfirmDialog, ConfirmDialogConfig } from '@/components/ui/ConfirmDialog'
import { CompactInquiryRow } from './inquiries/CompactInquiryRow'
import { InquiryDossierView } from './inquiries/InquiryDossierView'

import type { GlobalVariableItem } from '@/app/(admin)/_actions/variableActions'

interface InboxClientProps {
  initialLeads: FormSubmissionItem[]
  initialBlasts: EmailBlastItem[]
  availableTemplates: EmailTemplateItem[]
  audienceCounts: AudienceCounts
  formConfigs: FormConfigItem[]
  initialTab?: 'inquiries' | 'broadcasts'
  initialFormFilter?: string
  initialSelectedId?: number
  supportEmail: string
  customGlobalVariables?: GlobalVariableItem[]
}

function formatRelativeTime(dateInput: Date | string) {
  const d = new Date(dateInput)
  if (isNaN(d.getTime())) return ''
  const now = new Date()
  const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  }
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) {
    return d.toLocaleDateString('en-IN', { weekday: 'short' })
  }
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export function InboxClient({
  initialLeads,
  initialBlasts,
  availableTemplates,
  audienceCounts,
  formConfigs,
  initialTab = 'inquiries',
  initialFormFilter = 'all',
  initialSelectedId,
  supportEmail,
  customGlobalVariables = [],
}: InboxClientProps) {
  const [activeTab, setActiveTab] = useState<'inquiries' | 'broadcasts'>(initialTab)

  // Handle tab change with URL search param and localStorage persistence
  const handleTabChange = (tabId: string) => {
    const nextTab = tabId as 'inquiries' | 'broadcasts'
    setActiveTab(nextTab)
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('admin_inbox_active_tab', nextTab)
      } catch {}
      const url = new URL(window.location.href)
      if (nextTab === 'broadcasts') {
        url.searchParams.set('tab', 'broadcasts')
      } else {
        url.searchParams.delete('tab')
      }
      const qs = url.searchParams.toString()
      window.history.replaceState(null, '', url.pathname + (qs ? `?${qs}` : ''))
    }
  }

  // Sync tab from URL query params and localStorage on client mount
  useEffect(() => {
    if (typeof window === 'undefined') return
    const url = new URL(window.location.href)
    const tabParam = url.searchParams.get('tab')
    if (tabParam === 'broadcasts' || tabParam === 'inquiries') {
      setActiveTab(tabParam)
      try {
        localStorage.setItem('admin_inbox_active_tab', tabParam)
      } catch {}
    } else {
      try {
        const savedTab = localStorage.getItem('admin_inbox_active_tab')
        if (savedTab === 'broadcasts') {
          setActiveTab('broadcasts')
          url.searchParams.set('tab', 'broadcasts')
          window.history.replaceState(null, '', url.pathname + `?${url.searchParams.toString()}`)
        }
      } catch {}
    }
  }, [])
  const [leads, setLeads] = useState<FormSubmissionItem[]>(initialLeads)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [formFilter, setFormFilter] = useState<string>(initialFormFilter)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [isMobileDetailOpen, setIsMobileDetailOpen] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)

  const initialLead = useMemo(() => {
    if (initialSelectedId) {
      const match = leads.find((l) => l.id === initialSelectedId)
      if (match) return match
    }
    return leads[0] || null
  }, [initialSelectedId, leads])

  const [selectedLead, setSelectedLead] = useState<FormSubmissionItem | null>(initialLead)

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3500)
  }

  const getFormMeta = (formName: string) => {
    const found = formConfigs.find((f) => f.slug === formName || f.id === formName)
    if (found) return found
    const readable = formName
      .replace(/[_-]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
    return {
      name: readable,
      badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
    }
  }

  // Filtered leads based on search, status, and form
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (statusFilter !== 'all' && lead.status !== statusFilter) return false
      if (formFilter !== 'all' && lead.formName !== formFilter) return false
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim()
        const dataValues = Object.values(lead.data).map((v) =>
          typeof v === 'object' ? JSON.stringify(v) : String(v).toLowerCase()
        )
        const matchData = dataValues.some((v) => v.includes(query))
        const formMeta = getFormMeta(lead.formName)
        const matchForm = formMeta.name.toLowerCase().includes(query)
        if (!matchData && !matchForm) return false
      }
      return true
    })
  }, [leads, statusFilter, formFilter, searchQuery])

  // Count new leads for badge
  const newLeadsCount = useMemo(() => {
    return leads.filter((l) => l.status === 'new').length
  }, [leads])

  const handleStatusChange = (id: number, newStatus: string) => {
    startTransition(async () => {
      const res = await updateLeadStatusAction(id, newStatus)
      if (res.success) {
        setLeads((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
        )
        if (selectedLead && selectedLead.id === id) {
          setSelectedLead((prev) => (prev ? { ...prev, status: newStatus } : null))
        }
        showToast(`Inquiry #${id} marked as ${newStatus}.`)
      } else {
        showToast(res.error || 'Failed to update status.')
      }
    })
  }

  const handleDeleteLead = (id: number) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete Inquiry Submission',
      description: (
        <span>
          Are you sure you want to permanently delete submission{' '}
          <strong className="text-[var(--ink)] font-semibold">#{id}</strong>? All captured form data
          and associated draft replies will be removed. This action cannot be undone.
        </span>
      ),
      confirmLabel: 'Delete Submission',
      cancelLabel: 'Cancel',
      variant: 'danger',
      requireConfirmationText: 'CONFIRM',
      onConfirm: async () => {
        const res = await deleteLeadAction(id)
        if (res.success) {
          setLeads((prev) => prev.filter((item) => item.id !== id))
          if (selectedLead && selectedLead.id === id) {
            const remaining = leads.filter((item) => item.id !== id)
            setSelectedLead(remaining[0] || null)
          }
          showToast(`Inquiry #${id} permanently deleted.`)
        } else {
          showToast(res.error || 'Failed to delete submission.')
        }
      },
    })
  }

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 1800)
  }

  const currentIdx = filteredLeads.findIndex((l) => l.id === selectedLead?.id)

  const handlePrev = () => {
    if (currentIdx > 0) {
      setSelectedLead(filteredLeads[currentIdx - 1])
    }
  }

  const handleNext = () => {
    if (currentIdx < filteredLeads.length - 1) {
      setSelectedLead(filteredLeads[currentIdx + 1])
    }
  }

  // Keyboard navigation shortcuts (j / k / Arrow keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return
      }
      if (activeTab !== 'inquiries') return

      if (e.key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault()
        if (currentIdx < filteredLeads.length - 1) {
          setSelectedLead(filteredLeads[currentIdx + 1])
        }
      } else if (e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault()
        if (currentIdx > 0) {
          setSelectedLead(filteredLeads[currentIdx - 1])
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeTab, currentIdx, filteredLeads])

  const handleReplySuccess = (updatedStatus = 'contacted') => {
    if (selectedLead) {
      setLeads((prev) =>
        prev.map((l) => {
          if (l.id === selectedLead.id) {
            const { replyDraft: _, ...dataWithoutDraft } = l.data
            return { ...l, status: updatedStatus, data: dataWithoutDraft }
          }
          return l
        })
      )
      setSelectedLead((prev) => {
        if (!prev) return null
        const { replyDraft: _, ...dataWithoutDraft } = prev.data
        return { ...prev, status: updatedStatus, data: dataWithoutDraft }
      })
    }
    showToast(`Reply sent successfully! Inquiry marked as ${updatedStatus}.`)
  }

  const handleDraftSaved = (draft: InquiryDraftData) => {
    if (selectedLead) {
      setLeads((prev) =>
        prev.map((l) =>
          l.id === selectedLead.id
            ? { ...l, data: { ...l.data, replyDraft: draft } }
            : l
        )
      )
      setSelectedLead((prev) =>
        prev ? { ...prev, data: { ...prev.data, replyDraft: draft } } : null
      )
      showToast('Draft reply saved.')
    }
  }

  const handleDraftDiscarded = () => {
    if (selectedLead) {
      setLeads((prev) =>
        prev.map((l) => {
          if (l.id === selectedLead.id) {
            const { replyDraft: _, ...dataWithoutDraft } = l.data
            return { ...l, data: dataWithoutDraft }
          }
          return l
        })
      )
      setSelectedLead((prev) => {
        if (!prev) return null
        const { replyDraft: _, ...dataWithoutDraft } = prev.data
        return { ...prev, data: dataWithoutDraft }
      })
      showToast('Draft discarded.')
    }
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[var(--ink)] text-[var(--yellow)] border border-[var(--yellow)]/30 shadow-2xl animate-in slide-in-from-bottom-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Top Header: Title & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">
              Inbox &amp; Outreach
            </h1>
            <span className="text-xs font-mono text-[var(--dim)] bg-slate-100 px-2 py-0.5 rounded-md border border-[var(--line-2)]">
              {leads.length} inquiries &middot; {initialBlasts.length} broadcasts
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--fg-2)] mt-0.5 max-w-2xl">
            Review inbound prospect inquiries, send direct staff replies, and broadcast announcements to student cohorts.
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <AdminTabs
        tabs={[
          {
            id: 'inquiries',
            label: 'Inbound Inquiries',
            icon: <Inbox className="w-3.5 h-3.5" />,
            badge: leads.length,
          },
          {
            id: 'broadcasts',
            label: 'Student Broadcasts & Email Blasts',
            icon: <Send className="w-3.5 h-3.5" />,
            badge: initialBlasts.length,
          },
        ]}
        activeTab={activeTab}
        onChange={handleTabChange}
      />

      {/* TAB 1: GMAIL-STYLE INBOUND INQUIRIES WORKSPACE */}
      {activeTab === 'inquiries' && (
        <div className="space-y-4">
          {/* Top Filter Bar */}
          <div className="p-3 bg-white rounded-2xl border border-[var(--line-2)] shadow-2xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
              {/* Search input */}
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-[var(--dim)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by submitter name, email, subject, keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--dim)] hover:text-ink cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Form Filter Dropdown */}
              <div className="w-56 shrink-0">
                <CustomSelect
                  value={formFilter}
                  onChange={(val) => setFormFilter(val)}
                  options={[
                    { value: 'all', label: `All Forms (${leads.length})` },
                    ...formConfigs.map((f) => ({
                      value: f.id,
                      label: `${f.name} (${leads.filter((l) => l.formName === f.id).length})`,
                    })),
                  ]}
                  sizeVariant="sm"
                />
              </div>
            </div>

            {/* Status Filter Pills */}
            <div className="flex items-center gap-1 p-1 bg-slate-50 border border-[var(--line-2)] rounded-xl">
              {[
                { id: 'all', label: 'All', count: leads.length },
                {
                  id: 'new',
                  label: 'New',
                  count: leads.filter((l) => l.status === 'new').length,
                },
                {
                  id: 'contacted',
                  label: 'Contacted',
                  count: leads.filter((l) => l.status === 'contacted').length,
                },
                {
                  id: 'closed',
                  label: 'Closed',
                  count: leads.filter((l) => l.status === 'closed').length,
                },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setStatusFilter(pill.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    statusFilter === pill.id
                      ? 'bg-[var(--ink)] text-white shadow-xs'
                      : 'text-[var(--fg-2)] hover:text-ink hover:bg-white'
                  }`}
                >
                  {pill.label} ({pill.count})
                </button>
              ))}
            </div>
          </div>

          {/* Active Filter Summary Chips */}
          {(statusFilter !== 'all' || formFilter !== 'all' || searchQuery) && (
            <div className="flex items-center gap-2 text-xs text-[var(--fg-2)]">
              <span>Filtered:</span>
              <span className="font-bold text-ink">{filteredLeads.length} matches</span>
              {formFilter !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-3xs font-mono">
                  Form: {getFormMeta(formFilter).name}
                </span>
              )}
              {statusFilter !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-3xs font-mono">
                  Status: {statusFilter}
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all')
                  setFormFilter('all')
                  setSearchQuery('')
                }}
                className="text-xs text-[var(--dim)] hover:text-ink underline cursor-pointer ml-auto"
              >
                Reset filters
              </button>
            </div>
          )}

          {/* Empty State */}
          {filteredLeads.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-[var(--dim)]">
                <Inbox className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[var(--ink)]">No inquiries found</h3>
              <p className="text-xs text-[var(--dim)] max-w-sm mx-auto">
                No inbound submissions match your current filters. Clear filters or wait for website visitors to submit forms.
              </p>
            </div>
          ) : (
            /* Gmail-Style Master-Detail Two-Column Layout */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: Compact Gmail-Style Inquiries Rail (4 cols on xl, 5 cols on lg) */}
              <div className="lg:col-span-5 xl:col-span-4 rounded-2xl border border-[var(--line-2)] bg-white shadow-2xs overflow-hidden">
                {/* Rail Header */}
                <div className="p-3 bg-slate-50 border-b border-[var(--line-2)] flex items-center justify-between text-2xs font-mono text-[var(--dim)]">
                  <span>{filteredLeads.length} Conversations</span>
                  <span className="text-3xs text-[var(--dim)]">Press &apos;j&apos; / &apos;k&apos; to navigate</span>
                </div>

                {/* Compact List Scrollable Container */}
                <div className="divide-y divide-[var(--line-2)] max-h-[calc(100vh-250px)] min-h-[540px] overflow-y-auto">
                  {filteredLeads.map((lead) => (
                    <CompactInquiryRow
                      key={lead.id}
                      lead={lead}
                      isSelected={selectedLead?.id === lead.id}
                      onSelect={() => {
                        setSelectedLead(lead)
                        setIsMobileDetailOpen(true)
                      }}
                      getFormMeta={getFormMeta}
                      formatTime={formatRelativeTime}
                    />
                  ))}
                </div>
              </div>

              {/* Right Column: Gmail-Style Reading Pane & Inline Composer (7 cols on lg, 8 cols on xl) */}
              <div className="hidden lg:block lg:col-span-7 xl:col-span-8 sticky top-4">
                {selectedLead ? (
                  <InquiryDossierView
                    lead={selectedLead}
                    currentIndex={currentIdx}
                    totalCount={filteredLeads.length}
                    isPending={isPending}
                    supportEmail={supportEmail}
                    onStatusChange={handleStatusChange}
                    onDelete={handleDeleteLead}
                    onPrev={handlePrev}
                    onNext={handleNext}
                    onCopy={handleCopy}
                    copiedKey={copiedKey}
                    getFormMeta={getFormMeta}
                    onReplySuccess={handleReplySuccess}
                    onDraftSaved={handleDraftSaved}
                    onDraftDiscarded={handleDraftDiscarded}
                    onShowToast={showToast}
                  />
                ) : (
                  <div className="p-12 text-center rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
                    <p className="text-xs text-[var(--dim)]">Select an inquiry to view details and reply.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Mobile Dossier Drawer */}
          {isMobileDetailOpen && selectedLead && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 lg:hidden">
              <div className="w-full max-w-2xl bg-white rounded-t-3xl sm:rounded-2xl max-h-[92vh] overflow-y-auto p-4 sm:p-6 shadow-2xl relative">
                <button
                  type="button"
                  onClick={() => setIsMobileDetailOpen(false)}
                  className="absolute right-4 top-4 p-2 rounded-full bg-slate-100 text-ink hover:bg-slate-200 transition-colors z-10"
                >
                  <X className="w-4 h-4" />
                </button>
                <InquiryDossierView
                  lead={selectedLead}
                  currentIndex={currentIdx}
                  totalCount={filteredLeads.length}
                  isPending={isPending}
                  supportEmail={supportEmail}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDeleteLead}
                  onPrev={handlePrev}
                  onNext={handleNext}
                  onCopy={handleCopy}
                  copiedKey={copiedKey}
                  getFormMeta={getFormMeta}
                  onReplySuccess={(status) => {
                    handleReplySuccess(status)
                    setIsMobileDetailOpen(false)
                  }}
                  onDraftSaved={handleDraftSaved}
                  onDraftDiscarded={handleDraftDiscarded}
                  onShowToast={showToast}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: STUDENT BROADCASTS & EMAIL BLASTS */}
      {activeTab === 'broadcasts' && (
        <div className="bg-white rounded-2xl border border-[var(--line-2)] p-6 shadow-2xs">
          <EmailBlastManager
            initialBlasts={initialBlasts}
            availableTemplates={availableTemplates}
            audienceCounts={audienceCounts}
            customGlobalVariables={customGlobalVariables}
            defaultTestEmail={supportEmail}
          />
        </div>
      )}

      {/* REUSABLE CONFIRM DIALOG */}
      <ConfirmDialog
        dialog={confirmDialog}
        onClose={() => setConfirmDialog(null)}
      />
    </div>
  )
}
