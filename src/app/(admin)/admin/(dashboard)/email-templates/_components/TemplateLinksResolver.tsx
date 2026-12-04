'use client'

import React, { useState, useMemo } from 'react'
import {
  Link2,
  ExternalLink,
  Copy,
  Check,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Mail,
  Phone,
  MessageSquare,
  Globe,
  Sparkles,
  ArrowRight,
} from 'lucide-react'

export interface DetectedLinkItem {
  id: string
  href: string
  text: string
  type: 'token' | 'whatsapp' | 'email' | 'phone' | 'internal' | 'external'
  isHardcoded: boolean
  count: number
}

export interface TemplateLinksResolverProps {
  htmlContent: string
  onUpdateHtmlContent: (newHtml: string) => void
  onNotify?: (type: 'success' | 'error' | 'info', message: string) => void
}

/**
 * Common system email URL variables available to replace hardcoded links
 */
export const COMMON_URL_VARIABLES = [
  { token: '{{portal_url}}', label: 'Candidate Portal', hint: '/account dashboard' },
  { token: '{{login_url}}', label: 'Login URL', hint: '/log-in page' },
  { token: '{{site_url}}', label: 'Website Root', hint: 'https://www.studioincubator.com' },
  { token: '{{booking_url}}', label: 'Saturday Session', hint: '/book-a-session' },
  { token: '{{programme_url}}', label: 'AI Programme', hint: '/ai-programme syllabus' },
  { token: '{{maps_url}}', label: 'Google Maps Pin', hint: 'Pune campus pin' },
  { token: '{{whatsapp_link}}', label: 'Admissions WhatsApp', hint: 'wa.me direct link' },
  { token: '{{view_url}}', label: 'Document PDF Guide', hint: 'Expiring PDF viewer' },
]

/**
 * Recommends a matching variable token for a given hardcoded URL
 */
export function getSuggestedVariableForUrl(url: string): string | null {
  if (!url) return null
  const u = url.toLowerCase().trim()
  if (u.includes('wa.me') || u.includes('whatsapp')) return '{{whatsapp_link}}'
  if (u.includes('maps') || u.includes('google.com/maps')) return '{{maps_url}}'
  if (u.includes('/log-in') || u.includes('/login')) return '{{login_url}}'
  if (u.includes('/account') || u.includes('dashboard')) return '{{portal_url}}'
  if (u.includes('book-a-session') || u.includes('booking') || u.includes('saturday')) return '{{booking_url}}'
  if (u.includes('programme') || u.includes('curriculum')) return '{{programme_url}}'
  if (u.includes('studioincubator.com') && (u.endsWith('.com') || u.endsWith('.com/'))) return '{{site_url}}'
  return null
}

/**
 * Extracts all links and href targets from email HTML content.
 * Checks strictly inside <body>...</body> to exclude stylesheet <link> tags or <head> metadata.
 * Detects both dynamic variable links (e.g. {{portal_url}}) and hardcoded URLs (<a href="https://...">, <v:roundrect href="...">).
 */
export function extractLinksFromHtml(html: string): DetectedLinkItem[] {
  if (!html) return []

  // Check strictly inside <body>...</body> if present
  let bodyContent = html
  const bodyMatch = /<body[^>]*>([\s\S]*?)(?:<\/body>|$)/i.exec(html)
  if (bodyMatch) {
    bodyContent = bodyMatch[1]
  } else {
    // If no explicit <body> tag (e.g. an email body fragment), strip <head>...</head>
    bodyContent = bodyContent.replace(/<head[^>]*>[\s\S]*?<\/head>/gi, '')
  }

  // Strip <style> and <script> blocks inside body so CSS rules are ignored
  bodyContent = bodyContent
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')

  const linkMap = new Map<string, { href: string; text: string; count: number }>()

  const registerLink = (href: string, text: string) => {
    const rawHref = href.trim()
    if (!rawHref) return

    const existing = linkMap.get(rawHref)
    if (existing) {
      existing.count++
      if ((!existing.text || existing.text === 'Link' || existing.text === 'Graphic Button / Link') && text) {
        existing.text = text
      }
    } else {
      linkMap.set(rawHref, {
        href: rawHref,
        text: text || 'Link',
        count: 1,
      })
    }
  }

  // 1. Matches <a ...> tags (with or without closing </a>, multi-line attributes, quoted or unquoted href)
  const aTagRegex = /<a\s+([^>]*?)>(?:([\s\S]*?)<\/a>)?/gi
  let match: RegExpExecArray | null
  while ((match = aTagRegex.exec(bodyContent)) !== null) {
    const attrs = match[1] || ''
    const innerHtml = match[2] || ''

    const hrefMatch = attrs.match(/\bhref\s*=\s*(?:["']([^"']*)["']|([^\s>]+))/i)
    if (!hrefMatch) continue
    const rawHref = (hrefMatch[1] || hrefMatch[2] || '').trim()
    if (!rawHref) continue

    let rawText = innerHtml
      .replace(/<[^>]+>/g, '') // strip inner HTML tags
      .replace(/\s+/g, ' ')
      .trim()

    // If text was empty (e.g. image link <a href="..."><img alt="..." /></a>), check for alt or title attribute
    if (!rawText) {
      const altMatch = innerHtml.match(/alt=["']([^"']+)["']/i)
      const titleMatch = attrs.match(/(?:title|aria-label)=["']([^"']+)["']/i)
      if (altMatch && altMatch[1].trim()) {
        rawText = `${altMatch[1].trim()} (Image CTA)`
      } else if (titleMatch && titleMatch[1].trim()) {
        rawText = titleMatch[1].trim()
      } else {
        rawText = 'Graphic Button / Link'
      }
    }

    registerLink(rawHref, rawText)
  }

  // 2. Matches Outlook VML roundrect buttons: <v:roundrect ... href="...">
  const vmlBtnRegex = /<v:roundrect\s+([^>]*?)>(?:([\s\S]*?)<\/v:roundrect>)?/gi
  while ((match = vmlBtnRegex.exec(bodyContent)) !== null) {
    const attrs = match[1] || ''
    const innerHtml = match[2] || ''
    const hrefMatch = attrs.match(/\bhref\s*=\s*(?:["']([^"']*)["']|([^\s>]+))/i)
    if (!hrefMatch) continue
    const rawHref = (hrefMatch[1] || hrefMatch[2] || '').trim()
    if (!rawHref) continue

    const innerText = innerHtml.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
    registerLink(rawHref, innerText || 'MSO Outlook CTA Button')
  }

  return Array.from(linkMap.values()).map((item, idx) => {
    let type: DetectedLinkItem['type'] = 'external'
    const h = item.href.toLowerCase()
    const isHardcoded = !item.href.includes('{{') && !item.href.includes('{')

    if (!isHardcoded) {
      type = 'token'
    } else if (h.includes('wa.me') || h.startsWith('whatsapp:')) {
      type = 'whatsapp'
    } else if (h.startsWith('mailto:')) {
      type = 'email'
    } else if (h.startsWith('tel:')) {
      type = 'phone'
    } else if (h.startsWith('/') || h.startsWith('#')) {
      type = 'internal'
    }

    return {
      id: `link-${idx}-${item.href}`,
      href: item.href,
      text: item.text,
      type,
      isHardcoded,
      count: item.count,
    }
  })
}

export function TemplateLinksResolver({
  htmlContent,
  onUpdateHtmlContent,
  onNotify,
}: TemplateLinksResolverProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [editingHref, setEditingHref] = useState<string | null>(null)
  const [newHrefInput, setNewHrefInput] = useState<string>('')

  const detectedLinks = useMemo(() => extractLinksFromHtml(htmlContent), [htmlContent])

  const handleCopyLink = (item: DetectedLinkItem) => {
    navigator.clipboard.writeText(item.href)
    setCopiedId(item.id)
    onNotify?.('info', `Copied link: ${item.href}`)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleStartEdit = (item: DetectedLinkItem) => {
    setEditingHref(item.href)
    setNewHrefInput(item.href)
  }

  const handleSaveEdit = (oldHref: string) => {
    const updated = newHrefInput.trim()
    if (!updated || updated === oldHref) {
      setEditingHref(null)
      return
    }

    // Replace all occurrences in HTML
    const escaped = oldHref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regex = new RegExp(`href=["']${escaped}["']`, 'g')
    const nextHtml = htmlContent.replace(regex, `href="${updated}"`)

    onUpdateHtmlContent(nextHtml)
    onNotify?.('success', `Replaced link in template with "${updated}"`)
    setEditingHref(null)
  }

  const getTypeBadge = (type: DetectedLinkItem['type']) => {
    switch (type) {
      case 'token':
        return {
          label: 'Dynamic Token',
          bg: 'bg-purple-50 border-purple-200 text-purple-700',
          icon: <Sparkles className="w-3 h-3 text-purple-600" />,
        }
      case 'whatsapp':
        return {
          label: 'WhatsApp CTA',
          bg: 'bg-emerald-50 border-emerald-200 text-emerald-800',
          icon: <MessageSquare className="w-3 h-3 text-emerald-600" />,
        }
      case 'email':
        return {
          label: 'Email Dispatch',
          bg: 'bg-blue-50 border-blue-200 text-blue-800',
          icon: <Mail className="w-3 h-3 text-blue-600" />,
        }
      case 'phone':
        return {
          label: 'Phone Call',
          bg: 'bg-amber-50 border-amber-200 text-amber-800',
          icon: <Phone className="w-3 h-3 text-amber-600" />,
        }
      case 'internal':
        return {
          label: 'Portal Route',
          bg: 'bg-slate-100 border-slate-200 text-slate-700',
          icon: <ArrowRight className="w-3 h-3 text-slate-600" />,
        }
      default:
        return {
          label: 'External URL',
          bg: 'bg-slate-50 border-slate-200 text-slate-600',
          icon: <Globe className="w-3 h-3 text-slate-500" />,
        }
    }
  }

  if (detectedLinks.length === 0) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-[var(--line-2)] shadow-2xs space-y-2">
        <Link2 className="w-8 h-8 text-[var(--dim)] mx-auto opacity-50" />
        <p className="text-xs font-semibold text-[var(--ink)]">No Hyperlinks Detected</p>
        <p className="text-[11px] text-[var(--fg-3)] max-w-sm mx-auto leading-relaxed">
          This template does not contain any &lt;a href=&quot;...&quot;&gt; tags. Add CTA buttons or hyperlinks in HTML to track and resolve them here.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-[var(--line-2)] p-4 sm:p-5 shadow-2xs space-y-4">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--line-2)]">
        <div className="flex items-center gap-2">
          <Link2 className="w-4 h-4 text-blue-600" />
          <h4 className="text-xs sm:text-sm font-bold text-[var(--ink)]">
            Links Detected in Template ({detectedLinks.length})
          </h4>
          <span className="text-[10.5px] font-mono px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-semibold">
            Auto-Sync
          </span>
        </div>
        <p className="text-2xs text-[var(--dim)] font-mono">
          Click any link to test or replace its target across the template
        </p>
      </div>

      {/* Link Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {detectedLinks.map((item) => {
          const badge = getTypeBadge(item.type)
          const isCopied = copiedId === item.id
          const isEditing = editingHref === item.href

          return (
            <div
              key={item.id}
              className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50/70 hover:bg-slate-50 transition-all space-y-2.5 shadow-3xs"
            >
              {/* Top row: Anchor Text & Type Badge */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--dim)] block">
                    Anchor Label
                  </span>
                  <p className="text-xs font-bold text-[var(--ink)] truncate" title={item.text}>
                    &ldquo;{item.text}&rdquo;
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${badge.bg}`}
                  >
                    {badge.icon}
                    <span>{badge.label}</span>
                  </span>
                  {item.count > 1 && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-semibold" title={`Used ${item.count} times in template`}>
                      {item.count}x
                    </span>
                  )}
                </div>
              </div>

              {/* Target Href / Inline Editor */}
              {isEditing ? (
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10.5px] font-mono text-[var(--dim)] block">
                    Update Target URL:
                  </span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={newHrefInput}
                      onChange={(e) => setNewHrefInput(e.target.value)}
                      className="flex-1 text-xs font-mono bg-white border border-[var(--line-2)] rounded-lg px-2.5 py-1.5 text-[var(--ink)] focus:border-[var(--yellow)] outline-none min-w-0"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(item.href)}
                      className="px-2.5 py-1.5 rounded-lg bg-[var(--ink)] text-[var(--yellow)] text-xs font-semibold hover:brightness-110 cursor-pointer shadow-3xs"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingHref(null)}
                      className="px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-100 text-xs text-[var(--fg-2)] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <div className="min-w-0 flex-1">
                    <code
                      className="block text-[11px] font-mono text-blue-900 bg-white/90 border border-blue-100 px-2 py-1 rounded-md truncate select-all"
                      title={item.href}
                    >
                      {item.href}
                    </code>
                  </div>
                </div>
              )}

              {/* Actions row */}
              {!isEditing && (
                <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-[var(--line-2)]/60">
                  <button
                    type="button"
                    onClick={() => handleCopyLink(item)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--fg-2)] hover:text-[var(--ink)] px-2 py-1 rounded hover:bg-white cursor-pointer transition-colors"
                    title="Copy URL to clipboard"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span className="text-emerald-700 font-semibold">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-[var(--dim)]" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStartEdit(item)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--fg-2)] hover:text-[var(--ink)] px-2 py-1 rounded hover:bg-white cursor-pointer transition-colors"
                    title="Replace link URL in template"
                  >
                    <Edit2 className="w-3 h-3 text-[var(--dim)]" />
                    <span>Edit</span>
                  </button>

                  {item.type !== 'token' && (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900 px-2 py-1 rounded hover:bg-blue-50 cursor-pointer transition-colors"
                      title="Open link in new tab"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Test</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
