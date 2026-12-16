"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // "/" jumps to the search box from anywhere on the page, unless the user
  // is already typing in a field.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      e.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const qs = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : "";
    router.push(`/browse${qs}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="group relative mx-auto flex w-full max-w-xl items-center rounded-full border border-border-strong bg-surface/80 p-1.5 shadow-lg backdrop-blur transition-[border-color,box-shadow] duration-200 focus-within:border-accent focus-within:shadow-glow"
    >
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        className="pointer-events-none ml-3.5 h-5 w-5 shrink-0 text-text-muted transition-colors group-focus-within:text-accent"
        aria-hidden
      >
        <circle cx="9" cy="9" r="5.75" />
        <path d="m13.5 13.5 3.5 3.5" />
      </svg>
      <label htmlFor="hero-search" className="sr-only">
        Search courses, professors, or topics
      </label>
      <input
        ref={inputRef}
        id="hero-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Course or professor"
        className="h-11 w-full min-w-0 !border-0 !bg-transparent px-3 text-base text-text !shadow-none placeholder:text-text-muted focus:!shadow-none sm:text-[0.95rem]"
      />
      <kbd
        aria-hidden
        className="font-num mr-2 hidden h-6 min-w-6 items-center justify-center rounded-md border border-border px-1.5 text-xs text-text-muted group-focus-within:hidden sm:inline-flex"
      >
        /
      </kbd>
      <button type="submit" className="btn btn-primary shrink-0">
        Search
      </button>
    </form>
  );
}
