'use client'

import React, { useState, useTransition, useMemo, useEffect } from 'react'
import Image from 'next/image'
import {
  UserPlus,
  Trash2,
  Edit2,
  Mail,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Search,
  Sparkles,
  RefreshCw,
  UserCheck,
  UserX,
  Image as ImageIcon,
  Phone,
  Briefcase,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react'
import {
  AdminUserData,
  createAdminUserAction,
  updateAdminUserAction,
  resetAdminUserPasswordAction,
  toggleAdminUserStatusAction,
  deleteAdminUserAction,
  generateSecurePassword,
  getAdminUsersAction,
} from '@/app/(admin)/admin/_actions/userActions'
import { Drawer } from '@/components/ui/Drawer'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'
import { ConfirmDialog, ConfirmDialogConfig } from '@/components/ui/ConfirmDialog'
import { getSiteBaseUrl } from '@/lib/seo/siteUrl'

interface UserManagerClientProps {
  initialUsers: AdminUserData[]
  currentAdminEmail: string
}

const ROLE_OPTIONS = [
  {
    value: 'superadmin',
    label: 'Superadmin — Unrestricted system controls & security',
  },
  {
    value: 'admin',
    label: 'Admin — Full admissions, cohorts, leads & operations',
  },
  {
    value: 'faculty',
    label: 'Faculty / Evaluator — Candidate assessments & Saturday sessions',
  },
  {
    value: 'admissions_officer',
    label: 'Admissions Officer — Candidate verification & pipeline gates',
  },
  {
    value: 'editor',
    label: 'Content Editor — Media library, email templates & SEO',
  },
  {
    value: 'viewer',
    label: 'Viewer — Read-only analytics and reports',
  },
]

const ROLE_FILTER_OPTIONS = [
  { value: 'all', label: 'All Roles' },
  { value: 'superadmin', label: 'Superadmin' },
  { value: 'admin', label: 'Admin' },
  { value: 'faculty', label: 'Faculty / Evaluator' },
  { value: 'admissions_officer', label: 'Admissions Officer' },
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
]

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'active', label: 'Active Only' },
  { value: 'suspended', label: 'Suspended Only' },
]

export function UserManagerClient({
  initialUsers,
  currentAdminEmail,
}: UserManagerClientProps) {
  const [users, setUsers] = useState<AdminUserData[]>(initialUsers)
  const [isPending, startTransition] = useTransition()
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  useEffect(() => {
    setUsers(initialUsers)
  }, [initialUsers])

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  // Drawers State
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<AdminUserData | null>(null)
  const [resettingUser, setResettingUser] = useState<AdminUserData | null>(null)

  // Media Picker Modal State
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false)
  const [mediaPickerTarget, setMediaPickerTarget] = useState<'add' | 'edit'>('add')

  // Custom Confirm Dialog State
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)

  // Add Form State
  const [newName, setNewName] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newRole, setNewRole] = useState('admin')
  const [newJobTitle, setNewJobTitle] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [newAvatar, setNewAvatar] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [isAutoPassword, setIsAutoPassword] = useState(true)

  // Edit Form State
  const [editName, setEditName] = useState('')
  const [editRole, setEditRole] = useState('admin')
  const [editStatus, setEditStatus] = useState('active')
  const [editJobTitle, setEditJobTitle] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [editBio, setEditBio] = useState('')
  const [editAvatar, setEditAvatar] = useState('')

  // Password Reset Drawer State
  const [resetPasswordValue, setResetPasswordValue] = useState('')
  const [resetCopied, setResetCopied] = useState(false)
  const [credentialsBanner, setCredentialsBanner] = useState<{
    email: string
    password: string
    name: string
  } | null>(null)

  const notify = (type: 'success' | 'error', message: string) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 4000)
  }

  // Filtered Users List
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = searchQuery.toLowerCase().trim()
      const matchesSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.jobTitle && u.jobTitle.toLowerCase().includes(q))

      const matchesRole = roleFilter === 'all' || u.role === roleFilter
      const matchesStatus = statusFilter === 'all' || u.status === statusFilter

      return matchesSearch && matchesRole && matchesStatus
    })
  }, [users, searchQuery, roleFilter, statusFilter])

  // Top Metrics
  const stats = useMemo(() => {
    const total = users.length
    const active = users.filter((u) => u.status === 'active').length
    const leadership = users.filter((u) => u.role === 'superadmin' || u.role === 'admin').length
    const facultyCount = users.filter((u) => u.role === 'faculty' || u.role === 'admissions_officer').length
    return { total, active, leadership, facultyCount }
  }, [users])

  // Open Edit Drawer
  const handleOpenEdit = (user: AdminUserData) => {
    setEditingUser(user)
    setEditName(user.name)
    setEditRole(user.role)
    setEditStatus(user.status || 'active')
    setEditJobTitle(user.jobTitle || '')
    setEditPhone(user.phone || '')
    setEditBio(user.bio || '')
    setEditAvatar(user.avatar || '')
  }

  // Open Password Reset Drawer
  const handleOpenResetPassword = async (user: AdminUserData) => {
    setResettingUser(user)
    const gen = await generateSecurePassword(14)
    setResetPasswordValue(gen)
    setResetCopied(false)
  }

  // Handle Create User
  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    startTransition(async () => {
      const res = await createAdminUserAction({
        name: newName,
        email: newEmail,
        role: newRole,
        jobTitle: newJobTitle,
        phone: newPhone,
        avatar: newAvatar,
        password: isAutoPassword ? undefined : newPassword,
      })

      if (res.success && res.user) {
        setUsers([res.user as AdminUserData, ...users])
        setIsAddDrawerOpen(false)

        if (res.generatedPassword) {
          setCredentialsBanner({
            email: newEmail,
            password: res.generatedPassword,
            name: newName,
          })
        }

        // Reset inputs
        setNewName('')
        setNewEmail('')
        setNewJobTitle('')
        setNewPhone('')
        setNewAvatar('')
        setNewPassword('')
        setIsAutoPassword(true)
        notify('success', res.message || 'Staff member added successfully.')
      } else {
        notify('error', res.error || 'Failed to add staff member.')
      }
    })
  }

  // Handle Update Profile
  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return

    startTransition(async () => {
      const res = await updateAdminUserAction(editingUser.id, {
        name: editName,
        role: editRole,
        status: editStatus,
        jobTitle: editJobTitle,
        phone: editPhone,
        bio: editBio,
        avatar: editAvatar,
      })

      if (res.success) {
        setUsers(
          users.map((u) =>
            u.id === editingUser.id
              ? {
                  ...u,
                  name: editName,
                  role: editRole,
                  status: editStatus,
                  jobTitle: editJobTitle || null,
                  phone: editPhone || null,
                  bio: editBio || null,
                  avatar: editAvatar || null,
                  updatedAt: new Date(),
                }
              : u
          )
        )
        setEditingUser(null)
        notify('success', res.message || 'Staff profile updated.')
      } else {
        notify('error', res.error || 'Failed to update profile.')
      }
    })
  }

  // Handle Execute Password Reset
  const handleExecuteResetPassword = (e: React.FormEvent) => {
    e.preventDefault()
    if (!resettingUser) return

    startTransition(async () => {
      const res = await resetAdminUserPasswordAction(resettingUser.id, resetPasswordValue)
      if (res.success) {
        setCredentialsBanner({
          email: resettingUser.email,
          password: resetPasswordValue,
          name: resettingUser.name,
        })
        setResettingUser(null)
        notify('success', res.message || 'Password updated.')
      } else {
        notify('error', res.error || 'Failed to reset password.')
      }
    })
  }

  // Handle Toggle Status (Active / Suspended)
  const handleToggleStatus = (user: AdminUserData) => {
    const nextStatus = user.status === 'suspended' ? 'active' : 'suspended'
    const isSuspending = nextStatus === 'suspended'

    setConfirmDialog({
      isOpen: true,
      title: isSuspending ? 'Suspend Admin Access' : 'Reactivate Admin Access',
      description: isSuspending ? (
        <span>
          Are you sure you want to suspend access for{' '}
          <strong className="text-[var(--ink)] font-semibold">{user.name}</strong>? They will be
          immediately blocked from logging in to the admin console.
        </span>
      ) : (
        <span>
          Reactivate admin access for{' '}
          <strong className="text-[var(--ink)] font-semibold">{user.name}</strong>? They will
          regain their assigned console privileges.
        </span>
      ),
      confirmLabel: isSuspending ? 'Suspend Access' : 'Reactivate Access',
      cancelLabel: 'Keep Current Status',
      variant: isSuspending ? 'danger' : 'yellow',
      requireConfirmationText: isSuspending ? 'CONFIRM' : undefined,
      onConfirm: async () => {
        const res = await toggleAdminUserStatusAction(user.id, nextStatus)
        if (res.success) {
          setUsers((prev) =>
            prev.map((u) =>
              u.id === user.id ? { ...u, status: nextStatus, updatedAt: new Date() } : u
            )
          )
          notify('success', res.message || `Account is now ${nextStatus}.`)
        } else {
          notify('error', res.error || 'Failed to change account status.')
        }
      },
    })
  }

  // Handle Delete User
  const handleDelete = (id: number, name: string) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Remove Staff Member',
      description: (
        <span>
          Are you sure you want to permanently remove{' '}
          <strong className="text-[var(--ink)] font-semibold">{name}</strong> from admin access?
          This action cannot be undone.
        </span>
      ),
      confirmLabel: 'Delete Staff Member',
      cancelLabel: 'Cancel',
      variant: 'danger',
      requireConfirmationText: 'CONFIRM',
      onConfirm: async () => {
        const res = await deleteAdminUserAction(id)
        if (res.success) {
          setUsers((prev) => prev.filter((u) => u.id !== id))
          notify('success', res.message || 'Staff member removed.')
        } else {
          notify('error', res.error || 'Failed to remove staff member.')
        }
      },
    })
  }

  // Copy text helper
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    notify('success', `${label} copied to clipboard!`)
  }

  // Media Picker Selection Handler
  const handleMediaSelect = (asset: { url: string }) => {
    if (mediaPickerTarget === 'add') {
      setNewAvatar(asset.url)
    } else if (mediaPickerTarget === 'edit') {
      setEditAvatar(asset.url)
    }
    setIsMediaPickerOpen(false)
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl transition-all ${
            toast.type === 'success'
              ? 'bg-[#132855] text-[#fffc6a] border-[#fffc6a]/40'
              : 'bg-red-950 text-red-200 border-red-800'
          }`}
        >
          <span className="font-bold text-sm">{toast.type === 'success' ? '✓' : '⚠️'}</span>
          <span className="text-xs font-medium">{toast.message}</span>
        </div>
      )}

      {/* Credentials Banner Modal / Callout */}
      {credentialsBanner && (
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 shadow-sm space-y-3 animate-in fade-in duration-200">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2 text-amber-900 font-semibold text-sm">
              <KeyRound className="w-4 h-4 text-amber-600" />
              <span>Credentials Created for {credentialsBanner.name}</span>
            </div>
            <button
              type="button"
              onClick={() => setCredentialsBanner(null)}
              className="text-amber-700 hover:text-amber-900 text-xs font-bold px-2 py-0.5 rounded cursor-pointer"
            >
              Dismiss
            </button>
          </div>
          <p className="text-xs text-amber-800">
            Share these login credentials with the staff member. This temporary password has been saved securely:
          </p>
          <div className="p-3 bg-white rounded-xl border border-amber-200 font-mono text-xs text-[var(--ink)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div>
                <span className="text-slate-400">Email: </span>
                <span className="font-bold">{credentialsBanner.email}</span>
              </div>
              <div>
                <span className="text-slate-400">Password: </span>
                <span className="font-bold text-indigo-700">{credentialsBanner.password}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const creds = `Studio Incubator Staff Access\nEmail: ${credentialsBanner.email}\nPassword: ${credentialsBanner.password}\nLogin URL: ${getSiteBaseUrl()}/admin/login`
                handleCopy(creds, 'Credentials')
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--ink)] text-[var(--yellow)] hover:bg-[#0c1b3b] text-xs font-semibold cursor-pointer shrink-0"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Credentials</span>
            </button>
          </div>
        </div>
      )}

      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
              Team & Admins
            </h1>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-[var(--fg-2)] font-mono font-medium">
              {users.length} Staff
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--fg-2)] max-w-xl">
            Manage administrative roles, faculty permissions, security credentials, and staff access.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setIsAddDrawerOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] font-bold text-xs tracking-tight transition-colors shadow-2xs cursor-pointer shrink-0 active:scale-[0.99]"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Staff Member</span>
          </button>
        </div>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--dim)] font-medium">
            Total Staff
          </span>
          <p className="text-xl font-bold text-[var(--ink)] mt-1">{stats.total}</p>
          <span className="text-[11px] text-[var(--fg-3)]">Authorized accounts</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--dim)] font-medium">
            Active Accounts
          </span>
          <p className="text-xl font-bold text-emerald-700 mt-1">{stats.active}</p>
          <span className="text-[11px] text-emerald-600 font-medium">
            {stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0}% in good standing
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--dim)] font-medium">
            Leadership & Ops
          </span>
          <p className="text-xl font-bold text-[var(--ink)] mt-1">{stats.leadership}</p>
          <span className="text-[11px] text-[var(--fg-3)]">Superadmins & Admins</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--dim)] font-medium">
            Faculty & Admissions
          </span>
          <p className="text-xl font-bold text-[var(--ink)] mt-1">{stats.facultyCount}</p>
          <span className="text-[11px] text-[var(--fg-3)]">Evaluators & Gate Reviewers</span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-3 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, or role title..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none transition-colors"
          />
          <Search className="w-4 h-4 text-[var(--dim)] absolute left-3 top-2.5 pointer-events-none" />
        </div>

        <div className="flex flex-wrap sm:flex-nowrap gap-2.5 items-center">
          <div className="w-full sm:w-44">
            <CustomSelect
              value={roleFilter}
              onChange={(val) => setRoleFilter(val)}
              options={ROLE_FILTER_OPTIONS}
            />
          </div>

          <div className="w-full sm:w-36">
            <CustomSelect
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
              options={STATUS_FILTER_OPTIONS}
            />
          </div>

          {(searchQuery || roleFilter !== 'all' || statusFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('')
                setRoleFilter('all')
                setStatusFilter('all')
              }}
              className="text-xs text-[var(--fg-2)] hover:text-[var(--ink)] underline px-2 py-1 shrink-0 cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Staff Members Table */}
      <div className="rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50/80 border-b border-[var(--line-2)] text-[var(--fg-3)] font-mono uppercase tracking-wider text-2xs">
              <tr>
                <th className="py-3.5 px-5">Staff Member</th>
                <th className="py-3.5 px-4">Role & Permissions</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Contact Info</th>
                <th className="py-3.5 px-4">Last Active</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line-2)] bg-white">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[var(--dim)]">
                    No staff members found matching the selected filters.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isCurrentUser =
                    user.email.toLowerCase() === currentAdminEmail.toLowerCase()
                  const isSuspended = user.status === 'suspended'

                  return (
                    <tr
                      key={user.id}
                      className={`hover:bg-slate-50/60 transition-colors ${
                        isSuspended ? 'bg-slate-50/40 opacity-75' : ''
                      }`}
                    >
                      {/* Identity & Avatar */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div className="relative w-9 h-9 rounded-full overflow-hidden bg-[var(--ink)] text-[var(--yellow)] font-bold text-xs flex items-center justify-center shrink-0 border border-[var(--line-2)]">
                            {user.avatar ? (
                              <Image
                                src={user.avatar}
                                alt={user.name}
                                fill
                                sizes="36px"
                                className="object-cover object-center"
                              />
                            ) : (
                              <span>{user.name.slice(0, 2).toUpperCase()}</span>
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-[var(--ink)] text-xs">
                                {user.name}
                              </span>
                              {isCurrentUser && (
                                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-900 font-mono font-bold">
                                  You
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-[var(--dim)] block truncate max-w-[180px]">
                              {user.jobTitle || 'Staff Member'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Role Pill */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-2xs capitalize font-mono font-semibold px-2.5 py-1 rounded-full border inline-flex items-center gap-1.5 ${
                            user.role === 'superadmin'
                              ? 'bg-purple-50 text-purple-900 border-purple-200'
                              : user.role === 'faculty'
                                ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                                : user.role === 'admissions_officer'
                                  ? 'bg-amber-50 text-amber-900 border-amber-200'
                                  : user.role === 'editor'
                                    ? 'bg-cyan-50 text-cyan-900 border-cyan-200'
                                    : user.role === 'viewer'
                                      ? 'bg-slate-100 text-slate-700 border-slate-300'
                                      : 'bg-blue-50 text-blue-900 border-blue-200'
                          }`}
                        >
                          <ShieldCheck className="w-3 h-3" />
                          <span>{user.role.replace(/_/g, ' ')}</span>
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 text-2xs font-mono font-semibold px-2 py-0.5 rounded-full border ${
                            isSuspended
                              ? 'bg-red-50 text-red-800 border-red-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSuspended ? 'bg-red-500' : 'bg-emerald-500 shadow-[0_0_6px_#10b981]'
                            }`}
                          />
                          <span>{isSuspended ? 'Suspended' : 'Active'}</span>
                        </span>
                      </td>

                      {/* Contact Info */}
                      <td className="py-3.5 px-4 text-xs text-[var(--ink)]">
                        <div className="space-y-0.5">
                          <a
                            href={`mailto:${user.email}`}
                            className="hover:underline flex items-center gap-1 text-[var(--ink)] font-medium"
                          >
                            <Mail className="w-3 h-3 text-[var(--dim)]" />
                            <span className="truncate max-w-[190px]">{user.email}</span>
                          </a>
                          {user.phone && (
                            <span className="text-[11px] text-[var(--dim)] flex items-center gap-1">
                              <Phone className="w-2.5 h-2.5" />
                              <span>{user.phone}</span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Last Active */}
                      <td className="py-3.5 px-4 text-xs text-[var(--dim)]">
                        {user.lastLoginAt ? (
                          <div className="space-y-0.5">
                            <span className="text-[var(--ink)] font-medium">
                              {new Date(user.lastLoginAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                              })}
                            </span>
                            <span className="text-[11px] text-[var(--dim)] block">
                              {new Date(user.lastLoginAt).toLocaleTimeString('en-IN', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">Never logged in</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Edit Profile */}
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(user)}
                            className="px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-[var(--ink)] transition-colors inline-flex items-center gap-1 cursor-pointer"
                            title="Edit Staff Profile"
                          >
                            <Edit2 className="w-3 h-3 text-[var(--dim)]" />
                            <span>Edit</span>
                          </button>

                          {/* Reset Password */}
                          <button
                            type="button"
                            onClick={() => handleOpenResetPassword(user)}
                            className="px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-[var(--ink)] transition-colors inline-flex items-center gap-1 cursor-pointer"
                            title="Reset Staff Password"
                          >
                            <KeyRound className="w-3 h-3 text-amber-600" />
                            <span>Password</span>
                          </button>

                          {/* Toggle Active / Suspended (Allowed for non-self, and superadmin only if >1 superadmin) */}
                          {!isCurrentUser &&
                            (user.role !== 'superadmin' ||
                              users.filter((u) => u.role === 'superadmin').length > 1) && (
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(user)}
                              disabled={isPending}
                              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                isSuspended
                                  ? 'border-emerald-200 bg-white hover:bg-emerald-50 text-emerald-700'
                                  : 'border-slate-200 bg-white hover:bg-amber-50 text-slate-600 hover:text-amber-700'
                              }`}
                              title={isSuspended ? 'Reactivate Account' : 'Suspend Account'}
                            >
                              {isSuspended ? (
                                <UserCheck className="w-3.5 h-3.5" />
                              ) : (
                                <UserX className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}

                          {/* Delete (Allowed for non-self when >1 user, and superadmin only if >1 superadmin) */}
                          {!isCurrentUser &&
                            users.length > 1 &&
                            (user.role !== 'superadmin' ||
                              users.filter((u) => u.role === 'superadmin').length > 1) && (
                            <button
                              type="button"
                              onClick={() => handleDelete(user.id, user.name)}
                              disabled={isPending}
                              className="p-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-600 transition-colors cursor-pointer"
                              title="Delete Admin Account"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DRAWER 1: ADD STAFF MEMBER */}
      <Drawer
        isOpen={isAddDrawerOpen}
        onClose={() => setIsAddDrawerOpen(false)}
        size="lg"
        title="Add Staff Member"
        description="Create an administrative account, assign permission roles, and provision credentials."
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsAddDrawerOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[var(--fg-2)] hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCreate}
              disabled={isPending || !newName || !newEmail}
              className="px-5 py-2 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] font-bold text-xs transition-colors disabled:opacity-50 cursor-pointer shadow-2xs"
            >
              {isPending ? 'Provisioning...' : 'Create Staff Member'}
            </button>
          </div>
        }
      >
        <form onSubmit={handleCreate} className="p-6 space-y-5">
          {/* Avatar Section */}
          <div className="p-4 rounded-xl bg-slate-50 border border-[var(--line-2)] flex items-center gap-4">
            <div className="relative w-14 h-14 rounded-full overflow-hidden bg-[var(--ink)] text-[var(--yellow)] font-bold text-base flex items-center justify-center shrink-0 border border-slate-200">
              {newAvatar ? (
                <Image src={newAvatar} alt="Avatar" fill sizes="56px" className="object-cover object-center" />
              ) : (
                <span>{newName ? newName.slice(0, 2).toUpperCase() : 'SI'}</span>
              )}
            </div>
            <div className="space-y-1.5 flex-1">
              <span className="block text-xs font-semibold text-[var(--ink)]">Staff Avatar</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMediaPickerTarget('add')
                    setIsMediaPickerOpen(true)
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[var(--dim)]" />
                  <span>Choose from Media Library</span>
                </button>
                {newAvatar && (
                  <button
                    type="button"
                    onClick={() => setNewAvatar('')}
                    className="text-xs text-red-600 hover:underline px-2"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[var(--ink)]">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Juily Kulkarni"
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[var(--ink)]">
                Official Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="juily@studioincubator.com"
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[var(--ink)]">
              Administrative Role & Permissions <span className="text-red-500">*</span>
            </label>
            <CustomSelect
              value={newRole}
              onChange={(val) => setNewRole(val)}
              options={ROLE_OPTIONS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[var(--ink)]">
                Job Title / Department
              </label>
              <input
                type="text"
                value={newJobTitle}
                onChange={(e) => setNewJobTitle(e.target.value)}
                placeholder="e.g. Faculty & Design Lead"
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[var(--ink)]">
                Direct Phone (Optional)
              </label>
              <input
                type="tel"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
              />
            </div>
          </div>

          {/* Password Settings */}
          <div className="p-4 rounded-xl border border-[var(--line-2)] space-y-3 bg-slate-50/50">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[var(--ink)] flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                <span>Initial Credentials</span>
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAutoPassword(true)}
                  className={`text-2xs font-semibold px-2 py-0.5 rounded-lg border transition-colors cursor-pointer ${
                    isAutoPassword
                      ? 'bg-[var(--ink)] text-white border-[var(--ink)]'
                      : 'bg-white text-[var(--fg-2)] border-slate-200'
                  }`}
                >
                  Auto-Generate
                </button>
                <button
                  type="button"
                  onClick={() => setIsAutoPassword(false)}
                  className={`text-2xs font-semibold px-2 py-0.5 rounded-lg border transition-colors cursor-pointer ${
                    !isAutoPassword
                      ? 'bg-[var(--ink)] text-white border-[var(--ink)]'
                      : 'bg-white text-[var(--fg-2)] border-slate-200'
                  }`}
                >
                  Custom Password
                </button>
              </div>
            </div>

            {isAutoPassword ? (
              <p className="text-xs text-[var(--fg-2)]">
                A strong 14-character high-entropy temporary password will be created and displayed to you immediately upon account creation.
              </p>
            ) : (
              <div className="space-y-1">
                <input
                  type="password"
                  required={!isAutoPassword}
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Set initial password (min 6 characters)..."
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none bg-white"
                />
              </div>
            )}
          </div>
        </form>
      </Drawer>

      {/* DRAWER 2: EDIT STAFF PROFILE */}
      <Drawer
        isOpen={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        size="lg"
        title="Edit Staff Profile"
        description={
          editingUser ? `Updating access and information for ${editingUser.name}` : ''
        }
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setEditingUser(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[var(--fg-2)] hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUpdate}
              disabled={isPending}
              className="px-5 py-2 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] font-bold text-xs transition-colors disabled:opacity-50 cursor-pointer shadow-2xs"
            >
              {isPending ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        }
      >
        {editingUser && (
          <form onSubmit={handleUpdate} className="p-6 space-y-5">
            {/* Avatar Section */}
            <div className="p-4 rounded-xl bg-slate-50 border border-[var(--line-2)] flex items-center gap-4">
              <div className="relative w-14 h-14 rounded-full overflow-hidden bg-[var(--ink)] text-[var(--yellow)] font-bold text-base flex items-center justify-center shrink-0 border border-slate-200">
                {editAvatar ? (
                  <Image src={editAvatar} alt="Avatar" fill sizes="56px" className="object-cover object-center" />
                ) : (
                  <span>{editName ? editName.slice(0, 2).toUpperCase() : 'SI'}</span>
                )}
              </div>
              <div className="space-y-1.5 flex-1">
                <span className="block text-xs font-semibold text-[var(--ink)]">Profile Avatar</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMediaPickerTarget('edit')
                      setIsMediaPickerOpen(true)
                    }}
                    className="px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-[var(--dim)]" />
                    <span>Change from Media Library</span>
                  </button>
                  {editAvatar && (
                    <button
                      type="button"
                      onClick={() => setEditAvatar('')}
                      className="text-xs text-red-600 hover:underline px-2"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[var(--ink)]">Full Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[var(--ink)]">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={editingUser.email}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--dim)] bg-slate-100 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[var(--ink)]">
                Administrative Role & Permissions
              </label>
              {editingUser.role === 'superadmin' ? (
                <div className="p-2.5 rounded-xl bg-purple-50 border border-purple-200 text-xs text-purple-900 font-semibold flex items-center justify-between">
                  <span>Superadmin (Root System Authority)</span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-purple-600">Protected</span>
                </div>
              ) : (
                <CustomSelect
                  value={editRole}
                  onChange={(val) => setEditRole(val)}
                  options={ROLE_OPTIONS}
                />
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[var(--ink)]">Account Status</label>
              {editingUser.role === 'superadmin' ? (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-semibold flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_#10b981]" />
                    <span>Active (Cannot be suspended)</span>
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-600">Locked</span>
                </div>
              ) : (
                <CustomSelect
                  value={editStatus}
                  onChange={(val) => setEditStatus(val)}
                  options={[
                    { value: 'active', label: 'Active (Allowed console access)' },
                    { value: 'suspended', label: 'Suspended (Revoke console access)' },
                  ]}
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[var(--ink)]">Job Title</label>
                <input
                  type="text"
                  value={editJobTitle}
                  onChange={(e) => setEditJobTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[var(--ink)]">Phone Number</label>
                <input
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[var(--ink)]">
                Author Biography & Credentials
              </label>
              <textarea
                rows={3}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder="Author credentials displayed in 'Written By' card on blog articles..."
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none leading-relaxed"
              />
            </div>
          </form>
        )}
      </Drawer>

      {/* DRAWER 3: RESET PASSWORD DRAWER */}
      <Drawer
        isOpen={Boolean(resettingUser)}
        onClose={() => setResettingUser(null)}
        size="md"
        title="Reset Password"
        description={
          resettingUser ? `Generate or set a new password for ${resettingUser.name}` : ''
        }
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setResettingUser(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[var(--fg-2)] hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleExecuteResetPassword}
              disabled={isPending || !resetPasswordValue}
              className="px-5 py-2 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] font-bold text-xs transition-colors disabled:opacity-50 cursor-pointer shadow-2xs"
            >
              {isPending ? 'Updating...' : 'Save & Update Password'}
            </button>
          </div>
        }
      >
        {resettingUser && (
          <form onSubmit={handleExecuteResetPassword} className="p-6 space-y-5">
            {/* User Target Card */}
            <div className="p-4 rounded-xl bg-slate-50 border border-[var(--line-2)] flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[var(--ink)] text-[var(--yellow)] font-bold text-xs flex items-center justify-center shrink-0">
                {resettingUser.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <span className="font-semibold text-xs text-[var(--ink)] block truncate">
                  {resettingUser.name}
                </span>
                <span className="text-[11px] text-[var(--dim)] block truncate">
                  {resettingUser.email}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[var(--ink)]">
                  New Password
                </label>
                <button
                  type="button"
                  onClick={async () => {
                    const gen = await generateSecurePassword(14)
                    setResetPasswordValue(gen)
                    setResetCopied(false)
                  }}
                  className="text-2xs font-semibold text-[var(--ink)] hover:text-blue-link inline-flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Generate Strong Password</span>
                </button>
              </div>

              <div className="relative">
                <input
                  type="text"
                  required
                  minLength={6}
                  value={resetPasswordValue}
                  onChange={(e) => {
                    setResetPasswordValue(e.target.value)
                    setResetCopied(false)
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] font-mono text-xs text-[var(--ink)] font-bold focus:border-[var(--yellow)] focus:outline-none pr-10"
                />
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(resetPasswordValue)
                    setResetCopied(true)
                    notify('success', 'Password copied!')
                    setTimeout(() => setResetCopied(false), 2500)
                  }}
                  className="absolute right-2.5 top-2.5 p-1 text-[var(--dim)] hover:text-[var(--ink)]"
                  title="Copy password"
                >
                  {resetCopied ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-1">
              <span className="font-semibold block">Important Security Notice:</span>
              <p className="text-[11px] leading-relaxed">
                Saving will overwrite this user&apos;s existing password hash immediately. If they have active sessions, you can copy the new password now and share it directly with them.
              </p>
            </div>
          </form>
        )}
      </Drawer>

      {/* MEDIA PICKER MODAL */}
      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={handleMediaSelect}
        context="faculty"
        initialFolderSlug="faculty"
        acceptedTypes="image"
        title="Select Staff Profile Avatar"
      />

      {/* CUSTOM REUSABLE CONFIRM DIALOG */}
      <ConfirmDialog
        dialog={confirmDialog}
        onClose={() => setConfirmDialog(null)}
      />
    </div>
  )
}

export default UserManagerClient
