import type { Charm } from '../sea/charms';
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
    does: 'Write a blog, compose an email or talk with friends, all from your browser. There is nothing to install.',
    see: [
      { label: 'BlogForge', url: '#blogforge' },
      { label: 'EJS Viewer', url: '#ejsviewer' },
      { label: 'RelayFlow', url: '#relayflow' },
    ],
  },
  {
    id: 'parcel',
    name: 'Packages for your app',
    does: 'Small, careful pieces that each do one job well. With ours, your own site can send push notifications.',
    see: [{ label: 'Vibe Message', url: '#vibemessage' }],
  },
  {
    id: 'bracket',
    name: 'Companions for your editor',
    does: 'Not everything needs to become a platform. Some things are made simply to brighten the working day.',
    see: [{ label: 'Cyber City Light', url: '#cybercitylight' }],
  },
  {
    id: 'book',
    name: 'An open book',
    does: 'The source is there to be read. Follow the data as it flows through, and fork the code if you wish.',
    see: [{ label: 'Our GitHub', url: GITHUB }],
  },
];
