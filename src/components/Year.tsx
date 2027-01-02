'use client';

import { useEffect, useState } from 'react';

/** This year. The page is built once and read for long after, so the browser has the last word. */
export function Year() {
  const [year, setYear] = useState(() => new Date().getFullYear());
  useEffect(() => setYear(new Date().getFullYear()), []);
  return <span suppressHydrationWarning>{year}</span>;
}
