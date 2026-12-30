# Step 6: 3D Art Direction & Asset Pipeline

## 🎯 Step Objectives
1. Model and export the 3D low-poly Origami Paper Boat mesh (`paper_boat.glb`, <800 tris).
2. Generate seamless high-resolution parchment paper normal maps and roughness textures.
3. Author custom GLSL shaders for real-time GPU vertex wave displacement and abyssal fresnel shading.

## 🛠️ Specialized AI Tools for this Step
- **Spline AI / Meshy**: Generates the 3D low-poly origami paper boat mesh with crisp fold lines, optimized geometry, and GLTF/GLB web export.
- **Midjourney / Flux**: Generates seamless high-frequency parchment paper normal maps and subtle paper grain textures.
- **Claude**: Authors the GLSL vertex and fragment shader mathematics for ocean wave displacement and fresnel edge lighting.
- **Antigravity**: Assembles the React Three Fiber scene, loads the GLB model, binds shader materials, and configures the lighting rig.

## 📥 Inputs Required
- Brand world concepts from Step 2.
- Color and lighting tokens from Step 5.

## 📤 Expected Outputs
- 3D art direction guide (`workflow/06_3D_ART_DIRECTION_AND_ASSETS.md`).
- 3D asset files (`paper_boat.glb`, `paper_normal.webp`).
- GLSL shader files (`oceanVertex.glsl`, `oceanFragment.glsl`, `particleShader.glsl`).
