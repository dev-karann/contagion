'use client'

import React from 'react'
import {
  Send,
  ArrowRight,
  SlidersHorizontal,
  ChevronUp,
  ChevronDown,
  Sparkles,
  CheckCircle2,
  Check,
} from 'lucide-react'

interface SubmitConfigCardProps {
  submitButtonText: string
  setSubmitButtonText: (val: string) => void
  isSubmitSettingsOpen: boolean
  setIsSubmitSettingsOpen: (val: boolean) => void
  submitActionType: 'card' | 'inline' | 'redirect' | 'custom_html'
  setSubmitActionType: (val: 'card' | 'inline' | 'redirect' | 'custom_html') => void
  successTitle: string
  setSuccessTitle: (val: string) => void
  successDescription: string
  setSuccessDescription: (val: string) => void
  successIconStyle: 'yellow_circle' | 'yellow_dot' | 'emerald_check'
  setSuccessIconStyle: (val: 'yellow_circle' | 'yellow_dot' | 'emerald_check') => void
  primaryButtonLabel: string
  setPrimaryButtonLabel: (val: string) => void
  primaryButtonUrl: string
  setPrimaryButtonUrl: (val: string) => void
  secondaryButtonLabel: string
  setSecondaryButtonLabel: (val: string) => void
  secondaryButtonUrl: string
  setSecondaryButtonUrl: (val: string) => void
  allowReset: boolean
  setAllowReset: (val: boolean) => void
  footnoteHtml: string
  setFootnoteHtml: (val: string) => void
  inlineMessage: string
  setInlineMessage: (val: string) => void
  redirectUrl: string
  setRedirectUrl: (val: string) => void
  customHtml: string
  setCustomHtml: (val: string) => void
  interpolateFootnotePreview: (text?: string) => string
}

export function SubmitConfigCard({
  submitButtonText,
  setSubmitButtonText,
  isSubmitSettingsOpen,
  setIsSubmitSettingsOpen,
  submitActionType,
  setSubmitActionType,
  successTitle,
  setSuccessTitle,
  successDescription,
  setSuccessDescription,
  successIconStyle,
  setSuccessIconStyle,
  primaryButtonLabel,
  setPrimaryButtonLabel,
  primaryButtonUrl,
  setPrimaryButtonUrl,
  secondaryButtonLabel,
  setSecondaryButtonLabel,
  secondaryButtonUrl,
  setSecondaryButtonUrl,
  allowReset,
  setAllowReset,
  footnoteHtml,
  setFootnoteHtml,
  inlineMessage,
  setInlineMessage,
  redirectUrl,
  setRedirectUrl,
  customHtml,
  setCustomHtml,
  interpolateFootnotePreview,
}: SubmitConfigCardProps) {
  return (
    <div
      id="form-submit-action-card"
      className={`p-3 sm:p-4 rounded-xl border transition-all mt-3 ${
        isSubmitSettingsOpen
          ? 'border-[var(--ink)] bg-slate-50/80 shadow-md ring-1 ring-[var(--ink)]/20'
          : 'border-[var(--line-2)] bg-gradient-to-r from-white via-slate-50/50 to-white hover:border-slate-300 shadow-2xs'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {/* Left Icon Gutter */}
        <div className="w-8 sm:w-9 shrink-0 flex flex-col items-center justify-center pt-1 text-[var(--dim)] select-none">
          <div className="w-7 h-7 rounded-xl bg-[var(--yellow)] text-[var(--ink)] flex items-center justify-center shadow-2xs">
            <Send className="w-3.5 h-3.5 stroke-[2.2]" />
          </div>
          <span className="text-[9px] font-mono font-bold text-[var(--dim)] mt-1">
            END
          </span>
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0 space-y-2">
          {/* Row 1: Action Title & Pinned Pill */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs text-[var(--ink)]">
                Primary Form Submit Action
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-[var(--ink)] border border-slate-200">
                Non-deletable · Terminal Action
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[var(--dim)]">
              <span>Success Action:</span>
              <span className="font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                {submitActionType === 'card'
                  ? 'Success Screen (Card)'
                  : submitActionType === 'inline'
                    ? 'Inline Message'
                    : submitActionType === 'redirect'
                      ? 'Redirect URL'
                      : 'Custom HTML'}
              </span>
            </div>
          </div>

          {/* Row 2: Editable Button Text & Action Settings Trigger */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {/* Button Text Input */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center h-9 px-3 rounded-xl border border-[var(--line-2)] bg-white focus-within:border-[var(--yellow)] shadow-2xs">
                <span className="text-[10.5px] font-mono font-bold text-[var(--dim)] mr-2 select-none">
                  Label:
                </span>
                <input
                  type="text"
                  value={submitButtonText}
                  onChange={(e) => setSubmitButtonText(e.target.value)}
                  placeholder="e.g. Request access, Send message, Submit Application"
                  className="w-full bg-transparent text-xs font-bold text-[var(--ink)] outline-none"
                  title="Form Submit Button Text (Editable)"
                />
              </div>
            </div>

            {/* Live Miniature Button Preview */}
            <div className="shrink-0 flex items-center">
              <div className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-[var(--yellow)] text-[var(--ink)] font-bold text-xs shadow-2xs select-none">
                <span>{submitButtonText || 'Submit'}</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
              </div>
            </div>

            {/* Post-Submission Settings Drawer Toggle */}
            <button
              type="button"
              onClick={() => setIsSubmitSettingsOpen(!isSubmitSettingsOpen)}
              className={`px-3 py-2 rounded-xl transition-all cursor-pointer shrink-0 flex items-center gap-1.5 text-xs font-semibold ${
                isSubmitSettingsOpen
                  ? 'bg-[var(--ink)] text-white shadow-xs'
                  : 'text-[var(--ink)] hover:bg-slate-100 border border-[var(--line-2)] bg-white'
              }`}
              title="Configure post-submission success action and message"
            >
              <SlidersHorizontal className={`w-3.5 h-3.5 ${isSubmitSettingsOpen ? 'text-[var(--yellow)]' : 'text-blue-600'}`} />
              <span>Success Action</span>
              {isSubmitSettingsOpen ? (
                <ChevronUp className="w-3 h-3 ml-0.5 text-white" />
              ) : (
                <ChevronDown className="w-3 h-3 ml-0.5 text-[var(--dim)]" />
              )}
            </button>
          </div>

          {/* Expanded Post-Submission Action Settings Drawer */}
          {isSubmitSettingsOpen && (
            <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-4 mt-2 animate-in fade-in duration-150 shadow-2xs">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                <div>
                  <span className="font-bold text-xs text-[var(--ink)] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    <span>Post-Submission Success Action</span>
                  </span>
                  <p className="text-[11px] text-[var(--fg-2)] mt-0.5">
                    Choose what happens when visitors successfully submit this form.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSubmitSettingsOpen(false)}
                  className="text-xs text-[var(--dim)] hover:text-[var(--ink)] font-medium cursor-pointer"
                >
                  Close
                </button>
              </div>

              {/* Action Type Tabs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setSubmitActionType('card')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    submitActionType === 'card'
                      ? 'border-[var(--ink)] bg-blue-50/50 ring-2 ring-[var(--ink)]/20 shadow-2xs'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[var(--ink)]">
                      Success Screen Card
                    </span>
                    {submitActionType === 'card' && (
                      <span className="w-2 h-2 rounded-full bg-blue-600" />
                    )}
                  </div>
                  <span className="text-[10.5px] text-[var(--dim)] mt-1 block">
                    Replaces form with custom verification or thank-you card
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSubmitActionType('inline')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    submitActionType === 'inline'
                      ? 'border-[var(--ink)] bg-blue-50/50 ring-2 ring-[var(--ink)]/20 shadow-2xs'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[var(--ink)]">
                      Inline Message
                    </span>
                    {submitActionType === 'inline' && (
                      <span className="w-2 h-2 rounded-full bg-blue-600" />
                    )}
                  </div>
                  <span className="text-[10.5px] text-[var(--dim)] mt-1 block">
                    Keeps form visible and displays confirmation banner below button
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSubmitActionType('redirect')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    submitActionType === 'redirect'
                      ? 'border-[var(--ink)] bg-blue-50/50 ring-2 ring-[var(--ink)]/20 shadow-2xs'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[var(--ink)]">
                      Redirect to Page
                    </span>
                    {submitActionType === 'redirect' && (
                      <span className="w-2 h-2 rounded-full bg-blue-600" />
                    )}
                  </div>
                  <span className="text-[10.5px] text-[var(--dim)] mt-1 block">
                    Instantly redirects visitor to another internal page or custom URL
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSubmitActionType('custom_html')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    submitActionType === 'custom_html'
                      ? 'border-[var(--ink)] bg-blue-50/50 ring-2 ring-[var(--ink)]/20 shadow-2xs'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[var(--ink)]">
                      Custom HTML Embed
                    </span>
                    {submitActionType === 'custom_html' && (
                      <span className="w-2 h-2 rounded-full bg-blue-600" />
                    )}
                  </div>
                  <span className="text-[10.5px] text-[var(--dim)] mt-1 block">
                    Render raw custom HTML, styled badge, or embed code on submission
                  </span>
                </button>
              </div>

              {/* Form Fields for Card Mode */}
              {submitActionType === 'card' && (
                <div className="space-y-3.5 pt-1">
                  {/* Icon Style Selector */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono text-[var(--dim)] block">
                      Header Badge / Icon Style
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setSuccessIconStyle('yellow_circle')}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                          successIconStyle === 'yellow_circle'
                            ? 'border-[var(--ink)] bg-[var(--yellow)]/30 text-[var(--ink)] font-bold'
                            : 'border-slate-200 bg-white hover:bg-slate-50 text-[var(--fg-2)]'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full bg-[var(--yellow)] text-[var(--ink)] flex items-center justify-center text-[10px] font-bold">✓</span>
                        <span>Yellow Circle Check</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSuccessIconStyle('yellow_dot')}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                          successIconStyle === 'yellow_dot'
                            ? 'border-[var(--ink)] bg-[var(--yellow)]/30 text-[var(--ink)] font-bold'
                            : 'border-slate-200 bg-white hover:bg-slate-50 text-[var(--fg-2)]'
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-[var(--yellow)] shadow-[0_0_6px_var(--yellow)] inline-block" />
                        <span>Glowing Yellow Dot</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSuccessIconStyle('emerald_check')}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                          successIconStyle === 'emerald_check'
                            ? 'border-[var(--ink)] bg-emerald-50 text-emerald-900 font-bold'
                            : 'border-slate-200 bg-white hover:bg-slate-50 text-[var(--fg-2)]'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Emerald Check Badge</span>
                      </button>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-[var(--dim)] block">
                      Success Screen Title
                    </label>
                    <input
                      type="text"
                      value={successTitle}
                      onChange={(e) => setSuccessTitle(e.target.value)}
                      className="w-full h-8 px-2.5 rounded-lg border border-[var(--line-2)] text-xs font-semibold text-[var(--ink)] focus:border-[var(--yellow)] outline-none"
                      placeholder="e.g. Thanks. We're verifying your details."
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-[var(--dim)] block">
                      Success Subtext / Message
                    </label>
                    <textarea
                      rows={2}
                      value={successDescription}
                      onChange={(e) => setSuccessDescription(e.target.value)}
                      className="w-full p-2.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none leading-relaxed"
                      placeholder="e.g. Juily or JB will reply within one working day via email."
                    />
                  </div>

                  {/* Action Buttons (Primary, Secondary, Allow Reset) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-mono font-semibold text-[var(--ink)] block">
                        Primary Button (Optional)
                      </label>
                      <input
                        type="text"
                        value={primaryButtonLabel}
                        onChange={(e) => setPrimaryButtonLabel(e.target.value)}
                        className="w-full h-7 px-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] outline-none"
                        placeholder="Button Label (e.g. Go to log in)"
                      />
                      <input
                        type="text"
                        value={primaryButtonUrl}
                        onChange={(e) => setPrimaryButtonUrl(e.target.value)}
                        className="w-full h-7 px-2 rounded-lg border border-[var(--line-2)] bg-white text-xs font-mono text-[var(--ink)] outline-none"
                        placeholder="URL (e.g. /log-in)"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-mono font-semibold text-[var(--ink)] block">
                        Secondary Button (Optional)
                      </label>
                      <input
                        type="text"
                        value={secondaryButtonLabel}
                        onChange={(e) => setSecondaryButtonLabel(e.target.value)}
                        className="w-full h-7 px-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] outline-none"
                        placeholder="Button Label (e.g. Book a free session meanwhile)"
                      />
                      <input
                        type="text"
                        value={secondaryButtonUrl}
                        onChange={(e) => setSecondaryButtonUrl(e.target.value)}
                        className="w-full h-7 px-2 rounded-lg border border-[var(--line-2)] bg-white text-xs font-mono text-[var(--ink)] outline-none"
                        placeholder="URL (e.g. /book-a-session)"
                      />
                    </div>
                  </div>

                  {/* Reset Option & Footnote */}
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div>
                      <span className="font-semibold text-xs text-[var(--ink)] block">
                        Show &quot;Send another enquiry&quot; button
                      </span>
                      <span className="text-[11px] text-[var(--dim)]">
                        Allows visitors to reset and submit another response
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={allowReset}
                      onChange={(e) => setAllowReset(e.target.checked)}
                      className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-[var(--dim)] block">
                      Footnote Hint (Optional)
                    </label>
                    <input
                      type="text"
                      value={footnoteHtml}
                      onChange={(e) => setFootnoteHtml(e.target.value)}
                      className="w-full h-8 px-2.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none"
                      placeholder="e.g. Didn't get it? Check your spam folder, or ask SIA."
                    />
                  </div>

                  {/* Live Preview Replica */}
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[10.5px] font-mono uppercase tracking-wider text-[var(--dim)] block">
                      Live Success Card Preview:
                    </span>
                    <div className="p-5 rounded-2xl border border-[var(--line-2)] bg-white space-y-3 shadow-2xs">
                      {successIconStyle === 'yellow_circle' ? (
                        <div className="w-10 h-10 rounded-full bg-[var(--yellow)] text-[var(--ink)] flex items-center justify-center font-bold text-sm shadow-xs">
                          <Check className="w-5 h-5 stroke-[2.5]" />
                        </div>
                      ) : successIconStyle === 'yellow_dot' ? (
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[var(--yellow)] shadow-[0_0_8px_var(--yellow-ring)]" />
                          <h4 className="font-bold text-base text-[var(--ink)]">
                            {successTitle || 'Thank you, we have your message.'}
                          </h4>
                        </div>
                      ) : (
                        <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                      )}

                      {successIconStyle !== 'yellow_dot' && (
                        <h4 className="font-bold text-lg text-[var(--ink)] tracking-tight">
                          {successTitle || 'Submission Received'}
                        </h4>
                      )}

                      <p className="text-xs text-[var(--fg-2)] leading-relaxed">
                        {successDescription || 'Thank you for reaching out.'}
                      </p>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {primaryButtonLabel && (
                          <span className="px-3 py-1 rounded-full bg-[var(--yellow)] text-[var(--ink)] text-xs font-bold flex items-center gap-1 shadow-2xs">
                            <span>{primaryButtonLabel}</span>
                            <ArrowRight className="w-3 h-3 stroke-[2.5]" />
                          </span>
                        )}
                        {secondaryButtonLabel && (
                          <span className="px-3 py-1 rounded-full border border-slate-300 text-[var(--ink)] text-xs font-semibold flex items-center gap-1">
                            <span>{secondaryButtonLabel}</span>
                            <ArrowRight className="w-3 h-3 stroke-[2] text-[var(--dim)]" />
                          </span>
                        )}
                        {allowReset && (
                          <span className="px-3 py-1 rounded-full border border-slate-200 text-xs font-medium text-[var(--dim)]">
                            Send another enquiry
                          </span>
                        )}
                      </div>

                      {footnoteHtml && (
                        <p
                          className="text-[11px] text-[var(--dim)] pt-1 border-t border-slate-100"
                          dangerouslySetInnerHTML={{
                            __html: interpolateFootnotePreview(footnoteHtml),
                          }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Form Fields for Inline Mode */}
              {submitActionType === 'inline' && (
                <div className="space-y-2 pt-1">
                  <label className="text-[11px] font-mono text-[var(--dim)] block">
                    Inline Confirmation Banner Message
                  </label>
                  <input
                    type="text"
                    value={inlineMessage}
                    onChange={(e) => setInlineMessage(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none"
                    placeholder="e.g. Thank you! Your message has been received."
                  />
                </div>
              )}

              {/* Form Fields for Redirect Mode */}
              {submitActionType === 'redirect' && (
                <div className="space-y-2 pt-1">
                  <label className="text-[11px] font-mono text-[var(--dim)] block">
                    Destination Redirect URL
                  </label>
                  <input
                    type="text"
                    value={redirectUrl}
                    onChange={(e) => setRedirectUrl(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-lg border border-[var(--line-2)] text-xs font-mono text-[var(--ink)] focus:border-[var(--yellow)] outline-none"
                    placeholder="e.g. /thank-you or /apply/success"
                  />
                </div>
              )}

              {/* Form Fields for Custom HTML Mode */}
              {submitActionType === 'custom_html' && (
                <div className="space-y-3 pt-1">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
                    <label className="text-[11px] font-mono text-[var(--dim)] block">
                      Custom HTML Markup &amp; Embed Code
                    </label>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() =>
                          setCustomHtml(`<div class="p-8 rounded-2xl bg-[#fffc6a]/20 border-2 border-[#132855] text-center space-y-4">
  <div class="w-12 h-12 rounded-full bg-[#132855] text-[#fffc6a] flex items-center justify-center mx-auto text-xl font-bold">✓</div>
  <h3 class="text-xl font-extrabold text-[#132855]">Message Received!</h3>
  <p class="text-sm text-[#4d5670] max-w-md mx-auto">We review every inquiry within 1 working hour. Check your inbox for confirmation.</p>
  <a href="/admissions" class="inline-block px-5 py-2.5 rounded-xl bg-[#132855] text-white text-xs font-bold hover:opacity-90">View Cohort Schedule →</a>
</div>`)
                        }
                        className="text-[10.5px] font-mono px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[var(--ink)] border border-slate-200 transition-colors cursor-pointer"
                      >
                        Load Styled Card Preset
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setCustomHtml(`<div class="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm text-center space-y-3">
  <div class="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-base font-bold">✓</div>
  <h3 class="text-base font-bold text-slate-900">Application Submitted</h3>
  <p class="text-xs text-slate-600">Your details have been recorded. Complete the next step below:</p>
  <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-left font-mono text-xs text-slate-700">
    <span>Reference ID: #SI-2026-APP</span>
  </div>
</div>`)
                        }
                        className="text-[10.5px] font-mono px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[var(--ink)] border border-slate-200 transition-colors cursor-pointer"
                      >
                        Load Minimal Preset
                      </button>
                    </div>
                  </div>

                  <textarea
                    rows={7}
                    value={customHtml}
                    onChange={(e) => setCustomHtml(e.target.value)}
                    className="w-full p-3 rounded-xl border border-[var(--line-2)] font-mono text-xs bg-slate-900 text-yellow-300 focus:border-[var(--yellow)] outline-none leading-relaxed"
                    placeholder="<div>Custom HTML here...</div>"
                  />
                  <p className="text-[11px] text-[var(--fg-2)]">
                    Supports raw HTML tags (&lt;div&gt;, &lt;p&gt;, &lt;a&gt;, &lt;iframe&gt;, &lt;button&gt;). Rendered securely upon successful form submission.
                  </p>

                  {/* Live Preview */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-200">
                    <span className="text-[10.5px] font-mono uppercase tracking-wider text-[var(--dim)] block">
                      Live Custom HTML Success Preview:
                    </span>
                    <div
                      className="p-5 rounded-2xl border border-[var(--line-2)] bg-slate-50/50"
                      dangerouslySetInnerHTML={{
                        __html:
                          customHtml ||
                          '<div class="text-xs text-slate-400 font-mono">No HTML content provided</div>',
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
