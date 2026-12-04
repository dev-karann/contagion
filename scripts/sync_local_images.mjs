import postgres from 'postgres';
import fs from 'fs';
import path from 'path';

const sql = postgres('postgresql://postgres:1234@127.0.0.1:5432/studio-incubator');

async function syncLocal() {
  // Find site-assets folder
  const [folder] = await sql`SELECT id FROM custom_media_folders WHERE slug = 'site-assets' LIMIT 1`;
  const folderId = folder ? folder.id : 8;

  const publicImagesDir = path.join(process.cwd(), 'public/images');
  if (!fs.existsSync(publicImagesDir)) {
    console.log('public/images does not exist');
    return;
  }

  const files = fs.readdirSync(publicImagesDir);
  let count = 0;

  for (const filename of files) {
    const fullPath = path.join(publicImagesDir, filename);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) continue;

    const ext = path.extname(filename).toLowerCase();
    let mimeType = 'image/jpeg';
    if (ext === '.png') mimeType = 'image/png';
    else if (ext === '.webp') mimeType = 'image/webp';
    else if (ext === '.svg') mimeType = 'image/svg+xml';
    else if (ext === '.gif') mimeType = 'image/gif';

    const key = `local-images/${filename}`;
    const publicUrl = `/images/${encodeURIComponent(filename)}`;
    const altText = filename.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');

    try {
      await sql`
        INSERT INTO custom_media_assets (folder_id, key, filename, public_url, mime_type, filesize, alt_text)
        VALUES (${folderId}, ${key}, ${filename}, ${publicUrl}, ${mimeType}, ${stat.size}, ${altText})
        ON CONFLICT (key) DO NOTHING;
      `;
      count++;
    } catch (e) {
      console.warn('Error inserting:', filename, e.message);
    }
  }

  console.log(`Successfully synced ${count} local images to Site Assets!`);
  const total = await sql`SELECT count(*) FROM custom_media_assets`;
  console.log('Total assets now:', total[0].count);
  await sql.end();
}

syncLocal();
