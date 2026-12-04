import { SitemapIndexItem, SitemapUrlEntry } from './sitemapGenerator'

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/**
 * Renders an interactive, styled HTML preview of the Sitemap Index for human visitors
 */
export function renderSitemapIndexHtml(
  sitemaps: SitemapIndexItem[],
  rawXmlUrl: string
): string {
  const rows = sitemaps
    .map(
      (s) => `
    <tr>
      <td>
        <a class="sitemap-link" href="${escapeXml(s.loc)}">${escapeXml(s.loc)}</a>
      </td>
      <td class="date-cell">${escapeXml(s.lastmod)}</td>
    </tr>`
    )
    .join('')

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>XML Sitemap Index · Studio Incubator</title>
  <meta name="robots" content="noindex, follow">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background-color: #f8fafc;
      color: #132855;
      line-height: 1.5;
      padding: 36px 20px;
    }
    .container {
      max-width: 1040px;
      margin: 0 auto;
    }
    .header {
      background: #132855;
      color: #ffffff;
      padding: 28px 32px;
      border-radius: 18px;
      margin-bottom: 20px;
      box-shadow: 0 4px 20px rgba(19, 40, 85, 0.08);
    }
    .header h1 {
      font-size: 22px;
      font-weight: 800;
      letter-spacing: -0.02em;
      margin-bottom: 6px;
      color: #fffc6a;
    }
    .header p {
      font-size: 13px;
      color: #c9d2e3;
      max-width: 720px;
      line-height: 1.6;
    }
    .meta-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 14px;
      padding: 0 4px;
      font-size: 13px;
      color: #4d5670;
    }
    .meta-bar strong {
      color: #132855;
    }
    .raw-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 8px;
      background: #ffffff;
      border: 1px solid #d1d5db;
      color: #132855;
      text-decoration: none;
      font-size: 12px;
      font-weight: 600;
      transition: all 0.15s ease;
    }
    .raw-btn:hover {
      background: #f1f3f8;
      border-color: #132855;
    }
    .table-card {
      background: #ffffff;
      border: 1px solid #e2e4ea;
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0,0,0,0.03);
    }
    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    th {
      background: #f1f3f8;
      color: #132855;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 12px 18px;
      border-bottom: 2px solid #e2e4ea;
    }
    td {
      padding: 14px 18px;
      border-bottom: 1px solid #f1f3f8;
      font-size: 13px;
    }
    tr:last-child td {
      border-bottom: none;
    }
    tr:hover td {
      background: #fbfcfe;
    }
    a.sitemap-link {
      color: #226cc5;
      text-decoration: none;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 12.5px;
      word-break: break-all;
      font-weight: 500;
    }
    a.sitemap-link:hover {
      color: #132855;
      text-decoration: underline;
    }
    .date-cell {
      color: #5a6178;
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 12px;
      white-space: nowrap;
    }
    .footer {
      margin-top: 24px;
      text-align: center;
      font-size: 11.5px;
      color: #7f8699;
    }
    .footer a {
      color: #226cc5;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Studio Incubator · Search Engine Sitemap Index</h1>
      <p>This is the master XML Sitemap index generated for search engines (Google, Bing). Click any sub-sitemap below to explore its URLs.</p>
    </div>

    <div class="meta-bar">
      <span>This sitemap index file contains <strong>${sitemaps.length} sub-sitemaps</strong>.</span>
      <a class="raw-btn" href="${escapeXml(rawXmlUrl)}" title="View machine raw XML format">
        <span>View Raw XML</span> &rarr;
      </a>
    </div>

    <div class="table-card">
      <table>
        <thead>
          <tr>
            <th>Sitemap URL</th>
            <th style="width: 240px;">Last Modified</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>

    <div class="footer">
      Studio Incubator • AI Product Design &amp; Agentic AI Institute • Pune, India • <a href="/admin/seo/sitemaps">Manage Sitemaps</a>
    </div>
  </div>
</body>
</html>`
}

/**
 * Renders an interactive, styled HTML preview of a sub-sitemap for human visitors
 */
export function renderUrlsetHtml(
  title: string,
  description: string,
  entries: SitemapUrlEntry[],
  rawXmlUrl: string
): string {
  const rows = entries
    .map(
      (e) => `
    <tr>
      <td>
        <a class="sitemap-link" href="${escapeXml(e.loc)}">${escapeXml(e.loc)}</a>
      </td>
      <td class="date-cell">${escapeXml(e.lastmod)}</td>
      ${
        e.changefreq
          ? `<td><span class="badge badge-yellow">${escapeXml(e.changefreq)}</span></td>`
          : '<td>-</td>'
      }
      ${
        e.priority
          ? `<td><span class="badge">${escapeXml(e.priority)}</span></td>`
          : '<td>-</td>'
      }
    </tr>`
    )
    .join('')

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeXml(title)} · Studio Incubator</title>
  <meta name="robots" content="noindex, follow">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background-color: #f8fafc;
      color: #132855;
      line-height: 1.5;
      padding: 36px 20px;
    }
    .container {
      max-width: 1040px;
      margin: 0 auto;
    }
    .header {
      background: #132855;
      color: #ffffff;
      padding: 28px 32px;
      border-radius: 18px;
      margin-bottom: 20px;
      box-shadow: 0 4px 20px rgba(19, 40, 85, 0.08);
    }
    .header h1 {
      font-size: 22px;
      font-weight: 800;
      letter-spacing: -0.02em;
      margin-bottom: 6px;
      color: #fffc6a;
    }
    .header p {
      font-size: 13px;
      color: #c9d2e3;
      max-width: 720px;
      line-height: 1.6;
    }
    .meta-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 14px;
      padding: 0 4px;
      font-size: 13px;
      color: #4d5670;
    }
    .meta-bar strong {
      color: #132855;
    }
    .raw-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 8px;
      background: #ffffff;
      border: 1px solid #d1d5db;
      color: #132855;
      text-decoration: none;
      font-size: 12px;
      font-weight: 600;
      transition: all 0.15s ease;
    }
    .raw-btn:hover {
      background: #f1f3f8;
      border-color: #132855;
    }
    .table-card {
      background: #ffffff;
      border: 1px solid #e2e4ea;
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0,0,0,0.03);
    }
    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    th {
      background: #f1f3f8;
      color: #132855;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 12px 18px;
      border-bottom: 2px solid #e2e4ea;
    }
    td {
      padding: 14px 18px;
      border-bottom: 1px solid #f1f3f8;
      font-size: 13px;
    }
    tr:last-child td {
      border-bottom: none;
    }
    tr:hover td {
      background: #fbfcfe;
    }
    a.sitemap-link {
      color: #226cc5;
      text-decoration: none;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 12.5px;
      word-break: break-all;
      font-weight: 500;
    }
    a.sitemap-link:hover {
      color: #132855;
      text-decoration: underline;
    }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 9999px;
      font-size: 11px;
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-weight: 600;
      background: #eef2ff;
      color: #3730a3;
      border: 1px solid #e0e7ff;
    }
    .badge-yellow {
      background: #fefce8;
      color: #854d0e;
      border: 1px solid #fef08a;
    }
    .date-cell {
      color: #5a6178;
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 12px;
      white-space: nowrap;
    }
    .footer {
      margin-top: 24px;
      text-align: center;
      font-size: 11.5px;
      color: #7f8699;
    }
    .footer a {
      color: #226cc5;
      text-decoration: none;
    }
    .back-nav {
      margin-bottom: 12px;
      font-size: 12px;
    }
    .back-nav a {
      color: #226cc5;
      text-decoration: none;
      font-weight: 600;
    }
    .back-nav a:hover {
      text-decoration: underline;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="back-nav">
      <a href="/sitemap.xml">&larr; Back to Sitemap Index</a>
    </div>

    <div class="header">
      <h1>${escapeXml(title)}</h1>
      <p>${escapeXml(description)}</p>
    </div>

    <div class="meta-bar">
      <span>This sitemap contains <strong>${entries.length} URLs</strong>.</span>
      <a class="raw-btn" href="${escapeXml(rawXmlUrl)}" title="View machine raw XML format">
        <span>View Raw XML</span> &rarr;
      </a>
    </div>

    <div class="table-card">
      <table>
        <thead>
          <tr>
            <th>URL</th>
            <th style="width: 220px;">Last Modified</th>
            <th style="width: 120px;">Changefreq</th>
            <th style="width: 90px;">Priority</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>

    <div class="footer">
      Studio Incubator • AI Product Design &amp; Agentic AI Institute • Pune, India • <a href="/admin/seo/sitemaps">Manage Sitemaps</a>
    </div>
  </div>
</body>
</html>`
}
