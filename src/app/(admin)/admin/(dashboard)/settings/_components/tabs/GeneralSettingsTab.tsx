'use client'

import React from 'react'
import Link from 'next/link'
import {
  Globe,
  Building2,
  ShieldCheck,
  Video,
  ExternalLink,
  Image as ImageIcon,
} from 'lucide-react'
import { CampusSettingsFormData } from '../types'
import { TITLE_SEPARATORS } from '@/lib/seo/titleResolver'
import { getGoogleMapsEmbedUrl } from '@/utilities/mapUtils'
import { getSiteBaseUrl } from '@/lib/seo/siteUrl'

interface GeneralSettingsTabProps {
  formData: CampusSettingsFormData
  setFormData: React.Dispatch<React.SetStateAction<CampusSettingsFormData>>
  isEditMode: boolean
  siteBaseUrl: string
  setSiteBaseUrl: (val: string) => void
  setMediaPickerTarget: (target: 'siteLogo' | 'faviconUrl' | null) => void
  handleResetMedia: (target: 'siteLogo' | 'faviconUrl', defaultUrl: string) => void
}

export function GeneralSettingsTab({
  formData,
  setFormData,
  isEditMode,
  siteBaseUrl,
  setSiteBaseUrl,
  setMediaPickerTarget,
  handleResetMedia,
}: GeneralSettingsTabProps) {
  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Site Identity & Global Variables Card */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-[var(--ink)]" />
            <h2 className="text-sm font-bold text-[var(--ink)]">Site Identity &amp; Global Variables</h2>
          </div>
          <span className="text-[11px] font-mono text-[var(--fg-3)]">
            Unified with SEO, Titles &amp; Emails
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Legal Name */}
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Institute / Site Name
            </label>
            <input
              type="text"
              disabled={!isEditMode}
              value={formData.instituteLegalName}
              onChange={(e) => setFormData({ ...formData, instituteLegalName: e.target.value })}
              placeholder="Contagion"
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
            <span className="text-[11px] text-[var(--dim)] mt-1 block">Global token: <code className="font-mono">&#123;&#123;site_name&#125;&#125;</code></span>
          </div>

          {/* Tagline */}
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Brand Tagline
            </label>
            <input
              type="text"
              disabled={!isEditMode}
              value={formData.tagline}
              onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
              placeholder="AI Product Design &amp; Agentic AI Institute"
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
            <span className="text-[11px] text-[var(--dim)] mt-1 block">Global token: <code className="font-mono">&#123;&#123;tagline&#125;&#125;</code></span>
          </div>

          {/* Title Separator */}
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Title Separator
            </label>
            <div className="flex items-center gap-1.5">
              {TITLE_SEPARATORS.map((sep) => (
                <button
                  key={sep}
                  type="button"
                  disabled={!isEditMode}
                  onClick={() => setFormData({ ...formData, titleSeparator: sep })}
                  className={`w-9 h-9 rounded-xl text-xs font-mono font-bold flex items-center justify-center border transition-all ${
                    formData.titleSeparator === sep
                      ? 'bg-[var(--yellow)] border-yellow text-ink shadow-2xs'
                      : 'bg-slate-50 border-[var(--line-2)] text-[var(--fg-2)] hover:border-ink hover:text-ink disabled:opacity-60'
                  }`}
                >
                  {sep}
                </button>
              ))}
              <input
                type="text"
                maxLength={3}
                disabled={!isEditMode}
                value={formData.titleSeparator}
                onChange={(e) => setFormData({ ...formData, titleSeparator: e.target.value })}
                className="w-12 h-9 text-xs text-center font-mono py-1 px-1 rounded-xl border border-[var(--line-2)] bg-white text-ink disabled:bg-[var(--canvas-subtle)]"
                title="Custom separator"
              />
            </div>
            <span className="text-[11px] text-[var(--dim)] mt-1 block">Global token: <code className="font-mono">&#123;&#123;separator&#125;&#125;</code></span>
          </div>

          {/* Primary Site URL / Base Domain */}
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Site Base URL
            </label>
            <input
              type="url"
              disabled={!isEditMode}
              value={siteBaseUrl}
              onChange={(e) => setSiteBaseUrl(e.target.value)}
              placeholder={getSiteBaseUrl()}
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
            <span className="text-[11px] text-[var(--dim)] mt-1 block">
              Global token: <code className="font-mono">&#123;&#123;site_url&#125;&#125;</code> · <Link href="/admin/seo/global" className="text-blue-link hover:underline">SEO domain</Link>
            </span>
          </div>
        </div>

        {/* Brand Visual Assets with Media Library Integration */}
        <div className="pt-4 border-t border-[var(--line-2)]">
          <div className="flex items-center justify-between mb-3">
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
              Brand Visual Assets (Always-On Media Library)
            </label>
            <span className="text-[11px] text-[var(--dim)]">
              Click any asset card or button to choose/upload from R2 Media Library
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Site Logo */}
            <div className="p-4 rounded-xl border border-[var(--line-2)] bg-slate-50 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-ink block">Primary Site Logo</span>
                  <span className="text-[11px] text-[var(--fg-3)]">Header, footer, email blasts, and certificates</span>
                </div>
                <span className="text-[10px] font-mono bg-white border border-[var(--line-2)] px-2 py-0.5 rounded text-[var(--dim)]">PNG / SVG</span>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-1">
                <div
                  onClick={() => setMediaPickerTarget('siteLogo')}
                  className="group relative w-36 h-16 rounded-xl bg-white border border-[var(--line-2)] flex items-center justify-center p-2.5 shrink-0 overflow-hidden shadow-2xs cursor-pointer hover:border-ink transition-all"
                  title="Click to select or upload new logo"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={formData.siteLogo || '/email-assets/logo-navy.png'}
                    alt="Site Logo"
                    className="max-h-full max-w-full object-contain transition-transform group-hover:scale-105"
                    onError={(e) => {
                      ;(e.target as HTMLImageElement).src = '/email-assets/logo-navy.png'
                    }}
                  />
                  <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-[11px] font-semibold gap-1">
                    <ImageIcon className="w-3.5 h-3.5 text-[var(--yellow)]" />
                    <span>Change</span>
                  </div>
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMediaPickerTarget('siteLogo')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-black transition-colors shadow-2xs cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-[var(--yellow)]" />
                      <span>Change / Upload</span>
                    </button>
                    {formData.siteLogo !== '/email-assets/logo-navy.png' && (
                      <button
                        type="button"
                        onClick={() => handleResetMedia('siteLogo', '/email-assets/logo-navy.png')}
                        className="px-2.5 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--dim)] hover:text-ink cursor-pointer transition-colors"
                        title="Reset to default logo"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--dim)] truncate font-mono">
                    {formData.siteLogo}
                  </p>
                </div>
              </div>
            </div>

            {/* Favicon */}
            <div className="p-4 rounded-xl border border-[var(--line-2)] bg-slate-50 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-ink block">Browser Favicon</span>
                  <span className="text-[11px] text-[var(--fg-3)]">Browser tab icon, mobile bookmarks, and PWA icon</span>
                </div>
                <span className="text-[10px] font-mono bg-white border border-[var(--line-2)] px-2 py-0.5 rounded text-[var(--dim)]">Square Icon</span>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-1">
                <div
                  onClick={() => setMediaPickerTarget('faviconUrl')}
                  className="group relative w-16 h-16 rounded-xl bg-white border border-[var(--line-2)] flex items-center justify-center p-2.5 shrink-0 overflow-hidden shadow-2xs cursor-pointer hover:border-ink transition-all"
                  title="Click to select or upload new favicon"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={formData.faviconUrl || '/studio-incubator-favicon.jpg'}
                    alt="Favicon"
                    className="w-8 h-8 rounded-md object-contain transition-transform group-hover:scale-105"
                    onError={(e) => {
                      ;(e.target as HTMLImageElement).src = '/studio-incubator-favicon.jpg'
                    }}
                  />
                  <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-[10px] font-semibold gap-0.5">
                    <span>Change</span>
                  </div>
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMediaPickerTarget('faviconUrl')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-black transition-colors shadow-2xs cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-[var(--yellow)]" />
                      <span>Change / Upload</span>
                    </button>
                    {formData.faviconUrl !== '/studio-incubator-favicon.jpg' && (
                      <button
                        type="button"
                        onClick={() => handleResetMedia('faviconUrl', '/studio-incubator-favicon.jpg')}
                        className="px-2.5 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--dim)] hover:text-ink cursor-pointer transition-colors"
                        title="Reset to default favicon"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--dim)] truncate font-mono">
                    {formData.faviconUrl}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Institute Coordinates */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-[var(--line-2)]">
          <Building2 className="w-4 h-4 text-[var(--ink)]" />
          <h2 className="text-sm font-bold text-[var(--ink)]">Legal Identity &amp; Location</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Institute Legal Name
            </label>
            <input
              type="text"
              disabled={!isEditMode}
              value={formData.instituteLegalName}
              onChange={(e) => setFormData({ ...formData, instituteLegalName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Admissions Support Email
            </label>
            <input
              type="email"
              disabled={!isEditMode}
              value={formData.supportEmail}
              onChange={(e) => setFormData({ ...formData, supportEmail: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Desk Contact Phone
            </label>
            <input
              type="text"
              disabled={!isEditMode}
              value={formData.deskPhone}
              onChange={(e) => setFormData({ ...formData, deskPhone: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              WhatsApp Support Phone
            </label>
            <input
              type="text"
              disabled={!isEditMode}
              value={formData.whatsappPhone}
              onChange={(e) => setFormData({ ...formData, whatsappPhone: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
          </div>

          <div className="md:col-span-2 grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
            {/* Left Column (2/3): Stacked Maps URL & Physical Address Fields */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              <div>
                <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                  Google Maps Location / Search URL or Embed Code
                </label>
                <input
                  type="text"
                  disabled={!isEditMode}
                  value={formData.googleMapsUrl}
                  onChange={(e) => setFormData({ ...formData, googleMapsUrl: e.target.value })}
                  placeholder="https://www.google.com/maps/search/?api=1&query=... or paste embed <iframe>"
                  className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
                />
                <p className="text-[11px] text-[var(--fg-3)] mt-1.5">
                  Paste a Google Maps share link, search URL, or full &lt;iframe&gt; embed code. Powers the live interactive map on the contact page and directions links across the site.
                </p>
              </div>

              <div>
                <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
                  Campus Address &amp; Physical Coordinates
                </label>
                <textarea
                  rows={3}
                  disabled={!isEditMode}
                  value={formData.campusLocation}
                  onChange={(e) => setFormData({ ...formData, campusLocation: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
                />
              </div>
            </div>

            {/* Right Column (1/3): Live Interactive Map Preview */}
            <div className="lg:col-span-1 flex flex-col">
              <div className="flex-1 flex flex-col rounded-xl overflow-hidden border border-[var(--line-2)] shadow-sm bg-slate-50 min-h-[200px]">
                <div className="px-3.5 py-2 bg-slate-100/90 border-b border-[var(--line-2)] flex items-center justify-between text-2xs font-mono uppercase text-[var(--fg-3)] shrink-0">
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Live Map Preview
                  </span>
                  {formData.googleMapsUrl && (
                    <a
                      href={formData.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--ink)] hover:text-blue-link underline lowercase font-sans text-xs flex items-center gap-1"
                    >
                      <span>open original link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                <div className="relative flex-1 w-full bg-slate-200 min-h-[160px]">
                  {formData.googleMapsUrl ? (
                    <iframe
                      src={getGoogleMapsEmbedUrl(formData.googleMapsUrl, formData.campusLocation)}
                      className="absolute inset-0 h-full w-full border-0"
                      loading="lazy"
                      allowFullScreen={false}
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Live Settings Map Preview"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-xs text-[var(--fg-3)]">
                      Enter a Google Maps URL to preview map
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Enquiries Operating Hours
            </label>
            <input
              type="text"
              disabled={!isEditMode}
              value={formData.enquiriesHours}
              onChange={(e) => setFormData({ ...formData, enquiriesHours: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Studio Working Hours
            </label>
            <input
              type="text"
              disabled={!isEditMode}
              value={formData.studioHours}
              onChange={(e) => setFormData({ ...formData, studioHours: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Landmark &amp; Station Transit Guidance
            </label>
            <input
              type="text"
              disabled={!isEditMode}
              value={formData.landmarkNotice}
              onChange={(e) => setFormData({ ...formData, landmarkNotice: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
          </div>
        </div>
      </div>

      {/* Legal Policies & Social Links */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-[var(--line-2)]">
          <ShieldCheck className="w-4 h-4 text-[var(--ink)]" />
          <h2 className="text-sm font-bold text-[var(--ink)]">Legal Policies &amp; Social Profiles</h2>
        </div>
        <p className="text-2xs text-[var(--fg-3)]">
          Used in the website footer, form footnotes, consent checkboxes, email templates, and automated notifications.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Privacy Policy URL
            </label>
            <input
              type="text"
              disabled={!isEditMode}
              value={formData.privacyUrl}
              onChange={(e) => setFormData({ ...formData, privacyUrl: e.target.value })}
              placeholder="/privacy"
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Terms &amp; Conditions URL
            </label>
            <input
              type="text"
              disabled={!isEditMode}
              value={formData.termsUrl}
              onChange={(e) => setFormData({ ...formData, termsUrl: e.target.value })}
              placeholder="/terms"
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              LinkedIn Profile URL
            </label>
            <input
              type="url"
              disabled={!isEditMode}
              value={formData.linkedinUrl}
              onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
              placeholder="https://in.linkedin.com/company/..."
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Instagram Profile URL
            </label>
            <input
              type="url"
              disabled={!isEditMode}
              value={formData.instagramUrl}
              onChange={(e) => setFormData({ ...formData, instagramUrl: e.target.value })}
              placeholder="https://www.instagram.com/..."
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Facebook Page URL
            </label>
            <input
              type="url"
              disabled={!isEditMode}
              value={formData.facebookUrl}
              onChange={(e) => setFormData({ ...formData, facebookUrl: e.target.value })}
              placeholder="https://www.facebook.com/..."
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              YouTube Channel URL (Optional)
            </label>
            <input
              type="url"
              disabled={!isEditMode}
              value={formData.youtubeUrl}
              onChange={(e) => setFormData({ ...formData, youtubeUrl: e.target.value })}
              placeholder="https://www.youtube.com/@..."
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              X / Twitter URL (Optional)
            </label>
            <input
              type="url"
              disabled={!isEditMode}
              value={formData.twitterUrl}
              onChange={(e) => setFormData({ ...formData, twitterUrl: e.target.value })}
              placeholder="https://x.com/..."
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
