'use client'

import React, { useState, useMemo, useCallback } from 'react'
import { Monitor, Smartphone, Edit3, Check } from 'lucide-react'
import {
  ArticleHero,
  ArticleFaqSection,
  BlogSidebarLayout,
  BlogLeftSidebar,
  type TocItem,
  BlogRightSidebar,
  AuthorBioCard,
  MobileTocAccordion,
  type StudioCohortWidget,
} from '@/components/blog'
import {
  type BlogDesignSystemConfig,
  DEFAULT_BLOG_DESIGN_CONFIG,
} from '@/lib/blog/blogDesignConfig'
import AnswerCard from '@/components/ui/AnswerCard'
import { getSiteBaseUrl } from '@/lib/seo/siteUrl'
import { FaqItem } from './types'
import {
  parseContentToEditableBlocks,
  serializeEditableBlocks,
} from '@/lib/blog/previewBlockParser'
import { EditablePreviewBody } from './EditablePreviewBody'
import { BlogProseBlock, renderInlineMarkdown } from '@/lib/blog/shortcodeParser'
import { interpolateBlogVariables } from '@/lib/blog/blogVariables'

export interface BlogPreviewPaneProps {
  viewMode: 'split' | 'editor' | 'preview'
  splitPercent: number
  previewDevice: 'desktop' | 'mobile'
  setPreviewDevice: (device: 'desktop' | 'mobile') => void
  showPreviewSidebars: boolean
  liveTocItems: TocItem[]
  title: string
  slug: string
  tags: string[]
  categoryDisplayName: string
  readingTime: string
  updatedDateText: string
  inShortLabel: string
  inShortText: string
  authorName: string
  authorRole?: string
  authorAvatarText: string
  authorAvatarImage?: string
  authorBio?: string
  featuredImage: string
  featuredImageAlt: string
  showFeaturedImageOnPage?: boolean
  showPreTextOnPage?: boolean
  showInShortOnPage?: boolean
  contentMarkdown: string
  syncedBlocksMap: Record<string, any>
  faqs: FaqItem[]
  faqTitle?: string
  designConfig?: BlogDesignSystemConfig
  preText?: string
  cohort?: StudioCohortWidget | null
  onContentChange?: (val: string) => void
  onTitleChange?: (val: string) => void
  onPreTextChange?: (val: string) => void
  onInShortChange?: (val: string) => void
  onInShortLabelChange?: (val: string) => void
  onFaqTitleChange?: (val: string) => void
}

export const BlogPreviewPane: React.FC<BlogPreviewPaneProps> = ({
  viewMode,
  splitPercent,
  previewDevice,
  setPreviewDevice,
  showPreviewSidebars,
  liveTocItems,
  title,
  slug,
  tags,
  categoryDisplayName,
  readingTime,
  updatedDateText,
  inShortLabel,
  inShortText,
  authorName,
  authorRole,
  authorAvatarText,
  authorAvatarImage,
  authorBio,
  featuredImage,
  featuredImageAlt,
  showFeaturedImageOnPage = true,
  showPreTextOnPage = true,
  showInShortOnPage = true,
  contentMarkdown,
  syncedBlocksMap,
  faqs,
  faqTitle,
  designConfig = DEFAULT_BLOG_DESIGN_CONFIG,
  preText = '',
  cohort,
  onContentChange,
  onTitleChange,
  onPreTextChange,
  onInShortChange,
  onInShortLabelChange,
  onFaqTitleChange,
}) => {
  const [isDirectEditEnabled, setIsDirectEditEnabled] = useState(false)
  const [lastEditFeedback, setLastEditFeedback] = useState(false)

  // Live Context Variables for Real-Time Variable Interpolation in Preview
  const liveVariables: Record<string, string> = useMemo(
    () => ({
      article_title: title || 'Untitled Article',
      title: title || 'Untitled Article',
      article_slug: slug || '',
      slug: slug || '',
      article_category: categoryDisplayName || 'Agentic AI',
      category: categoryDisplayName || 'Agentic AI',
      author_name: authorName || 'Juily Gite',
      reading_time: readingTime || '4 min read',
      publish_date: updatedDateText || '',
    }),
    [title, slug, categoryDisplayName, authorName, readingTime, updatedDateText]
  )

  // Only show the active category associated with this article in live preview
  const previewTopics = useMemo(
    () =>
      categoryDisplayName
        ? [
            {
              name: categoryDisplayName,
              href: slug ? `/blog?topic=${slug}` : '/blog',
              active: true,
            },
          ]
        : [],
    [categoryDisplayName, slug]
  )

  // Parse markdown into intro blocks (before first H2) and main blocks (first H2 onwards)
  const { introBlocks, mainBlocks, allBlocks } = useMemo(() => {
    return parseContentToEditableBlocks(contentMarkdown)
  }, [contentMarkdown])

  const handleUpdateBlock = useCallback(
    (blockId: string, newContent: string) => {
      if (!onContentChange) return
      const updated = allBlocks.map((b) => (b.id === blockId ? { ...b, content: newContent } : b))
      const serialized = serializeEditableBlocks(updated)
      onContentChange(serialized)
      setLastEditFeedback(true)
      setTimeout(() => setLastEditFeedback(false), 2000)
    },
    [allBlocks, onContentChange]
  )

  const renderContentBody = () => (
    <>
      {/* 1. Article Hero */}
      <ArticleHero
        category={categoryDisplayName}
        readTime={readingTime}
        updatedDate={updatedDateText}
        title={title || 'Article Title Preview'}
        isTitleEditable={isDirectEditEnabled}
        onTitleChange={onTitleChange}
        author={{
          name: authorName,
          avatarText: authorAvatarText,
          avatarImage: authorAvatarImage,
        }}
        featuredImage={
          featuredImage && showFeaturedImageOnPage
            ? {
                src: featuredImage,
                alt: featuredImageAlt,
              }
            : undefined
        }
      />

      {/* 2. Pre-Text / Opening Hook (Rendered if preText has text; else In-Short renders immediately below hero) */}
      {preText && preText.trim() && showPreTextOnPage && (
        <div className={`prose-si ${designConfig.bodyColor}`}>
          <span
            contentEditable={isDirectEditEnabled}
            suppressContentEditableWarning
            onBlur={(e) => onPreTextChange?.(e.currentTarget.innerText)}
            className={
              isDirectEditEnabled
                ? 'block cursor-text focus:outline-none border border-transparent focus:border-yellow rounded px-1'
                : 'block'
            }
          >
            <BlogProseBlock
              markdown={preText}
              designConfig={designConfig}
              variables={liveVariables}
            />
          </span>
        </div>
      )}

      {/* 3. Mobile TOC Accordion */}
      <MobileTocAccordion items={liveTocItems} />

      {/* 4. In Short AnswerCard */}
      {inShortText && showInShortOnPage && (
        <AnswerCard
          label={
            isDirectEditEnabled ? (
              <span
                contentEditable={isDirectEditEnabled}
                suppressContentEditableWarning
                onBlur={(e) => onInShortLabelChange?.(e.currentTarget.innerText)}
                className="cursor-text focus:outline-none border border-transparent focus:border-yellow rounded px-1"
                title="Click to edit In-Short heading directly"
              >
                {inShortLabel || 'In short · ' + (title || 'Article')}
              </span>
            ) : (
              interpolateBlogVariables(
                inShortLabel || 'In short · ' + (title || 'Article'),
                liveVariables
              )
            )
          }
        >
          {isDirectEditEnabled ? (
            <span
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => onInShortChange?.(e.currentTarget.innerText)}
              className="block cursor-text focus:outline-none border border-transparent focus:border-yellow rounded px-1"
            >
              {inShortText}
            </span>
          ) : (
            <span className="block">
              {renderInlineMarkdown(interpolateBlogVariables(inShortText, liveVariables))}
            </span>
          )}
        </AnswerCard>
      )}

      {/* 5. Main Content (all blocks from markdown) */}
      {allBlocks.length > 0 && (
        <EditablePreviewBody
          blocks={allBlocks}
          isEditable={isDirectEditEnabled}
          onUpdateBlock={handleUpdateBlock}
          syncedBlocksMap={syncedBlocksMap}
          designConfig={designConfig}
          variables={liveVariables}
        />
      )}

      {/* 6. FAQs (Rendered first if present, with live dynamic variables) */}
      {faqs.length > 0 && (
        <div className="mt-8 border-t border-[var(--line-2)]/40 pt-4">
          <ArticleFaqSection
            title={interpolateBlogVariables(
              faqTitle || `Questions about ${categoryDisplayName.toLowerCase()}`,
              liveVariables
            )}
            items={faqs.map((faq, idx) => ({
              id: faq.id || idx,
              question: interpolateBlogVariables(faq.question || '', liveVariables),
              answer: interpolateBlogVariables(faq.answer || '', liveVariables),
            }))}
            isTitleEditable={isDirectEditEnabled}
            onTitleChange={onFaqTitleChange}
          />
        </div>
      )}

      {/* 7. Author Bio Card */}
      <div className="my-8">
        <AuthorBioCard
          name={authorName}
          role={authorRole}
          bio={authorBio}
          avatarText={authorAvatarText}
          avatarImage={authorAvatarImage}
        />
      </div>
    </>
  )

  return (
    <div
      style={{
        width:
          viewMode === 'editor'
            ? '0%'
            : viewMode === 'preview'
            ? '100%'
            : `${100 - splitPercent}%`,
        display: viewMode === 'editor' ? 'none' : 'flex',
      }}
      className="flex flex-col bg-slate-100 overflow-hidden select-text"
    >
      {/* Preview Chrome Bar */}
      <div className="flex items-center justify-between border-b border-[var(--line-2)] bg-slate-50/90 px-4 py-2 shrink-0">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-fg-2">
            Live Preview
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Direct Edit in Preview Toggle */}
          {onContentChange && (
            <button
              type="button"
              onClick={() => setIsDirectEditEnabled((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-2xs font-semibold border transition-all cursor-pointer ${
                isDirectEditEnabled
                  ? 'bg-yellow text-ink border-[var(--ink)]/30 shadow-2xs font-bold'
                  : 'bg-white text-fg-2 border-[var(--line-2)] hover:text-ink hover:bg-slate-50'
              }`}
              title="Click to toggle direct inline editing directly inside preview"
            >
              <Edit3 className="w-3 h-3" />
              <span>{isDirectEditEnabled ? 'Direct Edit: ON' : 'Direct Edit'}</span>
            </button>
          )}

          {/* Device Switcher */}
          <div className="flex items-center bg-slate-200/80 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              className={`p-1 rounded text-xs transition-colors cursor-pointer ${
                previewDevice === 'desktop'
                  ? 'bg-white shadow-2xs text-ink'
                  : 'text-slate-600 hover:text-ink'
              }`}
              title="Desktop Preview"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              className={`p-1 rounded text-xs transition-colors cursor-pointer ${
                previewDevice === 'mobile'
                  ? 'bg-white shadow-2xs text-ink'
                  : 'text-slate-600 hover:text-ink'
              }`}
              title="Mobile Preview"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Direct Edit Helper Bar */}
      {isDirectEditEnabled && (
        <div className="bg-amber-50/90 border-b border-amber-200/80 px-4 py-1.5 flex items-center justify-between text-2xs text-amber-900 shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
            <span>Click any headline, paragraph, quote or title to edit directly. Syncs live to editor.</span>
          </div>
          {lastEditFeedback && (
            <span className="font-mono text-[10.5px] text-emerald-700 flex items-center gap-1 font-semibold">
              <Check className="w-3 h-3" /> Synced to editor
            </span>
          )}
        </div>
      )}

      {/* Preview Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center bg-canvas">
        <div
          className={`transition-all bg-canvas min-h-full ${
            previewDevice === 'mobile'
              ? 'w-[375px] shadow-lg rounded-[28px] border-4 border-slate-800 p-4 overflow-hidden'
              : showPreviewSidebars
              ? 'w-full max-w-[1360px]'
              : 'w-full max-w-4xl'
          }`}
        >
          {showPreviewSidebars ? (
            <BlogSidebarLayout
              leftSidebar={
                <BlogLeftSidebar
                  tocItems={liveTocItems}
                  shareTitle={`${title || 'Article'} | Studio Incubator`}
                  shareUrl={slug ? `${getSiteBaseUrl()}/post/${slug}` : undefined}
                />
              }
              rightSidebar={
                <BlogRightSidebar
                  inThisGuide={tags}
                  cohort={cohort}
                  topics={previewTopics}
                />
              }
            >
              {renderContentBody()}
            </BlogSidebarLayout>
          ) : (
            <div className="flex flex-col gap-7 w-full max-w-[800px] mx-auto py-2">
              {renderContentBody()}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
