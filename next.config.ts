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
    'postcss',
    'tailwindcss',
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
        source: '/what-we-do/audience-and-brand-intelligence',
        destination: '/services/sentiment-intelligence',
        permanent: true,
      },
      {
        source: '/what-we-do/film-and-motion',
        destination: '/services/films-motion',
        permanent: true,
      },
      {
        source: '/what-we-do/growth-and-activation',
        destination: '/services/growth-activation',
        permanent: true,
      },
      {
        source: '/what-we-do/logos-and-wordmarks',
        destination: '/services/logos-wordmarks',
        permanent: true,
      },
      {
        source: '/what-we-do/naming-and-verbal-identity',
        destination: '/services/naming-verbal-identity',
        permanent: true,
      },
      {
        source: '/what-we-do/websites-and-digital',
        destination: '/services/web-digital',
        permanent: true,
      },
      {
        source: '/what-we-do/:path*',
        destination: '/services/:path*',
        permanent: true,
      },
      {
        source: '/ai-native/ai-ready-digital-experiences',
        destination: '/ai-native/ai-digital-experiences',
        permanent: true,
      },
      {
        source: '/solutions/automate-customer-engagement',
        destination: '/solutions/automate-engagement',
        permanent: true,
      },
      {
        source: '/solutions/build-a-digital-presence',
        destination: '/solutions/build-digital-presence',
        permanent: true,
      },
      {
        source: '/solutions/enter-a-new-market',
        destination: '/solutions/enter-new-market',
        permanent: true,
      },
      {
        source: '/solutions/expand-a-product-range',
        destination: '/solutions/expand-product-range',
        permanent: true,
      },
    ]
  },
}

export default nextConfig
