# Claude Prompt: Mobile Touch Math & Gyroscope Architecture

```markdown
Role: Principal Mobile Systems & WebGL Interaction Engineer.

Context:
We are developing the touch gesture listeners, gyroscope hooks, and GPU battery profile for SailorLabs on iOS and Android.

Task:
Write the TypeScript touch interaction logic and device orientation hooks:

Please provide:
1. **Touch-to-World Vector Mapping**:
   - Translate multi-touch `TouchEvent` coordinates into normalized 3D plane intersection points for wave generation.
2. **Device Orientation & Gyroscope Hook (`useDeviceTilt`)**:
   - Listen to `gamma` (roll) and `beta` (pitch) from `DeviceOrientationEvent`.
   - Implement iOS 13+ permission request flow (`DeviceOrientationEvent.requestPermission()`).
   - Clamp tilt values smoothly (`-0.4` to `+0.4`) and apply low-pass filter to eliminate jitter.
3. **Mobile GPU Profile Configuration**:
   - Automatically detect mobile screen widths (`<= 768px`).
   - Reduce ocean plane subdivision to `64x64`, clamp DPR to `1.2`, and prune particle count to `80`.

Provide complete TypeScript code blocks with event listener cleanup.
```
