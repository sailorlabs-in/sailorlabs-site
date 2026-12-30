import { GITHUB } from './products';

/** Answers checked against each project's README and licence. Keep them that way. */
export const QUESTIONS: { asks: string; answer: string; links: { label: string; url: string }[] }[] = [
  {
    asks: 'What does it cost?',
    answer:
      'EJS Viewer and Cyber City Light are free. Vibe Message has a free hosted tier for students, personal projects and small apps.',
    links: [],
  },
  {
    asks: 'Do I need an account?',
    answer:
      'Not for EJS Viewer, and not to read BlogForge. RelayFlow and Vibe Message need one. A person approves each new Vibe Message account, so give that a little time.',
    links: [],
  },
  {
    asks: 'Where do my email templates go?',
    answer:
      'They stay in your browser. A share link carries the template in the part of the address that browsers never send to a server. A test email does go through ours, because something has to post it.',
    links: [{ label: 'EJS Viewer docs', url: 'https://ejsviewer.sailorlabs.in/docs' }],
  },
  {
    asks: 'Can I use the code?',
    answer:
      'You can read all of it. Cyber City Light, Work Time Tracker and the Vibe Message package are under the MIT licence. BlogForge is for non-commercial use only. For anything else, ask us first.',
    links: [{ label: 'Our GitHub', url: GITHUB }],
  },
  {
    asks: 'Can I run Vibe Message on my own server?',
    answer: 'Yes, with Docker and a licence key. There’s a guide that takes you through it.',
    links: [{ label: 'Self-hosting guide', url: `${GITHUB}/vibe-message/blob/main/SELF_HOSTING.md` }],
  },
  {
    asks: 'I found a bug. Now what?',
    answer: 'Open an issue on that project’s repo, or send a pull request if you’ve already fixed it. Writing to us works too.',
    links: [{ label: 'Write to us', url: '#contact' }],
  },
];
