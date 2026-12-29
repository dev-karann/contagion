import React from 'react'
import type { Metadata } from 'next'
import Script from 'next/script'
import localFont from 'next/font/local'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import SiaAssistant from '@/components/layout/SiaAssistant'
import ScrollReveal from '@/components/layout/ScrollReveal'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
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
import { setCdnConfig, resolveServerAsset } from '@/lib/cdn'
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

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCampusSettingsAction().catch(() => null)
  const rawFavicon = settings?.faviconUrl?.trim()
  const favicon = rawFavicon ? await resolveServerAsset(rawFavicon) : '/favicon.ico'

  return {
    title: settings?.instituteLegalName?.trim() || 'Contagion',
    description: settings?.tagline?.trim() || 'Contagion',
    icons: {
      icon: favicon,
      shortcut: favicon,
      apple: favicon,
    },
  }
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  const [settings, maintenanceRes, adminSession, cookieSettings] = await Promise.all([
    getCampusSettingsAction().catch(() => null),
    getMaintenanceSettingsAction().catch(() => null),
    getAdminSession().catch(() => null),
    getCookieSettingsAction().catch(() => null),
  ])
  const maintenance = maintenanceRes?.success ? maintenanceRes.data : null
  const isAdmin = Boolean(adminSession)

  const cdnBase = settings?.r2CustomDomain?.trim()
    ? `https://${settings.r2CustomDomain.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`
    : settings?.publicEdgeUrl?.trim() || ''
  const hasR2Config = Boolean(
    settings?.r2AccountId?.trim() &&
      settings?.r2AccessKeyId?.trim() &&
      settings?.r2SecretAccessKey?.trim() &&
      cdnBase,
  )
  const storageDriver: 'r2' | 'local' =
    settings?.storageDriver === 'r2' && hasR2Config ? 'r2' : 'local'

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
        <MaintenanceNoticeRenderer maintenance={maintenance} isAdmin={isAdmin}>
          <ScrollReveal />
          <AttributionTracker />
          <Navbar />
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
            enabled={settings?.chatEnabled ?? false}
            supportEmail={settings?.supportEmail}
            deskPhone={settings?.deskPhone}
          />
          {cookieSettings && <CookieConsentBanner settings={cookieSettings} />}
        </MaintenanceNoticeRenderer>
        <SeoBodyEndInjector />
      </body>
    </html>
  )
}
