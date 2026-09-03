# 11 — TECHNICAL STACK & ARCHITECTURE

> *"Engineering excellence means combining modern WebGL rendering with lightweight, modular React architecture."*

---

## 1. Core Technology Stack

```
   ┌─────────────────────────────────────────────────────────────┐
   │                    THE SAILORLABS STACK                     │
   ├──────────────────────────────┬──────────────────────────────┤
   │  RUNTIME & BUNDLER           │  React 18.3+ / TypeScript    │
   │                              │  Vite (Fast HMR & ESM build) │
   ├──────────────────────────────┼──────────────────────────────┤
   │  3D & GRAPHICS PIPELINE      │  Three.js / React Three Fiber│
   │                              │  @react-three/drei / GLSL    │
   ├──────────────────────────────┼──────────────────────────────┤
   │  ANIMATION & SCROLL          │  GSAP 3.12+ (ScrollTrigger)  │
   │                              │  Lenis Smooth Scroll         │
   ├──────────────────────────────┼──────────────────────────────┤
   │  STYLING & DESIGN TOKENS     │  Custom CSS Variables        │
   │                              │  Scoped CSS / Tailwind Tokens│
   └──────────────────────────────┴──────────────────────────────┘
```

---

## 2. Directory & Component Architecture

```
sailorlabs/
├── public/
│   ├── 3d/
│   │   └── paper_boat.glb          # Low-poly optimized boat mesh (< 80 KB)
│   ├── textures/
│   │   └── paper_normal.webp       # Subtle parchment grain normal map
│   └── audio/
│       └── ocean_ambient.mp3       # Optional lightweight ambient sound loop
├── src/
│   ├── components/
│   │   ├── canvas/                 # 3D WebGL Canvas Layer
│   │   │   ├── SceneContainer.tsx  # Master R3F Canvas & Camera rig
│   │   │   ├── OceanSurface.tsx    # Custom GLSL ocean vertex wave mesh
│   │   │   ├── PaperBoat.tsx       # 3D Boat mesh, buoyancy & physics controller
│   │   │   ├── ResearchAtolls.tsx  # Floating 3D lab platforms
│   │   │   ├── OceanParticles.tsx  # Bioluminescent particle system
│   │   │   └── SceneLighting.tsx   # Directional moon light + hemisphere fill
│   │   ├── hud/                    # Persistent 2D Navigational Overlay
│   │   │   ├── NavigationHeader.tsx# Logo, live status beacon, links
│   │   │   ├── TelemetryMeter.tsx  # Depth meter & FPS monitor
│   │   │   └── AudioMotionToggle.tsx
│   │   ├── lab/                    # Interactive Product Sandboxes
│   │   │   ├── RelayFlowSandbox.tsx# Visual event node playground
│   │   │   ├── SailorScalerDemo.tsx# In-browser image compressor widget
│   │   │   └── BlogForgeEditor.tsx # Markdown live compiler preview
│   │   ├── sections/               # Scrollytelling DOM Sections
│   │   │   ├── HeroSection.tsx     # 0–100vh Hero entrance & CTAs
│   │   │   ├── ManifestoSection.tsx# 100–220vh The Logic Trench
│   │   │   ├── ProductsSection.tsx # 220–450vh The Research Docks
│   │   │   ├── PackagesSection.tsx # 450–600vh Micro-tools matrix
│   │   │   ├── AboutSection.tsx    # 600–720vh The Builder's Log
│   │   │   └── TerminalSection.tsx # 720–850vh Horizon terminal & GitHub
│   │   └── ui/                     # Atomic Reusable Components
│   │       ├── Button.tsx
│   │       ├── MonospaceBadge.tsx
│   │       ├── CodeBlock.tsx
│   │       └── Card.tsx
│   ├── hooks/
│   │   ├── useScrollProgress.ts    # Synced scroll position & section tracking
│   │   ├── useMousePosition.ts     # Normalized cursor coords for wave stirring
│   │   ├── useWebGLSupport.ts      # WebGL capability & FPS degradation detection
│   │   └── useReducedMotion.ts     # A11y prefers-reduced-motion hook
│   ├── shaders/
│   │   ├── oceanVertex.glsl        # Wave displacement equation
│   │   ├── oceanFragment.glsl      # Fresnel & bioluminescent color blend
│   │   └── particleShader.glsl     # Sub-surface glowing plankton
│   ├── styles/
│   │   ├── tokens.css              # Color, typography, spacing, motion variables
│   │   └── global.css              # Reset & Lenis scroller styles
│   ├── App.tsx                     # Master layout wrapper
│   └── main.tsx                    # React DOM entry point
```

---

## 3. WebGL & DOM Sync Architecture

To ensure silky 60 FPS performance without React re-render overhead:
- **Zero React State in 60fps Loop**: The 3D animation loop (`useFrame` in R3F) reads directly from mutable refs or SharedArrayBuffers, bypassing React component re-renders.
- **Z-Index Layering**:
  - `z-index: 0`: WebGL Canvas (`position: fixed; inset: 0; pointer-events: none;`)
  - `z-index: 10`: Interactive DOM Sections (`position: relative; pointer-events: auto;`)
  - `z-index: 50`: Persistent Navigational HUD (`position: fixed; pointer-events: auto;`)
  - `z-index: 100`: Sandboxes & Modals

---

## 4. State Management Strategy

- **Local Section State**: Standard React `useState` for internal widget interactions (e.g., slider values, node dragging).
- **Global Navigation / Sound State**: Ultra-lightweight store (e.g., `zustand` or React Context) storing:
  - `currentZone`: Active oceanic section (0 to 5)
  - `isAudioEnabled`: Boolean
  - `isReducedMotion`: Boolean
  - `webGLQuality`: `'high' | 'medium' | 'fallback-2d'`
