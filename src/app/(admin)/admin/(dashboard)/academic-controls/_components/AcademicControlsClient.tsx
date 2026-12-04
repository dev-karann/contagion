'use client'

import React, { useState, useTransition } from 'react'
import {
  SlidersHorizontal,
  Sparkles,
  Save,
  Pencil,
  X,
  Check,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import {
  CampusSettingsData,
  updateCampusSettingsAction,
} from '@/app/(admin)/_actions/settingsActions'
import { AdminBottomSaveBar } from '@/app/(admin)/admin/_components/AdminBottomSaveBar'
import { AdminTabs } from '@/app/(admin)/admin/_components/AdminTabs'
import {
  DEFAULT_JOURNEY_STEPS_CONFIG,
  JourneyStepCopyItem,
} from '@/lib/constants/defaultJourneySteps'
import {
  AcademicControlsTabKey,
  AcademicControlsClientProps,
  ProcessControlsFormData,
} from './types'
import { ProcessControlsTab } from './tabs/ProcessControlsTab'
import { GatedJourneyCopyTab } from './tabs/GatedJourneyCopyTab'

export const AcademicControlsClient: React.FC<AcademicControlsClientProps> = ({
  initialSettings,
  initialTab = 'process_controls',
}) => {
  const [activeTab, setActiveTab] = useState<AcademicControlsTabKey>(initialTab)
  const [isEditMode, setIsEditMode] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [toastMessage, setToastMessage] = useState<{
    type: 'success' | 'info' | 'error'
    text: string
  } | null>(null)

  // 1. Process Controls State
  const [formData, setFormData] = useState<ProcessControlsFormData>({
    standardFee: initialSettings?.standardFee ?? 150000,
    launchOfferFee: initialSettings?.launchOfferFee ?? 130000,
    depositAmount: initialSettings?.depositAmount ?? 10000,
    maxMilestoneCredits: initialSettings?.maxMilestoneCredits ?? 10000,
    uiuxAddonFee: initialSettings?.uiuxAddonFee ?? 20000,
    assessmentVideoSessionLimitMinutes:
      initialSettings?.assessmentVideoSessionLimitMinutes ?? 10,
    assessmentVideoMinDurationSeconds:
      initialSettings?.assessmentVideoMinDurationSeconds ?? 120,
    assessmentVideoMaxDurationSeconds:
      initialSettings?.assessmentVideoMaxDurationSeconds ?? 150,
    mandatoryVerification: initialSettings?.mandatoryVerification ?? true,
  })

  // 2. Gated Journey Copy State
  const [journeyConfig, setJourneyConfig] = useState<Record<string, JourneyStepCopyItem>>(() => {
    const custom = (initialSettings?.journeyStepsConfig || {}) as Record<
      string,
      Partial<JourneyStepCopyItem>
    >
    const merged: Record<string, JourneyStepCopyItem> = {}
    for (const key of Object.keys(DEFAULT_JOURNEY_STEPS_CONFIG)) {
      const def = DEFAULT_JOURNEY_STEPS_CONFIG[key]
      merged[key] = {
        ...def,
        ...(custom[key] || {}),
      }
    }
    return merged
  })

  // Toast Helper
  const showToast = (type: 'success' | 'info' | 'error', text: string) => {
    setToastMessage({ type, text })
    setTimeout(() => {
      setToastMessage((cur) => (cur?.text === text ? null : cur))
    }, 3800)
  }

  // Cancel & Revert
  const handleCancel = () => {
    setFormData({
      standardFee: initialSettings?.standardFee ?? 150000,
      launchOfferFee: initialSettings?.launchOfferFee ?? 120000,
      depositAmount: initialSettings?.depositAmount ?? 10000,
      maxMilestoneCredits: initialSettings?.maxMilestoneCredits ?? 8000,
      uiuxAddonFee: initialSettings?.uiuxAddonFee ?? 20000,
      assessmentVideoSessionLimitMinutes:
        initialSettings?.assessmentVideoSessionLimitMinutes ?? 10,
      assessmentVideoMinDurationSeconds:
        initialSettings?.assessmentVideoMinDurationSeconds ?? 120,
      assessmentVideoMaxDurationSeconds:
        initialSettings?.assessmentVideoMaxDurationSeconds ?? 150,
      mandatoryVerification: initialSettings?.mandatoryVerification ?? true,
    })

    const custom = (initialSettings?.journeyStepsConfig || {}) as Record<
      string,
      Partial<JourneyStepCopyItem>
    >
    const merged: Record<string, JourneyStepCopyItem> = {}
    for (const key of Object.keys(DEFAULT_JOURNEY_STEPS_CONFIG)) {
      const def = DEFAULT_JOURNEY_STEPS_CONFIG[key]
      merged[key] = {
        ...def,
        ...(custom[key] || {}),
      }
    }
    setJourneyConfig(merged)
    setIsEditMode(false)
    showToast('info', 'Edit cancelled. Changes reverted.')
  }

  // Save Settings
  const handleSave = () => {
    startTransition(async () => {
      try {
        const payload: Partial<CampusSettingsData> = {
          standardFee: formData.standardFee,
          launchOfferFee: formData.launchOfferFee,
          depositAmount: formData.depositAmount,
          maxMilestoneCredits: formData.maxMilestoneCredits,
          uiuxAddonFee: formData.uiuxAddonFee,
          assessmentVideoSessionLimitMinutes: formData.assessmentVideoSessionLimitMinutes,
          assessmentVideoMinDurationSeconds: formData.assessmentVideoMinDurationSeconds,
          assessmentVideoMaxDurationSeconds: formData.assessmentVideoMaxDurationSeconds,
          mandatoryVerification: formData.mandatoryVerification,
          journeyStepsConfig: journeyConfig,
        }

        const res = await updateCampusSettingsAction(payload)
        if (res.success) {
          setIsEditMode(false)
          showToast('success', 'Academic process controls and gated copy saved successfully!')
        } else {
          showToast('error', res.error || 'Failed to save academic controls.')
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error saving academic controls'
        showToast('error', msg)
      }
    })
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-3 duration-200">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-semibold shadow-2xl border ${
              toastMessage.type === 'success'
                ? 'bg-[var(--ink)] text-white border-emerald-500/30'
                : toastMessage.type === 'error'
                ? 'bg-red-900 text-white border-red-500/40'
                : 'bg-slate-900 text-white border-slate-700'
            }`}
          >
            {toastMessage.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[var(--yellow)]" />}
            {toastMessage.type === 'error' && <AlertCircle className="w-4 h-4 text-red-400" />}
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* Page Title & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[var(--line-2)]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)]">
              Academic Controls &amp; Gated Journey
            </h1>
            <span className="font-mono text-2xs uppercase tracking-wider bg-[var(--yellow)] text-[var(--ink)] px-2.5 py-0.5 rounded-full font-bold border border-yellow-300">
              Process &amp; CMS
            </span>
          </div>
          <p className="text-xs text-[var(--fg-3)] mt-1">
            Centralized hub for video retake parameters, pricing baselines, gate policies, and dynamic candidate journey copy.
          </p>
        </div>

        {/* Edit / Save / Cancel Controls */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          {!isEditMode ? (
            <button
              type="button"
              onClick={() => setIsEditMode(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--ink)] text-white hover:bg-slate-800 text-xs font-semibold transition-colors shadow-2xs cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Controls</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-50 text-[11px] font-medium text-amber-800 border border-amber-200">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                <span>Editing Mode</span>
              </span>

              <button
                type="button"
                onClick={handleCancel}
                disabled={isPending}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-[var(--fg-2)] hover:text-[var(--ink)] font-medium text-xs transition-colors cursor-pointer shadow-2xs"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={isPending}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] font-bold text-xs tracking-tight transition-colors shadow-2xs border border-transparent disabled:opacity-50 cursor-pointer"
              >
                {isPending ? (
                  <span>Saving...</span>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Controls</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Standard Tab Navigation Switcher */}
      <AdminTabs
        tabs={[
          {
            id: 'process_controls',
            label: 'Process Defaults & Video Limits',
            icon: <SlidersHorizontal className="w-3.5 h-3.5" />,
          },
          {
            id: 'journey_copy',
            label: 'Gated Journey Copy (CMS)',
            icon: <Sparkles className="w-3.5 h-3.5" />,
          },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {/* Tab Views */}
      {activeTab === 'process_controls' && (
        <ProcessControlsTab
          formData={formData}
          setFormData={setFormData}
          isEditMode={isEditMode}
        />
      )}

      {activeTab === 'journey_copy' && (
        <GatedJourneyCopyTab
          config={journeyConfig}
          setConfig={setJourneyConfig}
          isEditMode={isEditMode}
          onNotify={showToast}
        />
      )}
      {/* Universal Bottom Save Bar when Editing Controls */}
      <AdminBottomSaveBar
        visible={isEditMode}
        hasChanges={true}
        requireChanges={false}
        isSaving={isPending}
        onSave={handleSave}
        saveLabel="Save Controls"
        savingLabel="Saving Controls..."
        onCancel={handleCancel}
        cancelLabel="Cancel"
        message="Candidate video recording session limits and journey copy updates take effect immediately."
        showShortcut
      />
      {isEditMode && <AdminBottomSaveBar.Spacer />}
    </div>
  )
}
