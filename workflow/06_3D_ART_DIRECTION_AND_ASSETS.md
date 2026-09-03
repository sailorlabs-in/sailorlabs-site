# 06 — 3D ART DIRECTION & ASSET PIPELINE

> *"The 3D environment is not a decorative distraction. It is the physical laboratory world in which software is discovered."*

---

## 1. The 3D Asset Roster

```
                           [ 3D SCENE HIERARCHY ]
                                     │
            ┌────────────────────────┼────────────────────────┐
            ▼                        ▼                        ▼
    [ 🛶 PAPER BOAT ]        [ 🌊 OCEAN PLANE ]      [ 🔬 LAB ATOLLS ]
    - Low-poly origami       - Vertex displacement   - 3 floating stations
    - Procedural parchment   - Custom GLSL waves     - Glowing conduits
    - Buoyancy physics       - Specular fresnel      - Interactive triggers
            │                        │                        │
            └────────────────────────┼────────────────────────┘
                                     ▼
                        [ 🌌 ENVIRONMENT & LIGHTS ]
                        - Directional Moon Key Light
                        - Bioluminescent Under-glow
                        - Floating Code Particles
```

---

## 2. The Origami Paper Boat Specification

```
                         /\
                        /  \       ◄── Central Sail Peak
                       /____\
                     /|      |\
                    / |  /\  | \   ◄── Origami Fold Creases
                  /__/|_/__\_|__\
                  \             /  ◄── Boat Hull
                   \___________/
```

- **Geometry**: Hand-folded origami structure with sharp crisp edges. Polygon budget: **450–750 triangles** (lightweight for mobile GPU).
- **Material & Shader Properties**:
  - `Base Color`: `#F4F0EA` (Warm parchment paper white)
  - `Roughness`: `0.88` (Matte, non-glossy paper texture)
  - `Metalness`: `0.00`
  - `Subsurface Scattering / Translucency`: Subtle back-light transmission through paper folds.
  - `Fold Crease Accent`: Subtle vertex ambient occlusion along interior folding lines.
- **Physical Dynamics**:
  - **Pitch & Roll**: Tied directly to ocean wave normal vectors at boat coordinates `(x, z)`.
  - **Yaw / Steering**: Smoothly aligns with mouse movement or scroll trajectory (`lerp` factor `0.05`).
  - **Floating Buoyancy**: Sine-wave vertical bobbing `y = sin(time * 2.0) * 0.12`.

---

## 3. The GLSL Ocean Wave Shader Pipeline

The ocean surface is a single subdivided plane (`128 x 128` grid vertices) displaced entirely on the GPU via custom vertex and fragment shaders.

### Conceptual Vertex Shader (Gerstner Wave Approximation)
```glsl
// Ocean Vertex Shader excerpt
uniform float uTime;
uniform vec2 uMouseWave;
varying vec3 vNormal;
varying vec3 vWorldPosition;

void main() {
  vec3 pos = position;
  
  // Base ambient swell (Layer 1)
  float wave1 = sin(pos.x * 0.25 + uTime * 1.2) * cos(pos.z * 0.25 + uTime * 1.0) * 0.35;
  
  // High-frequency ripple (Layer 2)
  float wave2 = sin(pos.x * 0.8 - uTime * 2.0) * 0.10;
  
  // Interactive mouse disturbance (Layer 3)
  float dist = distance(pos.xz, uMouseWave);
  float mouseRipple = sin(dist * 2.5 - uTime * 4.0) * exp(-dist * 0.6) * 0.45;
  
  pos.y += wave1 + wave2 + mouseRipple;
  
  vNormal = normalize(normalMatrix * normal);
  vWorldPosition = (modelMatrix * vec4(pos, 1.0)).xyz;
  
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPosition, 1.0);
}
```

### Conceptual Fragment Shader (Abyssal Ocean Gradient + Specular)
```glsl
// Ocean Fragment Shader excerpt
uniform vec3 uColorDeep;    // #030712
uniform vec3 uColorSurface; // #0A192F
uniform vec3 uColorGlow;    // #64FFDA
varying vec3 vNormal;
varying vec3 vWorldPosition;

void main() {
  // Fresnel calculation
  vec3 viewDir = normalize(cameraPosition - vWorldPosition);
  float fresnel = pow(1.0 - max(dot(viewDir, vNormal), 0.0), 3.0);
  
  // Base water color mix
  vec3 waterColor = mix(uColorDeep, uColorSurface, vNormal.y * 0.5 + 0.5);
  
  // Bioluminescent edge glow
  vec3 finalColor = mix(waterColor, uColorGlow, fresnel * 0.65);
  
  gl_FragColor = vec4(finalColor, 0.92);
}
```

---

## 4. Floating Research Atolls & Secondary Objects

1. **Station Atolls (The Products)**:
   - Floating hexagonal platforms crafted from dark obsidian matte composite and brushed titanium.
   - Central holographic beacon displaying the tool's live status icon.
   - Mooring dock where the paper boat parks during product inspection.
2. **Signal Buoys (Navigation Markers)**:
   - Slender vertical floating antennas emitting rhythmic amber light pulses (`#F59E0B`).
3. **Data Rune Particles**:
   - 250 instanced particle points drifting in the ocean currents, emitting faint cyan light.

---

## 5. Lighting Setup & Atmospheric Fog

- **Key Light (Moon / Sky)**:
  - Type: `DirectionalLight`
  - Color: `#E2E8F0` (Crisp moonlight)
  - Intensity: `1.2`
  - Position: `[15, 25, 20]`
- **Fill Light (Deep Abyss)**:
  - Type: `HemisphereLight`
  - Sky Color: `#0A192F`, Ground Color: `#020617`
  - Intensity: `0.6`
- **Atmospheric Fog**:
  - Type: `THREE.FogExp2`
  - Color: `#030712` (Seamless blend into dark page background)
  - Density: `0.022`
