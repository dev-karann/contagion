import React from 'react'
import Script from 'next/script'
import localFont from 'next/font/local'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import SiaAssistant from '@/components/layout/SiaAssistant'
import ScrollReveal from '@/components/layout/ScrollReveal'
import { getAuthenticatedStudent } from '@/app/(frontend)/_actions/studentAuth'
import { getCampusSettingsAction, getPublicAdmissionDetailsAction } from '@/app/(admin)/_actions/settingsActions'
import { StudentProvider, StudentData } from '@/components/account/StudentContext'
import { getStudentUnreadNotifications } from '@/lib/events/journeyDispatcher'
import {
  SeoHeadInjector,
  SeoBodyStartInjector,
  SeoBodyEndInjector,
  SeoSchemaInjector,
} from '@/components/seo/RuntimeScriptInjector'
import { getMaintenanceSettingsAction } from '@/app/(admin)/_actions/maintenanceActions'
import { getAdminSession } from '@/lib/adminAuth'
import { MaintenanceNoticeRenderer } from '@/components/maintenance/MaintenanceNoticeRenderer'
import { getCookieSettingsAction } from '@/app/(admin)/_actions/cookieActions'
import { CookieConsentBanner } from '@/components/layout/CookieConsentBanner'
import { AttributionTracker } from '@/components/analytics/AttributionTracker'
import { setCdnConfig } from '@/lib/cdn'
import './styles.css'

const lemon = localFont({
  src: [
    { path: '../../fonts/lemon/Lemon-Thin.ttf', weight: '100', style: 'normal' },
    { path: '../../fonts/lemon/Lemon-ExtraLight.ttf', weight: '200', style: 'normal' },
    { path: '../../fonts/lemon/Lemon-Light.ttf', weight: '300', style: 'normal' },
    { path: '../../fonts/lemon/Lemon-Regular.ttf', weight: '400', style: 'normal' },
    { path: '../../fonts/lemon/Lemon-Medium.ttf', weight: '500', style: 'normal' },
    { path: '../../fonts/lemon/Lemon-SemiBold.ttf', weight: '600', style: 'normal' },
    { path: '../../fonts/lemon/Lemon-Bold.ttf', weight: '700', style: 'normal' },
    { path: '../../fonts/lemon/Lemon-ExtraBold.ttf', weight: '800', style: 'normal' },
    { path: '../../fonts/lemon/Lemon-Black.ttf', weight: '900', style: 'normal' },
  ],
  variable: '--font-lemon',
  display: 'swap',
})

const lemonWide = localFont({
  src: [
    { path: '../../fonts/lemon/Lemon-ThinWide.ttf', weight: '100', style: 'normal' },
    { path: '../../fonts/lemon/Lemon-ExtraLightWide.ttf', weight: '200', style: 'normal' },
    { path: '../../fonts/lemon/Lemon-LightWide.ttf', weight: '300', style: 'normal' },
    { path: '../../fonts/lemon/Lemon-Wide.ttf', weight: '400', style: 'normal' },
    { path: '../../fonts/lemon/Lemon-MediumWide.ttf', weight: '500', style: 'normal' },
    { path: '../../fonts/lemon/Lemon-SemiBoldWide.ttf', weight: '600', style: 'normal' },
    { path: '../../fonts/lemon/Lemon-BoldWide.ttf', weight: '700', style: 'normal' },
    { path: '../../fonts/lemon/Lemon-ExtraBoldWide.ttf', weight: '800', style: 'normal' },
    { path: '../../fonts/lemon/Lemon-BlackWide.ttf', weight: '900', style: 'normal' },
  ],
  variable: '--font-lemon-wide',
  display: 'swap',
})

const poppins = localFont({
  src: [
    { path: '../../fonts/poppins/Poppins-Thin.ttf', weight: '100', style: 'normal' },
    { path: '../../fonts/poppins/Poppins-ThinItalic.ttf', weight: '100', style: 'italic' },
    { path: '../../fonts/poppins/Poppins-ExtraLight.ttf', weight: '200', style: 'normal' },
    { path: '../../fonts/poppins/Poppins-ExtraLightItalic.ttf', weight: '200', style: 'italic' },
    { path: '../../fonts/poppins/Poppins-Light.ttf', weight: '300', style: 'normal' },
    { path: '../../fonts/poppins/Poppins-LightItalic.ttf', weight: '300', style: 'italic' },
    { path: '../../fonts/poppins/Poppins-Regular.ttf', weight: '400', style: 'normal' },
    { path: '../../fonts/poppins/Poppins-Italic.ttf', weight: '400', style: 'italic' },
    { path: '../../fonts/poppins/Poppins-Medium.ttf', weight: '500', style: 'normal' },
    { path: '../../fonts/poppins/Poppins-MediumItalic.ttf', weight: '500', style: 'italic' },
    { path: '../../fonts/poppins/Poppins-SemiBold.ttf', weight: '600', style: 'normal' },
    { path: '../../fonts/poppins/Poppins-SemiBoldItalic.ttf', weight: '600', style: 'italic' },
    { path: '../../fonts/poppins/Poppins-Bold.ttf', weight: '700', style: 'normal' },
    { path: '../../fonts/poppins/Poppins-BoldItalic.ttf', weight: '700', style: 'italic' },
    { path: '../../fonts/poppins/Poppins-ExtraBold.ttf', weight: '800', style: 'normal' },
    { path: '../../fonts/poppins/Poppins-ExtraBoldItalic.ttf', weight: '800', style: 'italic' },
    { path: '../../fonts/poppins/Poppins-Black.ttf', weight: '900', style: 'normal' },
    { path: '../../fonts/poppins/Poppins-BlackItalic.ttf', weight: '900', style: 'italic' },
  ],
  variable: '--font-poppins',
  display: 'swap',
})

export const metadata = {
  title: 'Contagion',
  description: 'Contagion',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  const [authStudent, settings, maintenanceRes, adminSession, admissionDetails, cookieSettings] = await Promise.all([
    getAuthenticatedStudent(),
    getCampusSettingsAction().catch(() => null),
    getMaintenanceSettingsAction().catch(() => null),
    getAdminSession().catch(() => null),
    getPublicAdmissionDetailsAction().catch(() => null),
    getCookieSettingsAction().catch(() => null),
  ])
  const maintenance = maintenanceRes?.success ? maintenanceRes.data : null
  const isAdmin = Boolean(adminSession)
  let studentData: StudentData | null = null

  if (authStudent) {
    const avatarUrl =
      typeof authStudent.avatar === 'object' && authStudent.avatar && 'url' in authStudent.avatar
        ? (authStudent.avatar as { url?: string }).url
        : typeof authStudent.avatar === 'string'
          ? authStudent.avatar
          : undefined

    const unreadInfo = await getStudentUnreadNotifications(authStudent.id).catch(() => ({
      unreadCount: 0,
      notifications: [],
    }))

    studentData = {
      id: String(authStudent.id),
      name: authStudent.name,
      email: authStudent.email,
      avatar: avatarUrl,
      phone: authStudent.phone || undefined,
      linkedin: authStudent.linkedin || undefined,
      background: authStudent.background || undefined,
      cohort: authStudent.cohort || undefined,
      assignedPod: authStudent.assignedPod || undefined,
      status: authStudent.status as StudentData['status'],
      creditsEarned: authStudent.creditsEarned || 0,
      scholarshipBand: authStudent.scholarshipBand as StudentData['scholarshipBand'],
      scholarshipAmount: authStudent.scholarshipAmount || 0,
      finalFee: authStudent.finalFee || settings?.standardFee || 150000,
      paymentOption: authStudent.paymentOption as StudentData['paymentOption'],
      depositPaid: authStudent.depositPaid || false,
      seatConfirmed: authStudent.seatConfirmed || false,
      seatConfirmedAt: authStudent.seatConfirmedAt
        ? new Date(authStudent.seatConfirmedAt).toISOString()
        : undefined,
      checklistHardware: authStudent.checklistHardware || false,
      checklistTools: authStudent.checklistTools || false,
      checklistAttendance: authStudent.checklistAttendance || false,
      checklistIntegrity: authStudent.checklistIntegrity || false,
      checklistDiscoveryBooked: authStudent.checklistDiscoveryBooked || false,
      checklistSubmittedAt: authStudent.checklistSubmittedAt
        ? new Date(authStudent.checklistSubmittedAt).toISOString()
        : undefined,
      canAccessSyllabus: authStudent.canAccessSyllabus || false,
      canSubmitTasks: authStudent.canSubmitTasks ?? true,
      canViewPodRoster: authStudent.canViewPodRoster || false,
      customNotice: authStudent.customNotice || undefined,
      feedbackToCandidate: authStudent.feedbackToCandidate || undefined,
      hasUnreadNotification: unreadInfo.unreadCount > 0,
      unreadNotificationsCount: unreadInfo.unreadCount,
      latestNotification: unreadInfo.notifications[0]
        ? {
            title: unreadInfo.notifications[0].title,
            message: unreadInfo.notifications[0].message,
          }
        : null,
    }
  }

  const storageDriver = (settings?.storageDriver as 'r2' | 'local') || 'r2'
  const cdnBase = settings?.r2CustomDomain?.trim()
    ? `https://${settings.r2CustomDomain.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`
    : settings?.publicEdgeUrl?.trim() || 'https://media.studioincubator.com'

  setCdnConfig({ driver: storageDriver, cdnBase })

  return (
    <html lang="en" className={`${lemon.variable} ${lemonWide.variable} ${poppins.variable} text-fg bg-[var(--bg)]`} suppressHydrationWarning>
      <head>
        <Script
          id="cdn-config"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `window.__STORAGE_DRIVER__=${JSON.stringify(storageDriver)};window.__CDN_BASE__=${JSON.stringify(cdnBase)};`,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[var(--bg)] text-fg antialiased selection:bg-[var(--yellow)] selection:text-[var(--ink)]" suppressHydrationWarning>
        <SeoHeadInjector />
        <SeoSchemaInjector />
        <SeoBodyStartInjector />
        <StudentProvider initialStudent={studentData}>
          <MaintenanceNoticeRenderer maintenance={maintenance} isAdmin={isAdmin}>
            <ScrollReveal />
            <AttributionTracker />
            <Navbar
              initialStudent={studentData}
              deadlineText={admissionDetails?.activeCohort?.deadlineShortLabel && admissionDetails.activeCohort.deadlineShortLabel !== 'TBA' ? `Applications close ${admissionDetails.activeCohort.deadlineShortLabel}` : 'Applications open'}
              credits={studentData ? `₹${(studentData.creditsEarned || 2000).toLocaleString('en-IN')}` : '₹2,000'}
            />
            <main id="main" className="flex-1">
              {children}
            </main>
            <Footer settings={settings} cookieConsentEnabled={Boolean(cookieSettings?.isEnabled)} />
            <SiaAssistant
              assistantName={settings?.chatAssistantName}
              subtitle={settings?.chatSubtitle}
              greeting={settings?.chatGreeting}
              quickPills={settings?.chatQuickPills}
              webhookUrl={settings?.chatWebhookUrl}
              enabled={settings?.chatEnabled}
              supportEmail={settings?.supportEmail}
              deskPhone={settings?.deskPhone}
            />
            {cookieSettings && <CookieConsentBanner settings={cookieSettings} />}
          </MaintenanceNoticeRenderer>
        </StudentProvider>
        <SeoBodyEndInjector />
      </body>
    </html>
  )
}
