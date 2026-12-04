'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  Shuffle,
  Clock,
  Sparkles,
  CheckCircle2,
  Sliders,
  ExternalLink,
  Video,
  Info,
} from 'lucide-react'
import { AdminBottomSaveBar } from '@/app/(admin)/admin/_components/AdminBottomSaveBar'
import { type QuizPreset } from '../types'
import { updateQuizPresetsAction } from '@/app/(admin)/_actions/assessmentBankActions'
import {
  updateCampusSettingsAction,
  type CampusSettingsData,
} from '@/app/(admin)/_actions/settingsActions'

interface ProcessConfigTabProps {
  initialPreset: QuizPreset | null
  initialCampusSettings: CampusSettingsData | null
}

export default function ProcessConfigTab({
  initialPreset,
  initialCampusSettings,
}: ProcessConfigTabProps) {
  const [preset, setPreset] = useState<Partial<QuizPreset>>(() => ({
    presetName: initialPreset?.presetName || 'Default Adaptive Pipeline',
    shuffleScenarios: initialPreset?.shuffleScenarios ?? true,
    scenariosCount: initialPreset?.scenariosCount ?? 8,
    spotProblemCount: initialPreset?.spotProblemCount ?? 1,
    randomizeVideoTopic: initialPreset?.randomizeVideoTopic ?? true,
    allowRetakes: initialPreset?.allowRetakes ?? true,
    maxRetakes: initialPreset?.maxRetakes ?? 3,
    sessionLimitMinutes:
      initialCampusSettings?.assessmentVideoSessionLimitMinutes ??
      initialPreset?.sessionLimitMinutes ??
      10,
  }))

  // Dedicated video limits synced directly with campus settings
  const [videoSessionLimit, setVideoSessionLimit] = useState(
    initialCampusSettings?.assessmentVideoSessionLimitMinutes ?? 10
  )
  const [videoMinDuration, setVideoMinDuration] = useState(
    initialCampusSettings?.assessmentVideoMinDurationSeconds ?? 120
  )
  const [videoMaxDuration, setVideoMaxDuration] = useState(
    initialCampusSettings?.assessmentVideoMaxDurationSeconds ?? 150
  )
  const [maxRetakes, setMaxRetakes] = useState(
    initialPreset?.maxRetakes ?? 3
  )

  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setErrorMsg(null)
    setSaveSuccess(false)

    try {
      const [presetRes, campusRes] = await Promise.all([
        updateQuizPresetsAction({
          ...preset,
          sessionLimitMinutes: videoSessionLimit,
          maxRetakes,
        }),
        updateCampusSettingsAction({
          assessmentVideoSessionLimitMinutes: videoSessionLimit,
          assessmentVideoMinDurationSeconds: videoMinDuration,
          assessmentVideoMaxDurationSeconds: videoMaxDuration,
        }),
      ])

      if (!presetRes.success) {
        throw new Error(presetRes.error || 'Failed to save question shuffle presets.')
      }
      if (!campusRes.success) {
        throw new Error(campusRes.error || 'Failed to sync campus video limits.')
      }

      if (presetRes.data) setPreset(presetRes.data)
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3500)
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error saving settings.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <form id="process-config-form" onSubmit={handleSave} className="flex flex-col gap-5 max-w-4xl">
        {/* Overview Card */}
        <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-ink" />
            <div>
              <h3 className="text-sm font-bold text-ink">Exam & Process Settings</h3>
              <p className="text-xs text-fg-3">
                Configure candidate question drawing quotas, randomization, and video studio duration targets.
              </p>
            </div>
          </div>
          {saveSuccess && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full animate-in fade-in">
              <CheckCircle2 className="w-4 h-4" />
              Settings Saved & Synced
            </span>
          )}
        </div>

        {errorMsg && (
          <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl">
            {errorMsg}
          </div>
        )}

        {/* 1. Question Draw Counts */}
        <div className="flex flex-col gap-3 pt-3 border-t border-[var(--line-2)]">
          <h4 className="text-xs font-bold text-ink uppercase tracking-wider font-mono">
            1. Questions Drawn Per Candidate
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl bg-canvas border border-[var(--line-2)] flex flex-col justify-between gap-2">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Judgement Scenarios (Stage 2)
                </label>
                <p className="text-3xs text-fg-3">
                  Single-select practical scenarios adaptively drawn from Core, Track, and Builder pools.
                </p>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="number"
                  min="2"
                  max="20"
                  value={preset.scenariosCount ?? 8}
                  onChange={(e) => setPreset({ ...preset, scenariosCount: Number(e.target.value) })}
                  className="w-24 px-3 py-1.5 text-xs rounded-lg border border-[var(--line-2)] bg-white font-bold"
                />
                <span className="text-2xs text-fg-2">questions (Default: 8)</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-canvas border border-[var(--line-2)] flex flex-col justify-between gap-2">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Spot the Problem Tasks (Stage 2)
                </label>
                <p className="text-3xs text-fg-3">
                  Multi-select agent execution bug & governance scenarios.
                </p>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={preset.spotProblemCount ?? 1}
                  onChange={(e) => setPreset({ ...preset, spotProblemCount: Number(e.target.value) })}
                  className="w-24 px-3 py-1.5 text-xs rounded-lg border border-[var(--line-2)] bg-white font-bold"
                />
                <span className="text-2xs text-fg-2">tasks (Default: 1)</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Shuffling & Randomization Rules */}
        <div className="flex flex-col gap-3 pt-3 border-t border-[var(--line-2)]">
          <h4 className="text-xs font-bold text-ink uppercase tracking-wider font-mono">
            2. Anti-Cheating & Randomization
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Shuffle Scenarios */}
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--line-2)] bg-canvas-subtle">
              <div className="flex items-center gap-2.5">
                <Shuffle className="w-4 h-4 text-ink" />
                <div>
                  <span className="text-xs font-bold text-ink block">Shuffle Question Order</span>
                  <span className="text-3xs text-fg-3">Randomizes question sequence for every student</span>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={preset.shuffleScenarios ?? true}
                  onChange={(e) => setPreset({ ...preset, shuffleScenarios: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-ink"></div>
              </label>
            </div>

            {/* Randomize Video Topic */}
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--line-2)] bg-canvas-subtle">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-ink" />
                <div>
                  <span className="text-xs font-bold text-ink block">Randomize Speaking Topic</span>
                  <span className="text-3xs text-fg-3">Picks random prompt from Speaking Bank to prevent scripted sharing</span>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={preset.randomizeVideoTopic ?? true}
                  onChange={(e) => setPreset({ ...preset, randomizeVideoTopic: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-ink"></div>
              </label>
            </div>
          </div>
        </div>

        {/* 3. Video Studio Limits (Synced directly with Campus Settings) */}
        <div className="flex flex-col gap-3 pt-3 border-t border-[var(--line-2)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-bold text-ink uppercase tracking-wider font-mono">
                3. Video Recording Studio Limits (Candidate Step 15)
              </h4>
              <p className="text-3xs text-fg-3">
                Master session and duration limits enforced in the student Dedicated Video Studio.
              </p>
            </div>
            <Link
              href="/admin/academic-controls?tab=process"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-2xs font-mono font-semibold bg-canvas-subtle border border-[var(--line-2)] text-ink hover:border-yellow transition-all w-fit"
              title="Open Academic Controls page"
            >
              <span>Academic Controls</span>
              <ExternalLink className="w-3 h-3 text-fg-3" />
            </Link>
          </div>

          {/* Sync Notice Pill */}
          <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900">
            <Video className="w-4 h-4 text-amber-700 shrink-0" />
            <span className="text-2xs leading-relaxed">
              <strong>Unified Campus Sync:</strong> These 3 video parameters update <code>custom_campus_settings</code> directly. Any changes made here are instantly synced with <strong>Academic Controls &gt; Process Controls</strong> and applied to live candidate sessions.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-1">
            {/* Session Countdown */}
            <div className="p-3.5 rounded-xl bg-canvas border border-[var(--line-2)] flex flex-col justify-between gap-2">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Session Window
                </label>
                <p className="text-3xs text-fg-3">
                  Total time window candidate has to review prompt and record takes.
                </p>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={videoSessionLimit}
                  onChange={(e) => setVideoSessionLimit(Number(e.target.value) || 10)}
                  className="w-20 px-3 py-1.5 text-xs rounded-lg border border-[var(--line-2)] bg-white font-bold"
                />
                <span className="text-2xs text-fg-2">min (Default: 10m)</span>
              </div>
            </div>

            {/* Target Min Duration */}
            <div className="p-3.5 rounded-xl bg-canvas border border-[var(--line-2)] flex flex-col justify-between gap-2">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Target Min Duration
                </label>
                <p className="text-3xs text-fg-3">
                  Recommended response length before finishing recording.
                </p>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="number"
                  min="15"
                  max="300"
                  value={videoMinDuration}
                  onChange={(e) => setVideoMinDuration(Number(e.target.value) || 120)}
                  className="w-20 px-3 py-1.5 text-xs rounded-lg border border-[var(--line-2)] bg-white font-bold"
                />
                <span className="text-2xs text-fg-2">sec (120s = 2m)</span>
              </div>
            </div>

            {/* Max Per Take */}
            <div className="p-3.5 rounded-xl bg-canvas border border-[var(--line-2)] flex flex-col justify-between gap-2">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Max Recording Take
                </label>
                <p className="text-3xs text-fg-3">
                  Hard auto-stop duration per recording take.
                </p>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="number"
                  min="30"
                  max="600"
                  value={videoMaxDuration}
                  onChange={(e) => setVideoMaxDuration(Number(e.target.value) || 150)}
                  className="w-20 px-3 py-1.5 text-xs rounded-lg border border-[var(--line-2)] bg-white font-bold"
                />
                <span className="text-2xs text-fg-2">sec (150s = 2.5m)</span>
              </div>
            </div>

            {/* Max Retakes */}
            <div className="p-3.5 rounded-xl bg-canvas border border-[var(--line-2)] flex flex-col justify-between gap-2">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Max Retakes Allowed
                </label>
                <p className="text-3xs text-fg-3">
                  Limits repeated re-recordings within the session.
                </p>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={maxRetakes}
                  onChange={(e) => setMaxRetakes(Number(e.target.value) || 3)}
                  className="w-20 px-3 py-1.5 text-xs rounded-lg border border-[var(--line-2)] bg-white font-bold"
                />
                <span className="text-2xs text-fg-2">takes (Default: 3)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>

    <AdminBottomSaveBar
      hasChanges={true}
      requireChanges={false}
      isSaving={isSaving}
      onSave={() => {
        const form = document.getElementById('process-config-form') as HTMLFormElement
        if (form) form.requestSubmit()
      }}
      saveLabel="Save Settings"
      savingLabel="Saving Settings..."
      message="Question draw counts, shuffling rules, and video studio limits are unified with campus settings."
      showShortcut
    />
    <AdminBottomSaveBar.Spacer />
  </>
  )
}
