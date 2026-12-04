import React from 'react'
import Link from 'next/link'
import { MessageSquare, ArrowLeft, Shield, AlertTriangle, Sparkles, Filter } from 'lucide-react'

export const dynamic = 'force-dynamic'

/**
 * ARCHITECTURAL HOOK: Future Comments & Moderation
 * Plugs directly into the Studio Incubator AI Gateway via 'comments:moderate' scope.
 * Planned Capabilities:
 * - Real-time spam detection and link scrubbing
 * - Sentiment classification and constructive discussion tagging
 * - Faculty smart-reply suggestions with 1-click approval
 * - Community trust rating and troll prevention
 */
export default function AiModerationPage() {
  return (
    <div className="w-full space-y-6">
      <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
        <Link href="/admin/ai/gateway" className="hover:text-ink flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> AI Gateway
        </Link>
        <span>/</span>
        <span className="text-ink font-semibold">Comments & Moderation</span>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-8 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 shadow-sm">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold text-ink">AI Comments & Community Moderation</h1>
                <span className="px-2 py-0.5 rounded-full text-2xs font-mono font-bold bg-blue-100 text-blue-800">
                  Coming Soon (Q2 2027)
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Automated discussion moderation, AI reply drafting for faculty leads, and anti-spam verification.
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
          <strong className="text-ink font-semibold">Architectural Integration Note:</strong>
          <p className="mt-1">
            This module is pre-wired into <code className="font-mono bg-slate-200/60 px-1 py-0.5 rounded text-ink">custom_ai_gateway_settings.allow_comment_moderation</code> and permission scope <code className="font-mono bg-slate-200/60 px-1 py-0.5 rounded text-ink">comments:moderate</code>. It is managed centrally through <Link href="/admin/ai/gateway" className="text-blue-600 underline">AI Gateway Master Killswitches</Link>.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-ink">
              <Shield className="w-4 h-4 text-emerald-600" />
              Automated Anti-Spam
            </div>
            <p className="text-2xs text-slate-500 leading-relaxed">
              Detect promotional spam, affiliate links, and toxic comments with 99.8% precision before they publish.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-ink">
              <Sparkles className="w-4 h-4 text-amber-600" />
              Faculty Draft Replies
            </div>
            <p className="text-2xs text-slate-500 leading-relaxed">
              Provide Juily and faculty leads with AI-suggested, academically rigorous answers to student comments.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-ink">
              <Filter className="w-4 h-4 text-purple-600" />
              Community Signals
            </div>
            <p className="text-2xs text-slate-500 leading-relaxed">
              Highlight the most insightful questions from designers to inspire upcoming cohort topics and workshops.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
