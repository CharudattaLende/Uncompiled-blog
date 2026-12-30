import { JournalImage } from "./journal-image";
import type { ReactNode } from "react";

type ContentNode = {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: { type?: string; attrs?: Record<string, unknown> }[];
  content?: ContentNode[];
};

function safeHref(value: unknown) {
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value, "https://local.invalid");
    return ["https:", "http:", "mailto:"].includes(url.protocol)
      ? value
      : undefined;
  } catch {
    return undefined;
  }
}

function renderText(node: ContentNode, key: string): ReactNode {
  let child: ReactNode = node.text ?? "";
  for (const mark of node.marks ?? []) {
    if (mark.type === "bold")
      child = <strong key={`${key}-bold`}>{child}</strong>;
    if (mark.type === "italic") child = <em key={`${key}-italic`}>{child}</em>;
    if (mark.type === "underline")
      child = <u key={`${key}-underline`}>{child}</u>;
    if (mark.type === "strike") child = <s key={`${key}-strike`}>{child}</s>;
    if (mark.type === "code") child = <code key={`${key}-code`}>{child}</code>;
    if (mark.type === "link") {
      const href = safeHref(mark.attrs?.href);
      if (href)
        child = (
          <a
            className="underline decoration-[var(--olive)] underline-offset-4"
            href={href}
            key={`${key}-link`}
            rel="noreferrer noopener"
            target="_blank"
          >
            {child}
          </a>
        );
    }
  }
  return child;
}

function renderNode(node: ContentNode, index: number): ReactNode {
  const key = `${node.type ?? "node"}-${index}`;
  const children = (node.content ?? []).map((child, childIndex) =>
    child.type === "text"
      ? renderText(child, `${key}-${childIndex}`)
      : renderNode(child, childIndex),
  );
  switch (node.type) {
    case "doc":
      return <>{children}</>;
    case "paragraph":
      return (
        <p className="my-6 leading-8" key={key}>
          {children}
        </p>
      );
    case "heading": {
      const level = Math.min(4, Math.max(2, Number(node.attrs?.level ?? 2)));
      if (level === 2)
        return (
          <h2 className="mb-4 mt-12 font-serif text-3xl" key={key}>
            {children}
          </h2>
        );
      if (level === 3)
        return (
          <h3 className="mb-3 mt-9 font-serif text-2xl" key={key}>
            {children}
          </h3>
        );
      return (
        <h4 className="mb-3 mt-7 font-serif text-xl" key={key}>
          {children}
        </h4>
      );
    }
    case "bulletList":
      return (
        <ul className="my-6 list-disc space-y-2 pl-6 leading-7" key={key}>
          {children}
        </ul>
      );
    case "orderedList":
      return (
        <ol className="my-6 list-decimal space-y-2 pl-6 leading-7" key={key}>
          {children}
        </ol>
      );
    case "listItem":
      return <li key={key}>{children}</li>;
    case "blockquote":
      return (
        <blockquote
          className="my-8 border-l-2 border-[var(--olive)] pl-5 font-serif text-xl italic text-[var(--stone)]"
          key={key}
        >
          {children}
        </blockquote>
      );
    case "codeBlock":
      return (
        <pre
          key={key}
          className="my-6 overflow-x-auto bg-[var(--card)] p-4 text-sm"
        >
          <code>{children}</code>
        </pre>
      );
    case "horizontalRule":
      return <hr className="my-10 border-[var(--sand)]" key={key} />;
    case "hardBreak":
      return <br key={key} />;
    case "image": {
      const src = safeHref(node.attrs?.src);
      if (!src) return null;
      const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : "";
      return (
        <figure className="my-8" key={key}>
          <JournalImage
            alt={alt}
            className="h-auto max-h-[42rem] w-full object-contain"
            src={src}
          />
          {alt && (
            <figcaption className="mt-2 text-center text-xs text-[var(--stone)]">
              {alt}
            </figcaption>
          )}
        </figure>
      );
    }
    default:
      return <>{children}</>;
  }
}

export function RichContent({ content }: { content: unknown }) {
  if (!content || typeof content !== "object") return null;
  return (
    <div className="break-words">{renderNode(content as ContentNode, 0)}</div>
  );
}
