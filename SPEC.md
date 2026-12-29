# SPEC.md — Section-Based Case Studies CMS (`/admin/case-studies`)

## Goal
Provide a 100% dynamic, database-backed, section-based Case Studies CMS managed from `/admin/case-studies` and `/admin/case-studies/[id]`, rendering live at `/case-study/[slug]` and `/case-study/preview/[uuid]`.

## Scope & Non-Goals
- **In scope:**
  - Database-backed case studies with ordered, toggleable `sections` (`jsonb`), categories, and SEO metadata.
  - Declarative Frontend Section Registry (`src/components/case-study/sections/catalog.ts`) so new React section components can be registered in code and immediately edited in Admin.
  - Admin list (`/admin/case-studies`) with **+ New Case Study** modal, starter presets, category manager, quick metadata drawer, duplicate, and soft-delete.
  - Dedicated Admin Section Composer (`/admin/case-studies/[id]`) with add/remove/reorder/visibility-toggle, auto-generated inspector forms, Media Library pickers, and SEO tab.
  - Dynamic public route `/case-study/[slug]` (published only) and secret draft preview `/case-study/preview/[uuid]` (`noindex`).
  - Full SEO Studio (`/admin/seo/pages`) & `/case-study-sitemap.xml` integration with bidirectional SEO sync.
- **Explicit non-goals:**
  - Do **not** modify `/work` or `<OurWorkSection>` (current `/work` is NOT case studies).
  - Do **not** use filesystem folder scanning (`prototype/page.tsx` removed).

## Data Contracts
- `CaseStudySectionInstance`: `{ id: string; type: string; adminLabel?: string; isVisible: boolean; data: Record<string, unknown> }`
- `custom_case_studies`: `id`, `uuid` (unique), `slug` (unique), `route_path`, `title`, `client_name`, `excerpt`, `primary_category_slug`, `cover_image`, `cover_image_alt`, `hover_image`, `work_type`, `year`, `deliverables`, `sections` (`jsonb`), `meta_title`, `meta_description`, `og_image`, `canonical_url`, `published_at`, `status` (`'draft' | 'published' | 'archived'`), `is_featured`, `display_order`, `exists_in_fs`, `last_synced_at`, `created_at`, `updated_at`, `deleted_at`

## Acceptance Criteria
- `AC-1`: `ensureCaseStudySchema()` idempotently adds `sections`, `meta_title`, `meta_description`, `og_image`, `canonical_url`, and `published_at`.
- `AC-2`: Admin can create a new case study from `/admin/case-studies` with a starter preset and open `/admin/case-studies/[id]`.
- `AC-3`: Admin can add sections from the catalog, toggle visibility (`isVisible`), reorder sections, duplicate/remove sections, and edit content/media/SEO.
- `AC-4`: `/case-study/[slug]` renders only `published` case studies (404 otherwise) with full SEO metadata.
- `AC-5`: `/case-study/preview/[uuid]` renders any status with `noindex, nofollow` and an Admin preview bar.
- `AC-6`: SEO Studio (`/admin/seo/pages`) and `/case-study-sitemap.xml` discover DB case studies and sync SEO fields bidirectionally.
- `AC-7`: `/work` and `<OurWorkSection>` remain untouched.
- `AC-8`: `npx next typegen && npx tsc --noEmit` passes with zero errors; new files stay modular and under 600 lines.
