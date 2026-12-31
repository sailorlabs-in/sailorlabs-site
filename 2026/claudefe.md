# 2026 Journey Report: Umang Sailor

**Scope:** The specialization field was left as a placeholder, so I treated this as general. The evidence is almost entirely software work.

**Sources:** 47 local git repositories, Claude Code sessions, Antigravity, Codex and VS Code chat history, project docs, npm release dates, and live site checks.

### Gaps

- I found nothing about personal life (travel, health, family, events), so nothing here should imply any.
- Claude Code history only covers December. January to March rests mostly on commits.
- Gmail, Calendar, Drive, Slack and Notion weren't connected, and meetings weren't accessible.

**Confidence labels:** C = confirmed by a record, M = multiple pieces of evidence, I = interpretation.

## 1. Timeline

| When | What happened | Why it mattered | Status | Conf. |
| :-- | :-- | :-- | :-- | :-- |
| Jan 1 | First commit of the year: a state cleanup fix in the Checklist app | The year began with maintenance work | Completed | C |
| Jan–Feb | Checklist: media-pending logic, "worked by" tracking, landing page, cookie banner, Sentry | Main work project at the time | Completed | M |
| Feb 12 | Small Storybook component library | Early design-system practice | Experimental | C |
| Feb 18 | Started Work Time Tracker | A personal tool he kept improving all year | Ongoing | M |
| Feb 25–28 | Four Vibe Message npm releases (1.0.1–1.0.4) | His push notification package, first published Nov 2025, became active again | Completed | M |
| Feb 27 | Work Time Tracker began using Vibe Message | One of his products started powering another | Completed | C |
| Mar 5 | Began Exec-Connect UI work | The project that later dominated his year | Ongoing | M |
| Mar 10 | Vibe Message moved to a monorepo | First big restructuring | Completed | C |
| Apr 5 | Drip campaigns added; SDK 1.1.5 | Grew from a sender into a platform | Completed | M |
| Apr 13 | Asked Codex for a conversion-style landing page in a sailorlabs folder | Earliest SailorLabs trace found | Experimental | C |
| Apr 22–29 | NestJS practice, then Vibe Message's server moved to NestJS | Clear step into backend work | Completed | M |
| May 11–20 | Farming game with scriptable drones | Playful programming experiment | Experimental; folder no longer in workspace | M |
| May 21 | Last Checklist commits (job hold/release, arrival windows, signatures, PDFs) | End of a chapter | Completed | M |
| May 26 | NestJS auth and testing study projects | Deliberate learning | Completed | C |
| Jun 1 | Started RelayFlow, a real-time chat app | Largest personal project | Ongoing | M |
| Jun 4 – Jul 2 | BiteBot, an AI recipe assistant | Applied AI experiment | Experimental; folder no longer in workspace | M |
| Jun 8 | Calendar app with Google sync | One-day build, never committed | Experimental | M |
| Jun 11 | WebRTC voice and video for RelayFlow | Hard real-time engineering | Completed; quality not verified | M |
| Jun 15–16 | WeeRecruit: resume and job-description AI analysis | Short work contribution | Completed | C |
| Jun 24–27 | Set up Coolify, GitLab and Gitea containers | Started running his own infrastructure | GitLab domain live | M |
| Jul 1 | Cyber City VS Code theme suite (four themes) | A small, finished creative product | Completed; v1.1.0 on Nov 2 | M |
| Jul 9 | SailorScaler: wakes a desktop when a Raspberry Pi is overloaded | Most inventive infrastructure idea | Experimental; later removed from his site on purpose | M |
| Jul 14–15 | GitLab CI/CD learning and pipelines | Automated deployment practice | Experimental | M |
| Aug | Exec-Connect card ordering: drafts, credits, recipients | Large feature, tuned for 2,000+ recipients | Completed | M |
| Aug 24–26 | Playwright study | Start of a testing focus | Completed | M |
| Sep 3–7 | SailorLabs brief: a paper boat on a digital ocean | Gave his projects one identity | Planned; realised in Dec | C |
| Sep 10–14 | Ocean Folio, a 3D paper boat model, and a GSAP course app | Learned the skills the ocean site needed | Experimental | M |
| Sep 16 | First Sailboard attempt | Never committed | Abandoned, then restarted | M |
| Sep 23 | Installed VMware; Docker stopped working the same day | A memorable infrastructure failure | VMware removal script written | C |
| Oct 18–24 | Rebuilt Sailboard: 40 commits in a week | A second attempt that worked | Completed; no later commits | C |
| Oct 20–29 | Exec-Connect analytics and reports | Charts, exports, date logic | Completed | M |
| Oct 26 | BikeConnect mobile app prototype | First Expo app found this year | Experimental (mock data) | C |
| Nov 12–13 | Portfolio redesign; Vibe Message test suite | Design and quality on the same days | Portfolio branch unmerged | C |
| Nov 14 – Dec 16 | Exec-Connect Backoffice: login, audit logs, accounts, multi-company access | Became a real full-stack contributor | Merged | M |
| Dec 16 | RelayFlow overhaul: 53 distinct commits, his busiest day | Cookie auth, Argon2id, native-style mobile UI | Completed | C |
| Dec 18 | Restarted RelayFlow's native app in Rust and Slint | Rejected a web wrapper | Ongoing; mostly unbuilt | C |
| Dec 22–26 | Vibe Message rebuilt; SDK 1.2.0–1.2.2 | Biggest release, finished on Christmas Day | Completed | M |
| Dec 25–31 | Exec-Connect employee management | Frontend and backend, merged by Dec 31 | Completed | M |
| Dec 30–31 | SailorLabs 3D ocean site | September's idea became real | Completed; still evolving | M |

## 2. Major projects and experiences

### Exec-Connect (work, team project)

- **Purpose:** Employee communication platform covering messaging, celebrations, cards, analytics and administration.
- **Tools:** React, MUI, Redux Toolkit, Nx, NestJS, TypeORM, PostgreSQL, Redis.
- **Accomplished:** Card ordering, group automation, role-change events, analytics, much of the Backoffice, and employee management.
- **Challenges:** Time zones, long recipient lists, access rules, merge conflicts and repeated automated review comments.
- **End of 2026:** Active. His last feature merged on Dec 31. Colleagues built large parts, so don't show it as solo work.

### Checklist (work, team project)

- **Purpose:** Job checklists for technicians and admins.
- **Accomplished:** Offline and pending media handling, PDFs, signatures, arrival windows, CSV upload, job hold and release.
- **Challenges:** Slow uploads, render loops, and Mac and tablet quirks.
- **End of 2026:** His commits stop on May 21.

### Vibe Message (personal)

- **Purpose:** Web push notifications for developers, similar to Firebase Cloud Messaging.
- **Tools:** TypeScript SDK, NestJS, React, BullMQ, Redis, PostgreSQL, Docker, Kubernetes.
- **Accomplished:** 14 npm releases in 2026, drip campaigns, cron jobs, a self-hosted mode, an in-app inbox and React widgets.
- **Challenges:** iOS behaviour, cron timing, failing hooks that led to a forced push, and duplicate sends.
- **End of 2026:** Version 1.2.2, live.

### RelayFlow (personal)

- **Purpose:** Discord-style real-time messaging.
- **Tools:** Next.js, NestJS, Socket.IO, WebRTC, BullMQ, Redis, GSAP, Rust and Slint.
- **Accomplished:** Groups, roles, voice channels, reactions, installable mobile web app, admin tools and end-to-end tests.
- **Challenges:** A messy folder structure, laggy animations and permission bugs. He discarded the first native app code.
- **End of 2026:** Web app live. The native app has sign-in, loaders and toasts, but no working chat yet.

### SailorLabs (personal brand)

- **Purpose:** A home for free developer tools. Its brief says: "Make software that makes people want to make software."
- **Tools:** Next.js, TypeScript, three.js, custom shaders, music generated in code.
- **Accomplished:** A scroll-driven dive from the surface to a city on the seabed, with a boat, submarine, octopus and seal.
- **Challenges:** Rejected logos, a sea that looked too geometric, objects passing through each other, and an unconvincing submarine.
- **End of 2026:** The domain is live. I didn't check that it serves the Dec 31 version.

### Smaller projects

| Project | What it is | End of 2026 |
| :-- | :-- | :-- |
| Work Time Tracker | Offline timer, calendar, insights, PDF and Excel reports | Active |
| Sailboard | Collaborative whiteboard and notes | Quiet since Oct 24 |
| EJS Viewer | Email template editor | Redesigned Dec 30, live |
| Portfolio | Personal site | Two December redesigns, not on the main branch |
| Storage API | File storage service, rebuilt from Express to NestJS | Last updated Oct 15 |
| DreamStride (work) | Admin panel; small contributions including cookie login | Last commit Oct 28 |

## 3. Personal and professional growth

- **Frontend to full stack (M):** He made only five Exec-Connect backend commits before November. From November he had 167 non-merge commits on its main development branch.
- **Work lessons carried home (C):** He asked for RelayFlow's login to work the "same as" the Exec-Connect Backoffice. The same cookie and encryption approach then reached Vibe Message.
- **From features to architecture (M):** RelayFlow was reorganised using a work backend as reference. Vibe Message was then rebuilt to match RelayFlow.
- **Testing became a habit (M):** Playwright study in August led to large test suites in November and December, with an 85% coverage goal.
- **Stronger taste (C):** He rejected designs that looked AI-generated, too colourful or too "funky", and asked for specific fixes.
- **AI as a team (M):** Early chats fix single errors. By December he was directing groups of agents, writing handoff prompts and reviewing the results.
- **Direction (I):** Separate experiments gradually became one connected product family.

### Lessons

- Restarting can beat patching (Sailboard, native app).
- Heavy animation has a cost. He removed effects that were "frying the GPU".
- Build for real users. He added leave approval to his tracker, then removed it the same day because he isn't "the company owner".

## 4. Memorable moments

- **The two bookends:** Jan 1 is a state cleanup fix. Dec 31 fills a digital sea with "a coast, a seal and things that keep apart".
- **The Raspberry Pi that calls for help:** An overloaded Pi wakes a sleeping desktop.
- The day VMware broke Docker (Sep 23).
- **Sailboard's second launch:** An uncommitted attempt, then 40 commits in a week.
- The 53-commit day (Dec 16).
- **Christmas release:** Three SDK versions across Dec 24–25.
- **"No, not a web wrapper":** Choosing to rebuild every native screen in Rust.
- **Logo honesty:** He told the AI he isn't a logo designer, then kept refining until the boat felt balanced.
- **Racing the token limit:** "Tokens refilled now, go ahead and do magic" (lightly cleaned up).
- **The paper boat arrives:** Idea on Sep 3, 3D model on Sep 11, full ocean by Dec 30.

## 5. Visual storytelling suggestions

**Main metaphor:** a paper boat crossing an ocean over one year. This is his own symbol, not a generic one.

| Scene | Period | Visual |
| :-- | :-- | :-- |
| 1. Harbour | Jan–Feb | Desk at dawn, checklist pages, one sheet being folded |
| 2. First signals | Feb–May | Paper planes and speech bubbles (Vibe Message's logo) leaving the boat |
| 3. Busy waters | Jun | Chat bubbles, voice waves, a small farm drone, a recipe card |
| 4. Engine room | Jun–Jul | Glowing Raspberry Pi waking a large desktop; containers as cargo |
| 5. Neon coast | Jul | Cyber City skyline in light, dusk, dark and midnight |
| 6. Storm | Sep | Docker containers knocked loose, then stacked again |
| 7. Whiteboard island | Oct | A faded sketch redrawn with many live cursors |
| 8. The deep | Nov–Dec | Locks, keys and audit ledgers; the hull rebuilt underwater |
| 9. Arrival | Dec 30–31 | Boat above a glowing seabed city, with octopus, submarine and seal |

- **Palette:** deep navy, cobalt, amber and paper white, with brief neon for Cyber City.
- **Continuity:** the boat gains one patch, flag or light per project.
- **Avoid:** trophies, rising career charts, invented people, travel scenes and user numbers.
- **Client privacy:** if the GIF will be public, show work projects as generic objects, without client names.

## 6. Details for the final recap

- **Defining theme (I):** From fixing screens to building a fleet.
- **Biggest milestones**
  - Vibe Message 1.2, a full platform and SDK.
  - RelayFlow, from first commit to live product.
  - Full-stack delivery of major Exec-Connect Backoffice work.
  - The SailorLabs identity and 3D site.
- **Biggest challenge (I):** Bringing order to fast-growing projects while working full days. December's restructuring, security and testing work shows this best.
- **Most interesting experiment:** SailorScaler. The RelayFlow Rust client is the runner-up.
- **Most important learning (I):** Backend engineering with NestJS, including security, queues, data design and testing.

| Start of 2026 | End of 2026 |
| :-- | :-- |
| Mostly frontend fixes | Frontend, backend, infrastructure and 3D |
| Separate side projects | Connected products under SailorLabs |
| AI for single errors | AI agents directed and reviewed |
| Few automated tests in personal projects | Test suites with coverage goals |

**Activity:** about 1,511 distinct commits on 248 days, with December the largest month at 465. These are deduplicated by date and message, so treat them as approximate. AI tools helped with much of this work, so commits don't measure hand-written code.

**Closing message:**

> It started as a sheet of paper. By December, it had an ocean.

**Alternative:** "2026: launched, rebuilt, and kept afloat." This echoes the SailorLabs homepage.

## 7. Source confidence

- **Confirmed by a record:** commit dates, npm releases, merged pull requests, quoted messages, the VMware incident, and the SailorLabs brief.
- **Supported by multiple sources:** the Vibe Message, RelayFlow, Exec-Connect, Sailboard, Cyber City and SailorLabs storylines.
- **Interpretation:** the yearly theme, biggest challenge, most important learning, change in ambition, and any emotional tone.
- **Not verified:**
  - User numbers, or whether anyone else relies on these products.
  - Actual test coverage figures.
  - The Cyber City Marketplace listing.
  - SailorScaler running on real hardware.
  - Why BiteBot, the farm game and SailorScaler are no longer in the workspace.

> **For you, not the next agent:** while reading your chat history I found two credentials in plain text: a Resend API key (VS Code chat, Jul 22) and a Gmail app password (Claude session, Dec 30). I left both out of this report. If either still works, revoke it and create a new one.
