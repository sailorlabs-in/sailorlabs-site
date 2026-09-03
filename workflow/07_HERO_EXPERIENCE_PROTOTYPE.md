# 07 — HERO EXPERIENCE & FIRST 10-SECOND HOOK

> *"The hero section is not a header; it is the opening scene of an interactive voyage."*

---

## 1. The 10-Second Emotional Choreography

```
 [ 0s ] ─────────► [ 1s ] ─────────► [ 2s ] ─────────► [ 3s ] ─────────► [ 5-10s ]
 Blackout         Paper Boat        Typography        Mouse Wave        Explorer Mode
 Moonrise         Touches Water     Stagger In        Interaction       Telemetry Online
 Ocean Awake      Splash Ripple     "Crafting Open"   Boat Follows      "Explore Lab ↓"
```

| Timestamp | Visual State | Audio/Sensory Cue | User Cognitive State |
| :--- | :--- | :--- | :--- |
| **0.0s – 0.8s** | Deep abyssal dark background. Subtle cyan fog emerges as the WebGL canvas initializes. | Silent calm | *"Something is loading, but it feels sleek and fast."* |
| **0.8s – 1.8s** | The origami paper boat descends into the water plane; surface ripples propagate outward. | Soft water immersion | *"Wait, is that a real 3D paper boat?"* |
| **1.8s – 3.0s** | Staggered reveal of hero headline: `Crafting Open Software in an Ocean of AI Slop.` | None | *"Clear, bold message. They build developer tools."* |
| **3.0s – 5.0s** | User moves mouse. Ocean water immediately ripples under the cursor. The boat gently pitches toward the cursor direction. | Dynamic kinetic response | *"Wow! Moving my mouse creates real ocean waves!"* |
| **5.0s – 10.0s** | Persistent HUD activates with live coordinate telemetry. Gentle pulsing indicator: `[ Scroll to Navigate Lab ↓ ]`. | Ambient ocean hum (optional) | *"I want to scroll and see where this boat goes."* |

---

## 2. Interactive Kinetic Physics Logic

The hero experience depends on continuous mathematical interpolation (`lerp`) between user input, ocean waves, and the paper boat's spatial transform.

```
                  ┌───────────────────┐
                  │   CURSOR (x, y)   │
                  └─────────┬─────────┘
                            │
              Raycast onto Ocean Plane (x, z)
                            │
                            ▼
                  ┌───────────────────┐
                  │ WAVE DISPLACEMENT │ ◄── GLSL Vertex Ripple
                  └─────────┬─────────┘
                            │
              Query Height & Normal Vector at Boat (x, z)
                            │
                            ▼
                  ┌───────────────────┐
                  │ 🛶 BOAT TRANSFORM │ ─── Position: y = waveHeight + floatOffset
                  └───────────────────┘     Rotation: Pitch/Roll = waveNormal
                                            Yaw = lerp(currentYaw, targetAngle, 0.05)
```

### TypeScript Interaction Loop Prototype
```typescript
// Hero Boat & Water Interaction Loop
interface BoatPhysicsState {
  x: number;
  z: number;
  targetYaw: number;
  currentYaw: number;
  pitch: number;
  roll: number;
}

export function updateHeroFrame(
  boat: THREE.Group,
  mouseWorld: THREE.Vector2,
  oceanShaderMaterial: THREE.ShaderMaterial,
  time: number,
  delta: number,
  state: BoatPhysicsState
) {
  // 1. Pass mouse world coordinate to ocean GLSL shader
  oceanShaderMaterial.uniforms.uTime.value = time;
  oceanShaderMaterial.uniforms.uMouseWave.value.set(mouseWorld.x, mouseWorld.y);

  // 2. Compute synthetic wave height at boat's position
  const waveHeight =
    Math.sin(state.x * 0.25 + time * 1.2) * Math.cos(state.z * 0.25 + time * 1.0) * 0.35 +
    Math.sin(state.x * 0.8 - time * 2.0) * 0.10;

  // 3. Compute wave slope for realistic pitch and roll
  const slopeX = Math.cos(state.x * 0.25 + time * 1.2) * 0.25 * 0.35;
  const slopeZ = -Math.sin(state.z * 0.25 + time * 1.0) * 0.25 * 0.35;

  // 4. Calculate desired boat heading towards cursor wake
  const dx = mouseWorld.x - state.x;
  const dz = mouseWorld.y - state.z;
  const desiredAngle = Math.atan2(dx, dz);

  // 5. Smoothly interpolate transform
  state.currentYaw = THREE.MathUtils.lerp(state.currentYaw, desiredAngle, delta * 2.5);
  state.pitch = THREE.MathUtils.lerp(state.pitch, slopeZ * 1.2, delta * 4.0);
  state.roll = THREE.MathUtils.lerp(state.roll, -slopeX * 1.2, delta * 4.0);

  // 6. Apply to 3D Boat Object
  boat.position.y = waveHeight + 0.05;
  boat.rotation.set(state.pitch, state.currentYaw, state.roll, 'YXZ');
}
```

---

## 3. Hero Call to Action (CTA) & Interaction Cluster

```
┌────────────────────────────────────────────────────────────────────────┐
│              CRAFTING OPEN SOFTWARE IN AN OCEAN OF AI SLOP             │
│                                                                        │
│   [ 🔬 EXPLORE THE LAB ↓ ]      [ ⚡ LAUNCH INSTANT SANDBOX ]          │
│                                                                        │
│   $ npm i @sailorlabs/core             ★ 1.2k Stars on GitHub          │
└────────────────────────────────────────────────────────────────────────┘
```

1. **Primary Button (`Explore The Lab ↓`)**: Smoothly triggers the scrollytelling camera into Zone 2 (The Logic Trench).
2. **Secondary Button (`Launch Instant Sandbox`)**: Opens a lightweight floating modal with an interactive code runner.
3. **One-Click Command Badge**: Clicking `$ npm i @sailorlabs/core` copies to clipboard and changes badge state to `✓ COPIED TO CLIPBOARD!`.

---

## 4. Mobile & Low-Power Graceful Degradation

If the client does not support WebGL 2.0 or if the detected frame rate drops below 30 FPS for >3 seconds:
- The 3D canvas smoothly transitions to a lightweight 2.5D SVG/Canvas water simulation.
- The 3D paper boat renders as an interactive vector illustration responding to touch coordinates.
- Zero layout shift (CLS = 0.00).
