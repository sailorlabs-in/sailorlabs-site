'use client';

import Link from 'next/link';
import { type ComponentProps, createContext, type RefObject, use, useEffect, useLayoutEffect } from 'react';
import type { Page, Pilot, Tools } from '../lib/pilot';

/** The one in the layout answers, and it stays there for the whole visit. */
export const SeaContext = createContext<Pilot | null>(null);
export const useSea = () => use(SeaContext)!;

const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Says which page is in front of the sea, and what the scene can read from it. `make` must not change between renders. */
export function usePage(main: RefObject<HTMLElement | null>, make: (el: HTMLElement, tools: Tools) => Page) {
  const { enter } = useSea();
  useBeforePaint(() => enter((tools) => make(main.current!, tools)), [main, make, enter]);
}

/** A link inside the site. It's an ordinary one that lets the camera leave first. */
export function Go({ href, ...rest }: Omit<ComponentProps<typeof Link>, 'href'> & { href: string }) {
  const { depart, ready } = useSea();
  return (
    <Link
      href={href}
      scroll={false}
      onNavigate={(e) => {
        if (depart(href)) e.preventDefault();
      }}
      onPointerEnter={() => ready(href)}
      onFocus={() => ready(href)}
      {...rest}
    />
  );
}
