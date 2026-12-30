"use client";

import { useState } from "react";

export function JournalImage({src, alt, eager = false, fallback = "", className}: {
  src: string; alt: string; eager?: boolean; fallback?: string; className?: string;
}) {
  const [failed, setFailed] = useState("");
  const [loaded, setLoaded] = useState("");
  if (failed === src) return fallback ? <span className="cover-fallback">{fallback}</span> : null;
  // Supabase storage hosts vary by deployment.
  // eslint-disable-next-line @next/next/no-img-element
  return <img style={{visibility: loaded === src ? "visible" : "hidden"}} ref={node => {
    if (node?.complete) {
      if (node.naturalWidth > 1) setLoaded(src);
      else setFailed(src);
    }
  }} className={className} src={src} alt={alt} loading={eager ? "eager" : "lazy"}
    onError={() => setFailed(src)} onLoad={event => {
      if (event.currentTarget.naturalWidth <= 1) setFailed(src); else setLoaded(src);
    }} />;
}
