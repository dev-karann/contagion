import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
  HeadObjectCommand,
} from '@aws-sdk/client-s3'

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

const defaultAccountId = process.env.R2_ACCOUNT_ID || ''
const defaultAccessKeyId = process.env.R2_ACCESS_KEY_ID || ''
const defaultSecretAccessKey = process.env.R2_SECRET_ACCESS_KEY || ''
export const R2_BUCKET = process.env.R2_BUCKET || process.env.STORAGE_BUCKET || ''
export const R2_PUBLIC_URL = (process.env.R2_PUBLIC_URL || process.env.STORAGE_PUBLIC_URL || '').replace(/\/$/, '')

const defaultEndpoint =
  process.env.STORAGE_ENDPOINT ||
  process.env.S3_ENDPOINT ||
  (defaultAccountId ? `https://${defaultAccountId}.r2.cloudflarestorage.com` : undefined)

const defaultRegion = process.env.STORAGE_REGION || process.env.AWS_REGION || 'auto'

export const r2 = new S3Client({
  region: defaultRegion,
  ...(defaultEndpoint ? { endpoint: defaultEndpoint } : {}),
  credentials: {
    accessKeyId: defaultAccessKeyId,
    secretAccessKey: defaultSecretAccessKey,
  },
  forcePathStyle: true,
})

/**
 * Resolve effective S3 client, target bucket, and public base URL based on runtime credentials or env fallback.
 */
export function getS3Client(creds?: StorageCredentials): {
  client: S3Client
  bucket: string
  publicUrl: string
} {
  const effectiveAccountId = creds?.accountId || defaultAccountId
  const effectiveAccessKeyId = creds?.accessKeyId || defaultAccessKeyId
  const effectiveSecretAccessKey = creds?.secretAccessKey || defaultSecretAccessKey
  const effectiveBucket = creds?.bucket || R2_BUCKET

  let effectivePublicUrl = R2_PUBLIC_URL
  if (creds?.customDomain && creds.customDomain.trim()) {
    const raw = creds.customDomain.trim().replace(/\/$/, '')
    effectivePublicUrl = raw.startsWith('http') ? raw : `https://${raw}`
  } else if (creds?.publicUrl && creds.publicUrl.trim()) {
    const raw = creds.publicUrl.trim().replace(/\/$/, '')
    effectivePublicUrl = raw.startsWith('http') ? raw : `https://${raw}`
  }

  // Reuse default client if credentials match env
  if (
    (!creds?.accountId || creds.accountId === defaultAccountId) &&
    (!creds?.accessKeyId || creds.accessKeyId === defaultAccessKeyId) &&
    (!creds?.secretAccessKey || creds.secretAccessKey === defaultSecretAccessKey) &&
    !creds?.endpoint
  ) {
    return {
      client: r2,
      bucket: effectiveBucket,
      publicUrl: effectivePublicUrl,
    }
  }

  // Dynamic S3Client with custom credentials / endpoint
  const customEndpoint =
    creds?.endpoint ||
    (effectiveAccountId ? `https://${effectiveAccountId}.r2.cloudflarestorage.com` : undefined)

  const dynamicClient = new S3Client({
    region: creds?.region || 'auto',
    ...(customEndpoint ? { endpoint: customEndpoint } : {}),
    credentials: {
      accessKeyId: effectiveAccessKeyId,
      secretAccessKey: effectiveSecretAccessKey,
    },
    forcePathStyle: true,
  })

  return {
    client: dynamicClient,
    bucket: effectiveBucket,
    publicUrl: effectivePublicUrl,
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
  creds?: StorageCredentials
) {
  const { client, bucket, publicUrl: baseUrl } = getS3Client(creds)
  const cleanKey = key.replace(/^\/+/, '')
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: cleanKey,
    Body: body,
    ContentType: contentType,
    Metadata: metadata,
  })

  await client.send(command)

  const publicUrl = baseUrl ? `${baseUrl}/${cleanKey}` : `/${cleanKey}`
  return {
    key: cleanKey,
    publicUrl,
  }
}

/**
 * Delete a file from Cloudflare R2 / S3
 */
export async function deleteFromR2(key: string, creds?: StorageCredentials) {
  const { client, bucket } = getS3Client(creds)
  const cleanKey = key.replace(/^\/+/, '')
  const command = new DeleteObjectCommand({
    Bucket: bucket,
    Key: cleanKey,
  })

  await client.send(command)
  return { success: true }
}

/**
 * List files and virtual folders in Cloudflare R2 / S3
 */
export async function listR2Objects(prefix = '', delimiter = '/', creds?: StorageCredentials) {
  const { client, bucket, publicUrl: baseUrl } = getS3Client(creds)
  const cleanPrefix = prefix ? (prefix.endsWith('/') ? prefix : `${prefix}/`) : ''
  const command = new ListObjectsV2Command({
    Bucket: bucket,
    Prefix: cleanPrefix,
    Delimiter: delimiter ? delimiter : undefined,
  })

  const res = await client.send(command)

  // Folders represented as CommonPrefixes
  const folders = (res.CommonPrefixes || []).map((p) => {
    const raw = p.Prefix || ''
    const parts = raw.replace(/\/$/, '').split('/')
    return {
      name: parts[parts.length - 1] || raw,
      prefix: raw,
    }
  })

  // Files in the current prefix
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
        publicUrl: baseUrl ? `${baseUrl}/${key}` : `/${key}`,
      }
    })

  return {
    folders,
    files,
    prefix: cleanPrefix,
  }
}

/**
 * Check if an object exists in Cloudflare R2 / S3
 */
export async function getR2ObjectMeta(key: string, creds?: StorageCredentials) {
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
