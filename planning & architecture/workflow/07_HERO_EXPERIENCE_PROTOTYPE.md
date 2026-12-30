# 07 — HERO EXPERIENCE & FIRST 10-SECOND HOOK

> *"The first 10 seconds should not feel like a website loading. They should feel like the visitor has just arrived at an unknown ocean, and the site is responding to their presence."*

---

## 1. The Director's Timeline & 10-Second Emotional Choreography

```
0.0s        0.8s          1.8s          3.0s                5.0s                10.0s
 │           │             │             │                   │                   │
 ├── Blackout ├── Boat      ├── Typo      ├── Cursor as Wind  ├── HUD Wakes       └── The Decision
 │   Horizon  │   Arrival  │   Stagger   │   Water Displace  │   Telemetry Live      Scroll Dive
 └── Moonrise └── Splash   └── "BUILD."  └── Boat Follows    └── "Descend Lab ↓"     Into Depths
```

### Timeline Breakdown

| Timestamp | Phase | Visual State | Sensory / Audio Cue | Visitor Cognitive State |
| :--- | :--- | :--- | :--- | :--- |
| **0.0s – 0.2s** | **Blackout** | Pure black (`#030712`). No logo, no spinner, no SaaS loading bars. | Barely audible low-frequency oceanic rumble begins (~40 Hz). | *"What is this? This is not another template SaaS landing page."* |
| **0.2s – 0.5s** | **Lunar Horizon** | A razor-thin silver-blue horizon line emerges. Not a sunset—cold moonlight. Abyssal water reflects a single gentle swell. | Deep water presence | *"The space feels vast and calm."* |
| **0.5s – 0.8s** | **Discovery** | Camera smoothly pulls back. The ocean surface reveals subtle depth. A tiny silhouette hovers above the water. | Low resonant hum | *"Wait, what is that floating above the water?"* |
| **0.8s – 1.35s** | **Boat Impact** | Low-poly origami paper boat descends slightly, catching the wind, and makes physical contact with the ocean plane ($y = 0$). | Subtle paper/water contact (*fsssh → plop*) | *"A real 3D origami paper vessel!"* |
| **1.35s – 1.8s** | **Ripple Becomes Interface** | Circular ripple expands outward. As it passes, it briefly illuminates the underlying ocean with a faint cyan coordinate grid. | Soft glass-water tonal resonance | *"The ocean isn't just decoration; it's a computational laboratory."* |
| **1.8s – 2.0s** | **Eyebrow Reveal** | Monospace tag fades in: `SAILORLABS / OPEN OCEAN LAB` with subtle vertical drift. | None | *"Identity established."* |
| **2.0s – 2.25s** | **First Headline Fragment** | Heavy typographic strike: `BUILD.` | None | *"Direct and focused."* |
| **2.25s – 2.5s** | **Second Headline Fragment** | Counter-strike lands heavier: `WITHOUT THE SLOP.` | None | *"Strong point of view. They reject bloated AI noise."* |
| **2.5s – 2.75s** | **Value Proposition** | Supporting paragraph fades in: `Developer tools, experiments, and open software for builders who'd rather spend their time building than paying for another subscription.` | None | *"Developer-first ethos. Clear utility."* |
| **2.75s – 3.0s** | **Telemetry Labels** | Small vessel telemetry indicators fade in around the boat: `VESSEL: PAPER_01`, `STATUS: FLOATING`, `SIGNAL: 100%`. | Subtle interface hum | *"The vessel has instrument readings."* |
| **3.0s – 3.2s** | **The Settle Pause** | For ~200ms, all entrance transitions freeze. The user reads without visual distraction. | Ambient ocean silence | Complete comprehension of the message. |
| **3.2s – 4.2s** | **Cursor as Wind** | User moves mouse. Ocean water immediately displaces under pointer. The boat calculates heading vector and smoothly turns toward cursor wake. | Soft wind/current texture (*shhhhhh*) | *"Moving my cursor creates actual currents that steer the boat!"* |
| **4.2s – 5.0s** | **The Wake & Particles** | Boat leaves a subtle wake trail with bioluminescent plankton particles resembling data packets. Micro-splash on proximity. | Tactile micro-splash | *"The boat is my avatar in this system."* |
| **5.0s – 7.0s** | **HUD Online** | Naval HUD elements wake: `⚓ SAILORLABS` (top-left), `DEPTH 004m` (top-right), live compass heading (`018°`), speed (`0.7 kt`). | Faint digital tick | *"The interface is an instrument panel."* |
| **7.0s – 8.5s** | **The Hook** | Secondary statement fades in under headline: *“There's more beneath the surface.”* | Low harmonic swell | Curiosity spikes. |
| **8.5s – 10.0s** | **Scroll Invitation** | Scroll prompt pulses with wave frequency: `DESCEND INTO THE LAB` / `SCROLL TO DIVE ↓`. Water darkens toward the bottom edge. | Deep abyssal resonance | *"I want to see what's down there."* |

---

## 2. Zero-Allocation Mathematical Formulation & Physics Loop

The interactive simulation executes at a locked 60 FPS with **zero per-frame dynamic object allocations** (0 bytes Garbage Collection pressure).

### 2.1 Analytical Plane Intersection ($y = 0$)
Given unprojected camera ray origin $\mathbf{O} = (O_x, O_y, O_z)$ and normalized ray direction $\mathbf{D} = (D_x, D_y, D_z)$:

$$t_{\text{hit}} = \frac{-O_y}{D_y}$$

$$\mathbf{P}_{\text{target}} = \mathbf{O} + t_{\text{hit}}\mathbf{D} \quad (\text{valid when } \vert{}D_y\vert{} > \epsilon \text{ and } t_{\text{hit}} \ge 0)$$

### 2.2 Sum of Sines Wave Elevation & Partial Derivatives
For $N$ wave octaves with peak amplitude $A_i$, spatial frequencies $(k_{ix}, k_{iz})$, and angular frequency $\omega_i$, evaluated at time $t$ and spatial coordinate $(x, z)$:

$$\phi_i(x, z, t) = k_{ix} x + k_{iz} z - \omega_i t$$

$$y(x, z, t) = \sum_{i=1}^N A_i \sin(\phi_i)$$

$$\frac{\partial y}{\partial x} = \sum_{i=1}^N A_i k_{ix} \cos(\phi_i), \quad \frac{\partial y}{\partial z} = \sum_{i=1}^N A_i k_{iz} \cos(\phi_i)$$

### 2.3 Surface Normal, Pitch, Roll, and Yaw

$$\mathbf{N} = \frac{\left(-\frac{\partial y}{\partial x},\, 1,\, -\frac{\partial y}{\partial z}\right)}{\sqrt{1 + \left(\frac{\partial y}{\partial x}\right)^2 + \left(\frac{\partial y}{\partial z}\right)^2}}$$

- **Pitch angle** ($\theta$ forward/aft tilt): $\theta_{\text{pitch}} = \arctan\left(\frac{\partial y}{\partial z}\right)$
- **Roll angle** ($\phi$ port/starboard list): $\phi_{\text{roll}} = \arctan\left(-\frac{\partial y}{\partial x}\right)$
- **Target Yaw heading** ($\psi_{\text{target}}$):

$$\psi_{\text{target}} = \text{atan2}(P_{\text{target}, x} - x_{\text{boat}},\, P_{\text{target}, z} - z_{\text{boat}})$$

### 2.4 Exponential Heading Smoothing (Frame-Rate Independent)
To avoid 360° spin flips, angular delta is normalized to $[-\pi, \pi]$:

$$\Delta\psi = \text{atan2}(\sin(\psi_{\text{target}} - \psi_{\text{current}}),\, \cos(\psi_{\text{target}} - \psi_{\text{current}}))$$

$$\psi_{\text{next}} = \psi_{\text{current}} + \Delta\psi \cdot \left(1.0 - e^{-\lambda \cdot \Delta t}\right)$$

### 2.5 Decoupled Euler Construction
Rotations are composed using **`YXZ` Euler ordering**, ensuring yaw steering does not twist the pitch and roll axes out of alignment with the physical water surface:

$$\mathbf{R} = \mathbf{R}_y(\psi_{\text{current}}) \cdot \mathbf{R}_x(\theta_{\text{pitch}}) \cdot \mathbf{R}_z(\phi_{\text{roll}})$$

---

## 3. Hero DOM Typography, Copy, & CTA Specifications

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ⚓ SAILORLABS                                                    DEPTH 004m  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   SAILORLABS / OPEN OCEAN LAB                                               │
│                                                                             │
│   BUILD.                                                                    │
│   WITHOUT THE SLOP.                                                         │
│                                                                             │
│   Developer tools, experiments, and open software for builders              │
│   who'd rather spend their time building than paying for another            │
│   subscription.                                                             │
│                                                                             │
│   [ OPEN SOURCE ]     [ 0-NONSENSE ]     [ NPM READY ]                      │
│                                                                             │
│   ┌──────────────────────────────────────────────────────────────┐          │
│   │ $ npm install @sailorlabs/relayflow                     [⧉]  │          │
│   └──────────────────────────────────────────────────────────────┘          │
│                                                                             │
│   [ DIVE INTO THE LAB ↓ ]              [ VIEW THE FLEET → ]                 │
│                                                                             │
│                         ↓ DESCEND INTO THE LAB ↓                            │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 3.1 Typography Matrix
- **Eyebrow**: `SAILORLABS / OPEN OCEAN LAB`
  - Font: JetBrains Mono / Monospace, `text-xs`, tracking `0.18em`, color `--sl-cyan` (`#64FFDA`).
- **Primary Headline**:
  - Line 1: `BUILD.` (`text-5xl md:text-7xl font-bold tracking-tight text-parchment`)
  - Line 2: `WITHOUT THE SLOP.` (`text-4xl md:text-6xl font-bold tracking-tight text-parchment-dimmed`)
- **Supporting Paragraph**:
  - Content: `Developer tools, experiments, and open software for builders who'd rather spend their time building than paying for another subscription.`
  - Font: Inter / Sans, `text-base md:text-lg`, max width 620px, text color `text-muted-foreground`.
- **Badges**:
  - `OPEN SOURCE` · `0-NONSENSE` · `NPM READY`
  - Minimalist monospace pills with subtle border `border-border` and cyan accent dots.

### 3.2 Action Cluster & Micro-Feedback
1. **Primary Button (`[ DIVE INTO THE LAB ↓ ]`)**:
   - Styling: Solid cyan glow (`bg-cyan text-abyss font-mono font-semibold px-6 py-3.5 rounded hover:bg-cyan/90 hover:shadow-[0_0_24px_rgba(100,255,218,0.4)]`).
   - Behavior: Executes smooth scroll to `#zone-2` ("The Logic Trench").
2. **Secondary Button (`[ VIEW THE FLEET → ]`)**:
   - Styling: Transparent ghost button with subtle border (`border border-border font-mono text-parchment hover:border-cyan/50`).
3. **One-Click Terminal Command Badge**:
   - Command: `$ npm install @sailorlabs/relayflow`
   - Click action: Copies command to clipboard, displays `✓ COPIED`, emits a tactile audio micro-tick, and sends an outward displacement ripple across the WebGL ocean plane.

---

## 4. Audio-Visual Sensory Feedback Matrix

Audio is integrated using Web Audio API and HTML5 Audio elements, strictly requiring a user-initiated interaction or explicit mute/unmute control.

| Event | Visual Reaction | Sound Cue Asset | Volume / Dynamics |
| :--- | :--- | :--- | :--- |
| **Initial Ambient Voyage** | Moonlight horizon & slow oceanic swell | `fopihe-calm-ocean-breeze-325556.mp3` | -24 dB, looping, gentle fade-in |
| **Boat Water Landing** | Radial water displacement & grid illumination | `mixkit-small-waves-harbor-rocks-1208.wav` | -18 dB, single transient impact |
| **Cursor Ocean Stirring** | GLSL vertex ripple following mouse raycast | `mixkit-water-bubble-1317.wav` | Modulated by cursor speed (0–12 dB) |
| **Hover CTA Button** | Micro-lift + subtle cyan border glow | UI tactile tick | ~50ms micro-transient |
| **Copy Terminal Badge** | Pill turns cyan (`✓ COPIED`) + outward ocean wave | `mixkit-liquid-bubble-3000.wav` | High-clarity single pop |
| **Scroll to Zone 2** | Camera tilts downward, water darkens | Low-frequency sub-bass swell | 40 Hz low-pass sweep |

---

## 5. Live Telemetry HUD & Coordinate Grid

Mounted as an unobtrusive overlay over the 3D canvas:
- **Top-Left**: `⚓ SAILORLABS` (Logo badge with live link to top).
- **Top-Right**: `DEPTH 004m` | `SOUND: [ON / OFF]`.
- **Vessel Telemetry Box**:
  - `VESSEL: PAPER_01`
  - `COURSE: 018°` (updates in real time as boat steers)
  - `SPEED: 0.7 kt` (proportional to boat translational velocity)
  - `COORDS: X: +02.4m | Z: -01.8m`
  - `STATUS: BUOYANT / RUNNING`
- **Bottom Navigation Anchor**:
  - `01 / 06 SURFACE HARBOR`
  - Wave-synced scroll chevron pointing to Zone 2.

---

## 6. Performance Budget & Graceful Fallbacks

- **WebGL Draw Calls**: $\le 6$ draw calls for the entire hero scene.
- **Triangles**: ~20,000 ocean mesh tris + 36 origami boat tris + 250 instanced particle points.
- **Frame Rate**: Locked 60 FPS on standard desktop and mobile hardware.
- **Fallback Mode**: If WebGL 2.0 is unsupported or FPS $< 30$ for 3 seconds, gracefully reduces mesh segments and disables dynamic particle displacement while keeping CSS/DOM layout 100% intact.
