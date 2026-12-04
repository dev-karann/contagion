'use client'

import React, { useEffect, useState, useRef } from 'react'
import { FileText, Loader2 } from 'lucide-react'

export interface PdfThumbnailProps {
  url: string
  filename?: string
  className?: string
  compact?: boolean
  showBadge?: boolean
}

// In-memory global cache across all rendered thumbnail cards during the user's session
const thumbnailCache = new Map<string, string>()

// Ensure PDF.js script is loaded only once
let pdfjsPromise: Promise<any> | null = null

function loadPdfJs(): Promise<any> {
  if (typeof window === 'undefined') return Promise.reject(new Error('Window unavailable'))
  if ((window as any).pdfjsLib) return Promise.resolve((window as any).pdfjsLib)
  if (pdfjsPromise) return pdfjsPromise

  pdfjsPromise = new Promise((resolve, reject) => {
    // Check if script element already exists
    const existing = document.querySelector('script[src*="pdf.min.js"]')
    if (existing) {
      existing.addEventListener('load', () => {
        const lib = (window as any).pdfjsLib
        if (lib) {
          lib.GlobalWorkerOptions.workerSrc =
            'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
          resolve(lib)
        } else {
          resolve(null)
        }
      })
      return
    }

    const script = document.createElement('script')
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'
    script.async = true
    script.onload = () => {
      const lib = (window as any).pdfjsLib
      if (lib) {
        lib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
        resolve(lib)
      } else {
        reject(new Error('PDF.js failed to initialize'))
      }
    }
    script.onerror = () => reject(new Error('Failed to load PDF.js from CDN'))
    document.head.appendChild(script)
  })

  return pdfjsPromise
}

export function PdfThumbnail({
  url,
  filename,
  className = '',
  compact = false,
  showBadge = true,
}: PdfThumbnailProps) {
  const [thumbUrl, setThumbUrl] = useState<string | null>(thumbnailCache.get(url) || null)
  const [loading, setLoading] = useState(!thumbnailCache.has(url))
  const [hasError, setHasError] = useState(false)
  const isMounted = useRef(true)

  useEffect(() => {
    isMounted.current = true
    if (!url) {
      setLoading(false)
      return
    }

    if (thumbnailCache.has(url)) {
      setThumbUrl(thumbnailCache.get(url)!)
      setLoading(false)
      return
    }

    let isCancelled = false

    const generateThumbnail = async () => {
      try {
        setLoading(true)
        const pdfjs = await loadPdfJs()
        if (isCancelled || !pdfjs) return

        let pdfDoc: any = null

        // 1. Try loading directly first
        try {
          const task = pdfjs.getDocument({
            url,
            withCredentials: false,
          })
          pdfDoc = await task.promise
        } catch (directErr) {
          // 2. If direct fetch fails (e.g. CORS on external R2 domain), retry via our local proxy
          if (!isCancelled) {
            const proxyUrl = `/api/media/pdf-proxy?url=${encodeURIComponent(url)}`
            const proxyTask = pdfjs.getDocument({
              url: proxyUrl,
              withCredentials: false,
            })
            pdfDoc = await proxyTask.promise
          }
        }

        if (isCancelled || !pdfDoc) return

        // Fetch page 1 for the cover preview
        const page = await pdfDoc.getPage(1)
        if (isCancelled) return

        // Render at high-DPI resolution for crisp text & graphics
        const unscaledViewport = page.getViewport({ scale: 1.0 })
        const targetWidth = compact ? 80 : 320
        const scale = (targetWidth / unscaledViewport.width) * (typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1)
        const viewport = page.getViewport({ scale })

        const canvas = document.createElement('canvas')
        canvas.width = viewport.width
        canvas.height = viewport.height
        const ctx = canvas.getContext('2d', { alpha: false })

        if (!ctx) throw new Error('Could not get 2D canvas context')

        // White background for documents
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        await page.render({
          canvasContext: ctx,
          viewport,
        }).promise

        if (isCancelled) return

        const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
        thumbnailCache.set(url, dataUrl)

        if (isMounted.current) {
          setThumbUrl(dataUrl)
          setLoading(false)
        }
      } catch (err) {
        if (!isCancelled && isMounted.current) {
          setHasError(true)
          setLoading(false)
        }
      }
    }

    generateThumbnail()

    return () => {
      isCancelled = true
      isMounted.current = false
    }
  }, [url, compact])

  // Successful rendered thumbnail
  if (thumbUrl) {
    if (compact) {
      return (
        <div className={`relative w-full h-full flex items-center justify-center overflow-hidden bg-white ${className}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={thumbUrl}
            alt={filename || 'PDF Preview'}
            className="w-full h-full object-cover"
          />
        </div>
      )
    }

    return (
      <div className={`relative w-full h-full flex items-center justify-center p-2 overflow-hidden bg-slate-50/70 ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumbUrl}
          alt={filename || 'PDF Preview'}
          className="max-w-full max-h-full object-contain rounded-md shadow-xs border border-slate-200 transition-transform duration-300 group-hover:scale-105"
        />
        {showBadge && (
          <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-red-600/95 text-white font-mono text-3xs font-bold shadow-xs pointer-events-none flex items-center gap-1">
            <span>PDF</span>
          </div>
        )}
      </div>
    )
  }

  // Fallback while generating or if failed
  if (compact) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-red-50 text-red-600">
        {loading ? <Loader2 className="w-3 h-3 animate-spin text-red-400" /> : <FileText className="w-4 h-4" />}
      </div>
    )
  }

  return (
    <div className={`flex flex-col items-center justify-center p-3 text-center ${className}`}>
      <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center mb-1.5 shadow-2xs relative">
        <FileText className="w-5 h-5" />
        {loading && (
          <div className="absolute inset-0 bg-red-100/90 rounded-xl flex items-center justify-center">
            <Loader2 className="w-4 h-4 animate-spin text-red-600" />
          </div>
        )}
      </div>
      <span className="font-mono text-2xs uppercase tracking-wider text-red-700 font-bold">
        {loading ? 'Rendering...' : 'PDF Document'}
      </span>
      {loading && (
        <span className="font-mono text-3xs text-[var(--dim)] mt-0.5">
          Generating cover...
        </span>
      )}
    </div>
  )
}
