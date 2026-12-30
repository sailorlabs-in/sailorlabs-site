# Step 13: Responsive Mobile Experience & Touch Adaptation

## 🎯 Step Objectives
1. Design a dedicated, touch-first mobile experience (not a squished desktop layout).
2. Implement mobile-native interactions: touch drag wave stirring, device orientation gyroscope boat tilting, and persistent bottom thumb HUD navigation.
3. Build the mobile GPU battery saver profile (reduced geometry grid, particle pruning, disabled post-processing).

## 🛠️ Specialized AI Tools for this Step
- **v0 by Vercel**: Prototypes the mobile-first bottom thumb navigation HUD (`MobileBottomNav.tsx`), swipeable card layouts, and touch-friendly 48px+ button targets.
- **Claude**: Authors the touch-to-world raycasting vector calculations, iOS `DeviceOrientationEvent` permission flow, and mobile GPU throttling profiles.
- **Antigravity**: Integrates mobile components, connects touch/gyroscope event listeners, and validates mobile responsiveness across viewports.

## 📥 Inputs Required
- Information architecture from Step 4.
- 3D ocean scene and physics hooks from Step 6 and Step 7.

## 📤 Expected Outputs
- Mobile experience guide (`workflow/13_RESPONSIVE_MOBILE_EXPERIENCE.md`).
- Touch canvas interaction handlers and `useDeviceTilt` gyroscope hook.
- Responsive mobile CSS styles and bottom thumb navigation bar.
