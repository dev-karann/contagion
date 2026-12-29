'use client'

import React, { useState, useTransition } from 'react'
import {
  Globe,
  Save,
  CheckCircle2,
  AlertCircle,
  Share2,
  ShieldCheck,
  Image as ImageIcon,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import { SeoGlobalSettingsData } from '@/lib/seo/types'
import { saveGlobalSeoSettingsAction } from '@/app/(admin)/_actions/seoActions'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'
import { AdminBottomSaveBar } from '@/app/(admin)/admin/_components/AdminBottomSaveBar'
import {
  TITLE_SEPARATORS,
  GLOBAL_TITLE_VARIABLES,
  resolveTitleTemplate,
} from '@/lib/seo/titleResolver'
import { getSiteBaseUrl } from '@/lib/seo/siteUrl'

interface GlobalSeoSettingsSectionProps {
  initialSettings: SeoGlobalSettingsData
  onSaved: () => void
}

export function GlobalSeoSettingsSection({
  initialSettings,
  onSaved,
}: GlobalSeoSettingsSectionProps) {
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false)

  const [siteName, setSiteName] = useState(initialSettings.siteName)
  const [tagline, setTagline] = useState(initialSettings.tagline || 'AI Product Design & Agentic AI Institute')
  const [titleSeparator, setTitleSeparator] = useState(initialSettings.titleSeparator || '|')
  const [defaultTitleTemplate, setDefaultTitleTemplate] = useState(initialSettings.defaultTitleTemplate)
  const [defaultDescription, setDefaultDescription] = useState(initialSettings.defaultDescription)
  const [defaultOgImage, setDefaultOgImage] = useState(
    initialSettings.defaultOgImage === '/studio-incubator-og.png' ? '' : (initialSettings.defaultOgImage || '')
  )
  const [defaultCanonicalBase, setDefaultCanonicalBase] = useState(initialSettings.defaultCanonicalBase)
  const [twitterHandle, setTwitterHandle] = useState(initialSettings.twitterHandle)
  const [twitterCardType, setTwitterCardType] = useState(initialSettings.twitterCardType)
  const [googleVerificationToken, setGoogleVerificationToken] = useState(initialSettings.googleVerificationToken)
  const [bingVerificationToken, setBingVerificationToken] = useState(initialSettings.bingVerificationToken)
  const [discourageSearchEngines, setDiscourageSearchEngines] = useState(
    Boolean(initialSettings.discourageSearchEngines)
  )

  const handleSave = () => {
    setFeedback(null)
    startTransition(async () => {
      const res = await saveGlobalSeoSettingsAction({
        siteName: siteName.trim(),
        tagline: tagline.trim(),
        titleSeparator: titleSeparator.trim(),
        defaultTitleTemplate: defaultTitleTemplate.trim(),
        defaultDescription: defaultDescription.trim(),
        defaultOgImage: defaultOgImage.trim(),
        defaultCanonicalBase: defaultCanonicalBase.trim(),
        twitterHandle: twitterHandle.trim(),
        twitterCardType: twitterCardType.trim(),
        googleVerificationToken: googleVerificationToken.trim(),
        bingVerificationToken: bingVerificationToken.trim(),
        discourageSearchEngines,
      })

      if (res.success) {
        setFeedback({ type: 'success', message: res.message })
        onSaved()
      } else {
        setFeedback({ type: 'error', message: res.message })
      }
    })
  }

  return (
    <div className="space-y-6 font-sans w-full">
      {feedback && (
        <div
          className={`p-4 rounded-xl text-xs flex items-center gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Search Engine Visibility (Global Noindex) */}
      <div
        className={`p-5 sm:p-6 rounded-2xl border shadow-2xs transition-colors ${
          discourageSearchEngines
            ? 'bg-rose-50/70 border-rose-200'
            : 'bg-white border-[var(--line-2)]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-sm font-bold text-ink">Search Engine Visibility</h3>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${
                  discourageSearchEngines
                    ? 'bg-rose-100 text-rose-800 border-rose-300'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
              >
                {discourageSearchEngines ? 'Indexing Blocked (noindex)' : 'Indexing Allowed'}
              </span>
            </div>
            <p className="text-xs text-[var(--fg-2)] leading-relaxed max-w-2xl">
              Discourage search engines from indexing this site. When enabled, every frontend page emits{' '}
              <code className="px-1 py-0.5 rounded bg-slate-100 text-ink font-mono text-[11px]">
                noindex, nofollow
              </code>{' '}
              (overriding per-page settings) and{' '}
              <code className="px-1 py-0.5 rounded bg-slate-100 text-ink font-mono text-[11px]">
                /robots.txt
              </code>{' '}
              serves <code className="font-mono text-[11px]">Disallow: /</code>. Your saved{' '}
              <code className="font-mono text-[11px]">robots.txt</code> and per-page rules are preserved when turned back off.
            </p>
          </div>

          <label className="inline-flex items-center gap-3 cursor-pointer shrink-0 select-none">
            <span className="text-xs font-semibold text-ink">
              {discourageSearchEngines ? 'Indexing Blocked' : 'Allow Indexing'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={!discourageSearchEngines}
              aria-label="Allow search engine indexing"
              onClick={() => setDiscourageSearchEngines((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                !discourageSearchEngines ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-xs ${
                  !discourageSearchEngines ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </label>
        </div>

        {discourageSearchEngines && (
          <div className="mt-3 pt-3 border-t border-rose-200/80 flex items-center gap-2 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>
              Global <strong>noindex, nofollow</strong> is active. Remember to save and turn this off before launching to production.
            </span>
          </div>
        )}
      </div>

      {/* Main Settings Form */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[var(--line-2)] shadow-2xs space-y-6">
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="sm:col-span-1">
              <label className="text-xs font-semibold text-ink block mb-1.5">Site / Institute Name</label>
              <input
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder="Studio Incubator"
                className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink"
              />
              <span className="text-[11px] text-[var(--dim)] mt-1 block">Used in variable &#123;&#123;site_name&#125;&#125;</span>
            </div>

            <div className="sm:col-span-1">
              <label className="text-xs font-semibold text-ink block mb-1.5">Brand Tagline</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="AI Product Design & Agentic AI Institute"
                className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink"
              />
              <span className="text-[11px] text-[var(--dim)] mt-1 block">Used in variable &#123;&#123;tagline&#125;&#125;</span>
            </div>

            <div className="sm:col-span-1">
              <label className="text-xs font-semibold text-ink block mb-1.5">Title Separator</label>
              <div className="flex items-center gap-1.5">
                {TITLE_SEPARATORS.map((sep) => (
                  <button
                    key={sep}
                    type="button"
                    onClick={() => setTitleSeparator(sep)}
                    className={`w-9 h-9 rounded-xl text-xs font-mono font-medium flex items-center justify-center border transition-all ${
                      titleSeparator === sep
                        ? 'bg-[var(--yellow)] border-yellow text-ink shadow-2xs scale-105'
                        : 'bg-slate-50 border-[var(--line-2)] text-[var(--fg-2)] hover:border-ink hover:text-ink'
                    }`}
                  >
                    {sep}
                  </button>
                ))}
                <input
                  type="text"
                  maxLength={3}
                  value={titleSeparator}
                  onChange={(e) => setTitleSeparator(e.target.value)}
                  className="w-12 h-9 text-xs text-center font-mono py-1 px-1 rounded-xl border border-[var(--line-2)] bg-white text-ink"
                  title="Custom separator"
                />
              </div>
              <span className="text-[11px] text-[var(--dim)] mt-1 block">Used in &#123;&#123;separator&#125;&#125;</span>
            </div>
          </div>

          {/* Dynamic Title Formula & Token Picker */}
          <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <label className="text-xs font-semibold text-ink block">
                  Default Title Template & Formula
                </label>
                <p className="text-[11px] text-[var(--fg-2)]">
                  Tokens dynamically resolve into human and search engine titles:
                </p>
              </div>

              {/* Clickable Token Chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--dim)] mr-1">Insert:</span>
                {GLOBAL_TITLE_VARIABLES.map((v) => (
                  <button
                    key={v.token}
                    type="button"
                    onClick={() => {
                      setDefaultTitleTemplate((prev) => (prev ? `${prev} ${v.token}` : v.token))
                    }}
                    className="px-2 py-1 rounded-lg bg-white border border-amber-300 text-[11px] font-mono text-ink font-medium hover:bg-amber-100 hover:border-amber-400 transition-colors shadow-3xs"
                    title={`Click to append ${v.token} (${v.description})`}
                  >
                    + {v.token}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text"
              value={defaultTitleTemplate}
              onChange={(e) => setDefaultTitleTemplate(e.target.value)}
              placeholder="&#123;&#123;page_title&#125;&#125; &#123;&#123;separator&#125;&#125; &#123;&#123;site_name&#125;&#125; Pune"
              className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink font-mono"
            />

            {/* Live Evaluated Preview */}
            <div className="pt-2 border-t border-amber-200/60 flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-800 font-medium shrink-0">
                Formula Preview:
              </span>
              <span className="text-xs font-semibold text-ink truncate">
                {resolveTitleTemplate({
                  template: defaultTitleTemplate,
                  pageTitle: 'Home',
                  siteName,
                  tagline,
                  separator: titleSeparator,
                })}
              </span>
            </div>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-ink block mb-1.5">
            Default Fallback Meta Description
          </label>
          <textarea
            rows={3}
            value={defaultDescription}
            onChange={(e) => setDefaultDescription(e.target.value)}
            className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink resize-none leading-relaxed"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-ink block mb-1.5">
            Default Canonical Base URL
          </label>
          <input
            type="url"
            value={defaultCanonicalBase}
            onChange={(e) => setDefaultCanonicalBase(e.target.value)}
            placeholder={getSiteBaseUrl()}
            className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink font-mono"
          />
          <p className="text-[11px] text-[var(--dim)] mt-1 flex items-center gap-1.5 font-mono">
            <span>Global Token:</span>
            <code className="px-1.5 py-0.5 rounded bg-slate-100 text-[var(--ink)] font-bold">
              {'{{site_url}}'}
            </code>
            <span>(defaults to {getSiteBaseUrl()} in current environment)</span>
          </p>
        </div>

        {/* Global Fallback OG Image with Media Library Integration */}
        <div>
          <label className="text-xs font-semibold text-ink block mb-1.5">
            Default Social Card Image (Sitewide OG Image)
          </label>
          <div className="p-4 rounded-2xl border border-[var(--line-2)] bg-slate-50 space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {defaultOgImage && defaultOgImage !== '/studio-incubator-og.png' ? (
                <div className="relative w-36 h-20 rounded-xl overflow-hidden border border-[var(--line-2)] bg-white shrink-0 shadow-2xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={defaultOgImage}
                    alt="Sitewide social preview"
                    className="w-full h-full object-cover"
                    onError={() => setDefaultOgImage('')}
                  />
                </div>
              ) : (
                <div className="w-36 h-20 rounded-xl border border-dashed border-slate-300 bg-white flex flex-col items-center justify-center text-[var(--dim)] shrink-0">
                  <ImageIcon className="w-6 h-6 text-slate-400" />
                  <span className="text-[10px] mt-1 font-mono">No default set</span>
                </div>
              )}

              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsMediaPickerOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-black transition-colors shadow-2xs cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-[var(--yellow)]" />
                    <span>
                      {defaultOgImage && defaultOgImage !== '/studio-incubator-og.png'
                        ? 'Change Image'
                        : 'Select / Upload from Media Library'}
                    </span>
                  </button>

                  {defaultOgImage && defaultOgImage !== '/studio-incubator-og.png' && (
                    <button
                      type="button"
                      onClick={() => {
                        setDefaultOgImage('')
                        startTransition(async () => {
                          const res = await saveGlobalSeoSettingsAction({ defaultOgImage: '' })
                          if (res.success) {
                            setFeedback({ type: 'success', message: 'Sitewide default social card image removed (unset).' })
                            onSaved()
                          }
                        })
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-rose-200 text-xs text-rose-600 hover:bg-rose-50 hover:border-rose-300 transition-colors cursor-pointer"
                      title="Remove sitewide default image"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-[var(--dim)] leading-relaxed">
                  Used by Facebook, LinkedIn, Twitter, and messaging apps when a specific page doesn&apos;t have its own image.
                </p>
              </div>
            </div>

            <input
              type="text"
              value={defaultOgImage === '/studio-incubator-og.png' ? '' : defaultOgImage}
              onChange={(e) => setDefaultOgImage(e.target.value)}
              placeholder="Leave empty or enter image URL (https://...)"
              className="w-full text-xs py-2 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink font-mono text-[11px]"
            />
          </div>
        </div>

        {/* Social Meta */}
        <div className="pt-6 border-t border-[var(--line-2)]">
          <div className="flex items-center gap-2 text-xs font-bold text-ink mb-4">
            <Share2 className="w-4 h-4 text-ink" />
            <span>Twitter & X Social Metadata</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-semibold text-ink block mb-1.5">Twitter / X Handle</label>
              <input
                type="text"
                value={twitterHandle}
                onChange={(e) => setTwitterHandle(e.target.value)}
                placeholder="@StudioIncubator"
                className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-ink block mb-1.5">Twitter Card Format</label>
              <CustomSelect
                options={[
                  { label: 'summary_large_image (Full Width Card - Recommended)', value: 'summary_large_image' },
                  { label: 'summary (Compact Square Thumbnail)', value: 'summary' },
                ]}
                value={twitterCardType}
                onChange={(val) => setTwitterCardType(val)}
                sizeVariant="md"
              />
            </div>
          </div>
        </div>

        {/* Webmaster Verification Meta Tokens */}
        <div className="pt-6 border-t border-[var(--line-2)]">
          <div className="flex items-center gap-2 text-xs font-bold text-ink mb-4">
            <ShieldCheck className="w-4 h-4 text-ink" />
            <span>Search Engine Site Ownership Verification</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-semibold text-ink block mb-1.5">
                Google Search Console Verification Token
              </label>
              <input
                type="text"
                value={googleVerificationToken}
                onChange={(e) => setGoogleVerificationToken(e.target.value)}
                placeholder="e.g. 7q8X3_abc... (meta tag content)"
                className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink font-mono"
              />
              <p className="text-[11px] text-[var(--dim)] mt-1">
                Renders: &lt;meta name=&quot;google-site-verification&quot; content=&quot;...&quot;&gt;
              </p>
            </div>

            <div>
              <label className="text-xs font-semibold text-ink block mb-1.5">
                Bing Webmaster Tools Verification Token
              </label>
              <input
                type="text"
                value={bingVerificationToken}
                onChange={(e) => setBingVerificationToken(e.target.value)}
                placeholder="e.g. 9B28340D... (msvalidate.01)"
                className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink font-mono"
              />
              <p className="text-[11px] text-[var(--dim)] mt-1">
                Renders: &lt;meta name=&quot;msvalidate.01&quot; content=&quot;...&quot;&gt;
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Universal Bottom Save Bar */}
      <AdminBottomSaveBar
        hasChanges={true}
        requireChanges={false}
        isSaving={isPending}
        onSave={handleSave}
        saveLabel="Save Global Defaults"
        savingLabel="Saving Defaults..."
        message="Search titles, fallback OpenGraph cards, and verification tokens update live routes instantly."
        showShortcut
      />
      <AdminBottomSaveBar.Spacer />

      {/* Media Picker Modal */}
      {isMediaPickerOpen && (
        <MediaPickerModal
          isOpen={isMediaPickerOpen}
          onClose={() => setIsMediaPickerOpen(false)}
          acceptedTypes="image"
          title="Select or Upload Fallback OG Social Image"
          context="seo"
          initialFolderSlug="seo-social"
          onSelect={(selected) => {
            setDefaultOgImage(selected.url)
            setIsMediaPickerOpen(false)
            startTransition(async () => {
              const res = await saveGlobalSeoSettingsAction({ defaultOgImage: selected.url })
              if (res.success) {
                setFeedback({ type: 'success', message: 'Sitewide default social card image updated successfully!' })
                onSaved()
              }
            })
          }}
        />
      )}
    </div>
  )
}
