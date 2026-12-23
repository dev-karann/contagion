'use client'

import React, { useState } from 'react'
import { X, Terminal, Copy, Check, ExternalLink, Bot, Key, Sparkles } from 'lucide-react'
import { type ApiKeyItem } from '../types'

interface McpSetupExportModalProps {
  isOpen: boolean
  onClose: () => void
  selectedKey?: ApiKeyItem | null
}

export function McpSetupExportModal({ isOpen, onClose, selectedKey }: McpSetupExportModalProps) {
  const [activeTab, setActiveTab] = useState<'claude' | 'cursor' | 'agentPrompt' | 'curl'>('claude')
  const [copied, setCopied] = useState(false)
  const [manualSecret, setManualSecret] = useState('')

  if (!isOpen) return null

  const handleClose = () => {
    setManualSecret('')
    onClose()
  }

  const rawOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://studioincubator.com'
  const domain = rawOrigin.replace('://www.studioincubator.com', '://studioincubator.com')
  const resolvedSecret =
    selectedKey?.secretKey ||
    (selectedKey && !selectedKey.keyPrefix.endsWith('...') && selectedKey.keyPrefix.length > 26
      ? selectedKey.keyPrefix
      : null)
  const needsRotateForAutoFill = Boolean(selectedKey && !resolvedSecret)
  const tokenPlaceholder =
    resolvedSecret || manualSecret.trim() || 'YOUR_STUDIO_AI_API_KEY'
  const serverId = selectedKey
    ? `studioIncubator_${selectedKey.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`
    : 'studioIncubator'

  const claudeConfig = JSON.stringify(
    {
      mcpServers: {
        [serverId]: {
          command: 'npx',
          args: [
            '-y',
            'mcp-remote',
            `${domain}/api/mcp`,
            '--header',
            `Authorization: Bearer ${tokenPlaceholder}`,
          ],
        },
      },
    },
    null,
    2
  )

  const cursorConfig = JSON.stringify(
    {
      mcpServers: {
        [serverId]: {
          url: `${domain}/api/mcp`,
          headers: {
            Authorization: `Bearer ${tokenPlaceholder}`,
          },
        },
      },
    },
    null,
    2
  )

  const agentPrompt = `You are connected to the Studio Incubator AI Gateway & MCP Server.
Endpoint: ${domain}/api/mcp
Client Agent: ${selectedKey ? selectedKey.name : 'Studio Incubator Agent'}
Authorized Scopes: ${selectedKey && selectedKey.scopes.length > 0 ? selectedKey.scopes.join(', ') : 'blogs:read, blogs:create, blogs:update, seo:read, seo:write, media:read'}

Mandatory Workflow:
1. Call list_categories(), list_components(), list_variables(), and search_media(folderSlug="blog-assets") before drafting.
2. Call create_blog or update_blog with complete Studio Incubator CMS controls:
   - Core: title, slug, categorySlug, tags, status ("draft" default), updatedDateText, authorName
   - Hook & Summary: preText (opening hook before TOC/In-Short), showPreTextOnPage, inShortLabel, inShortText, showInShortOnPage
   - Media: featuredImage, featuredImageAlt, showFeaturedImageOnPage (false hides in header while keeping for social/OG)
   - Body: contentMarkdown using pure Markdown, live {{variables}} ({{cohort_start_date}}, {{launch_offer_fee}}, {{programme_url}}), and [[block:...]] shortcodes
   - FAQs & Controls: faqTitle, faqs (3-6 Q&As), sidebarCohortOverride ({ hide } or custom CTA), metaTitle, metaDescription, keywords`

  const curlExample = `curl -X POST ${domain}/api/mcp \\
  -H "Authorization: Bearer ${tokenPlaceholder}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {
      "name": "list_blogs",
      "arguments": { "limit": 5 }
    }
  }'`

  let currentCode = claudeConfig
  if (activeTab === 'cursor') currentCode = cursorConfig
  else if (activeTab === 'agentPrompt') currentCode = agentPrompt
  else if (activeTab === 'curl') currentCode = curlExample

  const handleCopy = () => {
    navigator.clipboard.writeText(currentCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-[var(--yellow)] flex items-center justify-center shadow-xs">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-ink">MCP Client Configuration</h3>
                {selectedKey && (
                  <span className="px-2 py-0.5 rounded-full text-2xs font-mono font-medium bg-purple-50 text-purple-700 border border-purple-200">
                    {selectedKey.name}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Copy and paste this config snippet into your AI agent or IDE (Claude Desktop, Cursor, Antigravity).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-ink hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Key Info Banner if a key is selected */}
        {selectedKey && (
          <div className="space-y-2">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Key className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span className="font-semibold text-ink">{selectedKey.name}:</span>
                <code className="text-2xs font-mono text-slate-600 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                  {resolvedSecret
                    ? `${resolvedSecret.substring(0, 16)}••••••••${resolvedSecret.substring(resolvedSecret.length - 4)}`
                    : selectedKey.keyPrefix}
                </code>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-500 font-mono">
                  {selectedKey.scopes.length} Scopes Active
                </span>
              </div>
            </div>

            {needsRotateForAutoFill && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2">
                <p className="text-2xs leading-relaxed">
                  <strong>Rotation needed once for auto-fill:</strong> This key was created before AES-256 vault storage was enabled, so only its hash exists. Click{' '}
                  <strong>Rotate to Enable Copy</strong> on the key row (or paste the saved key below to fill this snippet):
                </p>
                <input
                  type="password"
                  value={manualSecret}
                  onChange={(e) => setManualSecret(e.target.value)}
                  placeholder="Optional: paste studio_ai_live_... to auto-fill snippet"
                  autoComplete="off"
                  className="w-full px-3 py-1.5 font-mono text-xs bg-white rounded-lg border border-[var(--line-2)] text-ink placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none"
                />
              </div>
            )}
          </div>
        )}

        {/* Tab Switchers */}
        <div className="flex items-center gap-1.5 pt-1 overflow-x-auto text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('claude')}
            className={`px-3 py-1.5 font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'claude'
                ? 'bg-ink text-[var(--yellow)] shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Claude Desktop
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('cursor')}
            className={`px-3 py-1.5 font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'cursor'
                ? 'bg-ink text-[var(--yellow)] shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Cursor / Antigravity
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('agentPrompt')}
            className={`px-3 py-1.5 font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'agentPrompt'
                ? 'bg-ink text-[var(--yellow)] shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>Agent Instructions</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('curl')}
            className={`px-3 py-1.5 font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'curl'
                ? 'bg-ink text-[var(--yellow)] shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            cURL / REST Test
          </button>
        </div>

        {/* Code Display with One-Click Copy */}
        <div className="relative">
          <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto max-h-72 leading-relaxed border border-slate-800">
            {currentCode}
          </pre>
          <button
            type="button"
            onClick={handleCopy}
            className="absolute top-3 right-3 px-3.5 py-1.5 text-xs font-bold text-ink bg-yellow hover:bg-[#fff945] rounded-lg shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-800" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied to Clipboard' : 'Copy Code'}
          </button>
        </div>

        {/* Footer info & paths */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500 border-t border-slate-100">
          <span className="text-[11.5px]">
            {activeTab === 'claude' && 'Paste into claude_desktop_config.json under mcpServers.'}
            {activeTab === 'cursor' && 'Paste into .cursor/mcp.json under mcpServers.'}
            {activeTab === 'agentPrompt' && 'Copy and give this prompt directly to your AI agent in chat.'}
            {activeTab === 'curl' && 'Run in terminal to test MCP endpoint JSON-RPC response.'}
          </span>
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors shrink-0 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
