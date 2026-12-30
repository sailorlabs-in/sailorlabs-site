import type { StaticImageData } from 'next/image';
import type { Look } from '../sea/city';
import type { Token } from '../sea/paper';
import blogforge from '../images/blogforge.webp';
import cityDark from '../images/cyber-city-dark.webp';
import cityDusk from '../images/cyber-city-dusk.webp';
import cityLight from '../images/cyber-city-light.webp';
import cityMidnight from '../images/cyber-city-midnight.webp';
import ejsviewer from '../images/ejsviewer.webp';
import relayflow from '../images/relayflow.webp';
import vibemessage from '../images/vibemessage.webp';

interface Link {
  label: string;
  url: string;
}

/** One theme of a set, with its picture and the colours it lights the city in. */
export interface Theme {
  name: string;
  shot: StaticImageData;
  look: Look;
}

export interface Product {
  id: string;
  name: string;
  url: string;
  /** What the main button says, when it isn't "Open" and the name. */
  action?: string;
  shot: StaticImageData;
  alt: string;
  /** The paper shape that comes out of the sheet. */
  token: Token;
  does: string;
  points: string[];
  /** The rest of it, behind "What else it does". */
  more: string[];
  madeWith: string;
  access: string;
  install?: string;
  themes?: Theme[];
  links: Link[];
}

export const GITHUB = 'https://github.com/sailorlabs-in';
export { EMAIL } from './contact';

/** The main products, in the order the dive passes them. */
export const PRODUCTS: Product[] = [
  {
    id: 'blogforge',
    name: 'BlogForge',
    url: 'https://blogforge.in/',
    shot: blogforge,
    token: 'page',
    alt: 'The BlogForge home page, with a featured article, a search box and a list of recent blogs.',
    does: 'A blogging platform for anyone with something to write about. Posts are sorted by subject, and every writer gets a page of their own.',
    points: [
      'Keep a post public, private or in draft',
      'Readers can save, share and comment',
      'Sign in with email, Google or GitHub',
    ],
    access: 'You can read without an account.',
    more: [
      'Switch between light and dark',
      'Put several pictures in one post',
      'Search the posts, or filter them',
      'Delete comments left on your own posts',
    ],
    madeWith: 'Next.js, MongoDB and Firebase',
    links: [
      { label: 'Browse the blogs', url: 'https://blogforge.in/blogs' },
      { label: 'Source', url: `${GITHUB}/blogforge` },
    ],
  },
  {
    id: 'ejsviewer',
    name: 'EJS Viewer',
    url: 'https://ejsviewer.sailorlabs.in/',
    shot: ejsviewer,
    token: 'envelope',
    alt: 'EJS Viewer with a welcome email open: the template and its sample data on the left, the finished email on the right.',
    does: 'An editor for EJS email templates. Fill one with sample data and watch the finished email change as you type.',
    points: [
      'Preview at desktop and phone width, in light and dark',
      'Catch what breaks in an inbox, like Gmail’s 102 KB limit',
      'Import, export, share a link or send yourself a test',
    ],
    access: 'Free, with no account. Your templates stay in your browser.',
    more: [
      'When a template breaks, see the file and line, and add a missing variable in one click',
      'Keep your header and footer as partials and reuse them',
      'Try one template with different data, like a paid and an unpaid invoice',
      'Start from a ready-made template for the common emails',
    ],
    madeWith: 'React, CodeMirror and Express',
    links: [
      { label: 'Docs', url: 'https://ejsviewer.sailorlabs.in/docs' },
      { label: 'Source', url: `${GITHUB}/ejs-viewer` },
    ],
  },
  {
    id: 'vibemessage',
    name: 'Vibe Message',
    url: 'https://vibemessage.sailorlabs.in/',
    shot: vibemessage,
    token: 'bell',
    alt: 'The Vibe Message home page. A few lines of server code send a notification to a laptop and a phone.',
    does: 'Web push for your own site. Register a browser against your user ids, then send from your server with one call.',
    points: [
      'Schedule a send, or time it to each device’s own clock',
      'See which devices got it, one log line each',
      'Use our servers, or run it on yours with Docker and a licence key',
    ],
    access: 'Free hosted tier for students, personal projects and small apps.',
    more: [
      'Let people follow topics, or mute a device for a while',
      'Keep quiet hours in each device’s own time zone',
      'Add an inbox to your app, one for each user',
      'Use it from React, and check your setup with npx vibe-message doctor',
    ],
    madeWith: 'NestJS, React, PostgreSQL and Redis',
    install: 'npm install vibe-message',
    links: [
      { label: 'Docs', url: 'https://vibemessage.sailorlabs.in/docs' },
      { label: 'Live demo', url: 'https://vibemessage.sailorlabs.in/demo-app' },
      { label: 'Source', url: `${GITHUB}/vibe-message` },
    ],
  },
  {
    id: 'relayflow',
    name: 'RelayFlow',
    url: 'https://relayflow.sailorlabs.in/',
    shot: relayflow,
    token: 'bubble',
    alt: 'A RelayFlow group open on one of its channels: groups and channels down the left, messages with pictures and a shared file on the right.',
    does: 'Real-time chat for friends and groups. Messages arrive as they’re sent, with nothing to refresh.',
    points: [
      'Direct messages, and groups with roles and invites',
      'Typing indicators, read receipts and who’s online',
      'Push alerts on your devices, sent by our own Vibe Message',
    ],
    access: 'You’ll need to create an account.',
    more: [
      'Show yourself as online, away or not to be disturbed',
      'Stay signed in for a week, or only until you close the browser',
      'Your password is encrypted before it leaves the page',
      'See when friends were last around',
    ],
    madeWith: 'Next.js, NestJS, Socket.IO, PostgreSQL and Redis',
    links: [{ label: 'Source', url: `${GITHUB}/RelayFlow` }],
  },
  {
    id: 'cybercitylight',
    name: 'Cyber City Light',
    url: `${GITHUB}/cyber-city-light`,
    action: 'Get it on GitHub',
    shot: cityMidnight,
    token: 'bracket',
    alt: 'A code editor in one of the Cyber City themes, open on the file that shapes the waves on this page.',
    does: 'Neon colour themes for VS Code, one light and three dark. Pick one and the city changes with it.',
    points: [
      'Brackets coloured by depth, six levels deep',
      'Closer colouring for TypeScript, Rust, Python, Go and C#',
      'Works in the browser too, on vscode.dev and github.dev',
    ],
    access: 'Free and open source, under the MIT licence. It’s only colours, so it runs no code.',
    more: [
      'Sticky headers, hints and test icons coloured to match',
      'Change any colour you like from your own settings file',
      'Light enough to load at once: about 175 KB for all four',
    ],
    madeWith: 'nothing but JSON colour files',
    // Straight from the theme files: editor background, then the first three bracket colours.
    themes: [
      { name: 'Midnight', shot: cityMidnight, look: ['#12101f', '#ff007f', '#00e5ff', '#ffee00'] },
      { name: 'Dusk', shot: cityDusk, look: ['#261a28', '#ff75c3', '#4dd0e1', '#ffd875'] },
      { name: 'Dark', shot: cityDark, look: ['#262335', '#ff7edb', '#36f9f6', '#ffd875'] },
      { name: 'Light', shot: cityLight, look: ['#fdfcff', '#c21d93', '#007b99', '#a86a00'] },
    ],
    links: [],
  },
];

export const PROJECTS: { name: string; does: string; links: Link[] }[] = [
  {
    name: 'Sailboard',
    does: 'A shared whiteboard for engineers, with notes and diagrams side by side and everyone’s cursor on the canvas. Each project holds several boards, and you choose who can edit and who can only watch.',
    links: [{ label: 'Source', url: `${GITHUB}/sailboard` }],
  },
  {
    name: 'Work Time Tracker',
    does: 'Punch in, punch out, and export the report to PDF or Excel. It keeps working offline, and if you forget to stop the clock it asks when you really finished.',
    links: [{ label: 'Source', url: `${GITHUB}/work-time-tracker-next` }],
  },
  {
    name: 'Spirited Score',
    does: 'Anime reviews that readers can add to and talk about.',
    links: [
      { label: 'Open', url: 'https://spiritedscore.vercel.app' },
      { label: 'Source', url: `${GITHUB}/spritedscore` },
    ],
  },
];
