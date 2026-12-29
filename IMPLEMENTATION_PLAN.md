# Uncompiled implementation plan

## Product shape

- Public editorial journal: homepage, writing archive, category pages, post detail pages, search, reading shelf, photo/journey section, About, and Now.
- Private `/admin` area: single-owner sign-in, dashboard, create/edit/draft/publish/unpublish posts, categories, featured media, site settings, and SEO fields.
- Post content is managed through Tiptap and saved to Supabase. Publishing updates the public site without a code deployment.
- Responsive layouts and persistent light/dark theme support.

## Delivery stages

1. **Implemented.** Match the supplied admin reference and available public reference material. The public site uses a shared identity mark for Charudatta Lende, expressive editorial typography, a warm paper / forest / clay palette, responsive layouts, and persistent light/dark themes.
2. **Implemented.** Build public pages and reusable content components with starter copy and clear empty states while waiting for the owner's final writing.
3. **Implemented.** Build the private admin interface, Tiptap authoring form, post lifecycle controls, category management, featured media, site settings, and SEO fields.
4. **Implemented and connected.** Apply the Supabase migration, configure Auth and Storage access policies, and link the single owner. The app has no sign-up page; public sign-ups are disabled in Supabase Auth settings.
5. **Implemented.** Add server-side validation, accessible form labels, metadata, dynamic sitemap and robots routes, and manual content backup instructions.
6. **Production deployed.** `npm run build` succeeds. The code is in the private GitHub repository `CharudattaLende/Uncompiled`, connected to Vercel Hobby, and deployed at `https://uncompiled-five.vercel.app/`. The homepage and admin login route were verified in production. A local post save previously failed while the sandbox blocked outbound Supabase traffic (`EACCES`); CRUD should be confirmed from the deployed owner dashboard when the owner is ready to publish.
7. **Visual refinement and project documentation.** Add the personal header identity, tune the light/dark palette and editorial styling, and keep the GitHub README visitor-facing with a full-project architecture diagram. Detailed system and access flows live in `docs/architecture.md`.

## Reference status

- `references/admin-ui.webp` is the attached admin-panel screenshot and is available for implementation.
- `references/public-ui.svg` contains the featured-story title snippet only. The full public homepage reference is described in the prior project conversation; its original complete screenshot was not available as a local attachment in this workspace.
- The initial Supabase schema and row-level access policies are in `supabase/migrations/20261229210000_initial_schema.sql`.

## Core data model (implemented in the initial migration)

- `site_settings`: owner-managed profile, bio, links, and homepage preferences.
- `categories`: stable slug, display name, description, ordering.
- `posts`: title, slug, excerpt, Tiptap JSON, optional rendered HTML, status, category, cover image path, SEO title/description, featured flag, publication and update timestamps.
- `media`: Storage object path, alt text, dimensions, and timestamps.
- Reading shelf and Now sections currently use page content; dedicated CRUD tables are not implemented.

## Access and security

- No public sign-up. Only the configured owner can access admin routes and write data.
- Enforce ownership in Supabase Row Level Security, not only in the UI.
- Anonymous users can select published posts and public content only.
- Keep service-role credentials server-only; never store secrets in Git.
- Validate slugs, editor content, upload type/size, and form input on the server.

## Cost constraints

- Use free tiers and open-source libraries only; no paid APIs, add-ons, email service, custom domain, or analytics dependency.
- Keep images optimized and respect Supabase and Vercel free-tier quotas. Free tiers and availability can change; this plan cannot guarantee zero cost forever if limits or vendor terms change.
- The site is deployed on Vercel Hobby at its default `vercel.app` address. No paid APIs, add-ons, custom domain, or purchasing are part of the setup.

## Decisions still needed during implementation

- Final About/Now content and social links; these are editable in the admin settings page.
- Reading notes and journeys use the `Reading & Discoveries` and `Life Beyond Code` categories, with dedicated public archive pages.
- Exact public reference image fidelity is limited because the complete public screenshot was not available locally; the provided admin screenshot and public title treatment were used.
- Reconfirm post creation, editing, and publishing through the deployed dashboard when ready to manage the first real post.
