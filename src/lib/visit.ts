const SCROLL = 'sailorlabs:scroll';
/** Enough for a long way back. */
const MOST = 60;
let kept: Map<string, number> | null = null;

/** What this tab remembers for as long as it stays open. Storage can be refused, and then it lasts until the next full load. */
function places() {
  if (kept) return kept;
  let found: unknown = null;
  try {
    found = JSON.parse(sessionStorage.getItem(SCROLL) ?? 'null');
  } catch {
    // Nothing kept, then.
  }
  const pairs = Array.isArray(found) ? found.filter((pair): pair is [string, number] => Array.isArray(pair) && typeof pair[0] === 'string' && Number.isFinite(pair[1])) : [];
  return (kept = new Map(pairs));
}

/** Remembers how far down a page was, under its `entryKey()`. */
export function keepScroll(key: string, y: number) {
  const all = places();
  // Taken out first, so that the one left alone the longest is the first to be forgotten.
  all.delete(key);
  all.set(key, Math.round(y));
  while (all.size > MOST) all.delete(all.keys().next().value!);
  try {
    sessionStorage.setItem(SCROLL, JSON.stringify([...all]));
  } catch {
    // It's still in memory.
  }
}

/** How far down it was, or null if this step of the history hasn't been seen before. */
export const keptScroll = (key: string) => places().get(key) ?? null;

/** Names this step of the browser's history, so the same page visited twice keeps two places. Older browsers go by the address. */
export function entryKey() {
  const { navigation } = window as { navigation?: { currentEntry?: { key?: string } | null } };
  return navigation?.currentEntry?.key || location.pathname;
}
