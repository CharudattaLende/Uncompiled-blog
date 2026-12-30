"use client";

import Image from "next/image";
import { useState } from "react";

export function JournalImage({
  src,
  alt,
  eager = false,
  fallback = "",
  className,
}: {
  src: string;
  alt: string;
  eager?: boolean;
  fallback?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState("");
  if (failed === src)
    return fallback ? <span className="cover-fallback">{fallback}</span> : null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const props = { src, alt, className, onError: () => setFailed(src) };
  if (
    base &&
    src.startsWith(
      base.replace(/\/$/, "") + "/storage/v1/object/public/blog-media/",
    )
  ) {
    return (
      <Image
        {...props}
        alt={alt}
        width={1440}
        height={960}
        sizes="(max-width: 740px) 100vw, 730px"
        priority={eager}
        style={{ height: className ? "auto" : undefined }}
      />
    );
  }
  // Signed media must never enter the permanent image optimization cache.
  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      {...props}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
