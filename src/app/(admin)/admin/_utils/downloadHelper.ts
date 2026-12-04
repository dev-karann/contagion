/**
 * Direct file downloader that fetches the media asset as a blob and triggers
 * an immediate client-side download without opening a new browser tab.
 */
export async function downloadFileDirectly(url: string, filename: string): Promise<boolean> {
  try {
    const response = await fetch(url, { mode: 'cors' })
    if (!response.ok) throw new Error(`Fetch failed with status ${response.status}`)
    const blob = await response.blob()
    const blobUrl = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = blobUrl
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(() => window.URL.revokeObjectURL(blobUrl), 2000)
    return true
  } catch (err) {
    console.warn('[downloadFileDirectly] Direct blob fetch failed (likely CORS), falling back to anchor trigger:', err)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    return false
  }
}
