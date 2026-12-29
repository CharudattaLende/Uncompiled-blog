# Uncompiled project architecture

This page describes the production system at a high level: who uses it, which parts handle requests, where content lives, and how owner access is enforced.

## System map

```mermaid
flowchart TB
    subgraph People[People]
        Reader[Reader]
        Owner[Charudatta · owner]
    end

    subgraph Delivery[Source and delivery]
        Repo[GitHub · Uncompiled · main]
        Deploy[Vercel Hobby deployment]
        Repo -->|push to main| Deploy
    end

    subgraph App[Next.js App Router · TypeScript]
        PublicRoutes[Public routes<br/>Home · Writing · Categories · Post<br/>Search · Books · Journeys · About · Now]
        PrivateRoutes[Private routes<br/>Dashboard · Posts · Categories · Settings]
        Middleware[Session and owner route guard]
        Actions[Server actions<br/>Validate and save owner changes]
        Tiptap[Tiptap post editor]
        SiteSEO[Metadata · sitemap · robots]
        Deploy --> PublicRoutes
        Deploy --> PrivateRoutes
        Deploy --> Middleware
        Deploy --> Actions
        Deploy --> SiteSEO
        Tiptap --> PrivateRoutes
        PrivateRoutes --> Middleware
        PrivateRoutes --> Actions
    end

    subgraph Backend[Supabase]
        SupaAuth[Auth<br/>email and password]
        OwnerTable[(site_owners<br/>single linked account)]
        Policies[RLS policies<br/>owner check and public reads]
        Posts[(posts<br/>draft · published · archived<br/>Tiptap JSON · SEO · featured media)]
        Categories[(categories<br/>name · slug · description · order)]
        Settings[(site_settings<br/>profile and preferences)]
        Storage[(blog-media bucket<br/>cover images)]
        SupaAuth --> OwnerTable
        OwnerTable --> Policies
        Policies --> Posts
        Policies --> Categories
        Policies --> Settings
        Policies --> Storage
    end

    Reader --> PublicRoutes
    Owner --> SupaAuth
    SupaAuth -->|signed-in session cookie| Middleware
    PublicRoutes -->|published content and categories| Policies
    PublicRoutes -->|public image URLs| Storage
    Actions -->|owner-checked mutations| Policies
    Tiptap -->|document JSON| Posts
    Actions -->|upload, update, delete| Storage
```

## Request and content flows

### A reader opens the journal

1. The request reaches the Next.js public route on Vercel.
2. A server-rendered page reads published posts, categories, or settings from Supabase.
3. Supabase Row Level Security allows public reads that the site needs and excludes drafts from anonymous readers.
4. Cover-image URLs are served from the public `blog-media` bucket.

### The owner publishes a post

1. The owner signs in through Supabase Auth with the existing owner account.
2. The session is checked by the application before private admin routes and actions are available.
3. The owner edits content in Tiptap. The document is stored as JSON in `posts.content` with its title, slug, excerpt, category, status, and SEO fields.
4. Supabase RLS checks the signed-in user against `site_owners` for writes. The owner can save a draft, publish it, unpublish or archive it, and manage categories and settings.
5. Public pages query published data, so a content publish does not need a GitHub commit or a Vercel build.

### A code change reaches production

1. A commit is pushed to the GitHub `main` branch.
2. The linked Vercel project builds the Next.js application and promotes a successful production build.
3. Vercel serves the public site and private admin application at the project's default `vercel.app` address.

## Access boundaries

| Resource | Public access | Owner access |
| --- | --- | --- |
| Published posts and categories | Read | Read and manage |
| Draft and archived posts | No read | Read and manage |
| Profile and site settings | Readable settings used by public pages | Read and manage |
| Cover images | Read | Upload, update, and delete |
| Admin dashboard | No access | Authenticated owner only |

The app has no public registration flow. `site_owners` holds the one account allowed to manage content. Database and Storage policies remain the enforcement layer even when an action is initiated by an admin page.

## Data model

- **`site_owners`**: the single owner user ID linked to Supabase Auth.
- **`posts`**: title, unique slug, excerpt, Tiptap JSON, status, category, featured flag, cover-image path and alt text, SEO fields, and timestamps.
- **`categories`**: journal section name, slug, description, sort order, and timestamps.
- **`site_settings`**: owner-managed JSON settings for profile and public-site details.
- **`blog-media`**: Supabase Storage bucket for cover images, with public reads and owner-only writes.

The initial schema, search function, starter categories, and access policies are in [`../supabase/migrations/20261229210000_initial_schema.sql`](../supabase/migrations/20261229210000_initial_schema.sql).

## Source map

```text
src/app/                  Public pages, admin routes, and metadata endpoints
src/app/admin/            Dashboard, post management, categories, settings
src/components/           Header, theme toggle, Tiptap editor, content UI
src/lib/supabase/         Supabase browser and server clients
middleware.ts             Session refresh and private route protection
supabase/migrations/      PostgreSQL schema, functions, and RLS policies
docs/                     Architecture and content backup notes
```
