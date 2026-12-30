# Claude Prompt: GLSL Shader Architecture & GPU Geometry Budget

```markdown
Role: Principal Graphics Engineer & GLSL Shader Specialist.

Context:
We are engineering the 3D graphics pipeline for SailorLabs using Three.js and React Three Fiber.
The ocean wave displacement must occur entirely on the GPU at 60 FPS across desktop and mobile devices.

Task:
Author production-ready GLSL vertex and fragment shaders and define geometry budgets:

Please provide:
1. **GLSL Ocean Vertex Shader**:
   - Multi-layer Gerstner wave displacement (Base swell + high frequency ripple).
   - Dynamic mouse wave disturbance uniform (`uniform vec2 uMouseWave`) with exponential distance falloff.
   - Normal matrix calculation for surface lighting.
2. **GLSL Ocean Fragment Shader**:
   - Fresnel view-angle blend between deep abyss (`#030712`), surface water (`#0A192F`), and glowing edge cyan (`#64FFDA`).
   - Specular highlight for directional moonlight.
3. **Geometry & Draw Call Budget Matrix**:
   - Polygon counts for Boat (<750 tris), Ocean Plane (100x100 grid), Atolls (<1500 tris).
   - Instanced mesh architecture for 250 bioluminescent particles in a single draw call.

Provide complete, syntax-highlighted GLSL code and Three.js shader material bindings.
```
