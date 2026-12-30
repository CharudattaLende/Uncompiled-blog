"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import { createClient } from "@/lib/supabase/client";

const emptyDocument = { type: "doc", content: [{ type: "paragraph" }] };

export function PostEditor({
  initialContent,
}: {
  initialContent?: Record<string, unknown>;
}) {
  const imageInput = useRef<HTMLInputElement>(null);
  const [imageBusy, setImageBusy] = useState(false);
  const [imageError, setImageError] = useState("");
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ link: false, underline: false }),
      Underline,
      Image.configure({ allowBase64: false }),
      Link.configure({ openOnClick: false, autolink: true }),
      Placeholder.configure({
        placeholder: "Begin with the thought you want to keep…",
      }),
    ],
    content: initialContent ?? emptyDocument,
    editorProps: {
      attributes: {
        class:
          "prose prose-stone min-h-[22rem] max-w-none px-5 py-4 text-[var(--ink)] outline-none focus:outline-none",
        "aria-label": "Post body",
      },
    },
  });

  useEffect(() => {
    if (!editor) return;
    const form = editor.view.dom.closest("form");
    const field = form?.querySelector("[name=content]") as
      HTMLInputElement | null | undefined;
    const sync = () => {
      if (field) field.value = JSON.stringify(editor.getJSON());
    };
    sync();
    editor.on("update", sync);
    return () => {
      editor.off("update", sync);
    };
  }, [editor]);

  if (!editor)
    return (
      <div
        className="min-h-[22rem] animate-pulse bg-[var(--card)]"
        aria-label="Loading editor"
      />
    );

  async function insertImage(file?: File) {
    setImageError("");
    if (!file) return;
    if (
      !new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]).has(
        file.type,
      ) ||
      file.size > 10 * 1024 * 1024
    ) {
      setImageError("Choose a JPG, PNG, WebP or AVIF image under 10 MB.");
      return;
    }
    setImageBusy(true);
    try {
      const path = `inline/${crypto.randomUUID()}-${file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, "-")}`;
      const client = createClient();
      const { error } = await client.storage
        .from("blog-media")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (error) throw error;
      const { data } = client.storage.from("blog-media").getPublicUrl(path);
      if (!editor) return;
      editor
        .chain()
        .focus()
        .setImage({ src: data.publicUrl, alt: file.name })
        .run();
    } catch (cause) {
      setImageError(
        cause instanceof Error ? cause.message : "Image upload failed.",
      );
    } finally {
      setImageBusy(false);
      if (imageInput.current) imageInput.current.value = "";
    }
  }

  function setLink() {
    if (!editor) return;
    const current = editor.getAttributes("link").href as string | undefined;
    const href = window.prompt(
      "Paste a link (https://…)",
      current ?? "https://",
    );
    if (href === null) return;
    if (!href.trim()) editor.chain().focus().unsetLink().run();
    else
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: href.trim() })
        .run();
  }

  const actions = [
    [
      "Bold",
      () => editor.chain().focus().toggleBold().run(),
      editor.isActive("bold"),
    ],
    [
      "Italic",
      () => editor.chain().focus().toggleItalic().run(),
      editor.isActive("italic"),
    ],
    [
      "Underline",
      () => editor.chain().focus().toggleUnderline().run(),
      editor.isActive("underline"),
    ],
    [
      "H2",
      () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      editor.isActive("heading", { level: 2 }),
    ],
    [
      "H3",
      () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
      editor.isActive("heading", { level: 3 }),
    ],
    [
      "Code block",
      () => editor.chain().focus().toggleCodeBlock().run(),
      editor.isActive("codeBlock"),
    ],
    [
      "Quote",
      () => editor.chain().focus().toggleBlockquote().run(),
      editor.isActive("blockquote"),
    ],
    [
      "• List",
      () => editor.chain().focus().toggleBulletList().run(),
      editor.isActive("bulletList"),
    ],
    [
      "1. List",
      () => editor.chain().focus().toggleOrderedList().run(),
      editor.isActive("orderedList"),
    ],
  ] as const;

  return (
    <div className="overflow-hidden border border-[var(--sand)] bg-[var(--paper)]">
      <div
        aria-label="Text formatting"
        className="flex flex-wrap gap-1 border-b border-[var(--sand)] p-2"
        role="toolbar"
      >
        {actions.map(([label, run, active]) => (
          <button
            aria-pressed={active}
            className={`px-2.5 py-2 text-xs hover:bg-[var(--card)] ${active ? "bg-[var(--card)] text-[var(--olive)]" : ""}`}
            key={label}
            onClick={run}
            type="button"
          >
            {label}
          </button>
        ))}
        <button
          className="px-2.5 py-2 text-xs hover:bg-[var(--card)]"
          onClick={setLink}
          type="button"
        >
          Link
        </button>
        <button
          className="px-2.5 py-2 text-xs hover:bg-[var(--card)] disabled:opacity-60"
          disabled={imageBusy}
          onClick={() => imageInput.current?.click()}
          type="button"
        >
          {imageBusy ? "Uploading…" : "Image"}
        </button>
        <input
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="sr-only"
          onChange={(event) => insertImage(event.currentTarget.files?.[0])}
          ref={imageInput}
          type="file"
        />
        <button
          className="px-2.5 py-2 text-xs hover:bg-[var(--card)]"
          onClick={() => editor.chain().focus().undo().run()}
          type="button"
        >
          Undo
        </button>
        <button
          className="px-2.5 py-2 text-xs hover:bg-[var(--card)]"
          onClick={() => editor.chain().focus().redo().run()}
          type="button"
        >
          Redo
        </button>
      </div>
      {imageError && (
        <p
          className="border-b border-[var(--sand)] px-3 py-2 text-xs text-red-700"
          role="alert"
        >
          {imageError}
        </p>
      )}
      <EditorContent editor={editor} />
    </div>
  );
}
