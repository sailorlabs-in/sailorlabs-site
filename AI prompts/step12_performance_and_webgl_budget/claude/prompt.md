# Claude Prompt: WebGL Profiling & GPU Memory Architecture

```markdown
Role: Principal WebGL & GPU Performance Engineer.

Context:
We are optimizing the Three.js / R3F runtime pipeline for SailorLabs to guarantee 60 FPS on mid-range laptops and mobile devices.

Task:
Author the GPU memory architecture and WebGL optimization protocols:

Please provide:
1. **Device Pixel Ratio (DPR) Clamping & Dynamic Resolution Scaling**:
   - TypeScript implementation clamping DPR between `1.0` and `1.5`.
   - Adaptive resolution scaling if frame render time exceeds `16.6ms` for 3 consecutive seconds.
2. **Draw Call Elimination & Geometry Instancing**:
   - Code converting multiple meshes into a single `THREE.InstancedMesh` with dynamic matrix transformation updates.
3. **Visibility & Viewport Throttling**:
   - Automatic frame throttling (`10 FPS` or complete pause) when the browser tab is hidden (`document.hidden`) or when WebGL canvas is scrolled off-screen.
4. **Memory Leak Prevention**:
   - Strict disposal routines for geometries, textures, and ShaderMaterials on component unmount.

Provide complete TypeScript code blocks and WebGL inspector profiling guidelines.
```
