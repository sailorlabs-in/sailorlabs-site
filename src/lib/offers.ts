import type { Charm } from '../sea/paper';
import { GITHUB } from './products';

export interface Offer {
  id: Charm;
  name: string;
  does: string;
  /** Where to see it for yourself: a stop on this page, or a link out. */
  see: { label: string; url: string }[];
}

/** The words come from SailorLabs' own brief, kept to what can be checked on this page. */
export const OFFERS: Offer[] = [
  {
    id: 'window',
    name: 'Web tools',
    does: 'Write a blog, build an email or talk to your friends, straight from your browser. There’s nothing to install.',
    see: [
      { label: 'BlogForge', url: '#blogforge' },
      { label: 'EJS Viewer', url: '#ejsviewer' },
      { label: 'RelayFlow', url: '#relayflow' },
    ],
  },
  {
    id: 'parcel',
    name: 'Packages for your app',
    does: 'Small, sharp pieces that do one job cleanly. Add push notifications to your own site with one of ours.',
    see: [{ label: 'Vibe Message', url: '#vibemessage' }],
  },
  {
    id: 'bracket',
    name: 'Things for your editor',
    does: 'Not everything needs to become a platform. Some things exist because they make your day nicer.',
    see: [{ label: 'Cyber City Light', url: '#cybercitylight' }],
  },
  {
    id: 'book',
    name: 'Source you can read',
    does: 'No black boxes. Read the code, see how the data flows, and fork it if you want to.',
    see: [{ label: 'Our GitHub', url: GITHUB }],
  },
];
