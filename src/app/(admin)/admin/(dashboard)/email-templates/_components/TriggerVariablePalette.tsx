'use client'

import React, { useState } from 'react'
import { Copy, Check, User, Target, Settings, Calendar, ExternalLink } from 'lucide-react'
import {
  CANDIDATE_VARIABLES,
  PROGRAMME_VARIABLES,
  STUDIO_VARIABLES,
  FORM_ATTRIBUTION_VARIABLES,
  getVariablesForTrigger,
  EmailVariableDefinition,
} from '@/lib/emailVariables'

export type TriggerVariableItem = EmailVariableDefinition

export {
  CANDIDATE_VARIABLES,
  PROGRAMME_VARIABLES,
  STUDIO_VARIABLES,
  FORM_ATTRIBUTION_VARIABLES,
  getVariablesForTrigger,
}

interface TriggerVariablePaletteProps {
  triggerKey?: string
  copiedTag: string | null
  onCopyTag: (tag: string) => void
}

export function TriggerVariablePalette({
  triggerKey,
  copiedTag,
  onCopyTag,
}: TriggerVariablePaletteProps) {
  const isWelcomeTrigger = triggerKey === 'welcome'
  const [filter, setFilter] = useState<'all' | 'candidate' | 'programme' | 'studio' | 'tracking'>('all')

  const allVars = getVariablesForTrigger(triggerKey)

  const displayedVars = filter !== 'all'
    ? allVars.filter((v) => v.category === filter)
    : allVars

  return (
    <div className="space-y-1.5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
        <div className="flex items-center gap-2">
          <span className="text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
            Dynamic Candidate &amp; Template Variables (Click to copy)
          </span>
          {copiedTag && (
            <span className="text-2xs font-mono text-emerald-600 font-semibold inline-flex items-center gap-1 animate-in fade-in duration-150">
              <Check className="w-3 h-3" /> Copied {copiedTag}!
            </span>
          )}
          <a
            href="/admin/variables"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-2xs font-mono font-semibold text-[var(--blue-link)] hover:underline ml-auto"
            title="Open Global Variables & Fixed Values Manager"
          >
            <span>Edit Fixed Values</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-[var(--line-2)] self-start sm:self-auto flex-wrap">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-2 py-0.5 rounded text-2xs font-mono transition-colors cursor-pointer ${
              filter === 'all'
                ? 'bg-[var(--ink)] text-[var(--yellow)] font-bold'
                : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
            }`}
          >
            All ({allVars.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('candidate')}
            className={`px-2 py-0.5 rounded text-2xs font-mono transition-colors flex items-center gap-1 cursor-pointer ${
              filter === 'candidate'
                ? 'bg-blue-600 text-white font-bold'
                : 'text-[var(--fg-2)] hover:text-blue-600'
            }`}
          >
            <User className="w-2.5 h-2.5" />
            Candidate
          </button>
          <button
            type="button"
            onClick={() => setFilter('programme')}
            className={`px-2 py-0.5 rounded text-2xs font-mono transition-colors flex items-center gap-1 cursor-pointer ${
              filter === 'programme'
                ? 'bg-purple-600 text-white font-bold'
                : 'text-[var(--fg-2)] hover:text-purple-600'
            }`}
          >
            <Calendar className="w-2.5 h-2.5" />
            Programme &amp; Schedule
          </button>
          <button
            type="button"
            onClick={() => setFilter('studio')}
            className={`px-2 py-0.5 rounded text-2xs font-mono transition-colors flex items-center gap-1 cursor-pointer ${
              filter === 'studio'
                ? 'bg-emerald-600 text-white font-bold'
                : 'text-[var(--fg-2)] hover:text-emerald-600'
            }`}
          >
            <Settings className="w-2.5 h-2.5" />
            Studio Info
          </button>
          {isWelcomeTrigger && (
            <button
              type="button"
              onClick={() => setFilter('tracking')}
              className={`px-2 py-0.5 rounded text-2xs font-mono transition-colors flex items-center gap-1 cursor-pointer ${
                filter === 'tracking'
                  ? 'bg-amber-600 text-white font-bold'
                  : 'text-[var(--fg-2)] hover:text-amber-600'
              }`}
            >
              <Target className="w-2.5 h-2.5" />
              Registration UTMs ({FORM_ATTRIBUTION_VARIABLES.length})
            </button>
          )}
        </div>
      </div>

      {/* Clean, Non-Bold, Compact Variable Chips */}
      <div className="flex flex-wrap gap-1.5 p-2.5 rounded-xl bg-slate-50 border border-[var(--line-2)] max-h-48 overflow-y-auto">
        {displayedVars.map((v) => {
          const isCopied = copiedTag === v.tag
          return (
            <button
              key={v.tag}
              type="button"
              onClick={() => onCopyTag(v.tag)}
              title={`${v.desc} (Sample: ${v.sample})`}
              className={`px-2.5 py-1 rounded-md text-2xs font-mono border transition-colors flex items-center gap-1 cursor-pointer shadow-2xs ${
                isCopied
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                  : 'bg-white hover:bg-slate-100 border-[var(--line-2)] hover:border-[var(--ink)] text-[var(--ink)]'
              }`}
            >
              <code className="font-normal font-mono">{v.tag}</code>
              {isCopied ? (
                <Check className="w-2.5 h-2.5 text-emerald-600" />
              ) : (
                <Copy className="w-2.5 h-2.5 text-[var(--dim)]" />
              )}
            </button>
          )
        })}
      </div>

      {/* Explanatory Footer Note */}
      <p className="text-[11px] text-[var(--dim)] leading-relaxed">
        Variables automatically resolve with real candidate data on dispatch. Dynamic URLs like <code className="font-mono text-[var(--ink)]">&#123;&#123;portal_url&#125;&#125;</code> and <code className="font-mono text-[var(--ink)]">&#123;&#123;programme_url&#125;&#125;</code> resolve to your live site domain. Unresolved variables are safely isolated in live preview to prevent layout breakage.
      </p>
    </div>
  )
}
