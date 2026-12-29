# Uncompiled

Uncompiled is a personal publishing website and private, single-owner content dashboard.

## Stack

- Next.js App Router and TypeScript
- Tailwind CSS
- Supabase PostgreSQL, Auth, and Storage
- Tiptap editor
- GitHub for source control
- Vercel Hobby for hosting when approved

## Design references

The admin dashboard reference is saved in `references/admin-ui.webp`. The saved public SVG is the small title treatment from the reference, not a full-page screenshot. The broader public page layout is recorded in `IMPLEMENTATION_PLAN.md` and the project conversation.

## Local setup

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` when Supabase is configured. Do not commit keys. Apply the SQL migrations in `supabase/migrations` before using `/admin`. The app prefers Supabase's publishable key and accepts the legacy anon key for compatibility. `NEXT_PUBLIC_SITE_URL` is optional; leave it unset for local development, or set it to the final HTTPS URL if you later configure hosting.

The owner user is created in Supabase Auth and linked to `public.site_owners`. Disable public sign-ups in Supabase Auth settings to keep the admin single-owner. The app intentionally has no sign-up route. For a fresh project, the owner can be linked from the Supabase SQL editor with:

```sql
insert into public.site_owners (user_id) values ('AUTH_USER_UUID');
```

## Git and GitHub

This directory is its own Git repository and is connected to the private [CharudattaLende/Uncompiled](https://github.com/CharudattaLende/Uncompiled) repository. Push future commits with `git push` and update local work with `git pull`.

## Project plan

See [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md).

## Content backup

Manual database and Storage export steps are in [docs/content-backups.md](./docs/content-backups.md). Drafts are private writing; keep exported files private.
