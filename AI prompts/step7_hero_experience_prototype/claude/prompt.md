# Claude Prompt: Kinetic Physics Loop & Raycasting Math

```markdown
Role: Principal Math & Physics Interaction Engineer.

Context:
We are engineering the real-time interaction loop connecting user cursor coordinates to Three.js water surface displacement and origami boat orientation.

Task:
Write the TypeScript interaction loop and mathematical physics logic:

Please provide:
1. **Normalized Raycasting onto Horizontal Ocean Plane**:
   - Efficient NDC-to-world conversion without per-frame matrix allocations.
2. **Synthetic Wave Height & Normal Evaluation**:
   - Given boat coordinates `(x, z)` and time `t`, calculate exact height `y` and surface slopes `(slopeX, slopeZ)`.
3. **Boat Orientation & Yaw Smoothing**:
   - Compute boat pitch and roll from surface slopes.
   - Compute target yaw angle towards cursor wake and interpolate using `THREE.MathUtils.lerp`.
4. **Clean Component Architecture**:
   - React hook or R3F `useFrame` callback executing with zero GC allocations.

Provide complete, typed TypeScript code ready for integration.
```
