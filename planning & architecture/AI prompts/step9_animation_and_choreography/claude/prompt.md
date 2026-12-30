# Claude Prompt: GSAP ScrollTrigger & Lenis Synchronization

```markdown
Role: Principal Motion Engineer & Performance Specialist.

Context:
We are orchestrating a complex scrollytelling timeline syncing Lenis smooth scroll, GSAP ScrollTrigger, and a Three.js perspective camera rig.

Task:
Write the TypeScript animation engine and timeline controller:

Please provide:
1. **Lenis + GSAP Integration Blueprint**:
   - Proper requestAnimationFrame loop syncing Lenis scroll progress with ScrollTrigger.update().
2. **Master GSAP Timeline Implementation**:
   - `initScrollChoreography(camera, boatGroup, depthCallback)`
   - Interpolate camera position `(x, y, z)` and rotation `(pitch, yaw, roll)` across normalized scroll progress `[0.0, 1.0]`.
   - Scrub smoothing factor `1.2` for cinematic momentum without lag.
3. **Micro-Interaction Utilities**:
   - Lightweight React hook for magnetic button spring physics (`useMagnetic`).
   - Monospace string scrambler utility function (`scrambleText(target, duration)`).
4. **Performance Guardrails**:
   - Ensure zero layout thrashing (GPU transforms only).
   - Kill / clean up ScrollTrigger instances on component unmount.

Provide complete, typed TypeScript code with proper cleanup handles.
```
