'use client'

import React, { useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Check, X } from 'lucide-react'
import {
  CampusSettingsData,
  updateCampusSettingsAction,
  testR2ConnectionAction,
  testWebhookAction,
  testSmtpConnectionAction,
  testChatWebhookAction,
  sendTestEmailAction,
} from '@/app/(admin)/_actions/settingsActions'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'
import { AdminBottomSaveBar } from '@/app/(admin)/admin/_components/AdminBottomSaveBar'
import { CampusSettingsFormData, CampusSettingsClientProps, SettingsTab } from './types'
import { CampusSettingsHeader } from './CampusSettingsHeader'
import { GeneralSettingsTab } from './tabs/GeneralSettingsTab'
import { StorageSettingsTab } from './tabs/StorageSettingsTab'
import { ChatSettingsTab } from './tabs/ChatSettingsTab'
import { WebhooksSettingsTab } from './tabs/WebhooksSettingsTab'
import { SmtpSettingsTab } from './tabs/SmtpSettingsTab'
import { WhatsAppSettingsTab } from './tabs/WhatsAppSettingsTab'
import { SecuritySettingsTab } from './tabs/SecuritySettingsTab'

export const CampusSettingsClient: React.FC<
  CampusSettingsClientProps & { initialSiteBaseUrl?: string }
> = ({
  initialSettings,
  initialSiteBaseUrl = '',
}) => {
  const [isPending, startTransition] = useTransition()
  const [siteBaseUrl, setSiteBaseUrl] = useState(initialSiteBaseUrl)
  const router = useRouter()
  const searchParams = useSearchParams()
  const tabParam = searchParams.get('tab') as SettingsTab | null
  const [activeTab, setActiveTabState] = useState<SettingsTab>(
    tabParam && ['general', 'storage', 'chat', 'webhooks', 'smtp', 'whatsapp', 'security'].includes(tabParam)
      ? tabParam
      : 'general'
  )

  const handleTabChange = (tabId: SettingsTab) => {
    setActiveTabState(tabId)
    const params = new URLSearchParams(searchParams.toString())
    params.set('tab', tabId)
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `/admin/settings?${params.toString()}`)
    }
  }

  // Toast feedback
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text })
    setTimeout(() => {
      setFeedback((cur) => (cur?.text === text ? null : cur))
    }, 3500)
  }

  // Persisted state and form draft
  const [savedSettings, setSavedSettings] = useState<CampusSettingsData>(initialSettings)
  const [isEditMode, setIsEditMode] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [showR2SecretKey, setShowR2SecretKey] = useState(false)
  const [mediaPickerTarget, setMediaPickerTarget] = useState<'siteLogo' | 'faviconUrl' | null>(null)

  const [formData, setFormData] = useState<CampusSettingsFormData>({
    instituteLegalName: initialSettings.instituteLegalName,
    tagline: initialSettings.tagline || 'AI Product Design & Agentic AI Institute',
    titleSeparator: initialSettings.titleSeparator || '|',
    siteLogo: initialSettings.siteLogo || '/email-assets/logo-navy.png',
    faviconUrl: initialSettings.faviconUrl || '/studio-incubator-favicon.jpg',
    campusLocation: initialSettings.campusLocation,
    supportEmail: initialSettings.supportEmail,
    deskPhone: initialSettings.deskPhone,
    whatsappPhone: initialSettings.whatsappPhone || '+91 70305 08822',
    googleMapsUrl: initialSettings.googleMapsUrl || 'https://www.google.com/maps/search/?api=1&query=Studio+Incubator+Ghole+Road+Shivajinagar+Pune',
    enquiriesHours: initialSettings.enquiriesHours || 'Monday to Friday, 9:00 am to 4:00 pm',
    studioHours: initialSettings.studioHours || 'Monday to Friday, 8:00 am to 5:00 pm',
    landmarkNotice: initialSettings.landmarkNotice || 'Opposite MJM Hospital Lane, above Hotel Namaskar. Close to Deccan, FC Road, JM Road and Shivajinagar station.',
    privacyUrl: initialSettings.privacyUrl || '/privacy',
    termsUrl: initialSettings.termsUrl || '/terms',
    linkedinUrl: initialSettings.linkedinUrl || 'https://in.linkedin.com/company/studio-incubator',
    instagramUrl: initialSettings.instagramUrl || 'https://www.instagram.com/studio_incubator/',
    facebookUrl: initialSettings.facebookUrl || 'https://www.facebook.com/PuneStudioIncubator/',
    youtubeUrl: initialSettings.youtubeUrl || '',
    twitterUrl: initialSettings.twitterUrl || '',
    storageDriver: initialSettings.storageDriver || 'r2',
    storageBucket: initialSettings.storageBucket,
    r2AccountId: initialSettings.r2AccountId || '',
    r2AccessKeyId: initialSettings.r2AccessKeyId || '',
    r2SecretAccessKey: initialSettings.r2SecretAccessKey || '',
    r2CustomDomain: initialSettings.r2CustomDomain || '',
    publicEdgeUrl: initialSettings.publicEdgeUrl,
    cfZoneId: initialSettings.cfZoneId || '',
    cfApiToken: initialSettings.cfApiToken || '',
    standardFee: initialSettings.standardFee,
    launchOfferFee: initialSettings.launchOfferFee,
    depositAmount: initialSettings.depositAmount,
    uiuxAddonFee: initialSettings.uiuxAddonFee ?? 20000,
    maxMilestoneCredits: initialSettings.maxMilestoneCredits,
    mandatoryVerification: initialSettings.mandatoryVerification,
    bcryptHashingEnabled: initialSettings.bcryptHashingEnabled,
    jwtSessionsEnabled: initialSettings.jwtSessionsEnabled,
    assessmentVideoSessionLimitMinutes: initialSettings.assessmentVideoSessionLimitMinutes ?? 10,
    assessmentVideoMinDurationSeconds: initialSettings.assessmentVideoMinDurationSeconds ?? 120,
    assessmentVideoMaxDurationSeconds: initialSettings.assessmentVideoMaxDurationSeconds ?? 150,

    // Webhooks
    webhookUrl: initialSettings.webhookUrl || '',
    webhookSecret: initialSettings.webhookSecret || '',
    webhookEvents: initialSettings.webhookEvents || '["submission.created"]',
    webhookEnabled: initialSettings.webhookEnabled ?? false,

    // AI Chat
    chatWebhookUrl: initialSettings.chatWebhookUrl || '',
    chatWebhookSecret: initialSettings.chatWebhookSecret || '',
    chatAssistantName: initialSettings.chatAssistantName || 'Contagion AI',
    chatSubtitle: initialSettings.chatSubtitle || 'Brand & AI-Native Assistant',
    chatGreeting: initialSettings.chatGreeting || "Hi! Ask us anything about Contagion's brand strategy, identity, packaging, digital experiences, or AI-native capabilities — or how to start a project.",
    chatQuickPills: initialSettings.chatQuickPills || 'What we do,AI-Native capabilities,Industries,Start a project',
    chatPredictiveActions: initialSettings.chatPredictiveActions || 'What services do you offer?,Tell me about AI-Native work,Which industries do you work with?,How do we start a project?',
    chatEnabled: initialSettings.chatEnabled ?? false,

    // SMTP & Email Dispatch
    emailDriver: (initialSettings.emailDriver as 'smtp' | 'webhook') || 'smtp',
    emailWebhookUrl: initialSettings.emailWebhookUrl || '',
    emailWebhookSecret: initialSettings.emailWebhookSecret || '',
    smtpHost: initialSettings.smtpHost || '',
    smtpPort: initialSettings.smtpPort ?? 587,
    smtpUser: initialSettings.smtpUser || '',
    smtpPassword: initialSettings.smtpPassword || '',
    smtpFromName: initialSettings.smtpFromName || 'Contagion',
    smtpFromEmail: initialSettings.smtpFromEmail || 'hello@contagion.co.in',
    smtpSecure: initialSettings.smtpSecure ?? false,

    // WhatsApp Outbound Gateway
    whatsappWebhookUrl: initialSettings.whatsappWebhookUrl || 'https://wa.qquench.com/send/message',
    whatsappAuthType: initialSettings.whatsappAuthType || 'basic',
    whatsappUsername: initialSettings.whatsappUsername || 'qquench',
    whatsappPassword: initialSettings.whatsappPassword || '',
    whatsappEnabled: initialSettings.whatsappEnabled ?? true,
    whatsappAdminAlertsEnabled: initialSettings.whatsappAdminAlertsEnabled ?? true,
    whatsappAdminAlertPhone: initialSettings.whatsappAdminAlertPhone || '+91 70305 08822',

    // Payment & Banking Controls
    upiEnabled: initialSettings.upiEnabled ?? true,
    upiId: initialSettings.upiId || 'studioincubator@icici',
    upiPayeeName: initialSettings.upiPayeeName || 'Contagion',
    upiMcc: initialSettings.upiMcc ?? '',
    bankTransferEnabled: initialSettings.bankTransferEnabled ?? true,
    bankAccountNumber: initialSettings.bankAccountNumber || '001234567890',
    bankIfsc: initialSettings.bankIfsc || 'ICIC0000012',
    bankName: initialSettings.bankName || 'ICICI Bank',
    bankBranch: initialSettings.bankBranch || 'Shivajinagar, Pune',
    bankBeneficiaryName: initialSettings.bankBeneficiaryName || 'Contagion Pvt Ltd',
    paymentContactWhatsapp: initialSettings.paymentContactWhatsapp || '+91 70305 08822',
    paymentContactEmail: initialSettings.paymentContactEmail || 'hello@contagion.co.in',
    upiQrSvg: initialSettings.upiQrSvg || null,
    paymentGateways: initialSettings.paymentGateways || [],
  })

  // Direct media updater handlers for instant save without whole-form edit mode
  const handleMediaSelect = (selected: { url: string; altText: string; filename: string }) => {
    if (mediaPickerTarget === 'siteLogo') {
      setFormData((prev) => ({ ...prev, siteLogo: selected.url }))
      startTransition(async () => {
        const res = await updateCampusSettingsAction({ siteLogo: selected.url })
        if (res.success && res.settings) {
          setSavedSettings(res.settings)
          showToast('success', 'Site logo updated successfully!')
        } else {
          showToast('error', res.error || 'Failed to update site logo')
        }
      })
    } else if (mediaPickerTarget === 'faviconUrl') {
      setFormData((prev) => ({ ...prev, faviconUrl: selected.url }))
      startTransition(async () => {
        const res = await updateCampusSettingsAction({ faviconUrl: selected.url })
        if (res.success && res.settings) {
          setSavedSettings(res.settings)
          showToast('success', 'Browser favicon updated successfully!')
        } else {
          showToast('error', res.error || 'Failed to update favicon')
        }
      })
    }
    setMediaPickerTarget(null)
  }

  const handleResetMedia = (target: 'siteLogo' | 'faviconUrl', defaultUrl: string) => {
    setFormData((prev) => ({ ...prev, [target]: defaultUrl }))
    startTransition(async () => {
      const res = await updateCampusSettingsAction({ [target]: defaultUrl })
      if (res.success && res.settings) {
        setSavedSettings(res.settings)
        showToast('success', `${target === 'siteLogo' ? 'Site logo' : 'Favicon'} reset to default.`)
      }
    })
  }

  // Testing states
  const [isTestingR2, setIsTestingR2] = useState(false)
  const [r2TestResult, setR2TestResult] = useState<{ success: boolean; message: string } | null>(null)

  const [isTestingWebhook, setIsTestingWebhook] = useState(false)
  const [webhookTestResult, setWebhookTestResult] = useState<{ success: boolean; message: string } | null>(null)

  const [isTestingChatWebhook, setIsTestingChatWebhook] = useState(false)
  const [chatWebhookTestResult, setChatWebhookTestResult] = useState<{ success: boolean; message: string } | null>(null)

  const [isTestingSmtp, setIsTestingSmtp] = useState(false)
  const [smtpTestResult, setSmtpTestResult] = useState<{ success: boolean; message: string } | null>(null)

  // Live test email state
  const [testEmailRecipient, setTestEmailRecipient] = useState(
    initialSettings.smtpFromEmail || initialSettings.supportEmail || 'qquenchmedia@gmail.com'
  )
  const [isSendingTestEmail, setIsSendingTestEmail] = useState(false)
  const [testEmailResult, setTestEmailResult] = useState<{ success: boolean; message: string } | null>(null)

  // Handlers for connection tests
  const handleTestR2 = async () => {
    setIsTestingR2(true)
    setR2TestResult(null)
    try {
      const res = await testR2ConnectionAction({
        accountId: formData.r2AccountId,
        accessKeyId: formData.r2AccessKeyId,
        secretAccessKey: formData.r2SecretAccessKey,
        bucket: formData.storageBucket,
      })
      setR2TestResult(res)
    } finally {
      setIsTestingR2(false)
    }
  }

  const handleTestWebhook = async () => {
    setIsTestingWebhook(true)
    setWebhookTestResult(null)
    try {
      const res = await testWebhookAction({
        webhookUrl: formData.webhookUrl,
        webhookSecret: formData.webhookSecret,
      })
      setWebhookTestResult(res)
    } finally {
      setIsTestingWebhook(false)
    }
  }

  const handleTestChatWebhook = async () => {
    setIsTestingChatWebhook(true)
    setChatWebhookTestResult(null)
    try {
      const res = await testChatWebhookAction({
        webhookUrl: formData.chatWebhookUrl,
        webhookSecret: formData.chatWebhookSecret,
      })
      setChatWebhookTestResult(res)
    } finally {
      setIsTestingChatWebhook(false)
    }
  }

  const handleTestSmtp = async () => {
    setIsTestingSmtp(true)
    setSmtpTestResult(null)
    try {
      const res = await testSmtpConnectionAction({
        host: formData.smtpHost,
        port: formData.smtpPort,
        secure: formData.smtpSecure,
      })
      if (res.sanitizedHost && res.sanitizedHost !== formData.smtpHost) {
        setFormData((prev) => ({ ...prev, smtpHost: res.sanitizedHost! }))
      }
      setSmtpTestResult(res)
    } finally {
      setIsTestingSmtp(false)
    }
  }

  const handleSendTestEmail = async () => {
    if (!testEmailRecipient.trim()) {
      setTestEmailResult({ success: false, message: 'Please enter a valid recipient email address.' })
      return
    }
    setIsSendingTestEmail(true)
    setTestEmailResult(null)
    try {
      const res = await sendTestEmailAction({
        recipient: testEmailRecipient.trim(),
        driver: formData.emailDriver,
        host: formData.smtpHost,
        port: formData.smtpPort,
        user: formData.smtpUser,
        password: formData.smtpPassword,
        secure: formData.smtpSecure,
        fromName: formData.smtpFromName,
        fromEmail: formData.smtpFromEmail,
        webhookUrl: formData.emailWebhookUrl,
        webhookSecret: formData.emailWebhookSecret,
      })
      setTestEmailResult(res)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to send test email'
      setTestEmailResult({ success: false, message: msg })
    } finally {
      setIsSendingTestEmail(false)
    }
  }

  // Cancel edit
  const handleCancel = () => {
    setFormData({
      instituteLegalName: savedSettings.instituteLegalName,
      tagline: savedSettings.tagline || 'AI Product Design & Agentic AI Institute',
      titleSeparator: savedSettings.titleSeparator || '|',
      siteLogo: savedSettings.siteLogo || '/email-assets/logo-navy.png',
      faviconUrl: savedSettings.faviconUrl || '/studio-incubator-favicon.jpg',
      campusLocation: savedSettings.campusLocation,
      supportEmail: savedSettings.supportEmail,
      deskPhone: savedSettings.deskPhone,
      whatsappPhone: savedSettings.whatsappPhone || '+91 70305 08822',
      googleMapsUrl: savedSettings.googleMapsUrl || 'https://www.google.com/maps/search/?api=1&query=Studio+Incubator+Ghole+Road+Shivajinagar+Pune',
      enquiriesHours: savedSettings.enquiriesHours || 'Monday to Friday, 9:00 am to 4:00 pm',
      studioHours: savedSettings.studioHours || 'Monday to Friday, 8:00 am to 5:00 pm',
      landmarkNotice: savedSettings.landmarkNotice || 'Opposite MJM Hospital Lane, above Hotel Namaskar. Close to Deccan, FC Road, JM Road and Shivajinagar station.',
      privacyUrl: savedSettings.privacyUrl || '/privacy',
      termsUrl: savedSettings.termsUrl || '/terms',
      linkedinUrl: savedSettings.linkedinUrl || 'https://in.linkedin.com/company/studio-incubator',
      instagramUrl: savedSettings.instagramUrl || 'https://www.instagram.com/studio_incubator/',
      facebookUrl: savedSettings.facebookUrl || 'https://www.facebook.com/PuneStudioIncubator/',
      youtubeUrl: savedSettings.youtubeUrl || '',
      twitterUrl: savedSettings.twitterUrl || '',
      storageDriver: savedSettings.storageDriver,
      storageBucket: savedSettings.storageBucket,
      r2AccountId: savedSettings.r2AccountId,
      r2AccessKeyId: savedSettings.r2AccessKeyId,
      r2SecretAccessKey: savedSettings.r2SecretAccessKey,
      r2CustomDomain: savedSettings.r2CustomDomain,
      publicEdgeUrl: savedSettings.publicEdgeUrl,
      cfZoneId: savedSettings.cfZoneId || '',
      cfApiToken: savedSettings.cfApiToken || '',
      standardFee: savedSettings.standardFee,
      launchOfferFee: savedSettings.launchOfferFee,
      depositAmount: savedSettings.depositAmount,
      uiuxAddonFee: savedSettings.uiuxAddonFee ?? 20000,
      maxMilestoneCredits: savedSettings.maxMilestoneCredits,
      mandatoryVerification: savedSettings.mandatoryVerification,
      bcryptHashingEnabled: savedSettings.bcryptHashingEnabled,
      jwtSessionsEnabled: savedSettings.jwtSessionsEnabled,
      assessmentVideoSessionLimitMinutes: savedSettings.assessmentVideoSessionLimitMinutes ?? 10,
      assessmentVideoMinDurationSeconds: savedSettings.assessmentVideoMinDurationSeconds ?? 120,
      assessmentVideoMaxDurationSeconds: savedSettings.assessmentVideoMaxDurationSeconds ?? 150,
      webhookUrl: savedSettings.webhookUrl,
      webhookSecret: savedSettings.webhookSecret,
      webhookEvents: savedSettings.webhookEvents,
      webhookEnabled: savedSettings.webhookEnabled,
      chatWebhookUrl: savedSettings.chatWebhookUrl,
      chatWebhookSecret: savedSettings.chatWebhookSecret,
      chatAssistantName: savedSettings.chatAssistantName,
      chatSubtitle: savedSettings.chatSubtitle,
      chatGreeting: savedSettings.chatGreeting,
      chatQuickPills: savedSettings.chatQuickPills,
      chatPredictiveActions: savedSettings.chatPredictiveActions || 'What is the eligibility?,How much is tuition?,When is next Saturday session?,How to apply?',
      chatEnabled: savedSettings.chatEnabled,
      emailDriver: savedSettings.emailDriver || 'smtp',
      emailWebhookUrl: savedSettings.emailWebhookUrl || '',
      emailWebhookSecret: savedSettings.emailWebhookSecret || '',
      smtpHost: savedSettings.smtpHost,
      smtpPort: savedSettings.smtpPort,
      smtpUser: savedSettings.smtpUser,
      smtpPassword: savedSettings.smtpPassword,
      smtpFromName: savedSettings.smtpFromName,
      smtpFromEmail: savedSettings.smtpFromEmail,
      smtpSecure: savedSettings.smtpSecure,

      whatsappWebhookUrl: savedSettings.whatsappWebhookUrl || 'https://wa.qquench.com/send/message',
      whatsappAuthType: savedSettings.whatsappAuthType || 'basic',
      whatsappUsername: savedSettings.whatsappUsername || 'qquench',
      whatsappPassword: savedSettings.whatsappPassword || '',
      whatsappEnabled: savedSettings.whatsappEnabled ?? true,
      whatsappAdminAlertsEnabled: savedSettings.whatsappAdminAlertsEnabled ?? true,
      whatsappAdminAlertPhone: savedSettings.whatsappAdminAlertPhone || '+91 70305 08822',

      // Payment & Banking Controls
      upiEnabled: savedSettings.upiEnabled ?? true,
      upiId: savedSettings.upiId || 'studioincubator@icici',
      upiPayeeName: savedSettings.upiPayeeName || 'Contagion',
      upiMcc: savedSettings.upiMcc ?? '',
      bankTransferEnabled: savedSettings.bankTransferEnabled ?? true,
      bankAccountNumber: savedSettings.bankAccountNumber || '001234567890',
      bankIfsc: savedSettings.bankIfsc || 'ICIC0000012',
      bankName: savedSettings.bankName || 'ICICI Bank',
      bankBranch: savedSettings.bankBranch || 'Shivajinagar, Pune',
      bankBeneficiaryName: savedSettings.bankBeneficiaryName || 'Contagion Pvt Ltd',
      paymentContactWhatsapp: savedSettings.paymentContactWhatsapp || '+91 70305 08822',
      paymentContactEmail: savedSettings.paymentContactEmail || 'hello@contagion.co.in',
      upiQrSvg: savedSettings.upiQrSvg || null,
      paymentGateways: savedSettings.paymentGateways || [],
    })
    setIsEditMode(false)
    setShowConfirmModal(false)
    setR2TestResult(null)
    setWebhookTestResult(null)
    setSmtpTestResult(null)
  }

  // Save changes
  const handleConfirmSave = () => {
    setShowConfirmModal(false)
    startTransition(async () => {
      try {
        const res = await updateCampusSettingsAction({ ...formData, siteBaseUrl })
        if (res.success && res.settings) {
          setSavedSettings(res.settings)
          setIsEditMode(false)
          showToast('success', 'Platform settings updated successfully!')
        } else {
          showToast('error', res.error || 'Failed to update settings.')
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error updating settings.'
        showToast('error', msg)
      }
    })
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Toast Feedback */}
      {feedback && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-3 duration-200">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-semibold shadow-2xl border ${
              feedback.type === 'success'
                ? 'bg-[var(--ink)] text-white border-white/10'
                : 'bg-red-900 text-white border-red-700'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                feedback.type === 'success' ? 'bg-[var(--yellow)]' : 'bg-red-400'
              }`}
            />
            <span>{feedback.text}</span>
          </div>
        </div>
      )}

      {/* Header & Tabs */}
      <CampusSettingsHeader
        activeTab={activeTab}
        onTabChange={handleTabChange}
        isEditMode={isEditMode}
        onEdit={() => setIsEditMode(true)}
        onCancel={handleCancel}
        onSave={() => setShowConfirmModal(true)}
        isPending={isPending}
      />

      {/* Tab Panels */}
      {activeTab === 'general' && (
        <GeneralSettingsTab
          formData={formData}
          setFormData={setFormData}
          isEditMode={isEditMode}
          siteBaseUrl={siteBaseUrl}
          setSiteBaseUrl={setSiteBaseUrl}
          setMediaPickerTarget={setMediaPickerTarget}
          handleResetMedia={handleResetMedia}
        />
      )}

      {activeTab === 'storage' && (
        <StorageSettingsTab
          formData={formData}
          setFormData={setFormData}
          isEditMode={isEditMode}
          showR2SecretKey={showR2SecretKey}
          setShowR2SecretKey={setShowR2SecretKey}
          isTestingR2={isTestingR2}
          r2TestResult={r2TestResult}
          handleTestR2={handleTestR2}
        />
      )}

      {activeTab === 'chat' && (
        <ChatSettingsTab
          formData={formData}
          setFormData={setFormData}
          isEditMode={isEditMode}
          isTestingChatWebhook={isTestingChatWebhook}
          chatWebhookTestResult={chatWebhookTestResult}
          onTestChatWebhook={handleTestChatWebhook}
        />
      )}

      {activeTab === 'webhooks' && (
        <WebhooksSettingsTab
          formData={formData}
          setFormData={setFormData}
          isEditMode={isEditMode}
          isTestingWebhook={isTestingWebhook}
          webhookTestResult={webhookTestResult}
          onTestWebhook={handleTestWebhook}
        />
      )}

      {activeTab === 'smtp' && (
        <SmtpSettingsTab
          formData={formData}
          setFormData={setFormData}
          isEditMode={isEditMode}
          isTestingSmtp={isTestingSmtp}
          smtpTestResult={smtpTestResult}
          onTestSmtp={handleTestSmtp}
          isSendingTestEmail={isSendingTestEmail}
          testEmailResult={testEmailResult}
          testEmailRecipient={testEmailRecipient}
          setTestEmailRecipient={setTestEmailRecipient}
          onSendTestEmail={handleSendTestEmail}
        />
      )}

      {activeTab === 'whatsapp' && (
        <WhatsAppSettingsTab
          formData={formData}
          setFormData={setFormData}
          isEditMode={isEditMode}
        />
      )}

      {activeTab === 'security' && (
        <SecuritySettingsTab
          formData={formData}
          setFormData={setFormData}
          isEditMode={isEditMode}
        />
      )}

      {/* Modals */}
      {mediaPickerTarget && (
        <MediaPickerModal
          isOpen={true}
          onClose={() => setMediaPickerTarget(null)}
          onSelect={handleMediaSelect}
          title={mediaPickerTarget === 'siteLogo' ? 'Select Site Logo' : 'Select Favicon'}
          context="site"
          initialFolderSlug="site-assets"
          acceptedTypes="image"
        />
      )}

      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-[var(--line-2)] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--line-2)] bg-[var(--canvas-subtle)]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[var(--yellow)] shadow-[0_0_8px_var(--yellow)]" />
                <h4 className="text-xs font-bold text-[var(--ink)]">Confirm Settings Update</h4>
              </div>
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="text-[var(--dim)] hover:text-[var(--ink)] p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3.5">
              <p className="text-xs text-[var(--fg-2)] leading-relaxed">
                Are you sure you want to save and apply these platform settings changes?
              </p>
              <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-2xs text-amber-900 leading-relaxed">
                Changes to storage credentials, webhooks, or tuition defaults take effect immediately across all student and admin portals.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--fg-2)] hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSave}
                  className="px-3.5 py-1.5 rounded-lg bg-[var(--yellow)] hover:bg-[#fff952] text-xs font-bold text-[var(--ink)] shadow-2xs flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Confirm & Save</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Universal Bottom Save Bar when Editing Settings */}
      <AdminBottomSaveBar
        visible={isEditMode}
        hasChanges={true}
        requireChanges={false}
        isSaving={isPending}
        onSave={() => setShowConfirmModal(true)}
        saveLabel="Save Settings"
        savingLabel="Saving Settings..."
        onCancel={handleCancel}
        cancelLabel="Cancel"
        message="Platform configurations take effect immediately across all student and admin portals."
        showShortcut
      />
      {isEditMode && <AdminBottomSaveBar.Spacer />}
    </div>
  )
}

export default CampusSettingsClient
