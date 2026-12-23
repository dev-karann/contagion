export interface DocumentReaderRenderProps {
  documentTitle: string
  fileName: string
  recipientEmail: string
  viewToken: string
  allowDownload: boolean
  fileSize: number
}

export function renderExpiredPage({
  documentTitle,
  recipientEmail,
  expiredAt,
  documentSlug,
}: {
  documentTitle: string
  recipientEmail: string
  expiredAt: Date
  documentSlug: string
}) {
  const formattedDate = new Date(expiredAt).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Download Link Expired | Studio Incubator</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #f4f4f4;
      color: #132855;
      margin: 0;
      padding: 40px 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      box-sizing: border-box;
    }
    .card {
      background: #ffffff;
      border: 1px solid #e2e4ea;
      border-radius: 24px;
      max-width: 520px;
      width: 100%;
      padding: 36px 32px;
      box-shadow: 0 20px 40px -15px rgba(19, 40, 85, 0.08);
      text-align: center;
    }
    .badge {
      display: inline-block;
      font-family: monospace;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      background: #fffbeb;
      color: #b45309;
      border: 1px solid #fde68a;
      padding: 4px 10px;
      border-radius: 999px;
      margin-bottom: 18px;
    }
    h1 {
      font-size: 22px;
      font-weight: 800;
      margin: 0 0 10px;
      color: #132855;
      letter-spacing: -0.02em;
    }
    p {
      font-size: 14px;
      line-height: 1.6;
      color: #4d5670;
      margin: 0 0 20px;
    }
    .doc-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 14px 16px;
      margin-bottom: 24px;
      text-align: left;
    }
    .doc-title {
      font-weight: 700;
      font-size: 13.5px;
      color: #132855;
    }
    .doc-meta {
      font-size: 12px;
      color: #7f8699;
      margin-top: 4px;
      font-family: monospace;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #132855;
      color: #fffc6a;
      text-decoration: none;
      font-weight: 700;
      font-size: 13.5px;
      padding: 12px 24px;
      border-radius: 999px;
      transition: opacity 0.15s;
      width: 100%;
      box-sizing: border-box;
      border: none;
      cursor: pointer;
    }
    .btn:hover {
      opacity: 0.95;
    }
    .btn-secondary {
      background: transparent;
      color: #132855;
      border: 1px solid #e2e4ea;
      margin-top: 10px;
    }
    .btn-secondary:hover {
      background: #f8fafc;
    }
    .footer {
      font-size: 11.5px;
      color: #7f8699;
      margin-top: 24px;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">Security Notice</div>
    <h1>Link Expired</h1>
    <p>
      For privacy and curriculum copyright, document access links automatically expire after their scheduled access window.
    </p>

    <div class="doc-box">
      <div class="doc-title">${documentTitle}</div>
      <div class="doc-meta">
        Issued for: <strong>${recipientEmail || 'Candidate'}</strong><br/>
        Expired at: ${formattedDate}
      </div>
    </div>

    <a href="/ai-programme" class="btn">
      Request a Fresh Copy &rarr;
    </a>

    <a href="https://wa.me/917030508822?text=Hi%20Studio%20Incubator%2C%20my%20download%20link%20for%20the%20programme%20guide%20expired%20(${encodeURIComponent(recipientEmail)}).%20Can%20you%20please%20help%3F" class="btn btn-secondary" target="_blank" rel="noopener noreferrer">
      Chat with Admissions on WhatsApp
    </a>

    <div class="footer">
      Studio Incubator · 101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005
    </div>
  </div>
</body>
</html>`
}

export function renderErrorPage(title: string, message: string) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} | Studio Incubator</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #f4f4f4;
      color: #132855;
      margin: 0;
      padding: 40px 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      box-sizing: border-box;
    }
    .card {
      background: #ffffff;
      border: 1px solid #e2e4ea;
      border-radius: 24px;
      max-width: 480px;
      width: 100%;
      padding: 36px 32px;
      box-shadow: 0 20px 40px -15px rgba(19, 40, 85, 0.08);
      text-align: center;
    }
    h1 {
      font-size: 20px;
      font-weight: 800;
      margin: 0 0 10px;
      color: #132855;
    }
    p {
      font-size: 14px;
      line-height: 1.6;
      color: #4d5670;
      margin: 0 0 24px;
    }
    a {
      display: inline-block;
      background: #132855;
      color: #fffc6a;
      text-decoration: none;
      font-weight: 700;
      font-size: 13px;
      padding: 12px 24px;
      border-radius: 999px;
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>${title}</h1>
    <p>${message}</p>
    <a href="https://www.studioincubator.com">&larr; Return to Studio Incubator</a>
  </div>
</body>
</html>`
}

export function renderRestrictedDownloadPage({
  documentTitle,
  recipientEmail,
  viewToken,
}: {
  documentTitle: string
  recipientEmail: string
  viewToken: string
}) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
  <title>Offline Download Restricted | Studio Incubator</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #f4f4f4;
      color: #132855;
      margin: 0;
      padding: 40px 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      box-sizing: border-box;
    }
    .card {
      background: #ffffff;
      border: 1px solid #e2e4ea;
      border-radius: 24px;
      max-width: 520px;
      width: 100%;
      padding: 36px 32px;
      box-shadow: 0 20px 40px -15px rgba(19, 40, 85, 0.08);
      text-align: center;
    }
    .badge {
      display: inline-block;
      font-family: monospace;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 4px 10px;
      border-radius: 999px;
      background: #fef3c7;
      color: #92400e;
      border: 1px solid #fde68a;
      margin-bottom: 16px;
    }
    h1 {
      font-size: 20px;
      font-weight: 800;
      margin: 0 0 8px;
      color: #132855;
    }
    p {
      font-size: 14px;
      line-height: 1.6;
      color: #4d5670;
      margin: 0 0 20px;
    }
    .notice {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 12px 16px;
      font-size: 12.5px;
      color: #64748b;
      margin-bottom: 24px;
      text-align: left;
    }
    .btn {
      display: inline-block;
      background: #132855;
      color: #fffc6a;
      text-decoration: none;
      font-weight: 700;
      font-size: 13px;
      padding: 12px 24px;
      border-radius: 999px;
      transition: opacity 0.2s;
    }
    .btn:hover {
      opacity: 0.9;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">View-Only Document</div>
    <h1>Offline Download Restricted</h1>
    <p>
      The document <strong>${documentTitle}</strong> has been configured for protected in-browser viewing only.
    </p>
    <div class="notice">
      Offline file saving to disk is restricted for recipient:
      <strong style="color: #132855;">${recipientEmail || 'Candidate'}</strong>.<br/>
      You can freely inspect the curriculum and details directly in your browser.
    </div>
    <a href="/d/${viewToken}" class="btn">View Document in Browser &rarr;</a>
  </div>
</body>
</html>`
}

export function renderSecureDocumentPage({
  documentTitle,
  fileName,
  recipientEmail,
  viewToken,
  allowDownload,
  fileSize,
}: DocumentReaderRenderProps) {
  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const formattedDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>${documentTitle} · Studio Incubator</title>
  <meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex" />
  <style>
    :root {
      --ink: #132855;
      --midnight: #081330;
      --yellow: #fffc6a;
      --dim: #7f8699;
      --line: rgba(255, 255, 255, 0.12);
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    html, body {
      width: 100%;
      height: 100%;
      background: #0f121b;
      color: #ffffff;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      overflow: hidden;
      -webkit-user-select: none;
      -moz-user-select: none;
      -ms-user-select: none;
      user-select: none;
    }
    @media print {
      body { display: none !important; }
    }
    .header {
      height: 56px;
      background: rgba(8, 19, 48, 0.96);
      border-bottom: 1px solid var(--line);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 16px;
      z-index: 30;
      position: relative;
      backdrop-filter: blur(12px);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }
    .dot-glow {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--yellow);
      box-shadow: 0 0 10px var(--yellow);
      flex-shrink: 0;
    }
    .meta {
      min-width: 0;
    }
    .title {
      font-size: 13.5px;
      font-weight: 700;
      color: #ffffff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 260px;
    }
    @media (min-width: 640px) {
      .title { max-width: 380px; }
    }
    .subtitle {
      font-size: 10.5px;
      font-family: monospace;
      color: rgba(255, 255, 255, 0.6);
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 1px;
    }
    .badge-pill {
      font-size: 10px;
      font-family: monospace;
      padding: 2px 7px;
      border-radius: 999px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      font-weight: 600;
    }
    .badge-secure {
      background: rgba(16, 185, 129, 0.15);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }
    .badge-restricted {
      background: rgba(245, 158, 11, 0.15);
      color: #fbbf24;
      border: 1px solid rgba(245, 158, 11, 0.3);
    }
    .toolbar-center {
      display: flex;
      align-items: center;
      gap: 6px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 999px;
      padding: 3px 8px;
    }
    .tool-btn {
      background: transparent;
      border: none;
      color: #e2e8f0;
      font-size: 11px;
      font-family: monospace;
      font-weight: 600;
      cursor: pointer;
      padding: 4px 8px;
      border-radius: 999px;
      transition: background 0.15s, color 0.15s;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .tool-btn:hover {
      background: rgba(255, 255, 255, 0.12);
      color: #ffffff;
    }
    .tool-btn:disabled {
      opacity: 0.35;
      cursor: not-allowed;
    }
    .page-indicator {
      font-size: 11px;
      font-family: monospace;
      color: var(--yellow);
      font-weight: 700;
      padding: 0 4px;
      white-space: nowrap;
    }
    .actions {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }
    .btn-download {
      background: var(--yellow);
      color: var(--ink);
      font-weight: 700;
      font-size: 12px;
      padding: 7px 16px;
      border-radius: 999px;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: transform 0.15s, opacity 0.15s;
    }
    .btn-download:hover {
      transform: translateY(-1px);
      opacity: 0.95;
    }
    /* Reader Stage Container */
    .stage {
      position: relative;
      width: 100%;
      height: calc(100% - 56px);
      background: #0d0f17;
      overflow-y: auto;
      overflow-x: hidden;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px 16px 60px;
      scroll-behavior: smooth;
    }
    .pages-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
      width: 100%;
      max-width: 960px;
    }
    .page-wrapper {
      position: relative;
      background: #ffffff;
      border-radius: 8px;
      box-shadow: 0 20px 45px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.08);
      overflow: hidden;
      margin: 0 auto;
      transition: transform 0.2s ease;
    }
    .page-canvas {
      display: block;
      width: 100%;
      height: auto;
      pointer-events: none;
      user-select: none;
      -webkit-user-select: none;
    }
    /* Floating anti-leak watermark */
    .page-watermark {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 10;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      opacity: 0.08;
      transform: rotate(-25deg);
      font-size: 16px;
      font-family: monospace;
      color: #000000;
      white-space: nowrap;
      text-align: center;
      user-select: none;
      line-height: 4;
    }
    .page-num-tag {
      position: absolute;
      bottom: 8px;
      right: 12px;
      font-size: 10px;
      font-family: monospace;
      background: rgba(0, 0, 0, 0.5);
      color: #ffffff;
      padding: 2px 6px;
      border-radius: 4px;
      pointer-events: none;
      z-index: 12;
    }
    /* Loading Spinner */
    .loading-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 380px;
      gap: 16px;
      color: #94a3b8;
      font-size: 13px;
    }
    .spinner {
      width: 36px;
      height: 36px;
      border: 3px solid rgba(255, 252, 106, 0.2);
      border-top-color: var(--yellow);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    /* Toast notice */
    #security-toast {
      position: fixed;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%) translateY(100px);
      background: rgba(8, 19, 48, 0.95);
      color: var(--yellow);
      border: 1px solid rgba(255, 252, 106, 0.3);
      padding: 10px 20px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
      z-index: 100;
      transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s;
      opacity: 0;
      pointer-events: none;
    }
    #security-toast.show {
      transform: translateX(-50%) translateY(0);
      opacity: 1;
    }
  </style>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
</head>
<body oncontextmenu="return false;">
  <header class="header">
    <div class="brand">
      <span class="dot-glow"></span>
      <div class="meta">
        <h1 class="title">${documentTitle}</h1>
        <div class="subtitle">
          <span>${fileName} (${formatSize(fileSize)})</span>
          <span>&middot;</span>
          <span class="badge-pill badge-secure">Encrypted Link</span>
          ${!allowDownload ? '<span class="badge-pill badge-restricted">Protected &middot; View Only</span>' : ''}
        </div>
      </div>
    </div>

    <!-- Toolbar Controls -->
    <div class="toolbar-center">
      <button type="button" id="btn-prev" class="tool-btn" title="Previous Page (Arrow Up / PageUp)">
        &larr; Prev
      </button>
      <span class="page-indicator" id="page-num-display">
        Page <span id="current-page">1</span> / <span id="total-pages">--</span>
      </span>
      <button type="button" id="btn-next" class="tool-btn" title="Next Page (Arrow Down / PageDown)">
        Next &rarr;
      </button>
      <span style="opacity: 0.2; color: #fff; padding: 0 2px;">|</span>
      <button type="button" id="btn-zoom-out" class="tool-btn" title="Zoom Out (-)">
        &minus;
      </button>
      <span id="zoom-level-display" style="font-size: 10px; font-family: monospace; color: #94a3b8; min-width: 32px; text-align: center;">100%</span>
      <button type="button" id="btn-zoom-in" class="tool-btn" title="Zoom In (+)">
        +
      </button>
      <button type="button" id="btn-fit-width" class="tool-btn" title="Fit to Screen Width">
        Fit
      </button>
    </div>

    <div class="actions">
      ${
        allowDownload
          ? `<a href="/d/${viewToken}?download=1" class="btn-download" title="Download official PDF copy">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              <span>Download PDF</span>
            </a>`
          : `<span class="badge-pill badge-restricted" style="padding: 6px 12px; font-size: 11px;">
              Protected View-Only
            </span>`
      }
    </div>
  </header>

  <main class="stage" id="stage-container">
    <div id="loading-box" class="loading-box">
      <div class="spinner"></div>
      <div>Loading protected curriculum document...</div>
    </div>

    <div class="pages-container" id="pages-container"></div>
  </main>

  <div id="security-toast">Document protected · Right-click and downloading are restricted.</div>

  <script>
    (function() {
      var viewToken = "${viewToken}";
      var allowDl = ${allowDownload ? 'true' : 'false'};
      var recipient = "${recipientEmail || 'Candidate'}";
      var formattedDate = "${formattedDate}";

      var toast = document.getElementById('security-toast');
      var toastTimer = null;

      function showToast(msg) {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function() {
          toast.classList.remove('show');
        }, 2800);
      }

      // Security: Disable Right Click
      document.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        showToast('Document protected · Right-click is restricted.');
        return false;
      }, true);

      // Security: Block Keyboard Shortcuts (Ctrl+S, Ctrl+P, Ctrl+U, DevTools)
      window.addEventListener('keydown', function(e) {
        var key = e.key ? e.key.toLowerCase() : '';
        var isCtrlOrMeta = e.ctrlKey || e.metaKey;

        if (isCtrlOrMeta && key === 's') {
          e.preventDefault();
          showToast('Saving is restricted for this view-only document.');
          return false;
        }

        if (isCtrlOrMeta && key === 'p') {
          if (!allowDl) {
            e.preventDefault();
            showToast('Printing is restricted for this view-only document.');
            return false;
          }
        }

        if (isCtrlOrMeta && key === 'u') {
          e.preventDefault();
          return false;
        }

        if (e.key === 'F12' || (isCtrlOrMeta && e.shiftKey && key === 'i')) {
          e.preventDefault();
          return false;
        }
      }, true);

      // PDF.js Canvas Reader Initialization
      var pdfDoc = null;
      var totalPages = 0;
      var currentScale = 1.0;
      var pageElements = [];
      var pagesContainer = document.getElementById('pages-container');
      var loadingBox = document.getElementById('loading-box');
      var currentPageDisplay = document.getElementById('current-page');
      var totalPagesDisplay = document.getElementById('total-pages');
      var zoomLevelDisplay = document.getElementById('zoom-level-display');
      var stageContainer = document.getElementById('stage-container');

      if (window.pdfjsLib) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      }

      var rawPdfUrl = '/d/' + viewToken + '?raw=1&t=' + Date.now();

      function updateZoomLabel() {
        if (zoomLevelDisplay) {
          zoomLevelDisplay.textContent = Math.round(currentScale * 100) + '%';
        }
      }

      function renderPage(pageNum, container) {
        return pdfDoc.getPage(pageNum).then(function(page) {
          var viewport = page.getViewport({ scale: currentScale * (window.devicePixelRatio || 1) });
          var displayViewport = page.getViewport({ scale: currentScale });

          var wrapper = document.createElement('div');
          wrapper.className = 'page-wrapper';
          wrapper.id = 'page-wrapper-' + pageNum;
          wrapper.style.width = displayViewport.width + 'px';
          wrapper.style.height = displayViewport.height + 'px';

          var canvas = document.createElement('canvas');
          canvas.className = 'page-canvas';
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          canvas.style.width = displayViewport.width + 'px';
          canvas.style.height = displayViewport.height + 'px';

          var ctx = canvas.getContext('2d', { alpha: false });
          var renderContext = {
            canvasContext: ctx,
            viewport: viewport
          };

          var watermark = document.createElement('div');
          watermark.className = 'page-watermark';
          watermark.setAttribute('aria-hidden', 'true');
          watermark.textContent = recipient + ' · Studio Incubator · Confidential Preview · ' + formattedDate;

          var numTag = document.createElement('div');
          numTag.className = 'page-num-tag';
          numTag.textContent = 'Page ' + pageNum;

          wrapper.appendChild(canvas);
          wrapper.appendChild(watermark);
          wrapper.appendChild(numTag);
          container.appendChild(wrapper);

          pageElements[pageNum - 1] = wrapper;

          return page.render(renderContext).promise;
        });
      }

      function renderAllPages() {
        pagesContainer.innerHTML = '';
        pageElements = [];
        updateZoomLabel();

        var chain = Promise.resolve();
        for (var i = 1; i <= totalPages; i++) {
          (function(p) {
            chain = chain.then(function() {
              return renderPage(p, pagesContainer);
            });
          })(i);
        }
        return chain;
      }

      function loadDocument() {
        if (!window.pdfjsLib) {
          // Fallback if CDN blocked
          loadingBox.innerHTML = '<div style="color: #f87171;">Failed to load PDF library. Please refresh or contact admissions.</div>';
          return;
        }

        var loadingTask = pdfjsLib.getDocument({
          url: rawPdfUrl,
          withCredentials: false
        });

        loadingTask.promise.then(function(doc) {
          pdfDoc = doc;
          totalPages = doc.numPages;
          if (totalPagesDisplay) totalPagesDisplay.textContent = String(totalPages);
          if (loadingBox) loadingBox.style.display = 'none';

          // Auto-calculate initial scale based on stage container width
          var availableWidth = Math.min(stageContainer.clientWidth - 48, 860);
          doc.getPage(1).then(function(firstPage) {
            var nativeWidth = firstPage.getViewport({ scale: 1.0 }).width;
            if (nativeWidth > 0 && availableWidth > 0) {
              currentScale = Math.min(1.2, Math.max(0.65, availableWidth / nativeWidth));
            }
            renderAllPages();
          });
        }).catch(function(err) {
          console.error('[DocumentReader] Error loading PDF:', err);
          if (loadingBox) {
            loadingBox.innerHTML = '<div style="color: #f87171; text-align: center;">Unable to load document in secure viewer.<br/><span style="font-size: 11px; opacity: 0.8;">' + (err.message || 'Error fetching document') + '</span></div>';
          }
        });
      }

      // Scroll Position Tracker to update current page indicator
      if (stageContainer) {
        stageContainer.addEventListener('scroll', function() {
          var scrollTop = stageContainer.scrollTop + 120;
          for (var i = 0; i < pageElements.length; i++) {
            var el = pageElements[i];
            if (el && el.offsetTop <= scrollTop && (el.offsetTop + el.offsetHeight) > scrollTop) {
              if (currentPageDisplay) currentPageDisplay.textContent = String(i + 1);
              break;
            }
          }
        }, { passive: true });
      }

      // Button Handlers
      document.getElementById('btn-prev').addEventListener('click', function() {
        var current = parseInt(currentPageDisplay.textContent || '1', 10);
        if (current > 1) {
          var target = pageElements[current - 2];
          if (target) target.scrollIntoView({ behavior: 'smooth' });
        }
      });

      document.getElementById('btn-next').addEventListener('click', function() {
        var current = parseInt(currentPageDisplay.textContent || '1', 10);
        if (current < totalPages) {
          var target = pageElements[current];
          if (target) target.scrollIntoView({ behavior: 'smooth' });
        }
      });

      document.getElementById('btn-zoom-in').addEventListener('click', function() {
        if (currentScale < 2.0) {
          currentScale = Math.min(2.0, currentScale + 0.15);
          renderAllPages();
        }
      });

      document.getElementById('btn-zoom-out').addEventListener('click', function() {
        if (currentScale > 0.5) {
          currentScale = Math.max(0.5, currentScale - 0.15);
          renderAllPages();
        }
      });

      document.getElementById('btn-fit-width').addEventListener('click', function() {
        if (!pdfDoc) return;
        pdfDoc.getPage(1).then(function(page) {
          var nativeWidth = page.getViewport({ scale: 1.0 }).width;
          var availableWidth = Math.min(stageContainer.clientWidth - 48, 920);
          currentScale = Math.max(0.6, availableWidth / nativeWidth);
          renderAllPages();
        });
      });

      // Start loading
      loadDocument();
    })();
  </script>
</body>
</html>`
}
