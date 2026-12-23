'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  Edit2,
  Trash2,
  Eye,
  SlidersHorizontal,
  Lock,
  BookOpen,
  RotateCcw,
} from 'lucide-react'
import { type BlogPost, type BlogCategory } from '@/db/schema'
import { type ActiveBlogLockInfo } from '@/app/(admin)/_actions/blogLockActions'
import {
  formatIsoToDisplay,
  formatIstTimeDisplay,
  isBlogScheduled,
  parseToIsoDate,
} from './types'

function normalizeImageSrc(src: string): string {
  if (!src) return ''
  return src.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?=\/)/, '')
}

export interface BlogTableRowProps {
  post: BlogPost
  isSelected: boolean
  categoryObj?: BlogCategory
  activeLock?: ActiveBlogLockInfo
  currentUserId?: number
  isPending: boolean
  onToggleSelect: (id: number) => void
  onQuickEdit: (post: BlogPost) => void
  onDelete: (id: number, title: string) => void
  onRestore?: (id: number, title: string) => void
  onPermanentDelete?: (id: number, title: string) => void
  onLockedClick: (post: BlogPost, activeLock: ActiveBlogLockInfo) => void
}

export const BlogTableRow: React.FC<BlogTableRowProps> = ({
  post,
  isSelected,
  categoryObj,
  activeLock,
  currentUserId,
  isPending,
  onToggleSelect,
  onQuickEdit,
  onDelete,
  onRestore,
  onPermanentDelete,
  onLockedClick,
}) => {
  const isLockedByMe = Boolean(activeLock && activeLock.userId === currentUserId)
  const isLockedByOther = Boolean(activeLock && !isLockedByMe)
  const isScheduled = isBlogScheduled(post.status, post.publishedAt)
  const isTrash = post.status === 'trash'

  return (
    <tr
      className={`transition-colors ${
        isSelected ? 'bg-amber-50/40' : 'hover:bg-slate-50/60'
      }`}
    >
      {/* Checkbox */}
      <td className="py-3 px-3 text-center">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onToggleSelect(post.id)}
          className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-0 cursor-pointer"
        />
      </td>

      {/* Article Details */}
      <td className="py-3.5 px-4">
        <div className="flex items-center gap-3">
          <div className="relative w-12 h-8 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
            {post.featuredImage ? (
              <Image
                src={normalizeImageSrc(post.featuredImage)}
                alt={post.title}
                fill
                sizes="48px"
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[var(--dim)]">
                <BookOpen className="w-4 h-4" />
              </div>
            )}
          </div>
          <div className="min-w-0 max-w-sm">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-semibold text-xs text-[var(--ink)] block truncate">
                {post.title}
              </span>
              {post.generatedByAi && (
                <span
                  className="px-1.5 py-0.5 rounded text-2xs font-mono font-bold bg-amber-100 text-amber-800 border border-amber-200 shrink-0"
                  title="Generated via AI Gateway / MCP"
                >
                  🤖 AI
                </span>
              )}
              {activeLock && (
                <span
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-2xs font-mono font-bold shrink-0 ${
                    isLockedByMe
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                      : 'bg-amber-100/90 text-amber-900 border border-amber-300 animate-pulse'
                  }`}
                  title={
                    isLockedByMe
                      ? 'You are currently editing this article'
                      : `${activeLock.userName} is currently editing this article`
                  }
                >
                  <Lock className="w-2.5 h-2.5" />
                  <span>{isLockedByMe ? 'You editing' : `${activeLock.userName} editing`}</span>
                </span>
              )}
            </div>
            <span className="text-[11px] text-[var(--dim)] font-mono block truncate">
              /blog/{post.slug}
            </span>
          </div>
        </div>
      </td>

      {/* Category */}
      <td className="py-3.5 px-4">
        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono text-2xs font-medium border border-slate-200">
          {categoryObj ? categoryObj.name : post.categorySlug}
        </span>
      </td>

      {/* Status */}
      <td className="py-3.5 px-4">
        {isTrash ? (
          <span className="inline-flex items-center gap-1.5 text-2xs font-mono font-semibold px-2 py-0.5 rounded-full border bg-rose-50 text-rose-700 border-rose-200">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <span>Trash</span>
          </span>
        ) : isScheduled ? (
          <span className="inline-flex items-center gap-1.5 text-2xs font-mono font-semibold px-2 py-0.5 rounded-full border bg-purple-50 text-purple-800 border-purple-200">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shadow-[0_0_6px_#a855f7] animate-pulse" />
            <span>Scheduled</span>
          </span>
        ) : (
          <span
            className={`inline-flex items-center gap-1.5 text-2xs font-mono font-semibold px-2 py-0.5 rounded-full border ${
              post.status === 'published'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                post.status === 'published'
                  ? 'bg-emerald-500 shadow-[0_0_6px_#10b981]'
                  : 'bg-amber-500'
              }`}
            />
            <span className="capitalize">{post.status}</span>
          </span>
        )}
      </td>

      {/* Read Time */}
      <td className="py-3.5 px-4 text-xs text-[var(--fg-2)] font-mono">
        {post.readingTime || '4 min read'}
      </td>

      {/* Date */}
      <td className="py-3.5 px-4 text-xs text-[var(--dim)]">
        {isScheduled && post.publishedAt ? (
          <div>
            <span className="block text-ink font-medium">
              {formatIsoToDisplay(parseToIsoDate(post.publishedAt))}
            </span>
            <span className="text-[10.5px] font-mono text-purple-700 block">
              {formatIstTimeDisplay(post.publishedAt)}
            </span>
          </div>
        ) : (
          post.updatedDateText ||
          new Date(post.publishedAt || post.createdAt).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })
        )}
      </td>

      {/* Actions */}
      <td className="py-3.5 px-4 text-right">
        {isTrash ? (
          <div className="flex items-center justify-end gap-1.5">
            {onRestore && (
              <button
                type="button"
                onClick={() => onRestore(post.id, post.title)}
                disabled={isPending}
                className="px-2.5 py-1 rounded-lg border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-xs font-semibold text-emerald-800 transition-colors inline-flex items-center gap-1 cursor-pointer"
                title="Restore article back to Drafts"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Restore</span>
              </button>
            )}
            {onPermanentDelete && (
              <button
                type="button"
                onClick={() => onPermanentDelete(post.id, post.title)}
                disabled={isPending}
                className="px-2.5 py-1 rounded-lg border border-rose-300 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-700 transition-colors inline-flex items-center gap-1 cursor-pointer"
                title="Delete forever (removes all revisions, SEO metadata, schemas & redirects)"
              >
                <Trash2 className="w-3 h-3" />
                <span>Delete Forever</span>
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-end gap-1.5">
            {/* Quick Edit Drawer Trigger */}
            <button
              type="button"
              onClick={() => onQuickEdit(post)}
              className="px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-[var(--ink)] transition-colors inline-flex items-center gap-1 cursor-pointer shadow-2xs"
              title={isLockedByOther ? `Currently edited by ${activeLock?.userName}` : 'Open Quick Edit drawer'}
            >
              <SlidersHorizontal className="w-3 h-3 text-blue-link" />
              <span>Quick</span>
            </button>

            {post.status === 'published' && !isScheduled ? (
              <Link
                href={`/blog/${post.slug}`}
                target="_blank"
                className="p-1.5 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-50 text-[var(--fg-2)] hover:text-[var(--ink)] transition-colors inline-flex items-center"
                title="View live published article"
              >
                <Eye className="w-3.5 h-3.5" />
              </Link>
            ) : post.uuid ? (
              <Link
                href={`/blog/preview/${post.uuid}`}
                target="_blank"
                className="p-1.5 rounded-lg border border-amber-300/80 bg-amber-50/70 hover:bg-amber-100 text-amber-700 transition-colors inline-flex items-center"
                title="View secret draft preview (not public)"
              >
                <Eye className="w-3.5 h-3.5 text-amber-600" />
              </Link>
            ) : (
              <span
                className="p-1.5 rounded-lg border border-[var(--line-2)] bg-slate-50 text-slate-300 inline-flex items-center cursor-not-allowed"
                title="Draft article (unpublished)"
              >
                <Eye className="w-3.5 h-3.5" />
              </span>
            )}

            <Link
              href={`/admin/blogs/${post.uuid || post.id}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (isLockedByOther && activeLock) {
                  e.preventDefault()
                  onLockedClick(post, activeLock)
                }
              }}
              className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors inline-flex items-center gap-1 cursor-pointer ${
                isLockedByOther
                  ? 'border-amber-300 bg-amber-50/70 hover:bg-amber-100 text-amber-800'
                  : 'border-[var(--line-2)] bg-white hover:bg-slate-50 text-[var(--ink)]'
              }`}
              title={isLockedByOther ? `Locked by ${activeLock?.userName}` : 'Open editor in new tab'}
            >
              {isLockedByOther ? (
                <Lock className="w-3 h-3 text-amber-600" />
              ) : (
                <Edit2 className="w-3 h-3 text-[var(--dim)]" />
              )}
              <span>Edit</span>
            </Link>

            <button
              type="button"
              onClick={() => onDelete(post.id, post.title)}
              disabled={isPending}
              className="p-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-600 transition-colors cursor-pointer"
              title="Move to Trash"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </td>
    </tr>
  )
}
