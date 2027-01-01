import { useEffect, useState } from 'react';

const STILL = 'sailorlabs:still';

/** The visitor's own choice, or null when they haven't made one. Private windows can refuse storage. */
export function chosen(what: string) {
  try {
    const kept = localStorage.getItem(what);
    return kept === null ? null : kept === 'true';
  } catch {
    return null;
  }
}

export function choose(what: string, on: boolean) {
  try {
    localStorage.setItem(what, String(on));
  } catch {
    // It still works for this visit.
  }
}

/** Whether nothing should move by itself: what the visitor chose last, or else what their system asks for. */
export function useStill() {
  const [still, setStill] = useState(false);

  useEffect(() => {
    const kept = chosen(STILL);
    if (kept !== null) return setStill(kept);
    const prefers = matchMedia('(prefers-reduced-motion: reduce)');
    const follow = () => setStill(prefers.matches);
    follow();
    prefers.addEventListener('change', follow);
    return () => prefers.removeEventListener('change', follow);
  }, []);

  useEffect(() => void (document.documentElement.dataset.still = String(still)), [still]);

  const change = (next: boolean) => {
    setStill(next);
    choose(STILL, next);
  };
  return [still, change] as const;
}
