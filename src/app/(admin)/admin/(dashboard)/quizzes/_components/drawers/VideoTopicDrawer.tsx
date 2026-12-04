'use client'

import React, { useState, useEffect } from 'react'
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { Drawer } from '@/components/ui/Drawer'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { type VideoTopic, TRACK_SELECT_OPTIONS } from '../types'
import {
  createVideoTopicAction,
  updateVideoTopicAction,
} from '@/app/(admin)/_actions/assessmentBankActions'

interface VideoTopicDrawerProps {
  isOpen: boolean
  topic: VideoTopic | null
  onClose: () => void
  onSaved: (saved: VideoTopic) => void
}

const TOPIC_CATEGORIES = [
  'General',
  'Product Design',
  'Agentic Automation',
  'AI Workflow',
  'Career & Motivation',
  'Critical Problem Solving',
]

export default function VideoTopicDrawer({
  isOpen,
  topic,
  onClose,
  onSaved,
}: VideoTopicDrawerProps) {
  const isEditing = Boolean(topic)

  const [promptText, setPromptText] = useState('')
  const [category, setCategory] = useState('Product Design')
  const [track, setTrack] = useState('all')
  const [hints, setHints] = useState<string[]>(['', '', ''])
  const [minDurationSeconds, setMinDurationSeconds] = useState(120)
  const [maxDurationSeconds, setMaxDurationSeconds] = useState(150)

  // Advanced / Optional
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [topicKey, setTopicKey] = useState('')
  const [isActive, setIsActive] = useState(true)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (topic) {
      setPromptText(topic.promptText)
      setCategory(topic.category || 'Product Design')
      setTrack(topic.track || 'all')
      setHints(Array.isArray(topic.hints) && topic.hints.length > 0 ? topic.hints : ['', ''])
      setMinDurationSeconds(topic.minDurationSeconds || 120)
      setMaxDurationSeconds(topic.maxDurationSeconds || 150)
      setTopicKey(topic.topicKey)
      setIsActive(topic.isActive)
      setShowAdvanced(false)
    } else {
      setPromptText('')
      setCategory('Product Design')
      setTrack('all')
      setHints(['', '', ''])
      setMinDurationSeconds(120)
      setMaxDurationSeconds(150)
      setTopicKey('')
      setIsActive(true)
      setShowAdvanced(false)
    }
    setErrorMsg(null)
  }, [topic, isOpen])

  if (!isOpen) return null

  const handleHintChange = (idx: number, val: string) => {
    const updated = [...hints]
    updated[idx] = val
    setHints(updated)
  }

  const handleAddHint = () => {
    setHints((prev) => [...prev, ''])
  }

  const handleRemoveHint = (idx: number) => {
    if (hints.length <= 1) return
    setHints(hints.filter((_, i) => i !== idx))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!promptText.trim()) {
      setErrorMsg('Please enter the speaking prompt.')
      return
    }

    const cleanedHints = hints.map((h) => h.trim()).filter(Boolean)

    setIsSubmitting(true)
    try {
      if (isEditing && topic) {
        const res = await updateVideoTopicAction(topic.id, {
          topicKey: topicKey.trim().toLowerCase() || topic.topicKey,
          promptText: promptText.trim(),
          category,
          track,
          hints: cleanedHints,
          minDurationSeconds: Number(minDurationSeconds) || 120,
          maxDurationSeconds: Number(maxDurationSeconds) || 150,
          isActive,
        })
        if (!res.success || !res.data) throw new Error(res.error || 'Failed to update topic')
        onSaved(res.data)
      } else {
        const res = await createVideoTopicAction({
          topicKey: topicKey.trim().toLowerCase() || undefined,
          promptText: promptText.trim(),
          category,
          track,
          hints: cleanedHints,
          minDurationSeconds: Number(minDurationSeconds) || 120,
          maxDurationSeconds: Number(maxDurationSeconds) || 150,
          isActive,
        })
        if (!res.success || !res.data) throw new Error(res.error || 'Failed to create topic')
        onSaved(res.data)
      }
      onClose()
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'An error occurred while saving topic.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const drawerFooter = (
    <div className="flex items-center justify-end gap-3 w-full">
      <button
        type="button"
        onClick={onClose}
        disabled={isSubmitting}
        className="px-4 py-2 text-xs font-semibold text-fg-2 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
      >
        Cancel
      </button>
      <button
        type="button"
        disabled={isSubmitting}
        onClick={() => {
          const form = document.getElementById('video-drawer-form') as HTMLFormElement
          if (form) form.requestSubmit()
        }}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-yellow text-ink hover:bg-[#fff945] transition-all shadow-xs cursor-pointer select-none active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
      >
        <span>{isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Save Topic'}</span>
      </button>
    </div>
  )

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={isEditing ? 'Edit Speaking Prompt' : 'Add Speaking Topic'}
      description="Prompt presented to candidates during the video recording take"
      badge={
        <span className="font-mono text-3xs font-bold px-2 py-0.5 rounded bg-yellow text-ink uppercase">
          Studio
        </span>
      }
      footer={drawerFooter}
    >
      <form id="video-drawer-form" onSubmit={handleSubmit} className="flex flex-col gap-5 py-2">
        {errorMsg && (
          <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl">
            {errorMsg}
          </div>
        )}

        {/* 1. Prompt Text */}
        <div>
          <label className="block text-xs font-bold text-ink mb-1.5">
            Speaking Task Prompt <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={3}
            autoFocus
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="e.g. Introduce yourself and describe a digital tool you found frustrating. How would you redesign it using AI agents?"
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[var(--line-2)] bg-white placeholder:text-[var(--dim)] focus:border-yellow focus:outline-none"
            required
          />
        </div>

        {/* 2. Category & Track with CustomSelect */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-2xs font-bold text-ink mb-1">Category</label>
            <CustomSelect
              options={TOPIC_CATEGORIES.map((c) => ({ value: c, label: c }))}
              value={category}
              onChange={(val) => setCategory(String(val))}
              placeholder="Select Category..."
              sizeVariant="sm"
            />
          </div>

          <div>
            <label className="block text-2xs font-bold text-ink mb-1">Track</label>
            <CustomSelect
              options={TRACK_SELECT_OPTIONS}
              value={track}
              onChange={(val) => setTrack(String(val))}
              placeholder="Select Track..."
              sizeVariant="sm"
            />
          </div>
        </div>

        {/* 3. Duration Guidance */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-2xs font-bold text-ink mb-1">Min Target (seconds)</label>
            <input
              type="number"
              min="30"
              max="300"
              value={minDurationSeconds}
              onChange={(e) => setMinDurationSeconds(Number(e.target.value))}
              className="w-full px-3 py-1.5 text-xs rounded-xl border border-[var(--line-2)] bg-white"
            />
          </div>
          <div>
            <label className="block text-2xs font-bold text-ink mb-1">Max Target (seconds)</label>
            <input
              type="number"
              min="60"
              max="600"
              value={maxDurationSeconds}
              onChange={(e) => setMaxDurationSeconds(Number(e.target.value))}
              className="w-full px-3 py-1.5 text-xs rounded-xl border border-[var(--line-2)] bg-white"
            />
          </div>
        </div>

        {/* 4. Suggested Talking Points */}
        <div className="flex flex-col gap-2.5 p-4 rounded-2xl bg-canvas border border-[var(--line-2)]">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-ink">Suggested Talking Points & Hints</h4>
              <p className="text-3xs text-fg-3">Displayed to the candidate as guide bullet points</p>
            </div>
            <button
              type="button"
              onClick={handleAddHint}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-2xs font-bold text-ink bg-white border border-[var(--line)] rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Add Bullet</span>
            </button>
          </div>

          <div className="flex flex-col gap-2 mt-1">
            {hints.map((hint, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-ink/70 shrink-0" />
                <input
                  type="text"
                  value={hint}
                  onChange={(e) => handleHintChange(idx, e.target.value)}
                  placeholder={`Talking point #${idx + 1}...`}
                  className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[var(--line-2)] bg-white placeholder:text-[var(--dim)] focus:border-yellow focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveHint(idx)}
                  disabled={hints.length <= 1}
                  className="p-1.5 text-slate-400 hover:text-red-600 disabled:opacity-20 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Additional Settings Accordion */}
        <div className="border-t border-[var(--line-2)] pt-3">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-1.5 text-xs font-semibold text-fg-3 hover:text-ink cursor-pointer"
          >
            {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>{showAdvanced ? 'Hide Additional Settings' : '⚙️ Additional Settings (Custom Key, Active Toggle)'}</span>
          </button>

          {showAdvanced && (
            <div className="flex flex-col gap-3 mt-3 p-3.5 rounded-xl bg-canvas border border-[var(--line-2)] animate-in fade-in">
              <div>
                <label className="block text-3xs font-bold text-ink mb-1">
                  Custom Topic Key ID (Optional — auto-generated if blank)
                </label>
                <input
                  type="text"
                  value={topicKey}
                  disabled={isEditing}
                  onChange={(e) => setTopicKey(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'))}
                  placeholder="e.g. v_design_critique"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line-2)] bg-white font-mono placeholder:text-[var(--dim)] disabled:bg-slate-100"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-semibold text-ink">Active in Exam Bank</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-ink"></div>
                </label>
              </div>
            </div>
          )}
        </div>
      </form>
    </Drawer>
  )
}
