'use client'

import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  AlertTriangle,
  CheckCircle2,
  Layers,
  Mail,
  Bell,
  Check,
  Zap,
  MessageSquare,
} from 'lucide-react'
import {
  FormDetailClientProps,
  FormDetailTab,
  FormFieldItem,
  FormFieldType,
  FormFieldWidth,
  ConditionOperator,
  FormConfigItem,
  FormSubmitConfig,
  FormSubmitActionType,
} from './types'
import { FIELD_PRESETS } from './constants'
import { AdminTabs } from '@/app/(admin)/admin/_components/AdminTabs'
import { saveFormConfigAction } from '@/app/(admin)/admin/_actions/leadActions'
import { buildSettingsVarsFromData } from '@/components/ui/form'
import { FormDetailHeader } from './FormDetailHeader'
import { FormGeneralPropertiesCard } from './FormGeneralPropertiesCard'
import { SchemaTab } from './tabs/SchemaTab'
import { EmailsTab } from './tabs/EmailsTab'
import { NotificationsTab } from './tabs/NotificationsTab'
import { AddFieldModal } from './modals/AddFieldModal'
import { DeleteFormModal } from './modals/DeleteFormModal'
import {
  UniversalCommunicationStudio,
  TestCommunicationModal,
  UniversalCommunicationData,
} from '@/components/admin/communication'
import { AdminBottomSaveBar } from '@/app/(admin)/admin/_components/AdminBottomSaveBar'
import { PROGRAMME_VARIABLES } from '@/lib/globalVariables'
import { HIDDEN_ATTRIBUTION_TAGS } from './tabs/FormEmailVariablesPalette'
import { DynamicVariableItem, DynamicVariableCategory } from '@/components/admin/email/DynamicVariablesModal'

export function FormDetailClient({
  initialForm,
  submissions,
  isNew = false,
  defaultSupportEmail = 'hello@studioincubator.com',
  adminUsersList = [],
  campusSettings,
  livePreviewOverrides = {},
}: FormDetailClientProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<FormDetailTab>('schema')
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  const liveSettingsVars = useMemo(
    () => buildSettingsVarsFromData(campusSettings),
    [campusSettings]
  )

  const interpolateFootnotePreview = (text?: string) => {
    if (!text) return ''
    let res = text
    for (const [k, v] of Object.entries(liveSettingsVars)) {
      res = res.replace(new RegExp(`{{${k}}}`, 'gi'), v)
    }
    return res
  }

  const studioTagsList = useMemo(
    () => [
      { tag: '{{studio_phone}}', label: 'Desk Phone', hint: liveSettingsVars.studio_phone },
      { tag: '{{studio_whatsapp}}', label: 'WhatsApp', hint: liveSettingsVars.studio_whatsapp },
      { tag: '{{studio_email}}', label: 'Support Email', hint: liveSettingsVars.studio_email },
      { tag: '{{studio_name}}', label: 'Institute Name', hint: liveSettingsVars.studio_name },
      { tag: '{{studio_address}}', label: 'Campus Venue', hint: 'Shivajinagar, Pune' },
      { tag: '{{maps_url}}', label: 'Google Maps Link', hint: 'Google Maps' },
      { tag: '{{studio_hours}}', label: 'Studio Hours', hint: liveSettingsVars.studio_hours },
      { tag: '{{landmark_notice}}', label: 'Landmark', hint: 'Opposite MJM Hospital' },
      { tag: '{{privacy_link}}', label: 'Privacy Policy Link', hint: 'Privacy Policy' },
      { tag: '{{terms_link}}', label: 'Terms & Conditions Link', hint: 'Terms and Conditions' },
      { tag: '{{linkedin_url}}', label: 'LinkedIn URL', hint: 'LinkedIn' },
      { tag: '{{instagram_url}}', label: 'Instagram URL', hint: 'Instagram' },
      { tag: '{{facebook_url}}', label: 'Facebook URL', hint: 'Facebook' },
    ],
    [liveSettingsVars]
  )

  // Form Basic Info State
  const [name, setName] = useState(initialForm.name)
  const [slug, setSlug] = useState(initialForm.slug)
  const [route, setRoute] = useState(initialForm.route)
  const [description, setDescription] = useState(initialForm.description)
  const [status, setStatus] = useState<'Live' | 'Draft' | 'Paused'>(initialForm.status)
  const [fields, setFields] = useState<FormFieldItem[]>(initialForm.fields || [])

  const submissionTags = useMemo(() => {
    const list = ['{{name}}', '{{email}}', '{{phone}}']
    fields.forEach((f) => {
      if (
        f.name &&
        !['name', 'email', 'phone'].includes(f.name) &&
        !['heading', 'divider', 'paragraph', 'callout', 'html'].includes(f.type)
      ) {
        list.push(`{{${f.name}}}`)
      }
      if (f.type === 'date_chips' && !list.includes('{{session_label}}')) {
        list.push('{{session_label}}')
      }
    })
    if (!list.includes('{{form_name}}')) list.push('{{form_name}}')
    return Array.from(new Set(list))
  }, [fields])

  // Email Templates State
  const [clientEnabled, setClientEnabled] = useState(initialForm.clientTemplate.enabled)
  const [clientSubject, setClientSubject] = useState(initialForm.clientTemplate.subject)
  const [clientBody, setClientBody] = useState(initialForm.clientTemplate.body)

  const [adminEnabled, setAdminEnabled] = useState(initialForm.adminTemplate.enabled)
  const [adminSubject, setAdminSubject] = useState(initialForm.adminTemplate.subject)
  const [adminBody, setAdminBody] = useState(initialForm.adminTemplate.body)
  const [adminRecipients, setAdminRecipients] = useState(() => {
    const raw = initialForm.notifications?.adminRecipients
    if (!raw || raw === 'admissions@studioincubator.com') {
      return defaultSupportEmail
    }
    return raw
  })

  // Notifications State (Optional & Disabled by default)
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    initialForm.notifications?.enabled ?? false
  )
  const [webhookEnabled, setWebhookEnabled] = useState(
    initialForm.notifications?.webhookEnabled ?? false
  )
  const [webhookUrl, setWebhookUrl] = useState(
    initialForm.notifications?.webhookUrl || ''
  )
  const [inAppAlerts, setInAppAlerts] = useState(
    initialForm.notifications?.inAppAlertsEnabled ?? false
  )
  const [emailAlerts, setEmailAlerts] = useState(
    initialForm.notifications?.emailNotificationsEnabled ?? false
  )
  const [whatsappCandidateEnabled, setWhatsappCandidateEnabled] = useState(
    initialForm.notifications?.whatsappCandidateEnabled ?? true
  )
  const [whatsappAdminAlertEnabled, setWhatsappAdminAlertEnabled] = useState(
    initialForm.notifications?.whatsappAdminAlertEnabled ?? true
  )
  const [whatsappCandidateMessage, setWhatsappCandidateMessage] = useState(
    initialForm.notifications?.whatsappCandidateMessage || ''
  )
  const [whatsappCandidateImageUrl, setWhatsappCandidateImageUrl] = useState(
    (initialForm.notifications?.whatsappCandidateImageUrl as string) || ''
  )
  const [whatsappAdminMessage, setWhatsappAdminMessage] = useState(
    (initialForm.notifications?.whatsappAdminMessage as string) || ''
  )
  const [whatsappAdminImageUrl, setWhatsappAdminImageUrl] = useState(
    (initialForm.notifications?.whatsappAdminImageUrl as string) || ''
  )
  const [whatsappAdminPhone, setWhatsappAdminPhone] = useState(
    (initialForm.notifications?.whatsappAdminPhone as string) || ''
  )
  const [testCommModalOpen, setTestCommModalOpen] = useState(false)
  const [testCommInitialChannel, setTestCommInitialChannel] = useState<'email' | 'whatsapp'>('email')

  // Consolidated variables for communication studio & modal
  const formVariables: DynamicVariableItem[] = useMemo(() => {
    const list: DynamicVariableItem[] = []

    for (const tag of submissionTags) {
      const cleanKey = tag.replace(/[{}\s]/g, '')
      list.push({
        tag,
        key: cleanKey,
        label: cleanKey,
        desc: 'Captured directly from visitor input fields or chosen chips',
        category: 'form',
      })
    }

    for (const item of HIDDEN_ATTRIBUTION_TAGS) {
      list.push({
        tag: item.tag,
        key: item.tag.replace(/[{}\s]/g, ''),
        label: item.label,
        desc: item.desc,
        sample: item.sample,
        category: 'tracking',
      })
    }

    for (const item of PROGRAMME_VARIABLES) {
      list.push({
        tag: item.tag,
        key: item.key,
        label: item.desc.split('(')[0].trim(),
        desc: item.desc,
        sample: item.sample,
        category: 'programme',
      })
    }

    for (const item of studioTagsList) {
      list.push({
        tag: item.tag,
        key: item.tag.replace(/[{}\s]/g, ''),
        label: item.label,
        hint: item.hint,
        sample: item.hint,
        desc: `${item.label} (live from Admin Settings)`,
        category: 'studio',
      })
    }

    return list
  }, [submissionTags, studioTagsList])

  const communicationData: UniversalCommunicationData = useMemo(() => ({
    sendToCandidate: clientEnabled,
    candidateSubject: clientSubject,
    candidateHtml: clientBody,
    candidateRecipientEmail: 'sameer.joshi@example.com',
    candidateRecipientName: 'Sameer Joshi',

    sendToAdmin: adminEnabled,
    adminSubject: adminSubject,
    adminHtml: adminBody,
    adminRecipients: adminRecipients,

    sendWhatsappCandidate: whatsappCandidateEnabled,
    candidateWhatsappMessage: whatsappCandidateMessage,
    candidateWhatsappImageUrl: whatsappCandidateImageUrl,

    sendWhatsappAdmin: whatsappAdminAlertEnabled,
    adminWhatsappMessage: whatsappAdminMessage,
    adminWhatsappImageUrl: whatsappAdminImageUrl,
    adminWhatsappPhone: whatsappAdminPhone,
  }), [
    clientEnabled,
    clientSubject,
    clientBody,
    adminEnabled,
    adminSubject,
    adminBody,
    adminRecipients,
    whatsappCandidateEnabled,
    whatsappCandidateMessage,
    whatsappCandidateImageUrl,
    whatsappAdminAlertEnabled,
    whatsappAdminMessage,
    whatsappAdminImageUrl,
    whatsappAdminPhone,
  ])

  const handleCommunicationChange = (updates: Partial<UniversalCommunicationData>) => {
    if (updates.sendToCandidate !== undefined) setClientEnabled(updates.sendToCandidate)
    if (updates.candidateSubject !== undefined) setClientSubject(updates.candidateSubject)
    if (updates.candidateHtml !== undefined) setClientBody(updates.candidateHtml)

    if (updates.sendToAdmin !== undefined) setAdminEnabled(updates.sendToAdmin)
    if (updates.adminSubject !== undefined) setAdminSubject(updates.adminSubject)
    if (updates.adminHtml !== undefined) setAdminBody(updates.adminHtml)
    if (updates.adminRecipients !== undefined) setAdminRecipients(updates.adminRecipients)

    if (updates.sendWhatsappCandidate !== undefined) setWhatsappCandidateEnabled(updates.sendWhatsappCandidate)
    if (updates.candidateWhatsappMessage !== undefined) setWhatsappCandidateMessage(updates.candidateWhatsappMessage)
    if (updates.candidateWhatsappImageUrl !== undefined) setWhatsappCandidateImageUrl(updates.candidateWhatsappImageUrl)

    if (updates.sendWhatsappAdmin !== undefined) setWhatsappAdminAlertEnabled(updates.sendWhatsappAdmin)
    if (updates.adminWhatsappMessage !== undefined) setWhatsappAdminMessage(updates.adminWhatsappMessage)
    if (updates.adminWhatsappImageUrl !== undefined) setWhatsappAdminImageUrl(updates.adminWhatsappImageUrl)
    if (updates.adminWhatsappPhone !== undefined) setWhatsappAdminPhone(updates.adminWhatsappPhone)
  }

  // Add Field Dialog State
  const [isAddFieldModalOpen, setIsAddFieldModalOpen] = useState(false)
  const [newFieldType, setNewFieldType] = useState<FormFieldType>('text')
  const [newFieldLabel, setNewFieldLabel] = useState('')
  const [newFieldName, setNewFieldName] = useState('')
  const [newFieldWidth, setNewFieldWidth] = useState<FormFieldWidth>('100')
  const [newFieldRequired, setNewFieldRequired] = useState(false)
  const [newFieldDefaultValue, setNewFieldDefaultValue] = useState('')
  const [highlightedFieldId, setHighlightedFieldId] = useState<string | null>(null)
  const [fieldsViewMode, setFieldsViewMode] = useState<'editor' | 'preview'>('editor')
  const [expandedFieldId, setExpandedFieldId] = useState<string | null>(null)

  // Options & Conditional state for Add Field dialog
  const [newFieldOptions, setNewFieldOptions] = useState('')
  const [newFieldConditionalEnabled, setNewFieldConditionalEnabled] = useState(false)
  const [newFieldDependsOn, setNewFieldDependsOn] = useState('')
  const [newFieldOperator, setNewFieldOperator] = useState<ConditionOperator>('equals')
  const [newFieldValue, setNewFieldValue] = useState('')

  // Insertion position for adding fields at specific positions in the list
  const [insertPosition, setInsertPosition] = useState<number | null>(null)

  // Submit Button & Success Action State
  const [submitButtonText, setSubmitButtonText] = useState(
    initialForm.submitConfig?.buttonText || (initialForm.id === 'contact' ? 'Send message' : initialForm.id === 'programme_application' ? 'Request access' : 'Submit')
  )
  const [submitActionType, setSubmitActionType] = useState<FormSubmitActionType>(initialForm.submitConfig?.actionType || 'card')
  const [successTitle, setSuccessTitle] = useState(
    initialForm.submitConfig?.successTitle || (initialForm.id === 'programme_application' ? "Thanks. We're verifying your details." : 'Thank you, we have your message.')
  )
  const [successDescription, setSuccessDescription] = useState(
    initialForm.submitConfig?.successDescription || (initialForm.id === 'programme_application' ? "You'll get an email with your password within 1 working hour (Mon–Sat, 9 am–6 pm). Then log in to see the full programme details, your fee and the assessment." : 'Juily or JB will reply within one working day via email.')
  )
  const [successIconStyle, setSuccessIconStyle] = useState<'yellow_circle' | 'yellow_dot' | 'emerald_check'>(
    (initialForm.submitConfig?.successIconStyle as any) || (initialForm.id === 'programme_application' ? 'yellow_circle' : 'yellow_dot')
  )
  const [primaryButtonLabel, setPrimaryButtonLabel] = useState(
    initialForm.submitConfig?.primaryButtonLabel || (initialForm.id === 'programme_application' ? 'Go to log in' : '')
  )
  const [primaryButtonUrl, setPrimaryButtonUrl] = useState(
    initialForm.submitConfig?.primaryButtonUrl || (initialForm.id === 'programme_application' ? '/log-in' : '')
  )
  const [secondaryButtonLabel, setSecondaryButtonLabel] = useState(
    initialForm.submitConfig?.secondaryButtonLabel || (initialForm.id === 'programme_application' ? 'Book a free session meanwhile' : '')
  )
  const [secondaryButtonUrl, setSecondaryButtonUrl] = useState(
    initialForm.submitConfig?.secondaryButtonUrl || (initialForm.id === 'programme_application' ? '/book-a-session' : '')
  )
  const [allowReset, setAllowReset] = useState(initialForm.submitConfig?.allowReset ?? true)
  const [footnoteHtml, setFootnoteHtml] = useState(
    initialForm.submitConfig?.footnoteHtml || (initialForm.id === 'programme_application' ? "Didn't get it? Check your spam folder, or ask SIA." : '')
  )
  const [inlineMessage, setInlineMessage] = useState(
    initialForm.submitConfig?.inlineMessage || 'Thank you! Your submission has been received successfully.'
  )
  const [redirectUrl, setRedirectUrl] = useState(initialForm.submitConfig?.redirectUrl || '')
  const [customHtml, setCustomHtml] = useState(
    initialForm.submitConfig?.customHtml || '<div class="p-8 rounded-2xl bg-[#fffc6a]/20 border-2 border-[#132855] text-center space-y-4"><h3 class="text-xl font-extrabold text-[#132855]">Submission Received!</h3><p class="text-sm text-[#4d5670]">We review every inquiry within 1 working hour.</p></div>'
  )
  const [isSubmitSettingsOpen, setIsSubmitSettingsOpen] = useState(false)

  // Drag and drop state for reordering
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null)

  // Toast feedback
  const [copiedTag, setCopiedTag] = useState<string | null>(null)
  const [copiedSlug, setCopiedSlug] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // Real-time duplicate field analysis
  const { duplicateKeys, duplicateRowIndices } = useMemo(() => {
    const keyMap = new Map<string, number[]>()
    fields.forEach((f, idx) => {
      const k = f.name.trim().toLowerCase()
      if (k) {
        const arr = keyMap.get(k) || []
        arr.push(idx)
        keyMap.set(k, arr)
      }
    })

    const dupKeys = new Set<string>()
    const dupRowIndices = new Set<number>()

    keyMap.forEach((indices, k) => {
      if (indices.length > 1) {
        dupKeys.add(k)
        indices.forEach((idx) => dupRowIndices.add(idx))
      }
    })

    return { duplicateKeys: dupKeys, duplicateRowIndices: dupRowIndices }
  }, [fields])

  const isNewNameDuplicate = useMemo(() => {
    const trimmed = newFieldName.trim().toLowerCase()
    return trimmed !== '' && fields.some((f) => f.name.trim().toLowerCase() === trimmed)
  }, [newFieldName, fields])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3500)
  }

  const handleCopyTag = (tag: string) => {
    navigator.clipboard.writeText(tag)
    setCopiedTag(tag)
    setTimeout(() => setCopiedTag(null), 1500)
  }

  const handleCopySlug = () => {
    navigator.clipboard.writeText(slug)
    setCopiedSlug(true)
    setTimeout(() => setCopiedSlug(false), 1500)
  }

  // Open Add Field Dialog at specific position
  const handleOpenAddFieldAt = (position: number) => {
    setInsertPosition(position)
    handleOpenAddField()
  }

  const handleOpenAddField = () => {
    setNewFieldType('text')
    setNewFieldLabel('')
    setNewFieldName('')
    setNewFieldWidth('100')
    setNewFieldRequired(false)
    setNewFieldDefaultValue('')
    setNewFieldOptions('')
    setNewFieldConditionalEnabled(false)

    const initialChoice = fields.find((f) =>
      ['select', 'combobox', 'radio', 'checkbox'].includes(f.type)
    )
    if (initialChoice) {
      setNewFieldDependsOn(initialChoice.name)
      setNewFieldOperator(initialChoice.type === 'checkbox' ? 'is_checked' : 'equals')
      setNewFieldValue(
        initialChoice.type === 'checkbox'
          ? 'true'
          : initialChoice.options?.[0] || ''
      )
    } else {
      setNewFieldDependsOn('')
      setNewFieldOperator('equals')
      setNewFieldValue('')
    }

    setIsAddFieldModalOpen(true)
  }

  const handleSelectPreset = (preset: (typeof FIELD_PRESETS)[0]) => {
    setNewFieldType(preset.type)
    setNewFieldLabel(preset.label)
    let candidateName = preset.name
    if (fields.some((f) => f.name.trim().toLowerCase() === candidateName.toLowerCase())) {
      let counter = 2
      while (
        fields.some(
          (f) =>
            f.name.trim().toLowerCase() === `${preset.name}_${counter}`.toLowerCase()
        )
      ) {
        counter++
      }
      candidateName = `${preset.name}_${counter}`
    }
    setNewFieldName(candidateName)
    setNewFieldWidth(preset.width)
    setNewFieldRequired(preset.required)
    setNewFieldDefaultValue(preset.defaultValue || '')
  }

  const handleConfirmAddField = () => {
    const finalLabel = newFieldLabel.trim() || 'New Field'
    let finalName =
      newFieldName.trim() ||
      finalLabel.toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/^_+|_+$/g, '') ||
      `field_${fields.length + 1}`

    if (fields.some((f) => f.name.trim().toLowerCase() === finalName.toLowerCase())) {
      let counter = 2
      let candidate = `${finalName}_${counter}`
      while (
        fields.some(
          (f) => f.name.trim().toLowerCase() === candidate.toLowerCase()
        )
      ) {
        counter++
        candidate = `${finalName}_${counter}`
      }
      finalName = candidate
    }

    const parsedOptions =
      newFieldType === 'combobox' || newFieldType === 'select' || newFieldType === 'radio'
        ? newFieldOptions
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined

    const isHidden = newFieldType === 'hidden'

    const newField: FormFieldItem = {
      id: `field_${Date.now()}`,
      label: finalLabel,
      name: finalName,
      type: newFieldType,
      width: isHidden ? '100' : newFieldWidth,
      required: isHidden ? false : newFieldRequired,
      placeholder: '',
      defaultValue: isHidden ? (newFieldDefaultValue.trim() || undefined) : undefined,
      options: parsedOptions && parsedOptions.length > 0 ? parsedOptions : undefined,
      conditional:
        newFieldConditionalEnabled && newFieldDependsOn
          ? {
              enabled: true,
              dependsOnField: newFieldDependsOn,
              operator: newFieldOperator,
              value: newFieldValue,
            }
          : undefined,
    }

    if (insertPosition !== null && insertPosition >= 0 && insertPosition <= fields.length) {
      const nextFields = [...fields]
      nextFields.splice(insertPosition, 0, newField)
      setFields(nextFields)
    } else {
      setFields((prev) => [...prev, newField])
    }
    setInsertPosition(null)
    setIsAddFieldModalOpen(false)
    setNewFieldDefaultValue('')

    setTimeout(() => {
      const el = document.getElementById(`field-card-${newField.id}`)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        setHighlightedFieldId(newField.id)
        setTimeout(() => setHighlightedFieldId(null), 2500)
      }
    }, 120)
  }

  const handleRemoveField = (id: string) => {
    setFields(fields.filter((f) => f.id !== id))
  }

  const handleFieldChange = (id: string, updates: Partial<FormFieldItem>) => {
    setFields(fields.map((f) => (f.id === id ? { ...f, ...updates } : f)))
  }

  const moveField = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= fields.length) return
    const newFields = [...fields]
    const temp = newFields[index]
    newFields[index] = newFields[targetIndex]
    newFields[targetIndex] = temp
    setFields(newFields)
  }

  const handleDragStart = (index: number) => {
    setDraggedIdx(index)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (index: number) => {
    if (draggedIdx === null || draggedIdx === index) return
    const updated = [...fields]
    const [moved] = updated.splice(draggedIdx, 1)
    updated.splice(index, 0, moved)
    setFields(updated)
    setDraggedIdx(null)
  }

  const handleSave = async () => {
    if (duplicateKeys.size > 0) {
      showToast(
        `Cannot save form: ${duplicateRowIndices.size} fields share duplicate identifier keys (${Array.from(duplicateKeys).join(', ')}). Please resolve duplicates before saving.`
      )
      return
    }

    setIsSaving(true)
    try {
      const submitConfigToSave: FormSubmitConfig = {
        buttonText: submitButtonText,
        actionType: submitActionType,
        successTitle,
        successDescription,
        successIconStyle,
        primaryButtonLabel: primaryButtonLabel || undefined,
        primaryButtonUrl: primaryButtonUrl || undefined,
        secondaryButtonLabel: secondaryButtonLabel || undefined,
        secondaryButtonUrl: secondaryButtonUrl || undefined,
        allowReset,
        footnoteHtml: footnoteHtml || undefined,
        inlineMessage: inlineMessage || undefined,
        redirectUrl: redirectUrl || undefined,
        customHtml: customHtml || undefined,
      }

      const configToSave: FormConfigItem = {
        id: slug || initialForm.id,
        slug: slug || initialForm.slug,
        name,
        route,
        description,
        badgeColor: initialForm.badgeColor || 'bg-slate-100 text-slate-700 border-slate-200',
        dotColor: initialForm.dotColor || 'bg-slate-500',
        status: status as FormConfigItem['status'],
        submissionCount: submissions.length,
        fields,
        submitConfig: submitConfigToSave,
        clientTemplate: {
          enabled: clientEnabled,
          subject: clientSubject,
          body: clientBody,
        },
        adminTemplate: {
          enabled: adminEnabled,
          targetRecipient: adminRecipients,
          subject: adminSubject,
          body: adminBody,
        },
        notifications: {
          enabled: notificationsEnabled,
          emailNotificationsEnabled: emailAlerts,
          adminRecipients,
          clientAutoReplyEnabled: clientEnabled,
          webhookEnabled,
          webhookUrl,
          inAppAlertsEnabled: inAppAlerts,
          whatsappCandidateEnabled,
          whatsappAdminAlertEnabled,
          whatsappCandidateMessage: whatsappCandidateMessage.trim() || undefined,
          whatsappCandidateImageUrl: whatsappCandidateImageUrl.trim() || undefined,
          whatsappAdminMessage: whatsappAdminMessage.trim() || undefined,
          whatsappAdminImageUrl: whatsappAdminImageUrl.trim() || undefined,
          whatsappAdminPhone: whatsappAdminPhone.trim() || undefined,
        },
      }

      const res = await saveFormConfigAction(configToSave)
      if (res.success) {
        showToast(
          `Form "${name}" saved and persisted to database successfully (${
            notificationsEnabled ? 'Outbound Webhook Active' : 'Outbound Dispatch Disabled'
          }).`
        )
      } else {
        showToast(res.error || 'Failed to save form configuration')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error saving form configuration'
      showToast(msg)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="w-full space-y-6 font-sans pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 right-6 z-[100] flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-2xl animate-in slide-in-from-bottom-2 duration-200 ${
            toastMessage.includes('Cannot save') || toastMessage.includes('Duplicate')
              ? 'bg-[#1c0f0a] text-orange-200 border border-orange-500/50'
              : 'bg-[var(--ink)] text-[var(--yellow)] border border-[var(--yellow)]/30'
          }`}
        >
          {toastMessage.includes('Cannot save') || toastMessage.includes('Duplicate') ? (
            <AlertTriangle className="w-4 h-4 text-[#c2410c] shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* 1. TOP HEADER */}
      <FormDetailHeader
        isNew={isNew}
        name={name}
        slug={slug}
        status={status}
        route={route}
        duplicateKeysCount={duplicateKeys.size}
        isSaving={isSaving}
        onSave={handleSave}
        onDelete={() => setIsDeleteModalOpen(true)}
      />

      {/* 2. MAIN TWO-COLUMN WORKSPACE: LEFT PROPERTIES + RIGHT TABS & WORKSPACE */}
      <div className="flex flex-col lg:flex-row gap-5 items-start">
        {/* LEFT COLUMN: GENERAL FORM PROPERTIES */}
        <FormGeneralPropertiesCard
          name={name}
          setName={setName}
          slug={slug}
          setSlug={setSlug}
          route={route}
          setRoute={setRoute}
          status={status}
          setStatus={setStatus}
          description={description}
          setDescription={setDescription}
          submissionsCount={submissions.length}
          copiedSlug={copiedSlug}
          onCopySlug={handleCopySlug}
          notificationsEnabled={notificationsEnabled}
          webhookEnabled={webhookEnabled}
        />

        {/* RIGHT COLUMN: TABS NAVIGATION & ACTIVE TAB WORKSPACE */}
        <div className="flex-1 min-w-0 space-y-5">
          {/* TABS NAVIGATION */}
          <AdminTabs
            tabs={[
              {
                id: 'schema',
                label: 'Form Fields & Schema',
                icon: <Layers className="w-3.5 h-3.5" />,
                badge: fields.length,
              },
              {
                id: 'communications',
                label: 'Outbound Communications',
                icon: <Zap className="w-3.5 h-3.5 text-blue-600" />,
                badge: (clientEnabled || adminEnabled || whatsappCandidateEnabled || whatsappAdminAlertEnabled) ? 'Active' : undefined,
              },
              {
                id: 'integrations',
                label: 'Integrations & Webhooks',
                icon: <Bell className="w-3.5 h-3.5 text-purple-600" />,
                badge: notificationsEnabled ? 'Active' : 'Disabled',
              },
            ]}
            activeTab={activeTab === 'emails' ? 'communications' : activeTab === 'notifications' ? 'integrations' : activeTab}
            onChange={(tab) => setActiveTab(tab as FormDetailTab)}
          />

          {/* ACTIVE TAB: SCHEMA */}
          {activeTab === 'schema' && (
            <SchemaTab
              slug={slug}
              fields={fields}
              duplicateKeys={duplicateKeys}
              duplicateRowIndices={duplicateRowIndices}
              fieldsViewMode={fieldsViewMode}
              setFieldsViewMode={setFieldsViewMode}
              campusSettings={campusSettings}
              highlightedFieldId={highlightedFieldId}
              draggedIdx={draggedIdx}
              expandedFieldId={expandedFieldId}
              setExpandedFieldId={setExpandedFieldId}
              handleDragStart={handleDragStart}
              handleDragOver={handleDragOver}
              handleDrop={handleDrop}
              moveField={moveField}
              handleFieldChange={handleFieldChange}
              handleRemoveField={handleRemoveField}
              handleOpenAddFieldAt={handleOpenAddFieldAt}
              submitButtonText={submitButtonText}
              setSubmitButtonText={setSubmitButtonText}
              isSubmitSettingsOpen={isSubmitSettingsOpen}
              setIsSubmitSettingsOpen={setIsSubmitSettingsOpen}
              submitActionType={submitActionType}
              setSubmitActionType={setSubmitActionType}
              successTitle={successTitle}
              setSuccessTitle={setSuccessTitle}
              successDescription={successDescription}
              setSuccessDescription={setSuccessDescription}
              successIconStyle={successIconStyle}
              setSuccessIconStyle={setSuccessIconStyle}
              primaryButtonLabel={primaryButtonLabel}
              setPrimaryButtonLabel={setPrimaryButtonLabel}
              primaryButtonUrl={primaryButtonUrl}
              setPrimaryButtonUrl={setPrimaryButtonUrl}
              secondaryButtonLabel={secondaryButtonLabel}
              setSecondaryButtonLabel={setSecondaryButtonLabel}
              secondaryButtonUrl={secondaryButtonUrl}
              setSecondaryButtonUrl={setSecondaryButtonUrl}
              allowReset={allowReset}
              setAllowReset={setAllowReset}
              footnoteHtml={footnoteHtml}
              setFootnoteHtml={setFootnoteHtml}
              inlineMessage={inlineMessage}
              setInlineMessage={setInlineMessage}
              redirectUrl={redirectUrl}
              setRedirectUrl={setRedirectUrl}
              customHtml={customHtml}
              setCustomHtml={setCustomHtml}
              interpolateFootnotePreview={interpolateFootnotePreview}
            />
          )}

          {/* ACTIVE TAB: OUTBOUND COMMUNICATIONS */}
          {(activeTab === 'communications' || activeTab === 'emails') && (
            <UniversalCommunicationStudio
              data={communicationData}
              onChange={handleCommunicationChange}
              variables={formVariables}
              eventTimingDescription={`Fires immediately upon public submission on /${slug || 'contact'}. Dispatches confirmations & alerts.`}
              variableCategories={[
                { id: 'form', label: 'Form Fields', color: 'blue' },
                { id: 'programme', label: 'Programme & Schedule', color: 'purple' },
                { id: 'studio', label: 'Studio Info', color: 'emerald' },
                { id: 'tracking', label: 'Hidden Tracking', color: 'amber' },
              ] satisfies DynamicVariableCategory[]}
              triggerKey="form_inquiry"
              allowedCustomTags={submissionTags}
              sampleOverrides={{
                ...liveSettingsVars,
                ...livePreviewOverrides,
                name: 'Sameer Joshi',
                first_name: 'Sameer',
                firstName: 'Sameer',
                phone: '+91 98220 12345',
                mobile: '+91 98220 12345',
                email: 'sameer.joshi@example.com',
                topic: 'Admissions & Studio Visit',
                message: 'I would like to inquire about the upcoming Saturday Discovery Session.',
                form_name: name || slug || 'Form',
              }}
              defaultCandidateEmail="sameer.joshi@example.com"
              defaultCandidateName="Sameer Joshi"
              defaultAdminEmail={defaultSupportEmail}
              defaultAdminPhone="+91 70305 08822"
              onNotify={(_type, msg) => showToast(msg)}
            />
          )}

          {/* ACTIVE TAB: INTEGRATIONS & WEBHOOKS */}
          {(activeTab === 'integrations' || activeTab === 'notifications') && (
            <NotificationsTab
              name={name}
              notificationsEnabled={notificationsEnabled}
              setNotificationsEnabled={setNotificationsEnabled}
              webhookEnabled={webhookEnabled}
              setWebhookEnabled={setWebhookEnabled}
              webhookUrl={webhookUrl}
              setWebhookUrl={setWebhookUrl}
              inAppAlerts={inAppAlerts}
              setInAppAlerts={setInAppAlerts}
              emailAlerts={emailAlerts}
              setEmailAlerts={setEmailAlerts}
              whatsappCandidateEnabled={whatsappCandidateEnabled}
              setWhatsappCandidateEnabled={setWhatsappCandidateEnabled}
              whatsappAdminAlertEnabled={whatsappAdminAlertEnabled}
              setWhatsappAdminAlertEnabled={setWhatsappAdminAlertEnabled}
              whatsappCandidateMessage={whatsappCandidateMessage}
              setWhatsappCandidateMessage={setWhatsappCandidateMessage}
            />
          )}

          {/* Spacer so content is not obscured by the fixed bottom save strip */}
          <AdminBottomSaveBar.Spacer />
        </div>
      </div>

      {/* Fixed Bottom Save & Testing Action Bar */}
      <AdminBottomSaveBar
        onSave={handleSave}
        isSaving={isSaving}
        saveLabel={duplicateKeys.size > 0 ? 'Resolve Duplicates to Save' : 'Save Form Configuration'}
        savingLabel="Saving Form..."
        saveDisabled={duplicateKeys.size > 0}
        showShortcut={true}
        actions={
          <div className="flex items-center gap-2 mr-2">
            <span className="text-2xs font-mono font-bold uppercase text-[var(--dim)]">Status:</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'Live' | 'Draft' | 'Paused')}
              className="text-xs font-semibold bg-white border border-[var(--line-2)] rounded-lg px-2.5 py-1 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs cursor-pointer"
            >
              <option value="Live">🟢 Live</option>
              <option value="Draft">🟡 Draft</option>
              <option value="Paused">⚪ Paused</option>
            </select>
          </div>
        }
        leftSlot={
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                setTestCommInitialChannel('email')
                setTestCommModalOpen(true)
              }}
              className="btn btn-sm !bg-white !text-[var(--ink)] !border !border-[var(--line-2)] hover:!bg-slate-100 flex items-center gap-1.5 text-xs font-medium cursor-pointer shadow-2xs"
              title="Send test email via SMTP"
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
              title="Send test WhatsApp via GoWA"
            >
              <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
              <span>Send Test WhatsApp</span>
            </button>

            <span className="hidden xl:inline text-2xs font-mono text-[var(--dim)] border-l border-[var(--line-2)] pl-2">
              Form Endpoint: <strong className="text-[var(--ink)]">/{slug}</strong>
            </span>
          </div>
        }
      />

      {/* Test Communication Modal */}
      <TestCommunicationModal
        isOpen={testCommModalOpen}
        onClose={() => setTestCommModalOpen(false)}
        data={communicationData}
        triggerKey={slug || 'welcome'}
        defaultEmail={defaultSupportEmail}
        defaultPhone="+91 70305 08822"
        initialChannel={testCommInitialChannel}
        onNotify={(_type, msg) => showToast(msg)}
      />

      {/* 5. ADD FIELD MODAL */}
      <AddFieldModal
        isOpen={isAddFieldModalOpen}
        onClose={() => {
          setIsAddFieldModalOpen(false)
          setInsertPosition(null)
        }}
        insertPosition={insertPosition}
        fields={fields}
        newFieldType={newFieldType}
        setNewFieldType={setNewFieldType}
        newFieldLabel={newFieldLabel}
        setNewFieldLabel={setNewFieldLabel}
        newFieldName={newFieldName}
        setNewFieldName={setNewFieldName}
        newFieldWidth={newFieldWidth}
        setNewFieldWidth={setNewFieldWidth}
        newFieldRequired={newFieldRequired}
        setNewFieldRequired={setNewFieldRequired}
        newFieldDefaultValue={newFieldDefaultValue}
        setNewFieldDefaultValue={setNewFieldDefaultValue}
        newFieldOptions={newFieldOptions}
        setNewFieldOptions={setNewFieldOptions}
        newFieldConditionalEnabled={newFieldConditionalEnabled}
        setNewFieldConditionalEnabled={setNewFieldConditionalEnabled}
        newFieldDependsOn={newFieldDependsOn}
        setNewFieldDependsOn={setNewFieldDependsOn}
        newFieldOperator={newFieldOperator}
        setNewFieldOperator={setNewFieldOperator}
        newFieldValue={newFieldValue}
        setNewFieldValue={setNewFieldValue}
        isNewNameDuplicate={isNewNameDuplicate}
        handleSelectPreset={handleSelectPreset}
        handleConfirmAddField={handleConfirmAddField}
      />

      <DeleteFormModal
        isOpen={isDeleteModalOpen}
        formName={name}
        formSlug={slug || initialForm.slug}
        formRoute={route}
        submissionsCount={submissions.length}
        onClose={() => setIsDeleteModalOpen(false)}
        onSuccess={() => {
          setIsDeleteModalOpen(false)
          router.push('/admin/leads')
        }}
      />
    </div>
  )
}
