'use client'

import React from 'react'
import {
  UserCheck,
  Video,
  Brain,
  Compass,
  Calendar,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  Sparkles,
} from 'lucide-react'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

export interface StagesTabProps {
  isEditMode: boolean
  stage1Completed: boolean
  setStage1Completed: (val: boolean) => void
  speakingTaskStatus: string
  setSpeakingTaskStatus: (val: string) => void
  speakingTaskUrl: string
  setSpeakingTaskUrl: (val: string) => void
  speakingTaskScore: number | ''
  setSpeakingTaskScore: (val: number | '') => void
  speakingTaskNotes: string
  setSpeakingTaskNotes: (val: string) => void
  thinkingTaskStatus: string
  setThinkingTaskStatus: (val: string) => void
  thinkingTaskUrl: string
  setThinkingTaskUrl: (val: string) => void
  thinkingTaskScore: number | ''
  setThinkingTaskScore: (val: number | '') => void
  thinkingTaskNotes: string
  setThinkingTaskNotes: (val: string) => void
  directionPreference: string
  setDirectionPreference: (val: string) => void
  conversationStatus: string
  setConversationStatus: (val: string) => void
  conversationDate: string
  setConversationDate: (val: string) => void
  interviewer: string
  setInterviewer: (val: string) => void
  conversationNotes: string
  setConversationNotes: (val: string) => void
}

export const StagesTab: React.FC<StagesTabProps> = ({
  isEditMode,
  stage1Completed,
  setStage1Completed,
  speakingTaskStatus,
  setSpeakingTaskStatus,
  speakingTaskUrl,
  setSpeakingTaskUrl,
  speakingTaskScore,
  setSpeakingTaskScore,
  speakingTaskNotes,
  setSpeakingTaskNotes,
  thinkingTaskStatus,
  setThinkingTaskStatus,
  thinkingTaskUrl,
  setThinkingTaskUrl,
  thinkingTaskScore,
  setThinkingTaskScore,
  thinkingTaskNotes,
  setThinkingTaskNotes,
  directionPreference,
  setDirectionPreference,
  conversationStatus,
  setConversationStatus,
  conversationDate,
  setConversationDate,
  interviewer,
  setInterviewer,
  conversationNotes,
  setConversationNotes,
}) => {
  return (
    <div className="space-y-4">
      {/* 1. Header Banner & Quick Status Summary */}
      <div className="bg-white rounded-xl border border-[var(--line-2)] p-4 sm:p-5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--ink)] text-[var(--yellow)] flex items-center justify-center shrink-0 shadow-2xs">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[var(--ink)] tracking-tight flex items-center gap-2">
                <span>Faculty Evaluation &amp; Interview</span>
              </h2>
              <p className="text-xs text-[var(--fg-2)] mt-0.5">
                Review candidate task submissions, score rubrics, and coordinate admission conversations.
              </p>
            </div>
          </div>

          {/* Quick Status Badges Strip */}
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-2xs font-semibold border ${
                conversationStatus === 'completed'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : conversationStatus === 'scheduled'
                  ? 'bg-blue-50 text-blue-800 border-blue-200'
                  : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              <Calendar className="w-3 h-3" />
              <span>Interview: {conversationStatus.replace(/_/g, ' ')}</span>
            </span>

            {speakingTaskScore !== '' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-2xs font-semibold bg-amber-50 text-amber-900 border border-amber-200">
                <Video className="w-3 h-3 text-amber-600" />
                <span>Speaking: {speakingTaskScore}/10</span>
              </span>
            )}

            {thinkingTaskScore !== '' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-2xs font-semibold bg-purple-50 text-purple-900 border border-purple-200">
                <Brain className="w-3 h-3 text-purple-600" />
                <span>Thinking: {thinkingTaskScore}/10</span>
              </span>
            )}
          </div>
        </div>

        {/* Candidate Identity Verification Strip */}
        <div className="mt-3.5 pt-3.5 border-t border-[var(--line-2)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <label
            className={`flex items-center gap-2.5 select-none ${
              !isEditMode ? 'cursor-not-allowed opacity-90' : 'cursor-pointer'
            }`}
          >
            <input
              type="checkbox"
              disabled={!isEditMode}
              checked={stage1Completed}
              onChange={(e) => setStage1Completed(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] disabled:cursor-not-allowed"
            />
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="text-xs font-semibold text-[var(--ink)]">
                Candidate Identity &amp; Profile Verified
              </span>
            </div>
          </label>
          <span className="text-2xs font-mono text-[var(--dim)]">
            {stage1Completed ? '✓ Basic details & LinkedIn confirmed' : '○ Identity verification pending'}
          </span>
        </div>
      </div>

      {/* 2. Side-by-Side Evaluation Tasks (2-Column Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Speaking Task Card */}
        <div className="bg-white rounded-xl border border-[var(--line-2)] p-4 sm:p-5 shadow-2xs space-y-3.5 flex flex-col justify-between">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between pb-2.5 border-b border-[var(--line-2)]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <Video className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[var(--ink)]">
                    Speaking Task (Audio / Video)
                  </h3>
                  <span className="text-[10.5px] text-[var(--dim)]">
                    Self-introduction &amp; motivation submission
                  </span>
                </div>
              </div>
              {speakingTaskScore !== '' && (
                <span className="text-2xs font-bold px-2 py-0.5 rounded-md bg-[var(--yellow)] text-[var(--ink)] font-mono">
                  {speakingTaskScore}/10 pts
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-[var(--ink)] mb-1">
                  Evaluation Status
                </label>
                <CustomSelect
                  disabled={!isEditMode}
                  value={speakingTaskStatus}
                  onChange={(val) => setSpeakingTaskStatus(val)}
                  options={[
                    { value: 'pending', label: 'Pending' },
                    { value: 'submitted', label: 'Submitted' },
                    { value: 'reviewed', label: 'Reviewed' },
                    { value: 'passed', label: 'Passed (+₹2,000)', badge: '+₹2k' },
                    { value: 'revision_needed', label: 'Revision Requested' },
                  ]}
                  sizeVariant="sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--ink)] mb-1">
                  Score (1–10)
                </label>
                <input
                  type="number"
                  disabled={!isEditMode}
                  min={1}
                  max={10}
                  value={speakingTaskScore}
                  onChange={(e) => setSpeakingTaskScore(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 8"
                  className="w-full px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed shadow-3xs"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-semibold text-[var(--ink)]">
                  Submission URL
                </label>
                {speakingTaskUrl && (
                  <a
                    href={speakingTaskUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-3xs font-semibold text-blue-link hover:underline inline-flex items-center gap-0.5"
                  >
                    <span>Open Submission</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
              <input
                type="text"
                disabled={!isEditMode}
                value={speakingTaskUrl}
                onChange={(e) => setSpeakingTaskUrl(e.target.value)}
                placeholder="https://loom.com/... or video link"
                className="w-full px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none placeholder:text-[var(--dim)] disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed shadow-3xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[var(--ink)] mb-1">
                Evaluator Feedback &amp; Articulation Notes
              </label>
              <textarea
                rows={2}
                disabled={!isEditMode}
                value={speakingTaskNotes}
                onChange={(e) => setSpeakingTaskNotes(e.target.value)}
                placeholder="Candidate's clarity, motivation, and problem communication..."
                className="w-full px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none placeholder:text-[var(--dim)] disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed shadow-3xs resize-none"
              />
            </div>
          </div>

          {speakingTaskUrl && (
            <div className="mt-2 rounded-xl overflow-hidden border border-[var(--line-2)] bg-black aspect-video max-h-48">
              <video src={speakingTaskUrl} controls playsInline className="w-full h-full object-contain" />
            </div>
          )}
        </div>

        {/* Thinking Task Card */}
        <div className="bg-white rounded-xl border border-[var(--line-2)] p-4 sm:p-5 shadow-2xs space-y-3.5 flex flex-col justify-between">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between pb-2.5 border-b border-[var(--line-2)]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center shrink-0">
                  <Brain className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[var(--ink)]">
                    Thinking &amp; Observation Task
                  </h3>
                  <span className="text-[10.5px] text-[var(--dim)]">
                    Problem breakdown, design intuition &amp; prompt thinking
                  </span>
                </div>
              </div>
              {thinkingTaskScore !== '' && (
                <span className="text-2xs font-bold px-2 py-0.5 rounded-md bg-[var(--yellow)] text-[var(--ink)] font-mono">
                  {thinkingTaskScore}/10 pts
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-[var(--ink)] mb-1">
                  Evaluation Status
                </label>
                <CustomSelect
                  disabled={!isEditMode}
                  value={thinkingTaskStatus}
                  onChange={(val) => setThinkingTaskStatus(val)}
                  options={[
                    { value: 'pending', label: 'Pending' },
                    { value: 'submitted', label: 'Submitted' },
                    { value: 'reviewed', label: 'Reviewed' },
                    { value: 'passed', label: 'Passed' },
                    { value: 'revision_needed', label: 'Revision Requested' },
                  ]}
                  sizeVariant="sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--ink)] mb-1">
                  Score (1–10)
                </label>
                <input
                  type="number"
                  disabled={!isEditMode}
                  min={1}
                  max={10}
                  value={thinkingTaskScore}
                  onChange={(e) => setThinkingTaskScore(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 8"
                  className="w-full px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed shadow-3xs"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-semibold text-[var(--ink)]">
                  Submission URL
                </label>
                {thinkingTaskUrl && (
                  <a
                    href={thinkingTaskUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-3xs font-semibold text-blue-link hover:underline inline-flex items-center gap-0.5"
                  >
                    <span>Open Case/Deck</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
              <input
                type="text"
                disabled={!isEditMode}
                value={thinkingTaskUrl}
                onChange={(e) => setThinkingTaskUrl(e.target.value)}
                placeholder="https://figma.com/... or deck link"
                className="w-full px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none placeholder:text-[var(--dim)] disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed shadow-3xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[var(--ink)] mb-1">
                Evaluator Feedback &amp; Logic Notes
              </label>
              <textarea
                rows={2}
                disabled={!isEditMode}
                value={thinkingTaskNotes}
                onChange={(e) => setThinkingTaskNotes(e.target.value)}
                placeholder="Structured problem breakdown, curiosity, and product intuition..."
                className="w-full px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none placeholder:text-[var(--dim)] disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed shadow-3xs resize-none"
              />
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center gap-2 text-2xs text-[var(--fg-2)] mt-2">
            <Sparkles className="w-3.5 h-3.5 text-purple-600 shrink-0" />
            <span>Scores &amp; notes auto-synchronize to candidate audit dossier upon saving.</span>
          </div>
        </div>
      </div>

      {/* 3. Direction Preference & Faculty Interview (2-Column Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Focus Direction Card */}
        <div className="bg-white rounded-xl border border-[var(--line-2)] p-4 sm:p-5 shadow-2xs space-y-3.5">
          <div className="flex items-center gap-2 pb-2.5 border-b border-[var(--line-2)]">
            <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center shrink-0">
              <Compass className="w-3.5 h-3.5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-[var(--ink)]">
                Focus Direction Specialization
              </h3>
              <span className="text-[10.5px] text-[var(--dim)]">
                Candidate elective track preference during studio cohort
              </span>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--ink)] mb-1.5">
              Select Focus Track
            </label>
            <CustomSelect
              disabled={!isEditMode}
              value={directionPreference}
              onChange={(val) => setDirectionPreference(val)}
              options={[
                { value: 'agentic_ux', label: 'Agentic UX & Workflows' },
                { value: 'evals_guardrails', label: 'Evaluations, Guardrails & Governance' },
                { value: 'multimodal_ai', label: 'Multimodal AI Products' },
                { value: 'enterprise_automation', label: 'Enterprise Automation & n8n' },
                { value: 'open', label: 'Undecided / Open to Exploration' },
              ]}
              sizeVariant="sm"
            />
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5 text-2xs text-[var(--fg-2)]">
            <div className="font-semibold text-[var(--ink)] flex items-center gap-1">
              <span>Track Guidance:</span>
            </div>
            <p className="leading-relaxed">
              Direction determines candidate pod assignments and project mentor alignment. Candidates may calibrate direction during the Saturday Readiness Studio Session.
            </p>
          </div>
        </div>

        {/* Faculty Interview Card */}
        <div className="bg-white rounded-xl border border-[var(--line-2)] p-4 sm:p-5 shadow-2xs space-y-3.5">
          <div className="flex items-center justify-between pb-2.5 border-b border-[var(--line-2)]">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                <Calendar className="w-3.5 h-3.5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-[var(--ink)]">
                  Faculty Interview &amp; Conversation
                </h3>
                <span className="text-[10.5px] text-[var(--dim)]">
                  Deep-dive 1-on-1 on portfolio &amp; pod fit
                </span>
              </div>
            </div>
            <span
              className={`text-2xs font-semibold px-2 py-0.5 rounded-full capitalize border ${
                conversationStatus === 'completed'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : conversationStatus === 'scheduled'
                  ? 'bg-blue-50 text-blue-800 border-blue-200'
                  : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {conversationStatus.replace(/_/g, ' ')}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-[var(--ink)] mb-1">
                Interview Status
              </label>
              <CustomSelect
                disabled={!isEditMode}
                value={conversationStatus}
                onChange={(val) => setConversationStatus(val)}
                options={[
                  { value: 'not_scheduled', label: 'Not Scheduled' },
                  { value: 'scheduled', label: 'Scheduled' },
                  { value: 'completed', label: 'Completed' },
                  { value: 'waived', label: 'Waived' },
                ]}
                sizeVariant="sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[var(--ink)] mb-1">
                Scheduled Time
              </label>
              <input
                type="datetime-local"
                disabled={!isEditMode}
                value={conversationDate}
                onChange={(e) => setConversationDate(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed shadow-3xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[var(--ink)] mb-1">
                Interviewer(s)
              </label>
              <input
                type="text"
                disabled={!isEditMode}
                value={interviewer}
                onChange={(e) => setInterviewer(e.target.value)}
                placeholder="e.g. Juily & JB"
                className="w-full px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed shadow-3xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--ink)] mb-1">
              Interview Assessment Notes
            </label>
            <textarea
              rows={2}
              disabled={!isEditMode}
              value={conversationNotes}
              onChange={(e) => setConversationNotes(e.target.value)}
              placeholder="Faculty impressions, design maturity, pod culture alignment..."
              className="w-full px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none placeholder:text-[var(--dim)] disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed shadow-3xs resize-none"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

