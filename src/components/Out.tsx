import type { ComponentProps, MouseEvent } from 'react';
import { Go } from './sea';

/** What is read out after the name of a link that leaves. It's written once, in Shell.tsx. */
export const OUT_NOTE = 'opens-apart';

/** On a phone a new tab only hides the way back, so there it opens in the same one. */
const settle = (e: MouseEvent<HTMLAnchorElement>) => {
  e.currentTarget.target = matchMedia('(hover: none) and (pointer: coarse)').matches ? '_self' : '_blank';
};

/** A link that may leave the site. On a computer it opens a new tab, so the sea and the music are still there to come back to. */
export function Out({ href, ...rest }: Omit<ComponentProps<'a'>, 'href'> & { href: string }) {
  if (href.startsWith('#')) return <Go href={`/${href}`} {...(rest as object)} />;
  return <a href={href} target="_blank" rel="noopener" aria-describedby={OUT_NOTE} onClick={settle} {...rest} />;
}
