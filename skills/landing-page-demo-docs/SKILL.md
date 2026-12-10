---
name: landing-page-demo-docs
description: >-
  Use for documentation-area work in the DatoCMS landing page demo starter:
  documentation home, documentation pages, docs tree structure, docs sidebar,
  featured docs pages, docs home footer text, docs page Structured Text
  rendering, docs metadata, and /docs routes. Handles Documentation Home,
  Documentation Page, app/[locale]/(docs-layout)/**, components/docs/**, and
  the docs-specific Structured Text node rules. Do not use for regular marketing
  page sections, shared header/footer/layout, blog/pricing/testimonial/changelog
  content records, new non-docs routes, or generic DatoCMS schema work.
---

# Landing Page Demo Docs

Use this for the documentation surface in the landing page starter. Docs are a separate route group with a docs home singleton, tree records, sidebar rendering, and Structured Text rules.

## Prerequisites

Before schema or content operations:

- Confirm the shared DatoCMS `agent-skills` plugin is available. If it is missing, ask whether the user already has it installed; if not, request installation before continuing.
- Expect the DatoCMS MCP to be installed and running. If live schema or content facts are needed and MCP is unavailable, pause and ask the user to install or start it.
- Inspect live schema/content through MCP before assuming API keys, localized fields, validators, singleton records, or tree structure.

## Existing docs structure

- Docs home singleton: `documentation_home`.
- Docs page tree type: `documentation_page`.
- Docs home route: `app/[locale]/(docs-layout)/docs/`.
- Docs page route: `app/[locale]/(docs-layout)/docs/[slug]/`.
- Docs shell query and sidebar: `app/[locale]/(docs-layout)/meta.ts`.
- Docs chrome: `components/docs/DocsShell/index.tsx` (`'use client'`), the top bar and the sticky sidebar rail from `lg`; the mobile drawer is `DocsDrawer.tsx` next to it. `app/[locale]/(docs-layout)/Content.tsx` renders the logo and the sidebar tree and passes them in as nodes (never functions).
- Sidebar renderer: `components/docs/DocumentationSidebarItem.tsx`.
- Featured docs cards: `components/docs/FeaturedDocumentationPages/**`. The "On this page" rail of a docs page is `components/ui/TableOfContents`.
- Structured Text: the site-wide renderer is `components/datocms/DatoStructuredText`. The docs page `Content.tsx` adds the heading rule; the quote and code rules come from `longFormNodeRules` in `components/datocms/DatoStructuredText/longFormNodeRules.tsx`, shared with posts, legal and changelog pages. Long-form text is styled by `.prose` in `styles/prose.css`.
- Long-form styles that utilities and primitives can't express go in `styles/prose.css`; the styling rules in the `landing-page-demo-sections` skill apply here too.
- Interface copy that has no CMS field ("On this page", "Back to site", "Copy") comes from `uiString(locale, key)` in `@/lib/i18n/uiStrings` (rules in `landing-page-demo-sections`).

## Common workflows

### Add or edit docs pages

1. Confirm the request is docs-specific, not a regular marketing page or blog post.
2. Inspect `documentation_page` fields and the existing tree through MCP.
3. Create or update the docs page through the shared DatoCMS skills or MCP.
4. Set parent/child placement when the user asks for sidebar hierarchy.
5. Preserve existing slugs unless the user explicitly requests a URL change.
6. Publish the record if the docs page should be public.
7. Verify `/docs/[slug]`, metadata, and sidebar active state.

### Change docs home

1. Inspect the `documentation_home` singleton through MCP.
2. Update title, subtitle, footer text, or featured pages (`featured_pages`) as requested. The docs home's `logo` field is not rendered.
3. Keep featured pages linked to valid `documentation_page` records.
4. Publish the singleton if the change should be public.
5. Verify `/docs` and featured docs cards.

### Change docs rendering

1. Inspect the existing docs content shape and route component before changing rendering.
2. Update `DatoStructuredText` usage or docs-specific node rules only for the requested behavior.
3. Preserve headings, paragraphs, lists, quotes, code blocks, and sidebar behavior.
4. Query types are inferred by gql.tada; run `npm run generate-schema` only after DatoCMS schema changes.
5. Verify a docs page with representative Structured Text.

## Guardrails

- Regular page sections belong to `landing-page-demo-sections`.
- Shared header, footer, navigation, notification, logo, social links, and accent color belong to `landing-page-demo-layout`.
- Posts, authors, tags, testimonials, pricing tiers, changelog entries, and legal pages belong to `landing-page-demo-content-records`.
- New non-docs routes, preview links, and SEO-analysis mapping belong to `landing-page-demo-routing-preview`.
- Do not flatten the docs tree unless the user explicitly asks for a structure change.

## Acceptance criteria

- Docs home renders correctly.
- Docs sidebar reflects the record tree.
- Docs page routes resolve by slug.
- Structured Text still handles headings, paragraphs, lists, quotes, and code blocks.
- Featured docs cards link to valid docs pages.
- Metadata, `npm run lint` (including `gql.tada check`), and build pass after code changes.
