# Step 9: Animation System & Scroll Choreography

## 🎯 Step Objectives
1. Build the unified kinetic animation system connecting mouse motion, ocean waves, boat orientation, and UI transitions.
2. Synchronize **Lenis Smooth Scroll** with **GSAP ScrollTrigger** to steer the 3D camera along a smooth spline path through the 5 oceanic zones.
3. Add tactile micro-interactions (magnetic buttons, monospace typewriter revealers, copy-state pulses).

## 🛠️ Specialized AI Tools for this Step
- **Claude**: Authors the mathematical GSAP ScrollTrigger timeline, camera spline trajectory calculations, and Lenis smooth scroll interpolation loop.
- **Antigravity**: Implements `src/utils/scrollChoreography.ts`, binds scroll triggers to the DOM, and tests 60 FPS rendering in the browser.

## 📥 Inputs Required
- Motion tokens and duration curves from Step 5.
- 3D camera and boat objects from Step 6.
- DOM sections from Step 4 and Step 8.

## 📤 Expected Outputs
- Animation system documentation (`workflow/09_ANIMATION_AND_CHOREOGRAPHY.md`).
- Master GSAP timeline controller (`scrollChoreography.ts`).
- Lenis scroller provider and micro-interaction utility hooks.
