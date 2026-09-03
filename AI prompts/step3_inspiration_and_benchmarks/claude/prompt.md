# Claude Prompt: Technical Craft Reverse-Engineering

```markdown
Role: Principal Graphics Engineer & Interaction Systems Architect.

Context:
We are reverse-engineering award-winning interactive WebGL/Three.js techniques to build a lightweight, 60 FPS browser experience for SailorLabs.

Task:
Perform a deep-dive technical deconstruction of high-craft WebGL and motion architectures:

Please provide:
1. **Kinetic Physics Engine Mechanics**: How to implement fluid mouse wake displacement with decaying exponential impulse without heavy CPU physics libraries like Cannon.js or Rapier.
2. **Precision Typography & Subpixel Rendering**: Best practices for rendering razor-sharp monospace HUD elements over an active Three.js canvas without layout shifts or text blurring.
3. **Scrollytelling Timeline Synchronization**: Compare `lenis + gsap ScrollTrigger` vs. native Three.js scroll listeners in terms of frame budgeting, memory overhead, and mobile compatibility.
4. **Shader Architecture Comparison**: Evaluate Gerstner Wave formulas vs. procedural Simplex 3D noise for ocean surface displacement in WebGL vertex shaders.

Provide concrete mathematical equations, GLSL pseudocode, and technical trade-off matrices.
```
