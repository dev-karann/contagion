'use client'

import React, { useState } from 'react'
import {
  X,
  Palette,
  Check,
  RotateCcw,
  Sparkles,
  Sliders,
  Type,
  Layout,
  Image as ImageIcon,
  Save,
  Loader2,
} from 'lucide-react'
import {
  type BlogDesignSystemConfig,
  DEFAULT_BLOG_DESIGN_CONFIG,
  BLOG_DESIGN_PRESETS,
} from '@/lib/blog/blogDesignConfig'
import { saveBlogDesignSystemAction } from '@/app/(admin)/_actions/blogDesignActions'

export interface BlogDesignDrawerProps {
  isOpen: boolean
  onClose: () => void
  config: BlogDesignSystemConfig
  onChangeConfig: (config: BlogDesignSystemConfig) => void
  onNotify?: (type: 'success' | 'error', message: string) => void
}

export const BlogDesignDrawer: React.FC<BlogDesignDrawerProps> = ({
  isOpen,
  onClose,
  config,
  onChangeConfig,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<'presets' | 'typography' | 'prose' | 'media'>('presets')
  const [isSaving, setIsSaving] = useState(false)

  if (!isOpen) return null

  const handleApplyPreset = (presetConfig: Partial<BlogDesignSystemConfig>) => {
    onChangeConfig({
      ...config,
      ...presetConfig,
    })
    onNotify?.('success', 'Design preset applied to preview!')
  }

  const handleReset = () => {
    onChangeConfig(DEFAULT_BLOG_DESIGN_CONFIG)
    onNotify?.('success', 'Reset design system to Studio Incubator default.')
  }

  const handleSaveSitewide = async () => {
    try {
      setIsSaving(true)
      const res = await saveBlogDesignSystemAction(config)
      if (res.success) {
        onNotify?.('success', 'Saved sitewide design system! Applied to all current & future articles.')
      } else {
        onNotify?.('error', res.error || 'Failed to save design system')
      }
    } catch (err) {
      console.error('Failed to save design system:', err)
      onNotify?.('error', 'Error saving design system')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-[var(--line-2)] animate-in slide-in-from-right duration-250">
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--line-2)] bg-slate-50/80">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-yellow/40 text-ink">
              <Sliders className="w-4 h-4 text-ink" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-ink font-mono">
                Blog Design System Studio
              </h3>
              <p className="text-[11px] text-fg-3">
                Live WYSIWYG styling &amp; sitewide typography
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-fg-3 hover:text-ink hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center border-b border-[var(--line-2)] px-4 bg-white text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('presets')}
            className={`flex items-center gap-1.5 px-3 py-2.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'presets'
                ? 'border-ink text-ink'
                : 'border-transparent text-fg-3 hover:text-ink'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Presets</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('typography')}
            className={`flex items-center gap-1.5 px-3 py-2.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'typography'
                ? 'border-ink text-ink'
                : 'border-transparent text-fg-3 hover:text-ink'
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            <span>Headings</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('prose')}
            className={`flex items-center gap-1.5 px-3 py-2.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'prose'
                ? 'border-ink text-ink'
                : 'border-transparent text-fg-3 hover:text-ink'
            }`}
          >
            <Layout className="w-3.5 h-3.5" />
            <span>Body &amp; Width</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('media')}
            className={`flex items-center gap-1.5 px-3 py-2.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'media'
                ? 'border-ink text-ink'
                : 'border-transparent text-fg-3 hover:text-ink'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Media</span>
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* 1. Presets Tab */}
          {activeTab === 'presets' && (
            <div className="space-y-3">
              <span className="text-2xs font-mono font-bold uppercase tracking-wider text-fg-3">
                1-Click Design System Styles
              </span>
              <div className="grid grid-cols-1 gap-2.5">
                {BLOG_DESIGN_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyPreset(preset.config)}
                    className="flex flex-col text-left p-3.5 rounded-xl border border-[var(--line-2)] hover:border-ink/60 bg-slate-50/60 hover:bg-white transition-all cursor-pointer shadow-3xs group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-ink text-xs group-hover:text-black">
                        {preset.name}
                      </span>
                      <span className="text-2xs text-fg-3 font-mono">Apply →</span>
                    </div>
                    <p className="text-[11px] text-fg-3 leading-relaxed">
                      {preset.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 2. Headings Tab */}
          {activeTab === 'typography' && (
            <div className="space-y-4">
              {/* H1 Headline */}
              <div className="rounded-xl border border-[var(--line-2)] p-3.5 space-y-2 bg-slate-50/40">
                <span className="font-mono font-bold text-ink uppercase tracking-wider text-2xs block">
                  Article Title (H1)
                </span>
                <div className="space-y-2">
                  <div>
                    <label className="text-fg-3 text-[11px] block mb-1">Font Size</label>
                    <select
                      value={config.h1Size}
                      onChange={(e) => onChangeConfig({ ...config, h1Size: e.target.value })}
                      className="w-full rounded-lg border border-[var(--line-2)] bg-white p-2 text-xs text-ink focus:border-yellow focus:outline-none"
                    >
                      <option value="text-[clamp(26px,2.8vw,36px)]">Compact (36px max)</option>
                      <option value="text-[clamp(30px,4vw,48px)]">Default (48px max)</option>
                      <option value="text-[clamp(34px,4.5vw,54px)]">Hero Large (54px max)</option>
                      <option value="text-[clamp(38px,5vw,62px)]">Massive Impact (62px max)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-fg-3 text-[11px] block mb-1">Font Weight</label>
                    <select
                      value={config.h1Weight}
                      onChange={(e) => onChangeConfig({ ...config, h1Weight: e.target.value })}
                      className="w-full rounded-lg border border-[var(--line-2)] bg-white p-2 text-xs text-ink focus:border-yellow focus:outline-none"
                    >
                      <option value="font-bold">Bold (700)</option>
                      <option value="font-extrabold">Extra Bold (800)</option>
                      <option value="font-black">Black (900)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* H2 Section Heading */}
              <div className="rounded-xl border border-[var(--line-2)] p-3.5 space-y-2 bg-slate-50/40">
                <span className="font-mono font-bold text-ink uppercase tracking-wider text-2xs block">
                  Section Headings (H2)
                </span>
                <div className="space-y-2">
                  <div>
                    <label className="text-fg-3 text-[11px] block mb-1">Font Size</label>
                    <select
                      value={config.h2Size}
                      onChange={(e) => onChangeConfig({ ...config, h2Size: e.target.value })}
                      className="w-full rounded-lg border border-[var(--line-2)] bg-white p-2 text-xs text-ink focus:border-yellow focus:outline-none"
                    >
                      <option value="text-[clamp(22px,2vw,28px)]">Compact (28px)</option>
                      <option value="text-[clamp(24px,2.4vw,32px)]">Standard (32px)</option>
                      <option value="text-[clamp(26px,2.6vw,36px)]">Large (36px)</option>
                      <option value="text-[clamp(30px,3vw,42px)]">Extra Large (42px)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-fg-3 text-[11px] block mb-1">Top &amp; Bottom Spacing</label>
                    <select
                      value={config.h2Spacing}
                      onChange={(e) => onChangeConfig({ ...config, h2Spacing: e.target.value })}
                      className="w-full rounded-lg border border-[var(--line-2)] bg-white p-2 text-xs text-ink focus:border-yellow focus:outline-none"
                    >
                      <option value="pt-2 pb-0.5">Compact (pt-2 pb-0.5)</option>
                      <option value="pt-4 pb-1">Default (pt-4 pb-1)</option>
                      <option value="pt-6 pb-2">Spacious (pt-6 pb-2)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* H3 Subheadings */}
              <div className="rounded-xl border border-[var(--line-2)] p-3.5 space-y-2 bg-slate-50/40">
                <span className="font-mono font-bold text-ink uppercase tracking-wider text-2xs block">
                  Subheadings (H3)
                </span>
                <div>
                  <label className="text-fg-3 text-[11px] block mb-1">Font Size</label>
                  <select
                    value={config.h3Size}
                    onChange={(e) => onChangeConfig({ ...config, h3Size: e.target.value })}
                    className="w-full rounded-lg border border-[var(--line-2)] bg-white p-2 text-xs text-ink focus:border-yellow focus:outline-none"
                  >
                    <option value="text-lg">Compact (18px)</option>
                    <option value="text-[clamp(19px,1.8vw,23px)]">Standard (23px)</option>
                    <option value="text-2xl">Large (24px)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* 3. Body Prose & Layout Tab */}
          {activeTab === 'prose' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[var(--line-2)] p-3.5 space-y-3 bg-slate-50/40">
                <span className="font-mono font-bold text-ink uppercase tracking-wider text-2xs block">
                  Body Typography &amp; Scale
                </span>

                <div>
                  <label className="text-fg-3 text-[11px] block mb-1">Body Text Font Size</label>
                  <select
                    value={config.bodySize}
                    onChange={(e) => onChangeConfig({ ...config, bodySize: e.target.value })}
                    className="w-full rounded-lg border border-[var(--line-2)] bg-white p-2 text-xs text-ink focus:border-yellow focus:outline-none"
                  >
                    <option value="text-[15px] sm:text-[16px]">Compact (15.5px)</option>
                    <option value="text-[16px] sm:text-[17.5px]">Standard (17px)</option>
                    <option value="text-[17.5px] sm:text-[18.5px]">Comfortable Longform (18.5px)</option>
                    <option value="text-lg sm:text-[19.5px]">Large Reading (19.5px)</option>
                  </select>
                </div>

                <div>
                  <label className="text-fg-3 text-[11px] block mb-1">Line Height (Leading)</label>
                  <select
                    value={config.bodyLineHeight}
                    onChange={(e) => onChangeConfig({ ...config, bodyLineHeight: e.target.value })}
                    className="w-full rounded-lg border border-[var(--line-2)] bg-white p-2 text-xs text-ink focus:border-yellow focus:outline-none"
                  >
                    <option value="leading-[1.6]">Snappy (1.6)</option>
                    <option value="leading-[1.7]">Balanced (1.7)</option>
                    <option value="leading-[1.75]">Default (1.75)</option>
                    <option value="leading-[1.85]">Spacious / Book (1.85)</option>
                  </select>
                </div>

                <div>
                  <label className="text-fg-3 text-[11px] block mb-1">Body Text Contrast Color</label>
                  <select
                    value={config.bodyColor}
                    onChange={(e) => onChangeConfig({ ...config, bodyColor: e.target.value })}
                    className="w-full rounded-lg border border-[var(--line-2)] bg-white p-2 text-xs text-ink focus:border-yellow focus:outline-none"
                  >
                    <option value="text-fg-2">Neutral Secondary (var(--fg-2))</option>
                    <option value="text-ink">Deep Ink High Contrast (var(--ink))</option>
                    <option value="text-slate-800">Slate Charcoal (#1e293b)</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--line-2)] p-3.5 space-y-3 bg-slate-50/40">
                <span className="font-mono font-bold text-ink uppercase tracking-wider text-2xs block">
                  Article Reading Column &amp; Spacing
                </span>

                <div>
                  <label className="text-fg-3 text-[11px] block mb-1">Max Column Width</label>
                  <select
                    value={config.proseMaxWidth}
                    onChange={(e) => onChangeConfig({ ...config, proseMaxWidth: e.target.value })}
                    className="w-full rounded-lg border border-[var(--line-2)] bg-white p-2 text-xs text-ink focus:border-yellow focus:outline-none"
                  >
                    <option value="max-w-2xl">Focused (672px max-w-2xl)</option>
                    <option value="max-w-3xl">Standard (768px max-w-3xl)</option>
                    <option value="max-w-4xl">Wide (896px max-w-4xl)</option>
                    <option value="max-w-none">Full Container Width</option>
                  </select>
                </div>

                <div>
                  <label className="text-fg-3 text-[11px] block mb-1">Paragraph Vertical Spacing</label>
                  <select
                    value={config.paragraphSpacing}
                    onChange={(e) => onChangeConfig({ ...config, paragraphSpacing: e.target.value })}
                    className="w-full rounded-lg border border-[var(--line-2)] bg-white p-2 text-xs text-ink focus:border-yellow focus:outline-none"
                  >
                    <option value="space-y-3.5">Compact (14px)</option>
                    <option value="space-y-4">Default (16px)</option>
                    <option value="space-y-5">Relaxed (20px)</option>
                    <option value="space-y-6">Spacious (24px)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* 4. Media & Component Details Tab */}
          {activeTab === 'media' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[var(--line-2)] p-3.5 space-y-3 bg-slate-50/40">
                <span className="font-mono font-bold text-ink uppercase tracking-wider text-2xs block">
                  Images &amp; Embedded Media
                </span>

                <div>
                  <label className="text-fg-3 text-[11px] block mb-1">Image Corner Radius</label>
                  <select
                    value={config.imageRadius}
                    onChange={(e) => onChangeConfig({ ...config, imageRadius: e.target.value })}
                    className="w-full rounded-lg border border-[var(--line-2)] bg-white p-2 text-xs text-ink focus:border-yellow focus:outline-none"
                  >
                    <option value="rounded-none">Sharp Corners (0px)</option>
                    <option value="rounded-xl">Subtle (12px rounded-xl)</option>
                    <option value="rounded-2xl">Modern Soft (16px rounded-2xl)</option>
                    <option value="rounded-3xl">Playful Pill (24px rounded-3xl)</option>
                  </select>
                </div>

                <div>
                  <label className="text-fg-3 text-[11px] block mb-1">Image Shadow</label>
                  <select
                    value={config.imageShadow}
                    onChange={(e) => onChangeConfig({ ...config, imageShadow: e.target.value })}
                    className="w-full rounded-lg border border-[var(--line-2)] bg-white p-2 text-xs text-ink focus:border-yellow focus:outline-none"
                  >
                    <option value="shadow-none">Frameless Flat (None)</option>
                    <option value="shadow-xs">Subtle (shadow-xs)</option>
                    <option value="shadow-sm">Soft Floating (shadow-sm)</option>
                    <option value="shadow-md">Elevated (shadow-md)</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--line-2)] p-3.5 space-y-3 bg-slate-50/40">
                <span className="font-mono font-bold text-ink uppercase tracking-wider text-2xs block">
                  Accent Highlights &amp; Bullet Points
                </span>

                <div>
                  <label className="text-fg-3 text-[11px] block mb-1">Quote Accent Border</label>
                  <select
                    value={config.quoteBorderColor}
                    onChange={(e) => onChangeConfig({ ...config, quoteBorderColor: e.target.value })}
                    className="w-full rounded-lg border border-[var(--line-2)] bg-white p-2 text-xs text-ink focus:border-yellow focus:outline-none"
                  >
                    <option value="border-yellow">Brand Electric Yellow (var(--yellow))</option>
                    <option value="border-ink">Deep Navy Ink (var(--ink))</option>
                    <option value="border-blue-link">Vibrant Blue (var(--blue-link))</option>
                  </select>
                </div>

                <div>
                  <label className="text-fg-3 text-[11px] block mb-1">List Bullet Dot Color</label>
                  <select
                    value={config.bulletDotColor}
                    onChange={(e) => onChangeConfig({ ...config, bulletDotColor: e.target.value })}
                    className="w-full rounded-lg border border-[var(--line-2)] bg-white p-2 text-xs text-ink focus:border-yellow focus:outline-none"
                  >
                    <option value="bg-ink">Deep Ink Dot (bg-ink)</option>
                    <option value="bg-yellow">Brand Yellow Dot (bg-yellow)</option>
                    <option value="bg-blue-link">Blue Dot (bg-blue-link)</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Actions Footer */}
        <div className="flex items-center justify-between p-4 border-t border-[var(--line-2)] bg-slate-50/90 gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs font-semibold text-fg-2 hover:text-ink hover:bg-slate-100 transition-colors cursor-pointer shadow-3xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveSitewide}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-yellow border border-yellow text-xs font-bold text-ink hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer shadow-3xs"
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>Save Sitewide Defaults</span>
          </button>
        </div>
      </div>
    </div>
  )
}
