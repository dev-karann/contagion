import crypto from 'crypto'
import { getAdminJwtSecret } from './jwtSecrets'

const ENCRYPTED_PREFIX = 'enc:v1:'

/**
 * Derives a domain-separated 256-bit key for encrypting API key secrets at rest.
 */
function getVaultCipherKey(): Buffer {
  const override = process.env.AI_KEY_ENCRYPTION_SECRET?.trim()
  const baseSecret =
    override && override.length >= 16
      ? Buffer.from(override, 'utf8')
      : Buffer.from(getAdminJwtSecret())

  return crypto
    .createHmac('sha256', baseSecret)
    .update('studio-incubator:ai-api-key-vault:v1')
    .digest()
}

/**
 * Encrypts a secret string using AES-256-GCM with a random 96-bit IV and auth tag.
 */
export function encryptVaultSecret(plaintext: string): string {
  const key = getVaultCipherKey()
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  const authTag = cipher.getAuthTag()
  return `${ENCRYPTED_PREFIX}${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`
}

/**
 * Decrypts a value encrypted by encryptVaultSecret; returns null if absent or invalid.
 */
export function decryptVaultSecret(payload?: string | null): string | null {
  if (!payload || !payload.startsWith(ENCRYPTED_PREFIX)) return null

  try {
    const parts = payload.slice(ENCRYPTED_PREFIX.length).split(':')
    if (parts.length !== 3) return null

    const [ivHex, tagHex, dataHex] = parts
    const key = getVaultCipherKey()
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'))
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'))

    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, 'hex')),
      decipher.final(),
    ])
    return decrypted.toString('utf8')
  } catch {
    return null
  }
}
