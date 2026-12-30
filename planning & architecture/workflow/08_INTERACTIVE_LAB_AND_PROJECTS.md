# 08 — INTERACTIVE LAB & FLAGSHIP PROJECTS

> *"A developer portfolio should not be a static list of screenshots. It must be an active digital laboratory where users can immediately test the software."*

---

## 1. The Interactive Research Docks Architecture

When scrolling into **Zone 3: The Research Docks (The Proving Grounds)**, the visual narrative shifts from the high-level philosophy of Zone 2 into active client-side sandboxes. Each flagship tool operates as an anchored research atoll with live, interactive telemetry and functional browser runtimes.

```
       ┌─────────────────────────────────────────────────────────────────────────┐
       │                   ZONE 3: THE RESEARCH DOCKS                            │
       ├──────────────────────┬──────────────────────┬───────────────────────────┤
       │   ATOLL 01           │   ATOLL 02           │   ATOLL 03                │
       │  [ RelayFlow ]       │ [ SailorScaler ]     │  [ BlogForge ]            │
       │                      │                      │                           │
       │  Visual Event        │ In-Browser Asset     │ Ultra-lightweight         │
       │  Orchestration       │ Optimizer &          │ Markdown Static           │
       │  & Webhook Lab       │ Image Transformer    │ Publishing Engine         │
       │                      │                      │                           │
       │ [TEST LIVE WEBHOOK]  │ [DRAG COMPARISON]    │ [SPLIT LIVE MD PARSER]    │
       └──────────────────────┴──────────────────────┴───────────────────────────┘
```

### 1.1 Mooring State Synchronization (Beacon Bus)
The spatial navigation across the research docks is synchronized via a beacon bus listening to viewport intersection:
- **Dock Alpha (`dock-alpha`)**: Alpha Reach (RelayFlow event ingress bus) — `142.05 MHz`
- **Dock Bravo (`dock-bravo`)**: Bravo Shelf (SailorScaler local Wasm compressor) — `148.80 MHz`
- **Dock Charlie (`dock-charlie`)**: Charlie Trench (BlogForge zero-alloc static parser) — `156.12 MHz`

---

## 2. Flagship Sandbox State Machines & Specifications

### 2.1 Product 01: RelayFlow Sandbox (`RelayFlowSandbox.tsx`)
- **Core Utility**: Visual event orchestrator and webhook debugging pipeline for local frontend development.
- **Problem Solved**: Replaces tedious manual Postman setups and expensive cloud webhook debuggers.
- **State Machine**:
  ```
  [IDLE] ──(Click 'Send Test Webhook')──► [PULSING] ──(1200ms timeout)──► [COMPLETED / REVEALED]
     │                                        │                                   │
     └─ Shows baseline nodes & SVG wires      └─ Animated dashed stroke           └─ Telemetry: 42ms · 200 OK
                                                 glow filter & packet travel         JSON payload revealed
  ```
- **Interactive Features**:
  1. **Interactive Node Graph**:
     - `edge-1` (Ingress): `POST /events` · `10k-rps` rate limit · Route `/v1/telemetry`
     - `edge-2` (Transform): `V8-Isolate` engine · `128MB` memory cap · `1.4ms` p99 latency
     - `edge-3` (Egress): `ClickHouse Sink` · Table `sailor_signals` · `zstd` compression / `localhost:3000`
     - Clicking any node updates the real-time telemetry inspector on the right.
  2. **Pulse Animation**:
     - SVG bezier / linear paths with CSS `stroke-dashoffset` animation and `drop-shadow(0 0 8px #64FFDA)`.
     - Button updates to active state: "Event in Flight..." with pulsating dot indicator.
  3. **JSON Telemetry Inspector**:
     - Live formatted syntax display with line wrapping and monospace font.
     - One-click clipboard copy with feedback indicator ("✓ Copied").
  4. **NPM Package Direct Copy**:
     - `npm i @sailorlabs/relayflow` with active copy confirmation.

---

### 2.2 Product 02: SailorScaler Demo (`SailorScalerDemo.tsx`)
- **Core Utility**: Client-side, WebAssembly-powered image transformer and WebP/AVIF compressor that works 100% offline in the browser.
- **Problem Solved**: Zero cloud uploads required; private, instantaneous batch asset optimization for student portfolios.
- **State & Coordinate Model**:
  ```
  Pointer Event (clientX) ──► Calculate rect.left & rect.width ──► Clamp [6%, 94%] ──► setSplitRatio(%)
                                                                                         │
          ┌──────────────────────────────────────────────────────────────────────────────┴───────────────┐
          ▼                                                                                              ▼
  Clipped Foreground (0% -> splitRatio%):                               Background (Full 100% Canvas):
  ORIGINAL RAW (4.2 MB) [Saturated / High-contrast]                    SAILORSCALER WEBP (142 KB) [Optimized]
  ```
- **Interactive Features**:
  1. **Interactive Split-Comparison Slider**:
     - Smooth mouse and touch drag handling with boundary clamping (6% to 94%).
     - Custom oceanic split handle with cyan neon beacon glow and bidirectional indicator `↔`.
     - Split visual artwork demonstrating fine high-frequency wave crests and deep ocean gradients.
  2. **Live Metric Telemetry**:
     - Original RAW: `4.2 MB`
     - SailorScaler WebP: `142 KB (96.6% Saved)`
     - Bandwidth delta: `4.06 MB spared`
  3. **Offline Drop-Target Simulation**:
     - Drag-and-drop zone accepting `.raw`, `.cr2`, `.nef`, `.png`, `.jpg`.
     - Displays file metadata locally without network transmission.

---

### 2.3 Product 03: BlogForge Editor (`BlogForgeEditor.tsx`)
- **Core Utility**: Lightweight, zero-config markdown blog generator that compiles directly into static HTML with syntax highlighting.
- **Problem Solved**: Avoids bloated 300MB `node_modules` templates for simple technical blogs.
- **Architecture**:
  - Zero external markdown dependencies (lightweight custom tokenizer supporting headings `#`, `##`, `###`, bold `**text**`, inline code `` `code` ``, lists `- item`, and fenced code blocks ` ```lang `).
- **Interactive Features**:
  1. **Dual-Pane Live Editor**:
     - Left pane: Pure monospace editor with live word count and character count telemetry.
     - Right pane: Live static preview updating on keystrokes with oceanic styling and cyan accents.
  2. **Preset Templates**:
     - Architecture Brief, Micro-Release Notes, Telemetry Hook snippets.
  3. **Clipboard Export**:
     - Copy Static HTML / Copy Markdown with instant toast feedback.

---

## 3. Developer Package Matrix (`PackagesSection.tsx`)

A high-density registry of SailorLabs open-source micro-libraries engineered with zero bloat:

| Package Name | Category | Bundle Size | Purpose & Features | NPM Command |
| :--- | :--- | :--- | :--- | :--- |
| `@sailorlabs/relayflow` | Event Bus / Streaming | `3.2 KB` | Sub-microsecond event orchestration with deterministic replay log. | `npm i @sailorlabs/relayflow` |
| `@sailorlabs/abyssal-state` | FSM / Zero-GC | `1.8 KB` | Zero-allocation finite state machine engine with snapshotting. | `npm i @sailorlabs/abyssal-state` |
| `@sailorlabs/origami-gl` | WebGL / Physics | `4.6 KB` | Analytical Gerstner wave solver with crease-preserving origami meshes. | `npm i @sailorlabs/origami-gl` |
| `@sailorlabs/fluid-canvas` | Graphics / WebGL | `1.8 KB` | 60 FPS water mesh displacement for any React or Vanilla canvas. | `npm i @sailorlabs/fluid-canvas` |
| `@sailorlabs/mono-badge` | UI Components | `2.4 KB` | Precision developer badges with terminal status indicators. | `npm i @sailorlabs/mono-badge` |
| `@sailorlabs/crypto-store` | Utilities / Crypto | `3.1 KB` | Client-side encrypted memory store with zero dependencies. | `npm i @sailorlabs/crypto-store` |
| `@sailorlabs/dom-telemetry`| Performance / FPS | `1.2 KB` | Lightweight FPS and frame-drop observer for web apps. | `npm i @sailorlabs/dom-telemetry` |

### Key Matrix Features:
- Filter by category: `All`, `Graphics & 3D`, `State & Events`, `Developer Utilities`.
- One-click copy commands with instant visual state feedback.
- Direct links to GitHub repositories and documentation.

---

## 4. The "No-Fake-Screenshots" Policy

1. **Zero Static Mockups**: Every product presentation must be driven by functional client-side code, real-time SVG vector pipelines, or interactive sliders.
2. **Instant Gratification**: Clicking `[ Send Test Webhook ]`, dragging the compression handle, or editing markdown produces immediate, deterministic results in the browser.
3. **Local-First Integrity**: The interfaces clearly communicate local execution—zero telemetry sent to external tracking servers.
