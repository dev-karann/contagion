'use client'

import React from 'react'
import { type ContentBlock } from '@/db/schema'
import { type BlogDesignSystemConfig } from '@/lib/blog/blogDesignConfig'
import { BlogDesignDrawer } from '../BlogDesignDrawer'
import BlogImportModal, { type BlogImportSubmitMeta } from '../BlogImportModal'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'
import { CancelConfirmModal } from './CancelConfirmModal'
import { ComponentPickerModal } from './ComponentPickerModal'
import { BlogRevisionsDrawer } from '../BlogRevisionsDrawer'
import { VideoInsertModal } from './VideoInsertModal'
import { type BlogRevisionItem } from '@/lib/blog/blogRevisionTypes'

export interface EditorModalsContainerProps {
  isRevisionsDrawerOpen: boolean
  setIsRevisionsDrawerOpen: (val: boolean) => void
  postId?: number
  contentMarkdown: string
  onRestoreRevision: (rev: BlogRevisionItem) => void
  isDesignDrawerOpen: boolean
  setIsDesignDrawerOpen: (val: boolean) => void
  blogDesignConfig: BlogDesignSystemConfig
  setBlogDesignConfig: React.Dispatch<React.SetStateAction<BlogDesignSystemConfig>>
  isImportOpen: boolean
  setIsImportOpen: (val: boolean) => void
  onImport: (imported: any, meta?: BlogImportSubmitMeta) => void
  articleTitle?: string
  mediaPickerOpen: boolean
  setMediaPickerOpen: (val: boolean) => void
  onSelectMedia: (selected: { url: string; altText: string; filename: string }) => void
  showCancelModal: boolean
  setShowCancelModal: (val: boolean) => void
  onConfirmDiscard: () => void
  componentPickerOpen: boolean
  setComponentPickerOpen: (val: boolean) => void
  contentBlocks: ContentBlock[]
  onInsertBlock: (block: ContentBlock) => void
  copiedSnippet: string | null
  onCopySnippet: (text: string) => void
  showToast: (type: 'success' | 'error', message: string) => void
  isVideoModalOpen: boolean
  setIsVideoModalOpen: (val: boolean) => void
  onInsertVideo: (videoSnippet: string) => void
}

export const EditorModalsContainer: React.FC<EditorModalsContainerProps> = ({
  isRevisionsDrawerOpen,
  setIsRevisionsDrawerOpen,
  postId,
  contentMarkdown,
  onRestoreRevision,
  isDesignDrawerOpen,
  setIsDesignDrawerOpen,
  blogDesignConfig,
  setBlogDesignConfig,
  isImportOpen,
  setIsImportOpen,
  onImport,
  articleTitle,
  mediaPickerOpen,
  setMediaPickerOpen,
  onSelectMedia,
  showCancelModal,
  setShowCancelModal,
  onConfirmDiscard,
  componentPickerOpen,
  setComponentPickerOpen,
  contentBlocks,
  onInsertBlock,
  copiedSnippet,
  onCopySnippet,
  showToast,
  isVideoModalOpen,
  setIsVideoModalOpen,
  onInsertVideo,
}) => {
  return (
    <>
      {/* Video Block Insert Modal */}
      <VideoInsertModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        onInsertVideo={onInsertVideo}
      />

      {/* Article Revisions Drawer */}
      <BlogRevisionsDrawer
        isOpen={isRevisionsDrawerOpen}
        onClose={() => setIsRevisionsDrawerOpen(false)}
        postId={postId}
        currentContentMarkdown={contentMarkdown}
        onRestore={onRestoreRevision}
      />

      {/* Blog Design System Drawer */}
      <BlogDesignDrawer
        isOpen={isDesignDrawerOpen}
        onClose={() => setIsDesignDrawerOpen(false)}
        config={blogDesignConfig}
        onChangeConfig={setBlogDesignConfig}
        onNotify={showToast}
      />

      {/* 1-Click AI Import Modal */}
      <BlogImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImport={onImport}
        warnOnReplace={true}
        currentArticleTitle={articleTitle}
        currentPostId={postId}
      />

      {/* Media Library Picker Modal */}
      <MediaPickerModal
        isOpen={mediaPickerOpen}
        context="blog"
        initialFolderSlug="blog-assets"
        title="Select Article Image or Asset"
        onClose={() => setMediaPickerOpen(false)}
        onSelect={onSelectMedia}
      />

      {/* Unsaved Changes Confirmation Dialog */}
      <CancelConfirmModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirmDiscard={onConfirmDiscard}
      />

      {/* Component Library Modal */}
      <ComponentPickerModal
        isOpen={componentPickerOpen}
        onClose={() => setComponentPickerOpen(false)}
        contentBlocks={contentBlocks}
        onInsertBlock={onInsertBlock}
        copiedSnippet={copiedSnippet}
        onCopySnippet={onCopySnippet}
      />
    </>
  )
}
