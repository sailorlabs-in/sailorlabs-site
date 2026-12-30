import { useEffect, useRef, useState, type ReactNode } from 'react';

// Browsers only offer navigator.clipboard on https and localhost. This older way also works on a plain http address.
function copyTheOldWay(text: string) {
  const box = document.createElement('textarea');
  box.value = text;
  box.readOnly = true;
  box.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  const before = document.activeElement;
  document.body.append(box);
  box.select();
  const copied = document.execCommand('copy');
  box.remove();
  if (before instanceof HTMLElement) before.focus({ preventScroll: true });
  if (!copied) throw new Error('The browser refused to copy');
}

export function CopyButton({ text, children }: { text: string; children: ReactNode }) {
  const [result, setResult] = useState('');
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(text);
      else copyTheOldWay(text);
      setResult('Copied');
    } catch {
      setResult('Couldn’t copy');
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setResult(''), 1800);
  }

  return (
    <button type="button" className="button small" onClick={copy}>
      <span aria-live="polite">{result || children}</span>
    </button>
  );
}
