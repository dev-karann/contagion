import { permanentRedirect } from 'next/navigation'

interface PageProps {
  params: Promise<{ slug: string }>
}

/**
 * 301 Permanent Redirect Handler:
 * Preserves 100% of SEO PageRank, backlinks, and existing traffic by permanently forwarding
 * any inbound request from legacy /blog/:slug to the canonical /post/:slug route.
 */
export default async function BlogPostLegacyRedirectPage({ params }: PageProps) {
  const { slug } = await params
  permanentRedirect(`/post/${slug}`)
}
