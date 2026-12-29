import React from 'react'
import type { Metadata } from 'next'
import Script from 'next/script'
import localFont from 'next/font/local'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { setCdnConfig, resolveServerAsset } from '@/lib/cdn'
import '@/app/(frontend)/styles.css'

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
    title: `${settings?.instituteLegalName?.trim() || 'Contagion'} Admin`,
    description: `${settings?.instituteLegalName?.trim() || 'Contagion'} Admin & CMS`,
    icons: {
      icon: favicon,
      shortcut: favicon,
      apple: favicon,
    },
  }
}

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getCampusSettingsAction().catch(() => null)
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
    <html lang="en" className={poppins.variable} suppressHydrationWarning>
      <head>
        <Script
          id="cdn-config"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `window.__STORAGE_DRIVER__=${JSON.stringify(storageDriver)};window.__CDN_BASE__=${JSON.stringify(cdnBase).replace(/</g, '\\u003c')};`,
          }}
        />
      </head>
      <body className="min-h-screen bg-[var(--bg)] text-[var(--ink)] antialiased selection:bg-[var(--primary)] selection:text-[var(--ink)] font-sans" suppressHydrationWarning>
        {children}
      </body>
    </html>
  )
}
