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

Copy `.env.example` to `.env.local` when Supabase is configured. Do not commit keys. Apply the SQL migrations in `supabase/migrations` before using `/admin`. The app prefers Supabase's publishable key and accepts the legacy anon key for compatibility.

The first owner user must be created in Supabase Auth, public sign-ups disabled in Supabase Auth settings, then the owner's UUID inserted into `public.site_owners` from the Supabase SQL editor. The app intentionally has no sign-up route. Example bootstrap SQL after creating that Auth user:

```sql
insert into public.site_owners (user_id) values ('AUTH_USER_UUID');
```

## Git and GitHub

This directory is its own Git repository. After creating an empty GitHub repository, connect it with `git remote add origin <repository-url>`, then push with `git push -u origin main`. No remote has been configured yet.

## Project plan

See [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md).
