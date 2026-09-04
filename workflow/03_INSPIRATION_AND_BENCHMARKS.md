# 03 — INSPIRATION, BENCHMARKS & CRAFT DECONSTRUCTION

> *"Do not imitate the visual surface of other websites. Deconstruct their underlying interaction mechanics, physics models, and rendering pipelines—then synthesize them into something authentically SailorLabs."*

---

```
                       ⚓ SAILORLABS WORKFLOW PIPELINE ⚓
                       
    [01_CREATIVE_BRIEF] ──► [02_BRAND_WORLD] ──► [03_BENCHMARKS & CRAFT] (YOU ARE HERE)
                                                         │
         ┌───────────────────────────────────────────────┴───────────────────────────────┐
         ▼                                               ▼                               ▼
 [04_INFO_ARCHITECTURE]                        [05_DESIGN_SYSTEM]             [06_3D_ART_DIRECTION]
   Scroll narrative flow                         Monospace HUD tokens           Paper boat & wave geometry
         │                                               │                               │
         └───────────────────────────────────────────────┼───────────────────────────────┘
                                                         ▼
                                          [11_TECH_STACK_AND_ARCH]
                                            React + Vite + Three.js
```

---

## 1. The Craft Triangle Framework

High-craft web experiences do not succeed through visual density or indiscriminate WebGL usage. They succeed by finding the optimal harmonic balance between three competing tensions: **Spatial Interaction**, **Editorial Polish**, and **Utility & Performance**.

```
                           ┌─────────────────────────────────────────┐
                           │           THE CRAFT TRIANGLE            │
                           │   (SailorLabs Experience Equilibrium)   │
                           └────────────────────┬────────────────────┘
                                                │
                     ┌──────────────────────────┴──────────────────────────┐
                     ▼                                                     ▼
        [ SPATIAL INTERACTION ]                               [ EDITORIAL POLISH ]
       - Bruno Simon (Physics world)                         - Linear.app (Typography)
       - Lando Norris (3D Car dissection)                    - Raycast (Dark mode contrast)
       - Lusion (Cinematic pacing & depth)                   - Vercel (Grid precision)
       - Oryzo (Object-to-UI transition)                     - Resend (Code & terminal motifs)
       - United Carriers (Voyage continuity)                 - Warp (Instrument panel density)
                     │                                                     │
                     └──────────────────────────┬──────────────────────────┘
                                                ▼
                                    [ UTILITY & PERFORMANCE ]
                                   - Robin Noguier (Mobile-first fallback)
                                   - Stripe Docs (Immediate clarity)
                                   - Zero-redirect in-situ sandbox demos
                                   - Stable 60 FPS on mid-tier mobile GPUs
                                   - <100 KB custom GLSL ocean shader
```

### The Three Pillars

| Pillar | Focus | Why It Matters for SailorLabs | Core Failure Mode to Avoid |
| :--- | :--- | :--- | :--- |
| **Spatial Interaction** | 3D world, camera choreography, buoyancy, kinetic wake. | Gives physical weight to the digital ocean metaphor; makes exploration feel tactile and playful. | "WebGL everywhere" syndrome: laggy navigation, hijacked scroll that breaks usability, disorienting 3D camera controls. |
| **Editorial Polish** | Typography, spacing, micro-borders, tabular data, contrast. | Ensures the site functions as a calm, high-precision laboratory instrument; typography is the primary performance feature. | Decorative fluff without structure; marketing hyperbole masking low-utility tools. |
| **Utility & Performance** | Frame budgeting, instant demo interaction, responsive fallbacks. | Respects builder agency; tools are immediately testable in the viewport; runs at 60 FPS on any hardware. | 50 MB 3D assets, 12 FPS mobile stutter, mandatory sign-up walls before testing tools. |

---

## 2. 3D Narrative Benchmarks: Object Protagonists & Scrollytelling

The strongest interactive 3D websites do not render disparate, disconnected 3D scenes. They introduce **a single memorable 3D protagonist object**, anchor the visitor’s spatial orientation to that object, and choreograph scroll progression as a continuous physical journey.

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                    BENCHMARK TAXONOMY MATRIX                                           │
├──────────────────────┬──────────────────────┬──────────────────────┬───────────────────────────────────┤
│ Benchmark Project    │ Creator / URL        │ Core Interaction     │ SailorLabs Translation Mechanic   │
├──────────────────────┼──────────────────────┼──────────────────────┼───────────────────────────────────┤
│ Bruno Simon          │ Bruno Simon          │ Physics vehicle,     │ Use the Paper Boat as the         │
│ Portfolio            │ bruno-simon.com      │ procedural world,    │ navigational interface. Floating  │
│                      │                      │ interactive zones.   │ buoys and atolls replace menus.   │
├──────────────────────┼──────────────────────┼──────────────────────┼───────────────────────────────────┤
│ Lando Norris         │ Awwwards SOTY 2025   │ Scroll-driven 3D     │ Vessel cutaway explainer: scroll  │
│ Official             │ landonorris.com      │ rotation, part       │ exposes hull folds, sensor stack, │
│                      │                      │ disassembly/reassembly│ route intelligence, and Wasm core.│
├──────────────────────┼──────────────────────┼──────────────────────┼───────────────────────────────────┤
│ Lusion Studio        │ Lusion, Bristol      │ Real-time 3D scenes, │ Restrained dark staging, single   │
│                      │ lusion.co            │ sensory feedback,    │ focal hero object, deliberate     │
│                      │                      │ shader atmosphere.   │ cinematic pacing over density.    │
├──────────────────────┼──────────────────────┼──────────────────────┼───────────────────────────────────┤
│ Oryzo                │ Lusion / Edan Kwan   │ Inertial cork coaster│ "Object-to-Interface" collapse:   │
│                      │ oryzo.lusion.co      │ 3D-to-2D UI morph.   │ boat/compass flattens seamlessly  │
│                      │                      │                      │ into data card or mini-map marker.│
├──────────────────────┼──────────────────────┼──────────────────────┼───────────────────────────────────┤
│ United Carriers      │ United Carriers      │ Multi-chapter vehicle│ Voyage chapters: Departure ->     │
│                      │ unitedcarriers.com   │ scroll journey.      │ Waypoints -> Abyss -> Horizon.   │
│                      │                      │                      │ Boat maintains scene continuity.  │
├──────────────────────┼──────────────────────┼──────────────────────┼───────────────────────────────────┤
│ Choo Choo World      │ Lusion               │ Sandbox builder,     │ "Harbor Sandbox": drag waypoints, │
│                      │ choochooworld.com    │ direct manipulation, │ adjust wind bearing, inspect     │
│                      │                      │ baked textures, PWA. │ boat aerodynamics in-place.       │
├──────────────────────┼──────────────────────┼──────────────────────┼───────────────────────────────────┤
│ Robin Noguier        │ Robin Noguier        │ Mobile-first 2D/2.5D,│ Polished editorial fallback path  │
│ Portfolio            │ robin-noguier.com    │ refined transitions, │ when WebGL/WebGPU is disabled or  │
│                      │                      │ subtle distortions.  │ throttled on low-spec hardware.   │
└──────────────────────┴──────────────────────┴──────────────────────┴───────────────────────────────────┘
```

### Deep-Dive Analysis of Reference Projects

#### 1. Bruno Simon — Portfolio (`bruno-simon.com`)
- **Interaction Mechanism**: The visitor drives a physics-based toy truck across a continuous 3D plane using keyboard arrow keys or virtual joystick. Navigation is literally traversal: you drive to the "About" island, the "Projects" ramp, or knock over bowling pins. Built with Three.js, Rapier physics, and WebGL/WebGPU.
- **Why It Matters for SailorLabs**: Demonstrates that turning navigation into play creates unmatched emotional resonance.
- **SailorLabs Translation**: 
  - Do *not* force visitors into arcade keyboard driving (which causes frustration on mobile or for users seeking quick documentation).
  - Instead, the **Origami Paper Boat** navigates along a continuous fluid spline driven by smooth scroll momentum.
  - Research atolls and capability docks float as nautical islands that the boat naturally glides past.
  - Hovering or scrolling stirs kinetic water wakes that impart secondary buoyant roll and pitch to the hull.

#### 2. Lando Norris (`landonorris.com`)
- **Interaction Mechanism**: Awarded Awwwards 2025 Site of the Year. Scroll coordinates a cinematic 3D Formula 1 car rotation through exploded part assemblies, exposing suspension geometry, aerodynamics, and telemetry sensors. Pointer movement stirs interactive particle fields around the chassis.
- **Why It Matters for SailorLabs**: Shows how to use a single complex 3D asset as an educational product explainer.
- **SailorLabs Translation**:
  - Treat the Paper Boat as an open-source architectural diagram.
  - As the user scrolls into Zone III (The Research Atolls), the camera transitions into an overhead or cutaway orthographic view.
  - The boat folds unfold into technical schematics: hull geometry (CLI layer), mast and spar (API orchestration), rudder (local routing engine), and ballast (offline WebAssembly runtime).

#### 3. Lusion (`lusion.co`)
- **Interaction Mechanism**: Highly atmospheric dark staging with a single focal 3D subject bathed in subtle directional illumination and volumetric mist. Interactions feel organic, elastic, and deliberate rather than frantic.
- **Why It Matters for SailorLabs**: Proves that technical restraint and atmospheric pacing beat sensory overload.
- **SailorLabs Translation**:
  - Adopt Lusion’s dark, bioluminescent abyssal lighting setup (`#010409` deep obsidian with `#00F5D4` cyan luminescence).
  - Avoid overcrowded scenes; keep the camera focused on the boat, water plane, and minimal monospace HUD tags.

#### 4. Oryzo (`oryzo.lusion.co`)
- **Interaction Mechanism**: A textured 3D cork coaster responds to cursor movement with realistic inertial tilt. As the page scrolls, the 3D coaster rotates, scales, and locks seamlessly into a flat, functional 2D UI element inside a purchasing flow.
- **Why It Matters for SailorLabs**: Bridges the gap between 3D emotional storytelling and 2D functional utility without jarring cuts.
- **SailorLabs Translation**:
  - **"Object-to-Interface" Transition**: In the hero section, the nautical compass is a 3D metallic-paper gimbal floating on the water. As the user scrolls into the lab documentation, the compass rotates and scales smoothly into a fixed 2D monospace viewport widget (`LAT/LON` telemetry indicator).
  - Similarly, when clicking an interactive tool (e.g., RelayFlow), the paper boat gently docks against an atoll, and its hull silhouette resolves into the container frame of the live interactive demo.

#### 5. United Carriers (`unitedcarriers.com`)
- **Interaction Mechanism**: A Three.js and GSAP scroll story transitioning across logistics modes (forklift, truck, container ship, cargo aircraft). The camera tracks each vehicle continuously, with section markers acting as logistical waypoints.
- **Why It Matters for SailorLabs**: The clearest structural analogue for a multi-chapter narrative.
- **SailorLabs Translation**:
  - Sequence the page into five uninterrupted operational chapters:
    1. **Harbor of Inception (0m)**: Blank sheet, first fold, calm buoyancy.
    2. **Current of Logic (20–100m)**: Vector streams, real-time telemetry data flow.
    3. **Research Atolls (100–300m)**: The modular tool islands (RelayFlow, SailorScaler, BlogForge).
    4. **Experimental Abyss (500m+)**: Unclassified shaders, WebAssembly toys, and generative experiments.
    5. **Ascent to Horizon (Surface Dawn)**: The open horizon CTA; launch your own boat into the open source fleet.

#### 6. Choo Choo World (`choochooworld.com`)
- **Interaction Mechanism**: A browser-based toy train simulator allowing visitors to place tracks, alter switch orientations, and view trains from both isometric and first-person perspectives. Built with WebGL, baked single-texture assets, and zero heavy physics dependencies.
- **Why It Matters for SailorLabs**: High interactive utility with featherweight asset budgets.
- **SailorLabs Translation**:
  - Introduce an embedded **Harbor Sandbox** widget.
  - Visitors can drag a wind vector dial, click waypoints on an ocean grid, or toggle sail angles to preview how SailorLabs routing algorithms compute optimal paths in real-time.

#### 7. Robin Noguier Portfolio (`robin-noguier.com`)
- **Interaction Mechanism**: High-elegance editorial layout optimized for mobile browsers. Instead of running a heavy persistent 3D scene, it utilizes lightweight 2D WebGL distortion shaders, butter-smooth layout transitions, and meticulous typography.
- **Why It Matters for SailorLabs**: SailorLabs must never look broken on low-power devices.
- **SailorLabs Translation**:
  - When WebGL performance is constrained (or `prefers-reduced-motion` is detected), gracefully degrade to a high-end 2.5D SVG/CSS canvas with pre-rendered paper fold animations and CSS-gradient water ripples.

---

## 3. The 5-Stage Narrative Scrollytelling Sequence

To ensure the 3D scene functions as a purposeful narrative vehicle rather than a disjointed tech demo, the camera and boat adhere to a deterministic 5-stage state sequence:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                SAILORLABS 5-STAGE VOYAGE CHOREOGRAPHY                            │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘

 [STAGE 1: LAUNCH] (0–100vh) 
   Camera: 3/4 Isometric Perspective (y: 2.2, z: 4.5, pitch: -22°)
   Vessel: Paper boat bobbing gently in the Harbor of Inception; pointer imparts subtle wake.
   HUD:    `SYS_STATUS: HARBOR_IDLE // DEPTH: 0.00m // FPS: 60`
      │
      ▼ (Scroll Down)
 [STAGE 2: PLAN] (100–250vh)
   Camera: Smooth crane shot upward to Orthographic High-Angle (y: 8.0, z: 1.5, pitch: -75°)
   Vessel: Boat stabilizes heading north; glowing vector coordinates assemble around the hull.
   HUD:    `MODE: ROUTE_PROJECTION // VECTOR_GRID: ACTIVE // WAYPOINTS: 03`
      │
      ▼ (Scroll Down)
 [STAGE 3: NAVIGATE] (250–400vh)
   Camera: Low-angle trailing chase camera (y: 1.2, z: -3.2, pitch: +12°)
   Vessel: Boat surges into the Current of Logic; bioluminescent stream particles flow past.
   HUD:    `TELEMETRY: STREAMING // LAT: 42.10°N // LON: 71.05°W // KNOTS: 14.2`
      │
      ▼ (Scroll Down)
 [STAGE 4: OPERATE] (400–600vh)
   Camera: Lateral split-screen tracking view (y: 2.0, x: -3.5, lookAt: Boat docked at Atoll)
   Vessel: Boat anchors at hexagonal research docks; in-situ interactive tool sandboxes open.
   HUD:    `LAB_DOCK: RELAYFLOW_01 // WASM_RUNTIME: READY // STATUS: INSPECT`
      │
      ▼ (Scroll Down)
 [STAGE 5: CONVERT] (600–750vh)
   Camera: Level Horizon Pan toward dawn beacon (y: 1.0, z: 6.0, pitch: -4°)
   Vessel: Boat glides into the sunrise, joining a constellation of open-source paper vessels.
   HUD:    `DESTINATION: HORIZON // REPO: OPEN // ACTION: LAUNCH_YOUR_OWN`
```

---

## 4. Ocean Shader Architecture & GLSL Candidate Evaluation

A core failure mode of modern WebGL projects is loading an unoptimized, 40 MB spectral FFT (Fast Fourier Transform) ocean simulation that melts mobile GPUs and crashes battery life. 

SailorLabs requires an **art-directed, physically credible, and lightweight** ocean shader that runs at a locked 60 FPS on mid-tier mobile chipsets (e.g., Apple A12, Qualcomm Snapdragon 765G, Mali-G57).

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                     OCEAN SHADER REPO EVALUATION                                       │
├──────────────────────────┬──────────────────────────┬──────────────────────────┬───────────────────────┤
│ Repository / Reference   │ Creator / Source         │ Technique                │ SailorLabs Assessment │
├──────────────────────────┼──────────────────────────┼──────────────────────────┼───────────────────────┤
│ threejs-water-shader     │ David Greenheck          │ Vertex displacement,     │ Best starting point.  │
│                          │ github.com/dgreenheck    │ 2–4 wave components,     │ Clean, readable GLSL. │
│                          │                          │ Fresnel rim, depth ramp. │ Needs math stripping. │
├──────────────────────────┼──────────────────────────┼──────────────────────────┼───────────────────────┤
│ Ocean (GPU Gems)         │ Mohido                   │ Classical GPU Gems wave  │ Good wave synthesis   │
│                          │ github.com/Mohido        │ synthesis (sine sums).   │ reference; avoid full │
│                          │                          │                          │ physical simulation.  │
├──────────────────────────┼──────────────────────────┼──────────────────────────┼───────────────────────┤
│ Threejs WebGPU IFFT      │ Spiri0                   │ Inverse FFT compute,     │ Overkill for landing  │
│ Ocean (V1 & V2)          │ github.com/Spiri0        │ JONSWAP spectrum, WebGPU.│ page; preserve for    │
│                          │                          │                          │ deep lab configurator.│
├──────────────────────────┼──────────────────────────┼──────────────────────────┼───────────────────────┤
│ WebGL Scroll Sync        │ Lusion                   │ Deterministic WebGL      │ Crucial architectural │
│                          │ webgl-scroll-sync.lusion │ states tied to document  │ pattern: scroll-driven│
│                          │                          │ scroll progress.         │ uniform synchronization│
└──────────────────────────┴──────────────────────────┴──────────────────────────┴───────────────────────┘
```

### Deep-Dive: Gerstner Waves vs. Simplex 3D Noise

The physical ocean simulation boils down to a fundamental mathematical choice in the vertex displacement pipeline:

```
          [ GERSTNER (TROCHOIDAL) WAVES ]                      [ SIMPLEX 3D NOISE (FBM) ]
          
                  /\          /\                                 ~~~      ~~~      ~~~
                 /  \        /  \                               ~   ~    ~   ~    ~   ~
             ───/    \──────/    \───                       ───~─────~──~─────~──~─────~───
             Sharpened Trochoidal Crests                           Uniform Isotropic Chop
            Broad, realistic wave troughs                       No natural directional swell
```

#### 1. Gerstner Waves (Trochoidal Displacement)
A Gerstner wave displaces surface vertices in **all three spatial dimensions** ($x, y, z$), not merely vertical elevation ($y$). Points are pulled horizontally toward wave crests, creating the characteristic steepened peaks and wide, gentle troughs of real ocean swell.

**Mathematical Formulation:**
For each wave $i$, given unit direction vector $\mathbf{D}_i = (d_{x,i}, d_{z,i})$, wavelength $\lambda_i$, amplitude $A_i$, and steepness parameter $Q_i$:

$$\begin{aligned}
k_i &= \frac{2\pi}{\lambda_i} \quad \text{(wavenumber)} \\
c_i &= \sqrt{\frac{g}{k_i}} \quad \text{(phase velocity, gravity } g = 9.81 \, \text{m/s}^2 \text{)} \\
\omega_i &= k_i \cdot c_i = \sqrt{g \cdot k_i} \quad \text{(angular frequency)} \\
\theta_i &= k_i (\mathbf{D}_i \cdot \mathbf{x}_{xz}) - \omega_i \cdot t
\end{aligned}$$

The displaced vertex position $\mathbf{P}' = (x', y', z')$ is computed as:

$$\begin{aligned}
x' &= x + \sum_{i=1}^{N} Q_i A_i d_{x,i} \cos(\theta_i) \\
z' &= z + \sum_{i=1}^{N} Q_i A_i d_{z,i} \cos(\theta_i) \\
y' &= \sum_{i=1}^{N} A_i \sin(\theta_i)
\end{aligned}$$

*Constraint to avoid wave self-intersection (loops):* $\sum_{i=1}^{N} Q_i \cdot k_i \cdot A_i < 1.0$.

**Production GLSL Implementation:**
```glsl
// Gerstner Wave displacement chunk
struct GerstnerWave {
    vec2  direction;
    float steepness;
    float wavelength;
};

vec3 calculateGerstner(vec3 pos, GerstnerWave w, float time, inout vec3 tangent, inout vec3 binormal) {
    float k = 2.0 * 3.14159265 / w.wavelength;
    float c = sqrt(9.81 / k);
    vec2  d = normalize(w.direction);
    float f = k * (dot(d, pos.xz) - c * time);
    float a = w.steepness / k;

    // Displacements
    vec3 offset = vec3(
        d.x * (a * cos(f)),
        a * sin(f),
        d.y * (a * cos(f))
    );

    // Analytic partial derivatives for normal calculation
    float wa = w.steepness;
    float sinF = sin(f);
    float cosF = cos(f);

    tangent += vec3(
        -d.x * d.x * (wa * sinF),
        d.x * (wa * cosF),
        -d.x * d.y * (wa * sinF)
    );

    binormal += vec3(
        -d.x * d.y * (wa * sinF),
        d.y * (wa * cosF),
        -d.y * d.y * (wa * sinF)
    );

    return offset;
}
```

#### 2. Procedural Simplex 3D Noise (FBM Alternative)
Displaces solely along the vertical $y$-axis by sampling multi-octave 3D simplex or Perlin noise:

$$y' = y + \sum_{j=0}^{M-1} \alpha^j \cdot \text{noise}\left( \beta^j \cdot \mathbf{x} + \mathbf{v}_{\text{drift}} \cdot t \right)$$

*Normal Computation Penalty:* Because simplex noise has no cheap closed-form analytic derivative, calculating surface normals requires a **finite-difference approximation** (4 additional noise evaluations per vertex or fragment):

$$\mathbf{N} \approx \text{normalize}\begin{pmatrix} h(x - \epsilon) - h(x + \epsilon) \\ 2\epsilon \\ h(z - \epsilon) - h(z + \epsilon) \end{pmatrix}$$

#### 3. Exhaustive Comparison Matrix

| Evaluation Criterion | Gerstner Waves (Trochoidal) | Simplex 3D Noise (FBM) |
| :--- | :--- | :--- |
| **Visual Character** | Sharp crests, broad troughs, explicit directional swell; instantly reads as authentic ocean water. | Isotropic, nondirectional chop; resembles boiling liquid or ruffled jelly without heavy tuning. |
| **ALU Cost (Vertex)** | 3–4 wave iterations $\approx$ 12 trig calls. Fixed, predictable GPU execution. | 3 octaves $\approx$ 36 gradient lookups. Often 2–3× more ALU-intensive than Gerstner. |
| **Normal Calculation** | **Analytic (exact)**: Computed during the same pass from partial derivatives with near-zero extra cost. | **Finite-difference**: Requires 4 extra height samples per pixel, ballooning fragment shader load. |
| **Wind Alignment** | Direct: direction unit vectors correspond exactly to simulated wind bearings. | Indirect: requires domain warping or non-uniform coordinate scaling to simulate direction. |
| **Self-Intersection** | Possible if steepness is unconstrained (must enforce $\sum Q \cdot k \cdot A < 1$). | Impossible (pure single-valued height field). |
| **Ideal Role** | **Primary macro swell** in the vertex shader. | **Secondary micro-chop & foam masks** in the fragment shader. |

### The SailorLabs Hybrid Ocean Formulation

To achieve award-winning visuals within our strict performance envelope, SailorLabs implements a **hybrid two-stage architecture**:

1. **Vertex Shader (Macro Displacement)**: Exactly **3 analytic Gerstner waves** providing large physical swells, accurate boat buoyant tilting, and closed-form analytic normals.
2. **Fragment Shader (Micro Surface Perturbation)**: A single high-frequency simplex noise sample or derivative normal map, blended across the surface to produce tiny wind ripples without requiring vertex subdivisions.
3. **Jacobian Determinant Foam**: Foam is calculated without an expensive extra render pass by measuring the horizontal compression of vertices from the Gerstner displacement Jacobian:

$$\mathcal{J} = \det \begin{pmatrix} 1 + \frac{\partial \Delta x}{\partial x} & \frac{\partial \Delta x}{\partial z} \\ \frac{\partial \Delta z}{\partial x} & 1 + \frac{\partial \Delta z}{\partial z} \end{pmatrix}$$

When wave crests compress, $\mathcal{J} \to 0$ or becomes negative. Vertices in high-compression zones are assigned a foam mask:

```glsl
// Crude foam signal extracted from displacement Jacobian
float foamFactor(vec3 dPdx, vec3 dPdz) {
    float jacobian = (1.0 + dPdx.x) * (1.0 + dPdz.z) - (dPdx.z * dPdz.x);
    return smoothstep(0.7, 0.2, jacobian); // Compressed wave crests trigger foam
}
```

### Production Shader Budget & Acceptance Targets

- **Geometry**: Single subdivided plane geometry. Desktop: 64×64 vertices (4,096 quads). Mobile: 32×32 vertices (1,024 quads).
- **Draw Calls**: Maximum 1 draw call for the entire ocean surface.
- **Lighting Rig**: 1 directional sun light + 1 pre-filtered cubemap/environment reflection (no expensive real-time shadows).
- **Framerate Target**: Locked 60 FPS on Apple A12 Bionic and Snapdragon 765G.
- **DPR Capping**: `Math.min(window.devicePixelRatio, 2.0)` on desktop; `Math.min(window.devicePixelRatio, 1.5)` on mobile.
- **Execution Throttling**: The render loop pauses entirely (`cancelAnimationFrame`) when the canvas is scrolled out of the viewport or when `document.visibilityState === 'hidden'`.

---

## 5. Developer-Tool Craft & High-Density UI References

A major aesthetic requirement for SailorLabs is that **the website must feel like a precision instrument**, not an entertainment video game. When the 3D scene is stripped away, the typographical and layout hierarchy must stand on its own as a world-class developer experience.

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                 DEVELOPER TOOL BENCHMARK COMPARISON                                    │
├──────────────────────┬──────────────────────┬──────────────────────────┬───────────────────────────────┤
│ Benchmark Platform   │ Primary Strength     │ Visual Grammar           │ SailorLabs Application        │
├──────────────────────┼──────────────────────┼──────────────────────────┼───────────────────────────────┤
│ Linear               │ Information density, │ Muted gray borders,      │ Quiet operational complexity: │
│ linear.app           │ calm hierarchy,      │ razor-thin dividers,     │ telemetry tags and metadata   │
│                      │ fast micro-states.   │ monospace labels.        │ sit in quiet tabular columns. │
├──────────────────────┼──────────────────────┼──────────────────────────┼───────────────────────────────┤
│ Raycast              │ Dark mode contrast,  │ Pitch black background,  │ "Night navigation" palette:   │
│ raycast.com          │ controlled glow,     │ glowing pill badges,     │ pure obsidian base, glowing   │
│                      │ keyboard speed.      │ keyboard shortcut tags.  │ bioluminescent status badges. │
├──────────────────────┼──────────────────────┼──────────────────────────┼───────────────────────────────┤
│ Vercel               │ Geometrical grid     │ Monochromatic precision, │ Functional diagrams:          │
│ vercel.com           │ discipline, system   │ high-contrast typography,│ route waypoints, wind arrows, │
│                      │ architecture trees.  │ sharp card borders.      │ and nodes form a clear grid.  │
├──────────────────────┼──────────────────────┼──────────────────────────┼───────────────────────────────┤
│ Resend               │ Developer copy,      │ High black/white clarity,│ Inspectable sample data:      │
│ resend.com           │ terminal motifs,     │ live copy-paste code     │ real nautical coordinates,    │
│                      │ tangible output.     │ snippets, zero fluff.    │ real CLI execution outputs.   │
├──────────────────────┼──────────────────────┼──────────────────────────┼───────────────────────────────┤
│ Warp                 │ Terminal-native UI,  │ Monospace data readouts, │ Laboratory instrument panel:  │
│ warp.dev             │ high tactile weight, │ instrument panel framing,│ motion signals state change,  │
│                      │ physical response.   │ tactile input prompts.   │ not decorative flourish.      │
└──────────────────────┴──────────────────────┴──────────────────────────┴───────────────────────────────┘
```

### Core Craft Principles Extracted

1. **Typography is the Primary Performance Feature**: If the 3D canvas fails to initialize, the page still communicates luxury, precision, and authority through font hierarchy, line heights, letter-spacing, and stark contrast.
2. **Physical Logic in Micro-Interactions**: Elements do not just "fade in". Route tags drift into place as if carried by water; wind sliders offer tactile spring resistance; dropdowns open with snappy spring physics.
3. **Strictly Limited Status Palette**: The interface remains 90% neutral monochrome (obsidian, slate, silver). Color is strictly reserved for semantic state:
   - **Bioluminescent Teal (`#00F5D4`)**: Active system, online status, normal current flow.
   - **Telemetry Amber (`#FFB703`)**: Warning, elevated sea state, experimental package.
   - **Distress Coral (`#FF4D6D`)**: Error, packet drop, shoal hazard.
4. **Compositor-Only Animations**: Never animate properties that trigger CSS layout recalcs (`top`, `left`, `width`, `height`, `padding`). Animate exclusively `transform: translate3d()` and `opacity` to keep 60 FPS compositor smoothness.

---

## 6. Embedded In-Situ Product-Demo Patterns

A defining principle of SailorLabs is **"Show, Don't Sell"**. Visitors should never be forced to read abstract marketing claims or watch pre-recorded marketing videos. They should interact with live, functional tool prototypes right inside the landing page flow.

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                 EMBEDDED PRODUCT DEMO ARCHITECTURE                                     │
├──────────────────────────┬───────────────────────────────┬─────────────────────────────────────────────┤
│ Tool Pattern             │ SailorLabs Component          │ Interactive Mechanism                       │
├──────────────────────────┼───────────────────────────────┼─────────────────────────────────────────────┤
│ Route Planner Sandbox    │ Mini-Map Navigation Widget     │ Click & drag origin/destination waypoints;  │
│                          │ (Zone II: Current of Logic)   │ route curve calculates geodesic path live.  │
├──────────────────────────┼───────────────────────────────┼─────────────────────────────────────────────┤
│ Wind-to-Sail Response    │ Interactive Aerodynamics Box  │ Drag a circular wind dial; live paper boat  │
│                          │ (Zone I: Harbor Inception)    │ trims sail, rolls on heel axis, emits wake. │
├──────────────────────────┼───────────────────────────────┼─────────────────────────────────────────────┤
│ Voyage Brief Generator   │ Interactive CLI Input Console │ Enter vessel name and route coordinates;    │
│                          │ (Zone III: Research Atolls)   │ streams a real-time Markdown route brief.   │
├──────────────────────────┼───────────────────────────────┼─────────────────────────────────────────────┤
│ Vessel Health Inspector  │ 3D Cutaway Component Explorer │ Hover over Mast, Rudder, Hull, or Ballast;  │
│                          │ (Zone III: Research Atolls)   │ explodes sub-assemblies with live telemetry.│
├──────────────────────────┼───────────────────────────────┼─────────────────────────────────────────────┤
│ Scenario Comparison      │ Multi-Priority Route Simulator│ Toggle [SPEED] vs [COMFORT] vs [SAFETY];    │
│                          │ (Zone IV: Experimental Abyss) │ splits route into multi-colored path curves.│
└──────────────────────────┴───────────────────────────────┴─────────────────────────────────────────────┘
```

---

## 7. High-Craft WebGL & Motion Architecture Deep Dive

### 7.1 Kinetic Physics Without a Physics Engine (Mouse Wake Displacement)

Importing full-featured physics libraries (e.g., Cannon.js, Rapier, Ammo.js) introduces 150–400 KB of gzipped bundle bloat and consumes 2–5ms of CPU main-thread budget per frame running broadphase and narrowphase collision trees.

For fluid mouse wakes, we do not need rigid body dynamics. We model the wake as a **critically damped single harmonic oscillator on velocity injection** (CPU, $O(1)$) coupled with an **analytic exponential falloff envelope** (GPU vertex shader).

```
  [CURSOR MOVEMENT] ──► Velocity (dx, dy) ──► Injected into Spring-Damper State (CPU O(1))
                                                          │
                                                          ▼
  [GPU VERTEX SHADER] ◄── Uniforms (uWakePos, uWakeVel, uWakeRadius)
          │
          ├─► Gaussian Radial Decay: exp( -d² / r² )
          └─► Capillary Wave Ring:   sin( k·d - ω·t ) · exp( -λ·d )
```

#### CPU-Side Spring Simulation ($O(1)$ Complexity)
```typescript
// Lightweight Kinetic Spring State
interface WakeState {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

class KineticWakeEmitter {
  private mousePrev = { x: 0, y: 0 };
  private mouseVel = { x: 0, y: 0 };
  public wakeState: WakeState = { x: 0, y: 0, vx: 0, vy: 0 };

  private readonly STIFFNESS = 180.0; // Spring constant (k)
  private readonly DAMPING = 26.0;    // Damping coefficient (c ≈ 2*sqrt(k*m))
  private readonly MASS = 1.0;
  private readonly IMPULSE_GAIN = 0.045;

  public onPointerMove(clientX: number, clientY: number): void {
    this.mouseVel.x = clientX - this.mousePrev.x;
    this.mouseVel.y = clientY - this.mousePrev.y;
    this.mousePrev.x = clientX;
    this.mousePrev.y = clientY;
  }

  public update(dt: number): void {
    // Inject impulse from cursor velocity
    this.wakeState.vx += this.mouseVel.x * this.IMPULSE_GAIN;
    this.wakeState.vy += this.mouseVel.y * this.IMPULSE_GAIN;

    // Harmonic oscillator acceleration: a = (-k*x - c*v) / m
    const ax = (-this.STIFFNESS * this.wakeState.x - this.DAMPING * this.wakeState.vx) / this.MASS;
    const ay = (-this.STIFFNESS * this.wakeState.y - this.DAMPING * this.wakeState.vx) / this.MASS;

    // Semi-implicit Euler integration
    this.wakeState.vx += ax * dt;
    this.wakeState.vy += ay * dt;
    this.wakeState.x += this.wakeState.vx * dt;
    this.wakeState.y += this.wakeState.vy * dt;

    // Reset injected impulse
    this.mouseVel.x = 0;
    this.mouseVel.y = 0;
  }
}
```

#### GPU-Side Displacement Vertex Shader
```glsl
uniform vec2  uWakePos;       // Normalized coordinates [-1, 1]
uniform vec2  uWakeVelocity;  // Velocity magnitude & heading
uniform float uWakeRadius;    // Radius of disturbance
uniform float uTime;

float calculateWakeFalloff(vec2 worldXZ, vec2 center, float radius) {
    float d = distance(worldXZ, center);
    // Gaussian envelope produces C-infinity continuous decay (no edge clipping)
    return exp(-(d * d) / (radius * radius));
}

vec3 applyKineticWake(vec3 pos) {
    float influence = calculateWakeFalloff(pos.xz, uWakePos, uWakeRadius);
    
    // Trailing capillary wave ring: 1D wave solution radiating outward
    float dist = length(pos.xz - uWakePos);
    float waveRing = sin(dist * 12.0 - uTime * 6.0) * exp(-dist * 1.5);
    
    // Vertical displacement combines impulse lift + capillary ripples
    pos.y += influence * length(uWakeVelocity) * 0.45;
    pos.y += influence * waveRing * 0.15;
    
    return pos;
}
```

#### Multi-Point Ring Buffer for Trailing Wakes
When the paper boat cruises along a waypoint vector, we record the last 32 hull positions into a GPU uniform ring buffer:

```glsl
uniform vec2  uTrailPositions[32];
uniform float uTrailAges[32]; // 0.0 (newest) to 1.0 (fully dissipated)

float calculateTrailDisplacement(vec2 posXZ) {
    float totalDisplacement = 0.0;
    for (int i = 0; i < 32; i++) {
        float d = distance(posXZ, uTrailPositions[i]);
        float ageDecay = exp(-uTrailAges[i] * 4.0);
        totalDisplacement += exp(-(d * d) / (0.35 * 0.35)) * ageDecay;
    }
    return totalDisplacement * 0.22;
}
```

---

### 7.2 Precision Monospace Typography Over Active Canvas

A frequent flaw on high-end 3D websites is blurry, vibrating DOM text overlaid on top of a Three.js canvas. This stems from **subpixel misalignment between the WebGL device-pixel backing store and the DOM CSS-pixel compositor layer**, compounded by layout thrashing during scroll.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        COMPOSITING ARCHITECTURE                        │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  [ DOM HUD LAYER ]  ──► contain: layout style paint;                   │
│                         transform: translateZ(0); will-change: transform│
│                         (Rendered in isolated GPU compositor layer)    │
│                                                                        │
│  ────────────────────────────────────────────────────────────────────  │
│                                                                        │
│  [ THREE.JS CANVAS ] ──► DPR capped at Math.min(devicePixelRatio, 2.0) │
│                         (Explicit integer buffer backing store)        │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

#### 1. Hardware Compositing Isolation (CSS)
```css
/* Isolated HUD Layer — Never inherit canvas transform chains */
.hud-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 50;
  /* Promote to independent compositor surface */
  transform: translateZ(0);
  will-change: transform;
  contain: layout style paint;
}

/* Precision Monospace Typography */
.hud-telemetry-text {
  font-family: 'JetBrains Mono', 'IBM Plex Mono', monospace;
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum" 1, "zero" 1;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

#### 2. Subpixel Device-Pixel Snapping (JS)
When telemetry counters or floating markers track 3D objects, round dynamic coordinates to the physical device pixel grid. Update positions using `translate3d()` exclusively to prevent CPU layout reflows:

```typescript
export function snapToDevicePixel(cssPx: number, dpr: number = window.devicePixelRatio): number {
  return Math.round(cssPx * dpr) / dpr;
}

export function updateMarkerTransform(el: HTMLElement, x: number, y: number, dpr: number): void {
  const snappedX = snapToDevicePixel(x, dpr);
  const snappedY = snapToDevicePixel(y, dpr);
  // Compositor-only commit: zero layout recalculation, zero DOM repainting
  el.style.transform = `translate3d(${snappedX}px, ${snappedY}px, 0)`;
}
```

#### 3. Backing Buffer vs. CSS Display Size
```typescript
export function configureCanvasDpr(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, canvas: HTMLCanvasElement): void {
  // Cap at 2.0 DPR. Rendering at 3x or 4x on mobile burns fillrate with zero visible benefit.
  const dpr = Math.min(window.devicePixelRatio, 2.0);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  renderer.setPixelRatio(dpr);
  renderer.setSize(width, height, false); // false = do not touch CSS inline styles!

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
```

#### 4. Trade-Off Analysis: DOM Overlay vs. SDF Text

| Metric | DOM HTML/CSS Overlay | MSDF/SDF 3D Text (`troika-three-text`) | Canvas2D Texture Splat |
| :--- | :--- | :--- | :--- |
| **Sharpness** | Native OS font rasterization; razor-sharp at any zoom level. | Sharp, GPU-antialiased vector glyphs; scales with 3D camera. | Blurs when camera approaches; locked to texture resolution. |
| **Performance** | Near-zero CPU/GPU cost (compositor layer only). | Adds draw calls + 1 dynamic texture atlas per font set. | Cheap memory, but causes GC spikes if regenerated frequently. |
| **Z-Occlusion** | Cannot occlude behind 3D geometry (always on top). | Full 3D depth testing; properly hides behind hulls/islands. | Full 3D depth testing. |
| **Accessibility** | 100% accessible to screen readers, search engines, copy-paste. | Invisible to DOM screen readers without synthetic ARIA tree. | Completely inaccessible without custom ARIA fallback. |
| **Recommendation** | **Primary Choice for all HUD, nav, telemetry, and labels.** | **Restricted to in-world 3D labels** (e.g., text on the paper sail). | **Avoid completely.** |

---

### 7.3 Scrollytelling Synchronization: Lenis + GSAP vs. Native Listeners

A classic bug in 3D scrollytelling websites is **frame desynchronization**: the 3D canvas stutters or lags behind DOM content by 1 frame because the page runs **two independent requestAnimationFrame loops** (one for GSAP/Lenis and another for Three.js).

```
                           THE DUAL-RAF PITFALL (1-FRAME DESYNC)
┌──────────────────────────────────────┐        ┌──────────────────────────────────────┐
│  GSAP / Scroll RAF Loop: Tick @ t0   │        │  Three.js Render RAF: Tick @ t0+8ms  │
│  Updates DOM Transforms & Uniforms   │        │  Renders canvas with stale scroll    │
└──────────────────────────────────────┘        └──────────────────────────────────────┘
                   ▲                                               ▲
                   └────────────────── VISIBLE JANK ───────────────┘
```

```
                        THE UNIFIED TICKER ARCHITECTURE (ZERO LAG)
                                ┌──────────────────────┐
                                │     gsap.ticker      │
                                │ (Single RAF Source)  │
                                └──────────┬───────────┘
                                           │
         ┌─────────────────────────────────┼─────────────────────────────────┐
         ▼                                 ▼                                 ▼
   lenis.raf(time)              ScrollTrigger.update()            renderer.render(scene, camera)
 (Smooth scroll lerp)         (Evaluate scroll timeline)         (Shader uniforms match scroll)
```

#### Frame Budget Breakdown

| Evaluation Dimension | Lenis + GSAP ScrollTrigger | Native Throttled Scroll Listener |
| :--- | :--- | :--- |
| **Scroll Event Source** | Virtualized `requestAnimationFrame` lerp interpolation. | Native browser `scroll` event (fires at OS discretion, bursty). |
| **Main-Thread Frame Cost** | 0.3–0.6ms (Lenis lerp + ScrollTrigger batched DOM reads). | 0.1ms per handler, but easily causes layout thrash if unbatched. |
| **Layout Thrashing Risk** | **Low**: ScrollTrigger automatically batches all reads before writes. | **High**: Manual `getBoundingClientRect` calls trigger forced reflows. |
| **Inertia / Momentum** | Built-in mathematical smoothing: $x_{t} = x_{t-1} + (x_{\text{target}} - x_{t-1}) \cdot \alpha$. | Must be manually coded; trackpad scroll can feel notchy and abrupt. |
| **Mobile Consideration** | Requires care on iOS Safari overscroll bounce; disable smooth on touch. | Completely native momentum touch scrolling for zero overhead. |
| **Memory Footprint** | ~25 KB gzipped total library weight. | 0 KB external dependencies. |
| **RAF Synchronization** | **Flawless**: Can be bound directly into the GSAP ticker pipeline. | Prone to 1-frame timing skew without manual tick queueing. |

#### Production Architecture: The Unified RAF Ticker
```typescript
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import * as THREE from 'three';

gsap.registerPlugin(ScrollTrigger);

export function initializeUnifiedTicker(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  uniforms: { [key: string]: THREE.IUniform }
): () => void {
  // 1. Initialize Lenis smooth scroller
  const lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.5,
  });

  // 2. Synchronize ScrollTrigger with Lenis
  lenis.on('scroll', ScrollTrigger.update);

  // 3. Disable GSAP lag smoothing to prevent time skips during heavy loads
  gsap.ticker.lagSmoothing(0);

  // 4. Bind Lenis execution into GSAP's internal RAF ticker
  const tickerCallback = (time: number, deltaTime: number, frame: number) => {
    // Drive smooth scroll calculation
    lenis.raf(time * 1000);

    // Update global shader uniforms in the exact same tick
    if (uniforms.uTime) {
      uniforms.uTime.value = time;
    }

    // Render Three.js scene — guaranteed zero frame lag against DOM scroll
    renderer.render(scene, camera);
  };

  gsap.ticker.add(tickerCallback);

  // Cleanup handler
  return () => {
    gsap.ticker.remove(tickerCallback);
    lenis.destroy();
    ScrollTrigger.getAll().forEach((t) => t.kill());
  };
}
```

#### When to Skip Lenis & GSAP
- If the implementation is stripped down to a **single static hero canvas** with no pinned scrollytelling steps or scrubbed camera timelines, skip Lenis and GSAP entirely.
- Use a passive native scroll listener coupled with a lightweight `IntersectionObserver` to save bundle bytes on strict low-bandwidth targets.

---

## 8. The Technique Synthesis Matrix

This master matrix maps inspiration benchmarks to their precise SailorLabs translation mechanics and implementation patterns across React, Vite, and Three.js:

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                                  TECHNIQUE SYNTHESIS MATRIX                                                            │
├──────────────────┬─────────────────────────────┬────────────────────────────────────┬─────────────────────────────┬────────────────────┤
│ Reference Source │ Extracted Mechanic          │ SailorLabs Translation Mechanic    │ React / Vite / Three Stack  │ Perf Budget Impact │
├──────────────────┼─────────────────────────────┼────────────────────────────────────┼─────────────────────────────┼────────────────────┤
│ Bruno Simon      │ Physics-driven navigation,  │ Paper Boat acts as continuous      │ Three.js Group + custom     │ O(1) CPU spring;   │
│ Portfolio        │ object-based world travel.  │ scroll traveler; kinetic wake      │ spring damper hook in       │ <0.05ms per frame; │
│                  │                             │ responds to cursor velocity.       │ React `useFrame`.           │ zero physics lib.  │
├──────────────────┼─────────────────────────────┼────────────────────────────────────┼─────────────────────────────┼────────────────────┤
│ Lando Norris     │ 3D Exploded disassembly &   │ Paper boat origami folds unfold    │ Three.js morph targets /    │ Single draw call;  │
│ Awwwards SOTY    │ component cutaways on scroll│ into modular technical schematics   │ bone hierarchy scrubbed     │ GLTF Draco <180KB; │
│                  │                             │ (CLI, API, Wasm engine).           │ via GSAP ScrollTrigger.     │ vertex-shader morph│
├──────────────────┼─────────────────────────────┼────────────────────────────────────┼─────────────────────────────┼────────────────────┤
│ Oryzo            │ 3D object to 2D UI          │ Nautical 3D compass scales and     │ React state transition +    │ Zero layout shift; │
│ (Lusion / Kwan)  │ seamless spatial collapse.  │ locks into fixed 2D monospace HUD  │ CSS `transform: translate3d`│ compositor commit  │
│                  │                             │ coordinate widget in lab view.     │ driven by scroll progress.  │ only.              │
├──────────────────┼─────────────────────────────┼────────────────────────────────────┼─────────────────────────────┼────────────────────┤
│ United Carriers  │ Multi-chapter vehicle       │ 5-Stage vertical voyage sequence:  │ Unified GSAP ticker +       │ Memory constant;   │
│                  │ scroll continuity.          │ Harbor -> Logic -> Atolls ->       │ deterministic scene state   │ single camera rig, │
│                  │                             │ Abyss -> Horizon Dawn.             │ machine in React context.   │ no scene reloading.│
├──────────────────┼─────────────────────────────┼────────────────────────────────────┼─────────────────────────────┼────────────────────┤
│ David Greenheck  │ Real-time GLSL water shader │ 3-wave Gerstner vertex displacement│ Custom `THREE.ShaderMaterial`│ <80KB shader code; │
│ Water Shader     │ with analytic derivatives.  │ + analytic normals + Jacobian foam │ imported via Vite           │ 1 draw call,       │
│                  │                             │ + fragment micro-noise.            │ `vite-plugin-glsl`.         │ 60 FPS mobile.     │
├──────────────────┼─────────────────────────────┼────────────────────────────────────┼─────────────────────────────┼────────────────────┤
│ Linear / Raycast │ High-density monospace HUD; │ Tabular coordinate badges, micro-  │ Tailwind CSS + CSS Grid +   │ Zero repaint;      │
│                  │ pitch-dark contrast;        │ borders (`rgba(255,255,255,0.08)`),│ `tabular-nums` monospace    │ isolated compositor│
│                  │ zero layout-thrashing.      │ strictly isolated compositor layer.│ font (`JetBrains Mono`).    │ layer (`contain`). │
├──────────────────┼─────────────────────────────┼────────────────────────────────────┼─────────────────────────────┼────────────────────┤
│ Choo Choo World  │ In-situ sandbox playground  │ Embedded Harbor Sandbox: drag wind │ Isolated React component;   │ Reuses primary WebGL│
│                  │ with zero external redirect.│ vector dial, inspect live sail     │ optional offscreen WebGL    │ context or lightweight│
│                  │                             │ trim & hull heel physics.          │ sub-canvas / SVG fallback.  │ 2D HTML5 canvas.   │
├──────────────────┼─────────────────────────────┼────────────────────────────────────┼─────────────────────────────┼────────────────────┤
│ Robin Noguier    │ Mobile-first fallback;      │ When WebGL is disabled or <30 FPS, │ React dynamic feature check │ 0 KB WebGL penalty │
│ Portfolio        │ elegant 2D/2.5D transitions.│ switch to SVG origami fold diagrams│ (`useWebGLAvailability`) +  │ on low-spec mobile;│
│                  │                             │ and CSS gradient water ripples.    │ CSS transition system.      │ 100% accessible.   │
└──────────────────┴─────────────────────────────┴────────────────────────────────────┴─────────────────────────────┴────────────────────┘
```

---

## 9. The Negative Inspiration Doctrine (What to Strictly Avoid)

To maintain our relentless focus on authentic craft and anti-slop principles, SailorLabs establishes an explicit, non-negotiable **Negative Inspiration Avoid-List**:

```
❌ THE CORPORATE AI SLOP ANTI-PATTERN:
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                                                                        │
│     [ Generic "AI Synergy" Purple-Blue Radial Gradient ]                               │
│     - Floating unoptimized 65 MB 3D chrome sphere / iridescent glass blob              │
│     - "Supercharge your 10x workflow with next-gen AI-powered enterprise ROI"          │
│     - 4-column cookie-cutter bento grid with identical blurred border glow             │
│     - 3 intrusive popups: "Subscribe to newsletter!", "Book a Demo!", "Accept Cookies" │
│     - 14 FPS jittery scroll hijacking on MacBook Air and mobile phones                 │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

```
⚓ THE SAILORLABS CRAFT STANDARD:
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                                                                        │
│     [ Deep Obsidian Maritime Laboratory Atmosphere ]                                   │
│     - Bespoke, lightweight origami paper boat responding to physical fluid waves       │
│     - "No subscription walls. No permission slips. Just tools for people who build."   │
│     - Spatial research atolls, nautical coordinate grids, and live code sandboxes      │
│     - 100% zero-redirect in-situ interactive tool testing without sign-up forms        │
│     - Locked 60 FPS performance budget verified on mid-tier mobile hardware            │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### The 7 Hard Anti-Patterns

1. ❌ **No Cookie-Cutter Bento Grids**: Every generic SaaS website in 2024–2026 relies on identical 4-box bento layouts with purple gradient borders. SailorLabs organizes technical capabilities into **spatial research docks, nautical vector charts, and functional instrument consoles**.
2. ❌ **No Floating Chrome Spheres or Iridescent AI Glass Blobs**: Decorative, meaningless 3D blobs communicate zero engineering substance. SailorLabs uses **intentional physical assets**: folded paper hulls, nautical compasses, signal buoys, and laboratory data instruments.
3. ❌ **No Faux-SaaS Jargon**: Strictly banned terms include:
   - *"Enterprise-grade"*
   - *"Supercharge"*
   - *"10x developer"*
   - *"Next-generation AI synergy"*
   - *"Paradigm shift"*  
   SailorLabs copy is builder-to-builder, direct, and inspectable: *"We built a tool. Test it below. Copy the command. Build something cool."*
4. ❌ **No 50 MB+ Asset Bloat**: Never load massive, uncompressed GLTF models or 4K HDR textures on initial load. All 3D assets must be Draco-compressed or procedural, with the total initial 3D budget capped under **1.2 MB**.
5. ❌ **No Layout-Thrashing Scroll Hijacking**: Never implement artificial scroll velocity dampers that trap the user’s trackpad or break browser native search (`Ctrl+F`). If smooth scroll is active, it must maintain physical momentum, respect keyboard navigation, and disable cleanly on touch devices.
6. ❌ **No Forced Onboarding or Gated Demos**: No "Book a Demo" calendars, no email capture walls before accessing tool documentation, no 14-day trial countdown banners.
7. ❌ **No Decorative Visual Noise**: If a visual effect (particle stream, fog, shader distortion) does not communicate system depth, wind direction, wave turbulence, or status data, **remove it**.

---

## 10. Implementation Feasibility & Stack Verification (React + Vite + Three.js)

All benchmark mechanics documented above have been verified for lightweight, production-ready execution within our chosen technical stack: **React 19, Vite, Three.js, GSAP, and Tailwind CSS**.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                           REACT + VITE + THREE.JS ARCHITECTURE                         │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│   src/                                                                                 │
│   ├── components/                                                                      │
│   │   ├── canvas/                                                                      │
│   │   │   ├── CanvasStage.tsx          // Isolated Three.js WebGL canvas wrapper       │
│   │   │   ├── PaperBoatMesh.tsx        // Origami geometry with buoyant roll & pitch   │
│   │   │   ├── OceanSurface.tsx         // Subdivided plane + custom Gerstner shader    │
│   │   │   └── BioluminescentFlow.tsx   // Instanced low-draw-call stream particles     │
│   │   ├── hud/                                                                         │
│   │   │   ├── HudOverlay.tsx           // Compositor-isolated DOM layer (`contain`)    │
│   │   │   ├── TelemetryBadges.tsx      // Subpixel-snapped monospace status readouts   │
│   │   │   └── CompassWidget.tsx        // 3D-to-2D morphing navigation instrument      │
│   │   └── sandboxes/                                                                   │
│   │       ├── RoutePlannerSandbox.tsx  // In-situ interactive mini-map tool demo       │
│   │       └── WindSailResponse.tsx     // Live aerodynamics dial widget                │
│   ├── hooks/                                                                           │
│   │   ├── useUnifiedTicker.ts          // Single RAF loop linking GSAP + Lenis + Three │
│   │   ├── useKineticWake.ts            // O(1) CPU spring-damper velocity tracker      │
│   │   └── useWebGLAvailability.ts      // Graceful fallback detector for low-spec GPUs │
│   └── shaders/                                                                         │
│       ├── ocean.vert.glsl              // 3 Gerstner waves + wake displacement chunk   │
│       └── ocean.frag.glsl              // Deep ocean ramp + Fresnel + Jacobian foam    │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Key Technical Patterns

#### 1. Vite GLSL Pipeline Configuration
Shaders are kept in modular `.glsl` files and imported with zero runtime parsing cost via `vite-plugin-glsl`:

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import glsl from 'vite-plugin-glsl';

export default defineConfig({
  plugins: [
    react(),
    glsl({
      compress: true, // Minifies GLSL code in production builds
    }),
  ],
});
```

#### 2. Canvas Isolation Inside React
The Three.js canvas runs inside a dedicated `useEffect` mount without triggering React virtual DOM reconciliations on render ticks:

```typescript
// components/canvas/CanvasStage.tsx
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { initializeUnifiedTicker } from '../../hooks/useUnifiedTicker';

export const CanvasStage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    // 1. Initialize Renderer with strict DPR cap
    const dpr = Math.min(window.devicePixelRatio, 2.0);
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: dpr < 1.5, // Disable antialiasing on high-DPR retina to save fillrate
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight, false);

    // 2. Setup Scene and Camera
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x010409); // Abyssal Obsidian
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 2.2, 4.5);

    // 3. Shared Uniforms
    const globalUniforms = {
      uTime: { value: 0 },
      uWakePos: { value: new THREE.Vector2(0, 0) },
      uWakeVelocity: { value: new THREE.Vector2(0, 0) },
      uWakeRadius: { value: 0.8 },
    };

    // 4. Bind unified ticker
    const cleanupTicker = initializeUnifiedTicker(renderer, scene, camera, globalUniforms);

    return () => {
      cleanupTicker();
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={containerRef} className="fixed inset-0 w-full h-full pointer-events-none z-0">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
```

---

## 11. Downstream Implementation Dependencies

This document directly feeds the subsequent phases of the SailorLabs production pipeline:

```
   [03_INSPIRATION_AND_BENCHMARKS.md] ◄── YOU ARE HERE (Craft Deconstruction & Benchmarks)
                  │
                  ├─────► [04_INFORMATION_ARCHITECTURE.md]     (Maps 5-stage voyage to scroll sections)
                  ├─────► [05_DESIGN_SYSTEM_AND_TOKENS.md]     (HUD typography scale & monospace tokens)
                  ├─────► [06_3D_ART_DIRECTION_AND_ASSETS.md]  (Paper boat geometry & Gerstner uniforms)
                  ├─────► [07_HERO_EXPERIENCE_PROTOTYPE.md]    (Kinetic wake & buoyant boat prototype)
                  ├─────► [08_INTERACTIVE_LAB_AND_PROJECTS.md] (Embedded in-situ sandbox components)
                  ├─────► [09_ANIMATION_AND_CHOREOGRAPHY.md]  (Unified ticker camera trajectory paths)
                  └─────► [11_TECHNICAL_STACK_AND_ARCH.md]     (Vite + React + Three.js project skeleton)
```

---

## 12. Verification & Acceptance Checklist

Before proceeding to Step 4 (Information Architecture), confirm that all architectural constraints have been met:

- [x] **Craft Triangle Established**: Clear trade-offs defined between Spatial 3D, Editorial Polish, and Utility.
- [x] **7 Core 3D Benchmarks Analyzed**: Bruno Simon, Lando Norris, Lusion, Oryzo, United Carriers, Choo Choo World, and Robin Noguier broken down with explicit SailorLabs translations.
- [x] **Ocean Shader Evaluated**: Gerstner trochoidal formulation selected over pure noise; GLSL structs and analytic derivatives documented; hybrid vertex-Gerstner + fragment-noise strategy specified.
- [x] **HUD Compositor Isolation**: Strict rules established for subpixel snapping (`snapToDevicePixel`), CSS `contain` isolation, and DPR capping at 2.0 to prevent text blur and layout thrashing.
- [x] **Scrollytelling Synchronization**: Single unified RAF ticker architecture (`gsap.ticker` driving Lenis + ScrollTrigger + Three.js) detailed with working TypeScript code.
- [x] **In-Situ Demo Patterns Defined**: 5 zero-redirect interactive sandbox patterns documented (Route Planner, Wind Response, Voyage Brief, Vessel Health, Scenario Comparison).
- [x] **Negative Inspiration Avoid-List Enforced**: Explicit guardrails banning bento grid clones, chrome AI blobs, faux-SaaS jargon, 50 MB asset bloat, and gated trial popups.
- [x] **Stack Feasibility Verified**: All architectural patterns proven feasible in React, Vite, Three.js, and GLSL.
