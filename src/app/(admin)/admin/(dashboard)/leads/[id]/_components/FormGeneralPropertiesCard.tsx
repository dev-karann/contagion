'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowRight, Check, Copy, ExternalLink } from 'lucide-react'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

interface FormGeneralPropertiesCardProps {
  name: string
  setName: (val: string) => void
  slug: string
  setSlug: (val: string) => void
  route: string
  setRoute: (val: string) => void
  status: 'Live' | 'Draft' | 'Paused'
  setStatus: (val: 'Live' | 'Draft' | 'Paused') => void
  description: string
  setDescription: (val: string) => void
  submissionsCount: number
  copiedSlug: boolean
  onCopySlug: () => void
  notificationsEnabled: boolean
  webhookEnabled: boolean
}

export function FormGeneralPropertiesCard({
  name,
  setName,
  slug,
  setSlug,
  route,
  setRoute,
  status,
  setStatus,
  description,
  setDescription,
  submissionsCount,
  copiedSlug,
  onCopySlug,
  notificationsEnabled,
  webhookEnabled,
}: FormGeneralPropertiesCardProps) {
  return (
    <div className="w-full lg:w-72 xl:w-76 shrink-0 lg:sticky lg:top-20 space-y-4">
      {/* General Form Properties & Status Card */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-4">
        <div>
          <h2 className="text-sm font-bold text-[var(--ink)]">
            General Form Properties
          </h2>
          <p className="text-xs text-[var(--fg-2)] mt-0.5">
            Route, slug, and status settings for this endpoint.
          </p>
        </div>

        {/* Merged Endpoint Status Strip */}
        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--dim)]">
              Leads:
            </span>
            <div className="flex items-center gap-1">
              <span className="font-bold text-[var(--ink)] font-mono text-xs">
                {submissionsCount}
              </span>
              <Link
                href={`/admin/inbox?form=${slug}`}
                className="text-[10.5px] font-semibold text-blue-700 hover:text-blue-900 inline-flex items-center gap-0.5 ml-1"
                title="Open inbox for this form"
              >
                <span>Inbox</span>
                <ArrowRight className="w-2.5 h-2.5" />
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--dim)]">
              Templates:
            </span>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="font-semibold text-[var(--ink)] text-[11px]">2 Active</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--dim)]">
              Webhook:
            </span>
            <div className="flex items-center gap-1.5">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  notificationsEnabled && webhookEnabled ? 'bg-purple-500' : 'bg-slate-300'
                }`}
              />
              <span className="font-semibold text-[var(--ink)] text-[11px]">
                {notificationsEnabled && webhookEnabled ? 'Active' : 'Disabled (Default)'}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3.5 pt-1">
          {/* Form Display Name */}
          <div className="space-y-1.5">
            <label className="font-semibold text-[var(--ink)] block text-xs">
              Form Display Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[42px] px-3.5 rounded-[12px] border border-[var(--line-2)] bg-white text-[13.5px] font-medium text-[var(--ink)] focus:border-[var(--yellow)] outline-none shadow-2xs transition-colors"
              placeholder="e.g. Website Contact Form"
            />
          </div>

          {/* Endpoint Slug / Key */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-[var(--ink)] block text-xs">
                Endpoint Slug / Key
              </label>
              <span className="text-[10px] font-mono text-[var(--dim)]">Internal ID</span>
            </div>
            <div className="flex items-center min-h-[42px] rounded-[12px] border border-[var(--line-2)] bg-white focus-within:border-[var(--yellow)] shadow-2xs transition-colors overflow-hidden">
              <span className="px-3 py-2 bg-slate-50 border-r border-[var(--line-2)] text-[11px] font-mono font-bold text-[var(--dim)] select-none shrink-0">
                slug:
              </span>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="flex-1 px-3 py-2 text-xs font-mono font-semibold text-[var(--ink)] bg-transparent outline-none min-w-0"
                placeholder="e.g. contact"
              />
              <button
                type="button"
                onClick={onCopySlug}
                className="px-2.5 py-1.5 mr-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-[var(--ink)] hover:bg-slate-100 transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                title="Copy Slug"
              >
                {copiedSlug ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-[11px] font-semibold text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[var(--dim)]" />
                    <span className="text-[11px]">Copy</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-[10.5px] text-[var(--dim)] leading-tight">
              Backend API &amp; webhook key. Used globally in <code className="text-[10px] text-blue-700 bg-blue-50 px-1 py-0.5 rounded">&lt;DynamicForm slug=&quot;{slug}&quot; /&gt;</code> embeds across any page, popup, or footer.
            </p>
          </div>

          {/* Public Website Route Path */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-[var(--ink)] block text-xs">
                Public Website Route Path
              </label>
              <span className="text-[10px] font-mono text-[var(--dim)]">URL Path</span>
            </div>
            <div className="flex items-center min-h-[42px] rounded-[12px] border border-[var(--line-2)] bg-white focus-within:border-[var(--yellow)] shadow-2xs transition-colors overflow-hidden">
              <span className="px-3 py-2 bg-slate-50 border-r border-[var(--line-2)] text-[11.5px] font-mono text-[var(--dim)] select-none shrink-0">
                /
              </span>
              <input
                type="text"
                value={route.startsWith('/') ? route.slice(1) : route}
                onChange={(e) =>
                  setRoute(e.target.value.startsWith('/') ? e.target.value : `/${e.target.value}`)
                }
                className="flex-1 px-3 py-2 text-xs font-mono font-semibold text-[var(--ink)] bg-transparent outline-none min-w-0"
                placeholder="contact"
              />
              {route && route !== '#' && (
                <a
                  href={route}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1.5 mr-1.5 rounded-lg text-xs font-semibold text-blue-700 hover:text-blue-900 hover:bg-blue-50 transition-colors flex items-center gap-1 shrink-0"
                  title="Open live page in new tab"
                >
                  <span className="text-[11px]">Open</span>
                  <ExternalLink className="w-3 h-3 text-blue-700" />
                </a>
              )}
            </div>
            <p className="text-[10.5px] text-[var(--dim)] leading-tight">
              Canonical standalone page URL (e.g. <code className="text-[10px] text-[var(--ink)] bg-slate-100 px-1 py-0.5 rounded">/contact</code>). If used globally across multiple pages/modals, keep canonical landing page or use <code className="text-[10px] text-[var(--ink)] bg-slate-100 px-1 py-0.5 rounded">Global / Multi-Page</code>.
            </p>
          </div>

          {/* Publication Status */}
          <div className="space-y-1.5">
            <label className="font-semibold text-[var(--ink)] block text-xs">
              Publication Status
            </label>
            <CustomSelect
              value={status}
              onChange={(val) => setStatus(val as 'Live' | 'Draft' | 'Paused')}
              sizeVariant="md"
              options={[
                {
                  value: 'Live',
                  label: 'Live (Accepting Submissions)',
                  icon: <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] shrink-0" />,
                },
                {
                  value: 'Draft',
                  label: 'Draft (Internal Review)',
                  icon: <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />,
                },
                {
                  value: 'Paused',
                  label: 'Paused (Closed)',
                  icon: <span className="w-2 h-2 rounded-full bg-slate-400 shrink-0" />,
                },
              ]}
            />
          </div>

          {/* Description & Purpose */}
          <div className="space-y-1.5">
            <label className="font-semibold text-[var(--ink)] block text-xs">
              Description &amp; Purpose
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-[12px] border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none leading-relaxed shadow-2xs resize-none"
              placeholder="Brief description of who submits this form..."
            />
          </div>
        </div>
      </div>
    </div>
  )
}
