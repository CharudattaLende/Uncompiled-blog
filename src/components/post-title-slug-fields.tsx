"use client";

import { useState } from "react";

function makeSlug(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function PostTitleSlugFields({ initialTitle = "", initialSlug = "" }: { initialTitle?: string; initialSlug?: string }) {
  const [title, setTitle] = useState(initialTitle);
  const [slug, setSlug] = useState(initialSlug);
  const [slugEdited, setSlugEdited] = useState(Boolean(initialSlug));

  return <>
    <label className="block text-sm">Post title<input className="mt-2 w-full border border-[var(--sand)] bg-[var(--paper)] px-4 py-3 font-serif text-2xl outline-none focus:border-[var(--olive)]" value={title} onChange={(event) => {
      const nextTitle = event.currentTarget.value;
      setTitle(nextTitle);
      if (!slugEdited) setSlug(makeSlug(nextTitle));
    }} maxLength={180} name="title" placeholder="A title worth keeping" required /></label>
    <label className="block text-sm">Slug<input className="mt-2 w-full border border-[var(--sand)] bg-[var(--paper)] px-3 py-3 font-mono text-sm outline-none focus:border-[var(--olive)]" value={slug} onChange={(event) => {
      setSlugEdited(true);
      setSlug(makeSlug(event.currentTarget.value));
    }} maxLength={180} name="slug" pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="a-title-worth-keeping" required /><span className="mt-1 block text-xs text-[var(--stone)]">Generated from the title; you can edit it.</span></label>
  </>;
}
