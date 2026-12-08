"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import styles from "./Header.module.css";
import { prepareIndex, queryTerms, searchArticles, normalizeText } from "@/lib/search";

const MAX_RESULTS = 8;
const LISTBOX_ID = "site-search-results";
const PANEL_ID = "site-search-panel";

// Shared by every opening of the search, so the index is downloaded only once.
let indexPromise = null;
function loadIndex() {
  if (!indexPromise) {
    indexPromise = fetch("/search-index.json")
      .then((res) => {
        if (!res.ok) throw new Error(`Search index: ${res.status}`);
        return res.json();
      })
      .then(prepareIndex)
      .catch((error) => {
        indexPromise = null; // allow a retry
        throw error;
      });
  }
  return indexPromise;
}

/** Marks the typed words inside a headline. */
function Highlight({ text, terms }) {
  if (!terms.length) return text;
  const pattern = new RegExp(`(${terms.join("|")})`, "gi"); // terms are only a-z and 0-9
  return text.split(pattern).map((part, i) =>
    i % 2 ? (
      <mark key={i} className="bg-blue-100 text-inherit">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export default function HeaderSearch({ open, onOpenChange }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef(null);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const restoreFocus = useRef(false);
  const router = useRouter();
  const pathname = usePathname();

  const matches = useMemo(() => (index ? searchArticles(index, query) : []), [index, query]);
  const results = matches.slice(0, MAX_RESULTS);
  const terms = queryTerms(query);
  const showDropdown = normalizeText(query).length >= 2;

  const load = useCallback(() => {
    setFailed(false);
    loadIndex().then(setIndex, () => setFailed(true));
  }, []);

  const close = useCallback(
    (returnFocus = false) => {
      restoreFocus.current = returnFocus;
      onOpenChange(false);
      setQuery("");
      setActive(-1);
    },
    [onOpenChange]
  );

  const openSearch = () => {
    onOpenChange(true);
    load();
  };

  // Restore focus only after the desktop trigger is visible again.
  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    } else if (restoreFocus.current) {
      restoreFocus.current = false;
      triggerRef.current?.focus();
    }
  }, [open]);

  // Close after moving to another page (e.g. a nav link or the back button).
  useEffect(() => {
    close();
  }, [pathname, close]);

  // Close on a click or tap outside the search.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, close]);

  // Keep the keyboard-selected suggestion in view.
  useEffect(() => {
    if (active >= 0) {
      // Scroll the result list, not the page behind it.
      const option = document.getElementById(`${LISTBOX_ID}-${active}`);
      const list = document.getElementById(LISTBOX_ID);
      if (option && list) {
        const optionRect = option.getBoundingClientRect();
        const listRect = list.getBoundingClientRect();
        if (optionRect.top < listRect.top) list.scrollTop -= listRect.top - optionRect.top;
        if (optionRect.bottom > listRect.bottom) list.scrollTop += optionRect.bottom - listRect.bottom;
      }
    }
  }, [active]);

  const onKeyDown = (event) => {
    if (!open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (
      event.target === inputRef.current &&
      (event.key === "ArrowDown" || event.key === "ArrowUp") && results.length
    ) {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i < 0 && step < 0 ? results.length - 1 : (i + step + results.length) % results.length));
    }
  };

  // Enter opens the selected suggestion, or the best match.
  const onSubmit = (event) => {
    event.preventDefault();
    const target = results[active] || results[0];
    if (!target) return;
    close();
    router.push(`/${target.category}/${target.slug}`);
  };

  return (
    <div ref={rootRef} className={styles.searchControl} data-open={open} onKeyDown={onKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        onClick={open ? () => close(true) : openSearch}
        onPointerEnter={() => loadIndex().catch(() => {})}
        aria-label={open ? "Close search" : "Search articles"}
        aria-expanded={open}
        aria-controls={open ? PANEL_ID : undefined}
        className={`${styles.searchTrigger} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1565c0]`}
      >
        {open ? <X size={20} aria-hidden="true" /> : <Search size={20} aria-hidden="true" />}
      </button>

      {/* Desktop: expand left from the icon. Small screens: anchor a popover beneath it. */}
      {open && (
        <div id={PANEL_ID} role="search" className={styles.searchPanel}>
          <form onSubmit={onSubmit} className={styles.searchForm}>
            <Search size={18} aria-hidden="true" className={styles.searchGlyph} />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(-1);
              }}
              placeholder="Search articles"
              aria-label="Search articles"
              role="combobox"
              aria-expanded={showDropdown}
              aria-controls={showDropdown ? LISTBOX_ID : undefined}
              aria-autocomplete="list"
              aria-activedescendant={active >= 0 ? `${LISTBOX_ID}-${active}` : undefined}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
              maxLength={100}
              className={styles.searchInput}
            />
            <button
              type="button"
              onClick={() => close(true)}
              aria-label="Close search"
              className={`${styles.searchClose} focus-visible:outline-2 focus-visible:outline-[#1565c0]`}
            >
              <X size={17} aria-hidden="true" />
            </button>
          </form>

          {showDropdown && (
            <div className={styles.searchResults}>
              <ul
                id={LISTBOX_ID}
                role="listbox"
                aria-label="Suggested articles"
                className={`m-0 list-none overflow-y-auto overscroll-contain p-0 ${styles.resultList}`}
              >
                {results.map((item, i) => (
                  <li
                    key={item.slug}
                    id={`${LISTBOX_ID}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    onMouseEnter={() => setActive(i)}
                    className={`border-b border-gray-100 last:border-0 ${i === active ? "bg-gray-100" : ""}`}
                  >
                    <Link
                      href={`/${item.category}/${item.slug}`}
                      onClick={() => close()}
                      tabIndex={-1}
                      prefetch={false}
                      className="flex items-start gap-3 p-3"
                    >
                      <span className="relative h-14 w-20 flex-shrink-0 overflow-hidden bg-gray-100">
                        {item.image && <Image src={item.image} alt="" fill sizes="80px" className="object-cover" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 text-[14px] font-bold leading-snug text-gray-900">
                          <Highlight text={item.title} terms={terms} />
                        </span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
                          <span
                            className={`${item.categoryColor || "bg-[#2196f3]"} px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white`}
                          >
                            {item.categoryLabel}
                          </span>
                          <span>{item.date}</span>
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div role="status" className="text-[12px] text-gray-600">
                {failed ? (
                  <p className="p-4">
                    Search couldn’t load.{" "}
                    <button type="button" onClick={load} className="font-bold text-[#1565c0] underline">
                      Try again
                    </button>
                  </p>
                ) : !index ? (
                  <p className="p-4">Loading articles…</p>
                ) : !matches.length ? (
                  <p className="p-4">
                    No articles match “{query.trim()}”. Try a name, company or topic.
                  </p>
                ) : (
                  <p className="border-t border-gray-200 bg-gray-50 px-3 py-2">
                    {matches.length > results.length
                      ? `Showing ${results.length} of ${matches.length} matches. Add a word to narrow them.`
                      : `${matches.length} ${matches.length === 1 ? "match" : "matches"}`}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
