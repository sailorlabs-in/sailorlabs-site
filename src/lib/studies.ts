import type { PartKind } from '../sea/parts';
import type { Company } from '../sea/models';
import type { StopName } from '../sea/stops';
import type { Beat } from '../sea/tour';
import { PRODUCTS, PROJECTS } from './products';

export interface StudyPart {
  id: string;
  /** The model that stands for it. */
  kind: PartKind;
  /** Where it stands in the open model, in metres: right, up and towards you. */
  at: [x: number, y: number, z: number];
  /** Colours, for a model that takes them. */
  paint?: readonly string[];
  /** Short enough to hang over the model. */
  name: string;
  madeWith: string;
  does: string;
}

/** How one project is made, and what we think of it. */
export interface Study {
  /** What one reads in a few lines. */
  intro: string;
  facts: { label: string; value: string }[];
  parts: StudyPart[];
  /** Which parts talk to which. */
  pipes: [from: string, to: string][];
  /** One thing followed through all of it. `along` is the way the light goes, from part to part. */
  flow: { title: string; steps: { name: string; says: string; along: string[] }[] };
  strengths: string[];
  limits: string[];
  /** Who swims by. */
  company: Company;
}

const LOOKS = PRODUCTS.find((p) => p.themes)!.themes!;
/** A theme's colours: the page, then its first three bracket colours. */
const look = (name: string) => LOOKS.find((t) => t.name === name)!.look;

/**
 * Every line here was checked against the project's own code, README or licence. Keep it that way:
 * when a project changes, read it again before changing the words.
 */
export const STUDIES: Record<string, Study> = {
  blogforge: {
    intro:
      'A blog asks for very little: somewhere to write, somewhere to read, and a name above the door. BlogForge is one Next.js app that does all three, with the pages and the server behind them kept in a single place.',
    facts: [
      { label: 'Made with', value: 'Next.js 14, TypeScript, MongoDB' },
      { label: 'Account', value: 'Needed to write, not to read' },
      { label: 'Licence', value: 'Non-commercial use only' },
    ],
    parts: [
      { id: 'pages', kind: 'window', at: [-2.3, 1, 0.3], name: 'Pages', madeWith: 'React 18 and Tailwind CSS', does: 'What readers and writers see. Posts are written in a rich text editor, and a whole set of pictures can be dropped in at once.' },
      { id: 'server', kind: 'server', at: [0, 0, 0], name: 'Server', madeWith: 'Next.js 14 and TypeScript', does: 'The same app answers its own pages. It looks after posts, searches, comments and the view counts each writer can read.' },
      { id: 'door', kind: 'lock', at: [-2.1, -1.5, 0], name: 'Sign-in', madeWith: 'NextAuth and bcrypt', does: 'Email, Google or GitHub. Passwords are stored only as hashes, and a writer may ask for a second code by email each time.' },
      { id: 'store', kind: 'database', at: [2.2, 0.8, 0], name: 'MongoDB', madeWith: 'MongoDB, through Mongoose', does: 'Posts, people and comments. A post is a loose thing, with its own pictures, subjects and comments inside it, so a document suits it well.' },
      { id: 'pictures', kind: 'pictures', at: [0, 2.1, 0], name: 'Picture store', madeWith: 'A file server of its own', does: 'Pictures go straight here from the browser, up to twenty at a time. The post itself keeps only their addresses, and stays small.' },
      { id: 'post', kind: 'letter', at: [2.2, -1.4, 0], name: 'Mail', madeWith: 'Nodemailer', does: 'Sends the letters that confirm an address, reset a password or carry a sign-in code.' },
    ],
    pipes: [['pages', 'server'], ['pages', 'pictures'], ['server', 'door'], ['server', 'store'], ['server', 'post']],
    flow: {
      title: 'One post, from draft to reader',
      steps: [
        { name: 'The pictures go first', says: 'When you save, the browser sends your pictures to their own store and is given an address for each.', along: ['pages', 'pictures'] },
        { name: 'Then the words', says: 'The post follows with those addresses inside it. The server writes it to MongoDB as a draft, or published, as you chose.', along: ['pages', 'server', 'store'] },
        { name: 'Somebody reads it', says: 'The server finds the post, adds one to its views, and sends the finished page to the reader.', along: ['store', 'server', 'pages'] },
        { name: 'And answers', says: 'A comment travels the same way back, and is kept inside the post it belongs to.', along: ['pages', 'server', 'store'] },
      ],
    },
    strengths: [
      'One app to run, with no second server to keep in step.',
      'Writers see how each post is doing, without any outside tracker.',
      'A post can wait as a draft until it is ready.',
    ],
    limits: [
      'The licence allows non-commercial use only. Ask us first for anything else.',
      'It is built on Next.js 14, which is no longer the newest.',
      'Running your own copy means finding a home for the pictures too.',
    ],
    company: 'angelfish',
  },

  ejsviewer: {
    intro:
      'Email templates are usually written blind: change a line, send a test, look, and begin again. EJS Viewer shows the finished letter as you type, and does nearly all of its work without leaving your browser.',
    facts: [
      { label: 'Made with', value: 'React 18, CodeMirror 6, Express' },
      { label: 'Account', value: 'None' },
      { label: 'Cost', value: 'Free' },
    ],
    parts: [
      { id: 'editor', kind: 'window', at: [-1.9, 0.9, 0.3], name: 'Editor', madeWith: 'React 18 and CodeMirror 6', does: 'Template on one side, finished email on the other. It colours the code, completes your own variables, and points to the line that broke.' },
      { id: 'sandbox', kind: 'lock', at: [0.7, 1.7, 0], name: 'Sandbox', madeWith: 'An isolated frame with a worker inside', does: 'An EJS template is a small program, and one may arrive from a stranger’s link. So it runs in a sealed frame that cannot reach your other work, and is stopped if it never ends.' },
      { id: 'shelf', kind: 'file', at: [-2.1, -1.3, 0], name: 'Your templates', madeWith: 'The browser’s own storage', does: 'Templates, partials and sample data are saved as you go, on your machine and nowhere else.' },
      { id: 'server', kind: 'server', at: [0.5, -0.8, 0], name: 'Small server', madeWith: 'Express and TypeScript', does: 'It has one task, which is to send test emails. A limit on how many keeps it from being misused.' },
      { id: 'post', kind: 'letter', at: [2.5, 0.3, 0], name: 'Test email', madeWith: 'Nodemailer, over SMTP', does: 'Carries the finished letter to a real inbox, with the subject you gave it.' },
    ],
    pipes: [['editor', 'sandbox'], ['editor', 'shelf'], ['editor', 'server'], ['server', 'post']],
    flow: {
      title: 'One email, from template to inbox',
      steps: [
        { name: 'You type', says: 'The template, its partials and your sample data are handed to the sandbox together.', along: ['editor', 'sandbox'] },
        { name: 'It is filled in', says: 'The sandbox returns either a finished email, or the file and line where it went wrong.', along: ['sandbox', 'editor'] },
        { name: 'It is kept', says: 'Your work is saved in the browser. Nothing has touched the network so far.', along: ['editor', 'shelf'] },
        { name: 'A test is sent', says: 'Only when you ask does the finished email go to our server, and from there to your inbox.', along: ['editor', 'server', 'post'] },
      ],
    },
    strengths: [
      'Templates never leave your machine, unless you send a test.',
      'A share link holds the whole template in the part of the address that browsers keep to themselves.',
      'It warns you about Gmail’s size limit, missing image descriptions and links that will not work, before your readers find them.',
    ],
    limits: [
      'Clear your browser’s data and your templates go with it, so export the ones you care for.',
      'The preview is drawn by your browser. Outlook may still have ideas of its own.',
      'Test emails are limited in number, since they pass through our server.',
    ],
    company: 'clownfish',
  },

  vibemessage: {
    intro:
      'A browser can already receive notifications. What is missing is everything around that: who to tell, when, and whether word ever arrived. Vibe Message is that missing part, behind a small package and one call from your server.',
    facts: [
      { label: 'Made with', value: 'NestJS 11, React 18, PostgreSQL, Redis' },
      { label: 'Account', value: 'Needed, and approved by a person' },
      { label: 'Licence', value: 'MIT for the package' },
      { label: 'Runs', value: 'On our servers, or on yours with a key' },
    ],
    parts: [
      { id: 'sdk', kind: 'parcel', at: [-2.4, 1.6, 0], name: 'The package', madeWith: 'vibe-message, on npm', does: 'One half goes in your website and registers each browser. The other goes on your server and sends. A command line tool checks that both are set up.' },
      { id: 'dashboard', kind: 'window', at: [-2.3, -0.7, 0.3], name: 'Dashboard', madeWith: 'React 18 and Redux Toolkit', does: 'Where you create an app, collect its keys, and read what became of every notification.' },
      { id: 'gateway', kind: 'server', at: [0, 0.6, 0], name: 'Gateway', madeWith: 'NestJS 11', does: 'Every request arrives here. It unseals the message, checks it, writes it down and answers at once. It never delivers anything itself.' },
      { id: 'database', kind: 'database', at: [0, -1.5, 0], name: 'PostgreSQL', madeWith: 'PostgreSQL, through TypeORM', does: 'Apps, devices, schedules and a line in the log for each delivery. Messages are encrypted before they are stored.' },
      { id: 'queue', kind: 'queue', at: [2.3, 1.7, 0], name: 'Queue', madeWith: 'BullMQ, on Redis', does: 'Work waits its turn here, so a large send never holds up the next caller.' },
      { id: 'worker', kind: 'worker', at: [2.3, -0.1, 0], name: 'Worker', madeWith: 'NestJS 11 and web-push', does: 'Takes each job from the queue and delivers it to every device concerned. It also watches the clock for anything scheduled.' },
      { id: 'phone', kind: 'phone', at: [2.3, -2, 0], name: 'The device', madeWith: 'A service worker, over VAPID', does: 'Shows the notification even when your site is closed, then reports that it did.' },
    ],
    pipes: [['sdk', 'gateway'], ['dashboard', 'gateway'], ['gateway', 'database'], ['gateway', 'queue'], ['queue', 'worker'], ['worker', 'phone'], ['worker', 'database'], ['phone', 'gateway']],
    flow: {
      title: 'One notification, from your server to a pocket',
      steps: [
        { name: 'You send word', says: 'Your server makes one call. The package seals the message with your secret key and posts it to the gateway.', along: ['sdk', 'gateway'] },
        { name: 'It is written down', says: 'The gateway stores it, encrypted, and adds a job to the queue. You have your answer already.', along: ['gateway', 'database'] },
        { name: 'It waits its turn', says: 'The worker picks up the job, or holds it until the hour you set.', along: ['gateway', 'queue', 'worker'] },
        { name: 'It arrives', says: 'Each device is sent its own copy, and its service worker shows it.', along: ['worker', 'phone'] },
        { name: 'It reports back', says: 'The device says whether it was delivered, and the log gains one more line.', along: ['phone', 'gateway', 'database'] },
      ],
    },
    strengths: [
      'The caller never waits for delivery, however many devices there are.',
      'You can see what happened on each device, not just a total.',
      'Quiet hours and schedules follow each device’s own clock.',
    ],
    limits: [
      'A person approves each new hosted account, so allow a little time.',
      'Running it yourself needs a licence key, PostgreSQL and Redis.',
      'On an iPhone, Apple allows web push only once your site is on the Home Screen.',
    ],
    company: 'mantas',
  },

  relayflow: {
    intro:
      'Chat looks simple until two people type at once, one of them on a train. RelayFlow is our answer to that: messages over an open socket, slow work handed to a queue, and our own Vibe Message for anyone who has looked away.',
    facts: [
      { label: 'Made with', value: 'Next.js 16, NestJS 11, Socket.IO' },
      { label: 'Keeps data in', value: 'PostgreSQL and Redis' },
      { label: 'Account', value: 'Needed' },
    ],
    parts: [
      { id: 'web', kind: 'window', at: [-2.4, 0.9, 0.3], name: 'The chat', madeWith: 'Next.js 16, Redux Toolkit and Socket.IO', does: 'Conversations, groups and friends. One connection stays open, so a message appears the moment it is sent.' },
      { id: 'gateway', kind: 'server', at: [0, 0.5, 0], name: 'Gateway', madeWith: 'NestJS 11 and Socket.IO', does: 'Holds every open connection and answers every request. It decides who may speak in which room.' },
      { id: 'redis', kind: 'memory', at: [0, 2.45, 0], name: 'Redis', madeWith: 'Redis', does: 'Remembers what matters only now: who is here, who is typing, and which connection belongs to whom.' },
      { id: 'database', kind: 'database', at: [-0.1, -1.65, 0], name: 'PostgreSQL', madeWith: 'PostgreSQL, through TypeORM', does: 'Remembers what matters later: people, groups, and the messages themselves.' },
      { id: 'queue', kind: 'queue', at: [2.3, 1.5, 0], name: 'Queue', madeWith: 'BullMQ, on Redis', does: 'Emails and alerts are left here, so that nobody waits for them in the middle of a conversation.' },
      { id: 'worker', kind: 'worker', at: [2.3, -0.4, 0], name: 'Worker', madeWith: 'NestJS 11 and Nodemailer', does: 'Clears the queue in the background. It sends the emails, rings the bell, and sweeps up what has expired.' },
      { id: 'bell', kind: 'bell', at: [2.3, -2.35, 0], name: 'Vibe Message', madeWith: 'Our own push service', does: 'Reaches the devices of people who are away. It is used here through the same package anyone can install.' },
    ],
    pipes: [['web', 'gateway'], ['gateway', 'redis'], ['gateway', 'database'], ['gateway', 'queue'], ['queue', 'worker'], ['worker', 'bell']],
    flow: {
      title: 'One message, from you to a friend',
      steps: [
        { name: 'You press send', says: 'The message goes down the open socket to the gateway. There is no page to refresh.', along: ['web', 'gateway'] },
        { name: 'It is kept', says: 'The gateway writes it to PostgreSQL before anyone else sees it.', along: ['gateway', 'database'] },
        { name: 'Everyone here sees it', says: 'It is passed at once to every connection open on that conversation.', along: ['gateway', 'web'] },
        { name: 'And those who are not', says: 'For anyone away or offline, a job joins the queue, and Vibe Message carries word to their devices.', along: ['gateway', 'queue', 'worker', 'bell'] },
      ],
    },
    strengths: [
      'Sending stays quick, since emails and alerts are always somebody else’s job.',
      'Sign-in lives in cookies that the page’s own scripts cannot read.',
      'It runs on our own Vibe Message, so the two are tried together.',
    ],
    limits: [
      'Messages are stored on the server, and are not end-to-end encrypted.',
      'There is nothing to see without an account.',
      'The code is open to read, but ask us before you reuse it.',
    ],
    company: 'mackerel',
  },

  cybercitylight: {
    intro:
      'A theme is a list of colours and the rules for using them, and no more than that. Cyber City Light began as one that altered the editor itself to make it glow. We took all of that out. What remains is four files that cannot break anything.',
    facts: [
      { label: 'Made with', value: 'JSON, and nothing else' },
      { label: 'Runs in', value: 'VS Code, vscode.dev and github.dev' },
      { label: 'Licence', value: 'MIT' },
    ],
    parts: [
      { id: 'manifest', kind: 'bracket', at: [-2.4, 1.5, 0], name: 'The list', madeWith: 'package.json', does: 'Gives the editor four names and where to find each one. There is no program in it to run.' },
      { id: 'colours', kind: 'file', at: [0, 2.05, 0], paint: look('Midnight'), name: 'The room', madeWith: 'About 180 colours in each theme', does: 'The editor’s own walls and furniture: its tabs, side bar, terminal and notices, and the brackets in six colours, one for each depth.' },
      { id: 'words', kind: 'file', at: [0, 0, 0], paint: look('Dusk'), name: 'The words', madeWith: '88 rules for syntax', does: 'Keywords, strings, comments and the rest, by how they are written. These work in any language the editor knows.' },
      { id: 'meaning', kind: 'file', at: [0, -2.05, 0], paint: look('Light'), name: 'The meaning', madeWith: '15 rules for meaning', does: 'Finer shades for TypeScript, Rust, Python, Go and C#, where the editor can tell what a name is, and not only how it looks.' },
      { id: 'editor', kind: 'window', at: [2.3, 0, 0.3], name: 'Your editor', madeWith: 'VS Code', does: 'Reads the theme you pick and paints with it. Change your mind, and it simply reads another.' },
    ],
    pipes: [['manifest', 'colours'], ['manifest', 'words'], ['manifest', 'meaning'], ['colours', 'editor'], ['words', 'editor'], ['meaning', 'editor']],
    flow: {
      title: 'One word, from file to screen',
      steps: [
        { name: 'You pick a theme', says: 'The editor looks it up in the list and opens the file it names.', along: ['manifest', 'colours'] },
        { name: 'The room is painted', says: 'Background, tabs, side bar and terminal all change together.', along: ['colours', 'editor'] },
        { name: 'The words follow', says: 'Each piece of your code is matched to a rule, and takes its colour.', along: ['manifest', 'words', 'editor'] },
        { name: 'Then what they mean', says: 'Once the editor understands the code, a few names change shade again, more exactly.', along: ['manifest', 'meaning', 'editor'] },
      ],
    },
    strengths: [
      'It runs no code, so it is safe where extensions are usually kept out.',
      'The light theme darkens its neon until it can be read with ease.',
      'Any colour can be changed from your own settings file.',
    ],
    limits: [
      'It is for VS Code, and editors built from it.',
      'The glow of the first version is gone. It could not be done with colours alone.',
      'Only five languages have the finer shades. All others get the usual ones.',
    ],
    company: 'lanternfish',
  },

  sailboard: {
    intro:
      'Diagrams go stale because they live far from the words that explain them. Sailboard puts both on one screen: notes in Markdown, a whiteboard without edges, and everybody’s pointer moving over it.',
    facts: [
      { label: 'Made with', value: 'React 19, NestJS 12, Socket.IO' },
      { label: 'Keeps data in', value: 'PostgreSQL and Redis' },
      { label: 'Runs', value: 'On your own machine, from the source' },
    ],
    parts: [
      { id: 'board', kind: 'board', at: [-2.3, 1, 0.3], name: 'The board', madeWith: 'React 19 and Rough.js', does: 'Shapes, arrows and sticky notes, drawn in a clean hand or a rough one. A finished board can leave as PNG, SVG or a file for Excalidraw.' },
      { id: 'notes', kind: 'file', at: [-2.3, -1.3, 0], name: 'The notes', madeWith: 'Markdown', does: 'Written beside the drawing, and able to become one: an outline can be turned into a diagram.' },
      { id: 'server', kind: 'server', at: [0.1, 0, 0], name: 'Server', madeWith: 'NestJS 12 and Socket.IO', does: 'Passes every change to everyone on the same board. It also turns away edits from those who may only watch.' },
      { id: 'redis', kind: 'memory', at: [2.3, 1.2, 0], name: 'Redis', madeWith: 'Redis Pub/Sub', does: 'Knows who is present, and carries changes between servers when there is more than one.' },
      { id: 'database', kind: 'database', at: [2.3, -1.2, 0], name: 'PostgreSQL', madeWith: 'PostgreSQL, through TypeORM', does: 'Keeps projects, boards, comments, and who may do what.' },
    ],
    pipes: [['board', 'server'], ['notes', 'server'], ['server', 'redis'], ['server', 'database'], ['notes', 'board']],
    flow: {
      title: 'One shape, moved across the board',
      steps: [
        { name: 'You drag it', says: 'The change goes to the server over an open socket, while your hand is still moving.', along: ['board', 'server'] },
        { name: 'Everyone sees it', says: 'The server sends it straight on to the others, and through Redis to any other server.', along: ['server', 'redis'] },
        { name: 'It settles', says: 'Only the latest state is saved, a moment later, so one long drag does not become a hundred writes.', along: ['server', 'database'] },
      ],
    },
    strengths: [
      'The words and the drawing are never in two different tools.',
      'Owners, editors and viewers are told apart on the server, not only on the screen.',
      'If Redis is missing it says so and carries on.',
    ],
    limits: [
      'We do not host it yet, so you need to run it yourself.',
      'It needs PostgreSQL, and Redis for more than one server.',
      'The code is open to read, but ask us before you reuse it.',
    ],
    company: 'damselfish',
  },

  worktimetracker: {
    intro:
      'The hard part of tracking time is not the counting. It is the day the network drops, or the evening you forget to stop the clock. Work Time Tracker was made with those two days in mind.',
    facts: [
      { label: 'Made with', value: 'Next.js 16, React 19, Prisma 7' },
      { label: 'Keeps data in', value: 'PostgreSQL' },
      { label: 'Licence', value: 'MIT' },
    ],
    parts: [
      { id: 'timer', kind: 'window', at: [-2.3, 1.1, 0.3], name: 'The timer', madeWith: 'React 19', does: 'Punch in, take a break, punch out. Every open tab keeps the same time.' },
      { id: 'waiting', kind: 'queue', at: [-2.3, -1, 0], name: 'Waiting list', madeWith: 'The browser’s own storage', does: 'With no network, each punch is kept here in order. When you are back online they are sent, one after another.' },
      { id: 'server', kind: 'server', at: [0, 0, 0], name: 'Server', madeWith: 'Next.js 16 and NextAuth', does: 'Checks each request and works out the day in your own time zone, not in ours.' },
      { id: 'database', kind: 'database', at: [0, 2.2, 0], name: 'PostgreSQL', madeWith: 'PostgreSQL, through Prisma 7', does: 'Work, breaks, leave and holidays, with a record of every change an admin makes.' },
      { id: 'reports', kind: 'calendar', at: [2.3, 1, 0], name: 'Calendar', madeWith: 'FullCalendar, ExcelJS and jsPDF', does: 'A month at a glance. Any stretch of days leaves as a PDF, or as an Excel sheet whose sums still work.' },
      { id: 'bell', kind: 'bell', at: [2.3, -1.3, 0], name: 'Reminders', madeWith: 'Vibe Message', does: 'Tells you when the day’s hours are done. The next morning, it asks about a timer you left running.' },
    ],
    pipes: [['timer', 'waiting'], ['timer', 'server'], ['waiting', 'server'], ['server', 'database'], ['server', 'reports'], ['server', 'bell']],
    flow: {
      title: 'One working day, with two mishaps',
      steps: [
        { name: 'The network drops', says: 'You punch in all the same. The timer starts, and the punch joins the waiting list.', along: ['timer', 'waiting'] },
        { name: 'It returns', says: 'The list is sent in the order it was made, and the server catches up.', along: ['waiting', 'server', 'database'] },
        { name: 'You forget to stop', says: 'At the end of your day the server stops the timer. In the morning, a reminder asks when you really finished.', along: ['server', 'bell'] },
        { name: 'The month is done', says: 'Everything is on the calendar, ready to be exported.', along: ['database', 'server', 'reports'] },
      ],
    },
    strengths: [
      'Losing the network does not lose your hours.',
      'A forgotten timer is put to you as a question. No work is deleted behind your back.',
      'The MIT licence lets you run it and change it as you like.',
    ],
    limits: [
      'You host it yourself, with PostgreSQL.',
      'Reminders and the evening stop need an outside scheduler to call them.',
      'Leave is only a mark on the calendar. It does not change hours or pay.',
    ],
    company: 'turtle',
  },

  spiritedscore: {
    intro:
      'An earlier work, and still afloat. Spirited Score is a place for anime reviews: read one, disagree with it, and write your own.',
    facts: [
      { label: 'Made with', value: 'Next.js 14, MongoDB, Firebase' },
      { label: 'Account', value: 'Needed to write' },
      { label: 'Last changed', value: 'September 2024' },
    ],
    parts: [
      { id: 'pages', kind: 'window', at: [-2.2, 0.9, 0.3], name: 'Pages', madeWith: 'React 18 and Tailwind CSS', does: 'Reviews by subject, newest or most popular, with a list of what you mean to watch.' },
      { id: 'server', kind: 'server', at: [0.1, 0, 0], name: 'Server', madeWith: 'Next.js 14, in plain JavaScript', does: 'Serves the pages and the small API behind them.' },
      { id: 'door', kind: 'lock', at: [-2, -1.5, 0], name: 'Sign-in', madeWith: 'NextAuth', does: 'With an email and password, or with Google.' },
      { id: 'store', kind: 'database', at: [2.3, 0.9, 0], name: 'MongoDB', madeWith: 'MongoDB, through Mongoose', does: 'Reviews with their characters, ratings and trailers, and the comments beneath them.' },
      { id: 'pictures', kind: 'pictures', at: [2.2, -1.3, 0], name: 'Posters', madeWith: 'Firebase Storage', does: 'Holds the picture for each review. MongoDB keeps only its address.' },
    ],
    pipes: [['pages', 'server'], ['server', 'door'], ['server', 'store'], ['pages', 'pictures']],
    flow: {
      title: 'One review, from watching to writing',
      steps: [
        { name: 'You sign in', says: 'With Google, or an address and password.', along: ['pages', 'server', 'door'] },
        { name: 'You choose a poster', says: 'The browser uploads it to Firebase and is given its address.', along: ['pages', 'pictures'] },
        { name: 'You write', says: 'The review, its rating and the address are saved together in MongoDB.', along: ['pages', 'server', 'store'] },
      ],
    },
    strengths: [
      'Small and plain, so the code is easy to follow.',
      'One person can look after the whole site from its admin pages.',
    ],
    limits: [
      'The code was last changed in September 2024.',
      'It is written in plain JavaScript, on an older Next.js.',
      'The code is open to read, but ask us before you reuse it.',
    ],
    company: 'angelfish',
  },

  keyboardtester: {
    intro:
      'A keyboard seldom says which of its keys has failed. Keyboard Tester draws one on the screen and lights each key as you press it, so a silent key, or one lost among several, is easy to see.',
    facts: [
      { label: 'Made with', value: 'Next.js 14, React 18, Tailwind CSS' },
      { label: 'Account', value: 'None' },
      { label: 'Licence', value: 'MIT, as its README says' },
      { label: 'Last changed', value: 'July 2024' },
    ],
    parts: [
      { id: 'keys', kind: 'keyboard', at: [-2.3, 1, 0], name: 'Your keyboard', madeWith: 'Two listeners in the page', does: 'The page hears every key go down and come up. While a test runs it keeps them from doing anything else, so F5 does not reload the page under you.' },
      { id: 'switch', kind: 'lock', at: [-2.2, -1.2, 0], name: 'The switch', madeWith: 'React 18', does: 'No key lights until you click the board or press Start. Click again, and your keys go back to their usual work.' },
      { id: 'lists', kind: 'memory', at: [0, 0, 0], name: 'Two lists', madeWith: 'React state, in the page alone', does: 'One holds the keys that are down now. The other holds every key that has answered since the last reset.' },
      { id: 'board', kind: 'window', at: [2.3, 1, 0.3], name: 'The board', madeWith: 'Next.js 14 and Tailwind CSS', does: 'A tenkeyless keyboard, drawn key by key. A key is blue while it is held, and keeps a thin border once it has answered.' },
      { id: 'layout', kind: 'file', at: [2.2, -1.2, 0], name: 'The layout', madeWith: 'Plain lists in TypeScript', does: 'Each row of keys is a short list of names. Change a list, and the board changes with it.' },
    ],
    pipes: [['keys', 'switch'], ['switch', 'lists'], ['lists', 'board'], ['layout', 'board']],
    flow: {
      title: 'One key, down and up again',
      steps: [
        { name: 'You begin', says: 'One click on the board, and it listens.', along: ['keys', 'switch'] },
        { name: 'A key goes down', says: 'Its name joins both lists, and the key on the screen turns blue.', along: ['keys', 'switch', 'lists', 'board'] },
        { name: 'Then several together', says: 'Every key that reaches the page stays blue while you hold it. One that stays dark never arrived.', along: ['keys', 'switch', 'lists', 'board'] },
        { name: 'You let go', says: 'The key leaves the first list and stays on the second, so its border remains. Reset empties both.', along: ['lists', 'board'] },
      ],
    },
    strengths: [
      'Everything happens in the page. No key you press is saved or sent.',
      'It goes by where a key sits, not by the letter on it, so it works whatever language you type in.',
      'The whole keyboard is one small component, easy to lift into another project.',
    ],
    limits: [
      'It asks for a large screen. On a small one it says so, and does nothing more.',
      'It knows one layout, without a number pad.',
      'The print screen key may still open your system’s own screenshot window.',
    ],
    company: 'mackerel',
  },
};

export interface Subject {
  id: string;
  /** The stop of the dive it's reached from. */
  stop: StopName;
  name: string;
  does: string;
  study: Study;
  links: { label: string; url: string }[];
  product?: (typeof PRODUCTS)[number];
}

/** Every project with a page of its own, in the order the dive passes them. */
export const SUBJECTS: Subject[] = [
  ...PRODUCTS.map((p) => ({ id: p.id, name: p.name, does: p.does, links: [{ label: p.action ?? `Open ${p.name}`, url: p.url }, ...p.links], product: p })),
  ...PROJECTS.map(({ id, name, does, links }) => ({ id, name, does, links })),
].map((s) => ({ ...s, stop: ('product' in s ? s.id : 'projects') as StopName, study: STUDIES[s.id] }));

export const subjectOf = (id: string) => SUBJECTS.find((s) => s.id === id);
export const pageOf = (id: string) => `/projects/${id}`;

/** What each stretch of a project's page is about, from top to bottom. The model opens as you arrive. */
export const beatsOf = ({ parts, flow }: Study): Beat[] => [
  { show: 'whole' },
  { show: 'whole' },
  ...parts.map((_, at): Beat => ({ show: 'part', at })),
  ...flow.steps.map((_, at): Beat => ({ show: 'flow', at })),
  { show: 'rest' },
];
