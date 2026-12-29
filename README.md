# Contagion

Official website and CMS platform for **Contagion** — Brand, Digital & AI-Native Creative Consultancy.
Built with Next.js 16 (App Router + React 19), Tailwind CSS, Drizzle ORM, PostgreSQL, and Cloudflare R2 object storage.

## Features
- **Public Site**: Home, Work & dynamic section-based Case Studies, Services, AI-Native, Solutions, Industries, Blog & Guides, and Inquiries.
- **Admin Management Console (`/admin`)**:
  - Dynamic Case Studies Section Composer & Revision History
  - Blog & Guides CMS with reusable blocks and Custom HTML Tailwind compilation
  - AI SEO Suite (global search engine visibility, schemas, redirects, sitemaps, `robots.txt`, `llms.txt`)
  - Cloudflare R2 media library & storage engine
  - Inbound lead management, forms, email templates & global variables
  - Admin team & site settings

## Quick Start - Local Setup

1. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start development server (Port 3022):
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3022](http://localhost:3022) in your browser.
