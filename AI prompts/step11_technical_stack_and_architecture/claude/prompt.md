# Claude Prompt: Component Hierarchy & TypeScript Architecture

```markdown
Role: Principal Frontend Systems & Three.js Architect.

Context:
We are engineering the complete React 18 + Vite + Three.js / R3F TypeScript architecture for SailorLabs.

Task:
Design the complete TypeScript interfaces, Vite config, and state management architecture:

Please provide:
1. **Core TypeScript Interfaces**:
   - `BoatPhysicsState`: Coordinates, yaw, pitch, roll, target heading.
   - `OceanShaderUniforms`: Time, mouseWave, deepColor, surfaceColor, glowColor.
   - `TelemetryState`: FPS, depth, activeZone, audioEnabled, isReducedMotion.
2. **Vite & GLSL Import Configuration**:
   - `vite.config.ts` setup supporting raw GLSL shader imports (`vite-plugin-glsl` or `?raw`).
3. **State Sync Without Re-renders**:
   - How R3F `useFrame` accesses mutable telemetry refs to update DOM elements without triggering full React reconciliation loops.
4. **Directory Structure Tree**:
   - Complete file tree from `src/` to `public/`.

Provide typed TypeScript files and Vite configuration blocks.
```
