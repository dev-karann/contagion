'use client'

import React, { useState } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { cdnAsset } from '@/lib/cdn'

interface GalleryItem {
  src: string
  alt?: string
  caption?: string
}

interface MediaGallerySectionProps {
  data: Record<string, unknown>
}

export const MediaGallerySection: React.FC<MediaGallerySectionProps> = ({ data }) => {
  const eyebrow = typeof data.eyebrow === 'string' ? data.eyebrow.trim() : ''
  const heading = typeof data.heading === 'string' ? data.heading.trim() : ''
  const columns =
    data.columns === '3' || data.columns === 'featured' ? data.columns : '2'

  const rawItems = Array.isArray(data.items) ? (data.items as GalleryItem[]) : []
  const items = rawItems
    .filter((i) => i && typeof i.src === 'string' && i.src.trim().length > 0)
    .map((i) => ({
      src: cdnAsset(i.src.trim()),
      alt: i.alt || 'Case study gallery image',
      caption: i.caption || '',
    }))

  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  if (items.length === 0) return null

  const gridClass =
    columns === '3'
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-1 md:grid-cols-2'

  return (
    <section
      data-nav-theme="light"
      className="w-full bg-white py-14 md:py-20"
      aria-label={heading || 'Media gallery'}
    >
      <div className="wrap space-y-8">
        {(eyebrow || heading) && (
          <div className="space-y-2">
            {eyebrow && (
              <p className="text-xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
                {eyebrow}
              </p>
            )}
            {heading && (
              <h2 className="text-[26px] md:text-[34px] font-medium text-black leading-tight">
                {heading}
              </h2>
            )}
          </div>
        )}

        <div className={`grid ${gridClass} gap-5 md:gap-6`}>
          {items.map((item, idx) => {
            const isFeaturedFirst = columns === 'featured' && idx === 0
            return (
              <figure
                key={`${item.src}-${idx}`}
                className={isFeaturedFirst ? 'md:col-span-2' : ''}
              >
                <button
                  type="button"
                  onClick={() => {
                    setLightboxIndex(idx)
                    setLightboxOpen(true)
                  }}
                  className="group relative block w-full overflow-hidden rounded-xl border border-[var(--line-2)] bg-[var(--bg)] cursor-zoom-in text-left"
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    className={`w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] ${
                      isFeaturedFirst ? 'aspect-[16/9]' : 'aspect-[4/3]'
                    }`}
                  />
                </button>
                {item.caption && (
                  <figcaption className="mt-2 text-xs font-mono text-[var(--fg-3)]">
                    {item.caption}
                  </figcaption>
                )}
              </figure>
            )
          })}
        </div>
      </div>

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            aria-label="Close lightbox"
          >
            <X className="w-5 h-5" />
          </button>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setLightboxIndex((prev) => (prev - 1 + items.length) % items.length)
                }}
                className="absolute left-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setLightboxIndex((prev) => (prev + 1) % items.length)
                }}
                className="absolute right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div className="max-w-5xl max-h-[85vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <img
              src={items[lightboxIndex]?.src}
              alt={items[lightboxIndex]?.alt}
              className="max-h-[78vh] w-auto object-contain rounded-lg"
            />
            {items[lightboxIndex]?.caption && (
              <p className="mt-3 text-xs font-mono text-white/80 text-center">
                {items[lightboxIndex].caption}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

export default MediaGallerySection
