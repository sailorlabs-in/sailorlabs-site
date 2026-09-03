# 14 — ACCESSIBILITY (A11Y) & INCLUSION PROTOCOL

> *"3D WebGL is an aesthetic enhancement, not an operational gate. Every human being and screen reader must be able to navigate SailorLabs with dignity and ease."*

---

## 1. The Dual-Layer Architecture (WebGL + Semantic DOM)

SailorLabs implements a transparent dual-layer structure:
```
  LAYER 1 (Front Viewport):
  [ Interactive 3D WebGL Ocean Canvas ] ─── aria-hidden="true" (Decorative)
  
  LAYER 2 (Structured DOM Tree):
  [ <header role="banner"> ]             ─── Fully accessible navigation
  [ <main role="main"> ]                 ─── Semantic H1, H2, H3 hierarchy
  [ <article role="region"> ]            ─── Tool sandboxes with keyboard controls
  [ <footer role="contentinfo"> ]        ─── Accessible links & terminal CLI
```

---

## 2. Reduced Motion Protocol (`prefers-reduced-motion`)

For users with vestibular disorders or motion sensitivity:
```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

### WebGL Engine Behavior on Reduced Motion:
- The ocean wave vertex shader displacement amplitude is reduced by **90%** (gentle flat water).
- GSAP smooth camera flight is disabled; sections snap cleanly on scroll.
- The 3D paper boat stays stationary in the water without erratic pitching or rolling.
- Background particle drift is completely paused.

---

## 3. Keyboard Navigation & Focus Rings

- **Every interactive element** (buttons, cards, code copy badges, terminal inputs) must be reachable via `Tab` key.
- Focus rings are styled with high-contrast bioluminescent cyan:
```css
:focus-visible {
  outline: 2px solid var(--sl-accent-cyan);
  outline-offset: 3px;
  box-shadow: 0 0 12px rgba(100, 255, 218, 0.5);
}
```

---

## 4. Screen Reader (ARIA) Hierarchy

1. **Canvas Element**:
   ```html
   <canvas id="ocean-canvas" aria-hidden="true" tabindex="-1"></canvas>
   ```
2. **Interactive Live Badges**:
   ```html
   <button
     class="sl-copy-badge"
     aria-label="Copy npm install command for RelayFlow to clipboard"
     onClick={handleCopy}
   >
     <code>npm i @sailorlabs/relay-flow</code>
   </button>
   ```
3. **Live Region for Clipboard Notifications**:
   ```html
   <div aria-live="polite" class="sr-only">
     {copiedStateMessage}
   </div>
   ```

---

## 5. Color Contrast & Legibility Standards

| Text Layer | Foreground Color | Background Color | Contrast Ratio | WCAG Rating |
| :--- | :--- | :--- | :--- | :--- |
| **Primary Headings** | `#F8FAFC` (Parchment) | `#030712` (Abyss) | **18.2 : 1** | **AAA Pass** |
| **Body Paragraphs** | `#94A3B8` (Slate Mist) | `#050B14` (Deep Sea) | **8.4 : 1** | **AAA Pass** |
| **Cyan Accent Badges**| `#64FFDA` (Biolum Cyan)| `#0A192F` (Surface) | **9.1 : 1** | **AAA Pass** |
| **Monospace Labels** | `#CBD5E1` (Light Slate)| `#0A192F` (Surface) | **11.6 : 1** | **AAA Pass** |
