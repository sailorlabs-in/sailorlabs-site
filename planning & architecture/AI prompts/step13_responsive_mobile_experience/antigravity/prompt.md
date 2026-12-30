# Antigravity Agent Prompt: Mobile Assembly & Touch Testing

```markdown
Role: Lead Autonomous Fullstack Agent & Mobile Specialist.

Input Context:
- Mobile ergonomics and layout specifications from ChatGPT.
- Touch mapping, gyroscope hook, and GPU profile from Claude.

Task:
1. Document mobile guidelines in `workflow/13_RESPONSIVE_MOBILE_EXPERIENCE.md`.
2. Implement mobile components:
   - `src/hooks/useDeviceTilt.ts`: Clean orientation hook with iOS permission handling.
   - Touch listeners on `SceneContainer.tsx` for pointer and touch drags.
   - Bottom navigation HUD component in `src/components/hud/MobileBottomNav.tsx`.
   - Media queries in `src/styles/global.css` for mobile thumb zones.
3. Test in responsive browser mode:
   - Verify drag gestures stir waves smoothly on touch viewports.
   - Verify minimum 48px touch targets on buttons, sliders, and copy badges.
   - Confirm zero horizontal overflow or clipping.
```
