# v0 by Vercel Prompt: Mobile Bottom Thumb Navigation & Touch Card Layout

```markdown
Role: Lead Mobile UX Component Engineer.

Task:
Build a mobile-first responsive bottom navigation HUD and touch-optimized card layout in React + Tailwind CSS for "SailorLabs".

Requirements:
1. **Persistent Bottom Thumb HUD (`MobileBottomNav.tsx`)**:
   - Docked to bottom safe-area (`fixed bottom-0 left-0 right-0 pb-[env(safe-area-inset-bottom)]`).
   - 4 accessible touch tabs:
     - 🏠 [Harbor] (Scroll to Top)
     - 🔬 [Lab] (Jump to Products)
     - 📦 [Packages] (Jump to NPM Matrix)
     - ⭐ [GitHub] (External link)
   - Height: 60px, frosted glass background (`bg-slate-950/85 backdrop-blur-lg border-t border-white/10`).
   - Active state: Glowing cyan indicator dot and icon highlight.
2. **Mobile Touch Card Layout**:
   - Vertical stack with horizontal swipe gestures for product demos.
   - Large 48px–52px touch-friendly CTA buttons with tactile active press states (`active:scale-95`).
   - Touch slider with visible draggable thumb for the image compressor.

Styling:
Dark obsidian background, high contrast, smooth 60 FPS mobile touch interactions.
```
