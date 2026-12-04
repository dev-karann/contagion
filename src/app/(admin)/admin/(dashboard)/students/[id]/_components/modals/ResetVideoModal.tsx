'use client'

import React, { useState, useTransition } from 'react'
import {
  RotateCcw,
  X,
  Check,
  AlertTriangle,
  Mail,
  Copy,
  ExternalLink,
  Video,
} from 'lucide-react'
import { resetSpeakingVideoAction } from '../../../_actions/studentVideoActions'

export interface ResetVideoModalProps {
  isOpen: boolean
  onClose: () => void
  studentId: number
  studentName: string
  studentEmail: string
  hasExistingVideo: boolean
  onSuccess: (result: { recordUrl?: string; message?: string }) => void
}

export const ResetVideoModal: React.FC<ResetVideoModalProps> = ({
  isOpen,
  onClose,
  studentId,
  studentName,
  studentEmail,
  hasExistingVideo,
  onSuccess,
}) => {
  const [sendEmail, setSendEmail] = useState(true)
  const [customNote, setCustomNote] = useState('')
  const [isPending, startTransition] = useTransition()
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successResult, setSuccessResult] = useState<{ recordUrl?: string; message?: string } | null>(null)
  const [copiedLink, setCopiedLink] = useState(false)

  if (!isOpen) return null

  const handleReset = () => {
    setErrorMsg(null)
    startTransition(async () => {
      const res = await resetSpeakingVideoAction({
        studentId,
        sendEmail,
        customNote: customNote.trim() || undefined,
      })

      if (res.success) {
        setSuccessResult({
          recordUrl: res.recordUrl,
          message: res.message,
        })
        onSuccess({
          recordUrl: res.recordUrl,
          message: res.message,
        })
      } else {
        setErrorMsg(res.error || 'Failed to reset video submission.')
      }
    })
  }

  const handleCopyLink = () => {
    if (!successResult?.recordUrl) return
    navigator.clipboard.writeText(successResult.recordUrl).then(() => {
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2000)
    })
  }

  const handleClose = () => {
    setSuccessResult(null)
    setErrorMsg(null)
    setCustomNote('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-[var(--line-2)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--line-2)] bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-yellow/40 border border-yellow flex items-center justify-center text-[var(--ink)]">
              <RotateCcw className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--ink)]">
                Reset Speaking Video
              </h3>
              <p className="text-2xs text-[var(--dim)]">
                {studentName} · {studentEmail}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-4">
          {!successResult ? (
            <>
              {/* Context Notice */}
              <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <span className="font-semibold block mb-0.5">
                    {hasExistingVideo
                      ? 'Existing video submission will be reset'
                      : 'Grant new video recording opportunity'}
                  </span>
                  This resets the candidate&apos;s speaking task status to pending and generates a dedicated 7-day recording link. Their written responses, route, and auto-scores will remain completely intact.
                </div>
              </div>

              {/* Email Option */}
              <div className="space-y-3 pt-1">
                <label className="flex items-start gap-3 cursor-pointer select-none p-3 rounded-xl border border-[var(--line-2)] hover:bg-slate-50/60 transition-colors">
                  <input
                    type="checkbox"
                    checked={sendEmail}
                    onChange={(e) => setSendEmail(e.target.checked)}
                    className="mt-0.5 rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-0 accent-[var(--ink)] cursor-pointer"
                  />
                  <div className="text-xs">
                    <span className="font-semibold text-[var(--ink)] flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-blue-600" />
                      Email re-record invitation to candidate
                    </span>
                    <span className="text-[var(--dim)] text-2xs block mt-0.5">
                      Sends an official email to {studentEmail} with the dedicated in-browser studio recording link.
                    </span>
                  </div>
                </label>

                {sendEmail && (
                  <div className="space-y-1.5">
                    <label className="block text-2xs font-mono uppercase text-[var(--dim)] font-semibold">
                      Admissions Note / Instructions for Candidate (Optional)
                    </label>
                    <textarea
                      value={customNote}
                      onChange={(e) => setCustomNote(e.target.value)}
                      rows={3}
                      placeholder="e.g. Your audio was low in the previous take. Please ensure a quiet environment and speak clearly toward the microphone."
                      className="w-full text-xs p-3 rounded-xl border border-[var(--line-2)] focus:outline-none focus:border-yellow focus:ring-0 placeholder:text-[var(--dim)] leading-relaxed"
                    />
                  </div>
                )}
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                  {errorMsg}
                </div>
              )}
            </>
          ) : (
            /* Success State */
            <div className="space-y-4 py-2">
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <Check className="w-5 h-5 stroke-[2.5]" />
                </div>
                <h4 className="text-sm font-bold text-emerald-950">
                  Speaking Video Reset Successfully
                </h4>
                <p className="text-xs text-emerald-800 leading-relaxed max-w-sm mx-auto">
                  {successResult.message || 'The speaking task has been reset and a fresh re-recording session is active.'}
                </p>
              </div>

              {successResult.recordUrl && (
                <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50/80 space-y-2">
                  <span className="text-3xs font-mono uppercase text-[var(--dim)] font-semibold block">
                    Dedicated Re-record Link (Valid for 7 Days)
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={successResult.recordUrl}
                      className="w-full text-2xs font-mono p-2 rounded-lg bg-white border border-[var(--line-2)] text-[var(--ink)] select-all"
                    />
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="p-2 rounded-lg bg-white border border-[var(--line-2)] hover:bg-slate-100 text-xs text-[var(--ink)] font-semibold shrink-0 transition-colors flex items-center gap-1"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <a
                      href={successResult.recordUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-white border border-[var(--line-2)] hover:bg-slate-100 text-[var(--ink)] shrink-0 transition-colors"
                      title="Open recording page in new tab"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <span className="text-3xs text-[var(--dim)] block">
                    You can share this link directly via WhatsApp or message if candidate prefers.
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 p-4 border-t border-[var(--line-2)] bg-slate-50/70">
          {!successResult ? (
            <>
              <button
                type="button"
                onClick={handleClose}
                disabled={isPending}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReset}
                disabled={isPending}
                className="px-5 py-2 rounded-xl bg-yellow text-[var(--ink)] font-bold text-xs hover:bg-yellow/90 transition-all cursor-pointer shadow-sm flex items-center gap-1.5 disabled:opacity-50"
              >
                {isPending ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-[var(--ink)] border-t-transparent rounded-full animate-spin" />
                    <span>Resetting Video...</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Confirm Reset &amp; Dispatch</span>
                  </>
                )}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2 rounded-xl bg-[var(--ink)] text-white font-semibold text-xs hover:bg-[var(--ink)]/90 transition-all cursor-pointer"
            >
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
