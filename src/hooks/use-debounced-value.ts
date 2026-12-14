"use client";

import { useEffect, useState } from "react";

/**
 * Delays a fast-changing value (search input) before it reaches the query
 * key, so typing does not fire a request per keystroke.
 */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
