# SPEC.md — Dedicated Case Studies Manager (`/admin/case-studies`)

## Goal
Provide a dedicated admin menu (`/admin/case-studies`) to manage portfolio metadata (categories, images, excerpt, client, work type, ordering, visibility) for **hardcoded** Next.js case study pages located under `src/app/(frontend)/case-study/<slug>/page.tsx`.

## Scope & Non-Goals
- **In scope:**
  - Database tables for case study metadata and many-to-many category assignment.
  - Auto-sync from `scanFilesystemRoutes()` (`category === 'case_study'`), flagging removed folders without destroying metadata.
  - Admin UI under **Content & Editorial → Case Studies** (`/admin/case-studies`) with `Case Studies` and `Categories` tabs.
  - Edit slide-over drawer reusing `Drawer`, `MediaPickerModal`, `MultiSelectCombobox`, and `CustomSelect`.
  - Quick link from each row/drawer to `/admin/seo/pages` for SEO/AEO/Schema editing.
  - Reusable read-only query helpers (`src/lib/case-studies/queries.ts`) for any future listing/index page.
- **Explicit non-goals:**
  - Do **not** modify `/work` or `<OurWorkSection>` (current `/work` is NOT case studies).
  - Do **not** add a dynamic `/case-study/[slug]` page renderer right now; pages remain hardcoded `page.tsx` files.
  - Do **not** mix portfolio fields into `custom_page_metadata` / `EditPageSeoDrawer.tsx`.

## Data Contracts
- `custom_case_study_categories`: `id`, `slug` (unique), `name`, `description`, `display_order`, `created_at`, `updated_at`, `deleted_at`
- `custom_case_studies`: `id`, `uuid` (unique), `slug` (unique), `route_path`, `title`, `client_name`, `excerpt`, `primary_category_slug`, `cover_image`, `cover_image_alt`, `hover_image`, `work_type` (`'commissioned' | 'concept'`), `year`, `deliverables` (`jsonb string[]`), `status` (`'draft' | 'published' | 'archived'`), `is_featured`, `display_order`, `exists_in_fs`, `last_synced_at`, `created_at`, `updated_at`, `deleted_at`
- `custom_case_study_category_map`: composite PK `(case_study_id, category_id)` with `ON DELETE CASCADE`

## Acceptance Criteria
- `AC-1`: `ensureCaseStudySchema()` creates tables idempotently and seeds initial discipline categories without overwriting existing data.
- `AC-2`: Opening `/admin/case-studies` or clicking **Sync Routes** discovers every hardcoded `/case-study/<slug>/page.tsx` via `scanFilesystemRoutes()`, inserts new slugs as `draft`, preserves edited metadata, and marks missing folders with `exists_in_fs = false`.
- `AC-3`: Admin can create, edit, and delete categories in the **Categories** tab (with live assigned counts).
- `AC-4`: Admin can assign **multiple categories**, a primary category, cover/hover images (via Media Library picker), excerpt, client, year, work type, deliverables, featured flag, display order, and status in the edit drawer.
- `AC-5`: All admin write actions require an authenticated admin session (`getAdminSession()`).
- `AC-6`: `/work` and `<OurWorkSection>` remain untouched.
- `AC-7`: `npx tsc --noEmit` passes with zero errors; new files stay modular and well under 600 lines.
