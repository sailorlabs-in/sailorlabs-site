# 10 — DESIGN REVIEW & THE "REMOVE 30%" REDUCTION PASS

> *"Premium design is defined not by what you add, but by what you have the discipline to remove."*

---

## 1. The "Cyberpunk Casino" Trap

When AI tools build modern websites, they tend to layer every trend simultaneously:
```
  Neon Gradients + Floating Glass Cards + Excessive Glow + 500 Particles 
  + 3D Blobs + Heavy Blur + Loud Drop Shadows + Chaotic Animations
                             ▼
               [ CYBERPUNK CASINO SLOP ]
```

**SailorLabs Quality Rule**: True luxury and world-class craft feel calm, confident, spacious, and mathematically precise.

---

## 2. The Mandatory "Remove 30%" Protocol

Before marking any section or feature as complete, execute this 5-step reduction audit:

```
                          ┌───────────────────────────┐
                          │   1. AUDIT VISUAL NOISE   │
                          └─────────────┬─────────────┘
                                        │
                          ┌─────────────┴─────────────┐
                          ▼                           ▼
                 [ STRIP REDUNDANCY ]        [ CALM BACKGROUNDS ]
                 - Remove extra borders      - Kill unneeded particles
                 - Remove nested cards       - Remove secondary glows
                          │                           │
                          └─────────────┬─────────────┘
                                        ▼
                          ┌───────────────────────────┐
                          │   RESTORE BREATHING ROOM  │
                          │   Increase white space    │
                          └───────────────────────────┘
```

### Reduction Checklist:
1. **Borders**: If a card has both a drop shadow and a high-contrast border, reduce the border opacity to `rgba(255,255,255,0.08)`.
2. **Particles**: If ambient particles distract from reading text, reduce particle count from 500 to 120, or confine them beneath the water surface.
3. **Gradients**: Replace multi-color neon text gradients with clean, high-contrast solid parchment white (`#F8FAFC`) with subtle cyan highlights on active words.
4. **Card Nesting**: Eliminate cards inside cards inside cards. Flatten the hierarchy.
5. **Animation Speed**: If an animation feels frantic, increase its duration by 20% and use a gentle exponential ease (`cubic-bezier(0.16, 1, 0.3, 1)`).

---

## 3. The Dedicated Senior Design Critic Prompt

Run this dedicated critique prompt against every developed section:

```markdown
### SYSTEM PROMPT: SENIOR DIGITAL EXPERIENCE CRITIC

You are an exacting Senior Design Director with 15+ years of experience crafting award-winning Awwwards/FWA digital experiences and high-utility developer platforms.

Critically review this SailorLabs section/page. Do NOT compliment it. Find weaknesses, friction points, and visual clutter.

Evaluate across these 12 dimensions:
1. **Visual Hierarchy**: Does the eye immediately know where to look first, second, and third?
2. **Typography Discipline**: Are font sizes, line heights, and weights harmonized? Are there too many competing styles?
3. **Cognitive Load**: Is the user overwhelmed by motion or competing focal points?
4. **Originality vs. Cliché**: Does this feel uniquely like SailorLabs, or does it look like a standard SaaS template?
5. **3D Integration**: Does the 3D paper boat feel organically integrated with the DOM content, or like an isolated background canvas?
6. **Interaction Tactility**: Do buttons and inputs feel rewarding and responsive to touch/cursor?
7. **Copywriting Tone**: Is the language crisp, authentic, and builder-focused, or corporate and vague?
8. **Negative Space**: Is there sufficient breathing room between narrative zones?
9. **Mobile Translation**: Does the mobile experience feel intentionally designed rather than squished desktop?
10. **Performance Impact**: Are there any unnecessary GPU/CPU drains?
11. **Accessibility**: Can the page be fully navigated and understood without WebGL?
12. **The 30% Test**: What 3 elements can be removed right now without diminishing the experience?

List the exact problems found and provide concrete, line-by-line solutions.
```

---

## 4. Design Quality Scorecard

Every page must achieve a minimum score of **90/100** on this scorecard before production deployment:

| Criterion | Target Requirement | Pass/Fail |
| :--- | :--- | :--- |
| **Aesthetic Originality** | Unique oceanic lab world; zero generic AI blobs or purple SaaS grids. | [ ] |
| **Typography Contrast** | Meets WCAG AAA (7:1) for body text; crisp monospace metadata. | [ ] |
| **Visual Breathing Room** | Generous padding (`64px`–`128px` between narrative zones). | [ ] |
| **Motion Cohesion** | Unified easing curves; boat, ocean, and UI animate in sync. | [ ] |
| **Zero Template Residue** | No unstyled default buttons, generic icons, or placeholder images. | [ ] |
| **30% Clutter Purge** | Audited and verified that all non-essential visual fluff has been stripped. | [ ] |
