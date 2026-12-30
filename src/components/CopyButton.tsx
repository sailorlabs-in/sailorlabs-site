import { useEffect, useRef, useState, type ReactNode } from 'react';

export function CopyButton({ text, children }: { text: string; children: ReactNode }) {
  const [result, setResult] = useState('');
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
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
