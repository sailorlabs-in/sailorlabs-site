import { GITHUB } from './products';

/** Answers checked against each project's README and licence. Keep them that way. */
export const QUESTIONS: { asks: string; answer: string; links: { label: string; url: string }[] }[] = [
  {
    asks: 'What does it cost?',
    answer:
      'EJS Viewer and Cyber City Light are free. Vibe Message offers a free hosted tier for students, personal projects and small apps.',
    links: [],
  },
  {
    asks: 'Do I need an account?',
    answer:
      'Not for EJS Viewer, nor to read BlogForge. RelayFlow and Vibe Message each need one. A person approves every new Vibe Message account, so please allow a little time.',
    links: [],
  },
  {
    asks: 'Where are my email templates kept?',
    answer:
      'In your browser, where they stay. A share link carries the template in the part of the address that browsers never send to a server. A test email does pass through ours, since something has to post it.',
    links: [{ label: 'EJS Viewer docs', url: 'https://ejsviewer.sailorlabs.in/docs' }],
  },
  {
    asks: 'May I use the code?',
    answer:
      'All of it is open to read. Cyber City Light, Work Time Tracker and the Vibe Message package are under the MIT licence. BlogForge is for non-commercial use only. For anything else, please ask us first.',
    links: [{ label: 'Our GitHub', url: GITHUB }],
  },
  {
    asks: 'Can I run Vibe Message on my own server?',
    answer: 'Yes, with Docker and a licence key. A guide takes you through it.',
    links: [{ label: 'Self-hosting guide', url: `${GITHUB}/vibe-message/blob/main/SELF_HOSTING.md` }],
  },
  {
    asks: 'I found a bug. What should I do?',
    answer: 'Open an issue in that project’s repository, or send a pull request if you have already mended it. You are welcome to write to us, too.',
    links: [{ label: 'Write to us', url: '#contact' }],
  },
];
