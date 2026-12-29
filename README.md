# uncompiled.

### A personal journal by **Charudatta Lende**

> *“A life is a draft. Keep learning, keep revising, keep going.”*
>
> Notes from an unfinished mind and an unfolding journey.

Uncompiled is my corner of the internet: a home for writing, engineering notes, books, photographs, and the little things I want to remember. It pairs a public editorial journal with a private, single-owner publishing desk.

**Live journal:** [uncompiled-five.vercel.app](https://uncompiled-five.vercel.app/) · **Admin:** `/admin/login` · **Status:** live on Vercel Hobby

---

## The idea

The name is a reminder that people are always in progress. The visual language follows that idea: warm paper tones, forest green, a small clay accent, expressive serif headlines, and a compact **CL** mark beside my name. Light and dark themes are both supported.

## What it includes

- Public home, writing archive, categories, post pages, search, books, journeys, About, and Now.
- Owner-only dashboard for drafts, publishing, categories, cover images, profile settings, and SEO fields.
- Tiptap rich-text authoring backed by Supabase PostgreSQL and Storage.
- Responsive layouts and a saved light/dark theme preference.
- Metadata, sitemap, robots rules, and database row-level security.

## Architecture

```mermaid
flowchart LR
    Reader[Reader] --> Vercel[Next.js on Vercel Hobby]
    Owner[Charudatta · owner] -->|sign in| Auth[Supabase Auth]
    Vercel -->|published content| DB[(Supabase PostgreSQL)]
    Auth -->|owner session| Vercel
    Vercel -->|owner writes · RLS checked| DB
    Vercel -->|public cover images| Storage[(Supabase Storage)]
    GitHub[Private GitHub repository] -->|main branch deploys| Vercel
```

The app uses the Supabase publishable key in the browser and relies on Row Level Security for access control. The single owner is registered in Supabase Auth and linked through `public.site_owners`. Anonymous visitors can read published content and public media; only the linked owner can change content. There is no public sign-up route.

### Main data

| Table or service | Purpose |
| --- | --- |
| `posts` | Draft, published, and archived writing; Tiptap JSON, featured image, category, and SEO fields |
| `categories` | Ordered journal sections and descriptions |
| `site_settings` | Owner-edited profile, About content, and site preferences |
| `site_owners` | The one allowed publishing account |
| `blog-media` Storage bucket | Publicly readable cover images; owner-only uploads and edits |

The schema and policies live in [`supabase/migrations`](./supabase/migrations). Keep any service-role key out of the browser and out of Git.

## Run it locally

**You need:** Node.js, npm, and a Supabase project.

```bash
git clone https://github.com/CharudattaLende/Uncompiled.git
cd Uncompiled
npm install
```

Copy `.env.example` to `.env.local`, then fill in the Supabase project URL and publishable key:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Apply the SQL migration in `supabase/migrations` using the Supabase SQL editor. Create the owner in Supabase Auth and link that account to `public.site_owners` using its user UUID. Turn off **Allow new users to sign up** in Supabase Auth.

Start the site:

```bash
npm run dev
```

Open `http://localhost:3000`. The private dashboard is at `http://localhost:3000/admin/login`.

## Build and deploy

```bash
npm run build
```

The private GitHub repository is connected to Vercel Hobby. Production deploys from `main`; preview deploys can be created for other branches. Set the two Supabase environment variables in Vercel for Production and Preview. No paid API or custom domain is required.

## Project map

```text
src/app/                 Public pages, admin routes, metadata, sitemap
src/components/          Shared header, theme, post editor, content UI
src/lib/supabase/        Browser and server Supabase clients
supabase/migrations/     PostgreSQL schema, policies, starter categories
references/              Supplied public and admin UI references
docs/                    Content backup instructions
```

See [`IMPLEMENTATION_PLAN.md`](./IMPLEMENTATION_PLAN.md) for product scope and delivery notes. See [`docs/content-backups.md`](./docs/content-backups.md) for manual database and Storage backup guidance.

---

*Built to hold the things I’m still figuring out.*
