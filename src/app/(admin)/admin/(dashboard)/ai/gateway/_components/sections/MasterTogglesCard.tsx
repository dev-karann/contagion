'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  Shield,
  BookOpen,
  Boxes,
  Sparkles,
  FolderTree,
  Cpu,
  Check,
  ExternalLink,
  Layers,
  ArrowRight,
} from 'lucide-react'
import { type AiGatewaySetting } from '@/db/schema'
import { updateAiGatewayMasterToggles } from '@/app/(admin)/_actions/aiSettingsActions'
import { ConfirmDialog, ConfirmDialogConfig } from '@/components/ui/ConfirmDialog'

interface MasterTogglesCardProps {
  settings: AiGatewaySetting
  onSettingsChange?: (newSettings: AiGatewaySetting) => void
}

type CategoryTab = 'all' | 'blog' | 'seo' | 'media' | 'taxonomy' | 'upcoming'

export function MasterTogglesCard({ settings: initialSettings, onSettingsChange }: MasterTogglesCardProps) {
  const [settings, setSettings] = useState<AiGatewaySetting>(initialSettings)
  const [activeCategory, setActiveCategory] = useState<CategoryTab>('all')
  const [savingKey, setSavingKey] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)

  const handleToggle = async (key: keyof AiGatewaySetting, value: boolean) => {
    setSavingKey(key)
    const nextSettings = { ...settings, [key]: value }
    setSettings(nextSettings)

    try {
      const res = await updateAiGatewayMasterToggles({ [key]: value })
      if (res.success) {
        if (onSettingsChange) onSettingsChange(nextSettings)
        setStatusMessage(`Saved policy: ${key}`)
        setTimeout(() => setStatusMessage(null), 2500)
      } else {
        // Rollback
        setSettings(settings)
        setConfirmDialog({
          isOpen: true,
          title: 'Failed to Update Master Toggle',
          description: res.error || 'An unexpected error occurred while updating the policy toggle.',
          confirmLabel: 'Dismiss',
          cancelLabel: '',
          variant: 'danger',
          onConfirm: () => {},
        })
      }
    } catch {
      setSettings(settings)
      setConfirmDialog({
        isOpen: true,
        title: 'Network Error',
        description: 'A network error occurred while updating the toggle. Changes were rolled back.',
        confirmLabel: 'Dismiss',
        cancelLabel: '',
        variant: 'danger',
        onConfirm: () => {},
      })
    } finally {
      setSavingKey(null)
    }
  }

  const renderToggleRow = (
    key: keyof AiGatewaySetting,
    label: string,
    desc: string,
    danger = false,
    badge?: string,
    badgeColor?: string
  ) => {
    const isChecked = Boolean(settings[key])
    const isSaving = savingKey === key

    return (
      <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-slate-50/70 border border-slate-200/80 hover:bg-slate-50 transition-colors">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-ink">{label}</span>
            {badge && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-medium border ${
                  badgeColor || 'bg-slate-200 text-slate-700 border-slate-300'
                }`}
              >
                {badge}
              </span>
            )}
            {danger && (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono uppercase bg-rose-100 text-rose-700 border border-rose-200 font-bold">
                Live Danger
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{desc}</p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isChecked}
          disabled={isSaving}
          onClick={() => handleToggle(key, !isChecked)}
          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            isChecked ? (danger ? 'bg-rose-500' : 'bg-ink') : 'bg-slate-300'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
              isChecked ? 'translate-x-4' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    )
  }

  const categoryCounts = {
    blog: 5,
    seo: 1,
    media: 4,
    taxonomy: 2,
    upcoming: 1,
    all: 13,
  }

  const shouldShow = (cat: CategoryTab) => activeCategory === 'all' || activeCategory === cat

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-ink">Master Gateway Killswitches</h2>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                13 Guardrails Active
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              System-wide guardrails categorized by domain. If a switch is OFF, all AI agent requests for that action are blocked immediately.
            </p>
          </div>
        </div>

        {statusMessage && (
          <span className="flex items-center gap-1.5 text-xs font-mono text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 animate-fade-in shrink-0">
            <Check className="w-3.5 h-3.5" />
            {statusMessage}
          </span>
        )}
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {[
          { key: 'all' as CategoryTab, label: 'All Controls', count: categoryCounts.all, icon: Layers },
          { key: 'blog' as CategoryTab, label: 'Blog & Editorial', count: categoryCounts.blog, icon: BookOpen },
          { key: 'seo' as CategoryTab, label: 'AI SEO Suite', count: categoryCounts.seo, icon: Sparkles },
          { key: 'media' as CategoryTab, label: 'Media & Components', count: categoryCounts.media, icon: Boxes },
          { key: 'taxonomy' as CategoryTab, label: 'Taxonomy', count: categoryCounts.taxonomy, icon: FolderTree },
          { key: 'upcoming' as CategoryTab, label: 'Upcoming', count: categoryCounts.upcoming, icon: Cpu },
        ].map((tab) => {
          const Icon = tab.icon
          const isActive = activeCategory === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveCategory(tab.key)}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl font-semibold transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-ink text-[var(--yellow)] shadow-2xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-ink border border-slate-200/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                  isActive ? 'bg-white/20 text-yellow' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {tab.count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Categorized Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
        {/* Category 1: Blog & Articles Lifecycle */}
        {shouldShow('blog') && (
          <div className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/30 space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-100/70 flex items-center justify-center text-amber-800">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink">
                    Blog &amp; Editorial Engine
                  </h3>
                  <p className="text-[11px] text-slate-500">Autonomous article drafting, updating, scheduling &amp; publishing</p>
                </div>
              </div>
              <Link
                href="/admin/ai/blog-engine"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--blue-link)] hover:underline shrink-0"
              >
                <span>Blog Agent</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-1.5">
              {renderToggleRow('allowBlogCreation', 'Allow Blog Creation (Drafts)', 'AI can generate and save new draft articles')}
              {renderToggleRow('allowBlogUpdates', 'Allow Blog Updates', 'AI can edit content, FAQs, and SEO on existing posts')}
              {renderToggleRow('allowBlogScheduling', 'Allow Scheduling', 'AI can set future publication dates')}
              {renderToggleRow('allowBlogPublishing', 'Allow Direct Publishing (Live)', 'AI can push posts live to production without review', true)}
              {renderToggleRow('allowBlogDeletion', 'Allow Blog Deletion', 'AI can permanently delete articles from the database', true)}
            </div>
          </div>
        )}

        {/* Category 2: AI SEO & Schema Suite */}
        {shouldShow('seo') && (
          <div className="p-3.5 rounded-xl border border-purple-200/80 bg-purple-50/20 space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-purple-200/60">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-purple-100 flex items-center justify-center text-purple-700">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-ink">
                      AI SEO &amp; Schema Suite
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-100 text-purple-800 border border-purple-200">
                      Live Studio
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">Master guardrail for autonomous SEO structured data &amp; audits</p>
                </div>
              </div>
              <Link
                href="/admin/ai/seo"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--blue-link)] hover:underline shrink-0"
              >
                <span>Open Suite</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-3">
              {renderToggleRow(
                'allowAutonomousSeo',
                'Autonomous SEO & Schema Engine',
                'Master killswitch: Allows AI agents to generate JSON-LD schemas, inject semantic internal links, and optimize meta descriptions.',
                false,
                'Active Policy',
                'bg-purple-100 text-purple-800 border-purple-200'
              )}

              {/* Sub-capabilities governed by this switch */}
              <div className="p-3.5 rounded-xl bg-white border border-purple-100 space-y-2 text-xs">
                <span className="text-[11px] font-mono uppercase tracking-wider font-semibold text-purple-900 block">
                  Capabilities Governed by Master Policy:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px] text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>Auto JSON-LD Multi-Schema (Article, Course, FAQPage)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>Semantic Internal Link Opportunity Injector</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>Meta Title &amp; SERP Snippet Optimization</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>AEO Directives &amp; Dual Sitemaps Coordination</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Category 3: Media & Components */}
        {shouldShow('media') && (
          <div className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/30 space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-100/70 flex items-center justify-center text-blue-700">
                  <Boxes className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink">
                    Media &amp; Components
                  </h3>
                  <p className="text-[11px] text-slate-500">External asset ingestion &amp; reusable [[block:...]] components</p>
                </div>
              </div>
              <Link
                href="/admin/blogs/components"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--blue-link)] hover:underline shrink-0"
              >
                <span>Blocks Studio</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-1.5">
              {renderToggleRow('allowMediaUploads', 'Allow Media Uploads via URL', 'AI can download & WebP-optimize images into /blog-assets')}
              {renderToggleRow('allowComponentCreation', 'Allow Component Creation', 'AI can create new [[block:...]] shortcodes')}
              {renderToggleRow('allowComponentUpdates', 'Allow Component Updates', 'AI can modify component default props and copy')}
              {renderToggleRow('allowComponentDeletion', 'Allow Component Deletion', 'AI can delete components (article delete protection active)')}
            </div>
          </div>
        )}

        {/* Category 4: Taxonomy & Organization */}
        {shouldShow('taxonomy') && (
          <div className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/30 space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-100/70 flex items-center justify-center text-emerald-800">
                  <FolderTree className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink">
                    Taxonomy &amp; Categories
                  </h3>
                  <p className="text-[11px] text-slate-500">Autonomous category creation and taxonomy management</p>
                </div>
              </div>
              <Link
                href="/admin/blogs/categories"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--blue-link)] hover:underline shrink-0"
              >
                <span>Categories</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-1.5">
              {renderToggleRow('allowCategoryManagement', 'Allow Category Management', 'AI can create and rename blog categories')}
              {renderToggleRow('allowCategoryDeletion', 'Allow Category Deletion', 'AI can delete blog categories (if empty)')}
            </div>
          </div>
        )}

        {/* Category 5: Upcoming Extensions */}
        {shouldShow('upcoming') && (
          <div className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/30 space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-slate-200/80 flex items-center justify-center text-slate-700">
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-ink">
                      Upcoming AI Extensions
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-slate-200 text-slate-700">
                      Preview
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">Reserved guardrails for future automated pipelines</p>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              {renderToggleRow(
                'allowCommentModeration',
                'AI Comment Moderation',
                'Preview: Autonomous sentiment analysis & spam filtering for reader discussions',
                false,
                'Preview'
              )}
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />
    </div>
  )
}
