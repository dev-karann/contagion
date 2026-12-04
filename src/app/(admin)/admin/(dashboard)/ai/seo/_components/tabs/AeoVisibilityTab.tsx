'use client'

import React, { useState } from 'react'
import {
  Sparkles,
  Bot,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Table as TableIcon,
  Search,
  ExternalLink,
  ShieldCheck,
  FileText,
  TrendingUp,
} from 'lucide-react'
import Link from 'next/link'
import type { AeoOverview, AeoPageAudit } from '../types'

interface AeoVisibilityTabProps {
  aeo: AeoOverview
}

export const AeoVisibilityTab: React.FC<AeoVisibilityTabProps> = ({ aeo }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState<'all' | 'Blog Article' | 'Core Page'>('all')

  const filteredPages = aeo.pages.filter((p) => {
    const matchesSearch =
      p.pageName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.routePath.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === 'all' || p.category === filterCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="space-y-6">
      {/* Top Telemetry Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-fg-3 uppercase">
            <span>AEO Readiness Index</span>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-ink">{aeo.averageScore}</span>
            <span className="text-xs font-bold text-fg-2">/ 100</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                aeo.averageScore >= 80 ? 'bg-emerald-500' : aeo.averageScore >= 60 ? 'bg-amber-400' : 'bg-red-400'
              }`}
              style={{ width: `${aeo.averageScore}%` }}
            />
          </div>
          <p className="text-2xs text-fg-3">Evaluated across direct answers, tables & FAQs</p>
        </div>

        {/* Metric 2 */}
        <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-fg-3 uppercase">
            <span>Direct Answer Ratio</span>
            <HelpCircle className="w-4 h-4 text-blue-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-ink">{aeo.directAnswerCoveragePct}%</span>
          </div>
          <p className="text-xs text-fg-2">
            Pages with punchy 2-sentence answers ready for Perplexity & ChatGPT citation.
          </p>
        </div>

        {/* Metric 3 */}
        <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-fg-3 uppercase">
            <span>Structured FAQs</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-ink">{aeo.faqCoveragePct}%</span>
          </div>
          <p className="text-xs text-fg-2">
            Pages featuring 3+ structured FAQ pairs mapped to schema markup.
          </p>
        </div>

        {/* Metric 4 */}
        <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-fg-3 uppercase">
            <span>AI Bot Directives</span>
            <Bot className="w-4 h-4 text-purple-500" />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            {Object.entries(aeo.aiBotPolicies).slice(0, 3).map(([bot, policy]) => (
              <span
                key={bot}
                className={`text-2xs font-mono font-bold px-2 py-0.5 rounded-md ${
                  policy === 'allow'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {bot}: {policy}
              </span>
            ))}
          </div>
          <Link
            href="/admin/seo/aeo"
            className="inline-flex items-center gap-1 text-2xs text-blue-link hover:underline font-mono pt-1"
          >
            Manage bot access in AEO Studio &rarr;
          </Link>
        </div>
      </div>

      {/* LLMS.txt Callout Banner */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-[var(--line-2)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-ink text-yellow flex items-center justify-center shrink-0 font-mono font-bold text-xs">
            /txt
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-ink">Active LLM Knowledge Base (/llms.txt)</span>
              {aeo.llmsTxtSynced ? (
                <span className="px-2 py-0.5 rounded-full text-2xs font-mono bg-emerald-100 text-emerald-800 font-bold">
                  Synchronized
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-2xs font-mono bg-amber-100 text-amber-800 font-bold">
                  Needs Review
                </span>
              )}
            </div>
            <p className="text-2xs text-fg-2 mt-0.5">
              Provides raw markdown curriculum facts and Pune cohort tuition pricing directly to crawler agents.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="/llms.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-xl border border-[var(--line-2)] text-ink bg-white text-xs font-medium hover:bg-slate-100 transition-colors flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" /> View /llms.txt
          </a>
          <Link
            href="/admin/seo/aeo"
            className="px-3 py-1.5 rounded-xl bg-ink text-white text-xs font-medium hover:bg-slate-800 transition-colors"
          >
            Edit Directives
          </Link>
        </div>
      </div>

      {/* Pages Table & Filters */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[var(--line-2)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50/50">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-fg-3" />
              <input
                type="text"
                placeholder="Search page or route..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[var(--line-2)] bg-white text-ink placeholder:text-[var(--dim)]"
              />
            </div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value as any)}
              className="px-2.5 py-1.5 text-xs rounded-xl border border-[var(--line-2)] bg-white text-ink"
            >
              <option value="all">All Content</option>
              <option value="Blog Article">Blog Articles</option>
              <option value="Core Page">Core Landing Pages</option>
            </select>
          </div>
          <span className="text-2xs font-mono text-fg-3">
            Showing {filteredPages.length} of {aeo.totalAudited} pages
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--line-2)] bg-slate-50/80 text-fg-3 font-mono text-2xs uppercase">
                <th className="py-3 px-4">Page & Route</th>
                <th className="py-3 px-4">AEO Score</th>
                <th className="py-3 px-4">Direct Answer</th>
                <th className="py-3 px-4">Takeaways</th>
                <th className="py-3 px-4">FAQs</th>
                <th className="py-3 px-4">Comparison Table</th>
                <th className="py-3 px-4">Flagship CTA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line-2)]/60">
              {filteredPages.map((p) => (
                <tr key={p.routePath} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-ink line-clamp-1">{p.pageName}</div>
                    <div className="text-2xs font-mono text-fg-3 flex items-center gap-1.5 mt-0.5">
                      <span className="px-1.5 py-0.2 rounded bg-slate-100 text-fg-2">{p.category}</span>
                      <span>{p.routePath}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-2xs font-bold font-mono ${
                        p.score >= 80
                          ? 'bg-emerald-100 text-emerald-800'
                          : p.score >= 60
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {p.score} / 100
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    {p.hasDirectAnswer ? (
                      <span className="text-emerald-700 font-medium inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Present
                      </span>
                    ) : (
                      <span className="text-slate-400 font-mono text-2xs">None</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    {p.hasKeyTakeaways ? (
                      <span className="text-emerald-700 font-medium inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Present
                      </span>
                    ) : (
                      <span className="text-slate-400 font-mono text-2xs">None</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-semibold text-ink">
                    {p.faqCount > 0 ? `${p.faqCount} items` : '0'}
                  </td>
                  <td className="py-3.5 px-4">
                    {p.hasComparisonTable ? (
                      <span className="text-emerald-700 font-medium inline-flex items-center gap-1">
                        <TableIcon className="w-3.5 h-3.5" /> Yes
                      </span>
                    ) : (
                      <span className="text-slate-400 font-mono text-2xs">No</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    {p.hasProgrammeCta ? (
                      <span className="text-emerald-700 font-medium text-2xs font-mono">Linked</span>
                    ) : (
                      <span className="text-amber-700 font-medium text-2xs font-mono bg-amber-50 px-1.5 py-0.5 rounded">
                        Missing
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
