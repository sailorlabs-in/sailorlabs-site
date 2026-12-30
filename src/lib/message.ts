import { GITHUB } from './products';

/** What happens to one RelayFlow message, in order. From the "Real-Time Chat Delivery Workflow" in its README. */
export const STEPS = [
  { name: 'You press send', does: 'It leaves over a connection that’s already open, so there’s no page to reload.' },
  { name: 'It’s saved first', does: 'The server writes it to the database before showing it to anybody.' },
  { name: 'Everyone there sees it', does: 'It reaches every open window in the conversation at the same moment.' },
  { name: 'Somebody’s away', does: 'Reaching them is slower work, so it joins a queue. You don’t wait for it.' },
  { name: 'Vibe Message takes it across', does: 'It goes out encrypted to each of their devices, and each one reports back when it lands.' },
];

export const MESSAGE_LINKS = [
  { label: 'How RelayFlow is built', url: `${GITHUB}/RelayFlow#workflow--communication-flows` },
  { label: 'Send your own with Vibe Message', url: 'https://vibemessage.sailorlabs.in/docs' },
];
