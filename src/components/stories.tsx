"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  X,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import Link from "next/link";
import type { Update } from "@/lib/journal";
import { JournalImage } from "./journal-image";
function age(date: string, now: number) {
  const minutes = Math.max(0, Math.floor((now - Date.parse(date)) / 60000));
  return minutes < 1
    ? "Just now"
    : minutes < 60
      ? minutes + "m ago"
      : Math.floor(minutes / 60) + "h ago";
}
export function Stories({
  items,
  archive = false,
}: {
  items: Update[];
  archive?: boolean;
}) {
  const [now, setNow] = useState(0),
    [seen, mark] = useState<string[]>([]),
    [id, select] = useState(""),
    [paused, pause] = useState(false),
    [elapsed, tick] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null),
    start = useRef(0);
  const live = items.filter((t) => !now || Date.parse(t.expires_at!) > now);
  const index = live.findIndex((t) => t.id === id),
    story = live[index];
  const active = story?.id;
  function open(key: string) {
    tick(0);
    pause(false);
    select(key);
  }
  function move(step: number) {
    open(live[index + step]?.id || "");
  }
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function refresh() {
      clearTimeout(timer);
      const time = Date.now();
      setNow(time);
      const waits = items
        .map((t) => Date.parse(t.expires_at!) - time)
        .filter((n) => n > 0);
      timer = setTimeout(refresh, Math.min(30000, ...waits));
      if (document.hidden) pause(true);
    }
    refresh();
    try {
      mark(
        items
          .filter((t) => localStorage.getItem("seen:" + t.id))
          .map((t) => t.id),
      );
    } catch {}
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [items]);
  useEffect(() => {
    if (!active) {
      dialog.current?.close();
      return;
    }
    const viewer = dialog.current;
    viewer?.showModal();
    mark((old) => (old.includes(active) ? old : [...old, active]));
    try {
      localStorage.setItem("seen:" + active, "1");
    } catch {}
    return () => {
      viewer?.close();
    };
  }, [active]);
  useEffect(() => {
    if (!active || paused) return;
    const timer = setInterval(() => tick((t) => t + 100), 100);
    return () => clearInterval(timer);
  }, [active, paused]);
  const next = live[index + 1]?.id || "";
  useEffect(() => {
    if (elapsed >= 9000) {
      tick(0);
      select(next);
    }
  }, [elapsed, next]);
  if (!live.length)
    return archive ? (
      <p className="empty">No active stories right now.</p>
    ) : null;
  return (
    <section className="stories">
      {!archive && (
        <div className="section-head">
          <h2>Stories</h2>
          <Link href="/stories">
            View all <ArrowUpRight size={15} />
          </Link>
        </div>
      )}
      <div className="rail">
        {live.map((t) => (
          <button
            key={t.id}
            onClick={() => open(t.id)}
            aria-label={
              (seen.includes(t.id) ? "Viewed" : "New") + " story " + t.content
            }
          >
            <span className={seen.includes(t.id) ? "ring-seen" : "ring-new"}>
              {t.image ? (
                <JournalImage
                  src={t.image}
                  alt={t.media_alt || ""}
                  fallback={t.content.slice(0, 18) || "Story"}
                />
              ) : (
                t.content.slice(0, 22)
              )}
            </span>
            <time dateTime={t.published_at}>
              {now ? age(t.published_at, now) : "…"}
            </time>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="viewer"
        aria-label="Story viewer"
        onCancel={() => open("")}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft" && index > 0) move(-1);
        }}
      >
        {story && (
          <div className="stage">
            <div className="progress">
              {live.map((t, i) => (
                <progress
                  key={t.id}
                  max={9000}
                  value={i < index ? 9000 : i === index ? elapsed : 0}
                />
              ))}
            </div>
            <div className="controls">
              <strong>Charudatta</strong>
              <time>{age(story.published_at, now)}</time>
              <button
                aria-label={paused ? "Resume" : "Pause"}
                onClick={() => pause(!paused)}
              >
                {paused ? <Play /> : <Pause />}
              </button>
              <button aria-label="Close" onClick={() => open("")}>
                <X />
              </button>
            </div>
            <div
              className="slide"
              onTouchStart={(e) => {
                start.current = e.touches[0].clientX;
              }}
              onTouchEnd={(e) => {
                const dx = e.changedTouches[0].clientX - start.current;
                if (dx < -55) move(1);
                if (dx > 55 && index > 0) move(-1);
              }}
            >
              {story.image && (
                <JournalImage
                  eager
                  key={story.id}
                  src={story.image}
                  alt={story.media_alt || ""}
                  fallback="Image unavailable"
                />
              )}
              {story.content && <p>{story.content}</p>}
            </div>
            <div className="controls">
              <button
                aria-label="Previous story"
                disabled={!index}
                onClick={() => move(-1)}
              >
                <ChevronLeft />
              </button>
              {index + 1} / {live.length}
              <button aria-label="Next story" onClick={() => move(1)}>
                <ChevronRight />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
