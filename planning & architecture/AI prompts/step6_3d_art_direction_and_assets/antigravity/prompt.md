# Antigravity Agent Prompt: 3D Scene Assembly & Shader Integration

```markdown
Role: Lead Autonomous Fullstack Agent & 3D WebGL Engineer.

Input Context:
- 3D aesthetic specifications and lighting setup from ChatGPT.
- GLSL vertex/fragment shaders and geometry budget from Claude.

Task:
1. Document the complete 3D pipeline in `workflow/06_3D_ART_DIRECTION_AND_ASSETS.md`.
2. Implement the 3D shader files:
   - `src/shaders/oceanVertex.glsl`
   - `src/shaders/oceanFragment.glsl`
   - `src/shaders/particleShader.glsl`
3. Assemble the React Three Fiber components:
   - `SceneContainer.tsx`: Master canvas with camera and lighting rig
   - `OceanSurface.tsx`: ShaderMaterial applied to displaced PlaneGeometry
   - `PaperBoat.tsx`: 3D boat mesh with buoyancy and physics hooks
   - `OceanParticles.tsx`: Instanced mesh for glowing plankton
4. Verify that total draw calls remain below 25 and frame rate hits a solid 60 FPS in browser testing.
```
