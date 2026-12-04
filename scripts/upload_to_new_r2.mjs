import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'
import postgres from 'postgres'

dotenv.config()

async function getCredentials() {
  // 1. Try reading from PostgreSQL custom_campus_settings table first
  try {
    const dbUrl =
      process.env.DATABASE_URL || 'postgresql://postgres:1234@127.0.0.1:5432/studio-incubator'
    const sql = postgres(dbUrl, { max: 1, connect_timeout: 3 })
    const [row] = await sql`
      SELECT storage_bucket, r2_account_id, r2_access_key_id, r2_secret_access_key, r2_custom_domain, public_edge_url
      FROM custom_campus_settings
      LIMIT 1
    `
    await sql.end()

    if (row && row.r2_account_id && row.r2_access_key_id && row.r2_secret_access_key && row.storage_bucket) {
      console.log('✓ Loaded storage credentials from PostgreSQL Settings page!')
      return {
        accountId: row.r2_account_id,
        accessKeyId: row.r2_access_key_id,
        secretAccessKey: row.r2_secret_access_key,
        bucket: row.storage_bucket,
        customDomain: row.r2_custom_domain || 'media.studioincubator.com',
      }
    }
  } catch {
    // DB not reachable, fall through to env
  }

  // 2. Fallback to process.env
  return {
    accountId: process.env.R2_ACCOUNT_ID,
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    bucket: process.env.R2_BUCKET,
    customDomain: process.env.R2_CUSTOM_DOMAIN || 'media.studioincubator.com',
  }
}

function getFilesRecursively(dir, base = '') {
  let results = []
  if (!fs.existsSync(dir)) return results
  const list = fs.readdirSync(dir)
  for (const file of list) {
    const fullPath = path.join(dir, file)
    const relKey = base ? `${base}/${file}` : file
    const stat = fs.statSync(fullPath)
    if (stat.isDirectory()) {
      results = results.concat(getFilesRecursively(fullPath, relKey))
    } else {
      results.push({ fullPath, key: relKey })
    }
  }
  return results
}

function getMimeType(filename) {
  const ext = path.extname(filename).toLowerCase()
  if (ext === '.webp') return 'image/webp'
  if (ext === '.png') return 'image/png'
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg'
  if (ext === '.svg') return 'image/svg+xml'
  if (ext === '.mp4') return 'video/mp4'
  if (ext === '.webm') return 'video/webm'
  return 'application/octet-stream'
}

async function uploadAll() {
  const creds = await getCredentials()

  if (!creds.accountId || !creds.accessKeyId || !creds.secretAccessKey || !creds.bucket) {
    console.error('Missing R2 credentials in both Settings page and .env!')
    console.error('Please configure R2 in Admin Settings (/admin/settings) or .env')
    process.exit(1)
  }

  const s3 = new S3Client({
    region: 'auto',
    endpoint: `https://${creds.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: creds.accessKeyId,
      secretAccessKey: creds.secretAccessKey,
    },
    forcePathStyle: true,
  })

  const sourceDir = path.join(process.cwd(), 'r2-backup')
  if (!fs.existsSync(sourceDir)) {
    console.error(`Backup folder not found: ${sourceDir}`)
    return
  }

  const files = getFilesRecursively(sourceDir)
  if (files.length === 0) {
    console.log('No files found in ./r2-backup to upload.')
    return
  }

  const rawDomain = creds.customDomain.trim().replace(/\/$/, '')
  const domain = rawDomain.startsWith('http') ? rawDomain : `https://${rawDomain}`

  console.log(`Connecting to Cloudflare R2 bucket "${creds.bucket}"...`)
  console.log(`Public custom domain: ${domain}`)
  console.log(`Uploading ${files.length} file(s)...`)

  for (const { fullPath, key } of files) {
    const buffer = fs.readFileSync(fullPath)
    const mimeType = getMimeType(fullPath)
    const cleanKey = key.replace(/\\/g, '/')

    console.log(`Uploading: ${cleanKey} (${mimeType})...`)
    await s3.send(
      new PutObjectCommand({
        Bucket: creds.bucket,
        Key: cleanKey,
        Body: buffer,
        ContentType: mimeType,
      })
    )
    console.log(`✓ Uploaded: ${domain}/${cleanKey}`)
  }

  console.log(`\n🎉 Successfully uploaded all files to: ${creds.bucket}`)
  console.log(`All files are now accessible via: ${domain}/...`)
}

uploadAll().catch((err) => {
  console.error('Upload failed:', err.message)
})
