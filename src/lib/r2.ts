import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
  HeadObjectCommand,
} from '@aws-sdk/client-s3'
import { logger, serializeError } from '@/lib/logger'
import { encodeStorageKeyForUrl, normalizeSmartPunctuation } from '@/lib/mediaUtils'

export interface StorageCredentials {
  bucket?: string
  accountId?: string
  accessKeyId?: string
  secretAccessKey?: string
  customDomain?: string
  publicUrl?: string
  endpoint?: string
  region?: string
}

export const R2_BUCKET = (process.env.R2_BUCKET || process.env.STORAGE_BUCKET || '').trim()
export const R2_PUBLIC_URL = (process.env.R2_PUBLIC_URL || process.env.STORAGE_PUBLIC_URL || '')
  .trim()
  .replace(/\/$/, '')

function readEnvStorageConfig() {
  const accountId = (process.env.R2_ACCOUNT_ID || '').trim()
  const accessKeyId = (process.env.R2_ACCESS_KEY_ID || '').trim()
  const secretAccessKey = (process.env.R2_SECRET_ACCESS_KEY || '').trim()
  const bucket = (process.env.R2_BUCKET || process.env.STORAGE_BUCKET || '').trim()
  const publicUrl = (process.env.R2_PUBLIC_URL || process.env.STORAGE_PUBLIC_URL || '')
    .trim()
    .replace(/\/$/, '')
  const endpoint = (
    process.env.STORAGE_ENDPOINT ||
    process.env.S3_ENDPOINT ||
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : '')
  ).trim()
  const region = (process.env.STORAGE_REGION || process.env.AWS_REGION || 'auto').trim() || 'auto'

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucket,
    publicUrl,
    endpoint,
    region,
  }
}

function createR2S3Client(params: {
  region: string
  endpoint?: string
  accessKeyId: string
  secretAccessKey: string
}): S3Client {
  return new S3Client({
    region: params.region || 'auto',
    ...(params.endpoint ? { endpoint: params.endpoint } : {}),
    credentials: {
      accessKeyId: params.accessKeyId,
      secretAccessKey: params.secretAccessKey,
    },
    forcePathStyle: true,
    // Prevent AWS SDK v3 from injecting CRC32 flexible checksum headers/trailers unsupported by R2
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
  })
}

const initialEnv = readEnvStorageConfig()

export const r2 = createR2S3Client({
  region: initialEnv.region,
  endpoint: initialEnv.endpoint || undefined,
  accessKeyId: initialEnv.accessKeyId,
  secretAccessKey: initialEnv.secretAccessKey,
})

/**
 * Normalizes S3 user metadata keys and strips non-ASCII / control characters
 * so Node HTTP header validation never rejects uploads with ERR_INVALID_CHAR.
 */
export function sanitizeS3Metadata(
  metadata?: Record<string, string>
): Record<string, string> | undefined {
  if (!metadata) return undefined

  const sanitized: Record<string, string> = {}
  for (const [rawKey, rawVal] of Object.entries(metadata)) {
    if (typeof rawVal !== 'string') continue
    const cleanKey = rawKey.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '')
    if (!cleanKey) continue

    const cleanVal = normalizeSmartPunctuation(rawVal)
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 512)

    if (cleanVal) {
      sanitized[cleanKey] = cleanVal
    }
  }

  return Object.keys(sanitized).length > 0 ? sanitized : undefined
}

function resolveStorageConfig(creds?: StorageCredentials) {
  const env = readEnvStorageConfig()

  const accountId = (creds?.accountId ?? '').trim() || env.accountId
  const accessKeyId = (creds?.accessKeyId ?? '').trim() || env.accessKeyId
  const secretAccessKey = (creds?.secretAccessKey ?? '').trim() || env.secretAccessKey
  const bucket = (creds?.bucket ?? '').trim() || env.bucket
  const region = (creds?.region ?? '').trim() || env.region || 'auto'

  const endpoint = (
    (creds?.endpoint ?? '').trim() ||
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : '') ||
    env.endpoint
  ).trim()

  let publicUrl = env.publicUrl
  if (creds?.customDomain && creds.customDomain.trim()) {
    const raw = creds.customDomain.trim().replace(/\/$/, '')
    publicUrl = raw.startsWith('http') ? raw : `https://${raw}`
  } else if (creds?.publicUrl && creds.publicUrl.trim()) {
    const raw = creds.publicUrl.trim().replace(/\/$/, '')
    publicUrl = raw.startsWith('http') ? raw : `https://${raw}`
  }

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucket,
    publicUrl,
    endpoint,
    region,
    env,
  }
}

function assertValidR2Config(resolved: ReturnType<typeof resolveStorageConfig>, operation: string) {
  const missing: string[] = []
  if (!resolved.bucket) missing.push('bucket (R2_BUCKET / storageBucket)')
  if (!resolved.endpoint) missing.push('endpoint / accountId (R2_ACCOUNT_ID / r2AccountId)')
  if (!resolved.accessKeyId) missing.push('accessKeyId (R2_ACCESS_KEY_ID / r2AccessKeyId)')
  if (!resolved.secretAccessKey) missing.push('secretAccessKey (R2_SECRET_ACCESS_KEY / r2SecretAccessKey)')

  if (missing.length > 0) {
    const message = `Cloudflare R2 configuration incomplete for ${operation}: missing ${missing.join(', ')}`
    logger.error('r2', message, {
      operation,
      hasBucket: Boolean(resolved.bucket),
      hasEndpoint: Boolean(resolved.endpoint),
      hasAccessKeyId: Boolean(resolved.accessKeyId),
      hasSecretAccessKey: Boolean(resolved.secretAccessKey),
    })
    throw new Error(message)
  }
}

/**
 * Resolve effective S3 client, target bucket, public base URL, and endpoint
 * based on runtime credentials or environment fallback.
 */
export function getS3Client(creds?: StorageCredentials): {
  client: S3Client
  bucket: string
  publicUrl: string
  endpoint: string
} {
  const resolved = resolveStorageConfig(creds)

  const matchesInitialEnv =
    resolved.accountId === initialEnv.accountId &&
    resolved.accessKeyId === initialEnv.accessKeyId &&
    resolved.secretAccessKey === initialEnv.secretAccessKey &&
    resolved.endpoint === initialEnv.endpoint &&
    resolved.region === initialEnv.region

  if (matchesInitialEnv) {
    return {
      client: r2,
      bucket: resolved.bucket,
      publicUrl: resolved.publicUrl,
      endpoint: resolved.endpoint,
    }
  }

  const dynamicClient = createR2S3Client({
    region: resolved.region,
    endpoint: resolved.endpoint || undefined,
    accessKeyId: resolved.accessKeyId,
    secretAccessKey: resolved.secretAccessKey,
  })

  return {
    client: dynamicClient,
    bucket: resolved.bucket,
    publicUrl: resolved.publicUrl,
    endpoint: resolved.endpoint,
  }
}

/**
 * Upload a file buffer to Cloudflare R2 / S3
 */
export async function uploadToR2(
  key: string,
  body: Buffer | Uint8Array,
  contentType: string,
  metadata?: Record<string, string>,
  creds?: StorageCredentials,
  cacheControl?: string
) {
  const resolved = resolveStorageConfig(creds)
  assertValidR2Config(resolved, 'PutObject')

  const { client, bucket, publicUrl: baseUrl, endpoint } = getS3Client(creds)
  const cleanKey = key.replace(/^\/+/, '')
  const safeMetadata = sanitizeS3Metadata(metadata)

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: cleanKey,
    Body: body,
    ContentLength: body.byteLength,
    ContentType: contentType,
    ...(cacheControl ? { CacheControl: cacheControl } : {}),
    ...(safeMetadata ? { Metadata: safeMetadata } : {}),
  })

  try {
    await client.send(command)
  } catch (err: unknown) {
    logger.error('r2', 'R2 PutObject failed', {
      bucket,
      key: cleanKey,
      endpoint,
      contentType,
      bytes: body.byteLength,
      error: serializeError(err),
    })
    throw err
  }

  const encodedKey = encodeStorageKeyForUrl(cleanKey)
  const publicUrl = baseUrl ? `${baseUrl}/${encodedKey}` : `/${encodedKey}`
  logger.info('r2', 'Uploaded object to R2', {
    bucket,
    key: cleanKey,
    contentType,
    bytes: body.byteLength,
    publicUrl,
  })

  return {
    key: cleanKey,
    publicUrl,
  }
}

/**
 * Delete a file from Cloudflare R2 / S3
 */
export async function deleteFromR2(key: string, creds?: StorageCredentials) {
  const resolved = resolveStorageConfig(creds)
  assertValidR2Config(resolved, 'DeleteObject')

  const { client, bucket, endpoint } = getS3Client(creds)
  const cleanKey = key.replace(/^\/+/, '')
  const command = new DeleteObjectCommand({
    Bucket: bucket,
    Key: cleanKey,
  })

  try {
    await client.send(command)
    logger.info('r2', 'Deleted object from R2', { bucket, key: cleanKey })
    return { success: true }
  } catch (err: unknown) {
    logger.error('r2', 'R2 DeleteObject failed', {
      bucket,
      key: cleanKey,
      endpoint,
      error: serializeError(err),
    })
    throw err
  }
}

/**
 * List files and virtual folders in Cloudflare R2 / S3
 */
export async function listR2Objects(prefix = '', delimiter = '/', creds?: StorageCredentials) {
  const resolved = resolveStorageConfig(creds)
  assertValidR2Config(resolved, 'ListObjectsV2')

  const { client, bucket, publicUrl: baseUrl, endpoint } = getS3Client(creds)
  const cleanPrefix = prefix ? (prefix.endsWith('/') ? prefix : `${prefix}/`) : ''
  const command = new ListObjectsV2Command({
    Bucket: bucket,
    Prefix: cleanPrefix,
    Delimiter: delimiter ? delimiter : undefined,
  })

  try {
    const res = await client.send(command)

    const folders = (res.CommonPrefixes || []).map((p) => {
      const raw = p.Prefix || ''
      const parts = raw.replace(/\/$/, '').split('/')
      return {
        name: parts[parts.length - 1] || raw,
        prefix: raw,
      }
    })

    const files = (res.Contents || [])
      .filter((item) => item.Key && item.Key !== cleanPrefix)
      .map((item) => {
        const key = item.Key || ''
        const parts = key.split('/')
        return {
          key,
          name: parts[parts.length - 1] || key,
          size: item.Size || 0,
          lastModified: item.LastModified || new Date(),
          publicUrl: baseUrl
            ? `${baseUrl}/${encodeStorageKeyForUrl(key)}`
            : `/${encodeStorageKeyForUrl(key)}`,
        }
      })

    return {
      folders,
      files,
      prefix: cleanPrefix,
    }
  } catch (err: unknown) {
    logger.error('r2', 'R2 ListObjectsV2 failed', {
      bucket,
      prefix: cleanPrefix,
      endpoint,
      error: serializeError(err),
    })
    throw err
  }
}

/**
 * Check if an object exists in Cloudflare R2 / S3
 */
export async function getR2ObjectMeta(key: string, creds?: StorageCredentials) {
  const resolved = resolveStorageConfig(creds)
  if (!resolved.bucket || !resolved.endpoint || !resolved.accessKeyId || !resolved.secretAccessKey) {
    return null
  }

  const { client, bucket } = getS3Client(creds)
  const cleanKey = key.replace(/^\/+/, '')
  try {
    const command = new HeadObjectCommand({
      Bucket: bucket,
      Key: cleanKey,
    })
    const res = await client.send(command)
    return {
      size: res.ContentLength || 0,
      contentType: res.ContentType || '',
      lastModified: res.LastModified,
      metadata: res.Metadata,
    }
  } catch {
    return null
  }
}
