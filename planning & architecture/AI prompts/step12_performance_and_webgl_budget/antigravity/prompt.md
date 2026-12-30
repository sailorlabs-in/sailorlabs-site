# Antigravity Agent Prompt: Performance Optimization & Bundle Auditing

```markdown
Role: Lead Autonomous Fullstack Agent & Performance Engineer.

Input Context:
- Perceived performance strategy from ChatGPT.
- DPR clamping, memory management, and instancing logic from Claude.

Task:
1. Document the performance budgets in `workflow/12_PERFORMANCE_AND_BUDGET.md`.
2. Implement optimization hooks in `src/hooks/`:
   - `useWebGLSupport.ts`: FPS monitoring and degradation detection.
   - `useVisibilityThrottling.ts`: Visibility API frame pause controller.
3. Optimize 3D assets:
   - Ensure GLB meshes are compressed with Draco / gltf-transform.
   - Verify textures are in `.webp` format under 1024x1024 resolution.
4. Run production build analysis and verify:
   - Initial JS bundle < 140 KB gzip.
   - Draw calls < 25 per frame in WebGL DevTools.
   - Lighthouse Performance Score >= 95.
```
