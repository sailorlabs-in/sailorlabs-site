# 09 — ANIMATION SYSTEM & CHOREOGRAPHY

> *"Motion on SailorLabs is not a collection of isolated component animations. It is a single connected physical world where every action causes a ripple."*

---

## 1. The Unified Kinetic Cascade

```
                  ┌─────────────────────────────────────────┐
                  │          USER INPUT (Scroll / Mouse)    │
                  └────────────────────┬────────────────────┘
                                       │
            ┌──────────────────────────┼──────────────────────────┐
            ▼                          ▼                          ▼
    [ OCEAN WATER MESH ]       [ 🛶 PAPER BOAT ]         [ CAMERA RIG ]
    - Wave displacement        - Pitch & roll on wave    - Position on curve
    - Surface ripple wake      - Inertial turning yaw    - Focal distance
            │                          │                          │
            └──────────────────────────┼──────────────────────────┘
                                       ▼
                       [ UI CONTENT & HUD TELEMETRY ]
                       - Staggered typography reveals
                       - Depth meter counter updates
                       - Dock station illumination
```

---

## 2. Scroll Choreography & Camera Trajectory

We use **Lenis Smooth Scroll** paired with **GSAP ScrollTrigger** to drive a single continuous 3D camera spline through the oceanic zones.

```
       SURFACE (0%)                                                HORIZON (100%)
       ┌───────────┐         DEEP LAB (50%)                        ┌───────────┐
       │ Camera:   │         ┌───────────┐                         │ Camera:   │
       │ Y: 8.0    │────────►│ Camera:   │────────────────────────►│ Y: 4.0    │
       │ Pitch: -25│         │ Y: 3.5    │                         │ Pitch: -10│
       └───────────┘         │ Pitch: -15│                         └───────────┘
                             └───────────┘
```

### GSAP + Three.js Scroll Choreography Example
```typescript
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';

gsap.registerPlugin(ScrollTrigger);

export function initScrollChoreography(
  camera: THREE.PerspectiveCamera,
  boatGroup: THREE.Group,
  progressCallback: (depth: number) => void
) {
  // Master scrollytelling timeline
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#main-scrolly-container',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.2, // Smooth inertia scrub
      onUpdate: (self) => {
        const simulatedDepth = Math.round(self.progress * 420); // 0 to 420 meters
        progressCallback(simulatedDepth);
      },
    },
  });

  // Zone 1 -> Zone 2: Dive into Logic Trench
  tl.to(camera.position, { x: 0, y: 5.0, z: 12, ease: 'none' }, 0)
    .to(camera.rotation, { x: -0.2, y: 0, z: 0, ease: 'none' }, 0)
    .to(boatGroup.position, { z: -8, ease: 'none' }, 0);

  // Zone 2 -> Zone 3: Approach Research Atolls
  tl.to(camera.position, { x: 4.5, y: 3.8, z: 6.0, ease: 'none' }, 0.35)
    .to(camera.rotation, { y: -0.3, ease: 'none' }, 0.35)
    .to(boatGroup.position, { x: 2.0, z: -18, ease: 'none' }, 0.35);

  // Zone 3 -> Zone 4: Experimental Abyss & Horizon Outro
  tl.to(camera.position, { x: 0, y: 4.0, z: 10.0, ease: 'none' }, 0.75)
    .to(boatGroup.position, { x: 0, z: -35, ease: 'none' }, 0.75);

  return tl;
}
```

---

## 3. Micro-Interactions & Tactile UI Cues

### 1. Magnetic Interactive Buttons
When the cursor approaches within `40px` of a CTA button, the button smoothly translates toward the cursor using a gentle magnetic pull (`spring` easing).

### 2. Monospace HUD Typewriter Revealer
When cards enter the viewport, technical metadata labels (e.g., `LAT: 42.10°N`, `BUILD_VER: 2.4.0`) animate using a rapid 120ms scrambler/typewriter effect before resolving into crisp text.

### 3. One-Click Copy Feedback
```
 [ $ npm i @sailorlabs/core ]
              │ (Click)
              ▼
 [ ✓ COPIED TO CLIPBOARD!  ] ◄── Glowing cyan border pulse (300ms)
```

---

## 4. Animation Budget & Performance Rules

- **Zero Layout Thrashing**: Never animate properties that trigger browser layout or paint (`width`, `height`, `top`, `left`, `margin`).
- **GPU-Only Transforms**: Only animate `transform: translate3d(...)`, `opacity`, and GLSL shader uniforms.
- **Frame Drop Mitigation**: If FPS drops below 50 FPS during rapid scrolling, dynamically pause non-essential ambient particles.
