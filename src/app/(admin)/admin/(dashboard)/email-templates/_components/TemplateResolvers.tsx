'use client'

import React, { useState, useMemo, useEffect, useCallback } from 'react'
import {
  Braces,
  Link2,
  Image as ImageIcon,
  Search,
  Sparkles,
  X,
  Layers,
} from 'lucide-react'
import { extractImagesFromHtml, type DetectedImageItem } from '@/lib/emailPresets'
import {
  extractLinksFromHtml,
  type DetectedLinkItem,
} from './TemplateLinksResolver'
import { extractVariablesFromContent, type DetectedVariableItem } from './TemplateVariablesResolver'
import { getExistingEmailAssetsAction } from '@/app/(admin)/_actions/mediaActions'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'
import {
  TemplateResolversRow,
  type UnifiedItem,
  type LibraryAssetItem,
} from './TemplateResolversRow'

export interface TemplateResolversProps {
  htmlContent: string
  onUpdateHtmlContent: (newHtml: string) => void
  subject?: string
  folderSlug?: string
  onNotify?: (type: 'success' | 'error' | 'info', message: string) => void
  defaultTab?: 'all' | 'variables' | 'links' | 'images'
}

function toAbsoluteEmailUrl(url: string, domain = 'https://studioincubator.com'): string {
  if (!url) return ''
  const trimmed = url.trim()
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('{{')
  ) {
    return trimmed
  }
  const clean = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return `${domain}${clean}`
}

function findLibraryAssetMatch(
  rawSrc: string,
  libraryAssets: LibraryAssetItem[]
): LibraryAssetItem | null {
  if (!rawSrc || libraryAssets.length === 0) return null
  const baseName = (rawSrc.split('/').pop() || rawSrc).toLowerCase().trim()
  const exact = libraryAssets.find((a) => a.filename.toLowerCase() === baseName)
  if (exact) return exact
  const baseWithoutExt = baseName.replace(/\.[^/.]+$/, '').trim()
  const baseMatch = libraryAssets.find((a) => {
    const aBase = a.filename.toLowerCase().replace(/\.[^/.]+$/, '').trim()
    return aBase === baseWithoutExt
  })
  return baseMatch || null
}

function resolveDisplaySrc(rawSrc: string, libraryMatchUrl?: string): string {
  if (!rawSrc) return libraryMatchUrl || ''
  let src = rawSrc.trim()

  if (src.includes('{{email_assets_url}}')) {
    src = src.replace(/\{\{email_assets_url\}\}/g, '/email-assets')
  }
  if (src.includes('{{logo_url}}')) {
    src = src.replace(/\{\{logo_url\}\}/g, '/email-assets/logo-navy.png')
  }
  if (src.startsWith('../email-assets/')) {
    src = src.replace('../email-assets/', '/email-assets/')
  }
  if (src.startsWith('../')) {
    src = src.replace('../', '/')
  }
  if (
    libraryMatchUrl &&
    !src.startsWith('http://') &&
    !src.startsWith('https://') &&
    !src.startsWith('/') &&
    !src.startsWith('data:')
  ) {
    return libraryMatchUrl
  }
  return src
}

export function TemplateResolvers({
  htmlContent,
  onUpdateHtmlContent,
  subject = '',
  folderSlug,
  onNotify,
  defaultTab = 'all',
}: TemplateResolversProps) {
  const [filterTab, setFilterTab] = useState<'all' | 'variables' | 'links' | 'images'>(defaultTab)
  const [searchQuery, setSearchQuery] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  // Inline editing state for variables and links
  const [editingItem, setEditingItem] = useState<{
    id: string
    kind: 'variable' | 'link'
    originalValue: string
  } | null>(null)
  const [editInputValue, setEditInputValue] = useState('')

  // Media Library state for images
  const [libraryAssets, setLibraryAssets] = useState<LibraryAssetItem[]>([])
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false)
  const [activeReplaceImageSrc, setActiveReplaceImageSrc] = useState<string | null>(null)

  // Fetch email media assets
  const refreshLibraryAssets = useCallback(async () => {
    try {
      const res = await getExistingEmailAssetsAction()
      if (res.success && res.assets) {
        setLibraryAssets(res.assets)
      }
    } catch {
      // silent
    }
  }, [])

  useEffect(() => {
    refreshLibraryAssets()
  }, [folderSlug, refreshLibraryAssets])

  // Extract detected assets from template
  const detectedVariables = useMemo(
    () => extractVariablesFromContent(htmlContent, subject),
    [htmlContent, subject]
  )
  const detectedLinks = useMemo(() => extractLinksFromHtml(htmlContent), [htmlContent])
  const detectedImages = useMemo(() => extractImagesFromHtml(htmlContent), [htmlContent])

  // Compute available unlinked library matches for images
  const availableLibraryMatches = useMemo(() => {
    const matches: Array<{ detectedSrc: string; matchedAsset: LibraryAssetItem }> = []
    for (const img of detectedImages) {
      const match = findLibraryAssetMatch(img.src, libraryAssets)
      if (match) {
        const targetUrl = toAbsoluteEmailUrl(match.publicUrl)
        if (img.src !== match.publicUrl && img.src !== targetUrl) {
          matches.push({ detectedSrc: img.src, matchedAsset: match })
        }
      }
    }
    return matches
  }, [detectedImages, libraryAssets])

  // Unify items into a unified table format
  const unifiedItems = useMemo<UnifiedItem[]>(() => {
    const items: UnifiedItem[] = []

    // 1. Variables
    for (const v of detectedVariables) {
      items.push({
        id: `var-${v.rawToken}`,
        kind: 'variable',
        title: v.rawToken,
        subtitle: v.label,
        detail: v.category,
        sampleOrTarget: v.sampleValue,
        count: v.count,
        rawItem: v,
      })
    }

    // 2. Links
    for (const l of detectedLinks) {
      items.push({
        id: `link-${l.href}`,
        kind: 'link',
        title: l.text,
        subtitle: l.href,
        detail: l.type,
        sampleOrTarget: l.href,
        count: l.count,
        rawItem: l,
      })
    }

    // 3. Images
    for (const img of detectedImages) {
      const baseName = img.src.split('/').pop() || img.src
      const match = findLibraryAssetMatch(img.src, libraryAssets)
      items.push({
        id: `img-${img.src}`,
        kind: 'image',
        title: baseName,
        subtitle: img.src,
        detail: img.kind || 'img',
        sampleOrTarget: match ? match.filename : img.src,
        count: 1,
        rawItem: img,
      })
    }

    return items
  }, [detectedVariables, detectedLinks, detectedImages, libraryAssets])

  // Filter items by active tab and search query
  const filteredItems = useMemo(() => {
    let result = unifiedItems
    if (filterTab !== 'all') {
      result = result.filter((item) => {
        if (filterTab === 'variables') return item.kind === 'variable'
        if (filterTab === 'links') return item.kind === 'link'
        if (filterTab === 'images') return item.kind === 'image'
        return true
      })
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      result = result.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.sampleOrTarget.toLowerCase().includes(q) ||
          item.detail.toLowerCase().includes(q)
      )
    }

    return result
  }, [unifiedItems, filterTab, searchQuery])

  // Copy helper
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    onNotify?.('info', `Copied "${text}" to clipboard`)
    setTimeout(() => setCopiedId(null), 2000)
  }

  // Start inline editing for variable or link
  const handleStartEdit = (item: UnifiedItem) => {
    if (item.kind === 'variable') {
      setEditingItem({
        id: item.id,
        kind: 'variable',
        originalValue: item.title,
      })
      setEditInputValue(item.title)
    } else if (item.kind === 'link') {
      setEditingItem({
        id: item.id,
        kind: 'link',
        originalValue: item.rawItem.href,
      })
      setEditInputValue(item.rawItem.href)
    }
  }

  const handleCancelEdit = () => {
    setEditingItem(null)
    setEditInputValue('')
  }

  // Save inline edit (replace token or link href across HTML)
  const handleSaveEdit = () => {
    if (!editingItem) return
    const nextVal = editInputValue.trim()
    const orig = editingItem.originalValue

    if (!nextVal || nextVal === orig) {
      handleCancelEdit()
      return
    }

    if (editingItem.kind === 'variable') {
      const updatedHtml = htmlContent.split(orig).join(nextVal)
      onUpdateHtmlContent(updatedHtml)
      onNotify?.('success', `Replaced variable "${orig}" with "${nextVal}"`)
    } else if (editingItem.kind === 'link') {
      const escaped = orig.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const regex = new RegExp(`href=["']${escaped}["']`, 'g')
      const updatedHtml = htmlContent.replace(regex, `href="${nextVal}"`)
      onUpdateHtmlContent(updatedHtml)
      onNotify?.('success', `Updated link to "${nextVal}"`)
    }

    handleCancelEdit()
  }

  // Auto-link a single image to a library asset
  const handleLinkImageToLibrary = (rawSrc: string, libraryMatchUrl: string) => {
    const targetUrl = toAbsoluteEmailUrl(libraryMatchUrl)
    const updatedHtml = htmlContent.split(rawSrc).join(targetUrl)
    onUpdateHtmlContent(updatedHtml)
    onNotify?.('success', `Linked "${rawSrc.split('/').pop() || rawSrc}" to Email Assets library`)
    refreshLibraryAssets()
  }

  // 1-Click: Auto-link ALL detected images with library matches
  const handleAutoLinkAllImages = () => {
    let updatedHtml = htmlContent
    let count = 0
    for (const match of availableLibraryMatches) {
      const targetUrl = toAbsoluteEmailUrl(match.matchedAsset.publicUrl)
      updatedHtml = updatedHtml.split(match.detectedSrc).join(targetUrl)
      count++
    }
    if (count > 0) {
      onUpdateHtmlContent(updatedHtml)
      onNotify?.('success', `Auto-linked ${count} image(s) to Email Assets library!`)
      refreshLibraryAssets()
    }
  }

  // Handle selection from MediaPickerModal
  const handleSelectMediaForImage = (selected: { url: string; filename: string }) => {
    if (!activeReplaceImageSrc || !selected.url) return
    const targetUrl = toAbsoluteEmailUrl(selected.url)
    const updatedHtml = htmlContent.split(activeReplaceImageSrc).join(targetUrl)
    onUpdateHtmlContent(updatedHtml)
    onNotify?.(
      'success',
      `Replaced "${activeReplaceImageSrc.split('/').pop() || activeReplaceImageSrc}" with "${selected.filename || 'media asset'}"`
    )
    setIsMediaPickerOpen(false)
    setActiveReplaceImageSrc(null)
    refreshLibraryAssets()
  }

  const totalCount = unifiedItems.length

  return (
    <div className="space-y-2.5">
      {/* Top Filter and Search Bar */}
      <div className="flex items-center justify-between gap-2.5 flex-wrap">
        {/* Filter Pills */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 border border-slate-200/80 shadow-3xs flex-wrap">
          <button
            type="button"
            onClick={() => setFilterTab('all')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterTab === 'all'
                ? 'bg-white text-[var(--ink)] shadow-2xs'
                : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-slate-600" />
            <span>All</span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold ${
                filterTab === 'all' ? 'bg-slate-200 text-slate-800' : 'bg-slate-200/60 text-slate-600'
              }`}
            >
              {totalCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilterTab('variables')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterTab === 'variables'
                ? 'bg-white text-[var(--ink)] shadow-2xs'
                : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
            }`}
          >
            <Braces className="w-3.5 h-3.5 text-purple-600" />
            <span>Variables</span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold ${
                filterTab === 'variables' ? 'bg-purple-100 text-purple-900' : 'bg-slate-200/60 text-slate-600'
              }`}
            >
              {detectedVariables.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilterTab('links')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterTab === 'links'
                ? 'bg-white text-[var(--ink)] shadow-2xs'
                : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
            }`}
          >
            <Link2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Links</span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold ${
                filterTab === 'links' ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200/60 text-slate-600'
              }`}
            >
              {detectedLinks.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilterTab('images')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterTab === 'images'
                ? 'bg-white text-[var(--ink)] shadow-2xs'
                : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
            <span>Images</span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold ${
                filterTab === 'images' ? 'bg-blue-100 text-blue-900' : 'bg-slate-200/60 text-slate-600'
              }`}
            >
              {detectedImages.length}
            </span>
          </button>
        </div>

        {/* Right Search Input & Batch Action */}
        <div className="flex items-center gap-2 flex-wrap">
          {availableLibraryMatches.length > 0 && (
            <button
              type="button"
              onClick={handleAutoLinkAllImages}
              className="h-8 px-2.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 font-semibold text-2xs transition-colors flex items-center gap-1.5 shadow-3xs cursor-pointer"
              title="Automatically replace relative image URLs with matching uploaded assets in library"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Auto-Link {availableLibraryMatches.length} from Library</span>
            </button>
          )}

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search items..."
              className="h-8 w-44 sm:w-56 pl-8 pr-7 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] shadow-3xs transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Compact Unified Table Container */}
      <div className="rounded-2xl border border-[var(--line-2)] bg-white shadow-2xs overflow-hidden">
        <div className="max-h-[300px] overflow-y-auto divide-y divide-slate-100">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--dim)] font-mono">
              {searchQuery ? `No elements matching "${searchQuery}"` : 'No variables, links, or images detected in this template.'}
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50/90 text-2xs font-mono uppercase text-[var(--fg-3)] sticky top-0 z-10 border-b border-[var(--line-2)] backdrop-blur-sm">
                <tr>
                  <th className="py-2 px-3 w-32">Type</th>
                  <th className="py-2 px-3">Item &amp; Purpose</th>
                  <th className="py-2 px-3 w-48">Sample / Destination</th>
                  <th className="py-2 px-3 text-right w-44">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => {
                  const isEditingThis = editingItem?.id === item.id
                  const isCopiedThis = copiedId === item.id
                  const isImg = item.kind === 'image'
                  const libraryMatch = item.kind === 'image' ? findLibraryAssetMatch(item.rawItem.src, libraryAssets) : null
                  const displayImageSrc = item.kind === 'image' ? resolveDisplaySrc(item.rawItem.src, libraryMatch?.publicUrl) : undefined
                  const canLinkLibrary = Boolean(
                    libraryMatch &&
                    item.kind === 'image' &&
                    item.rawItem.src !== libraryMatch.publicUrl &&
                    item.rawItem.src !== toAbsoluteEmailUrl(libraryMatch.publicUrl)
                  )

                  return (
                    <TemplateResolversRow
                      key={item.id}
                      item={item}
                      isEditing={isEditingThis}
                      editInputValue={editInputValue}
                      onEditInputChange={setEditInputValue}
                      onSaveEdit={handleSaveEdit}
                      onCancelEdit={handleCancelEdit}
                      onStartEdit={handleStartEdit}
                      isCopied={isCopiedThis}
                      onCopy={handleCopy}
                      libraryMatch={libraryMatch}
                      displayImageSrc={displayImageSrc}
                      canLinkLibrary={canLinkLibrary}
                      onLinkImageToLibrary={handleLinkImageToLibrary}
                      onOpenMediaPickerForImage={(src) => {
                        setActiveReplaceImageSrc(src)
                        setIsMediaPickerOpen(true)
                      }}
                    />
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Media Picker Modal for selecting replacement image */}
      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => {
          setIsMediaPickerOpen(false)
          setActiveReplaceImageSrc(null)
        }}
        onSelect={handleSelectMediaForImage}
        title="Select Replacement Image from Library"
        acceptedTypes="image"
        context="site"
        initialFolderSlug={folderSlug || 'email-assets'}
      />
    </div>
  )
}
