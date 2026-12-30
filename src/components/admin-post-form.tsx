import { upgraded } from "@/lib/journal";
import { PostEditor } from "@/components/post-editor";
import { CoverImageField } from "@/components/cover-image-field";
import { PostTitleSlugFields } from "@/components/post-title-slug-fields";
import { savePost } from "@/app/admin/posts/actions";

type Category = { id: string; name: string };
type Post = {
  tags?: string[];
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category_id: string | null;
  content: Record<string, unknown>;
  cover_image_path: string | null;
  cover_image_alt: string;
  seo_title: string;
  seo_description: string;
  featured: boolean;
  status: "draft" | "published" | "archived";
};

export async function AdminPostForm({
  categories,
  post,
}: {
  categories: Category[];
  post?: Post;
}) {
  return (
    <form
      action={savePost}
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]"
    >
      {post && <input name="id" type="hidden" value={post.id} />}
      <div className="space-y-6">
        <PostTitleSlugFields
          initialTitle={post?.title}
          initialSlug={post?.slug}
        />
        <label className="block text-sm">
          Short description
          <textarea
            className="mt-2 min-h-20 w-full border border-[var(--sand)] bg-[var(--paper)] px-3 py-3 outline-none focus:border-[var(--olive)]"
            defaultValue={post?.excerpt}
            maxLength={400}
            name="excerpt"
            placeholder="A short introduction for the archive and search results."
          />
        </label>
        {(await upgraded()) && (
          <label className="block text-sm">
            Tags, comma separated
            <input
              className="mt-2 block w-full border border-[var(--sand)] p-3"
              name="tags"
              defaultValue={post?.tags?.join(", ")}
            />
          </label>
        )}
        <div>
          <p className="mb-2 text-sm">Content</p>
          <input
            defaultValue={JSON.stringify(
              post?.content ?? {
                type: "doc",
                content: [{ type: "paragraph" }],
              },
            )}
            name="content"
            type="hidden"
          />
          <PostEditor initialContent={post?.content} />
        </div>
        <label className="block text-sm">
          Image description
          <input
            className="mt-2 w-full border border-[var(--sand)] bg-[var(--paper)] px-3 py-3 outline-none focus:border-[var(--olive)]"
            defaultValue={post?.cover_image_alt}
            maxLength={240}
            name="cover_image_alt"
            placeholder="Describe the image for readers using assistive technology"
          />
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm">
            SEO title
            <input
              className="mt-2 w-full border border-[var(--sand)] bg-[var(--paper)] px-3 py-3 outline-none focus:border-[var(--olive)]"
              defaultValue={post?.seo_title}
              maxLength={180}
              name="seo_title"
            />
          </label>
          <label className="block text-sm">
            SEO description
            <input
              className="mt-2 w-full border border-[var(--sand)] bg-[var(--paper)] px-3 py-3 outline-none focus:border-[var(--olive)]"
              defaultValue={post?.seo_description}
              maxLength={320}
              name="seo_description"
            />
          </label>
        </div>
      </div>
      <aside className="space-y-5 lg:sticky lg:top-5 lg:self-start">
        <section className="border border-[var(--sand)] bg-[var(--card)] p-5">
          <h2 className="font-serif text-xl">Publish settings</h2>
          <label className="mt-5 block text-xs text-[var(--stone)]">
            Category
            <select
              className="mt-2 w-full border border-[var(--sand)] bg-[var(--paper)] px-3 py-2.5 text-sm text-[var(--ink)]"
              defaultValue={post?.category_id ?? ""}
              name="category_id"
            >
              <option value="">Uncategorized</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="mt-4 block text-xs text-[var(--stone)]">
            Status
            <select
              className="mt-2 w-full border border-[var(--sand)] bg-[var(--paper)] px-3 py-2.5 text-sm text-[var(--ink)]"
              defaultValue={post?.status ?? "draft"}
              name="status"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </label>
          <label className="mt-4 flex items-center gap-2 text-sm">
            <input
              defaultChecked={post?.featured ?? false}
              name="featured"
              type="checkbox"
            />
            Feature on homepage
          </label>
          <button
            className="mt-5 w-full bg-[var(--olive)] px-4 py-3 text-sm text-white"
            type="submit"
          >
            Save post
          </button>
        </section>
        <section className="border border-[var(--sand)] bg-[var(--card)] p-5">
          <h2 className="font-serif text-xl">Featured image</h2>
          <div className="mt-4">
            <CoverImageField initialPath={post?.cover_image_path ?? ""} />
          </div>
        </section>
        <p className="text-xs leading-5 text-[var(--stone)]">
          Publishing makes this post visible to everyone. Drafts stay private to
          your owner account.
        </p>
      </aside>
    </form>
  );
}
