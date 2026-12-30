"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { createClient } from "@/lib/supabase/client";
import type { Update } from "@/lib/journal";
import { saveUpdate } from "./actions";
function Save({ busy }: { busy: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending || busy} className="save">
      {pending ? "Saving…" : busy ? "Uploading…" : "Save update"}
    </button>
  );
}
export function UpdateForm({
  story,
  item,
}: {
  story: boolean;
  item?: Update & { status: string };
}) {
  const [path, setPath] = useState(item?.media_path || item?.image_path || "");
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    if (
      !/^image\/(jpeg|png|webp|avif)$/.test(file.type) ||
      file.size > 10485760
    ) {
      setError("Choose a JPEG, PNG, WebP or AVIF up to 10 MB.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const name = crypto.randomUUID() + "." + file.type.split("/")[1];
      const { error } = await createClient()
        .storage.from("journal-updates")
        .upload(name, file);
      if (error) throw error;
      setPath(name);
    } catch {
      setError("Upload failed. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="update-form"
      action={saveUpdate}
      onSubmit={(e) => {
        if (busy) e.preventDefault();
      }}
    >
      <input
        hidden
        readOnly
        name="kind"
        value={story ? "stories" : "thoughts"}
      />
      <input hidden readOnly name="id" value={item?.id || ""} />
      <input hidden readOnly name="path" value={path} />
      <label>
        {story ? "Story text or caption" : "Thought"}
        <textarea
          required={!story || !path}
          defaultValue={item?.content}
          name="content"
          rows={5}
          maxLength={story ? 480 : 2000}
        />
      </label>
      {!story && (
        <>
          <label>
            Tags, comma separated
            <input name="tags" defaultValue={item?.tags?.join(", ")} />
          </label>
          <label>
            External link
            <input
              type="url"
              pattern="https?://.+"
              name="link"
              defaultValue={item?.external_link || ""}
            />
          </label>
        </>
      )}
      <label>
        {path ? "Replace image" : "Add image"}
        <input
          type="file"
          disabled={busy}
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={(e) => upload(e.target.files?.[0])}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      {path && (
        <>
          <button type="button" onClick={() => setPath("")}>
            Remove attached image
          </button>
          <label>
            Image description
            <input
              name="alt"
              maxLength={240}
              defaultValue={item?.media_alt || item?.image_alt || ""}
            />
          </label>
        </>
      )}
      <label>
        Status
        <select name="status" defaultValue={item?.status || "draft"}>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </label>
      {story && (
        <p>
          Visible for 24 hours from publication. Editing keeps the original
          expiry.
        </p>
      )}
      <Save busy={busy} />
    </form>
  );
}
