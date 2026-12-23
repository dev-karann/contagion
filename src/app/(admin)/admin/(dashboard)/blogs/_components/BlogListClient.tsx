'use client'

import React, { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Plus,
  Trash2,
  BookOpen,
  Sparkles,
  FolderTree,
  Tag,
  Boxes,
  X,
  RotateCcw,
} from 'lucide-react'
import { type BlogPost, type BlogCategory } from '@/db/schema'
import { bulkUpdateBlogPostsAction } from '@/app/(admin)/_actions/blogActions'
import {
  softDeleteBlogPostAction,
  bulkSoftDeleteBlogPostsAction,
  restoreBlogPostFromTrashAction,
  bulkRestoreBlogPostsFromTrashAction,
  permanentlyDeleteBlogPostAction,
  bulkPermanentlyDeleteBlogPostsAction,
  emptyBlogTrashAction,
} from '@/app/(admin)/_actions/blogDeletionActions'
import { createBlogDraftFromImportAction } from '@/app/(admin)/_actions/blogImportActions'
import {
  type ActiveBlogLockInfo,
  checkOrAcquireBlogLockAction,
  getActiveBlogLocksAction,
} from '@/app/(admin)/_actions/blogLockActions'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { BlogEditorModal } from './BlogEditorModal'
import { QuickEditBlogDrawer } from './QuickEditBlogDrawer'
import BlogImportModal, { type BlogImportSubmitMeta } from './BlogImportModal'
import { AiArticleGeneratorModal } from './modals/AiArticleGeneratorModal'
import { CreateArticleModal } from './modals/CreateArticleModal'
import { BlogFilterBar } from './BlogFilterBar'
import { BlogTablePagination } from './BlogTablePagination'
import { BlogTableRow } from './BlogTableRow'
import { type ImportedBlogPostData } from '@/lib/blog/importParser'
import type { AdminUserData } from '@/app/(admin)/admin/_actions/userActions'
import { ConfirmDialog, ConfirmDialogConfig } from '@/components/ui/ConfirmDialog'
import { isBlogScheduled } from './types'

interface BlogListClientProps {
  initialPosts: BlogPost[]
  categories: BlogCategory[]
  authors?: AdminUserData[]
  initialActiveLocks?: Record<number, ActiveBlogLockInfo>
  currentUserId?: number
}

function normalizeImageSrc(src: string): string {
  if (!src) return ''
  // Strip http://localhost:PORT or http://127.0.0.1:PORT
  return src.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?=\/)/, '')
}

export const BlogListClient: React.FC<BlogListClientProps> = ({
  initialPosts,
  categories,
  authors = [],
  initialActiveLocks = {},
  currentUserId,
}) => {
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts)
  const [activeLocks, setActiveLocks] = useState<Record<number, ActiveBlogLockInfo>>(initialActiveLocks)
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [authorFilter, setAuthorFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [isPending, startTransition] = useTransition()

  // Batch Selection State
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [batchCategory, setBatchCategory] = useState<string>('')
  const [isBatchOperating, setIsBatchOperating] = useState(false)

  // Quick Edit Drawer State
  const [quickEditPost, setQuickEditPost] = useState<BlogPost | null>(null)

  // Full Modal State
  const [editorOpen, setEditorOpen] = useState(false)
  const [selectedPost, setSelectedPost] = useState<BlogPost | Partial<BlogPost> | null>(null)
  const [importOpen, setImportOpen] = useState(false)
  const [aiStudioOpen, setAiStudioOpen] = useState(false)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)

  // Auto-open create modal if navigated with ?create=true
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      if (params.get('create') === 'true' || params.get('new') === '1') {
        setCreateModalOpen(true)
      }
    }
  }, [])

  // Live poll for active editor locks every 5 seconds so editor status stays synced in real-time
  React.useEffect(() => {
    let isMounted = true
    const interval = setInterval(async () => {
      try {
        const locks = await getActiveBlogLocksAction()
        if (isMounted && locks) {
          setActiveLocks(locks)
        }
      } catch (err) {
        // silent catch
      }
    }, 5 * 1000)

    return () => {
      isMounted = false
      clearInterval(interval)
    }
  }, [])

  // Category options for CustomSelect (formatted with parent hierarchy)
  const categoryOptions = React.useMemo(() => {
    return categories.map((c) => {
      const parent = c.parentId ? categories.find((p) => p.id === c.parentId) : undefined
      return {
        value: c.slug,
        label: parent ? `${parent.name} → ${c.name}` : c.name,
        badge: parent ? 'sub' : undefined,
      }
    })
  }, [categories])

  // Available unique author names
  const availableAuthorNames = React.useMemo(() => {
    const names = new Set<string>()
    authors.forEach((a) => {
      if (a.name) names.add(a.name)
    })
    posts.forEach((p) => {
      if (p.authorName) names.add(p.authorName)
    })
    return Array.from(names).sort((a, b) => a.localeCompare(b))
  }, [authors, posts])

  // Active vs Trashed partitioning
  const counts = React.useMemo(() => {
    const active = posts.filter((p) => p.status !== 'trash')
    return {
      all: active.length,
      published: active.filter((p) => p.status === 'published' && !isBlogScheduled(p.status, p.publishedAt)).length,
      scheduled: active.filter((p) => isBlogScheduled(p.status, p.publishedAt)).length,
      draft: active.filter((p) => p.status === 'draft').length,
      archived: active.filter((p) => p.status === 'archived').length,
      trash: posts.filter((p) => p.status === 'trash').length,
    }
  }, [posts])

  // Filtered & Sorted posts
  const filteredAndSortedPosts = React.useMemo(() => {
    const q = search.toLowerCase().trim()

    const filtered = posts.filter((post) => {
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.slug.toLowerCase().includes(q) ||
        (post.authorName && post.authorName.toLowerCase().includes(q))

      const isPostScheduled = isBlogScheduled(post.status, post.publishedAt)
      const isTrash = post.status === 'trash'

      const matchesStatus =
        statusFilter === 'trash'
          ? isTrash
          : isTrash
          ? false
          : statusFilter === 'all'
          ? true
          : statusFilter === 'scheduled'
          ? isPostScheduled
          : statusFilter === 'published'
          ? post.status === 'published' && !isPostScheduled
          : post.status === statusFilter

      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(post.categorySlug) ||
        (post.tags && post.tags.some((t) => selectedCategories.includes(t)))

      const matchesAuthor =
        authorFilter === 'all' || post.authorName === authorFilter

      return matchesSearch && matchesStatus && matchesCategory && matchesAuthor
    })

    // Sort
    return filtered.sort((a, b) => {
      if (sortBy === 'oldest') {
        const timeA = new Date(a.publishedAt || a.createdAt).getTime()
        const timeB = new Date(b.publishedAt || b.createdAt).getTime()
        return timeA - timeB
      }
      if (sortBy === 'updated') {
        const timeA = new Date(a.updatedAt || a.createdAt).getTime()
        const timeB = new Date(b.updatedAt || b.createdAt).getTime()
        return timeB - timeA
      }
      if (sortBy === 'title-asc') {
        return a.title.localeCompare(b.title)
      }
      if (sortBy === 'title-desc') {
        return b.title.localeCompare(a.title)
      }
      if (sortBy === 'reading-time') {
        const numA = parseInt(a.readingTime || '0', 10) || 0
        const numB = parseInt(b.readingTime || '0', 10) || 0
        return numA - numB
      }
      // Default: 'newest'
      const timeA = new Date(a.publishedAt || a.createdAt).getTime()
      const timeB = new Date(b.publishedAt || b.createdAt).getTime()
      return timeB - timeA
    })
  }, [posts, search, statusFilter, selectedCategories, authorFilter, sortBy])

  // Active filter flag
  const hasActiveFilters =
    search.trim().length > 0 ||
    statusFilter !== 'all' ||
    selectedCategories.length > 0 ||
    authorFilter !== 'all' ||
    sortBy !== 'newest'

  // Pagination calculations
  const totalItems = filteredAndSortedPosts.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages)
  const startIndex = (safeCurrentPage - 1) * pageSize
  const endIndex = Math.min(startIndex + pageSize, totalItems)
  const paginatedPosts = filteredAndSortedPosts.slice(startIndex, endIndex)

  // Filter change handlers that reset current page
  const handleSearchChange = (val: string) => {
    setSearch(val)
    setCurrentPage(1)
  }
  const handleStatusFilterChange = (val: string) => {
    setStatusFilter(val)
    setSelectedIds(new Set())
    setCurrentPage(1)
  }
  const handleSelectedCategoriesChange = (cats: string[]) => {
    setSelectedCategories(cats)
    setCurrentPage(1)
  }
  const handleAuthorFilterChange = (val: string) => {
    setAuthorFilter(val)
    setCurrentPage(1)
  }
  const handleSortByChange = (val: string) => {
    setSortBy(val)
    setCurrentPage(1)
  }
  const handleResetFilters = () => {
    setSearch('')
    setStatusFilter('all')
    setSelectedCategories([])
    setAuthorFilter('all')
    setSortBy('newest')
    setCurrentPage(1)
  }

  // Selection Handlers (Current Page Context)
  const isAllCurrentPageSelected =
    paginatedPosts.length > 0 && paginatedPosts.every((p) => selectedIds.has(p.id))

  const toggleSelectPost = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const toggleSelectAll = () => {
    if (isAllCurrentPageSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        paginatedPosts.forEach((p) => next.delete(p.id))
        return next
      })
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        paginatedPosts.forEach((p) => next.add(p.id))
        return next
      })
    }
  }

  // Batch Actions
  const handleBulkStatusChange = async (newStatus: 'published' | 'draft' | 'archived') => {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    setIsBatchOperating(true)

    const res = await bulkUpdateBlogPostsAction(ids, { status: newStatus })
    setIsBatchOperating(false)

    if (res.success) {
      setPosts((prev) =>
        prev.map((p) => (selectedIds.has(p.id) ? { ...p, status: newStatus } : p))
      )
      setSelectedIds(new Set())
    } else {
      setConfirmDialog({
        isOpen: true,
        title: 'Bulk Update Failed',
        description: res.error || 'Failed to update selected articles.',
        confirmLabel: 'Dismiss',
        cancelLabel: '',
        variant: 'danger',
        onConfirm: () => {},
      })
    }
  }

  const handleBulkCategoryChange = async (catSlug: string) => {
    if (!catSlug) return
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    setIsBatchOperating(true)

    const res = await bulkUpdateBlogPostsAction(ids, { categorySlug: catSlug })
    setIsBatchOperating(false)

    if (res.success) {
      setPosts((prev) =>
        prev.map((p) => (selectedIds.has(p.id) ? { ...p, categorySlug: catSlug } : p))
      )
      setBatchCategory('')
      setSelectedIds(new Set())
    } else {
      setConfirmDialog({
        isOpen: true,
        title: 'Category Update Failed',
        description: res.error || 'Failed to update category for selected articles.',
        confirmLabel: 'Dismiss',
        cancelLabel: '',
        variant: 'danger',
        onConfirm: () => {},
      })
    }
  }

  const handleBulkDelete = () => {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return

    if (statusFilter === 'trash') {
      setConfirmDialog({
        isOpen: true,
        title: 'Permanently Delete Selected Articles',
        description: `Are you sure you want to permanently delete ${ids.length} trashed article(s) along with ALL revision history, SEO metadata, JSON-LD schemas, and redirects? This cannot be undone.`,
        confirmLabel: `Delete Forever (${ids.length})`,
        cancelLabel: 'Cancel',
        variant: 'danger',
        requireConfirmationText: 'CONFIRM',
        onConfirm: async () => {
          setIsBatchOperating(true)
          const res = await bulkPermanentlyDeleteBlogPostsAction(ids)
          setIsBatchOperating(false)

          if (res.success) {
            setPosts((prev) => prev.filter((p) => !selectedIds.has(p.id)))
            setSelectedIds(new Set())
          } else {
            setConfirmDialog({
              isOpen: true,
              title: 'Delete Failed',
              description: res.error || 'Failed to permanently delete selected articles.',
              confirmLabel: 'Dismiss',
              cancelLabel: '',
              variant: 'danger',
              onConfirm: () => {},
            })
          }
        },
      })
      return
    }

    setConfirmDialog({
      isOpen: true,
      title: 'Move Selected Articles to Trash',
      description: `Move ${ids.length} selected article(s) to Trash? They will be hidden from the website and can be restored anytime from the Trash tab.`,
      confirmLabel: `Move ${ids.length} to Trash`,
      cancelLabel: 'Cancel',
      variant: 'yellow',
      onConfirm: async () => {
        setIsBatchOperating(true)
        const res = await bulkSoftDeleteBlogPostsAction(ids)
        setIsBatchOperating(false)

        if (res.success) {
          setPosts((prev) =>
            prev.map((p) => (selectedIds.has(p.id) ? { ...p, status: 'trash', deletedAt: new Date() } : p))
          )
          setSelectedIds(new Set())
        } else {
          setConfirmDialog({
            isOpen: true,
            title: 'Move to Trash Failed',
            description: res.error || 'Failed to move selected articles to Trash.',
            confirmLabel: 'Dismiss',
            cancelLabel: '',
            variant: 'danger',
            onConfirm: () => {},
          })
        }
      },
    })
  }

  const handleBulkRestoreFromTrash = async () => {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    setIsBatchOperating(true)
    const res = await bulkRestoreBlogPostsFromTrashAction(ids)
    setIsBatchOperating(false)

    if (res.success) {
      setPosts((prev) =>
        prev.map((p) => (selectedIds.has(p.id) ? { ...p, status: 'draft', deletedAt: null } : p))
      )
      setSelectedIds(new Set())
    }
  }

  const handleDelete = (id: number, title: string) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Move Article to Trash',
      description: (
        <span>
          Move <strong className="text-[var(--ink)] font-semibold">&quot;{title}&quot;</strong> to Trash? It will be unpublished and hidden from the site. You can restore it or delete it forever from the Trash tab.
        </span>
      ),
      confirmLabel: 'Move to Trash',
      cancelLabel: 'Cancel',
      variant: 'yellow',
      onConfirm: async () => {
        startTransition(async () => {
          const res = await softDeleteBlogPostAction(id)
          if (res.success) {
            setPosts((prev) =>
              prev.map((p) => (p.id === id ? { ...p, status: 'trash', deletedAt: new Date() } : p))
            )
            setSelectedIds((prev) => {
              const next = new Set(prev)
              next.delete(id)
              return next
            })
          } else {
            setConfirmDialog({
              isOpen: true,
              title: 'Move to Trash Failed',
              description: res.error || 'Failed to move article to Trash.',
              confirmLabel: 'Dismiss',
              cancelLabel: '',
              variant: 'danger',
              onConfirm: () => {},
            })
          }
        })
      },
    })
  }

  const handleRestoreFromTrash = (id: number) => {
    startTransition(async () => {
      const res = await restoreBlogPostFromTrashAction(id)
      if (res.success) {
        setPosts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, status: 'draft', deletedAt: null } : p))
        )
      }
    })
  }

  const handlePermanentDelete = (id: number, title: string) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete Article Forever',
      description: (
        <span>
          Permanently erase <strong className="text-[var(--ink)] font-semibold">&quot;{title}&quot;</strong> along with ALL revision snapshots, SEO metadata, JSON-LD schemas, and redirects? This frees the URL slug and cannot be undone.
        </span>
      ),
      confirmLabel: 'Delete Forever',
      cancelLabel: 'Cancel',
      variant: 'danger',
      requireConfirmationText: 'CONFIRM',
      onConfirm: async () => {
        startTransition(async () => {
          const res = await permanentlyDeleteBlogPostAction(id)
          if (res.success) {
            setPosts((prev) => prev.filter((p) => p.id !== id))
            setSelectedIds((prev) => {
              const next = new Set(prev)
              next.delete(id)
              return next
            })
          } else {
            setConfirmDialog({
              isOpen: true,
              title: 'Permanent Delete Failed',
              description: res.error || 'Failed to delete article.',
              confirmLabel: 'Dismiss',
              cancelLabel: '',
              variant: 'danger',
              onConfirm: () => {},
            })
          }
        })
      },
    })
  }

  const handleEmptyTrash = () => {
    const trashCount = counts.trash
    if (trashCount === 0) return

    setConfirmDialog({
      isOpen: true,
      title: `Empty Trash (${trashCount} Article${trashCount > 1 ? 's' : ''})`,
      description: `Permanently delete all ${trashCount} article(s) in Trash along with ALL revision history, SEO metadata, JSON-LD schemas, and redirects? This cannot be undone.`,
      confirmLabel: 'Empty Trash Forever',
      cancelLabel: 'Cancel',
      variant: 'danger',
      requireConfirmationText: 'CONFIRM',
      onConfirm: async () => {
        startTransition(async () => {
          const res = await emptyBlogTrashAction()
          if (res.success) {
            setPosts((prev) => prev.filter((p) => p.status !== 'trash'))
            setSelectedIds(new Set())
          }
        })
      },
    })
  }

  const handleOpenNew = () => {
    router.push('/admin/blogs/new')
  }

  const handleOpenEdit = (post: BlogPost) => {
    router.push(`/admin/blogs/${post.id}`)
  }

  const handleQuickEdit = (post: BlogPost) => {
    const activeLock = activeLocks[post.id]
    const isLockedByMe = Boolean(activeLock && activeLock.userId === currentUserId)
    const isLockedByOther = Boolean(activeLock && !isLockedByMe)
    if (isLockedByOther && activeLock) {
      setConfirmDialog({
        isOpen: true,
        title: 'Article Currently Locked',
        description: `${activeLock.userName} is currently editing "${post.title}". To prevent conflicting edits, quick edit is disabled while another editor has the article open.`,
        confirmLabel: 'Understood',
        onConfirm: () => {},
      })
      return
    }
    setQuickEditPost(post)
  }

  const handleLockedClick = (post: BlogPost, activeLock: ActiveBlogLockInfo) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Article Currently Locked',
      description: `${activeLock.userName} is currently editing "${post.title}". To prevent overwriting work, only one user can edit at a time. Please ask ${activeLock.userName} to close their tab, or click "Check Again" below.`,
      confirmLabel: 'Check Again & Open',
      cancelLabel: 'Close',
      onConfirm: async () => {
        const check = await checkOrAcquireBlogLockAction(post.id, { acquireIfAvailable: true })
        if (check.isLocked && !check.isCurrentEditor) {
          alert(`${check.lockedBy?.name || 'Another editor'} is still actively editing this article.`)
        } else {
          window.open(`/admin/blogs/${post.uuid || post.id}`, '_blank')
        }
      },
    })
  }

  const handleImportSuccess = async (
    imported: ImportedBlogPostData,
    meta?: BlogImportSubmitMeta
  ) => {
    const res = await createBlogDraftFromImportAction(imported, {
      slugOverride: meta?.slugOverride,
      parseWarnings: meta?.parseWarnings,
    })
    if (!res.success || !res.data) {
      throw new Error(res.error || 'Failed to save imported draft to database.')
    }

    if (typeof window !== 'undefined' && Array.isArray(res.warnings) && res.warnings.length > 0) {
      const storageKey = `si_blog_import_warnings_${res.data.uuid || res.data.id}`
      try {
        window.sessionStorage.setItem(storageKey, JSON.stringify(res.warnings))
      } catch {
        // Ignore storage quota errors
      }
    }

    setPosts((prev) => [res.data!, ...prev])
    router.push(`/admin/blogs/${res.data.uuid || res.data.id}`)
  }

  const handlePostSaved = (saved: BlogPost) => {
    setPosts((prev) => {
      const idx = prev.findIndex((p) => p.id === saved.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = saved
        return next
      }
      return [saved, ...prev]
    })
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
              Blog &amp; Editorial CMS
            </h1>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-[var(--fg-2)] font-mono font-medium">
              {counts.all} Articles
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--fg-2)] max-w-xl">
            Publish educational articles, career guides, and interactive AI product design essays.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* View Switcher Tabs: Articles | Categories | Components */}
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 border border-[var(--line-2)]/60">
            <div className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[var(--ink)] shadow-2xs">
              <BookOpen className="w-3.5 h-3.5 text-blue-link" />
              <span>Articles</span>
            </div>
            <Link
              href="/admin/blogs/categories"
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[var(--fg-3)] hover:text-[var(--ink)] transition-colors"
            >
              <FolderTree className="w-3.5 h-3.5" />
              <span>Categories</span>
            </Link>
            <Link
              href="/admin/blogs/tags"
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[var(--fg-3)] hover:text-[var(--ink)] transition-colors"
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Tags</span>
            </Link>
            <Link
              href="/admin/blogs/components"
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[var(--fg-3)] hover:text-[var(--ink)] transition-colors"
            >
              <Boxes className="w-3.5 h-3.5" />
              <span>Components</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setAiStudioOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-xs tracking-tight transition-colors shadow-2xs cursor-pointer active:scale-[0.99]"
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>AI Article Studio</span>
          </button>

          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-[var(--ink)] font-semibold text-xs tracking-tight transition-colors shadow-2xs cursor-pointer active:scale-[0.99]"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>1-Click AI Import</span>
          </button>

          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] font-bold text-xs tracking-tight transition-colors shadow-2xs cursor-pointer active:scale-[0.99]"
          >
            <Plus className="w-4 h-4" />
            <span>Write New Article</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <BlogFilterBar
        search={search}
        onSearchChange={handleSearchChange}
        statusFilter={statusFilter}
        onStatusFilterChange={handleStatusFilterChange}
        selectedCategories={selectedCategories}
        onSelectedCategoriesChange={handleSelectedCategoriesChange}
        authorFilter={authorFilter}
        onAuthorFilterChange={handleAuthorFilterChange}
        sortBy={sortBy}
        onSortByChange={handleSortByChange}
        categories={categories}
        availableAuthorNames={availableAuthorNames}
        counts={counts}
        totalFiltered={totalItems}
        totalArticles={statusFilter === 'trash' ? counts.trash : counts.all}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        onEmptyTrash={handleEmptyTrash}
      />

      {/* Posts Table */}
      <div className="rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50/80 border-b border-[var(--line-2)] text-[var(--fg-3)] font-mono uppercase tracking-wider text-2xs">
              <tr>
                <th className="py-3 px-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={isAllCurrentPageSelected}
                    onChange={toggleSelectAll}
                    className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-0 cursor-pointer"
                    title={isAllCurrentPageSelected ? 'Deselect page' : 'Select all on current page'}
                  />
                </th>
                <th className="py-3.5 px-4">Article</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Read Time</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line-2)] bg-white">
              {paginatedPosts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[var(--dim)]">
                    No articles found matching criteria.
                  </td>
                </tr>
              ) : (
                paginatedPosts.map((post) => (
                  <BlogTableRow
                    key={post.id}
                    post={post}
                    isSelected={selectedIds.has(post.id)}
                    categoryObj={categories.find((c) => c.slug === post.categorySlug)}
                    activeLock={activeLocks[post.id]}
                    currentUserId={currentUserId}
                    isPending={isPending}
                    onToggleSelect={toggleSelectPost}
                    onQuickEdit={handleQuickEdit}
                    onDelete={handleDelete}
                    onRestore={(id) => handleRestoreFromTrash(id)}
                    onPermanentDelete={handlePermanentDelete}
                    onLockedClick={handleLockedClick}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination */}
        <BlogTablePagination
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          totalItems={totalItems}
          startIndex={startIndex}
          endIndex={endIndex}
          onPageChange={(page) => setCurrentPage(page)}
          onPageSizeChange={(size) => {
            setPageSize(size)
            setCurrentPage(1)
          }}
        />
      </div>

      {/* Sticky Floating Batch Action Bar */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 rounded-2xl border border-[var(--ink)]/20 bg-slate-900 text-white px-4 py-2.5 shadow-2xl animate-in slide-in-from-bottom-5 duration-150">
          <div className="flex items-center gap-2 pr-2 border-r border-slate-700">
            <span className="h-2 w-2 rounded-full bg-[var(--yellow)] animate-pulse" />
            <span className="text-xs font-bold font-mono">
              {selectedIds.size} selected
            </span>
          </div>

          {statusFilter === 'trash' ? (
            <>
              <button
                type="button"
                disabled={isBatchOperating}
                onClick={handleBulkRestoreFromTrash}
                className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-500 transition-colors cursor-pointer inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restore to Draft
              </button>
              <button
                type="button"
                disabled={isBatchOperating}
                onClick={handleBulkDelete}
                className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-bold text-white hover:bg-rose-500 transition-colors cursor-pointer flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Forever
              </button>
            </>
          ) : (
            <>
              {/* Bulk Status */}
              <button
                type="button"
                disabled={isBatchOperating}
                onClick={() => handleBulkStatusChange('published')}
                className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-500 transition-colors cursor-pointer"
              >
                Publish
              </button>
              <button
                type="button"
                disabled={isBatchOperating}
                onClick={() => handleBulkStatusChange('draft')}
                className="rounded-lg bg-amber-600 px-3 py-1 text-xs font-bold text-white hover:bg-amber-500 transition-colors cursor-pointer"
              >
                Move to Draft
              </button>

              {/* Bulk Category Assign */}
              <div className="w-44 text-ink">
                <CustomSelect
                  value={batchCategory}
                  onChange={(val) => {
                    setBatchCategory(val)
                    handleBulkCategoryChange(val)
                  }}
                  searchable
                  searchPlaceholder="Search category to assign..."
                  placeholder="Assign Category..."
                  options={categoryOptions}
                />
              </div>

              {/* Bulk Move to Trash */}
              <button
                type="button"
                disabled={isBatchOperating}
                onClick={handleBulkDelete}
                className="rounded-lg border border-rose-500/50 bg-rose-950/60 text-rose-300 px-2.5 py-1 text-xs font-semibold hover:bg-rose-900 transition-colors cursor-pointer flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Move to Trash
              </button>
            </>
          )}

          {/* Deselect All */}
          <button
            type="button"
            onClick={() => setSelectedIds(new Set())}
            className="text-slate-400 hover:text-white p-1 rounded transition-colors cursor-pointer ml-1"
            title="Deselect all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Quick Edit Drawer */}
      <QuickEditBlogDrawer
        isOpen={!!quickEditPost}
        post={quickEditPost}
        categories={categories}
        authors={authors}
        onClose={() => setQuickEditPost(null)}
        onSaved={handlePostSaved}
        onOpenFullEditor={handleOpenEdit}
      />

      {/* Full Blog Editor Modal */}
      <BlogEditorModal
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        initialPost={selectedPost}
        categories={categories}
        authors={authors}
        onSaved={handlePostSaved}
      />

      {/* 1-Click AI Import Modal */}
      <BlogImportModal
        isOpen={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={handleImportSuccess}
      />

      {/* In-App AI Article Studio Modal */}
      <AiArticleGeneratorModal
        isOpen={aiStudioOpen}
        onClose={() => setAiStudioOpen(false)}
        onSuccess={(newArticle) => {
          setPosts((prev) => [newArticle, ...prev])
        }}
        categories={categories}
        adminUsers={authors}
      />

      {/* New Article Creation Modal */}
      <CreateArticleModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        categories={categories}
      />

      <ConfirmDialog dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />
    </div>
  )
}

export default BlogListClient
