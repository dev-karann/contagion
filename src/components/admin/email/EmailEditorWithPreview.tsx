'use client'

import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react'
import {
  Code,
  Eye,
  Monitor,
  Smartphone,
  Check,
  AlertTriangle,
  Mail,
  Sparkles,
  Braces,
  RotateCw,
} from 'lucide-react'
import { TemplateResolvers } from '@/app/(admin)/admin/(dashboard)/email-templates/_components/TemplateResolvers'
import { interpolateEmailPreview, validateEmailVariables } from '@/lib/emailVariables'
import { CodeEditor } from '@/components/ui/CodeEditor'

export interface EmailEditorWithPreviewProps {
  /** The raw HTML content of the email */
  htmlContent: string
  /** Callback when HTML content is updated */
  onChangeHtml: (newHtml: string) => void

  /** Optional subject line for envelope display in preview mode */
  subject?: string
  /** Optional trigger key to resolve trigger-specific variables */
  triggerKey?: string
  /** Optional allowed variables from form schema or custom context */
  allowedVariables?: string[]
  /** Optional sample overrides for variable substitution */
  sampleOverrides?: Record<string, string>
  /** Optional website origin URL */
  origin?: string

  /** Recipient email for preview envelope (defaults to sample) */
  recipientEmail?: string
  /** Recipient name for preview envelope */
  recipientName?: string
  /** Sender line for preview envelope */
  senderLine?: string

  /** Folder slug for media asset uploads (defaults to 'email-assets') */
  folderSlug?: string

  /** Callback for toast / notifications */
  onNotify?: (type: 'success' | 'error' | 'info', message: string) => void

  /** Actions rendered at the top-right of the header (e.g. Save as Template) */
  topRightActions?: React.ReactNode

  /** Optional variable palette or auxiliary component rendered above the editor */
  variablePaletteSlot?: React.ReactNode

  /** Callback to open dynamic variables catalog modal */
  onOpenVariables?: () => void
  /** Total count of dynamic variables available */
  variableCount?: number
  /** Callback allowing parent to trigger snippet insertion at the exact cursor position */
  onRegisterInsertSnippet?: (insertFn: (snippet: string) => void) => void

  /** Custom dynamic variable insert tags (e.g. from imported recipient list) */
  customInsertTags?: Array<{
    tag: string
    key?: string
    label?: string
    sampleValue?: string
  }>

  /** Whether to show the quick HTML insert toolbar (<b>, <a>, CTA, etc.) */
  showQuickInserts?: boolean

  /** Controlled active tab, or leave undefined for internal state */
  activeTab?: 'edit' | 'preview'
  /** Callback when tab switches */
  onTabChange?: (tab: 'edit' | 'preview') => void

  /** Textarea row count in edit mode (defaults to 14) */
  textareaRows?: number
  /** Textarea placeholder */
  placeholder?: string
  /** Height of the code editor in edit mode (defaults to 520px) */
  editorHeight?: string | number
  /** Minimum height of the code editor (defaults to 360px) */
  editorMinHeight?: string | number
  /** Maximum height of the code editor (defaults to 750px) */
  editorMaxHeight?: string | number
  /** Height of the preview canvas (defaults to 'auto' with dynamic content measurement) */
  previewHeight?: string | number
  /** Minimum height of the preview canvas (defaults to '160px') */
  previewMinHeight?: string | number
  /** Maximum height cap of the preview canvas (defaults to '850px', or pass 'none' to allow unbounded height) */
  previewMaxHeight?: string | number

  /** Additional wrapper CSS classes */
  className?: string
}

export const EmailEditorWithPreview: React.FC<EmailEditorWithPreviewProps> = ({
  htmlContent,
  onChangeHtml,
  subject,
  triggerKey,
  allowedVariables,
  sampleOverrides,
  origin,
  recipientEmail,
  recipientName,
  senderLine = 'Studio Incubator <admissions@studioincubator.com>',
  folderSlug = 'email-assets',
  onNotify,
  topRightActions,
  variablePaletteSlot,
  onOpenVariables,
  variableCount,
  onRegisterInsertSnippet,
  customInsertTags = [],
  showQuickInserts = true,
  activeTab: controlledTab,
  onTabChange,
  textareaRows = 14,
  placeholder = '<!doctype html>\n<html>\n  <body>\n    <!-- Enter your email HTML layout here -->\n  </body>\n</html>',
  editorHeight = '520px',
  editorMinHeight = '360px',
  editorMaxHeight = '750px',
  previewHeight = 'auto',
  previewMinHeight = '160px',
  previewMaxHeight = '850px',
  className = '',
}) => {
  // Internal tab state if uncontrolled
  const [internalTab, setInternalTab] = useState<'edit' | 'preview'>('edit')
  const currentTab = controlledTab !== undefined ? controlledTab : internalTab

  const handleTabSwitch = (tab: 'edit' | 'preview') => {
    if (controlledTab === undefined) {
      setInternalTab(tab)
    }
    onTabChange?.(tab)
  }

  // Viewport switcher for preview (Desktop 100% vs Mobile 380px)
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop')
  // Revision counter ensuring iframe DOM re-evaluates cleanly on update without stale cache
  const [previewRevision, setPreviewRevision] = useState(0)

  useEffect(() => {
    setPreviewRevision((prev) => prev + 1)
  }, [htmlContent, currentTab])

  // Dynamic measured height for preview iframe to eliminate dead empty space
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [contentHeight, setContentHeight] = useState<number | null>(null)

  const measureIframeHeight = useCallback((iframe: HTMLIFrameElement | null) => {
    if (!iframe) return
    try {
      const doc = iframe.contentWindow?.document || iframe.contentDocument
      if (doc && doc.body) {
        doc.body.style.overflow = 'hidden'
        const measured = Math.max(
          doc.body.scrollHeight || 0,
          doc.documentElement?.scrollHeight || 0,
          doc.body.offsetHeight || 0,
          doc.documentElement?.offsetHeight || 0
        )
        if (measured > 0) {
          const finalH = Math.ceil(measured) + 4
          setContentHeight(finalH)

          // If content height exceeds previewMaxHeight, allow clean vertical scrolling
          const maxNum =
            typeof previewMaxHeight === 'number'
              ? previewMaxHeight
              : previewMaxHeight && previewMaxHeight !== 'none'
                ? parseInt(String(previewMaxHeight), 10)
                : null

          if (maxNum && finalH > maxNum) {
            doc.body.style.overflowY = 'auto'
          } else {
            doc.body.style.overflowY = 'hidden'
          }
        }
      }
    } catch {
      // In case of sandbox security boundaries
    }
  }, [previewMaxHeight])

  // Reset measured height when switching views or content changes
  useEffect(() => {
    setContentHeight(null)
  }, [htmlContent, previewViewport, currentTab])

  useEffect(() => {
    if (currentTab === 'preview' && iframeRef.current) {
      const timer = setTimeout(() => {
        measureIframeHeight(iframeRef.current)
      }, 50)
      return () => clearTimeout(timer)
    }
  }, [currentTab, previewRevision, previewViewport, htmlContent, measureIframeHeight])

  const handleIframeLoad = (e: React.SyntheticEvent<HTMLIFrameElement>) => {
    const iframe = e.currentTarget
    measureIframeHeight(iframe)
    try {
      const doc = iframe.contentWindow?.document
      if (doc && doc.body && typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => {
          measureIframeHeight(iframe)
        })
        ro.observe(doc.body)
      }
    } catch {}
  }

  // Textarea ref for inserting snippets at cursor or at end
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  // Track last known selection / cursor position
  const selectionRef = useRef<{ start: number; end: number }>({ start: 0, end: 0 })

  const updateSelection = useCallback(() => {
    if (textareaRef.current) {
      selectionRef.current = {
        start: textareaRef.current.selectionStart ?? 0,
        end: textareaRef.current.selectionEnd ?? 0,
      }
    }
  }, [])

  // Compute interpolated preview and variable validation
  const previewData = useMemo(() => {
    const siteOrigin =
      origin ||
      (typeof window !== 'undefined' && window.location.origin) ||
      'https://www.studioincubator.com'

    const interpolated = interpolateEmailPreview(htmlContent || '', {
      triggerKey,
      origin: siteOrigin,
      cacheBustImages: previewRevision.toString(),
      sampleOverrides: {
        ...(recipientEmail ? { email: recipientEmail } : {}),
        ...(recipientName ? { first_name: recipientName.split(' ')[0], full_name: recipientName } : {}),
        ...sampleOverrides,
      },
    })

    let finalHtml = interpolated.html
    if (finalHtml && finalHtml.trim()) {
      const isCompleteDoc =
        /<!doctype/i.test(finalHtml) || /<html/i.test(finalHtml) || /<body/i.test(finalHtml)
      if (!isCompleteDoc) {
        // If content has no HTML tags (plain text with newlines), convert to clean paragraphs
        const hasHtmlTags = /<[a-z][\s\S]*>/i.test(finalHtml)
        let formattedBody = finalHtml
        if (!hasHtmlTags) {
          formattedBody = finalHtml
            .split(/\n\s*\n/)
            .map(
              (p) =>
                `<p style="margin: 0 0 16px 0; font-size: 14.5px; line-height: 1.6; color: #1e293b;">${p.replace(/\n/g, '<br/>')}</p>`
            )
            .join('')
        }
        finalHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    body {
      margin: 0;
      padding: 32px 24px;
      font-family: Arial, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: #ffffff;
      color: #132855;
      line-height: 1.6;
    }
    .email-content {
      max-width: 600px;
      margin: 0 auto;
      background: #ffffff;
    }
  </style>
</head>
<body>
  <div class="email-content">
    ${formattedBody}
  </div>
</body>
</html>`
      }
    }

    return {
      ...interpolated,
      html: finalHtml,
    }
  }, [htmlContent, triggerKey, origin, recipientEmail, recipientName, sampleOverrides])

  // Interpolate subject line for envelope
  const interpolatedSubject = useMemo(() => {
    if (!subject) return ''
    const siteOrigin =
      origin ||
      (typeof window !== 'undefined' && window.location.origin) ||
      'https://www.studioincubator.com'
    const res = interpolateEmailPreview(subject, {
      triggerKey,
      origin: siteOrigin,
      sampleOverrides: {
        ...(recipientEmail ? { email: recipientEmail } : {}),
        ...(recipientName ? { first_name: recipientName.split(' ')[0], full_name: recipientName } : {}),
        ...sampleOverrides,
      },
    })
    return res.html
  }, [subject, triggerKey, origin, recipientEmail, recipientName, sampleOverrides])

  // Real-time validation for variables in subject and HTML body
  const validationResult = useMemo(() => {
    return validateEmailVariables(
      { subject, htmlContent },
      triggerKey,
      allowedVariables
    )
  }, [subject, htmlContent, triggerKey, allowedVariables])

  // Helper to insert snippet into textarea at current selection
  const handleInsertSnippet = useCallback(
    (snippet: string) => {
      const textarea = textareaRef.current
      const current = htmlContent || ''
      const start = textarea?.selectionStart ?? selectionRef.current.start ?? current.length
      const end = textarea?.selectionEnd ?? selectionRef.current.end ?? current.length
      const before = current.substring(0, start)
      const after = current.substring(end)
      const updated = before + snippet + after

      onChangeHtml(updated)

      // Restore focus and cursor position after insertion
      setTimeout(() => {
        if (textarea) {
          textarea.focus()
          const newCursor = start + snippet.length
          textarea.setSelectionRange(newCursor, newCursor)
          selectionRef.current = { start: newCursor, end: newCursor }
        }
      }, 10)
    },
    [htmlContent, onChangeHtml]
  )

  useEffect(() => {
    onRegisterInsertSnippet?.(handleInsertSnippet)
  }, [handleInsertSnippet, onRegisterInsertSnippet])

  return (
    <div className={`w-full space-y-3 font-sans ${className || ''}`}>
      {/* Optional Top Variable Palette Slot */}
      {variablePaletteSlot && (
        <div className="w-full">{variablePaletteSlot}</div>
      )}

      {/* Main Unified Editor & Preview Container */}
      <div className="w-full rounded-xl border border-[var(--line-2)] bg-white overflow-hidden shadow-2xs">
        {/* Editor Top Bar: Tabs, Actions & Character Count */}
        <div className="flex flex-wrap items-center justify-between px-3.5 py-2 border-b border-[var(--line-2)] bg-slate-50 gap-2">
          {/* Tab Switcher: Edit HTML vs Live Preview */}
          <div className="flex items-center gap-1.5 p-0.5 rounded-lg bg-slate-200/70 border border-slate-300/60 shadow-2xs">
            <button
              type="button"
              onClick={() => handleTabSwitch('edit')}
              className={`px-3 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-all cursor-pointer ${
                currentTab === 'edit'
                  ? 'bg-white text-[var(--ink)] shadow-2xs font-bold'
                  : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              <span>Edit HTML</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabSwitch('preview')}
              className={`px-3 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-all cursor-pointer ${
                currentTab === 'preview'
                  ? 'bg-white text-[var(--ink)] shadow-2xs font-bold'
                  : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Live Preview</span>
            </button>
          </div>

          {/* Right Actions & Character Counter */}
          <div className="flex items-center gap-3">
            {topRightActions}
            <span className="text-2xs text-[var(--dim)] font-mono font-medium">
              {(htmlContent || '').length.toLocaleString()} chars
            </span>
          </div>
        </div>

        {/* TAB 1: EDIT HTML MODE */}
        {currentTab === 'edit' && (
          <div className="w-full p-3.5 space-y-3">
            {/* Quick Insert Toolbar */}
            {showQuickInserts && (
              <div className="flex items-center justify-between flex-wrap gap-2 pb-1 border-b border-slate-100">
                <span className="text-[10.5px] font-mono text-[var(--dim)] uppercase tracking-wider font-semibold">
                  Quick Insert:
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() =>
                      handleInsertSnippet(
                        '<span style="font-weight: 700; color: #132855;">Bold Text</span>'
                      )
                    }
                    className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[var(--ink)] text-[10.5px] font-mono border border-slate-200 transition-colors cursor-pointer"
                    title="Insert bold text"
                  >
                    &lt;b&gt;
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleInsertSnippet(
                        '<a href="https://studioincubator.com" style="color: #226cc5; text-decoration: underline;">Link Text</a>'
                      )
                    }
                    className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[var(--ink)] text-[10.5px] font-mono border border-slate-200 transition-colors cursor-pointer"
                    title="Insert link"
                  >
                    &lt;a&gt;
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleInsertSnippet(
                        '\n<div style="margin: 20px 0;"><a href="https://studioincubator.com/book-a-session" style="display: inline-block; padding: 12px 24px; background: #132855; color: #fffc6a; font-weight: 700; font-size: 13px; text-decoration: none; border-radius: 10px;">Book a Free Studio Tour →</a></div>\n'
                      )
                    }
                    className="px-2 py-0.5 rounded bg-yellow-100 hover:bg-yellow-200 text-yellow-900 text-[10.5px] font-mono border border-yellow-300 font-bold transition-colors cursor-pointer"
                    title="Insert primary call-to-action button"
                  >
                    + CTA Button
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const current = (htmlContent || '').trim()
                      const wrapped = `
<div style="background: #132855; padding: 18px 24px; border-radius: 12px 12px 0 0; border-bottom: 3px solid #fffc6a;">
  <span style="font-size: 16px; font-weight: 800; color: #ffffff;">Studio Incubator</span>
  <span style="background: rgba(255,252,106,0.2); color: #fffc6a; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 3px 8px; border-radius: 6px; margin-left: 10px;">Official Dispatch</span>
</div>
<div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; font-size: 14.5px; line-height: 1.6; color: #334155;">
  ${current || '<p>Hello {{first_name}},</p><p>Important update regarding Studio Incubator.</p>'}
  <div style="font-size: 12px; color: #7f8699; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">
    <strong>Studio Incubator</strong> · 101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005 · Desk: {{studio_phone}}
  </div>
</div>
                      `.trim()
                      onChangeHtml(wrapped)
                      onNotify?.('success', 'Applied Studio Incubator branded shell.')
                    }}
                    className="px-2 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-900 text-[10.5px] font-mono border border-indigo-200 font-semibold transition-colors cursor-pointer flex items-center gap-1"
                    title="Wrap content with official Studio Incubator branded shell"
                  >
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>Branded Shell</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleInsertSnippet(
                        '\n<div style="padding: 18px; background: #f5f5f1; border-radius: 12px; margin: 20px 0; border-left: 4px solid #132855;"><h4 style="margin: 0 0 6px 0; color: #132855; font-size: 13px; font-weight: 700;">Notice</h4><p style="margin: 0; color: #4d5670; font-size: 12.5px;">Schedule details and instructions...</p></div>\n'
                      )
                    }
                    className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[var(--ink)] text-[10.5px] font-mono border border-slate-200 transition-colors cursor-pointer"
                    title="Insert callout notice box"
                  >
                    + Notice Box
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleInsertSnippet(
                        '\n<hr style="border: none; border-top: 1px solid #e2e4ea; margin: 24px 0;" />\n'
                      )
                    }
                    className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[var(--ink)] text-[10.5px] font-mono border border-slate-200 transition-colors cursor-pointer"
                    title="Insert divider line"
                  >
                    &lt;hr /&gt;
                  </button>

                  {/* Detected Custom Imported Variables from Recipient List */}
                  {customInsertTags.length > 0 && (
                    <div className="flex items-center gap-1.5 pl-2 border-l border-slate-200 flex-wrap">
                      <span className="text-[10px] font-mono text-emerald-800 font-bold uppercase tracking-wider flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                        <span>Imported:</span>
                      </span>
                      {customInsertTags.slice(0, 8).map((t) => (
                        <button
                          key={t.tag}
                          type="button"
                          onClick={() => {
                            handleInsertSnippet(t.tag)
                            onNotify?.(
                              'success',
                              `Inserted ${t.tag}${t.sampleValue ? ` (Sample: "${t.sampleValue}")` : ''}`
                            )
                          }}
                          className="px-2 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-[10.5px] font-mono border border-emerald-300 font-bold transition-colors cursor-pointer flex items-center gap-1 shadow-3xs"
                          title={`Insert ${t.tag}${t.sampleValue ? ` (Sample: "${t.sampleValue}")` : ''}`}
                        >
                          <span>{t.tag}</span>
                          {t.sampleValue && (
                            <span className="text-[9px] font-normal text-emerald-700 max-w-[70px] truncate hidden xl:inline">
                              ({t.sampleValue})
                            </span>
                          )}
                        </button>
                      ))}
                      {customInsertTags.length > 8 && onOpenVariables && (
                        <button
                          type="button"
                          onClick={() => {
                            updateSelection()
                            onOpenVariables()
                          }}
                          className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-mono font-semibold cursor-pointer"
                          title="View all imported variables in catalog"
                        >
                          +{customInsertTags.length - 8} more
                        </button>
                      )}
                    </div>
                  )}
                  {onOpenVariables && (
                    <button
                      type="button"
                      onClick={() => {
                        updateSelection()
                        onOpenVariables()
                      }}
                      className="ml-auto px-2.5 py-0.5 rounded bg-blue-50/80 hover:bg-blue-100 text-blue-900 text-[10.5px] font-mono font-semibold border border-blue-200 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
                      title="Open dynamic email variables catalog"
                    >
                      <Braces className="w-3 h-3 text-blue-600" />
                      <span>Dynamic Variables {variableCount ? `(${variableCount})` : ''}</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Real-Time Variable Validation Warnings */}
            {validationResult.issues.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-50/90 border border-amber-200 text-xs text-amber-900 space-y-2 animate-in fade-in duration-150">
                <div className="flex items-center gap-2 font-bold text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    Non-valid / Unrecognized Variable{validationResult.issues.length > 1 ? 's' : ''} Detected ({validationResult.issues.length})
                  </span>
                </div>
                <div className="space-y-1.5 pl-6">
                  {validationResult.issues.map((issue, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono text-[11px] font-bold text-amber-900 border border-amber-200">
                          {issue.tag}
                        </code>
                        <span className="text-[11px] text-amber-800">{issue.message}</span>
                      </div>
                      {issue.suggestion && (
                        <button
                          type="button"
                          onClick={() => {
                            const updated = (htmlContent || '').split(issue.tag).join(issue.suggestion!)
                            onChangeHtml(updated)
                            onNotify?.('success', `Replaced ${issue.tag} with ${issue.suggestion}`)
                          }}
                          className="px-2 py-0.5 rounded bg-amber-200 hover:bg-amber-300 font-semibold text-amber-950 text-[10.5px] cursor-pointer transition-colors"
                        >
                          Auto-fix: {issue.suggestion}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* HTML Code Editor with Line Numbers, HTML Folding, and Find & Replace */}
            <CodeEditor
              ref={textareaRef}
              value={htmlContent}
              onChange={onChangeHtml}
              language="html"
              placeholder={placeholder}
              height={editorHeight}
              minHeight={editorMinHeight}
              maxHeight={editorMaxHeight}
              className="w-full shadow-2xs"
              onSelect={updateSelection}
              onClick={updateSelection}
              onKeyUp={updateSelection}
            />

            {/* Unified Template Resolvers (Images, Links, and Variables Tabs) */}
            <TemplateResolvers
              htmlContent={htmlContent}
              onUpdateHtmlContent={onChangeHtml}
              subject={subject}
              folderSlug={folderSlug}
              onNotify={onNotify}
            />
          </div>
        )}

        {/* TAB 2: LIVE PREVIEW MODE */}
        {currentTab === 'preview' && (
          <div className="p-4 sm:p-6 bg-slate-100/90 flex flex-col items-center space-y-4">
            {/* Viewport Switcher & Variable Status Bar */}
            <div className="w-full flex flex-wrap items-center justify-between gap-2.5 pb-2 border-b border-slate-200/80">
              {/* Left: Client Preview Tag + Variable Status Badge */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-2xs font-mono text-[var(--fg-3)] uppercase tracking-wider font-semibold">
                  Isolated Email Client Preview
                </span>
                {previewData.unmappedTags.length > 0 ? (
                  <span
                    className="px-2 py-0.5 rounded-md text-3xs font-mono font-bold bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1 shadow-2xs"
                    title={`Unresolved variables safely isolated to prevent layout breakage: ${previewData.unmappedTags.join(', ')}`}
                  >
                    <AlertTriangle className="w-3 h-3 text-amber-600" />
                    <span>
                      {previewData.unmappedTags.length} unmapped variable
                      {previewData.unmappedTags.length > 1 ? 's' : ''} safely isolated
                    </span>
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-md text-3xs font-mono font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1 shadow-2xs">
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span>All variables resolved</span>
                  </span>
                )}
              </div>

              {/* Right: Viewport Buttons & Force Refresh */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setPreviewRevision((prev) => prev + 1)}
                  className="px-2 py-1 rounded-lg text-2xs font-medium text-[var(--fg-2)] hover:text-[var(--ink)] bg-white hover:bg-slate-50 border border-[var(--line-2)] shadow-2xs transition-all cursor-pointer flex items-center gap-1"
                  title="Force re-render live preview and reload images"
                >
                  <RotateCw className="w-3 h-3 text-blue-600" />
                  <span>Refresh Preview</span>
                </button>

                <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-[var(--line-2)] shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setPreviewViewport('desktop')}
                    className={`px-2.5 py-1 rounded text-2xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                      previewViewport === 'desktop'
                        ? 'bg-[var(--ink)] text-[var(--yellow)] font-bold shadow-2xs'
                        : 'text-[var(--dim)] hover:text-[var(--ink)]'
                    }`}
                    title="View full desktop rendering (100% width)"
                  >
                    <Monitor className="w-3 h-3" />
                    <span>Desktop (100%)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewViewport('mobile')}
                    className={`px-2.5 py-1 rounded text-2xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                      previewViewport === 'mobile'
                        ? 'bg-[var(--ink)] text-[var(--yellow)] font-bold shadow-2xs'
                        : 'text-[var(--dim)] hover:text-[var(--ink)]'
                    }`}
                    title="View responsive mobile rendering (380px max-width)"
                  >
                    <Smartphone className="w-3 h-3" />
                    <span>Mobile (380px)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Optional Simulated Email Header / Envelope */}
            {(interpolatedSubject || recipientEmail) && (
              <div className="w-full bg-white p-3.5 rounded-xl border border-slate-200/90 shadow-2xs space-y-1">
                {interpolatedSubject && (
                  <div className="font-bold text-sm text-[var(--ink)] flex items-center gap-2">
                    <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                    <span className="truncate">{interpolatedSubject}</span>
                  </div>
                )}
                <div className="text-[11px] text-[var(--dim)] font-mono flex items-center gap-2 flex-wrap">
                  <span>From: {senderLine}</span>
                  <span>·</span>
                  <span>
                    To: {recipientName || 'Candidate'} &lt;{recipientEmail || 'candidate@example.com'}&gt;
                  </span>
                </div>
              </div>
            )}

            {/* Responsive Email Preview Iframe Wrapper */}
            <div
              className="transition-all duration-200 ease-in-out w-full rounded-xl overflow-hidden border border-[var(--line-2)] shadow-sm bg-white"
              style={{
                maxWidth: previewViewport === 'desktop' ? '100%' : '380px',
              }}
            >
              <iframe
                ref={iframeRef}
                key={`preview-${previewRevision}-${previewViewport}`}
                title="Email Live Preview"
                srcDoc={previewData.html}
                onLoad={handleIframeLoad}
                className="w-full border-0 block"
                style={{
                  height:
                    previewHeight && previewHeight !== 'auto'
                      ? previewHeight
                      : contentHeight
                        ? `${contentHeight}px`
                        : '380px',
                  minHeight: previewMinHeight,
                  maxHeight: previewMaxHeight !== 'none' ? previewMaxHeight : undefined,
                  transition: 'height 0.15s ease-out',
                }}
                sandbox="allow-same-origin allow-popups"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
