import test from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import fs from 'node:fs'
import {
  resolveSafePublicPath,
  isPrivateOrLocalHost,
  isAllowedExternalUrl,
  extractHostname,
} from '../src/lib/security/urlGuard'
import { getAdminJwtSecret, getStudentJwtSecret } from '../src/lib/security/jwtSecrets'
import {
  DEFAULT_CAMPUS_SETTINGS,
  redactCampusSettingsSecrets,
} from '../src/lib/settings/campusSettingsService'

test('resolveSafePublicPath blocks traversal, null bytes, and prefix bypasses', () => {
  assert.equal(resolveSafePublicPath('/../../.env'), null)
  assert.equal(resolveSafePublicPath('/../package.json'), null)
  assert.equal(resolveSafePublicPath('/%2e%2e/%2e%2e/.env'), null)
  assert.equal(resolveSafePublicPath('/uploads/test.pdf\0.png'), null)
  assert.equal(resolveSafePublicPath('/uploads/%ZZ'), null)
  assert.equal(resolveSafePublicPath('/images/logo.png', ['uploads', 'downloads']), null)

  const valid = resolveSafePublicPath('/uploads/documents/guide.pdf', ['uploads', 'downloads'])
  assert.equal(
    valid,
    path.resolve(process.cwd(), 'public', 'uploads', 'documents', 'guide.pdf')
  )
})

test('isPrivateOrLocalHost and isAllowedExternalUrl block SSRF targets and enforce allowlist', () => {
  assert.equal(isPrivateOrLocalHost('localhost'), true)
  assert.equal(isPrivateOrLocalHost('127.0.0.1'), true)
  assert.equal(isPrivateOrLocalHost('169.254.169.254'), true)
  assert.equal(isPrivateOrLocalHost('10.0.0.5'), true)
  assert.equal(isPrivateOrLocalHost('192.168.1.10'), true)
  assert.equal(isPrivateOrLocalHost('172.16.0.1'), true)
  assert.equal(isPrivateOrLocalHost('::1'), true)
  assert.equal(isPrivateOrLocalHost('metadata.google.internal'), true)
  assert.equal(isPrivateOrLocalHost('media.studioincubator.com'), false)

  assert.equal(isAllowedExternalUrl('http://127.0.0.1:3021/api/health'), false)
  assert.equal(isAllowedExternalUrl('http://169.254.169.254/latest/meta-data/'), false)
  assert.equal(isAllowedExternalUrl('file:///etc/passwd'), false)
  assert.equal(isAllowedExternalUrl('https://user:pass@media.studioincubator.com/a.pdf'), false)

  const allowed = ['studioincubator.com', 'media.studioincubator.com']
  assert.equal(isAllowedExternalUrl('https://media.studioincubator.com/doc.pdf', allowed), true)
  assert.equal(isAllowedExternalUrl('https://cdn.studioincubator.com/doc.pdf', allowed), true)
  assert.equal(isAllowedExternalUrl('https://evil-studioincubator.com/doc.pdf', allowed), false)
  assert.equal(isAllowedExternalUrl('https://evil.com/doc.pdf', allowed), false)

  assert.equal(extractHostname('https://media.studioincubator.com/path'), 'media.studioincubator.com')
  assert.equal(extractHostname('media.studioincubator.com'), 'media.studioincubator.com')
})

test('JWT secrets fail closed in production when missing or short', () => {
  const prevEnv = process.env.NODE_ENV
  const prevAuth = process.env.AUTH_SECRET
  const prevAdmin = process.env.ADMIN_AUTH_SECRET
  const prevStudent = process.env.STUDENT_AUTH_SECRET

  try {
    ;(process.env as Record<string, string | undefined>).NODE_ENV = 'production'
    delete process.env.AUTH_SECRET
    delete process.env.ADMIN_AUTH_SECRET
    delete process.env.STUDENT_AUTH_SECRET

    assert.throws(() => getAdminJwtSecret(), /must be configured in production/)
    assert.throws(() => getStudentJwtSecret(), /must be configured in production/)

    process.env.AUTH_SECRET = 'short'
    assert.throws(() => getAdminJwtSecret(), /must be configured in production/)

    process.env.AUTH_SECRET = 'a_very_strong_random_secret_at_least_32_chars'
    assert.ok(getAdminJwtSecret().byteLength >= 32)
    assert.ok(getStudentJwtSecret().byteLength >= 32)
  } finally {
    ;(process.env as Record<string, string | undefined>).NODE_ENV = prevEnv
    if (prevAuth !== undefined) process.env.AUTH_SECRET = prevAuth
    else delete process.env.AUTH_SECRET
    if (prevAdmin !== undefined) process.env.ADMIN_AUTH_SECRET = prevAdmin
    else delete process.env.ADMIN_AUTH_SECRET
    if (prevStudent !== undefined) process.env.STUDENT_AUTH_SECRET = prevStudent
    else delete process.env.STUDENT_AUTH_SECRET
  }
})

test('redactCampusSettingsSecrets strips all sensitive credentials', () => {
  const dirty = {
    ...DEFAULT_CAMPUS_SETTINGS,
    r2AccessKeyId: 'r2_key_123',
    r2SecretAccessKey: 'r2_secret_456',
    webhookSecret: 'wh_secret',
    chatWebhookSecret: 'chat_secret',
    emailWebhookSecret: 'email_wh_secret',
    smtpUser: 'smtp@example.com',
    smtpPassword: 'smtp_password_secret',
    whatsappUsername: 'wa_user',
    whatsappPassword: 'wa_password_secret',
  }

  const clean = redactCampusSettingsSecrets(dirty)
  assert.equal(clean.r2AccessKeyId, '')
  assert.equal(clean.r2SecretAccessKey, '')
  assert.equal(clean.webhookSecret, '')
  assert.equal(clean.chatWebhookSecret, '')
  assert.equal(clean.emailWebhookSecret, '')
  assert.equal(clean.smtpUser, '')
  assert.equal(clean.smtpPassword, '')
  assert.equal(clean.whatsappUsername, '')
  assert.equal(clean.whatsappPassword, '')
  assert.equal(clean.instituteLegalName, DEFAULT_CAMPUS_SETTINGS.instituteLegalName)
  assert.equal(clean.supportEmail, DEFAULT_CAMPUS_SETTINGS.supportEmail)
})

test('all admin _actions files enforce authentication', () => {
  const dirs = [
    path.join(process.cwd(), 'src', 'app', '(admin)', '_actions'),
    path.join(process.cwd(), 'src', 'app', '(admin)', 'admin', '_actions'),
    path.join(
      process.cwd(),
      'src',
      'app',
      '(admin)',
      'admin',
      '(dashboard)',
      'students',
      '_actions'
    ),
  ]

  // Intentionally public/read-only-variable files are excluded only if they contain no mutations
  const allowedWithoutSessionCheck = new Set(['blogVariableActions.ts'])

  for (const dir of dirs) {
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.ts'))
    for (const file of files) {
      if (allowedWithoutSessionCheck.has(file)) continue
      const content = fs.readFileSync(path.join(dir, file), 'utf8')
      const hasAuthGuard =
        content.includes('getAdminSession') ||
        content.includes('requireAdminSession') ||
        content.includes('adminLoginAction')
      assert.equal(
        hasAuthGuard,
        true,
        `Expected admin auth check in ${path.relative(process.cwd(), path.join(dir, file))}`
      )
    }
  }
})
