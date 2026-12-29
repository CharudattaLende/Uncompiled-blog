"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function CoverImageField({ initialPath = "" }: { initialPath?: string }) {
  const [path, setPath] = useState(initialPath);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(file?: File) {
    setError("");
    if (!file) return;
    if (!new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]).has(file.type)) {
      setError("Choose a JPG, PNG, WebP or AVIF image."); return;
    }
    if (file.size > 10 * 1024 * 1024) { setError("Images must be 10 MB or smaller."); return; }
    setBusy(true);
    try {
      const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, "-");
      const objectPath = `covers/${crypto.randomUUID()}-${safeName}`;
      const { error: uploadError } = await createClient().storage.from("blog-media").upload(objectPath, file, { contentType: file.type, upsert: false });
      if (uploadError) throw uploadError;
      setPath(objectPath);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Upload failed.");
    } finally { setBusy(false); }
  }

  return <div>
    <input name="cover_image_path" type="hidden" value={path} />
    <label className="inline-flex cursor-pointer items-center border border-[var(--sand)] px-3 py-2 text-xs">{busy ? "Uploading…" : path ? "Replace image" : "Choose image"}<input accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" disabled={busy} onChange={(event) => upload(event.currentTarget.files?.[0])} type="file" /></label>
    {path && <p className="mt-2 break-all text-xs text-[var(--stone)]">Uploaded: {path.split("/").at(-1)}</p>}
    {error && <p className="mt-2 text-xs text-red-700" role="alert">{error}</p>}
  </div>;
}
