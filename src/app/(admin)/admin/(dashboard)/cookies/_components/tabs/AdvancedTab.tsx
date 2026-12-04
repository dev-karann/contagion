'use client'

import React from 'react'
import { CookieConsentSetting } from '../types'
import { Code, Sparkles, Terminal, Activity, HelpCircle } from 'lucide-react'

interface AdvancedTabProps {
  settings: CookieConsentSetting
  onChange: (patch: Partial<CookieConsentSetting>) => void
}

export function AdvancedTab({ settings, onChange }: AdvancedTabProps) {
  return (
    <div className="space-y-6 font-sans">
      {/* 1. Persistent Reopen Badge Trigger */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-3xs space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--ink)]">
              Floating "Cookie Settings" Reopen Badge
            </h4>
            <p className="text-xs text-[var(--fg-3)]">
              Displays a discrete floating pill on the page edge allowing visitors to reopen and change consent anytime.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onChange({ showReopenBadge: !settings.showReopenBadge })}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              settings.showReopenBadge ? 'bg-[var(--ink)]' : 'bg-slate-300'
            }`}
            role="switch"
            aria-checked={settings.showReopenBadge}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[var(--yellow)] shadow-lg ring-0 transition duration-200 ease-in-out ${
                settings.showReopenBadge ? 'translate-x-5' : 'translate-x-0 bg-white'
              }`}
            />
          </button>
        </div>

        {settings.showReopenBadge && (
          <div className="pt-3 border-t border-[var(--line-2)] grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label
              onClick={() => onChange({ badgePosition: 'bottom_left' })}
              className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between ${
                settings.badgePosition === 'bottom_left'
                  ? 'border-[var(--yellow)] bg-amber-50/40 ring-1 ring-[var(--yellow)]'
                  : 'border-[var(--line-2)] hover:bg-slate-50'
              }`}
            >
              <div>
                <span className="text-xs font-bold text-[var(--ink)] block">Bottom Left</span>
                <span className="text-3xs text-[var(--fg-3)]">Opposite the SIA Chat Launcher</span>
              </div>
              <span className="font-mono text-2xs font-semibold px-2 py-0.5 rounded-full bg-[var(--canvas-subtle)] text-[var(--dim)]">
                Default
              </span>
            </label>

            <label
              onClick={() => onChange({ badgePosition: 'bottom_right' })}
              className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between ${
                settings.badgePosition === 'bottom_right'
                  ? 'border-[var(--yellow)] bg-amber-50/40 ring-1 ring-[var(--yellow)]'
                  : 'border-[var(--line-2)] hover:bg-slate-50'
              }`}
            >
              <div>
                <span className="text-xs font-bold text-[var(--ink)] block">Bottom Right</span>
                <span className="text-3xs text-[var(--fg-3)]">Anchored near footer corner</span>
              </div>
            </label>
          </div>
        )}
      </div>

      {/* 2. Custom CSS Overrides */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-3xs space-y-3">
        <div className="flex items-center gap-2">
          <Code className="w-4 h-4 text-[var(--ink)]" />
          <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--ink)]">
            Custom CSS Overrides
          </h4>
        </div>
        <p className="text-xs text-[var(--fg-3)]">
          Inject optional custom CSS scoped to <code className="font-mono text-3xs bg-slate-100 px-1 py-0.5 rounded">#si-cookie-consent</code> banner or drawer.
        </p>

        <textarea
          rows={4}
          value={settings.customCss || ''}
          onChange={(e) => onChange({ customCss: e.target.value })}
          placeholder={`#si-cookie-consent {
  /* custom rules */
}`}
          className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)]/40 font-mono text-2xs text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors focus:bg-white focus:border-[var(--yellow)] focus:outline-none"
        />
      </div>

      {/* 3. Developer & Google Tag Manager Documentation */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 text-white space-y-3.5">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[var(--yellow)]" />
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--yellow)]">
            GTM &amp; Runtime Event Contracts
          </span>
        </div>

        <p className="text-2xs text-slate-300 leading-relaxed">
          The cookie consent runtime automatically synchronizes decisions with <code className="text-[var(--yellow)] font-mono">window.dataLayer</code> and dispatches a CustomEvent for instant script gating.
        </p>

        <div className="space-y-2 pt-1 font-mono text-3xs">
          <div className="p-3 rounded-lg bg-black/40 border border-white/10 overflow-x-auto text-slate-300">
            <span className="text-emerald-400">// GTM dataLayer event pushed on save or consent change</span>
            <br />
            {`window.dataLayer.push({`}
            <br />
            &nbsp;&nbsp;event: <span className="text-[var(--yellow)]">'cookie_consent_update'</span>,
            <br />
            &nbsp;&nbsp;consent_necessary: <span className="text-cyan-400">true</span>,
            <br />
            &nbsp;&nbsp;consent_analytics: <span className="text-cyan-400">boolean</span>,
            <br />
            &nbsp;&nbsp;consent_functional: <span className="text-cyan-400">boolean</span>,
            <br />
            &nbsp;&nbsp;consent_marketing: <span className="text-cyan-400">boolean</span>
            <br />
            {`})`}
          </div>

          <div className="p-3 rounded-lg bg-black/40 border border-white/10 overflow-x-auto text-slate-300">
            <span className="text-emerald-400">// Programmatically re-open the preferences modal from any button (e.g. Footer)</span>
            <br />
            {`window.dispatchEvent(new CustomEvent('si:open-cookie-settings'))`}
          </div>
        </div>
      </div>
    </div>
  )
}
