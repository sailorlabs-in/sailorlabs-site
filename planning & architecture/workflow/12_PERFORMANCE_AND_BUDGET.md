# 12 — PERFORMANCE BUDGETS & WEBGL OPTIMIZATION

> *"A website that takes 8 seconds to load or stutters at 24 FPS is a failed experience, no matter how beautiful the 3D graphics look."*

---

## 1. Core Performance Budget

```
  INITIAL JS (GZIP)     3D ASSETS TOTAL        TARGET FPS           LCP TARGET
     < 140 KB              < 220 KB              60 FPS               < 1.4s
```

| Metric | Hard Budget Limit | Measurement Tool |
| :--- | :--- | :--- |
| **Initial JS Bundle (gzip)** | `< 140 KB` | Vite Bundle Visualizer |
| **Total 3D Geometry (GLTF/GLB)** | `< 80 KB` (Paper boat + Atolls) | gltf-transform / Draco |
| **Total Texture Memory** | `< 150 KB` (WebP / KTX2) | Chrome DevTools Memory |
| **Rendering Frame Rate** | **60 FPS** (never drops below 55 FPS) | Stats.js / R3F Perf |
| **Draw Calls per Frame** | `< 25 draw calls` | WebGL Inspector |
| **Total Scene Vertices** | `< 25,000 vertices` | Three.js scene summary |
| **Largest Contentful Paint (LCP)** | `< 1.4s` on 4G connection | Google PageSpeed / Lighthouse |
| **Cumulative Layout Shift (CLS)** | `0.00` | Core Web Vitals |
| **Interaction to Next Paint (INP)** | `< 50 ms` | Core Web Vitals |

---

## 2. WebGL & GPU Optimization Rules

### Rule 1: Strict Device Pixel Ratio (DPR) Clamping
High-DPI Retina screens (iPhone, MacBook Pro, 4K monitors) default to `dpr: 2.0` or `3.0`, causing the GPU to render up to 9x more pixels:
```typescript
// Always clamp DPR between 1.0 and 1.5
const dpr = Math.min(window.devicePixelRatio, 1.5);
renderer.setPixelRatio(dpr);
```

### Rule 2: GPU Instancing for Particles & Secondary Assets
Never create individual `Mesh` objects for repeated elements (buoys, water sparkles, code fragments). Use `InstancedMesh`:
```typescript
// Single draw call for 250 glowing ocean particles
const particleGeometry = new THREE.SphereGeometry(0.04, 6, 6);
const particleMaterial = new THREE.MeshBasicMaterial({ color: 0x64ffda });
const instancedParticles = new THREE.InstancedMesh(particleGeometry, particleMaterial, 250);
```

### Rule 3: Single Shared Geometry for Ocean Wave Plane
Use one `PlaneGeometry(60, 60, 100, 100)` deformed completely within the GPU vertex shader. Never compute vertex wave mathematics on the CPU thread.

### Rule 4: Dynamic Frame Throttling & Visibility API
Pause or reduce rendering when the user switches tabs or is idle:
```typescript
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pauseRenderLoop();
  } else {
    resumeRenderLoop();
  }
});
```

---

## 3. Asset Compression Pipeline

1. **3D Models**:
   - Run all `.glb` assets through `gltf-transform`:
     ```bash
     npx @gltf-transform/cli optimize input.glb output.glb --draco --weld
     ```
2. **Textures**:
   - Convert all texture files to `.webp` or `.ktx2` format.
   - Restrict texture dimensions to power-of-two (max `1024 x 1024`, ideally `512 x 512`).

---

## 4. Performance Audit Checklist

- [ ] Initial bundle loaded in `< 1.5s` on simulated Fast 3G.
- [ ] Draw calls verified below 25 in Chrome WebGL DevTools.
- [ ] No memory leaks when navigating between sections.
- [ ] Zero layout thrashing (`translate3d` and `opacity` used exclusively for animations).
- [ ] Canvas pauses rendering automatically when out of viewport or minimized.
- [ ] Lighthouse Performance Score **95+** on Desktop and **90+** on Mobile.
