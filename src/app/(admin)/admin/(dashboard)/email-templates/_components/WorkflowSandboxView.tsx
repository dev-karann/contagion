'use client'

import React from 'react'
import { Bot } from 'lucide-react'

export function WorkflowSandboxView(_props: { triggers?: unknown[]; defaultRecipientEmail?: string }) {
  return (
    <div className="rounded-2xl border border-[var(--line-2)] bg-white p-8 text-center space-y-2">
      <div className="w-10 h-10 rounded-xl bg-slate-100 text-fg-3 grid place-items-center mx-auto">
        <Bot className="w-5 h-5" />
      </div>
      <h3 className="text-sm font-bold text-ink">Journey Sandbox Disabled</h3>
      <p className="text-xs text-fg-3 max-w-md mx-auto">
        The admissions candidate sandbox is not used in Contagion CMS. Use Website Forms and Email Broadcasts to test outbound emails.
      </p>
    </div>
  )
}
