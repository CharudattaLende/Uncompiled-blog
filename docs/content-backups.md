# Content backups

Uncompiled stores writing and settings in Supabase and images in the `blog-media` Storage bucket. Keep a copy somewhere separate from the Supabase project before making large content changes.

## Export posts and settings

1. Open the Uncompiled project in the Supabase dashboard and choose **Table Editor**.
2. Export the `posts`, `categories`, and `site_settings` tables as CSV files.
3. Keep the files together in a dated folder. The post `content` column contains the Tiptap document as JSON and should be kept intact.

## Save uploaded images

1. Open **Storage → blog-media** in Supabase.
2. Download the images used by your posts and keep the folder paths as recorded in each post's `cover_image_path` and Tiptap image URLs.

## Restore notes

- Restore the database tables before uploading images so the post and category IDs can be checked.
- Do not import `site_owners` or `auth.users` from a content backup. Owner access is configured separately.
- Keep CSVs and downloaded media private. They contain unpublished drafts and personal writing.
- Export the tables again after a publishing session or any significant content edit.

The application does not run scheduled backups or use a paid backup service. These are manual exports to a location you control.
