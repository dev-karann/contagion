'use client'

import React from 'react'
import { CookieConsentSetting } from '../types'
import { FileText, Type, MousePointerClick, Link as LinkIcon } from 'lucide-react'

interface ContentTabProps {
  settings: CookieConsentSetting
  onChange: (patch: Partial<CookieConsentSetting>) => void
}

export function ContentTab({ settings, onChange }: ContentTabProps) {
  return (
    <div className="space-y-6 font-sans">
      {/* 1. Header & Description */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-3xs space-y-4">
        <div className="flex items-center gap-2">
          <Type className="w-4 h-4 text-[var(--ink)]" />
          <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--ink)]">
            Header &amp; Consent Notice
          </h4>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold mb-1.5">
              Banner Title
            </label>
            <input
              type="text"
              value={settings.title}
              onChange={(e) => onChange({ title: e.target.value })}
              placeholder="We respect your privacy"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)]/40 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors focus:bg-white focus:border-[var(--yellow)] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold mb-1.5">
              Notice Description
            </label>
            <textarea
              rows={3}
              value={settings.description}
              onChange={(e) => onChange({ description: e.target.value })}
              placeholder="Explain how cookies and local storage tokens are used on your website..."
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)]/40 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors focus:bg-white focus:border-[var(--yellow)] focus:outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold mb-1.5">
                Privacy Policy URL
              </label>
              <div className="relative">
                <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--dim)] pointer-events-none" />
                <input
                  type="text"
                  value={settings.privacyPolicyUrl}
                  onChange={(e) => onChange({ privacyPolicyUrl: e.target.value })}
                  placeholder="/privacy"
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)]/40 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors focus:bg-white focus:border-[var(--yellow)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold mb-1.5">
                Privacy Policy Link Text
              </label>
              <input
                type="text"
                value={settings.privacyPolicyLabel || 'Privacy Policy'}
                onChange={(e) => onChange({ privacyPolicyLabel: e.target.value })}
                placeholder="Privacy Policy"
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)]/40 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors focus:bg-white focus:border-[var(--yellow)] focus:outline-none"
              />
            </div>
          </div>
          <p className="text-3xs text-[var(--fg-3)]">
            Visitors can click this link in the notice to read your policy in a new browser tab.
          </p>
        </div>
      </div>

      {/* 2. Interactive Action Buttons / CTAs */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-3xs space-y-4">
        <div className="flex items-center gap-2">
          <MousePointerClick className="w-4 h-4 text-[var(--ink)]" />
          <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--ink)]">
            Action Button Labels
          </h4>
        </div>
        <p className="text-xs text-[var(--fg-3)]">
          Customize the microcopy for visitor interaction buttons across both simple and expanded category drawers.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold mb-1.5">
              Continue Button Label (Simple Mode)
            </label>
            <input
              type="text"
              value={settings.continueButtonLabel || 'Continue →'}
              onChange={(e) => onChange({ continueButtonLabel: e.target.value })}
              placeholder="Continue →"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)]/40 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors focus:bg-white focus:border-[var(--yellow)] focus:outline-none"
            />
            <span className="block mt-1 font-mono text-4xs text-[var(--dim)]">Primary action button in Simple Notice mode</span>
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold mb-1.5">
              Accept All Button (Granular Mode)
            </label>
            <input
              type="text"
              value={settings.acceptAllLabel}
              onChange={(e) => onChange({ acceptAllLabel: e.target.value })}
              placeholder="Accept All"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)]/40 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors focus:bg-white focus:border-[var(--yellow)] focus:outline-none"
            />
            <span className="block mt-1 font-mono text-4xs text-[var(--dim)]">Primary action in Granular GDPR mode</span>
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold mb-1.5">
              Reject / Essential Only Button
            </label>
            <input
              type="text"
              value={settings.rejectLabel}
              onChange={(e) => onChange({ rejectLabel: e.target.value })}
              placeholder="Essential Only"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)]/40 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors focus:bg-white focus:border-[var(--yellow)] focus:outline-none"
            />
            <span className="block mt-1 font-mono text-4xs text-[var(--dim)]">Rejects optional categories</span>
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold mb-1.5">
              Customize Button
            </label>
            <input
              type="text"
              value={settings.customizeLabel}
              onChange={(e) => onChange({ customizeLabel: e.target.value })}
              placeholder="Customize"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)]/40 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors focus:bg-white focus:border-[var(--yellow)] focus:outline-none"
            />
            <span className="block mt-1 font-mono text-4xs text-[var(--dim)]">Opens category preferences drawer</span>
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold mb-1.5">
              Save Preferences Button
            </label>
            <input
              type="text"
              value={settings.saveLabel}
              onChange={(e) => onChange({ saveLabel: e.target.value })}
              placeholder="Save Preferences"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)]/40 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors focus:bg-white focus:border-[var(--yellow)] focus:outline-none"
            />
            <span className="block mt-1 font-mono text-4xs text-[var(--dim)]">Saves customized category toggles</span>
          </div>
        </div>
      </div>
    </div>
  )
}
