# 04 — INFORMATION ARCHITECTURE & SCROLLYTELLING SITEMAP

> *"The visitor is not browsing SailorLabs. They are sailing through it. The paper boat is the continuity device: each scroll is not simply moving down a page, but descending through increasingly technical layers of the laboratory—from curiosity, to philosophy, to products, to experiments, to human craft, and finally to open contribution."*

---

```
                                    ⚓
                                SAILORLABS
                 SCROLLYTELLING EXPEDITION ARCHITECTURE (0–850vh)

    DEPTH (m)    SCROLL (vh)      ZONE & NARRATIVE ARCHETYPE              EMOTIONAL STATE
    ───────────────────────────────────────────────────────────────────────────────────────
    [ 000m ]      0 – 100vh       01 // SURFACE HARBOR                    Curiosity
                                  "Build beyond the subscription wall."   ("What is this?")
                                          │
                                          ▼  [Waterline Dive]
    [ 140m ]    100 – 220vh       02 // THE LOGIC TRENCH                  Recognition
                                  "Software you can understand."          ("Why does this exist?")
                                          │
                                          ▼  [Sonar Radar Wave]
    [ 320m ]    220 – 450vh       03 // THE RESEARCH DOCKS                Confidence
                                  "Ideas enter. Useful software leaves."  ("Is it actually useful?")
                                          │
                                          ▼  [Current Drift]
    [ 500m ]    450 – 600vh       04 // EXPERIMENTAL SANDBOX              Discovery
                                  "Small tools. Large surface area."      ("What else is here?")
                                          │
                                          ▼  [Abyssal Workbench]
    [ 650m ]    600 – 720vh       05 // THE BUILDER'S LOG                 Trust
                                  "Every tool has a story before README." ("Who made this & why?")
                                          │
                                          ▼  [Dawn Horizon Emergence]
    [ 850m ]    720 – 850vh       06 // THE HORIZON TERMINAL              Agency
                                  "The lab is open. Now build."           ("What can I build?")
    ───────────────────────────────────────────────────────────────────────────────────────
                      PERSISTENT INSTRUMENT HUD: FIXED TOP & BOTTOM
```

---

## 1. Master Scrollytelling Architecture

### 1.1 The Core Experience Metaphor
Traditional SaaS websites deploy a rigid marketing funnel: **Hero → Feature Bento Grid → Social Proof / Logos → Pricing Tier Cards → Giant Footer**.

SailorLabs completely inverts this paradigm. The homepage is an **oceanographic expedition**:
- **Continuous Coordinate Space**: The viewport does not "jump" between disjointed sections. Instead, a unified virtual camera tracks the **Origami Paper Boat** descending from the bright, wave-tossed surface into the deep bioluminescent research trenches, before surfacing into the dawn horizon.
- **Scroll as Steering Wheel**: Scrolling drives physical kinematics. Velocity pushes water displacement waves, pitches the hull of the boat, activates sonar ping waveforms, and pans telemetry lenses over floating research platforms.
- **The Emotional Arc**: The visitor transitions from a passive spectator watching a toy boat into an active engineer typing inside a live production terminal.

### 1.2 Progression Matrix (Depth, Narrative, & Psychology)

| Zone ID | Depth (m) | Scroll Range | Spatial Zone Name | Visitor Psychological State | Core Question Answered | Visual Atmosphere |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | `000m – 100m` | `0 – 100vh` | **Surface Harbor** | Curiosity & Wonder | *"What is this world?"* | Sunlight, warm highlights, ivory paper, undulating soft swell waves. |
| **02** | `100m – 220m` | `100 – 220vh` | **The Logic Trench** | Recognition & Alignment | *"Why does this exist?"* | Dark navy abyss, silent void, bioluminescent green sonar pulses. |
| **03** | `220m – 450m` | `220 – 450vh` | **The Research Docks** | Technical Confidence | *"Is it actually useful?"* | Underwater industrial stations, cyan telemetry beams, live UI sandboxes. |
| **04** | `450m – 600m` | `450 – 600vh` | **Experimental Sandbox** | Playful Discovery | *"What else is here?"* | Floating glass specimen containers, physics collision debris, npm capsules. |
| **05** | `600m – 720m` | `600 – 720vh` | **The Builder's Log** | Human Trust & Authenticity | *"Who made this and why?"* | Warm desk lantern glow, blueprint schematics, subscription tax dissolution. |
| **06** | `720m – 850m` | `720 – 850vh` | **The Horizon Terminal** | Creative Agency & Empowerment | *"What can I build with it?"* | Deep horizon dawn, radiant cyan aurora, interactive command console. |

---

## 2. Global Narrative Arc: The Six Sentences

The entire SailorLabs expedition unfolds as six sequential philosophical realizations:

```
           "Something is wrong with the way we build software."
                                    ↓
                 "So we went looking for a better way."
                                    ↓
                   "We started building useful tools."
                                    ↓
                     "Then we started experimenting."
                                    ↓
            "We opened the workshop and showed how we build."
                                    ↓
                      "Now the laboratory is yours."
```

---

## 3. Detailed Section-by-Section Blueprint

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│ SECTION 01: SURFACE HARBOR                                            [ 0vh to 100vh ]  │
│ Depth: 000m to 100m // Psychological Hook: Curiosity                                    │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

### Section 01: Surface Harbor (Hero)

#### 1. Narrative Purpose & Opening Sequence
The goal of the Surface Harbor is not to pitch a SaaS product, but to establish a world. The user must immediately recognize that this is a handcrafted piece of digital art and engineering.
- **Initial State (0vh scroll)**: Screen begins in near-total obsidian darkness (`#03070c`). A faint lunar light beam strikes the water. A solitary, low-poly origami paper boat (`#F7F5F0`) floats gently on the surface.
- **Kinetic Wave Hook**: As the user begins scrolling (or moves the cursor), a physical Gerstner water swell rises. The wave carries the paper boat forward, pitching and rolling its prow by `+12°`. The hero headline typography emerges directly from the water plane, oscillating with the wave crests.
- **The Diving Transition**: At `80vh–100vh`, the text fades out, the water surface moves upward past the camera, water refraction shaders engage, and the paper boat tilts downward `35°` into the deep.

#### 2. Headline, Subheadline & Microcopy System
- **Kicker / Eyebrow**: `+ A SMALL LAB FOR LARGE CURRENTS // EST. 2024 NORTH ATLANTIC`
- **Primary Monumental Headline**:
  ```
  BUILD
  BEYOND
  THE SURFACE.
  ```
  *(Rendered in massive display grotesque font with hollow outlined stroke on "BEYOND" and a bioluminescent cyan period).*
- **Subheadline**:
  > *"Open tools. Experimental software. Developer-first infrastructure. Built for people who would rather spend their money building things than subscribing to them."*
- **Primary Action Cluster**:
  - `[ Explore the Lab ↓ ]` — Primary high-contrast cyan button (`bg-[#64ffda] text-[#03100e] hover:bg-[#a1ffe8]`). Triggers programmatic smooth scroll to Section 03 (`220vh`).
  - `[ Read Our Manifesto → ]` — Quiet ghost button with hairline border. Jumps to Section 02 (`100vh`).
- **Footer Telemetry Microcopy**: `SCROLL TO DESCEND ▼ // LAT: 42°21'06.0"N // LON: 71°03'46.0"W`

#### 3. 3D Scene Choreography & WebGL State
- **Camera Track**: Position `[0.0, 1.4, 4.2]`, LookAt `[0.0, 0.2, 0.0]`. FOV `45°`.
- **Water Shading**: Vertex-displaced Gerstner wave surface with Fresnel foam highlights, soft translucency, and sky dome reflections.
- **Boat Kinematics**: Rigid-body buoyancy simulation with roll damping `0.82`, pitch damping `0.88`, emitting a particle foam wake along its stern.
- **Lighting**: Key directional moon/sun light (`#edf6f5` at 1.8 intensity), soft cyan fill light from below (`#64ffda` at 0.35 intensity).

#### 4. DOM Hierarchy & Component Structure
```html
<section id="top" class="section-shell hero" data-zone="01" data-depth="0">
  <div class="hero-meta mono">
    <span>EST. 2024 / NORTH ATLANTIC</span>
    <span>FIELD NOTE 001</span>
  </div>
  <div class="hero-content">
    <p class="kicker"><span class="crosshair">+</span> A SMALL LAB FOR LARGE CURRENTS</p>
    <h1>BUILD<br /><em>BEYOND</em><br />THE SURFACE<span class="cyan-dot">.</span></h1>
    <p class="hero-copy">Open tools for developers who want their software to feel less like a machine and more like a living system.</p>
    <div class="button-row">
      <button class="button-primary" data-action="jump-docks">Explore the lab <ArrowDownRight /></button>
      <button class="button-quiet" data-action="jump-manifesto">Read our manifesto <ArrowRight /></button>
    </div>
  </div>
  <div class="hero-foot mono">
    <span>SCROLL TO DESCEND</span>
    <ChevronDown class="animate-bounce" />
    <span class="hero-coord">42°21'06.0"N / 71°03'46.0"W</span>
  </div>
  <div class="signal-grid" aria-hidden="true"></div>
</section>
```

---

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│ SECTION 02: THE LOGIC TRENCH                                         [ 100vh to 220vh ] │
│ Depth: 100m to 220m // Psychological State: Recognition & Purpose                        │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

### Section 02: The Logic Trench (Anti-Slop Manifesto)

#### 1. Narrative Purpose & Storytelling Sequence
The Logic Trench is the philosophical engine of SailorLabs. As the vessel descends, all sunlight fades. The ambient particle count drops. The environment turns into an acoustic ocean void.
- **Opening Shock**: A stark monospace statement fades into the center of the dark screen:
  > *"THE INTERNET HAS TOO MUCH SOFTWARE."*
  *(200ms pause)*
  > *"And somehow, developers still need to rebuild the same things."*
- **Interactive Sonar Radar Mechanism**: As the visitor scrolls between `120vh` and `200vh`, the paper boat emits radial sonar pings (`sonar-ring`). Each sonar wave physically sweeps through the darkness, illuminating one of the **Four Anti-Slop Principles** in high-contrast cyan and bone white.

#### 2. The Four Anti-Slop Principles
1. **`01 // NO ARTIFICIAL COMPLEXITY`**  
   *If a package can be 300 lines, it shouldn't be 30,000. We build software that respects your mental bandwidth.*
2. **`02 // NO SUBSCRIPTION HOSTAGE SITUATIONS`**  
   *A useful developer tool shouldn't require a monthly recurring credit card authorization before it provides utility.*
3. **`03 // NO BLACK BOXES`**  
   *Read the source. Inspect the data flow. Understand the state machine. Fork the repository if you want.*
4. **`04 // NO CARGO-CULT ENGINEERING`**  
   *We build because something genuinely ought to exist—not because a Silicon Valley trend cycle dictates it.*

#### 3. Headline & Copy System
- **Section Label**: `02 / MANIFESTO // THE WATERLINE`
- **Primary Headline**:
  ```
  SOFTWARE SHOULD BE
  SOMETHING YOU CAN
  UNDERSTAND.
  ```
- **Subheadline**:
  > *"SailorLabs explores the space between an idea and a production-ready tool—building software that stays accessible, inspectable, and useful."*
- **Comparative Card Matrix**:
  - **The Usual Way (Muted Card)**: *"More abstraction. Less understanding. Layers of enterprise ceremony between the person and the thing they are trying to build."*
  - **The Sailor Way (Active Cyan Glow Card)**: *"More agency. Less noise. Small, sharp primitives that keep you close to the current. You decide where to go."*

#### 4. 3D Scene Choreography
- **Camera Track**: Camera descends vertically: `[0.0, -2.5, 4.0]`. Ambient fog density increases (`exp2` fog, density `0.045`, color `#020609`).
- **Boat Role**: The boat is rendered as a crisp, back-lit silhouette. Bioluminescent cyan rings expand dynamically from its keel, casting real-time point-light attenuation across passing underwater debris.

---

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│ SECTION 03: THE RESEARCH DOCKS                                       [ 220vh to 450vh ] │
│ Depth: 220m to 450m // Psychological State: Confidence & Credibility                     │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

### Section 03: The Research Docks (Flagship Products)

#### 1. Narrative Purpose & Worldbuilding
Philosophy without execution is hollow. The Research Docks are where SailorLabs proves its credibility: *"Enough philosophy. Show me what you built."*
The oceanic void gives way to an illuminated submerged research facility. The three flagship tools are modeled not as conventional flat marketing cards, but as **physical underwater mooring stations / atolls**:
- The visitor's paper boat physically sails from **Dock 01** to **Dock 02**, and finally to **Dock 03**.
- Hovering or scrolling to a dock switches the boat's orientation, triggers station floodlights, and mounts an interactive in-situ simulation sandbox.

#### 2. The Flagship Product Stations

```
                     [ DOCK 01: RELAYFLOW ]
                        Status: STABLE
                 Signal routing & event streams
                                │
                                ▼
                   [ DOCK 02: SAILORSCALER ]
                        Status: ACTIVE
                 Zero-loss dynamic image scale
                                │
                                ▼
                     [ DOCK 03: BLOGFORGE ]
                     Status: EXPERIMENTAL
                 Markdown-to-graph publication
```

##### Station 01: RelayFlow (Communications Station)
- **Status Badge**: `RESEARCH STATUS // STABLE`
- **Headline**: `RELAYFLOW`
- **Tagline**: *"Route the message. Lose the complexity."*
- **Technical Description**: A developer-friendly communication and workflow layer designed around composable pipeline primitives. Replaces bloated pub/sub message brokers with a lightweight local dev engine.
- **Architectural Schematic**:
  ```
  [ RAW INPUT ] ──► [ RELAYFLOW ENGINE ] ──┬──► API ENDPOINT
                                           ├──► CRON JOB QUEUE
                                           └──► SECURE WEBHOOK
  ```
- **Live Interactive Sandbox**: Displays real-time signal processing (`SIGNAL / 0.84`) with animated radar ping rings and live status packet readouts.
- **Call-to-Action**: `[ Inspect RelayFlow → ]` (Opens interactive modal / GitHub repo).

##### Station 02: SailorScaler (Dynamic Scale Station)
- **Status Badge**: `RESEARCH STATUS // ACTIVE`
- **Headline**: `SAILORSCALER`
- **Tagline**: *"Scale the system. Not the complexity."*
- **Technical Description**: Lightweight in-browser and edge image/asset optimization pipeline. Provides instant WebP/AVIF transformation, SVG rasterization, and responsive srcset generation with zero server overhead.
- **Architectural Schematic**:
  ```
  [ HIGH-RES ASSET ] ──► [ ADAPTIVE SCALER ] ──┬──► MOBILE (400w)
                                               ├──► TABLET (800w)
                                               └──► DESKTOP (1600w)
  ```
- **Live Interactive Sandbox**: Displays active stream currents (`CURRENT / STABLE`) with dynamic mesh compression simulator.
- **Call-to-Action**: `[ Explore the System → ]`.

##### Station 03: BlogForge (Publishing Engine Station)
- **Status Badge**: `RESEARCH STATUS // EXPERIMENTAL`
- **Headline**: `BLOGFORGE`
- **Tagline**: *"From markdown to something worth reading."*
- **Technical Description**: A high-speed content pipeline toolkit for technical writers who want to own their static graph instead of surrendering their identity to third-party subscription blogging silos.
- **Architectural Schematic**:
  ```
  [ RAW MARKDOWN ] ──► [ AST PARSER ] ──► [ CONTENT GRAPH ] ──► [ STATIC HTML/RSS ]
  ```
- **Live Interactive Sandbox**: Displays parse velocity (`VELOCITY / 1.2`) with live Markdown-to-DOM syntax tree preview.
- **Call-to-Action**: `[ Open the Forge → ]`.

#### 3. 3D Scene Choreography
- **Camera Track**: Panning spline track across 3 distinct waypoints:
  - `Dock 01 Waypoint`: `[-1.8, -5.0, 3.5]`, Boat docked at Station 01.
  - `Dock 02 Waypoint`: `[0.0, -7.2, 3.5]`, Boat traversing intermediate power conduits.
  - `Dock 03 Waypoint`: `[1.8, -9.4, 3.5]`, Boat anchored by Station 03 mooring buoy.
- **Environmental Shaders**: Volumetric light cones cast from dock floodlights; glowing fiber-optic data cables snake along the sea floor.

---

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│ SECTION 04: EXPERIMENTAL SANDBOX                                     [ 450vh to 600vh ] │
│ Depth: 450m to 600m // Psychological State: Playful Discovery                            │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

### Section 04: Experimental Sandbox (NPM Micro-Packages)

#### 1. Narrative Purpose & Philosophy
The Sandbox is the playful, delightfully disorganized wing of SailorLabs:
> *"Not everything needs to become a multi-million-dollar platform. Sometimes the best software is a single focused utility that does one job cleanly, installs in 200ms, and never breaks."*

#### 2. The Specimen Container Matrix
Instead of a generic SaaS feature table, tools are displayed as **Scientific Specimen Jars** floating in the ocean trench. Each container reveals its file size, dependency count, license, and one-click npm installation string.

```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                            EXPERIMENTAL SPECIMEN MATRIX                              │
├──────────────────────────┬──────────────────────────┬────────────────────────────────┤
│ 01 // @sailorlabs/sonar  │ 02 // @sailorlabs/tide   │ 03 // @sailorlabs/depth        │
│ Perceptual event streams │ Reactive state currents  │ Spatial 3D data primitives     │
│ 2.4 KB // 0 deps // MIT  │ 1.8 KB // 0 deps // MIT  │ 0.9 KB // 0 deps // MIT        │
├──────────────────────────┼──────────────────────────┼────────────────────────────────┤
│ 04 // @sailorlabs/wake   │ 05 // @sailorlabs/slugger│ 06 // @sailorlabs/jsonkit      │
│ Kinetic motion physics   │ Fast URL-safe slug engine│ Zero-dep nested JSON parser    │
│ 3.1 KB // 0 deps // MIT  │ 2.1 KB // 0 deps // MIT  │ 4.8 KB // 0 deps // MIT        │
└──────────────────────────┴──────────────────────────┴────────────────────────────────┘
```

#### 3. Interactive Mechanics
- **Specimen Interaction**: Hovering over a card triggers an upward floating buoyancy animation and reveals a quick-copy command button (`npm i @sailorlabs/...`).
- **Inspection Drawer**: Clicking a specimen triggers an overlay showing the exact TypeScript interface, bundle size breakdown, and interactive sandbox preview.
- **Copy Feedback**: Clicking copy fires an instantaneous green terminal prompt flash: `[ COPIED TO CLIPBOARD // 0 DEPS ]`.

#### 4. 3D Scene Choreography
- **Camera Track**: Moves through a floating cloud of translucent geometric glass capsules (`[0.0, -12.0, 3.8]`).
- **Physics Interaction**: As the paper boat navigates through the space, light cursor movements push nearby specimen capsules away with elastic physics damping.

---

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│ SECTION 05: THE BUILDER'S LOG                                        [ 600vh to 720vh ] │
│ Depth: 600m to 720m // Psychological State: Human Trust & Ethos                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

### Section 05: The Builder's Log (Ethos & Subscription Tax)

#### 1. Narrative Purpose & Visual Metaphor
After futuristic laboratory visuals, Section 05 deliberately strips away the high-tech veneer to reveal the **human beings** behind the laboratory.
- **The Visual Metaphor**: The environment resembles an illuminated naval engineer's workbench submerged in deep waters: open notebooks, graphite sketches, coffee cup, git commit log, and physical architecture blueprints.
- **The Paper Boat's Position**: The boat rests gently on the edge of the drafting table, anchored beside an open build log.

#### 2. Copy & Ethos System
- **Section Eyebrow**: `05 / BUILDER LOG // WHY WE'RE HERE`
- **Headline**:
  ```
  EVERY TOOL HAS A STORY
  BEFORE IT HAS A README.
  ```
- **Subheadline**:
  > *"SailorLabs is built in public, through prototypes, broken builds, questionable ideas, refactors, and the occasional thing that actually works."*
- **Behind-the-Scenes Build Flow**:
  ```
  IDEA ──► PROTOTYPE ──► BREAK IT ──► REFACTOR ──► DOCUMENT ──► SHIP
  ```
- **Expandable Build Log Item**:
  - `LOG_0042 // The First RelayFlow Prototype`: *"It worked. Unfortunately, nobody on the team could understand why. Three total architectural rewrites later, the core engine was reduced from 2,400 lines down to 310 lines."*

#### 3. The Zero-Subscription Pledge & Software Tax Meter
A central interactive highlight of the section is the **Monthly Software Tax Meter**:
```
┌───────────────────────────────────────────────┐
│            THE MONTHLY SOFTWARE TAX           │
│                                               │
│    Cloud Database Fee ............. $20/mo    │
│    Form Handling Wrapper .......... $20/mo    │
│    Asset Optimizer Tier ........... $15/mo    │
│    Monitoring Dashboard ........... $30/mo    │
│    Content CMS Seat ............... $12/mo    │
│    CLI Telemetry Tool ............. $25/mo    │
│    ───────────────────────────────────────    │
│    TOTAL MONTHLY RECURRING ........ $122/mo   │
│                                               │
│             VS. SAILORLABS                    │
│             $0.00 / FOREVER                   │
└───────────────────────────────────────────────┘
```
- **Particle Dissolution Effect**: When the visitor reaches `680vh`, the `$122/month` figure dissolves into red-orange digital embers that dissipate into the water, replaced by an illuminated `$0.00` in bioluminescent cyan.
- **Supporting Ethos Text**:
  > *"Builders should not have to rent their tools. We build accessible, transparent software with a bias toward eliminating subscription toll gates wherever possible."*

#### 4. Live Community Metrics
- `14` — Experiments Shipped
- `8.2k` — Builders Aboard & Exploring
- `∞` — Uncharted Routes Remaining

---

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│ SECTION 06: THE HORIZON TERMINAL                                     [ 720vh to 850vh ] │
│ Depth: 720m to 850m // Psychological State: Creative Agency & Action                     │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

### Section 06: The Horizon Terminal (Interactive Console & Launch)

#### 1. Narrative Purpose & Climax
The boat reaches the deepest oceanic threshold—and then the trench floor drops away. The underwater gloom dissipates. A vast dawn horizon opens up under the sea.
- The visitor has completed the journey through understanding, tools, and craftsmanship.
- Now, the visitor is handed the steering wheel: **"Now build something yourself."**

#### 2. Interactive Terminal Engine (`TerminalWindow`)
A retro-futuristic, floating WebGL/DOM terminal console anchored at the center of the viewport:
```
┌────────────────────────────────────────────────────────────────────────────┐
│ [● ● ●] HORIZON // TERMINAL                               CONNECTED // 12ms│
├────────────────────────────────────────────────────────────────────────────┤
│ sailor@horizon:~$ connect --lab                                            │
│ > handshake accepted. encrypted channel online.                            │
│ > telemetry: depth 850m // coordinates verified.                           │
│                                                                            │
│ sailor@horizon:~$ help                                                     │
│ > available commands:                                                      │
│ >   explore <tool>   - inspect RelayFlow, SailorScaler, BlogForge          │
│ >   install <pkg>    - copy npm install script to clipboard                │
│ >   fleet            - display live GitHub stars and contributor metrics   │
│ >   launch           - initialize new SailorLabs project scaffold          │
│ >   clear            - reset terminal session buffer                       │
│                                                                            │
│ sailor@horizon:~$ _ [type a command or click an action below]              │
└────────────────────────────────────────────────────────────────────────────┘
```

#### 3. Command Execution Matrix
| Command | System Response Action |
| :--- | :--- |
| `help` | Outputs list of executable commands and usage syntax. |
| `explore relayflow` | Displays interactive feature summary and deep link to repository. |
| `npm install @sailorlabs/sonar` | Copies command to user clipboard and prints `✓ 2.4KB package ready`. |
| `fleet` | Prints real-time GitHub fleet metrics (Stars: 1,284, Contributors: 38). |
| `ping` | Returns `> pong // 12ms round-trip latency`. |
| `launch` | Prints `> trajectory locked. Welcome aboard, Sailor.` and highlights quick-start guide. |
| `clear` | Wipes the terminal history buffer. |

#### 4. Quick Action Button Cluster & Community Signal Fleet
- Direct Action Buttons below terminal:
  - `[ Launch a Project (Play icon) ]` — Executes `launch` in terminal.
  - `[ View on GitHub (External link) ]` — Opens `github.com/sailorlabs`.
  - `[ Reset Terminal (RotateCcw icon) ]` — Restores initial handshake prompt.
- **GitHub Fleet Metric Badge**:
  ```
  ┌───────────────────────────────────────────────────────┐
  │ ★ 1,284 GitHub Stars        ↗ 38 Active Contributors  │
  │ ⬡ 17 Published Packages     ◉ 42 Open Experiments     │
  └───────────────────────────────────────────────────────┘
  ```

#### 5. Final Departure & Epilogue
At the absolute bottom of the page (`850vh`), the camera pulls back smoothly into an aerial perspective. The entire 850-meter descent is revealed as a miniature vertical nautical chart.
- **Final Parting Thought**:
  > *"You didn't reach the end of the map. You reached the departure point.*  
  > *Build something worth sailing toward."*

---

## 4. Persistent Navigational HUD Specification

The HUD is the visitor’s nautical instrument panel. It remains fixed to the screen edges, maintaining spatial orientation without cluttering the 3D cinematic canvas.

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│ ⚓ SAILORLABS.IN   [● LAB ONLINE]          DEPTH: 0472m // 60 FPS         MANIFESTO  LAB  PKGS  GH │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘
                                                 │
                                         [ VIEWPORT CANVAS ]
                                                 │
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│ [🔊 SOUND ON]   [◎ MOTION ON]            03/06 // RESEARCH DOCKS     LAT 42.10°N // LON 71.05°W │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 4.1 Top Navigation HUD (`.hud-top`)
- **Dimensions**: Fixed `height: 62px`, `inset: 0 0 auto 0`, `z-index: 50`.
- **Styling**: `rgba(3, 7, 12, 0.82)` with `backdrop-filter: blur(14px)`, hairline border `1px solid rgba(164, 213, 209, 0.15)`.
- **Left Cluster (Brand Identity)**:
  - Custom CSS/SVG Origami Boat Mark (3 faceted polygons in cyan hairline stroke).
  - Wordmark: `SAILORLABS` (`#edf6f5`) with `.IN` suffix (`#829496`). Clicking returns to `0vh`.
  - Live Status Beacon: Glowing emerald dot (`#8effbd`, box-shadow `0 0 10px #8effbd`) with text `LAB ONLINE`.
- **Center Cluster (Dynamic Depth Gauge)**:
  - Monospace readout: `DEPTH: 0472m // 60 FPS`.
  - Dynamic Formula: `depth = Math.round(42 + scrollPercent * 8.08)` (maps `0% -> 42m`, `100% -> 850m`).
  - FPS counter: Monitored via `requestAnimationFrame` delta tracking.
- **Right Cluster (Quick Navigation)**:
  - Jump Links: `Manifesto` (`#manifesto`), `The Lab` (`#docks`), `Packages` (`#packages`), `GitHub ↗`.
  - Hover Transition: Subtle color shift to `#64ffda` with underline glide.
  - Mobile: Links collapse into an accessible `<button class="menu-button">` opening a full-width overlay drawer.

### 4.2 Bottom Telemetry HUD (`.hud-bottom`)
- **Dimensions**: Fixed `height: 47px`, `inset: auto 0 0 0`, `z-index: 50`.
- **Styling**: `rgba(3, 7, 12, 0.88)` with `backdrop-filter: blur(14px)`, top border `1px solid rgba(164, 213, 209, 0.15)`.
- **Left Cluster (Accessibility & Environment Toggles)**:
  - `[SOUND ON / OFF]`: Toggles Web Audio synthetic hydrophone ambient white noise and hover blips.
  - `[REDUCED MOTION ON / OFF]`: Sets `prefers-reduced-motion` override, disabling WebGL camera sway and smooth-scroll lerping.
- **Center Cluster (Active Zone Tracker)**:
  - Displays currently occupied section: `03 / 06 — RESEARCH DOCKS`.
- **Right Cluster (Nautical Telemetry & Scroll Progress)**:
  - Static Coordinates: `LAT: 42.10°N // LON: 71.05°W`.
  - Progress Track: 90px horizontal track with cyan fill bar representing scroll progress (`0%` to `100%`).
  - Readout: `084%`.

### 4.3 Vertical Scroll Rail (`.scroll-rail`)
- Fixed at `right: 12px`, `top: 50%`, `transform: translateY(-50%)`, `height: 110px`, `width: 1px`, `background: #23353a`.
- Inner active bar (`span`): Expands vertically from `0%` to `100%` based on document scroll offset.

### 4.4 Contextual Boat Telemetry Panel (Desktop Flyout)
When the user crosses into a new zone, a compact nautical telemetry card slides into view on the bottom-left for **2.4 seconds** before smoothly fading out:
```
┌───────────────────────────┐
│ VESSEL TELEMETRY // MK-IV │
│ COURSE .......... ↓ 14.2° │
│ DRAFT ........... 0.18m   │
│ REYNOLDS NO ..... 1.4e5   │
│ SENSOR LOCK ..... ACQUIRED│
└───────────────────────────┘
```

---

## 5. Protagonist Spatial Continuity: The Paper Boat

The paper boat is not a static decorative canvas sticker; it is the physical thread tying all 850vh together.

```
SURFACE (0m)          TRENCH (180m)         DOCKS (320m)          SANDBOX (520m)        LOG (660m)            HORIZON (850m)
┌───────────┐         ┌───────────┐         ┌───────────┐         ┌───────────┐         ┌───────────┐         ┌───────────┐
│ Large     │         │ Small     │         │ Station   │         │ Kinetic   │         │ Moored    │         │ Departure │
│ Sunlight  │ ──►     │ Silhouette│ ──►     │ Navigator │ ──►     │ Physics   │ ──►     │ Beside    │ ──►     │ Toward    │
│ Buoyant   │         │ Sonar     │         │ Docking   │         │ Specimen  │         │ Drafting  │         │ Open Sea  │
│ Hull      │         │ Emitter   │         │ Maneuver  │         │ Deflector │         │ Table     │         │ Beacon    │
└───────────┘         └───────────┘         └───────────┘         └───────────┘         └───────────┘         └───────────┘
```

### Boat Kinematics State Machine

```
              ┌─────────────────────────────────────────────────────────┐
              │                STATE: SURFACE_FLOATING                  │
              │ - Wave pitching: ±8° roll, ±5° pitch                    │
              │ - Scale: 1.0x // Center-left positioning                │
              └────────────────────────────┬────────────────────────────┘
                                           │ Scroll > 80vh
                                           ▼
              ┌─────────────────────────────────────────────────────────┐
              │                 STATE: DESCENT_DIVING                   │
              │ - Prow pitches down: -35°                               │
              │ - Scale smoothly lerps to 0.65x                         │
              │ - Bubble wake particles emitted from prow               │
              └────────────────────────────┬────────────────────────────┘
                                           │ Scroll > 220vh
                                           ▼
              ┌─────────────────────────────────────────────────────────┐
              │                 STATE: STATION_DOCKING                  │
              │ - Vessel glides horizontally between 3 dock waypoints   │
              │ - Prow aligns with active product card                  │
              │ - Speed clamps to 0.2x for inspection                   │
              └────────────────────────────┬────────────────────────────┘
                                           │ Scroll > 450vh
                                           ▼
              ┌─────────────────────────────────────────────────────────┐
              │                STATE: SANDBOX_COLLISION                 │
              │ - Dynamic elastic recoil when near specimen containers  │
              │ - Interactive mouse displacement enabled                │
              └────────────────────────────┬────────────────────────────┘
                                           │ Scroll > 600vh
                                           ▼
              ┌─────────────────────────────────────────────────────────┐
              │                  STATE: BENCH_RESTING                   │
              │ - Boat rests serenely on underwater drafting desk plane │
              │ - Roll/pitch motion slows to meditative gentle drift    │
              └────────────────────────────┬────────────────────────────┘
                                           │ Scroll > 720vh
                                           ▼
              ┌─────────────────────────────────────────────────────────┐
              │                 STATE: HORIZON_SAILING                  │
              │ - Boat aligns towards radiant center horizon            │
              │ - Camera pulls back; boat sails into distance           │
              └─────────────────────────────────────────────────────────┘
```

---

## 6. Master Component Tree & Layout Scaffolding

Synthesized from the interactive v0 prototype (`Assets/Step4/sailor-labs`) and production React/Next.js architecture:

```
App Root (<main className="sailor-page">)
│
├── <Canvas3DStage> (Z-INDEX: 0 — Fixed WebGL Background)
│   ├── <OceanScene>
│   │   ├── <GerstnerWaterMesh />
│   │   ├── <VolumetricUnderwaterFog />
│   │   └── <CausticsPass />
│   ├── <PaperBoatProtagonist />
│   │   ├── <FacetedPaperHullMesh />
│   │   ├── <WakeParticleEmitter />
│   │   └── <SonarPulseWaveform />
│   └── <SpatialDocksEnvironment>
│       ├── <FloatingStation id="relayflow" />
│       ├── <FloatingStation id="sailorscaler" />
│       ├── <FloatingStation id="blogforge" />
│       └── <SubmergedWorkbenchDesk />
│
├── <FixedInstrumentHUD> (Z-INDEX: 50 — Fixed DOM Overlays)
│   ├── <TopHUDHeader>
│   │   ├── <BrandLogoWithBoatGlyph />
│   │   ├── <LabOnlineBeacon />
│   │   ├── <DepthReadout depth={depth} fps={fps} />
│   │   ├── <DesktopNavLinks />
│   │   └── <MobileMenuToggle />
│   ├── <MobileNavDrawer isOpen={menuOpen} />
│   ├── <ScrollProgressRail percent={scrollPercent} />
│   └── <BottomTelemetryBar>
│       ├── <AudioEnvironmentToggle sound={sound} />
│       ├── <ReducedMotionToggle motion={reducedMotion} />
│       ├── <ActiveZoneBadge zone={activeZone} />
│       └── <CoordinateTelemetryBar lat="42.10°N" lon="71.05°W" />
│
└── <ScrollytellingDOMFlow> (Z-INDEX: 10 — Relative Scroll Containers)
    ├── <Section01SurfaceHero id="top" minHeight="100vh" />
    ├── <Section02LogicTrench id="manifesto" minHeight="120vh" />
    ├── <Section03ResearchDocks id="docks" minHeight="150vh" />
    ├── <Section04ExperimentalSandbox id="packages" minHeight="100vh" />
    ├── <Section05BuilderLog id="builder" minHeight="80vh" />
    ├── <Section06HorizonTerminal id="terminal" minHeight="100vh" />
    └── <SiteFooter className="site-footer" />
```

---

## 7. Master Z-Index Layering & Compositing Model

To avoid visual clipping, frame stutter, and pointer event blocking across WebGL and interactive DOM layers, the following strict compositor stacking order is enforced:

```
Z-INDEX STACK
┌─────────────────────────────────────────────────────────────────────────────┐
│ 100 // MODAL & INSPECTOR DRAWERS (Specimen inspector, terminal overlays)    │
├─────────────────────────────────────────────────────────────────────────────┤
│  50 // PERSISTENT INSTRUMENT HUD (Top navigation, bottom telemetry bar)     │
├─────────────────────────────────────────────────────────────────────────────┤
│  30 // CONTEXTUAL FLYOUTS (Vessel telemetry toast, copied clipboard alerts) │
├─────────────────────────────────────────────────────────────────────────────┤
│  20 // MOBILE NAVIGATION OVERLAY (Full-bleed slide-down drawer)             │
├─────────────────────────────────────────────────────────────────────────────┤
│  10 // SCROLLYTELLING DOM CONTENT (Headlines, interactive sandbox cards)    │
│        pointer-events: auto on interactive elements, transparent section bg │
├─────────────────────────────────────────────────────────────────────────────┤
│   2 // CURSOR WAVE DISTURBANCE OVERLAY (Invisible pointer capture plane)    │
├─────────────────────────────────────────────────────────────────────────────┤
│   1 // SUBTLE GRID MESH (56px SVG coordinate background grid)               │
├─────────────────────────────────────────────────────────────────────────────┤
│   0 // FULL-BLEED WEBGL CANVAS (Three.js / R3F ocean, boat, lighting)       │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Compositor Optimization Directives
- **HUD Isolation**: The persistent HUD elements utilize `contain: layout style paint; will-change: transform; transform: translateZ(0);` to ensure updates to the depth counter do not trigger layout reflows on the underlying DOM cards.
- **Pointer Event Transparency**: The `<Canvas3DStage>` is rendered with `pointer-events: none` globally, except for a dedicated raycasting listener attached to the window or transparent hit-test proxies.
- **Scroll Container**: The document scroll is handled naturally via Lenis smooth-scroll or native scroll, keeping the DOM interactive and fully keyboard-accessible without virtual scroll locking.

---

## 8. Global State Coordination & Event Synchronization

The application synchronizes multiple asynchronous domains: scroll physics, WebGL camera updates, audio frequency filtering, and terminal commands.

```
                                    ┌───────────────────────┐
                                    │  NATIVE / LENIS SCROLL│
                                    └───────────┬───────────┘
                                                │ scrollY
                                                ▼
                                    ┌───────────────────────┐
                                    │ SCROLL COORDINATOR    │
                                    │ (Normalized 0.0 - 1.0)│
                                    └───────────┬───────────┘
                         ┌──────────────────────┼──────────────────────┐
                         ▼                      ▼                      ▼
               ┌───────────────────┐  ┌───────────────────┐  ┌───────────────────┐
               │ HUD TELEMETRY     │  │ THREE.JS ENGINE   │  │ SECTION DOM BUS   │
               │ - Depth Counter   │  │ - Camera Spline   │  │ - Text Reveals    │
               │ - Progress Bar    │  │ - Boat Kinematics │  │ - Card Active     │
               │ - Active Zone     │  │ - Fog Density     │  │   States          │
               └───────────────────┘  └───────────────────┘  └───────────────────┘
```

### 8.1 Unified RAF Synchronization Loop
To eliminate the classic **1-frame scroll desynchronization shudder** (where DOM elements lag behind WebGL canvas coordinates), Lenis scroll updates, GSAP ScrollTrigger calculations, and Three.js frame renders run inside a **single unified RAF loop**:

```typescript
// Core Synchronization Architecture
gsap.ticker.add((time, deltaTime, frame) => {
  lenis.raf(time * 1000);
  stateStore.updateScroll(lenis.scroll, lenis.progress);
  webGLScene.render(deltaTime);
});
gsap.ticker.lagSmoothing(0);
```

### 8.2 Global State Store Contract (`useSailorStore`)

```typescript
export interface SailorState {
  // Navigation & Spatial Progress
  scrollProgress: number;     // 0.0 to 1.0
  scrollPixels: number;       // Current scrollY in px
  activeZoneIndex: number;    // 0 to 5 (Corresponds to Sections 01-06)
  depthMeters: number;        // Computed depth: 42m to 850m
  currentFPS: number;         // Dynamic FPS monitor (30-60)
  
  // Vessel Kinematics
  boatPosition: [number, number, number];
  boatRotation: [number, number, number];
  boatTargetDock: string | null; // 'relayflow' | 'sailorscaler' | 'blogforge' | null
  
  // Audio & Accessibility Preferences
  soundEnabled: boolean;
  reducedMotion: boolean;
  menuOpen: boolean;
  
  // Terminal Subsystem
  terminalHistory: string[];
  terminalActiveCommand: string;
  
  // Actions
  setScroll: (pixels: number, progress: number) => void;
  jumpToZone: (zoneId: string) => void;
  toggleSound: () => void;
  toggleReducedMotion: () => void;
  setMenuOpen: (open: boolean) => void;
  executeTerminalCommand: (command: string) => void;
}
```

---

## 9. Downstream Handoff Contracts

### 9.1 Foundation for Step 5: Design System & Design Tokens
This Information Architecture dictates the token requirements for **Step 5**:
1. **Atmospheric Color Palette**:
   - Primary Background: Obsidian `#03070c`
   - Primary Accent: Bioluminescent Cyan `#64ffda` (Hover `#a1ffe8`)
   - Text Hierarchy: Primary White `#edf6f5`, Secondary `#829496`, Muted `#547074`
   - Border Systems: Translucent Teal Hairline `rgba(164, 213, 209, 0.15)`
2. **Typography Contracts**:
   - Monospace HUD / Eyebrow: `SFMono-Regular`, `Consolas`, `JetBrains Mono` with tabular numbers (`font-variant-numeric: tabular-nums`).
   - Display Headings: Massive grotesque font (`clamp(65px, 11vw, 170px)`) with tight tracking (`-0.09em`) and line-height `0.83`.
3. **Responsive Spacing Grid**:
   - Section padding: `clamp(96px, 12vh, 140px)` top and bottom.
   - Screen gutters: `clamp(18px, 8vw, 120px)` left and right.

### 9.2 Foundation for Step 6: 3D Art Direction & Scene Assets
This Information Architecture defines the 3D scene asset checklist for **Step 6**:
1. **Paper Boat Asset**: Low-poly faceted hull (32 triangular polygons, Japanese Washi texture roughness `0.86`, center of mass `y = -0.15m`).
2. **Gerstner Ocean Shaders**: Analytic vertex displacement with Jacobian-derived foam masks at wave crests.
3. **Station Structures**: 3 modular underwater scientific platforms with cyan beacon rigs.
4. **Specimen Jars**: Translucent physical glass containers with refraction for the micro-package matrix.
5. **Workbench Desk Geometry**: 3D wooden drafting table with coffee mug, blueprint scrolls, and terminal phosphor screen.
6. **Camera Spline Waypoints**: Mathematical curve coordinates mapping `0vh -> 850vh` directly to 3D world space coordinates.

---

## 10. Verification & Traceability Matrix

| Requirement | Section Reference | Implementation Pattern | Status |
| :--- | :--- | :--- | :--- |
| Master Scrollytelling Architecture Diagram | **Section 1 & 2** | ASCII oceanic descent diagram + 6-sentence narrative arc | ✅ Verified |
| Detailed Section Breakdown (01 to 06) | **Section 3** | Full narrative, copy, 3D choreography, DOM blueprint for all 6 zones | ✅ Verified |
| Persistent Navigation HUD Specification | **Section 4** | Top navigation, bottom telemetry, vertical rail, boat telemetry | ✅ Verified |
| Z-Index Layering & Compositor Model | **Section 7** | Explicit 0-100 stacking table + pointer-events rules | ✅ Verified |
| State Machine & Sync Architecture | **Section 5 & 8** | Boat kinematics FSM + single RAF loop + Zustand store contract | ✅ Verified |
| Setup for Step 5 (Design System) & Step 6 (3D Scene) | **Section 9** | Detailed token contracts & 3D asset handoff checklists | ✅ Verified |
| Synthesis of v0 Prototype Output | **Section 3, 4, 6** | Incorporated CSS variables, HTML classes, and interactive terminal | ✅ Verified |
