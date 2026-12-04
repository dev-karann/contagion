import { S3Client, ListObjectsV2Command, GetObjectCommand } from '@aws-sdk/client-s3'
import fs from 'fs'
import path from 'path'
import { pipeline } from 'stream/promises'
import dotenv from 'dotenv'

dotenv.config()

const accountId = process.env.R2_ACCOUNT_ID
const accessKeyId = process.env.R2_ACCESS_KEY_ID
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY
const bucket = process.env.R2_BUCKET

if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
  console.error('Missing R2 credentials in .env')
  process.exit(1)
}

const s3 = new S3Client({
  region: 'auto',
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
  forcePathStyle: true,
})

async function downloadAll() {
  console.log(`Connecting to Cloudflare R2 bucket: "${bucket}"...`)
  const targetDir = path.join(process.cwd(), 'r2-backup')
  fs.mkdirSync(targetDir, { recursive: true })

  try {
    const listRes = await s3.send(new ListObjectsV2Command({ Bucket: bucket }))
    const objects = listRes.Contents || []

    if (objects.length === 0) {
      console.log('No objects found in the bucket.')
      return
    }

    console.log(`Found ${objects.length} object(s). Starting download to ./r2-backup/...`)

    for (const obj of objects) {
      const key = obj.Key
      if (!key || key.endsWith('/')) continue

      const outFilePath = path.join(targetDir, key)
      fs.mkdirSync(path.dirname(outFilePath), { recursive: true })

      console.log(`Downloading: ${key} (${obj.Size} bytes)...`)
      const getRes = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }))

      if (getRes.Body) {
        await pipeline(getRes.Body, fs.createWriteStream(outFilePath))
        console.log(`✓ Saved: ${outFilePath}`)
      }
    }

    console.log(`\n🎉 All ${objects.length} files successfully downloaded to: ${targetDir}`)
  } catch (err) {
    console.error('Error during download:', err.message)
  }
}

downloadAll()
