'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  User,
  Users,
  Layers,
  CalendarDays,
  FolderTree,
  Mail,
  Inbox,
  Bell,
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
  Globe,
  Sparkles,
  Bot,
  Code,
  FileCode,
  Image as ImageIcon,
  BookOpen,
  Boxes,
  ArrowRightLeft,
  Construction,
  Cpu,
  MessageSquare,
  Cookie,
  FileQuestion,
  Braces,
  FileDown,
} from 'lucide-react'
import { type AdminSession } from '@/lib/adminAuth'
import { adminLogoutAction } from '../_actions/adminAuthActions'

interface AdminSidebarProps {
  session: AdminSession
}

interface NavItem {
  name: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
  exact?: boolean
}

interface NavSection {
  title: string
  items: NavItem[]
}

export default function AdminSidebar({ session }: AdminSidebarProps) {
  const pathname = usePathname()
  const activeItemRef = React.useRef<HTMLAnchorElement>(null)

  React.useEffect(() => {
    if (activeItemRef.current) {
      activeItemRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
  }, [pathname])

  const sections: NavSection[] = [
    {
      title: 'Overview',
      items: [
        {
          name: 'Dashboard',
          href: '/admin',
          icon: LayoutDashboard,
          exact: true,
        },
      ],
    },
    {
      title: 'Admissions & Academics',
      items: [
        {
          name: 'Applicants & Gates',
          href: '/admin/students',
          icon: Users,
          badge: 'Gates 1–8',
        },
        {
          name: 'Cohorts & Pricing',
          href: '/admin/cohorts',
          icon: Layers,
        },
        {
          name: 'Saturday Sessions',
          href: '/admin/readiness-sessions',
          icon: CalendarDays,
          badge: 'Free',
        },
        {
          name: 'Academic Controls',
          href: '/admin/academic-controls',
          icon: SlidersHorizontal,
          badge: 'Process',
        },
        {
          name: 'Quiz & Question Bank',
          href: '/admin/quizzes',
          icon: FileQuestion,
          badge: 'Studio',
        },
      ],
    },
    {
      title: 'Content & Editorial',
      items: [
        {
          name: 'Website Sections',
          href: '/admin/website-sections',
          icon: Layers,
          badge: 'Showcase',
        },
        {
          name: 'Blog & Guides',
          href: '/admin/blogs',
          icon: BookOpen,
          badge: 'CMS',
        },
        {
          name: 'Categories',
          href: '/admin/blogs/categories',
          icon: FolderTree,
        },
        {
          name: 'Components & Blocks',
          href: '/admin/blogs/components',
          icon: Boxes,
        },
      ],
    },
    {
      title: 'AI & Automation',
      items: [
        {
          name: 'AI Gateway & MCP',
          href: '/admin/ai/gateway',
          icon: Bot,
          badge: 'MCP',
        },
        {
          name: 'Blog Agent Engine',
          href: '/admin/ai/blog-engine',
          icon: BookOpen,
        },
        {
          name: 'AI SEO Suite',
          href: '/admin/ai/seo',
          icon: Sparkles,
          badge: 'Studio',
        },
        {
          name: 'Comments & Moderation',
          href: '/admin/ai/moderation',
          icon: MessageSquare,
          badge: 'Future',
        },
        {
          name: 'SIA Assistant Engine',
          href: '/admin/ai/assistant',
          icon: Cpu,
          badge: 'Future',
        },
      ],
    },
    {
      title: 'Assets & Media',
      items: [
        {
          name: 'Media Library',
          href: '/admin/media',
          icon: ImageIcon,
        },
      ],
    },
    {
      title: 'Communications',
      items: [
        {
          name: 'Inbox & Outreach',
          href: '/admin/inbox',
          icon: Inbox,
        },
        {
          name: 'Website Forms',
          href: '/admin/leads',
          icon: Layers,
        },
        {
          name: 'Journey & Automations',
          href: '/admin/email-templates',
          icon: Mail,
          badge: 'Triggers',
        },
        {
          name: 'Global Variables',
          href: '/admin/variables',
          icon: Braces,
          badge: 'Values',
        },
        {
          name: 'Downloadable Documents',
          href: '/admin/documents',
          icon: FileDown,
          badge: 'Links',
        },
        {
          name: 'Notifications',
          href: '/admin/notifications',
          icon: Bell,
        },
      ],
    },
    {
      title: 'Growth & Visibility',
      items: [
        {
          name: 'SEO Dashboard',
          href: '/admin/seo',
          icon: LayoutDashboard,
          exact: true,
        },
        {
          name: 'Pages & Audit',
          href: '/admin/seo/pages',
          icon: Globe,
        },
        {
          name: 'Global Defaults',
          href: '/admin/seo/global',
          icon: Sparkles,
        },
        {
          name: 'AEO & AI Search',
          href: '/admin/seo/aeo',
          icon: Bot,
          badge: 'AEO',
        },
        {
          name: 'Multi-Schema',
          href: '/admin/seo/schemas',
          icon: Layers,
        },
        {
          name: 'Tracking & Scripts',
          href: '/admin/seo/scripts',
          icon: Code,
        },
        {
          name: 'Cookie Consent',
          href: '/admin/cookies',
          icon: Cookie,
          badge: 'Privacy',
        },
        {
          name: 'Sitemaps',
          href: '/admin/seo/sitemaps',
          icon: FileCode,
        },
        {
          name: 'Redirects & Aliases',
          href: '/admin/seo/redirects',
          icon: ArrowRightLeft,
        },
      ],
    },
    {
      title: 'System Settings',
      items: [
        {
          name: 'My Profile',
          href: '/admin/profile',
          icon: User,
        },
        {
          name: 'Team & Admins',
          href: '/admin/users',
          icon: ShieldCheck,
        },
        {
          name: 'Site Mode & Notice',
          href: '/admin/maintenance',
          icon: Construction,
        },
        {
          name: 'Settings',
          href: '/admin/settings',
          icon: SlidersHorizontal,
        },
      ],
    },
  ]

  const isItemActive = (item: NavItem) => {
    if (item.exact) {
      return pathname === item.href
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`)
  }

  return (
    <aside className="fixed inset-y-0 left-0 w-64 lg:w-68 bg-[#081330] text-[#c9d2e3] border-r border-[#1a284e]/70 flex flex-col h-screen shrink-0 select-none font-sans z-40">
      {/* Brand Header with White SVG Wordmark */}
      <div className="h-14 px-5 border-b border-[#1a284e]/70 flex items-center justify-between shrink-0 bg-[#060e24]">
        <Link
          href="/admin"
          className="flex items-center gap-2.5 group focus:outline-none"
        >
          <Image
            src="/studio-incubator-logo-white.svg"
            alt="Studio Incubator"
            width={124}
            height={28}
            className="h-5 w-auto object-contain"
            priority
          />
          <span className="text-[10px] font-sans font-medium bg-white/10 text-white/80 px-2 py-0.5 rounded-full border border-white/10">
            Admin
          </span>
        </Link>
      </div>

      {/* Navigation Sections */}
      <div
        className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(255, 255, 255, 0.2) transparent',
        }}
      >
        {sections.map((section) => (
          <div key={section.title} className="space-y-1">
            <div className="px-3 text-[10.5px] font-mono font-semibold tracking-wider uppercase text-white/50">
              {section.title}
            </div>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon
                const active = isItemActive(item)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    ref={active ? activeItemRef : undefined}
                    className={`group flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all ${
                      active
                        ? 'bg-[var(--yellow,#fffc6a)]/10 text-[var(--yellow,#fffc6a)] font-semibold'
                        : 'text-white hover:text-[var(--yellow,#fffc6a)] hover:bg-white/[0.06] font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          active
                            ? 'text-[var(--yellow,#fffc6a)]'
                            : 'text-white group-hover:text-[var(--yellow,#fffc6a)]'
                        }`}
                      />
                      <span className="truncate">{item.name}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {item.badge && (
                        <span
                          className={`text-[10px] font-sans px-1.5 py-0.5 rounded-md transition-colors ${
                            active
                              ? 'bg-[var(--yellow,#fffc6a)]/20 text-[var(--yellow,#fffc6a)] font-semibold'
                              : 'bg-white/10 text-white/90 group-hover:text-[var(--yellow,#fffc6a)] group-hover:bg-[var(--yellow,#fffc6a)]/15'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                      {active && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--yellow,#fffc6a)] shadow-[0_0_8px_var(--yellow,#fffc6a)] shrink-0" />
                      )}
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Staff Profile Card & Quick Actions */}
      <div className="p-3 border-t border-[#1a284e]/70 bg-[#060e24] shrink-0">
        <div className="p-2 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-between gap-2 hover:border-white/20 transition-colors">
          <Link
            href="/admin/profile"
            className="flex items-center gap-2.5 min-w-0 flex-1 p-1 -m-1 rounded-lg hover:bg-white/[0.05] transition-colors group cursor-pointer"
            title="View & manage your profile"
          >
            <div className="relative w-7 h-7 rounded-full overflow-hidden bg-[var(--yellow,#fffc6a)] text-[#132855] font-sans font-bold text-xs flex items-center justify-center shrink-0">
              {session.avatar ? (
                <Image src={session.avatar} alt={session.name} fill sizes="28px" className="object-cover object-center" />
              ) : (
                session.name ? session.name.charAt(0).toUpperCase() : 'A'
              )}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-medium text-white truncate group-hover:text-[var(--yellow,#fffc6a)] transition-colors">
                {session.name}
              </span>
              <span className="text-[10px] text-white/40 truncate">
                {session.email}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-1 shrink-0">
            <Link
              href="/admin/settings"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                pathname.startsWith('/admin/settings')
                  ? 'text-[var(--yellow,#fffc6a)] bg-white/10'
                  : 'text-white/60 hover:text-[var(--yellow,#fffc6a)] hover:bg-white/10'
              }`}
              title="Global Settings"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </Link>

            <form action={adminLogoutAction}>
              <button
                type="submit"
                className="p-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title="Sign Out of Admin Console"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </aside>
  )
}
