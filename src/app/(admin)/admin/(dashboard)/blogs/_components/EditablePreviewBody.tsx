'use client'

import React from 'react'
import {
  type BlogDesignSystemConfig,
  DEFAULT_BLOG_DESIGN_CONFIG,
} from '@/lib/blog/blogDesignConfig'
import {
  BlogContentRenderer,
  renderInlineMarkdown,
} from '@/lib/blog/shortcodeParser'
import { interpolateBlogVariables } from '@/lib/blog/blogVariables'
import { type PreviewEditableBlock } from '@/lib/blog/previewBlockParser'

export interface EditablePreviewBodyProps {
  blocks: PreviewEditableBlock[]
  isEditable: boolean
  onUpdateBlock: (blockId: string, newContent: string) => void
  syncedBlocksMap: Record<string, any>
  designConfig?: BlogDesignSystemConfig
  variables?: Record<string, string>
}

export const EditablePreviewBody: React.FC<EditablePreviewBodyProps> = ({
  blocks,
  isEditable,
  onUpdateBlock,
  syncedBlocksMap,
  designConfig = DEFAULT_BLOG_DESIGN_CONFIG,
  variables,
}) => {
  const cfg = designConfig

  return (
    <div className={`flex flex-col ${cfg.paragraphSpacing}`}>
      {blocks.map((block) => {
        // 1. Embedded Component (Shortcode, Custom HTML & SVG)
        // Kept atomic and rendered natively without text-editing interference
        if (block.type === 'component') {
          return (
            <div key={block.id} className="my-2">
              <BlogContentRenderer
                content={block.raw}
                syncedBlocks={syncedBlocksMap}
                designConfig={designConfig}
                variables={variables}
                isEditorPreview
              />
            </div>
          )
        }

        // 2. Standalone Markdown Image
        if (block.type === 'image') {
          return (
            <div key={block.id} className="my-2">
              <BlogContentRenderer
                content={block.raw}
                syncedBlocks={syncedBlocksMap}
                designConfig={designConfig}
                variables={variables}
              />
            </div>
          )
        }

        // 3. Markdown Table
        if (block.type === 'table') {
          return (
            <div key={block.id} className="my-2">
              <BlogContentRenderer
                content={block.raw}
                syncedBlocks={syncedBlocksMap}
                designConfig={designConfig}
                variables={variables}
              />
            </div>
          )
        }

        // 4. Unordered / Ordered List
        if (block.type === 'list') {
          return (
            <div key={block.id} className="my-1">
              <BlogContentRenderer
                content={block.raw}
                syncedBlocks={syncedBlocksMap}
                designConfig={designConfig}
                variables={variables}
              />
            </div>
          )
        }

        // 5. H2 Heading (Directly Editable)
        if (block.type === 'h2') {
          const headingId = block.content
            .toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-')

          if (!isEditable) {
            return (
              <h2
                key={block.id}
                id={headingId}
                className={`${cfg.h2Size} ${cfg.h2Weight} ${cfg.h2Spacing} tracking-tight text-ink scroll-mt-28 first:pt-0`}
              >
                {renderInlineMarkdown(interpolateBlogVariables(block.content, variables))}
              </h2>
            )
          }

          return (
            <h2
              key={block.id}
              id={headingId}
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => onUpdateBlock(block.id, e.currentTarget.innerText)}
              className={`${cfg.h2Size} ${cfg.h2Weight} ${cfg.h2Spacing} tracking-tight text-ink scroll-mt-28 first:pt-0 transition-colors hover:bg-amber-50/60 focus:bg-amber-50/80 focus:outline-none border border-transparent focus:border-yellow rounded px-1.5 -mx-1.5 cursor-text`}
            >
              {block.content}
            </h2>
          )
        }

        // 6. H3 Heading (Directly Editable)
        if (block.type === 'h3') {
          const headingId = block.content
            .toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-')

          if (!isEditable) {
            return (
              <h3
                key={block.id}
                id={headingId}
                className={`${cfg.h3Size} ${cfg.h3Weight} pt-3 pb-0.5 tracking-tight text-ink scroll-mt-28 first:pt-0`}
              >
                {renderInlineMarkdown(interpolateBlogVariables(block.content, variables))}
              </h3>
            )
          }

          return (
            <h3
              key={block.id}
              id={headingId}
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => onUpdateBlock(block.id, e.currentTarget.innerText)}
              className={`${cfg.h3Size} ${cfg.h3Weight} pt-3 pb-0.5 tracking-tight text-ink scroll-mt-28 first:pt-0 transition-colors hover:bg-amber-50/60 focus:bg-amber-50/80 focus:outline-none border border-transparent focus:border-yellow rounded px-1.5 -mx-1.5 cursor-text`}
            >
              {block.content}
            </h3>
          )
        }

        // 7. Blockquote (Directly Editable)
        if (block.type === 'blockquote') {
          if (!isEditable) {
            return (
              <blockquote
                key={block.id}
                className={`border-l-3 ${cfg.quoteBorderColor} pl-4 py-2 italic my-3 ${cfg.bodySize} ${cfg.bodyLineHeight} text-ink bg-slate-50/60 rounded-r-xl`}
              >
                {renderInlineMarkdown(interpolateBlogVariables(block.content, variables))}
              </blockquote>
            )
          }

          return (
            <blockquote
              key={block.id}
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => onUpdateBlock(block.id, e.currentTarget.innerText)}
              className={`border-l-3 ${cfg.quoteBorderColor} pl-4 py-2 italic my-3 ${cfg.bodySize} ${cfg.bodyLineHeight} text-ink bg-slate-50/60 rounded-r-xl transition-colors hover:bg-amber-50/50 focus:bg-amber-50/80 focus:outline-none border border-transparent focus:border-yellow cursor-text`}
            >
              {block.content}
            </blockquote>
          )
        }

        // 8. Regular Paragraph Prose (Directly Editable)
        if (!isEditable) {
          return (
            <p
              key={block.id}
              className={`${cfg.bodySize} ${cfg.bodyLineHeight} ${cfg.bodyColor}`}
            >
              {renderInlineMarkdown(interpolateBlogVariables(block.content, variables))}
            </p>
          )
        }

        return (
          <p
            key={block.id}
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => onUpdateBlock(block.id, e.currentTarget.innerText)}
            className={`${cfg.bodySize} ${cfg.bodyLineHeight} ${cfg.bodyColor} transition-colors hover:bg-amber-50/60 focus:bg-amber-50/80 focus:outline-none border border-transparent focus:border-yellow rounded px-1.5 -mx-1.5 cursor-text`}
          >
            {block.content}
          </p>
        )
      })}
    </div>
  )
}
