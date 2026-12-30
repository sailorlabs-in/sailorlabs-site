# Step 12: Performance Budgets & WebGL Optimization

## 🎯 Step Objectives
1. Enforce strict performance budgets: Initial JS `< 140 KB` gzip, 3D Assets `< 220 KB`, LCP `< 1.4s`, 60 FPS target.
2. Implement WebGL GPU optimizations: DPR clamping (`1.0–1.5`), `< 25` draw calls, geometry instancing, visibility pause throttling.
3. Optimize 3D assets with Draco compression and convert all textures to WebP.

## 🛠️ Specialized AI Tools for this Step
- **Claude**: Authors WebGL profiling scripts, draw-call optimization logic, DPR clamping, and GPU memory leak prevention patterns.
- **Antigravity**: Runs build analysis, compresses assets with Draco/gltf-transform, and enforces the 60 FPS budget in the live browser.

## 📥 Inputs Required
- Assembled 3D canvas and components from Steps 6 through 11.

## 📤 Expected Outputs
- Performance and budget guide (`workflow/12_PERFORMANCE_AND_BUDGET.md`).
- GPU optimization hooks (`useWebGLSupport.ts`, DPR clamper, Visibility API throttler).
- Verified Lighthouse 95+ performance audit.
