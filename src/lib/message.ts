import { GITHUB } from './products';

/** What happens to one RelayFlow message, in order. From the "Real-Time Chat Delivery Workflow" in its README. */
export const STEPS = [
  { name: 'You press send', does: 'It sets off over a connection that is already open, so no page has to reload.' },
  { name: 'It is written down', does: 'The server saves it to the database before showing it to anyone.' },
  { name: 'Everyone present sees it', does: 'It reaches every open window in the conversation at the same moment.' },
  { name: 'Someone is away', does: 'Reaching them is slower work, so it joins a queue. You are not kept waiting.' },
  { name: 'Vibe Message carries it across', does: 'It travels encrypted to each of their devices, and each one reports back when it lands.' },
];

export const MESSAGE_LINKS = [
  { label: 'How RelayFlow is built', url: `${GITHUB}/RelayFlow#workflow--communication-flows` },
  { label: 'Send your own with Vibe Message', url: 'https://vibemessage.sailorlabs.in/docs' },
];
