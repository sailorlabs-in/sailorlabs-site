# 04 — INFORMATION ARCHITECTURE & SITEMAP

> *"Navigation is not a generic header menu; it is the navigational instrument panel of an expedition vessel."*

---

## 1. Master Scrollytelling Architecture

The entire single-page experience is structured as an oceanic descent from the **Surface Harbor** down to the **Horizon Beacon**:

```
                       [ FIXED NAVIGATION HUD ]
       ┌────────────────────────────────────────────────────────┐
       │ 🛶 SAILORLABS    [● LAB ONLINE]     LAB  TOOLS  GITHUB │
       └────────────────────────────────────────────────────────┘
                                   │
               ┌───────────────────┴───────────────────┐
               ▼                                       ▼
       [ 01: SURFACE HARBOR ]                  [ 02: THE LOGIC TRENCH ]
       - 3D Ocean & Paper Boat                 - Anti-Slop Manifesto
       - Cursor wave physics                   - Philosophy & Vision
       - Dynamic brand entrance                - "Why We Build Free Tools"
               │                                       │
               └───────────────────┬───────────────────┘
                                   ▼
                       [ 03: THE RESEARCH DOCKS ]
                       - Flagship Tool 1: RelayFlow
                       - Flagship Tool 2: SailorScaler
                       - Flagship Tool 3: BlogForge
                       - Live interactive in-situ sandboxes
                                   │
                                   ▼
                       [ 04: EXPERIMENTAL SANDBOX ]
                       - Micro-packages & NPM tools
                       - GLSL / Canvas experiments
                       - Open-source snippets & widgets
                                   │
                                   ▼
                       [ 05: THE BUILDERS LOG ]
                       - The Story of SailorLabs
                       - Craftsmanship principles
                       - Zero-subscription pledge
                                   │
                                   ▼
                       [ 06: THE HORIZON TERMINAL ]
                       - GitHub Star & Fork commands
                       - Discord Community link
                       - Interactive vessel terminal console
```

---

## 2. Detailed Section Blueprint

### Section 01: Surface Harbor (Hero — `0vh to 100vh`)
- **Visual**: Full-bleed WebGL canvas with dynamic ocean surface, interactive paper boat floating in center-left, soft lunar backlighting.
- **Headline**: `Crafting Open Software in an Ocean of AI Slop.`
- **Subheadline**: `SailorLabs builds high-utility, beautifully engineered web applications and developer tools—free from subscription paywalls.`
- **Interactive Trigger**: Moving the mouse generates fluid wave ripples that pitch and roll the paper boat.
- **Call-to-Action**: `[ Explore The Lab ↓ ]` or `[ Launch Quick Sandbox ]`.

---

### Section 02: The Logic Trench (Manifesto — `100vh to 220vh`)
- **Visual**: Camera smoothly dips lower toward the water surface. Luminous particle streams simulate underwater currents carrying code fragments.
- **Content Blocks**:
  1. **The State of Web Today**: Frustration with cookie-cutter templates, paywalled junior tools, and superficial AI wrappers.
  2. **The SailorLabs Stance**: Real software, zero subscription traps, crafted with obsession for speed, aesthetics, and developer freedom.
  3. **The Beneficiaries**: Students, freshers, independent creators.

---

### Section 03: The Research Docks (Flagship Products — `220vh to 450vh`)
- **Visual**: The paper boat docks alongside 3 distinct 3D scientific atolls/platforms that rise from the water.
- **Product 1 — RelayFlow**: Visual event orchestration and webhook pipeline engine for local development.
- **Product 2 — SailorScaler**: In-browser zero-loss asset and image transformer with instant preview.
- **Product 3 — BlogForge**: Ultra-lightweight markdown publishing engine with instant static export.
- **Interactive Component**: Each card features a live interactive widget allowing visitors to test the tool directly without leaving the page.

---

### Section 04: The Experimental Sandbox (Micro-Tools — `450vh to 600vh`)
- **Visual**: Deep bioluminescent trench environment with floating geometric fragments representing packages.
- **Package Matrix**:
  - `@sailorlabs/fluid-canvas`: Micro-library for 60fps canvas wave displacement (1.8kb).
  - `@sailorlabs/mono-badge`: Precision developer badges and terminal HUD widgets.
  - `@sailorlabs/crypto-cache`: Client-side encrypted memory store with zero dependencies.
- **Interaction**: One-click copy for `npm i @sailorlabs/...` with animated terminal feedback.

---

### Section 05: The Builder's Log (About & Ethos — `600vh to 720vh`)
- **Visual**: Warm ambient dusk lighting on the horizon.
- **Content**: Behind the scenes of SailorLabs—who we are, why we code by hand, and our open-source roadmap.
- **Key Metric Indicators**:
  - `0.00$` Monthly Subscription Cost
  - `100%` Open-Source Repository Access
  - `60 FPS` Guaranteed UI Performance

---

### Section 06: The Horizon Terminal (Footer & Community — `720vh to 850vh`)
- **Visual**: The paper boat sails toward the distant horizon beacon.
- **Interactive Terminal**: An embedded retro-futuristic terminal where visitors can type commands (`help`, `star`, `tools`, `sail`) or click quick action buttons.
- **Links**: GitHub, Discord, Twitter/X, RSS Feed, License (MIT).

---

## 3. Fixed Persistent HUD Interface

```
┌────────────────────────────────────────────────────────────────────────┐
│ [🛶 SAILORLABS]      DEPTH: 0042m // 60 FPS      [LAB] [TOOLS] [GITHUB]│
└────────────────────────────────────────────────────────────────────────┘
```

1. **Top-Left**: Brand Logo (Origami Boat Icon + `SAILORLABS.IN`).
2. **Top-Center**: Telemetry HUD (Live Depth Meter synced with scroll position, FPS Monitor).
3. **Top-Right**: Direct jump links (`The Lab`, `Packages`, `Manifesto`, `GitHub`).
4. **Bottom-Left**: Ambient Sound / Motion Toggle (`[SOUND: OFF]` `[REDUCED MOTION]`).
5. **Bottom-Right**: Coordinates & Quick Scroll Progress Indicator.
