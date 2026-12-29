# Uncompiled implementation plan

## Product shape

- Public editorial journal: homepage, writing archive, category pages, post detail pages, search, reading shelf, photo/journey section, About, and Now.
- Private `/admin` area: single-owner sign-in, dashboard, create/edit/draft/publish/unpublish posts, categories, featured media, site settings, and SEO fields.
- Post content is managed through Tiptap and saved to Supabase. Publishing updates the public site without a code deployment.
- Responsive layouts and persistent light/dark theme support.

## Delivery stages

1. **Implemented.** Confirm visual details against the supplied admin reference and available public reference material; establish shared typography, colors, spacing, responsive layouts, and theme switching.
2. **Implemented.** Build public pages and reusable content components with starter copy and clear empty states while waiting for the owner's final writing.
3. **Implemented.** Build the private admin interface, Tiptap authoring form, post lifecycle controls, category management, featured media, site settings, and SEO fields.
4. **Implemented locally and connected to the project.** Apply the Supabase migration, configure Auth and Storage access policies, and link the single owner. The app has no sign-up page; disable public sign-ups in Supabase Auth settings before launch.
5. **Implemented.** Add server-side validation, accessible form labels, metadata, dynamic sitemap and robots routes, and manual content backup instructions.
6. **Build verified.** `npm run build` succeeds. The local development server is running. A save attempt failed because the sandbox blocked outbound Supabase traffic (`EACCES`); the server was restarted with Supabase network access. Reconfirm a post save when returning to the publishing flow. GitHub and Vercel remain unconnected pending the owner's repository and deployment choices.

## Reference status

- `references/admin-ui.webp` is the attached admin-panel screenshot and is available for implementation.
- `references/public-ui.svg` contains the featured-story title snippet only. The full public homepage reference is described in the prior project conversation; its original complete screenshot was not available as a local attachment in this workspace.
- The initial Supabase schema and row-level access policies are in `supabase/migrations/20261229210000_initial_schema.sql`.

## Core data model (to finalize in migrations)

- `profiles` or site settings: owner-managed name, bio, links, and homepage preferences.
- `categories`: stable slug, display name, description, ordering.
- `posts`: title, slug, excerpt, Tiptap JSON, optional rendered HTML, status, category, cover image path, SEO title/description, featured flag, publication and update timestamps.
- `media`: Storage object path, alt text, dimensions, and timestamps.
- Optional `reading_items` and `now_sections` managed from admin settings.

## Access and security

- No public sign-up. Only the configured owner can access admin routes and write data.
- Enforce ownership in Supabase Row Level Security, not only in the UI.
- Anonymous users can select published posts and public content only.
- Keep service-role credentials server-only; never store secrets in Git.
- Validate slugs, editor content, upload type/size, and form input on the server.

## Cost constraints

- Use free tiers and open-source libraries only; no paid APIs, add-ons, email service, custom domain, or analytics dependency.
- Keep images optimized and respect Supabase and Vercel free-tier quotas. Free tiers and availability can change; this plan cannot guarantee zero cost forever if limits or vendor terms change.
- No deployment, account creation, or purchasing is part of local initialization.

## Decisions still needed during implementation

- Final About/Now content and social links; these are editable in the admin settings page.
- Reading notes and journeys use the `Reading & Discoveries` and `Life Beyond Code` categories, with dedicated public archive pages.
- Exact public reference image fidelity is limited because the complete public screenshot was not available locally; the provided admin screenshot and public title treatment were used.
- GitHub repository name and visibility, chosen when the remote is created.
- Vercel project connection and deployment, only after the owner approves.
