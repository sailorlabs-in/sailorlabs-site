import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main className="lost">
      <h1>Lost at sea</h1>
      <p className="lede">There is no page at this address. It may have moved, or the link may be mistyped.</p>
      <Link className="button" href="/">
        Return to the home page
      </Link>
    </main>
  );
}
