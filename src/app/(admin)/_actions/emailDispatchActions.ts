'use server'

import { db } from '@/db'
import { campusSettings } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { getAdminSession } from '@/lib/adminAuth'
import {
  resolveSmtpHost,
  type OutboundEmailPayload,
  type OutboundEmailResult,
  type SavedSmtpRelay,
  type SecondarySmtpConfig,
  type SmtpConfigOverride,
} from '@/lib/email/emailDispatcher'

export type {
  SmtpConfigOverride,
  SecondarySmtpConfig,
  SavedSmtpRelay,
  OutboundEmailPayload,
  OutboundEmailResult,
}

export async function testSecondarySmtpAction(config: {
  host: string
  port?: number
  user?: string
  password?: string
  secure?: boolean
}): Promise<{ success: boolean; message: string; latencyMs?: number }> {
  const session = await getAdminSession()
  if (!session) {
    return { success: false, message: 'Unauthorized: Admin authentication required.' }
  }

  const startTime = Date.now()
  const raw = (config.host || '').trim()
  if (!raw) {
    return {
      success: false,
      message: 'Please provide an SMTP host server (e.g. smtp.resend.com or smtp.sendgrid.net).',
    }
  }

  const cleanHost = raw
    .replace(/^https?:\/\//i, '')
    .replace(/^smtp:\/\//i, '')
    .replace(/@/g, '.')
  const port = Number(config.port) || 587
  const isSecure = Boolean(config.secure) || port === 465

  try {
    const dns = await import('dns')
    if (typeof dns.setDefaultResultOrder === 'function') {
      dns.setDefaultResultOrder('ipv4first')
    }

    const { resolvedHost, isIp } = await resolveSmtpHost(cleanHost)
    const net = await import('net')
    const tls = await import('tls')

    const socketConnected = await new Promise<{ success: boolean; error?: string }>((resolve) => {
      let settled = false
      const socket = isSecure
        ? tls.connect(
            port,
            resolvedHost,
            { servername: isIp ? cleanHost : undefined, rejectUnauthorized: false, timeout: 8000 },
            onConnect
          )
        : net.connect({ host: resolvedHost, port, family: 4, timeout: 8000 }, onConnect)

      function onConnect() {
        if (settled) return
        settled = true
        socket.destroy()
        resolve({ success: true })
      }

      socket.on('error', (err) => {
        if (settled) return
        settled = true
        socket.destroy()
        resolve({ success: false, error: err.message })
      })

      socket.on('timeout', () => {
        if (settled) return
        settled = true
        socket.destroy()
        resolve({ success: false, error: 'Connection timed out after 8s' })
      })
    })

    if (!socketConnected.success) {
      return {
        success: false,
        message: `Could not connect to ${cleanHost}:${port} - ${socketConnected.error || 'Connection failed'}`,
      }
    }

    const user = config.user?.trim()
    const password = config.password ? config.password.replace(/\s+/g, '') : ''

    if (user && password) {
      const nodemailer = await import('nodemailer')
      const isGmail =
        cleanHost.toLowerCase().includes('gmail') || cleanHost.toLowerCase().includes('googlemail')

      const transport = nodemailer.createTransport(
        (isGmail && port !== 587
          ? {
              service: 'gmail',
              connectionTimeout: 10000,
              auth: { user, pass: password },
              tls: { rejectUnauthorized: false },
            }
          : {
              host: resolvedHost,
              port,
              secure: isSecure,
              family: 4,
              connectionTimeout: 10000,
              auth: { user, pass: password },
              tls: { servername: isIp ? cleanHost : undefined, rejectUnauthorized: false },
            }) as any
      )

      await transport.verify()
      const latencyMs = Date.now() - startTime
      return {
        success: true,
        latencyMs,
        message: `Socket & SMTP credentials verified in ${latencyMs}ms! Connected as ${user}.`,
      }
    }

    const latencyMs = Date.now() - startTime
    return {
      success: true,
      latencyMs,
      message: `SMTP socket port ${port} open and reachable on ${cleanHost} (${latencyMs}ms)!`,
    }
  } catch (err: any) {
    const latencyMs = Date.now() - startTime
    return {
      success: false,
      latencyMs,
      message: err.message || 'SMTP verification failed.',
    }
  }
}

export async function getSecondarySmtpSettingsAction(): Promise<SecondarySmtpConfig> {
  const session = await getAdminSession()
  if (!session) {
    return {
      host: '',
      port: 587,
      user: '',
      password: '',
      fromName: 'Studio Incubator Announcements',
      fromEmail: 'announcements@studioincubator.com',
      secure: false,
      enabled: false,
    }
  }

  try {
    const [row] = await db.select().from(campusSettings).limit(1)
    if (!row) {
      return {
        host: '',
        port: 587,
        user: '',
        password: '',
        fromName: 'Studio Incubator Announcements',
        fromEmail: 'announcements@studioincubator.com',
        secure: false,
        enabled: false,
      }
    }
    return {
      host: row.secondarySmtpHost || '',
      port: row.secondarySmtpPort ?? 587,
      user: row.secondarySmtpUser || '',
      password: row.secondarySmtpPassword || '',
      fromName: row.secondarySmtpFromName || 'Studio Incubator Announcements',
      fromEmail: row.secondarySmtpFromEmail || 'announcements@studioincubator.com',
      secure: row.secondarySmtpSecure ?? false,
      enabled: row.secondarySmtpEnabled ?? false,
    }
  } catch {
    return {
      host: '',
      port: 587,
      user: '',
      password: '',
      fromName: 'Studio Incubator Announcements',
      fromEmail: 'announcements@studioincubator.com',
      secure: false,
      enabled: false,
    }
  }
}

export async function saveSecondarySmtpSettingsAction(
  config: Partial<SecondarySmtpConfig>
): Promise<{ success: boolean; message: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, message: 'Unauthorized: Admin authentication required.' }
    }

    const cleanHost = (config.host || '')
      .replace(/^https?:\/\//i, '')
      .replace(/^smtp:\/\//i, '')
      .replace(/@/g, '.')
      .trim()
    const cleanFromEmail = (config.fromEmail || '').trim().toLowerCase()
    const cleanFromName = (config.fromName || '').trim() || 'Studio Incubator Announcements'
    const port = Number(config.port) || 587

    const [existing] = await db.select({ id: campusSettings.id }).from(campusSettings).limit(1)

    if (existing) {
      await db
        .update(campusSettings)
        .set({
          secondarySmtpHost: cleanHost,
          secondarySmtpPort: port,
          secondarySmtpUser: config.user?.trim() || '',
          ...(config.password !== undefined && {
            secondarySmtpPassword: config.password.trim(),
          }),
          secondarySmtpFromName: cleanFromName,
          secondarySmtpFromEmail: cleanFromEmail || 'announcements@studioincubator.com',
          secondarySmtpSecure: Boolean(config.secure),
          secondarySmtpEnabled: Boolean(config.enabled ?? cleanHost.length > 0),
        })
        .where(eq(campusSettings.id, existing.id))
    }

    return {
      success: true,
      message: 'Secondary SMTP relay saved. Primary system default SMTP remains untouched.',
    }
  } catch (err: any) {
    return {
      success: false,
      message: err.message || 'Failed to save secondary SMTP settings.',
    }
  }
}

export async function getSavedSmtpRelaysAction(): Promise<SavedSmtpRelay[]> {
  const session = await getAdminSession()
  if (!session) return []

  try {
    const [row] = await db
      .select({ savedSmtpRelays: campusSettings.savedSmtpRelays })
      .from(campusSettings)
      .limit(1)
    if (!row || !Array.isArray(row.savedSmtpRelays)) return []
    return row.savedSmtpRelays as unknown as SavedSmtpRelay[]
  } catch {
    return []
  }
}

export async function saveSmtpRelayAction(relay: {
  id?: string
  name: string
  host: string
  port: number
  user: string
  password?: string
  fromName: string
  fromEmail: string
  secure: boolean
}): Promise<{
  success: boolean
  message: string
  savedRelays: SavedSmtpRelay[]
  savedRelay?: SavedSmtpRelay
}> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return {
        success: false,
        message: 'Unauthorized: Admin authentication required.',
        savedRelays: [],
      }
    }

    const cleanHost = (relay.host || '')
      .replace(/^https?:\/\//i, '')
      .replace(/^smtp:\/\//i, '')
      .replace(/@/g, '.')
      .trim()
    if (!cleanHost) return { success: false, message: 'SMTP host is required.', savedRelays: [] }

    const cleanName = (relay.name || '').trim() || cleanHost
    const cleanFromEmail = (relay.fromEmail || '').trim().toLowerCase()
    const cleanFromName = (relay.fromName || '').trim() || 'Studio Incubator Announcements'
    const port = Number(relay.port) || 587

    const [existing] = await db.select().from(campusSettings).limit(1)
    if (!existing) return { success: false, message: 'Settings record not found.', savedRelays: [] }

    const currentList: SavedSmtpRelay[] = Array.isArray(existing.savedSmtpRelays)
      ? (existing.savedSmtpRelays as unknown as SavedSmtpRelay[])
      : []

    const relayId = relay.id || `relay_${Date.now()}`
    const existingIndex = currentList.findIndex(
      (r) => r.id === relayId || r.name.toLowerCase() === cleanName.toLowerCase()
    )

    const updatedRelay: SavedSmtpRelay = {
      id: relayId,
      name: cleanName,
      host: cleanHost,
      port,
      user: relay.user?.trim() || '',
      password: relay.password
        ? relay.password.trim()
        : existingIndex >= 0
        ? currentList[existingIndex].password
        : '',
      fromName: cleanFromName,
      fromEmail: cleanFromEmail || 'announcements@studioincubator.com',
      secure: Boolean(relay.secure),
      createdAt:
        existingIndex >= 0 ? currentList[existingIndex].createdAt : new Date().toISOString(),
    }

    let newList: SavedSmtpRelay[]
    if (existingIndex >= 0) {
      newList = [...currentList]
      newList[existingIndex] = updatedRelay
    } else {
      newList = [...currentList, updatedRelay]
    }

    await db
      .update(campusSettings)
      .set({
        savedSmtpRelays: newList as unknown as Record<string, unknown>[],
        secondarySmtpHost: cleanHost,
        secondarySmtpPort: port,
        secondarySmtpUser: relay.user?.trim() || '',
        ...(relay.password !== undefined && {
          secondarySmtpPassword: relay.password.trim(),
        }),
        secondarySmtpFromName: cleanFromName,
        secondarySmtpFromEmail: cleanFromEmail || 'announcements@studioincubator.com',
        secondarySmtpSecure: Boolean(relay.secure),
        secondarySmtpEnabled: true,
      })
      .where(eq(campusSettings.id, existing.id))

    return {
      success: true,
      message: `Relay profile "${cleanName}" saved. Primary system default SMTP remains untouched.`,
      savedRelays: newList,
      savedRelay: updatedRelay,
    }
  } catch (err: any) {
    return {
      success: false,
      message: err.message || 'Failed to save relay profile.',
      savedRelays: [],
    }
  }
}

export async function deleteSmtpRelayAction(
  id: string
): Promise<{ success: boolean; message: string; savedRelays: SavedSmtpRelay[] }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return {
        success: false,
        message: 'Unauthorized: Admin authentication required.',
        savedRelays: [],
      }
    }

    const [existing] = await db.select().from(campusSettings).limit(1)
    if (!existing) return { success: false, message: 'Settings not found.', savedRelays: [] }

    const currentList: SavedSmtpRelay[] = Array.isArray(existing.savedSmtpRelays)
      ? (existing.savedSmtpRelays as unknown as SavedSmtpRelay[])
      : []

    const newList = currentList.filter((r) => r.id !== id)

    await db
      .update(campusSettings)
      .set({
        savedSmtpRelays: newList as unknown as Record<string, unknown>[],
      })
      .where(eq(campusSettings.id, existing.id))

    return {
      success: true,
      message: 'Relay profile deleted.',
      savedRelays: newList,
    }
  } catch (err: any) {
    return { success: false, message: err.message || 'Failed to delete relay.', savedRelays: [] }
  }
}
