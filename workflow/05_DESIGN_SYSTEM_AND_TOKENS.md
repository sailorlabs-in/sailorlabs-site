# 05 — DESIGN SYSTEM & DESIGN TOKENS

> *"A coherent aesthetic comes from strict mathematical discipline in color, typography, spacing, and motion curves."*

---

## 1. The Oceanic Palette & Color Tokens

```
  DEEP ABYSS           OCEANIC SURFACE      BIOLUMINESCENT       PARCHMENT
  [ #030712 ]          [ #0A192F ]          [ #64FFDA ]          [ #F8FAFC ]
   Background           Surface / Cards      Accent / Glow        Primary Text
```

### CSS Token Definitions
```css
:root {
  /* Surface & Background */
  --sl-bg-abyss: #030712;         /* Deepest ocean void */
  --sl-bg-deep: #050b14;          /* Main canvas background */
  --sl-bg-surface: #0a192f;       /* Interactive card surface */
  --sl-bg-surface-hover: #112240; /* Elevated card surface */
  --sl-bg-glass: rgba(10, 25, 47, 0.75); /* Frosted HUD background */

  /* Text & Readability */
  --sl-text-primary: #f8fafc;     /* Parchment white (high contrast) */
  --sl-text-secondary: #94a3b8;   /* Slate mist (body copy) */
  --sl-text-muted: #64748b;       /* Deep water muted (meta labels) */
  --sl-text-accent: #64ffda;      /* Bioluminescent cyan */

  /* Accents & Signals */
  --sl-accent-cyan: #64ffda;      /* Primary interactive glow */
  --sl-accent-teal: #0d9488;      /* Secondary depth shade */
  --sl-accent-amber: #f59e0b;     /* Warning / Beacon light */
  --sl-accent-rose: #f43f5e;      /* Error / Abyssal flare */

  /* Borders & Dividers */
  --sl-border-subtle: rgba(255, 255, 255, 0.08);
  --sl-border-active: rgba(100, 255, 218, 0.35);
  --sl-border-highlight: rgba(255, 255, 255, 0.15);

  /* Shadows & Glows */
  --sl-glow-cyan: 0 0 24px rgba(100, 255, 218, 0.25);
  --sl-glow-amber: 0 0 20px rgba(245, 158, 11, 0.30);
  --sl-shadow-depth: 0 20px 40px -15px rgba(2, 6, 23, 0.85);
}
```

---

## 2. Typography Scale & Font Hierarchy

### Font Families
1. **Display / Headlines**: `Space Grotesk`, `Outfit`, or `Syne` (Geometric, wide, expressive).
2. **Body & Prose**: `Inter` or `Plus Jakarta Sans` (Neutral, hyper-legible at small sizes).
3. **Technical / HUD / Code**: `JetBrains Mono` or `Fira Code` (Crisp monospace with tabular numbers).

### Typography Scale Matrix
```css
:root {
  --sl-font-display: 'Space Grotesk', -apple-system, sans-serif;
  --sl-font-body: 'Inter', -apple-system, sans-serif;
  --sl-font-mono: 'JetBrains Mono', monospace;

  /* Scale */
  --sl-text-xs: 0.75rem;    /* 12px - Monospace badges & coordinates */
  --sl-text-sm: 0.875rem;   /* 14px - Subtext & meta info */
  --sl-text-base: 1rem;     /* 16px - Default body */
  --sl-text-lg: 1.125rem;   /* 18px - Lead paragraphs */
  --sl-text-xl: 1.25rem;    /* 20px - Card titles */
  --sl-text-2xl: 1.5rem;    /* 24px - Section headers */
  --sl-text-3xl: 2rem;      /* 32px - Major section titles */
  --sl-text-4xl: 2.75rem;   /* 44px - Sub-hero headlines */
  --sl-text-5xl: 3.75rem;   /* 60px - Hero title desktop */
  --sl-text-6xl: 4.5rem;    /* 72px - Monumental display */
}
```

---

## 3. Spacing & Spatial Layout Grid

Based on a strict 4px/8px modular rhythm:

| Token | Pixel Value | Typical Application |
| :--- | :--- | :--- |
| `--sl-space-1` | `4px` | Micro tag padding, inline badge spacing |
| `--sl-space-2` | `8px` | Button inline padding, icon gap |
| `--sl-space-3` | `12px` | Card internal item gap |
| `--sl-space-4` | `16px` | Standard UI component padding |
| `--sl-space-6` | `24px` | Card container padding |
| `--sl-space-8` | `32px` | Grid column gutters |
| `--sl-space-12` | `48px` | Sub-section spacing |
| `--sl-space-16` | `64px` | Major section padding |
| `--sl-space-24` | `96px` | Desktop section vertical separation |
| `--sl-space-32` | `128px` | Oceanic narrative zone transitions |

---

## 4. Motion Curves & Choreography Tokens

```css
:root {
  /* Duration */
  --sl-duration-instant: 100ms;  /* Button click / active state */
  --sl-duration-micro: 200ms;    /* Hover state / tooltip / badge */
  --sl-duration-ui: 350ms;       /* Modal open / drawer / card expand */
  --sl-duration-macro: 800ms;    /* Camera pan / section reveal */
  --sl-duration-ocean: 2400ms;   /* Idle wave breathing cycle */

  /* Easing Curves */
  --sl-ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);    /* Smooth snap */
  --sl-ease-out-back: cubic-bezier(0.34, 1.56, 0.64, 1); /* Tactile bounce */
  --sl-ease-in-out-sine: cubic-bezier(0.37, 0, 0.63, 1); /* Gentle wave motion */
}
```

---

## 5. Glassmorphism & Surface Rules

- **Maximum 1 Blur Layer Active at a Time**: Never stack multiple `backdrop-filter: blur(20px)` elements over WebGL canvases (prevents GPU frame drops).
- **Border Treatment**: Always pair dark surfaces with a crisp top-highlight border:
```css
.sl-card {
  background: var(--sl-bg-surface);
  border: 1px solid var(--sl-border-subtle);
  border-top: 1px solid var(--sl-border-highlight);
  border-radius: 12px;
  box-shadow: var(--sl-shadow-depth);
  transition: transform var(--sl-duration-micro) var(--sl-ease-out-expo),
              border-color var(--sl-duration-micro) var(--sl-ease-out-expo);
}

.sl-card:hover {
  transform: translateY(-4px);
  border-color: var(--sl-border-active);
  box-shadow: var(--sl-shadow-depth), var(--sl-glow-cyan);
}
```
