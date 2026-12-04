import React from 'react'
import Link from 'next/link'
import { Cpu, ArrowLeft, Bot, Sparkles, BookOpen, Database, Brain } from 'lucide-react'

export const dynamic = 'force-dynamic'

/**
 * ARCHITECTURAL HOOK: Future SIA Assistant Engine
 * Plugs directly into the Studio Incubator AI Gateway via 'assistant:manage' scope.
 * Planned Capabilities:
 * - Sync blog posts, syllabus modules, and admission FAQs into SIA vector embeddings
 * - Real-time conversational context retrieval for the public floating chat widget
 * - Analytics on top student questions and friction points
 */
export default function AiAssistantPage() {
  return (
    <div className="w-full space-y-6">
      <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
        <Link href="/admin/ai/gateway" className="hover:text-ink flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> AI Gateway
        </Link>
        <span>/</span>
        <span className="text-ink font-semibold">SIA Assistant Engine</span>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-8 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-700 shadow-sm">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold text-ink">SIA (Studio Intelligent Assistant) Engine</h1>
                <span className="px-2 py-0.5 rounded-full text-2xs font-mono font-bold bg-purple-100 text-purple-800">
                  Coming Soon (Q2 2027)
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Knowledge base embeddings synchronization, floating AI chat prompt orchestrator, and student query analytics.
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
          <strong className="text-ink font-semibold">Architectural Integration Note:</strong>
          <p className="mt-1">
            This module connects directly to the site-wide <code className="font-mono bg-slate-200/60 px-1 py-0.5 rounded text-ink">&lt;SiaAssistant /&gt;</code> component and knowledge retrieval pipelines using the <code className="font-mono bg-slate-200/60 px-1 py-0.5 rounded text-ink">assistant:manage</code> scope. All articles drafted in the CMS automatically feed into SIA knowledge embeddings.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-ink">
              <Database className="w-4 h-4 text-purple-600" />
              Article Vector Index
            </div>
            <p className="text-2xs text-slate-500 leading-relaxed">
              Auto-embed newly published blog posts and components so SIA can quote exact faculty guidance to prospective students.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-ink">
              <Brain className="w-4 h-4 text-emerald-600" />
              Admissions Context
            </div>
            <p className="text-2xs text-slate-500 leading-relaxed">
              Provide SIA with live cohort seat availability (12 seats per pod), tuition fee rules, and Saturday session schedules.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-ink">
              <Bot className="w-4 h-4 text-amber-600" />
              Lead Conversion Insights
            </div>
            <p className="text-2xs text-slate-500 leading-relaxed">
              Track friction points where students ask questions that lead to Gate 1 registration or advisor bookings.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
