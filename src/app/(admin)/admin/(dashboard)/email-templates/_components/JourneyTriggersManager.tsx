'use client'

import React, { useState, useEffect, useTransition, useMemo, useRef } from 'react'
import {
  Zap,
  Clock,
  Send,
  Check,
  CheckCircle2,
  AlertCircle,
  Copy,
  ChevronRight,
  Settings,
  Mail,
  MessageSquare,
  RefreshCw,
  ExternalLink,
  Code,
  Eye,
  ShieldCheck,
  Sparkles,
  BookmarkPlus,
  Plus,
  Trash2,
  SlidersHorizontal,
  X,
  Search,
  Filter,
  Monitor,
  Smartphone,
  AlertTriangle,
  GraduationCap,
  Building2,
} from 'lucide-react'
import {
  JourneyTriggerItem,
  TriggerConditionRule,
  updateJourneyTriggerAction,
  createCustomTriggerAction,
  deleteCustomTriggerAction,
  sendTestTriggerEmailAction,
  runJourneyFollowupScanAction,
} from '@/app/(admin)/admin/_actions/triggerActions'
import { CronScheduleEditor } from './CronScheduleEditor'
import { EmailTemplateItem } from '@/app/(admin)/admin/_actions/emailActions'
import { saveCustomTemplateAction } from '@/app/(admin)/admin/_actions/blastActions'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import {
  interpolateEmailPreview,
  validateEmailVariables,
  VariableValidationResult,
  getVariablesForTrigger,
} from '@/lib/emailVariables'
import {
  DynamicVariablesModal,
  DynamicVariablesButton,
} from '@/components/admin/email/DynamicVariablesModal'
import { TriggerVariablePalette, CANDIDATE_VARIABLES, STUDIO_VARIABLES } from './TriggerVariablePalette'
import { EmailEditorWithPreview } from './EmailEditorWithPreview'
import {
  buildDefaultAdminAlertHtml,
  buildDefaultAdminAlertWhatsApp,
  buildDefaultAdminAlertSubject,
} from '@/lib/constants/defaultJourneyTriggers'
import { AdminBottomSaveBar } from '@/app/(admin)/admin/_components/AdminBottomSaveBar'
import { TestWhatsappTriggerModal } from './TestWhatsappTriggerModal'
import { CreateCustomTriggerModal } from './CreateCustomTriggerModal'
import { UniversalWhatsAppEditor } from '@/components/admin/communication/UniversalWhatsAppEditor'

interface JourneyTriggersManagerProps {
  initialTriggers: JourneyTriggerItem[]
  availableTemplates: EmailTemplateItem[]
  onTemplateAdded?: (tpl: EmailTemplateItem) => void
  triggerCreateModalSignal?: number
  triggerRunScanSignal?: number
  onScanStatusChange?: (isScanning: boolean) => void
  activeTriggerTab?: 'all' | 'custom'
  onTriggerTabChange?: (tab: 'all' | 'custom') => void
  defaultRecipientEmail?: string
  whatsappAdminAlertsEnabled?: boolean
  whatsappAdminAlertPhone?: string
}

export const AVAILABLE_VARIABLES = [...CANDIDATE_VARIABLES, ...STUDIO_VARIABLES]

export const CONDITION_FIELDS = [
  {
    value: 'status',
    label: 'Candidate Status',
    type: 'select' as const,
    options: [
      { value: 'pending_verification', label: 'Pending Verification' },
      { value: 'submitted', label: 'Assessment Submitted' },
      { value: 'under_review', label: 'Under Faculty Review' },
      { value: 'selected', label: 'Selected for Cohort' },
      { value: 'enrolled', label: 'Enrolled / Seat Reserved' },
      { value: 'rejected', label: 'Rejected / Not Selected' },
      { value: 'on_hold', label: 'On Hold' },
    ],
  },
  {
    value: 'cohort',
    label: 'Student Cohort',
    type: 'select' as const,
    options: [
      { value: 'cohort-1', label: 'Cohort 1' },
      { value: 'cohort-2', label: 'Cohort 2' },
      { value: 'cohort-3', label: 'Cohort 3' },
    ],
  },
  { value: 'credits', label: 'Tuition Credits Earned (₹)', type: 'number' as const, placeholder: 'e.g. 4000 or 6000' },
  { value: 'auto_score', label: 'Auto-Score Total (%)', type: 'number' as const, placeholder: 'e.g. 70 or 80' },
  { value: 'cards_read', label: 'Explored Cards Count', type: 'number' as const, placeholder: '0 to 5' },
  { value: 'background', label: 'Candidate Background', type: 'text' as const, placeholder: 'e.g. Design, Engineering, Product' },
  {
    value: 'route_track',
    label: 'Assessment Route Track',
    type: 'select' as const,
    options: [
      { value: 'early', label: 'Early Career Track' },
      { value: 'pro', label: 'Senior / Pro Track' },
      { value: 'founder', label: 'Founder Track' },
      { value: 'career_switcher', label: 'Career Switcher Track' },
    ],
  },
  {
    value: 'deposit_paid',
    label: 'Seat Deposit Status',
    type: 'select' as const,
    options: [
      { value: 'true', label: 'Deposit Paid' },
      { value: 'false', label: 'Deposit Not Paid' },
    ],
  },
  {
    value: 'video_status',
    label: 'Video Response Status',
    type: 'select' as const,
    options: [
      { value: 'recorded', label: 'Video Recorded & Uploaded' },
      { value: 'pending', label: 'Video Pending' },
    ],
  },
  { value: 'hours_since_signup', label: 'Hours Since Registration', type: 'number' as const, placeholder: 'e.g. 24, 48, 72' },
  {
    value: 'document_slug',
    label: 'Document / Guide Requested',
    type: 'select' as const,
    options: [
      { value: 'programme_guide', label: 'AI Programme Guide (programme_guide)' },
      { value: 'syllabus_pack', label: 'Syllabus Pack (syllabus_pack)' },
      { value: 'fee_structure', label: 'Fee Structure (fee_structure)' },
      { value: 'any', label: 'Any Downloadable Document' },
    ],
  },
  {
    value: 'document_viewed',
    label: 'Document Viewed Online (Reader)',
    type: 'select' as const,
    options: [
      { value: 'true', label: 'Viewed / Loaded in Reader (Yes)' },
      { value: 'false', label: 'Not Viewed Yet (No)' },
    ],
  },
  {
    value: 'document_download_count',
    label: 'Document Open / Fetch Count',
    type: 'number' as const,
    placeholder: 'e.g. 1 (viewed at least once) or 0',
  },
  {
    value: 'document_dispatched',
    label: 'Document Dispatched Status',
    type: 'select' as const,
    options: [
      { value: 'true', label: 'Dispatched to Candidate (Sent)' },
      { value: 'false', label: 'Pending Dispatch (Not Sent Yet)' },
    ],
  },
]

export const CONDITION_OPERATORS = [
  { value: 'equals', label: 'equals (=)' },
  { value: 'not_equals', label: 'does not equal (≠)' },
  { value: 'greater_than', label: 'greater than (>)' },
  { value: 'less_than', label: 'less than (<)' },
  { value: 'contains', label: 'contains' },
]

function formatRuleDisplay(rule: TriggerConditionRule): string {
  const fieldLabels: Record<string, string> = {
    status: 'Status',
    cohort: 'Cohort',
    credits: 'Credits',
    auto_score: 'Score',
    cards_read: 'Cards',
    background: 'Discipline',
    route_track: 'Track',
    deposit_paid: 'Deposit',
    video_status: 'Video',
    hours_since_signup: 'Hours',
    document_slug: 'Document',
    document_viewed: 'Doc Viewed',
    document_download_count: 'Doc Opens',
    document_dispatched: 'Dispatched',
  }
  const opLabels: Record<string, string> = {
    equals: '==',
    not_equals: '!=',
    greater_than: '>',
    less_than: '<',
    contains: 'has',
  }
  const f = fieldLabels[rule.field] || rule.field
  const op = opLabels[rule.operator] || rule.operator
  let val = rule.value
  if (rule.field === 'credits') {
    const n = Number(rule.value)
    val = isNaN(n) ? rule.value : `₹${n.toLocaleString('en-IN')}`
  } else if (rule.field === 'auto_score') {
    val = `${rule.value}%`
  } else if (rule.field === 'status') {
    val = rule.value.replace(/_/g, ' ')
  } else if (rule.field === 'document_download_count') {
    val = `${rule.value} times`
  } else if (rule.field === 'document_viewed') {
    val = rule.value === 'true' ? 'Viewed' : 'Not Viewed'
  } else if (rule.field === 'document_dispatched') {
    val = rule.value === 'true' ? 'Sent' : 'Pending'
  }
  return `${f} ${op} ${val}`
}

export function ConditionRulesEditor({
  rules,
  onChange,
  disabled = false,
}: {
  rules: TriggerConditionRule[]
  onChange: (rules: TriggerConditionRule[]) => void
  disabled?: boolean
}) {
  const handleAddRule = () => {
    onChange([...rules, { field: 'credits', operator: 'greater_than', value: '4000' }])
  }

  const handleUpdateRule = (index: number, updates: Partial<TriggerConditionRule>) => {
    const next = [...rules]
    next[index] = { ...next[index], ...updates }
    onChange(next)
  }

  const handleRemoveRule = (index: number) => {
    onChange(rules.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] flex items-center gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5 text-amber-600" />
          Candidate Data Conditions ({rules.length})
        </label>
        <button
          type="button"
          onClick={handleAddRule}
          disabled={disabled}
          className="text-xs text-amber-700 hover:text-amber-900 font-semibold flex items-center gap-1 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Condition Rule
        </button>
      </div>

      {rules.length === 0 ? (
        <div className="p-3 bg-amber-50/50 rounded-xl border border-dashed border-amber-200 text-xs text-amber-800 text-center">
          No condition rules set. This trigger will match all candidates.
        </div>
      ) : (
        <div className="space-y-2">
          {rules.map((rule, idx) => {
            const fieldDef = CONDITION_FIELDS.find((f) => f.value === rule.field) || CONDITION_FIELDS[0]
            return (
              <div
                key={idx}
                className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-2.5 bg-white rounded-xl border border-[var(--line-2)] shadow-2xs"
              >
                {/* Field Selector */}
                <div className="w-full sm:w-44">
                  <CustomSelect
                    value={rule.field}
                    disabled={disabled}
                    onChange={(val) => {
                      const newField = val as TriggerConditionRule['field']
                      const def = CONDITION_FIELDS.find((f) => f.value === newField)
                      let initialVal = ''
                      if (def?.type === 'select' && def.options) {
                        initialVal = def.options[0].value
                      } else if (def?.type === 'number') {
                        initialVal = '4000'
                      }
                      handleUpdateRule(idx, { field: newField, value: initialVal })
                    }}
                    options={CONDITION_FIELDS.map((f) => ({
                      value: f.value,
                      label: f.label,
                    }))}
                  />
                </div>

                {/* Operator Selector */}
                <div className="w-full sm:w-36">
                  <CustomSelect
                    value={rule.operator}
                    disabled={disabled}
                    onChange={(val) =>
                      handleUpdateRule(idx, {
                        operator: val as TriggerConditionRule['operator'],
                      })
                    }
                    options={CONDITION_OPERATORS.map((op) => ({
                      value: op.value,
                      label: op.label,
                    }))}
                  />
                </div>

                {/* Value Input */}
                <div className="w-full sm:flex-1">
                  {fieldDef.type === 'select' && fieldDef.options ? (
                    <CustomSelect
                      value={rule.value}
                      disabled={disabled}
                      onChange={(val) => handleUpdateRule(idx, { value: String(val) })}
                      options={fieldDef.options.map((opt) => ({
                        value: opt.value,
                        label: opt.label,
                      }))}
                    />
                  ) : (
                    <input
                      type={fieldDef.type === 'number' ? 'number' : 'text'}
                      value={rule.value}
                      disabled={disabled}
                      placeholder={fieldDef.placeholder}
                      onChange={(e) => handleUpdateRule(idx, { value: e.target.value })}
                      className="w-full text-xs bg-slate-50 border border-[var(--line-2)] rounded-lg px-2.5 py-1.5 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
                    />
                  )}
                </div>

                {/* Remove Rule */}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => handleRemoveRule(idx)}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg transition-colors flex-none cursor-pointer"
                  title="Remove condition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function JourneyTriggersManager({
  initialTriggers,
  availableTemplates,
  onTemplateAdded,
  triggerCreateModalSignal,
  triggerRunScanSignal,
  onScanStatusChange,
  activeTriggerTab,
  onTriggerTabChange,
  defaultRecipientEmail,
  whatsappAdminAlertsEnabled,
  whatsappAdminAlertPhone,
}: JourneyTriggersManagerProps) {
  const [triggers, setTriggers] = useState<JourneyTriggerItem[]>(initialTriggers)
  // Main tab state (can be controlled externally or internally)
  const [internalMainTab, setInternalMainTab] = useState<'all' | 'custom'>('all')
  const effectiveTab = activeTriggerTab ?? internalMainTab
  const setMainTriggerTab = onTriggerTabChange ?? setInternalMainTab

  // Category sub-filter inside column 1
  const [categorySubFilter, setCategorySubFilter] = useState<'all' | 'instant' | 'scheduled'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTriggerId, setSelectedTriggerId] = useState<number>(initialTriggers[0]?.id || 1)
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Test Email Modal State
  const [testModalTrigger, setTestModalTrigger] = useState<JourneyTriggerItem | null>(null)
  const [testEmailInput, setTestEmailInput] = useState(defaultRecipientEmail || 'hello@studioincubator.com')
  const [testEmailVariant, setTestEmailVariant] = useState<'candidate' | 'admin'>('candidate')
  const [testSending, setTestSending] = useState(false)

  // Test WhatsApp Modal State
  const [testWhatsappModalTrigger, setTestWhatsappModalTrigger] = useState<JourneyTriggerItem | null>(null)
  const [copiedTag, setCopiedTag] = useState<string | null>(null)
  const [isVariablesModalOpen, setIsVariablesModalOpen] = useState(false)
  const [activeChannelTab, setActiveChannelTab] = useState<'email' | 'whatsapp'>('email')
  const [activeRecipientTab, setActiveRecipientTab] = useState<'candidate' | 'admin'>('candidate')
  const insertSnippetRef = useRef<((snippet: string) => void) | null>(null)
  const whatsAppInsertRef = useRef<((token: string) => void) | null>(null)

  // Save As Template Modal State
  const [saveModalTrigger, setSaveModalTrigger] = useState<JourneyTriggerItem | null>(null)
  const [newTemplateName, setNewTemplateName] = useState('')
  const [isSavingTemplate, setIsSavingTemplate] = useState(false)

  // Create Custom Trigger Modal State
  const [showCreateModal, setShowCreateModal] = useState(false)

  // Delete Trigger Modal State
  const [deleteModalTrigger, setDeleteModalTrigger] = useState<JourneyTriggerItem | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Variable Validation Error Modal State
  const [variableValidationModal, setVariableValidationModal] = useState<{
    trigger: JourneyTriggerItem | { name: string; subject: string; htmlContent: string; triggerKey?: string }
    result: VariableValidationResult
    actionType: 'save_trigger' | 'save_template' | 'create_trigger'
  } | null>(null)

  const showToast = (text: string, type: 'success' | 'error' = 'success', duration = 6000) => {
    setFeedback({ type, text })
    setTimeout(() => setFeedback(null), duration)
  }

  // Auto-dismiss toast notification
  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => {
      setFeedback(null)
    }, 6000)
    return () => clearTimeout(timer)
  }, [feedback])

  const customCount = useMemo(() => triggers.filter((t) => !t.isSystem).length, [triggers])

  const openTestModal = (trigger: JourneyTriggerItem) => {
    setTestModalTrigger(trigger)
    setTestEmailInput(defaultRecipientEmail || 'hello@studioincubator.com')
  }

  // Filtered triggers according to main tab, category sub-filter, and search query
  const filteredTriggers = useMemo(() => {
    let result = triggers
    if (effectiveTab === 'all') {
      // In "All Triggers", custom triggers only appear if active/enabled (paused custom triggers stay in Custom Data Triggers)
      result = result.filter((t) => t.isSystem || t.isEnabled)
    } else if (effectiveTab === 'custom') {
      result = result.filter((t) => !t.isSystem)
    }
    if (categorySubFilter !== 'all') {
      result = result.filter((t) => t.category === categorySubFilter)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.triggerKey.toLowerCase().includes(q) ||
          (t.description && t.description.toLowerCase().includes(q))
      )
    }
    return result
  }, [triggers, effectiveTab, categorySubFilter, searchQuery])

  // Selected trigger object
  const selectedTrigger = useMemo(() => {
    const found = filteredTriggers.find((t) => t.id === selectedTriggerId)
    if (found) return found
    return filteredTriggers[0] || null
  }, [filteredTriggers, selectedTriggerId])

  // Current trigger dynamic variables for modal
  const currentTriggerVariables = useMemo(() => {
    return getVariablesForTrigger(selectedTrigger?.triggerKey)
  }, [selectedTrigger?.triggerKey])

  const currentTriggerCategories = useMemo(() => {
    return [
      { id: 'candidate', label: 'Candidate Profile', color: 'blue' as const },
      { id: 'programme', label: 'Programme & Schedule', color: 'purple' as const },
      { id: 'studio', label: 'Studio Campus', color: 'emerald' as const },
      { id: 'tracking', label: 'Registration UTMs', color: 'amber' as const },
    ]
  }, [])

  const handleUpdateField = (id: number, updates: Partial<JourneyTriggerItem>) => {
    setTriggers((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)))
  }

  const handleSaveTrigger = (trigger: JourneyTriggerItem, bypassValidation = false) => {
    if (!bypassValidation) {
      const val = validateEmailVariables(
        { subject: trigger.subject, htmlContent: trigger.htmlContent },
        trigger.triggerKey
      )
      if (!val.isValid) {
        setVariableValidationModal({
          trigger,
          result: val,
          actionType: 'save_trigger',
        })
        showToast('Cannot save: Variable issues detected', 'error')
        return
      }
    }

    startTransition(async () => {
      const res = await updateJourneyTriggerAction(trigger.id, {
        name: trigger.name,
        description: trigger.description || undefined,
        subject: trigger.subject,
        htmlContent: trigger.htmlContent,
        templateId: trigger.templateId,
        isEnabled: trigger.isEnabled,
        sendToCandidate: trigger.sendToCandidate,
        sendToAdmin: trigger.sendToAdmin,
        sendWhatsappCandidate: trigger.sendWhatsappCandidate,
        sendWhatsappAdmin: trigger.sendWhatsappAdmin,
        whatsappContent: trigger.whatsappContent,
        adminRecipients: trigger.adminRecipients || undefined,
        delayHours: trigger.delayHours ?? undefined,
        cronExpression: trigger.cronExpression || undefined,
        conditionRules: trigger.conditionRules,
      })
      if (res.success) {
        showToast(`Trigger "${trigger.name}" settings saved.`)
        setVariableValidationModal(null)
      } else {
        showToast(res.error || 'Failed to save trigger', 'error')
      }
    })
  }

  const handleCopyTag = (tag: string) => {
    navigator.clipboard.writeText(tag)
    setCopiedTag(tag)
    showToast(`Copied ${tag}`)
    setTimeout(() => setCopiedTag(null), 1500)
  }

  const handleSendTestEmail = async () => {
    if (!testModalTrigger || !testEmailInput) return
    setTestSending(true)
    try {
      const isStaff = testEmailVariant === 'admin'
      const customSubject = isStaff
        ? (testModalTrigger.adminSubject || `[Admin Alert] ${testModalTrigger.name} - Sameer Joshi`)
        : testModalTrigger.subject
      const customHtml = isStaff
        ? (testModalTrigger.adminHtmlContent || `<div style="font-family: Arial; padding: 20px;"><h3>Admissions Alert: ${testModalTrigger.name}</h3><p>Candidate Sameer Joshi triggered this milestone.</p></div>`)
        : testModalTrigger.htmlContent

      const res = await sendTestTriggerEmailAction({
        triggerKey: testModalTrigger.triggerKey,
        recipientEmail: testEmailInput.trim(),
        customSubject,
        customHtml,
      })
      if (res.success) {
        showToast(res.message || 'Test email dispatched successfully!')
        setTestModalTrigger(null)
      } else {
        showToast(res.message || res.error || 'Failed to dispatch test email', 'error')
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Error sending test email', 'error')
    } finally {
      setTestSending(false)
    }
  }

  const handleSaveAsCustomTemplate = async (bypassValidation = false) => {
    if (!saveModalTrigger || !newTemplateName.trim()) {
      showToast('Please provide a template name', 'error')
      return
    }

    if (!bypassValidation) {
      const val = validateEmailVariables(
        { subject: saveModalTrigger.subject, htmlContent: saveModalTrigger.htmlContent },
        saveModalTrigger.triggerKey
      )
      if (!val.isValid) {
        setVariableValidationModal({
          trigger: saveModalTrigger,
          result: val,
          actionType: 'save_template',
        })
        showToast('Cannot save template: Variable issues detected', 'error')
        return
      }
    }

    setIsSavingTemplate(true)
    try {
      const res = await saveCustomTemplateAction({
        name: newTemplateName.trim(),
        subject: saveModalTrigger.subject,
        htmlContent: saveModalTrigger.htmlContent,
      })
      if (res.success && res.template) {
        if (onTemplateAdded) onTemplateAdded(res.template)
        showToast(res.message || 'Template saved successfully.')
        setSaveModalTrigger(null)
        setNewTemplateName('')
        setVariableValidationModal(null)
      } else {
        showToast(res.error || 'Failed to save template', 'error')
      }
    } catch {
      showToast('Error saving template', 'error')
    } finally {
      setIsSavingTemplate(false)
    }
  }

  const handleRunFollowupScan = () => {
    startTransition(async () => {
      const res = await runJourneyFollowupScanAction()
      if (res.success) {
        showToast(res.message || 'Follow-up scan completed.')
      } else {
        showToast(res.error || 'Follow-up scan failed', 'error')
      }
    })
  }

  const handleDeleteTrigger = async () => {
    if (!deleteModalTrigger) return
    setIsDeleting(true)
    try {
      const res = await deleteCustomTriggerAction(deleteModalTrigger.id)
      if (res.success) {
        showToast(res.message || 'Trigger deleted')
        const remaining = triggers.filter((t) => t.id !== deleteModalTrigger.id)
        setTriggers(remaining)
        setDeleteModalTrigger(null)
        if (selectedTriggerId === deleteModalTrigger.id && remaining[0]) {
          setSelectedTriggerId(remaining[0].id)
        }
      } else {
        showToast(res.error || 'Failed to delete trigger', 'error')
      }
    } catch {
      showToast('Error deleting trigger', 'error')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleOpenCreateModal = () => {
    setShowCreateModal(true)
  }

  // React to signals from the page-level header action buttons
  useEffect(() => {
    if (triggerCreateModalSignal && triggerCreateModalSignal > 0) {
      handleOpenCreateModal()
    }
  }, [triggerCreateModalSignal])

  useEffect(() => {
    if (triggerRunScanSignal && triggerRunScanSignal > 0) {
      handleRunFollowupScan()
    }
  }, [triggerRunScanSignal])

  useEffect(() => {
    onScanStatusChange?.(isPending)
  }, [isPending, onScanStatusChange])

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {feedback && (
        <div
          className={`fixed bottom-6 right-6 z-[100] flex items-center justify-between gap-3 px-4 py-3 rounded-xl border shadow-2xl max-w-xl animate-in slide-in-from-bottom-2 duration-200 ${
            feedback.type === 'success'
              ? 'bg-[#132855] text-[#fffc6a] border-[#fffc6a]/40'
              : 'bg-red-950 text-red-200 border-red-800'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-bold text-sm shrink-0">{feedback.type === 'success' ? '✓' : '⚠️'}</span>
            <span className="text-xs font-medium leading-relaxed break-words">{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 rounded-md hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer shrink-0 ml-2"
            title="Close notification"
            aria-label="Close notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 1/4 Column (Left) and 3/4 Column (Right) Master-Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 1st Column (Left, ~1/4): Filters & Trigger Names List */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-3 lg:sticky lg:top-20">
          {/* Top of 1st Col: Search & Category Sub-filters */}
          <div className="p-3 bg-white rounded-2xl border border-[var(--line-2)] shadow-2xs space-y-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--dim)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search triggers..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-[var(--line-2)] rounded-xl text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] placeholder:text-[var(--dim)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Sub-filter chips */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCategorySubFilter('all')}
                className={`flex-1 py-1 rounded-lg text-[10.5px] font-semibold text-center transition-colors cursor-pointer ${
                  categorySubFilter === 'all'
                    ? 'bg-[var(--ink)] text-white'
                    : 'text-[var(--fg-2)] hover:bg-slate-100'
                }`}
              >
                All ({filteredTriggers.length})
              </button>
              <button
                type="button"
                onClick={() => setCategorySubFilter('instant')}
                className={`flex-1 py-1 rounded-lg text-[10.5px] font-semibold text-center flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  categorySubFilter === 'instant'
                    ? 'bg-[var(--ink)] text-white'
                    : 'text-[var(--fg-2)] hover:bg-slate-100'
                }`}
              >
                <Zap className="w-3 h-3 text-amber-500" />
                Instant
              </button>
              <button
                type="button"
                onClick={() => setCategorySubFilter('scheduled')}
                className={`flex-1 py-1 rounded-lg text-[10.5px] font-semibold text-center flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  categorySubFilter === 'scheduled'
                    ? 'bg-[var(--ink)] text-white'
                    : 'text-[var(--fg-2)] hover:bg-slate-100'
                }`}
              >
                <Clock className="w-3 h-3 text-blue-500" />
                Scans
              </button>
            </div>
          </div>

          {/* Trigger Names List (Scrollable) */}
          <div className="space-y-1.5 max-h-[calc(100vh-260px)] overflow-y-auto pr-1">
            {filteredTriggers.length === 0 ? (
              <div className="p-6 text-center text-xs text-[var(--dim)] bg-white rounded-xl border border-[var(--line-2)]">
                No triggers found matching criteria.
              </div>
            ) : (
              filteredTriggers.map((t) => {
                const isSelected = selectedTrigger?.id === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTriggerId(t.id)}
                    className={`w-full p-3 rounded-xl text-left transition-all cursor-pointer relative overflow-hidden ${
                      isSelected
                        ? 'border-2 border-[var(--ink)] bg-white shadow-xs'
                        : 'border border-[var(--line-2)] bg-white/70 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {/* Status Dot */}
                        <span
                          className={`w-2 h-2 rounded-full flex-none ${
                            t.isEnabled ? 'bg-emerald-500' : 'bg-slate-300'
                          }`}
                          title={t.isEnabled ? 'Active' : 'Paused'}
                        />
                        <span className="text-xs font-bold text-[var(--ink)] truncate">
                          {t.name}
                        </span>
                      </div>
                      <ChevronRight
                        className={`w-3.5 h-3.5 flex-none transition-transform ${
                          isSelected ? 'text-[var(--ink)] translate-x-0.5' : 'text-slate-300'
                        }`}
                      />
                    </div>

                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                      <span className="text-[10px] font-mono text-[var(--dim)]">
                        {t.triggerKey}
                      </span>
                      <span
                        className={`px-1.5 py-0.2 rounded text-[9.5px] font-mono ${
                          t.category === 'instant'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}
                      >
                        {t.category === 'instant' ? 'Instant' : 'Scan'}
                      </span>
                      {!t.isSystem && (
                        <span className="px-1.5 py-0.2 rounded text-[9.5px] font-semibold bg-purple-100 text-purple-800 border border-purple-200">
                          Custom
                        </span>
                      )}
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </div>

        {/* 2nd Column (Right, ~3/4): Selected Trigger Edit Form / Details */}
        <div className="lg:col-span-8 xl:col-span-9">
          {selectedTrigger ? (
            <div className="rounded-2xl border border-[var(--line-2)] bg-white shadow-xs p-6 space-y-6">
              {/* Header: Title, Identifier, Category Badges & Action Controls */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--line-2)]">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base font-bold text-[var(--ink)]">
                      {selectedTrigger.name}
                    </h2>
                    <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-slate-100 text-[var(--fg-2)] border border-[var(--line-2)]">
                      {selectedTrigger.triggerKey}
                    </span>
                    {!selectedTrigger.isSystem ? (
                      <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-purple-100 text-purple-800 border border-purple-200">
                        Custom User Data Trigger
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10.5px] font-mono text-[var(--dim)] bg-slate-50 border border-[var(--line-2)]">
                        System Event
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--fg-3)] mt-1 max-w-2xl">
                    {selectedTrigger.description}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {/* Status Indicator Pill / Toggle */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={selectedTrigger.isEnabled}
                    onClick={() => {
                      const nextState = !selectedTrigger.isEnabled
                      handleUpdateField(selectedTrigger.id, { isEnabled: nextState })
                      handleSaveTrigger({ ...selectedTrigger, isEnabled: nextState })
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-2xs font-mono font-bold tracking-wider uppercase border transition-all cursor-pointer ${
                      selectedTrigger.isEnabled
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                    }`}
                    title={selectedTrigger.isEnabled ? 'Active (click to pause)' : 'Paused (click to activate)'}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        selectedTrigger.isEnabled ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                      }`}
                    />
                    {selectedTrigger.isEnabled ? 'Active' : 'Paused'}
                  </button>

                  {/* Delete button (only for custom triggers) */}
                  {!selectedTrigger.isSystem && (
                    <button
                      type="button"
                      onClick={() => setDeleteModalTrigger(selectedTrigger)}
                      className="p-1.5 rounded-lg border border-[var(--line-2)] hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                      title="Delete custom trigger"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* If custom trigger: Name & Description inputs */}
              {!selectedTrigger.isSystem && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50/70 border border-[var(--line-2)]">
                  <div>
                    <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1">
                      Trigger Name
                    </label>
                    <input
                      type="text"
                      value={selectedTrigger.name}
                      onChange={(e) =>
                        handleUpdateField(selectedTrigger.id, { name: e.target.value })
                      }
                      className="w-full text-xs font-semibold bg-white border border-[var(--line-2)] rounded-lg px-3 py-2 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
                    />
                  </div>
                  <div>
                    <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      value={selectedTrigger.description || ''}
                      onChange={(e) =>
                        handleUpdateField(selectedTrigger.id, { description: e.target.value })
                      }
                      className="w-full text-xs bg-white border border-[var(--line-2)] rounded-lg px-3 py-2 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
                    />
                  </div>
                </div>
              )}

              {/* If custom trigger: Condition Rules Builder */}
              {!selectedTrigger.isSystem && (
                <div className="p-4 rounded-xl bg-slate-50/70 border border-[var(--line-2)]">
                  <ConditionRulesEditor
                    rules={selectedTrigger.conditionRules || []}
                    onChange={(newRules) =>
                      handleUpdateField(selectedTrigger.id, { conditionRules: newRules })
                    }
                  />
                </div>
              )}

              {/* Row: Template selection & Schedule Timing */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Template Selector */}
                <div>
                  <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5">
                    Mapped Email Template Layout
                  </label>
                  <CustomSelect
                    value={selectedTrigger.templateId ?? ''}
                    onChange={(val) => {
                      const numVal = val ? Number(val) : null
                      const selectedTpl = availableTemplates.find((x) => x.id === numVal)
                      handleUpdateField(selectedTrigger.id, {
                        templateId: numVal,
                        ...(selectedTpl && {
                          subject: selectedTpl.subject,
                          htmlContent: selectedTpl.htmlContent,
                        }),
                      })
                    }}
                    options={[
                      { value: '', label: 'Custom Inline Template for this Trigger' },
                      ...availableTemplates.map((tpl) => ({
                        value: tpl.id,
                        label: `${tpl.name} (${tpl.slug})`,
                      })),
                    ]}
                  />
                  <span className="text-2xs text-[var(--dim)] mt-1 block">
                    Selecting a template automatically loads its design layout into this trigger.
                  </span>
                </div>

                {/* Timing & Schedule */}
                <div>
                  <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5">
                    Trigger Schedule & Timing
                  </label>
                  {selectedTrigger.category === 'instant' ? (
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-[var(--line-2)] text-xs text-[var(--ink)] flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-500 flex-none" />
                      <span>
                        {!selectedTrigger.isSystem
                          ? 'Evaluates instantly when candidate profile & telemetry match conditions.'
                          : 'Fires immediately when the candidate or faculty triggers this event.'}
                      </span>
                    </div>
                  ) : (
                    <CronScheduleEditor
                      delayHours={selectedTrigger.delayHours || 24}
                      cronExpression={selectedTrigger.cronExpression || '0 10 * * *'}
                      onDelayHoursChange={(hours) =>
                        handleUpdateField(selectedTrigger.id, {
                          delayHours: hours,
                        })
                      }
                      onCronChange={(cron) =>
                        handleUpdateField(selectedTrigger.id, {
                          cronExpression: cron,
                        })
                      }
                      showDelay={true}
                    />
                  )}
                </div>
              </div>

              {/* Recipient Checkboxes */}
              <div className="p-4 rounded-xl bg-slate-50/70 border border-[var(--line-2)] flex flex-wrap items-center gap-x-6 gap-y-3">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--ink)]">
                  <input
                    type="checkbox"
                    checked={selectedTrigger.sendToCandidate}
                    onChange={(e) =>
                      handleUpdateField(selectedTrigger.id, {
                        sendToCandidate: e.target.checked,
                      })
                    }
                    className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-[var(--yellow)]"
                  />
                  <span>Send to Candidate ({`{{email}}`})</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--ink)]">
                  <input
                    type="checkbox"
                    checked={selectedTrigger.sendToAdmin}
                    onChange={(e) =>
                      handleUpdateField(selectedTrigger.id, {
                        sendToAdmin: e.target.checked,
                      })
                    }
                    className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-[var(--yellow)]"
                  />
                  <span>Alert Admissions Desk (Email)</span>
                </label>

                <div className="h-4 w-px bg-[var(--line-2)] hidden sm:block" />

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--ink)]">
                  <input
                    type="checkbox"
                    checked={selectedTrigger.sendWhatsappCandidate ?? false}
                    onChange={(e) =>
                      handleUpdateField(selectedTrigger.id, {
                        sendWhatsappCandidate: e.target.checked,
                      })
                    }
                    className="rounded border-[var(--line-2)] text-emerald-600 focus:ring-0"
                  />
                  <span className="flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded text-2xs font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      WA
                    </span>
                    <span>Send WhatsApp to Candidate ({`{{phone}}`})</span>
                  </span>
                </label>

                <label
                  className={`flex items-center gap-2 text-xs font-semibold ${
                    whatsappAdminAlertsEnabled === false
                      ? 'opacity-60 cursor-not-allowed text-[var(--fg-3)]'
                      : 'cursor-pointer text-[var(--ink)]'
                  }`}
                  title={
                    whatsappAdminAlertsEnabled === false
                      ? 'Admissions Desk WhatsApp alerts are disabled in Settings. Enable master toggle under Settings > WhatsApp.'
                      : undefined
                  }
                >
                  <input
                    type="checkbox"
                    disabled={whatsappAdminAlertsEnabled === false}
                    checked={whatsappAdminAlertsEnabled === false ? false : (selectedTrigger.sendWhatsappAdmin ?? false)}
                    onChange={(e) =>
                      handleUpdateField(selectedTrigger.id, {
                        sendWhatsappAdmin: e.target.checked,
                      })
                    }
                    className="rounded border-[var(--line-2)] text-emerald-600 focus:ring-0 disabled:opacity-50"
                  />
                  <span className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-1.5 py-0.5 rounded text-2xs font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      WA
                    </span>
                    <span>WhatsApp Alert to Admissions</span>
                    {whatsappAdminAlertsEnabled === false && (
                      <span className="text-2xs font-mono font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                        Master OFF in Settings
                      </span>
                    )}
                  </span>
                </label>

                {selectedTrigger.sendToAdmin && (
                  <div className="w-full sm:w-auto flex items-center gap-2 pt-1 sm:pt-0">
                    <span className="text-2xs text-[var(--dim)] font-mono">Email to:</span>
                    <input
                      type="text"
                      value={selectedTrigger.adminRecipients || 'hello@studioincubator.com'}
                      onChange={(e) =>
                        handleUpdateField(selectedTrigger.id, {
                          adminRecipients: e.target.value,
                        })
                      }
                      placeholder="hello@studioincubator.com"
                      className="text-xs bg-white border border-[var(--line-2)] rounded-lg px-2.5 py-1.5 text-[var(--ink)] min-w-[240px]"
                    />
                  </div>
                )}
              </div>

              {/* Channel Tabs: Email vs WhatsApp */}
              <div className="flex items-center gap-2 pt-1 border-b border-[var(--line-2)] pb-2">
                <button
                  type="button"
                  onClick={() => setActiveChannelTab('email')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                    activeChannelTab === 'email'
                      ? 'bg-[var(--ink)] text-white shadow-2xs'
                      : 'bg-white text-[var(--fg-2)] hover:text-[var(--ink)] border border-[var(--line-2)] hover:bg-slate-50'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email Template (HTML)</span>
                  {(selectedTrigger.sendToCandidate || selectedTrigger.sendToAdmin) && (
                    <span className="w-2 h-2 rounded-full bg-[var(--yellow)]" title="Active email dispatch" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveChannelTab('whatsapp')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                    activeChannelTab === 'whatsapp'
                      ? 'bg-emerald-700 text-white shadow-2xs'
                      : 'bg-white text-[var(--fg-2)] hover:text-emerald-700 border border-[var(--line-2)] hover:bg-emerald-50/50'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp Message (GoWA)</span>
                  {(selectedTrigger.sendWhatsappCandidate || selectedTrigger.sendWhatsappAdmin) && (
                    <span className="w-2 h-2 rounded-full bg-emerald-400" title="Active WhatsApp dispatch" />
                  )}
                </button>
              </div>

              {/* Recipient Sub-Tabs: Candidate vs Admissions Desk */}
              <div className="flex items-center gap-2 p-1 rounded-xl bg-slate-100 border border-[var(--line-2)] max-w-md">
                <button
                  type="button"
                  onClick={() => setActiveRecipientTab('candidate')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeRecipientTab === 'candidate'
                      ? 'bg-white text-[var(--ink)] shadow-2xs'
                      : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                  <span>Candidate / Student</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      (activeChannelTab === 'email' ? selectedTrigger.sendToCandidate : selectedTrigger.sendWhatsappCandidate)
                        ? 'bg-emerald-500'
                        : 'bg-slate-300'
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveRecipientTab('admin')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeRecipientTab === 'admin'
                      ? 'bg-white text-[var(--ink)] shadow-2xs'
                      : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5 text-purple-600" />
                  <span>Admissions / Staff Alert</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      (activeChannelTab === 'email' ? selectedTrigger.sendToAdmin : selectedTrigger.sendWhatsappAdmin)
                        ? 'bg-emerald-500'
                        : 'bg-slate-300'
                    }`}
                  />
                </button>
              </div>

              {/* Render Selected Channel Studio */}
              {activeChannelTab === 'email' ? (
                activeRecipientTab === 'candidate' ? (
                  <>
                    {/* Candidate Email Subject Line with Dynamic Variables Button */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                          Candidate Email Subject Line
                        </label>
                        <DynamicVariablesButton
                          onClick={() => setIsVariablesModalOpen(true)}
                          count={currentTriggerVariables.length}
                        />
                      </div>
                      <input
                        type="text"
                        value={selectedTrigger.subject}
                        onChange={(e) =>
                          handleUpdateField(selectedTrigger.id, { subject: e.target.value })
                        }
                        className="w-full text-xs font-medium bg-white border border-[var(--line-2)] rounded-xl px-3.5 py-2.5 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs"
                      />
                    </div>

                    {/* Candidate Email Editor with Images Detector & Live Preview */}
                    <EmailEditorWithPreview
                      htmlContent={selectedTrigger.htmlContent}
                      onChangeHtml={(newHtml) =>
                        handleUpdateField(selectedTrigger.id, { htmlContent: newHtml })
                      }
                      subject={selectedTrigger.subject}
                      triggerKey={selectedTrigger.triggerKey}
                      folderSlug="email-assets"
                      recipientEmail={defaultRecipientEmail || 'sameer.joshi@example.com'}
                      onNotify={(type, msg) =>
                        showToast(msg, type === 'error' ? 'error' : 'success')
                      }
                      onOpenVariables={() => setIsVariablesModalOpen(true)}
                      variableCount={currentTriggerVariables.length}
                      onRegisterInsertSnippet={(fn) => {
                        insertSnippetRef.current = fn
                      }}
                      topRightActions={
                        <button
                          type="button"
                          onClick={() => {
                            setSaveModalTrigger(selectedTrigger)
                            setNewTemplateName(`${selectedTrigger.name} (Custom)`)
                          }}
                          className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 cursor-pointer"
                        >
                          <BookmarkPlus className="w-3.5 h-3.5" />
                          Save as Reusable Template
                        </button>
                      }
                    />
                  </>
                ) : (
                  <>
                    {/* Admissions Desk Alert Subject Line */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5 flex-wrap gap-2">
                        <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                          Staff Alert Subject Line
                        </label>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const defHtml = buildDefaultAdminAlertHtml(
                                selectedTrigger.name,
                                selectedTrigger.description || undefined
                              )
                              const defSubj = buildDefaultAdminAlertSubject(selectedTrigger.name)
                              handleUpdateField(selectedTrigger.id, {
                                adminHtmlContent: defHtml,
                                adminSubject: defSubj,
                              })
                              showToast('Standard admissions staff alert template loaded', 'success')
                            }}
                            className="px-2.5 py-1 text-2xs font-mono font-bold bg-[var(--canvas-subtle)] hover:bg-slate-200 text-[var(--ink)] border border-[var(--line-2)] rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                            title="Load or reset to standard admissions staff alert HTML template"
                          >
                            <Sparkles className="w-3 h-3 text-amber-500" />
                            <span>Standard Staff Template</span>
                          </button>
                          <DynamicVariablesButton
                            onClick={() => setIsVariablesModalOpen(true)}
                            count={currentTriggerVariables.length}
                          />
                        </div>
                      </div>
                      <input
                        type="text"
                        value={selectedTrigger.adminSubject || ''}
                        placeholder={buildDefaultAdminAlertSubject(selectedTrigger.name)}
                        onChange={(e) =>
                          handleUpdateField(selectedTrigger.id, { adminSubject: e.target.value })
                        }
                        className="w-full text-xs font-medium bg-white border border-[var(--line-2)] rounded-xl px-3.5 py-2.5 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs"
                      />
                    </div>

                    {/* Admissions Desk Alert Email Editor */}
                    <EmailEditorWithPreview
                      htmlContent={
                        selectedTrigger.adminHtmlContent ||
                        buildDefaultAdminAlertHtml(selectedTrigger.name, selectedTrigger.description || undefined)
                      }
                      onChangeHtml={(newHtml) =>
                        handleUpdateField(selectedTrigger.id, { adminHtmlContent: newHtml })
                      }
                      subject={
                        selectedTrigger.adminSubject || buildDefaultAdminAlertSubject(selectedTrigger.name)
                      }
                      triggerKey={selectedTrigger.triggerKey}
                      folderSlug="email-assets"
                      recipientEmail={selectedTrigger.adminRecipients || 'hello@studioincubator.com'}
                      recipientName="Admissions Operations Desk"
                      placeholder="Enter custom HTML alert for admissions team, or leave blank to use the standard notification header."
                      onNotify={(type, msg) =>
                        showToast(msg, type === 'error' ? 'error' : 'success')
                      }
                      onOpenVariables={() => setIsVariablesModalOpen(true)}
                      variableCount={currentTriggerVariables.length}
                    />
                  </>
                )
              ) : activeRecipientTab === 'candidate' ? (
                <UniversalWhatsAppEditor
                  content={selectedTrigger.whatsappContent || ''}
                  onChange={(newContent) =>
                    handleUpdateField(selectedTrigger.id, { whatsappContent: newContent })
                  }
                  imageUrl={selectedTrigger.whatsappImageUrl || ''}
                  onChangeImageUrl={(url) =>
                    handleUpdateField(selectedTrigger.id, { whatsappImageUrl: url })
                  }
                  recipientType="candidate"
                  previewHeaderTitle="Studio Incubator"
                  previewHeaderSubtitle="Official Account · Automated Dispatch"
                  onOpenVariables={() => setIsVariablesModalOpen(true)}
                  variableCount={currentTriggerVariables.length}
                  onNotify={(type, msg) => showToast(msg, type)}
                  onRegisterInsertSnippet={(fn) => {
                    whatsAppInsertRef.current = fn
                  }}
                />
              ) : (
                <UniversalWhatsAppEditor
                  content={
                    selectedTrigger.adminWhatsappContent ||
                    buildDefaultAdminAlertWhatsApp(selectedTrigger.name)
                  }
                  onChange={(newContent) =>
                    handleUpdateField(selectedTrigger.id, { adminWhatsappContent: newContent })
                  }
                  imageUrl={selectedTrigger.adminWhatsappImageUrl || ''}
                  onChangeImageUrl={(url) =>
                    handleUpdateField(selectedTrigger.id, { adminWhatsappImageUrl: url })
                  }
                  recipientType="admin"
                  previewHeaderTitle="SI Admissions Desk"
                  previewHeaderSubtitle={`Staff Lead Alert · ${selectedTrigger.adminWhatsappPhone || whatsappAdminAlertPhone || '+91 70305 08822'}`}
                  onOpenVariables={() => setIsVariablesModalOpen(true)}
                  variableCount={currentTriggerVariables.length}
                  onNotify={(type, msg) => showToast(msg, type)}
                />
              )}

              {/* Spacer so content is not obscured by the fixed bottom save strip */}
              <AdminBottomSaveBar.Spacer />
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[var(--line-2)] bg-white p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[var(--ink)]">
                  {effectiveTab === 'custom' ? 'No Custom Triggers Created Yet' : 'No Triggers Found'}
                </h3>
                <p className="text-xs text-[var(--fg-2)] mt-1 max-w-md mx-auto">
                  {effectiveTab === 'custom'
                    ? 'Create automated email triggers based on user candidate data, cohort assignment, credits earned, or evaluation scores.'
                    : 'Try adjusting your search query or category filters from the left column.'}
                </p>
              </div>
              {effectiveTab === 'custom' && (
                <button
                  type="button"
                  onClick={handleOpenCreateModal}
                  className="btn btn-sm !bg-[var(--yellow)] !text-[var(--ink)] hover:brightness-95 inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-bold px-4 py-2 cursor-pointer shadow-2xs mx-auto"
                >
                  <Plus className="w-4 h-4" />
                  Create First Custom Trigger
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Create Custom Trigger Modal */}
      <CreateCustomTriggerModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={(newTrigger) => {
          setTriggers((prev) => [newTrigger, ...prev])
          setSelectedTriggerId(newTrigger.id)
        }}
        availableTemplates={availableTemplates}
        defaultRecipientEmail={defaultRecipientEmail}
        onNotify={(type, msg) => showToast(msg, type)}
      />

      {/* Delete Trigger Confirmation Modal */}
      {deleteModalTrigger && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 border border-[var(--line-2)] shadow-2xl space-y-4">
            <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--ink)]">
                Delete Custom Trigger?
              </h3>
              <p className="text-xs text-[var(--fg-2)] mt-1">
                Are you sure you want to delete trigger{' '}
                <strong className="text-[var(--ink)]">{deleteModalTrigger.name}</strong>? Automated emails mapped to this trigger will stop firing.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModalTrigger(null)}
                className="px-4 py-2 rounded-xl border border-[var(--line-2)] text-xs font-medium text-[var(--fg-2)] hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteTrigger}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
              >
                {isDeleting ? 'Deleting...' : 'Delete Trigger'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Test Email Modal */}
      {testModalTrigger && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-[var(--line-2)] shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[var(--ink)]">
                Send Test Email (SMTP)
              </h3>
              <button
                type="button"
                onClick={() => setTestModalTrigger(null)}
                className="text-[var(--dim)] hover:text-[var(--ink)] text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[var(--fg-2)]">
              Dispatches a live test email for trigger:{' '}
              <strong className="text-[var(--ink)]">{testModalTrigger.name}</strong> with sample candidate dossier data.
            </p>

            {/* Email Variant Selector */}
            <div className="space-y-1.5">
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                Template Variant to Test
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTestEmailVariant('candidate')}
                  className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    testEmailVariant === 'candidate'
                      ? 'bg-[var(--ink)] text-white border-[var(--ink)] shadow-2xs'
                      : 'bg-white text-[var(--fg-2)] border-[var(--line-2)] hover:bg-slate-50'
                  }`}
                >
                  🎓 Candidate Copy
                </button>
                <button
                  type="button"
                  onClick={() => setTestEmailVariant('admin')}
                  className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    testEmailVariant === 'admin'
                      ? 'bg-purple-700 text-white border-purple-700 shadow-2xs'
                      : 'bg-white text-[var(--fg-2)] border-[var(--line-2)] hover:bg-slate-50'
                  }`}
                >
                  🏢 Staff Alert Copy
                </button>
              </div>
            </div>

            <div>
              <label className="block text-2xs font-mono uppercase text-[var(--fg-3)] mb-1">
                Recipient Destination Email
              </label>
              <input
                type="email"
                value={testEmailInput}
                onChange={(e) => setTestEmailInput(e.target.value)}
                placeholder={defaultRecipientEmail || 'hello@studioincubator.com'}
                className="w-full text-xs bg-white border border-[var(--line-2)] rounded-xl px-3 py-2 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
              />
              <p className="text-[11px] text-[var(--dim)] mt-1.5 leading-relaxed">
                Pre-filled with your current administrator email ({defaultRecipientEmail || 'hello@studioincubator.com'}). You can test with any destination inbox.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTestModalTrigger(null)}
                className="px-4 py-2 rounded-xl border border-[var(--line-2)] text-xs font-medium text-[var(--fg-2)] hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSendTestEmail}
                disabled={testSending}
                className="btn btn-sm !bg-[var(--ink)] !text-white flex items-center gap-2 text-xs font-semibold px-4 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {testSending ? 'Sending via SMTP...' : 'Send Test Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Save Template Modal */}
      {saveModalTrigger && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 border border-[var(--line-2)] shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-[var(--ink)]">
              Save as Reusable Template
            </h3>
            <p className="text-xs text-[var(--fg-2)]">
              Saves this layout into your central library so it can be loaded from the template dropdown across all triggers and student blasts.
            </p>
            <input
              type="text"
              value={newTemplateName}
              onChange={(e) => setNewTemplateName(e.target.value)}
              placeholder="e.g. Assessment Invitation (Custom)"
              className="w-full text-xs bg-white border border-[var(--line-2)] rounded-xl px-3 py-2 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSaveModalTrigger(null)}
                className="px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--fg-2)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveAsCustomTemplate(false)}
                disabled={isSavingTemplate}
                className="btn btn-sm !bg-[var(--ink)] !text-white text-xs font-semibold px-4 cursor-pointer"
              >
                {isSavingTemplate ? 'Saving...' : 'Save Template'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Variable Validation Error Modal */}
      {variableValidationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[var(--line-2)] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-red-100 bg-red-50/80">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-red-950">Cannot Save — Variable Issues Detected</h3>
                  <p className="text-2xs text-red-700">Please review and fix these variables before saving.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setVariableValidationModal(null)}
                className="p-1 rounded-lg hover:bg-red-100 text-red-700 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto text-xs">
              {/* Unrecognized variables */}
              {variableValidationModal.result.unrecognizedTags.length > 0 && (
                <div className="p-3.5 rounded-xl border border-red-200 bg-red-50/50 space-y-2">
                  <p className="font-bold text-red-900 flex items-center gap-1.5 text-xs">
                    <AlertCircle className="w-3.5 h-3.5 text-red-600" />
                    Unrecognized Variables ({variableValidationModal.result.unrecognizedTags.length})
                  </p>
                  <p className="text-2xs text-red-700 leading-relaxed">
                    These variables were not found in the system catalog. If dispatched, they may display as raw braces or corrupt the email layout.
                  </p>
                  <div className="space-y-1.5 pt-1">
                    {variableValidationModal.result.issues
                      .filter((i) => i.type === 'unrecognized')
                      .map((issue) => (
                        <div
                          key={issue.tag}
                          className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white border border-red-200 text-2xs font-mono"
                        >
                          <span className="font-bold text-red-700">{issue.tag}</span>
                          {issue.suggestion ? (
                            <span className="text-[11px] text-[var(--fg-3)] font-sans">
                              Did you mean <strong className="text-[var(--ink)] font-mono">{issue.suggestion}</strong>?
                            </span>
                          ) : (
                            <span className="text-[11px] text-red-600 font-sans">Not found in catalog</span>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Non-applicable variables */}
              {variableValidationModal.result.nonApplicableTags.length > 0 && (
                <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/50 space-y-2">
                  <p className="font-bold text-amber-900 flex items-center gap-1.5 text-xs">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    Non-Applicable Variables ({variableValidationModal.result.nonApplicableTags.length})
                  </p>
                  <p className="text-2xs text-amber-800 leading-relaxed">
                    These variables belong to other contexts (such as account registration UTMs) and will have no value when this trigger fires.
                  </p>
                  <div className="space-y-1.5 pt-1">
                    {variableValidationModal.result.nonApplicableTags.map((item) => (
                      <div key={item.tag} className="p-2 rounded-lg bg-white border border-amber-200 text-2xs">
                        <div className="font-mono font-bold text-amber-900 mb-0.5">{item.tag}</div>
                        <p className="text-[11px] text-amber-800 font-sans">{item.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-3 rounded-xl bg-slate-50 border border-[var(--line-2)] text-2xs text-[var(--fg-2)] leading-relaxed">
                <strong>Tip:</strong> Click on any verified variable in the <em>Dynamic Variables</em> palette above the editor to copy and paste it cleanly.
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between px-5 py-3.5 border-t border-[var(--line-2)] bg-slate-50">
              <button
                type="button"
                onClick={() => {
                  if (variableValidationModal.actionType === 'save_trigger') {
                    handleSaveTrigger(variableValidationModal.trigger as JourneyTriggerItem, true)
                  } else if (variableValidationModal.actionType === 'save_template') {
                    handleSaveAsCustomTemplate(true)
                  }
                }}
                className="text-2xs text-slate-500 hover:text-slate-700 underline cursor-pointer"
              >
                Save anyway (bypass check)
              </button>

              <button
                type="button"
                onClick={() => setVariableValidationModal(null)}
                className="btn btn-sm !bg-[var(--ink)] !text-[var(--yellow)] px-4 font-bold text-xs cursor-pointer shadow-xs"
              >
                Back to Editor &amp; Fix
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Candidate & Template Variables Modal */}
      {selectedTrigger && (
        <DynamicVariablesModal
          isOpen={isVariablesModalOpen}
          onClose={() => setIsVariablesModalOpen(false)}
          title={`${selectedTrigger.name} Variables`}
          subtitle={`Available dynamic variables for the ${selectedTrigger.triggerKey} trigger. Click any variable to insert directly into your ${activeChannelTab === 'whatsapp' ? 'WhatsApp message' : 'HTML template'}.`}
          variables={currentTriggerVariables}
          categories={currentTriggerCategories}
          copiedTag={copiedTag}
          onCopyTag={handleCopyTag}
          onInsertTag={(tag) => {
            if (activeChannelTab === 'whatsapp') {
              if (activeRecipientTab === 'candidate') {
                if (whatsAppInsertRef.current) {
                  whatsAppInsertRef.current(tag)
                } else {
                  handleUpdateField(selectedTrigger.id, {
                    whatsappContent: (selectedTrigger.whatsappContent || '') + ' ' + tag,
                  })
                }
              } else {
                handleUpdateField(selectedTrigger.id, {
                  adminWhatsappContent: (selectedTrigger.adminWhatsappContent || '') + ' ' + tag,
                })
              }
            } else if (activeRecipientTab === 'candidate') {
              if (insertSnippetRef.current) {
                insertSnippetRef.current(tag)
              } else {
                handleUpdateField(selectedTrigger.id, {
                  htmlContent: selectedTrigger.htmlContent + tag,
                })
              }
            } else {
              handleUpdateField(selectedTrigger.id, {
                adminHtmlContent: (selectedTrigger.adminHtmlContent || '') + tag,
              })
            }
            setIsVariablesModalOpen(false)
            showToast(`Inserted ${tag}`)
          }}
        />
      )}

      {/* Fixed Bottom Save & Test Action Bar */}
      {selectedTrigger && (
        <AdminBottomSaveBar
          onSave={() => handleSaveTrigger(selectedTrigger)}
          isSaving={isPending}
          saveLabel="Save Trigger Configuration"
          savingLabel="Saving Trigger..."
          showShortcut={true}
          actions={
            <button
              type="button"
              role="switch"
              aria-checked={selectedTrigger.isEnabled}
              onClick={() => {
                const nextState = !selectedTrigger.isEnabled
                handleUpdateField(selectedTrigger.id, { isEnabled: nextState })
                handleSaveTrigger({ ...selectedTrigger, isEnabled: nextState })
              }}
              className={`inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl border transition-all cursor-pointer select-none shadow-2xs mr-2 ${
                selectedTrigger.isEnabled
                  ? 'bg-emerald-50/90 border-emerald-300 text-emerald-800 hover:bg-emerald-100/90'
                  : 'bg-slate-100 border-slate-300 text-slate-600 hover:bg-slate-200'
              }`}
              title={selectedTrigger.isEnabled ? 'Click to Pause trigger' : 'Click to Activate trigger'}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  selectedTrigger.isEnabled ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                }`}
              />
              <span className="text-2xs font-mono font-bold uppercase tracking-wider">
                {selectedTrigger.isEnabled ? 'Active' : 'Paused'}
              </span>
              <span
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ease-in-out ${
                  selectedTrigger.isEnabled ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out ${
                    selectedTrigger.isEnabled ? 'translate-x-[19px]' : 'translate-x-[3px]'
                  }`}
                />
              </span>
            </button>
          }
          leftSlot={
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => openTestModal(selectedTrigger)}
                className="btn btn-sm !bg-white !text-[var(--ink)] !border !border-[var(--line-2)] hover:!bg-slate-100 flex items-center gap-1.5 text-xs font-medium cursor-pointer shadow-2xs"
                title="Send test email via SMTP"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Test Email via SMTP</span>
              </button>

              <button
                type="button"
                onClick={() => setTestWhatsappModalTrigger(selectedTrigger)}
                className="btn btn-sm !bg-white !text-emerald-700 !border !border-emerald-200 hover:!bg-emerald-50 flex items-center gap-1.5 text-xs font-semibold cursor-pointer shadow-2xs"
                title="Send test WhatsApp message via GoWA"
              >
                <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                <span>Send Test WhatsApp</span>
              </button>

              <span className="hidden xl:inline text-2xs font-mono text-[var(--dim)] border-l border-[var(--line-2)] pl-2">
                Trigger: <strong className="text-[var(--ink)]">{selectedTrigger.name}</strong>
              </span>
            </div>
          }
        />
      )}

      {/* Test WhatsApp Modal */}
      <TestWhatsappTriggerModal
        isOpen={testWhatsappModalTrigger !== null}
        trigger={testWhatsappModalTrigger}
        defaultPhone={whatsappAdminAlertPhone}
        onClose={() => setTestWhatsappModalTrigger(null)}
        onNotify={(type, msg) => showToast(msg, type)}
      />
    </div>
  )
}
