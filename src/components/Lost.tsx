'use client';

import { useRef } from 'react';
import type { Page } from '../lib/pilot';
import { LOST } from '../sea/places';
import { Go, usePage } from './sea';

const lost = (el: HTMLElement): Page => ({ place: LOST, el, measure() {}, move() {}, topOf: () => null, spots: () => [], along: () => 4 });

/** An address that leads nowhere is still somewhere in the sea. */
export function Lost() {
  const main = useRef<HTMLElement>(null);
  usePage(main, lost);
  return (
    <main className="lost" ref={main}>
      <h1>Lost at sea</h1>
      <p className="lede">There is no page at this address. It may have moved, or the link may be mistyped.</p>
      <Go className="button" href="/">
        Return to the home page
      </Go>
    </main>
  );
}
