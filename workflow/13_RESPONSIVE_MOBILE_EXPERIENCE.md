# 13 — RESPONSIVE MOBILE EXPERIENCE & TOUCH ADAPTATION

> *"Mobile is not a squished desktop. It is a distinct, touch-first physical instrument in the palm of the user's hand."*

---

## 1. Mobile Experience Philosophy

```
  DESKTOP EXPERIENCE                          MOBILE EXPERIENCE
  - Wide panoramic ocean view                 - Intimate vertical trench view
  - Mouse hover creates wave wakes            - Touch drags create direct water ripples
  - Cursor coordinates steering boat          - Device gyroscope / tilt adjusts boat tilt
  - Horizontal multi-column lab docks         - Swipeable vertical cards & thumb bar
```

---

## 2. Touch Gestures & Gyroscope Dynamics

### 1. Touch Drag Wave Stirring
Instead of passive scrolling, dragging a finger on the mobile canvas creates instant fluid displacement:
- Single tap: Creates an expanding circular ripple from the touch point.
- Continuous swipe: Creates a wake trail behind the finger, drawing the paper boat toward the touch position.

### 2. Device Orientation (Gyroscope / Tilt)
When permission is granted, tilting the mobile device gently tilts the boat and shifts the specular moonlight reflection across the water:
```typescript
// Mobile Tilt to Boat Roll Hook
export function useDeviceTilt(onTilt: (tiltX: number, tiltY: number) => void) {
  useEffect(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null && e.beta !== null) {
        // Clamp angles to subtle roll/pitch range
        const tiltX = THREE.MathUtils.clamp(e.gamma / 45, -0.4, 0.4);
        const tiltY = THREE.MathUtils.clamp((e.beta - 45) / 45, -0.3, 0.3);
        onTilt(tiltX, tiltY);
      }
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [onTilt]);
}
```

---

## 3. Mobile Layout & Thumb-Zone Ergonomics

```
┌──────────────────────────────────────┐
│  [🛶 SAILORLABS]          [MENU ☰]   │
├──────────────────────────────────────┤
│                                      │
│               🛶                     │
│         ~~~~~~~~~~~~~~               │
│                                      │
│     CRAFTING OPEN SOFTWARE           │
│     IN AN OCEAN OF AI SLOP           │
│                                      │
│   ┌──────────────────────────────┐   │
│   │ [⚡ EXPLORE THE LAB ]        │   │ ◄── Primary 52px Touch CTA
│   └──────────────────────────────┘   │
│                                      │
├──────────────────────────────────────┤
│ [🏠 HARBOR]  [🔬 LAB]  [★ GITHUB]    │ ◄── Persistent Bottom Thumb HUD
└──────────────────────────────────────┘
```

1. **Touch Target Dimensions**: All buttons and interactive badges have a minimum height of `48px` to `52px` with a minimum `8px` tap buffer.
2. **Bottom Thumb HUD**: Persistent mobile navigation docked to the bottom safe-area (`env(safe-area-inset-bottom)`).
3. **Card Gestures**: Product sandboxes can be swiped horizontally or expanded vertically with smooth spring physics.

---

## 4. Mobile GPU & Battery Optimization Profile

On mobile devices (detected via `window.matchMedia('(max-width: 768px)')` or `navigator.userAgent`):
- Ocean plane geometry grid reduced from `128 x 128` to `64 x 64` vertices.
- Ambient particle count reduced from `250` to `80`.
- Maximum device pixel ratio strictly clamped to `1.2`.
- Post-processing depth-of-field disabled to preserve battery life.
