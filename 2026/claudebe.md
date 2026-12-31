# 2026 Year Report: Claude BE

**Specialization:** the field was left blank. I used Work / Software Engineering plus Personal Projects, because that is what the evidence covers.

**Sources:** git history from about 50 local repos, project docs, saved assistant notes, and Claude Code sessions.

### Limits

- Session transcripts only go back to 25 November, so everything earlier rests mainly on commits.
- Email, calendar, claude.ai chats and photos were not available, so there is no evidence about personal life.
- "Merged" and "live" come from local repo copies. I did not visit any site.

### Confidence labels

- **C:** confirmed by a record
- **M:** supported by several pieces of evidence
- **I:** my interpretation

## 1. Timeline

| When | What happened | Why it mattered | Status | Conf. |
| :-- | :-- | :-- | :-- | :-- |
| 1 Jan | First commits of the year, on the TMV Checklist frontend | The year opened with bug fixing on a product worked on since April 2025 | Completed | C |
| Jan–Feb | Checklist: slow-upload handling, cookie banner, testimonials, job screens | Main work focus | Completed | M |
| 12 Feb | Storybook trial | Interest in component systems | Experimental | C |
| 18 Feb | Started Work Time Tracker; overtime calculation added 23 Feb | A tool for tracking working hours | Ongoing | C |
| 25–27 Feb | Returned to Vibe Message (begun Nov 2025) and connected it to the tracker | First time one personal product powered another | Completed | M |
| 5 Mar | Joined the ExecConnect frontend: settings, messaging, scheduling | Start of the year's biggest work project | Completed | C |
| 10 Mar | Vibe Message became a monorepo | Began treating it as a platform | Completed | C |
| 7–8 Apr | EJS Viewer gained test emails, Docker and offline support | A small utility became a usable tool | Completed | C |
| 15–16 Apr | Portfolio: admin area, dynamic projects, custom 404 | First of several reworks | Completed | C |
| 25 Apr | Began moving the Vibe Message server to NestJS | Start of the NestJS thread | Completed (merged May) | M |
| 21 May | Last Checklist commits found | A long chapter closed | Work ended here in the records | C |
| 26 May | Practice NestJS projects, one with JWT login and tests | Deliberate backend study | Experimental | C |
| 29 May–27 Jun | Setup files for object storage, Coolify, GitLab and Gitea | Exploring self-hosting | Experimental | C (files), I (use) |
| 1 Jun | Started RelayFlow, a real-time chat app | About 100 commits that month | Ongoing | C |
| 15–16 Jun | Short stint on the WeeRecruit backend: résumé analysis, job descriptions | Backend and AI work at the job | Completed | C |
| 29 Jun | Vibe Message self-hosted edition with licensing | Others could run it on their own servers | Completed | M |
| 1 Jul | Cyber City Light, a VS Code theme | A creative side project | Completed (1.1.0 in Nov) | C |
| Jul–Oct | Occasional DreamStride admin work, including cookie-based login | Secondary work project | Completed | C |
| 17 Jul | Returned to the ExecConnect frontend; first backend commit 20 Jul | Start of the move across the stack | Ongoing | C |
| Aug | Cards, credits, drafts and AI messages in ExecConnect | Almost entirely a work month | Completed | C |
| 24–25 Aug | Playwright practice | Growing interest in testing | Experimental | C |
| 3–7 Sep | First SailorLabs site, with a 3D ocean prototype | The brand began to take shape | Prototype, later rebuilt | C |
| 10–26 Sep | Studied Bruno Simon's 3D portfolio code; trials with React Three Fiber and GSAP | Learned the motion skills used later | Experimental | M |
| 18–24 Oct | Built Sailboard, a collaborative whiteboard: 25 commits in the first two days | The most intense single build | Working build, no commits since | C |
| 26 Oct | BikeConnect, an Expo mobile app | First mobile attempt found this year | Experimental, one commit | C |
| 2–12 Nov | No commits, the longest gap of the year | Reason unknown | n/a | C |
| 12–13 Nov | Portfolio redesigned with GSAP motion | Used September's practice | Completed, redesigned again in Dec | C |
| 13–14 Nov | Began the ExecConnect Backoffice backend | Took on a full backend foundation | Merged to develop in Dec | M |
| 3 Dec | Automated quarterly access reviews | Compliance-focused engineering | Merged to develop | M |
| 16 Dec | Busiest day found: 53 commits, mostly RelayFlow | Start of a year-end rebuild | Completed | C |
| 18 Dec | Rust desktop version of RelayFlow | A new language and platform | Ongoing, paused after sign-in | C |
| 22–25 Dec | Vibe Message restructured, frontend rebuilt, SDK 1.2 added, then rolled out to RelayFlow and the tracker | The personal products matured together | Completed | M |
| 25 Dec | Portfolio redesigned around signal flags, then made more formal | Looking for the right voice | Completed on a branch | C |
| 24–30 Dec | Manual Employee Management in ExecConnect (add, edit, deactivate) | Worked across backend and frontend | Merged to develop 30 Dec | M |
| 30 Dec | Rebuilt the SailorLabs site with a sea, animals, a seabed city and a paper boat | Brought the year's products into one place | Ongoing | C |
| 31 Dec | Added a coast and a seal to the site; prepared a database safety change at work | Still building on the last day | Ongoing (work change not committed) | C |

## 2. Major projects

### ExecConnect (work)

- **Purpose:** helps company leaders stay in touch with employees through messages, celebrations and cards.
- **Tools:** React, NestJS, TypeORM, PostgreSQL, Redis.
- **Accomplished:**
  - Frontend for messaging, cards, analytics and the admin panel.
  - From November, the Backoffice foundation: login, invites, audit log, access reviews, accounts.
- **Challenges:** many review rounds, separating customers' data, audit requirements, and scope that shifted between client documents.
- **End of 2026:** Backoffice and employee management are merged to develop. Neither appears in the local copies of the UAT or production branches.
- **Context:** this is a team project, so credit should be shared.

### Vibe Message (personal)

- **Purpose:** web push notifications for any website.
- **Tools:** NestJS, React, PostgreSQL, Redis, BullMQ, Docker, Kubernetes.
- **Accomplished:** hosted and self-hosted versions, a rebuilt frontend, and SDK 1.2.2 in the repo.
- **Challenges:** repeated packaging fixes, three architecture changes, and delivery and scheduling bugs.
- **End of 2026:** active, and used by two of the other apps.

### RelayFlow (personal)

- **Purpose:** real-time chat for friends and groups.
- **Tools:** Next.js, NestJS, Socket.IO, Redis; Rust and Slint for desktop.
- **Accomplished:** groups, roles, channels, push alerts, a mobile layout and end-to-end tests.
- **Challenges:** laggy animations, and a user-data leak found and fixed on 18 December.
- **End of 2026:** web app active; desktop app partly built.

### SailorLabs (personal brand)

- **Purpose:** a home for the personal products.
- **Tools:** Next.js, TypeScript, three.js.
- **Accomplished:** a brand kit and an interactive 3D sea where visitors dive past each product.
- **Challenges:** the September prototype was set aside, and early logo ideas were rejected.
- **End of 2026:** tagged 0.1 and still changing. I could not confirm it is public.

### Smaller projects

| Project | Purpose | Tools | End of 2026 |
| :-- | :-- | :-- | :-- |
| Work Time Tracker | Hours, overtime, leave, salary | Next.js, Prisma | Active |
| Sailboard | Shared whiteboard and notes | React, NestJS, Redis | No commits since 24 Oct |
| EJS Viewer | Preview and test email templates | React, CodeMirror, Express | Redesigned 30 Dec |
| Portfolio | Personal site | Next.js, MongoDB, GSAP | Redesigned in Nov and Dec |
| Storage API | File storage service | Moved from Express to NestJS in June | Signed links added in Oct |
| Cyber City Light | VS Code themes | Theme JSON | Version 1.1.0 |

## 3. Growth

- **Frontend to full stack (M):** January was frontend work. By November the job included designing a backend foundation. In between came the Vibe Message move, the practice projects and RelayFlow. This built on earlier Express work from 2025.
- **From features to foundations (M):** later commits focus on tests, access control, audit logs, rate limits and safe data deletion.
- **Security awareness (C):** in December, several personal projects had secrets removed from tracked files, and logins were strengthened.
- **Motion and 3D (M):** September's experiments led to November's portfolio and December's 3D sea.
- **Working with AI (C):** by December, AI agents were part of the daily process, guided by written rules and firm feedback. This partly explains December's high commit count.
- **Direction (I):** separate experiments became a connected family of products under one name.
- **Lessons (I):** rebuilding is part of the process, a first version is rarely the final one, and shared foundations make later projects faster.

## 4. Memorable moments

- **The paper boat.** The SailorLabs site folds a sheet of paper into a boat. (C)
- **One product powering another.** Vibe Message sent the tracker's notifications in February and RelayFlow's in June. (M)
- **The Sailboard weekend.** A collaborative whiteboard took shape on 18–19 October. (C)
- **The Rust decision.** The easy route of wrapping the website was rejected in favour of rebuilding every screen natively. (C)
- **"Too funky."** The Christmas Day portfolio redesign was sent back to be more formal but still eye-catching. (C)
- **Out of the mess.** On 30 December, a request to turn an "AI generated mess" into the intended site led to the 3D sea. (C)
- **Racing the token limit.** "Still 4% tokens left" during the Rust work. (C)
- **The last-day seal.** A seal and a coastline joined the sea on 31 December. (C)

## 5. Visual storytelling

**Main metaphor:** a voyage. It comes from the SailorLabs name, Sailboard, the signal flags and the paper boat.

| Scene | Visual | Represents |
| :-- | :-- | :-- |
| 1. Harbour | A desk by the water, checklist pages on a monitor | January, Checklist |
| 2. Folding | A page becomes a paper boat; a bell rings aboard | Tracker and Vibe Message |
| 3. Below deck | An engine room of pipes and gears lights up | Learning backend work |
| 4. Signals | Chat bubbles pass between boats | RelayFlow in June |
| 5. Neon coast | A glowing city skyline | Cyber City Light |
| 6. Chart table | Many cursors draw one map | Sailboard in October |
| 7. Still water | The boat drifts quietly | The November pause |
| 8. Shipyard | A strong hull is built, with locks and a logbook | Backoffice, security, audit log |
| 9. Rebuild | The paper boat is refitted in a December storm of commits | Year-end rebuilds |
| 10. Open sea | A small fleet, a seal and a city under the waves | SailorLabs on 31 December |

**Recurring details:** a commit counter, a signal bell, signal flags, and a lantern for late sessions (81 commits landed after 10 pm).

**Numbers for the GIF:** about 1,490 commits on 248 days, with 458 in December. Treat these as approximate, since they include some automated checkpoints and may count rebased work twice.

## 6. For the final recap

- **Defining theme:** from building screens to building the whole ship. (I)
- **Biggest milestones:**
  - ExecConnect Backoffice foundation merged to develop
  - Vibe Message growing into a hosted and self-hosted platform
  - RelayFlow built from nothing
  - SailorLabs becoming a real brand and site
- **Biggest challenge:** the Backoffice, for its security, audit and review demands. (I)
- **Most interesting experiment:** rebuilding RelayFlow natively in Rust. (I)
- **Most important learning:** NestJS and backend design, from April's migration to November's work. (I)
- **Beginning vs end:** January was fixing screens in one work product. December was owning backend foundations at work and running a family of connected products at home. (M)
- **Closing message:** "2026: I folded a page into a boat, and it learned to sail."

## 7. Notes for the combining agent

- **Weakest evidence:** motives, feelings, the November pause and how far the self-hosted servers were used. Do not present these as facts.
- **Do not claim:** that Backoffice reached production, that the Rust app is finished, or that Sailboard and BikeConnect launched.
- **Not this person's work:** the folio repo is Bruno Simon's, and the two E-Funders repos belong to other developers. One of them was reviewed on 29 December.
- **Privacy:** if the GIF will be public, leave out employer and client names, ticket numbers and work screenshots.
- **Gap to fill:** personal life needs another researcher or the user's own memories.
