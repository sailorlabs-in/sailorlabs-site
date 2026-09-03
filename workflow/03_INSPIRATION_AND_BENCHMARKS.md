# 03 — INSPIRATION, BENCHMARKS & CRAFT DECONSTRUCTION

> *"Do not imitate the visual surface of other websites. Deconstruct their underlying interaction mechanics and synthesize them into something authentically SailorLabs."*

---

## 1. Curated Benchmark Taxonomy

```
                       ┌──────────────────────────────────────┐
                       │          THE CRAFT TRIANGLE          │
                       └──────────────────┬───────────────────┘
                                          │
                  ┌───────────────────────┴───────────────────────┐
                  ▼                                               ▼
     [ SPATIAL INTERACTION ]                             [ EDITORIAL POLISH ]
    - Bruno Simon (Physics world)                       - Linear.app (Typography)
    - Active Theory (WebGL Depth)                       - Apple (Product Staging)
                  │                                               │
                  └───────────────────────┬───────────────────────┘
                                          ▼
                               [ UTILITY & PERFORMANCE ]
                              - Raycast / Vercel (Speed)
                              - Stripe Docs (Clarity)
```

---

## 2. Deconstructed Interaction Mechanics

### Benchmark A: Kinetic Physics as Navigation (e.g., Bruno Simon Portfolio)
- **What to study**: Using a physical entity (car in Bruno Simon, **Paper Boat** in SailorLabs) to drive spatial discovery.
- **SailorLabs Translation**: The boat is not an arcade game that requires keyboard driving; instead, it rides smooth scroll trajectories and reacts to mouse-stirred water wakes.

### Benchmark B: Precision Technical Editorial (e.g., Linear, Stripe)
- **What to study**: High-contrast dark mode, razor-sharp monospace badges, micro-borders with subtle gradients (`1px solid rgba(255,255,255,0.08)`), clean tabular layouts.
- **SailorLabs Translation**: Use monospace coordinate tags (e.g., `LAT: 42.10°N // LON: 71.05°W`, `SYS_STATUS: 60_FPS_ONLINE`) to anchor the 3D marine laboratory feel.

### Benchmark C: Cinematic WebGL Atmosphere (e.g., Active Theory, Lusion)
- **What to study**: Volumetric lighting, subtle post-processing, custom GLSL noise displacement, and camera dampening.
- **SailorLabs Translation**: Gentle vertex shader wave displacement on a subdivided ocean plane with bioluminescent depth fog.

### Benchmark D: Seamless Tool Sandboxes (e.g., Raycast Extensions, Vercel Sandboxes)
- **What to study**: Instant zero-friction tool exploration. Hovering or clicking a project reveals an active mini-demo right in the viewport.
- **SailorLabs Translation**: Clicking a research atoll opens an in-situ interactive preview of RelayFlow / SailorScaler without leaving the ocean.

---

## 3. The "Technique Synthesis" Matrix

| Reference Source | Specific Technique Extracted | SailorLabs Implementation |
| :--- | :--- | :--- |
| **Awwwards SOTD** | Fluid inertia scrolling + parallax layers. | `lenis.js` smooth scroll synced with GSAP ScrollTrigger controlling camera pitch. |
| **Godly / Minimal Gallery** | Minimalist typography with generous breathing space. | 80px+ Display typography paired with clean 15px monospace metadata labels. |
| **Three.js Examples** | Gerstner Wave Vertex Shaders. | Lightweight custom GLSL ocean shader with low GPU overhead. |
| **GitHub / Open Source** | Clean copy-to-clipboard code snippets. | One-click `npm i @sailorlabs/...` buttons with tactile micro-animations. |

---

## 4. The Negative Inspiration List (What to Strictly Avoid)

```
❌ AVOID THIS:
┌─────────────────────────────────────────────────────────────────┐
│  [ Generic "AI Synergy" Purple Gradient Bento Grid ]            │
│  - Floating unoptimized 50MB 3D donut or chrome sphere          │
│  - "Boost your 10x workflow with AI-powered enterprise ROI"     │
│  - 3 popup modals: "Subscribe to newsletter!", "Book a Demo!"   │
│  - 12 FPS jittery scrolling on mobile devices                   │
└─────────────────────────────────────────────────────────────────┘
```

- ❌ **No Cookie-Cutter Bento Grids**: Every SaaS site today uses the exact same 4-box bento grid with gradient borders. SailorLabs uses spatial research docks and fluid currents.
- ❌ **No Chrome Spheres / AI Glass Blobs**: SailorLabs uses intentional geometric assets: folded paper boats, nautical compasses, signal buoys, and laboratory consoles.
- ❌ **No Faux-SaaS Jargon**: Never use words like "synergy", "paradigm-shifting", "enterprise-grade", or "10x".
