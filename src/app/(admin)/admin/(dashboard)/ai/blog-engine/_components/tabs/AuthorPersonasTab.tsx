'use client'

import React, { useState } from 'react'
import { User, Save, Check } from 'lucide-react'
import { updateDefaultAuthor } from '@/app/(admin)/_actions/aiSettingsActions'
import { ConfirmDialog, ConfirmDialogConfig } from '@/components/ui/ConfirmDialog'

interface AuthorPersonasTabProps {
  initialAuthorName: string
  initialAuthorRole: string
}

export function AuthorPersonasTab({
  initialAuthorName,
  initialAuthorRole,
}: AuthorPersonasTabProps) {
  const [authorName, setAuthorName] = useState(initialAuthorName || 'Juily Gite')
  const [authorRole, setAuthorRole] = useState(initialAuthorRole || 'Faculty & Design Lead')
  const [isSaving, setIsSaving] = useState(false)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      const res = await updateDefaultAuthor(authorName, authorRole)
      if (res.success) {
        setStatusMsg('Author defaults saved successfully!')
        setTimeout(() => setStatusMsg(null), 3000)
      } else {
        setConfirmDialog({
          isOpen: true,
          title: 'Failed to Save Defaults',
          description: res.error || 'Failed to save author defaults.',
          confirmLabel: 'Dismiss',
          cancelLabel: '',
          variant: 'danger',
          onConfirm: () => {},
        })
      }
    } finally {
      setIsSaving(false)
    }
  }

  const avatarInitial = authorName.trim().charAt(0).toUpperCase() || 'J'

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-700">
            <User className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-ink">Default Author Persona & Attribution</h2>
            <p className="text-xs text-slate-500">
              When an AI agent creates an article without specifying an author, these credentials are used.
            </p>
          </div>
        </div>

        {statusMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            {statusMsg}
          </div>
        )}

        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Author Full Name</label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-yellow"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Author Role / Designation</label>
              <input
                type="text"
                value={authorRole}
                onChange={(e) => setAuthorRole(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-yellow"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-ink bg-yellow hover:bg-[#fff945] rounded-xl shadow-sm transition-all"
            >
              <Save className="w-3.5 h-3.5" />
              {isSaving ? 'Saving...' : 'Save Author Defaults'}
            </button>
          </div>

          {/* Visual Preview Box */}
          <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 flex flex-col justify-center items-center text-center space-y-3">
            <span className="text-2xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Live Byline Preview
            </span>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-yellow flex items-center justify-center font-bold text-ink text-sm shadow-xs border border-yellow/60">
                {avatarInitial}
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-ink">{authorName}</div>
                <div className="text-xs text-slate-500">{authorRole}</div>
              </div>
            </div>
            <p className="text-2xs text-slate-400 max-w-xs">
              Matches the standard author byline rendered on live blog articles under the title.
            </p>
          </div>
        </form>
      </div>

      <ConfirmDialog dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />
    </div>
  )
}
