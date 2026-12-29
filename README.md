# uncompiled.

### A personal journal by **Charudatta Lende**

> *“A life is a draft. Keep learning, keep revising, keep going.”*
>
> Notes from an unfinished mind and an unfolding journey.

Uncompiled is my corner of the internet: writing, engineering notes, books, photographs, and little things worth remembering. The public journal is paired with a private publishing desk for its one owner.

**Visit the journal → [uncompiled-five.vercel.app](https://uncompiled-five.vercel.app/)**

---

## The idea

The name is a reminder that people are always in progress. Warm paper tones, forest green, a small clay accent, expressive serif headlines, and the **CL** mark give the journal a recognizable voice. Light and dark themes are available.

## Inside the journal

- **Writing:** essays, engineering diaries, research notes, short thoughts, reading notes, and life beyond code.
- **Reading shelf:** books and ideas that stayed with me.
- **Journeys:** photographs and experiences.
- **About and Now:** who I am and what I’m focused on lately.
- **Private publishing desk:** owner-managed drafts, publishing, categories, images, profile details, and post metadata.

## How the project works

```mermaid
flowchart TB
    Visitor[Public visitor] --> PublicPages[Public journal pages]
    Owner[Charudatta · site owner] --> AdminPages[Private publishing desk]

    subgraph Hosting[Application and hosting]
        GitHub[GitHub · main branch] -->|build and deploy| Vercel[Vercel Hobby]
        Vercel --> NextApp[Next.js App Router · TypeScript]
        NextApp --> PublicPages
        NextApp --> AdminPages
        NextApp --> SEO[Metadata · sitemap · robots]
        Editor[Tiptap editor] --> AdminPages
    end

    subgraph Supabase[Supabase]
        Auth[Auth · owner session]
        DB[(PostgreSQL · Row Level Security)]
        Media[(Storage · blog-media)]
        Owners[site_owners · one allowed owner]
    end

    Owner --> Auth
    Auth -->|session cookie| AdminPages
    AdminPages -->|owner checks| Owners
    PublicPages -->|read published content| DB
    AdminPages -->|save drafts · publish · settings| DB
    Editor -->|Tiptap JSON| DB
    AdminPages -->|owner-only upload and edits| Media
    PublicPages -->|read cover images| Media
    Owners -. RLS policy check .-> DB
```

Public pages read published posts and categories from PostgreSQL. The owner signs in through Supabase Auth; the app checks the owner session, and PostgreSQL Row Level Security enforces who can read or change each record. The `blog-media` bucket serves cover images publicly while restricting uploads and edits to the owner. Publishing a post updates the journal data without requiring a code change.

For the fuller component map, data lifecycle, and access rules, see [Project architecture](./docs/architecture.md).

## Technology

Next.js App Router · TypeScript · Tailwind CSS · Supabase PostgreSQL, Auth, and Storage · Tiptap · GitHub · Vercel Hobby

The site uses the default Vercel address and does not depend on a paid API or custom domain.

---

*Built to hold the things I’m still figuring out.*
