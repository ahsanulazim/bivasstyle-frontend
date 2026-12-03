"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

/**
 * URL-synced pagination & filter state hook (Next.js App Router).
 * Keeps `page`, `limit`, and arbitrary filter params in the URL query string
 * so specific pages and filter views are deep-linkable and survive refresh.
 */
export const useUrlPagination = ({
  defaultLimit = 10,
  pageParam = "page",
  limitParam = "limit",
  maxLimit = 100,
} = {}) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawPage = parseInt(searchParams.get(pageParam) || "1", 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const rawLimit = parseInt(
    searchParams.get(limitParam) || String(defaultLimit),
    10,
  );
  const limit =
    Number.isFinite(rawLimit) && rawLimit > 0
      ? Math.min(rawLimit, maxLimit)
      : defaultLimit;

  const buildUrl = useCallback(
    (mutate) => {
      const params = new URLSearchParams(searchParams.toString());
      mutate(params);
      const qs = params.toString();
      return qs ? `${pathname}?${qs}` : pathname;
    },
    [pathname, searchParams],
  );

  const setPage = useCallback(
    (nextPage, { replace = false } = {}) => {
      const safePage = Math.max(1, parseInt(nextPage, 10) || 1);
      const url = buildUrl((params) => {
        if (safePage <= 1) params.delete(pageParam);
        else params.set(pageParam, String(safePage));
      });
      if (replace) router.replace(url, { scroll: false });
      else router.push(url, { scroll: false });
    },
    [buildUrl, pageParam, router],
  );

  const setLimit = useCallback(
    (nextLimit) => {
      const safeLimit = Math.min(
        Math.max(1, parseInt(nextLimit, 10) || defaultLimit),
        maxLimit,
      );
      const url = buildUrl((params) => {
        params.delete(pageParam);
        if (safeLimit === defaultLimit) params.delete(limitParam);
        else params.set(limitParam, String(safeLimit));
      });
      router.replace(url, { scroll: false });
    },
    [buildUrl, defaultLimit, limitParam, maxLimit, pageParam, router],
  );

  const setParams = useCallback(
    (updates = {}, { resetPage = true, replace = true } = {}) => {
      const url = buildUrl((params) => {
        Object.entries(updates).forEach(([key, value]) => {
          if (
            value === undefined ||
            value === null ||
            value === "" ||
            value === "all"
          ) {
            params.delete(key);
          } else {
            params.set(key, String(value));
          }
        });
        if (resetPage) {
          params.delete(pageParam);
        }
      });
      if (replace) router.replace(url, { scroll: false });
      else router.push(url, { scroll: false });
    },
    [buildUrl, pageParam, router],
  );

  const getParam = useCallback(
    (key, fallback = "") => searchParams.get(key) ?? fallback,
    [searchParams],
  );

  return {
    page,
    limit,
    searchParams,
    setPage,
    setLimit,
    setParams,
    getParam,
  };
};

/**
 * URL-synced debounced search input hook (React 19 safe — no synchronous setState in effects).
 * Keeps input responsive while typing, commits debounced value to URL, and automatically
 * mirrors external URL changes (e.g. Reset button or browser Back/Forward).
 */
export const useUrlSearch = (urlValue, onCommit, delay = 300) => {
  const [local, setLocal] = useState({ value: urlValue, base: urlValue });
  const value = local.base === urlValue ? local.value : urlValue;

  const setValue = useCallback(
    (nextValue) => {
      setLocal({ value: nextValue, base: urlValue });
    },
    [urlValue],
  );

  useEffect(() => {
    const trimmed = value.trim();
    if (trimmed === urlValue) return;
    const timer = setTimeout(() => {
      onCommit(trimmed);
    }, delay);
    return () => clearTimeout(timer);
  }, [value, urlValue, onCommit, delay]);

  const clear = useCallback(() => {
    setLocal({ value: "", base: urlValue });
    if (urlValue !== "") {
      onCommit("");
    }
  }, [urlValue, onCommit]);

  return { value, setValue, clear };
};

/**
 * Debounce a rapidly changing value (e.g. modal search input) before triggering server queries.
 */
export const useDebouncedValue = (value, delay = 300) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
};

/**
 * Automatically clamps out-of-range URL page numbers (e.g., visiting ?page=99 or
 * deleting the last item on the final page) back to the last valid page.
 */
export const useClampOutOfRangePage = ({
  page,
  totalPages,
  isPlaceholderData,
  isLoading,
  setPage,
}) => {
  useEffect(() => {
    if (isLoading || isPlaceholderData) return;
    if (typeof totalPages !== "number") return;
    if (totalPages > 0 && page > totalPages) {
      setPage(totalPages, { replace: true });
    } else if (totalPages === 0 && page > 1) {
      setPage(1, { replace: true });
    }
  }, [page, totalPages, isPlaceholderData, isLoading, setPage]);
};
