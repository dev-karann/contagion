'use client'

import React, { useEffect, useId, useMemo, useState } from 'react'
import { sanitizeCustomHtml } from '@/lib/security/sanitizeCustomHtml'

interface CustomHtmlSectionProps {
  html: string
  interactive?: boolean
}

export const CustomHtmlSection: React.FC<CustomHtmlSectionProps> = ({
  html,
  interactive = true,
}) => {
  const frameId = useId()
  const [height, setHeight] = useState<number>(220)

  const safeHtml = useMemo(() => sanitizeCustomHtml(html), [html])

  const srcDoc = useMemo(() => {
    const safeId = JSON.stringify(frameId)
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    :root {
      --bg: #f4f4f4;
      --ink: #132855;
      --yellow: #fffc6a;
      --fg: #132855;
      --fg-2: #4d5670;
      --fg-3: #5a6178;
      --dim: #7f8699;
      --line-2: #e2e4ea;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: transparent;
      overflow-x: hidden;
    }
  </style>
</head>
<body>
  <div id="__cs_root">${safeHtml}</div>
  <script>
    (function() {
      var id = ${safeId};
      function postHeight() {
        var root = document.getElementById('__cs_root');
        var h = Math.max(
          root ? root.scrollHeight : 0,
          document.body ? document.body.scrollHeight : 0
        );
        if (h > 0 && window.parent) {
          window.parent.postMessage({ type: 'cs-html-height', id: id, height: h }, '*');
        }
      }
      if (typeof ResizeObserver !== 'undefined') {
        var ro = new ResizeObserver(postHeight);
        ro.observe(document.body);
      }
      window.addEventListener('load', function() {
        postHeight();
        setTimeout(postHeight, 150);
        setTimeout(postHeight, 500);
      });
      setTimeout(postHeight, 50);
    })();
  </script>
</body>
</html>`
  }, [safeHtml, frameId])

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (
        e.data &&
        e.data.type === 'cs-html-height' &&
        e.data.id === frameId &&
        typeof e.data.height === 'number' &&
        e.data.height > 0
      ) {
        setHeight(Math.min(Math.max(Math.ceil(e.data.height), 40), 12000))
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [frameId])

  if (!html) return null

  return (
    <div className="w-full relative">
      <iframe
        title="Custom HTML Section"
        srcDoc={srcDoc}
        scrolling="no"
        sandbox="allow-scripts"
        style={{ height: `${height}px` }}
        className={`w-full border-0 block bg-transparent ${
          interactive ? '' : 'pointer-events-none'
        }`}
      />
    </div>
  )
}

export default CustomHtmlSection
