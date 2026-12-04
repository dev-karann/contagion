'use client'

import React, { useState, useEffect, useTransition, useMemo } from 'react'
import {
  Mail,
  Send,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  FileText,
  Clock,
  ExternalLink,
} from 'lucide-react'
import { DownloadableDocument } from '@/db/schema'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import {
  UniversalCommunicationStudio,
  TestCommunicationModal,
  UniversalCommunicationData,
} from '@/components/admin/communication'
import { AdminBottomSaveBar } from '@/app/(admin)/admin/_components/AdminBottomSaveBar'
import { DynamicVariableItem, DynamicVariableCategory } from '@/components/admin/email/DynamicVariablesModal'
import {
  getDocumentCommunicationDataAction,
  saveDocumentCommunicationDataAction,
} from '@/app/(admin)/_actions/documentActions'

interface DocumentsEmailTabProps {
  documents: DownloadableDocument[]
  onNotify: (type: 'success' | 'error', message: string) => void
  defaultRecipientEmail?: string
}

export function DocumentsEmailTab({
  documents,
  onNotify,
  defaultRecipientEmail = 'hello@studioincubator.com',
}: DocumentsEmailTabProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>('all')
  const [isCustom, setIsCustom] = useState<boolean>(false)
  const [updatedAt, setUpdatedAt] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [isSaving, setIsSaving] = useState<boolean>(false)

  // Test communication modal state
  const [testCommModalOpen, setTestCommModalOpen] = useState(false)
  const [testCommInitialChannel, setTestCommInitialChannel] = useState<'email' | 'whatsapp'>('email')

  const [, startTransition] = useTransition()

  // Outbound communications state (Email + WhatsApp, Candidate + Admin Alert)
  const [commData, setCommData] = useState<UniversalCommunicationData>({
    sendToCandidate: true,
    candidateSubject: 'Your {{document_title}} — {{studio_name}}',
    candidateHtml: '',
    candidateRecipientEmail: 'sameer.joshi@example.com',
    candidateRecipientName: 'Sameer Joshi',

    sendToAdmin: true,
    adminSubject: '[Document Download Alert] {{recipient_name}} — {{document_title}}',
    adminHtml: '',
    adminRecipients: defaultRecipientEmail,

    sendWhatsappCandidate: true,
    candidateWhatsappMessage: '',

    sendWhatsappAdmin: true,
    adminWhatsappMessage: '',
    adminWhatsappPhone: '+91 70305 08811',
  })

  // Load communication data for the selected document scope
  useEffect(() => {
    let active = true
    setIsLoading(true)

    startTransition(async () => {
      try {
        const res = await getDocumentCommunicationDataAction(
          selectedSlug === 'all' ? undefined : selectedSlug
        )
        if (!active) return
        if (res.success) {
          setCommData(res.data)
          setIsCustom(res.isCustom)
          setUpdatedAt(res.updatedAt || null)
        }
      } catch {
        if (active) onNotify('error', 'Failed to load document communication templates.')
      } finally {
        if (active) setIsLoading(false)
      }
    })

    return () => {
      active = false
    }
  }, [selectedSlug])

  // Save changes handler (used by toolbar and Ctrl+S)
  const handleSaveCommunications = async () => {
    if (!commData.candidateSubject.trim()) {
      onNotify('error', 'Please provide a candidate email subject line.')
      return
    }
    if (!commData.candidateHtml.trim()) {
      onNotify('error', 'Please provide candidate email HTML content.')
      return
    }

    setIsSaving(true)
    try {
      const res = await saveDocumentCommunicationDataAction({
        documentSlug: selectedSlug === 'all' ? undefined : selectedSlug,
        data: commData,
      })

      if (res.success) {
        setIsCustom(true)
        setUpdatedAt(new Date().toISOString())
        onNotify('success', res.message)
      } else {
        onNotify('error', res.error || 'Failed to save communication templates.')
      }
    } catch {
      onNotify('error', 'An error occurred while saving communication templates.')
    } finally {
      setIsSaving(false)
    }
  }

  // Document scope dropdown options
  const scopeOptions = useMemo(() => {
    return [
      {
        value: 'all',
        label: 'Default: All Documents Fallback (document_dispatch)',
      },
      ...documents.map((d) => ({
        value: d.slug,
        label: `${d.title} (${d.slug})`,
      })),
    ]
  }, [documents])

  const selectedDoc = useMemo(() => {
    return selectedSlug === 'all' ? null : documents.find((d) => d.slug === selectedSlug)
  }, [selectedSlug, documents])

  // Dynamic variables palette specifically tailored for document delivery
  const documentVariables: DynamicVariableItem[] = useMemo(() => {
    return [
      // Document delivery
      {
        tag: '{{document_title}}',
        key: 'document_title',
        label: 'Document Title',
        desc: 'Full publication title configured in Library',
        sample: selectedDoc?.title || 'AI Programme Guide (PDF)',
        category: 'document',
      },
      {
        tag: '{{download_url}}',
        key: 'download_url',
        label: 'Cryptographic Download URL',
        desc: 'Time-expiring direct download link for PDF',
        sample: 'https://www.studioincubator.com/d/sample_token',
        category: 'document',
      },
      {
        tag: '{{view_url}}',
        key: 'view_url',
        label: 'Protected Reader URL',
        desc: 'Canvas-rendered protected online reader link',
        sample: 'https://www.studioincubator.com/d/sample_token?view=1',
        category: 'document',
      },
      {
        tag: '{{expiry_hours}}',
        key: 'expiry_hours',
        label: 'Expiry Hours Window',
        desc: 'Hours until link expires (e.g. 168 hours / 7 days)',
        sample: String(selectedDoc?.expiryHours || 168),
        category: 'document',
      },
      {
        tag: '{{recipient_name}}',
        key: 'recipient_name',
        label: 'Candidate Full Name',
        desc: 'Candidate recipient name (e.g. Sameer Joshi)',
        sample: 'Sameer Joshi',
        category: 'candidate',
      },
      {
        tag: '{{first_name}}',
        key: 'first_name',
        label: 'Candidate First Name',
        desc: 'First name for warm salutations (e.g. Sameer)',
        sample: 'Sameer',
        category: 'candidate',
      },
      {
        tag: '{{email}}',
        key: 'email',
        label: 'Candidate Email',
        desc: 'Candidate email address for verification',
        sample: 'sameer.joshi@example.com',
        category: 'candidate',
      },
      {
        tag: '{{phone}}',
        key: 'phone',
        label: 'Candidate Phone',
        desc: 'Candidate telephone number with country code',
        sample: '+91 98220 12345',
        category: 'candidate',
      },

      // Programme
      {
        tag: '{{cohort_name}}',
        key: 'cohort_name',
        label: 'Cohort Name',
        desc: 'Active cohort descriptor (e.g. Cohort 1)',
        sample: 'Cohort 1',
        category: 'programme',
      },
      {
        tag: '{{cohort_start_date}}',
        key: 'cohort_start_date',
        label: 'Cohort Start Date',
        desc: 'Cohort start date or TBA fallback',
        sample: 'TBA',
        category: 'programme',
      },
      {
        tag: '{{standard_fee}}',
        key: 'standard_fee',
        label: 'Standard Tuition Fee',
        desc: 'Standard fee without discounts',
        sample: '₹1,50,000',
        category: 'programme',
      },
      {
        tag: '{{launch_offer_fee}}',
        key: 'launch_offer_fee',
        label: 'Launch Offer Fee',
        desc: 'Subsidized baseline tuition fee',
        sample: '₹1,30,000',
        category: 'programme',
      },

      // Studio
      {
        tag: '{{studio_name}}',
        key: 'studio_name',
        label: 'Studio Name',
        desc: 'Studio Incubator',
        sample: 'Studio Incubator',
        category: 'studio',
      },
      {
        tag: '{{studio_phone}}',
        key: 'studio_phone',
        label: 'Desk Phone',
        desc: 'Faculty admissions desk telephone',
        sample: '+91 70305 08811',
        category: 'studio',
      },
      {
        tag: '{{support_email}}',
        key: 'support_email',
        label: 'Support Email',
        desc: 'Official support & admissions email',
        sample: 'hello@studioincubator.com',
        category: 'studio',
      },
      {
        tag: '{{studio_address}}',
        key: 'studio_address',
        label: 'Campus Location',
        desc: 'Physical studio address in Shivajinagar, Pune',
        sample: 'Shivajinagar, Pune 411005',
        category: 'studio',
      },
    ]
  }, [selectedDoc])

  return (
    <div className="space-y-6">
      {/* Universal Communication Studio in Stacked Layout (Matches Journey Automations) */}
      {isLoading ? (
        <div className="p-12 text-center bg-white border border-[var(--line-2)] rounded-2xl">
          <div className="w-6 h-6 border-2 border-[var(--ink)]/30 border-t-[var(--ink)] rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-mono text-[var(--fg-2)]">Loading document communications studio...</p>
        </div>
      ) : (
        <UniversalCommunicationStudio
          data={commData}
          onChange={(updates) => setCommData((prev) => ({ ...prev, ...updates }))}
          variables={documentVariables}
          templateSelector={
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-2xs font-mono font-semibold uppercase tracking-wider text-[var(--fg-3)]">
                  Mapped Document Scope &amp; Layout
                </label>
                <span className="px-2 py-0.5 rounded-full text-2xs font-mono font-semibold bg-purple-50 text-purple-800 border border-purple-200">
                  {selectedSlug === 'all' ? 'Universal Fallback' : 'Custom Scope'}
                </span>
              </div>
              <CustomSelect
                value={selectedSlug}
                onChange={setSelectedSlug}
                options={scopeOptions}
                sizeVariant="sm"
              />
              <span className="text-2xs text-[var(--dim)] mt-1 block">
                {selectedSlug === 'all'
                  ? 'Universal fallback template applied to all downloadable documents.'
                  : `Customized template layout for ${selectedDoc?.title || selectedSlug}.`}
              </span>
            </div>
          }
          eventTimingDescription={`Fires immediately upon verified request for ${selectedSlug === 'all' ? 'any downloadable document' : selectedDoc?.title || selectedSlug}. Generates time-expiring cryptographic download link.`}
          variableCategories={[
            { id: 'document', label: 'Document Delivery', color: 'purple' },
            { id: 'candidate', label: 'Candidate & Recipient', color: 'blue' },
            { id: 'programme', label: 'Programme & Schedule', color: 'purple' },
            { id: 'studio', label: 'Studio Campus', color: 'emerald' },
          ] satisfies DynamicVariableCategory[]}
          triggerKey="document"
          folderSlug="email-assets"
          sampleOverrides={{
            document_title: selectedDoc?.title || 'AI Programme Guide (PDF)',
            download_url: 'https://www.studioincubator.com/d/sample_token',
            view_url: 'https://www.studioincubator.com/d/sample_token?view=1',
            expiry_hours: String(selectedDoc?.expiryHours || 168),
            recipient_name: 'Sameer Joshi',
            first_name: 'Sameer',
            email: 'sameer.joshi@example.com',
            phone: '+91 98220 12345',
          }}
          onNotify={(type, msg) => onNotify(type === 'error' ? 'error' : 'success', msg)}
        />
      )}

      {/* Spacer for Fixed Bottom Save Bar */}
      <AdminBottomSaveBar.Spacer />

      {/* Fixed Bottom Save & Testing Action Bar */}
      <AdminBottomSaveBar
        onSave={handleSaveCommunications}
        isSaving={isSaving}
        saveLabel="Save Document Communications"
        savingLabel="Saving Communications..."
        showShortcut={true}
        leftSlot={
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                setTestCommInitialChannel('email')
                setTestCommModalOpen(true)
              }}
              className="btn btn-sm !bg-white !text-[var(--ink)] !border !border-[var(--line-2)] hover:!bg-slate-100 flex items-center gap-1.5 text-xs font-medium cursor-pointer shadow-2xs"
              title="Send test document email via SMTP"
            >
              <Mail className="w-3.5 h-3.5 text-blue-600" />
              <span>Send Test Email</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTestCommInitialChannel('whatsapp')
                setTestCommModalOpen(true)
              }}
              className="btn btn-sm !bg-white !text-emerald-700 !border !border-emerald-200 hover:!bg-emerald-50 flex items-center gap-1.5 text-xs font-semibold cursor-pointer shadow-2xs"
              title="Send test document WhatsApp via GoWA"
            >
              <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
              <span>Send Test WhatsApp</span>
            </button>

            <span className="hidden xl:inline text-2xs font-mono text-[var(--dim)] border-l border-[var(--line-2)] pl-2">
              Scope:{' '}
              <strong className="text-[var(--ink)]">
                {selectedSlug === 'all' ? 'All Documents Fallback' : selectedDoc?.title || selectedSlug}
              </strong>
            </span>
          </div>
        }
      />

      {/* Test Communication Modal */}
      <TestCommunicationModal
        isOpen={testCommModalOpen}
        onClose={() => setTestCommModalOpen(false)}
        data={commData}
        triggerKey="document"
        defaultEmail={defaultRecipientEmail}
        defaultPhone="+91 70305 08822"
        initialChannel={testCommInitialChannel}
        onNotify={(type, msg) => onNotify(type, msg)}
      />
    </div>
  )
}
