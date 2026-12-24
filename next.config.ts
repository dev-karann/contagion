import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  output: 'standalone',
  experimental: {
    serverActions: {
      bodySizeLimit: '50mb',
    },
  },
  outputFileTracingIncludes: {
    '/**': ['./node_modules/sharp/**/*', './node_modules/@img/**/*'],
  },
  devIndicators: false,
  serverExternalPackages: [
    'drizzle-kit',
    'tsx',
    'sharp',
    'postgres',
    'pg',
    '@aws-sdk/client-s3',
    'bcryptjs',
  ],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
      },
    ],
    localPatterns: [
      {
        pathname: '/**',
      },
    ],
  },
  turbopack: {
    root: path.resolve(dirname),
  },
  async redirects() {
    return [
      {
        source: '/ai-product-design-agentic-ai',
        destination: '/ai-programme',
        permanent: true,
      },
      {
        source: '/blog-what-is-agentic-ai',
        destination: '/post/what-is-agentic-ai',
        permanent: true,
      },
      {
        source: '/blog/what-is-agentic-ai-for-designers',
        destination: '/post/what-is-agentic-ai',
        permanent: true,
      },
      {
        source: '/blog/:slug((?!preview).+)',
        destination: '/post/:slug',
        permanent: true,
      },
      {
        source: '/what-we-do',
        destination: '/services',
        permanent: true,
      },
      {
        source: '/what-we-do/:path*',
        destination: '/services/:path*',
        permanent: true,
      },
    ]
  },
}

export default nextConfig
