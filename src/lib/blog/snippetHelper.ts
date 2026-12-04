import { type ContentBlock } from '@/db/schema'

/**
 * Returns the exact shortcode snippet used for inserting a block into Markdown
 */
export function getSnippetForBlock(block: ContentBlock): string {
  if (block.blockMode === 'global_synced') {
    return `[[block:${block.slug}]]`
  }

  const p = (block.props as Record<string, any>) || {}

  if (block.componentType === 'custom_html' || block.componentType === 'html') {
    return `[[block:html]]\n${block.contentBody || '<div class="p-5 rounded-2xl bg-white border border-slate-200">\n  <h4 class="font-bold text-ink">Custom Component</h4>\n</div>'}\n[[/block]]`
  }

  if (block.componentType === 'quote' || block.componentType === 'testimonial') {
    return `[[block:quote authorName="${p.authorName || ''}" authorRole="${p.authorRole || ''}" company="${p.company || ''}"${p.avatarSrc ? ` avatarSrc="${p.avatarSrc}"` : ''}]]\n${block.contentBody || 'Add testimonial or pull quote text here...'}\n[[/block]]`
  }

  if (block.componentType === 'stat' || block.componentType === 'metric') {
    return `[[block:stat value="${p.value || '₹2,000'}" label="${p.label || 'Tuition Credit'}" variant="${p.variant || 'white'}"${p.trendBadge ? ` trendBadge="${p.trendBadge}"` : ''}]]\n${block.contentBody || p.subtext || 'Supporting note...'}\n[[/block]]`
  }

  if (block.componentType === 'notice' || block.componentType === 'alert') {
    return `[[block:notice variant="${p.variant || 'tip'}" title="${p.title || 'Important Notice'}"]]\n${block.contentBody || 'Add advisory message text here...'}\n[[/block]]`
  }

  if (block.componentType === 'video' || block.componentType === 'media') {
    return `[[block:video videoUrl="${p.videoUrl || ''}" title="${p.title || ''}"${p.caption ? ` caption="${p.caption}"` : ''}]]\n[[/block]]`
  }

  if (block.componentType === 'takeaways') {
    return `[[block:takeaways title="${p.title || 'Key takeaways'}"]]\n${
      block.contentBody ||
      '- Agentic AI is given a goal and acts; a chatbot mostly answers.\n- Goal, tools, memory, steps and hand-offs make something an agent.\n- Designing an agent is designing trust: what it may do, when it asks, how it recovers.\n- You don\'t need to code to design or prototype one.'
    }\n[[/block]]`
  }

  return `[[block:callout variant="${p.variant || 'white'}" overline="${p.overline || ''}" title="${p.title || block.name}" ctaText="${p.ctaText || 'Learn more'}" ctaHref="${p.ctaHref || '/'}"${p.imageSrc ? ` imageSrc="${p.imageSrc}"` : ''}]]\n${block.contentBody || 'Supporting description...'}\n[[/block]]`
}
