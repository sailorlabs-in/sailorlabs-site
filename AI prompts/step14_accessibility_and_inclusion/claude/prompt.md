# Claude Prompt: Semantic ARIA Architecture & Reduced Motion Engineering

```markdown
Role: Principal Accessibility Engineer (CPACC / WAS Certified).

Context:
We are engineering the complete WCAG 2.1 AAA compliance and screen-reader accessibility layer for SailorLabs.

Task:
Author the accessibility code, ARIA live structures, and reduced-motion hooks:

Please provide:
1. **The Accessible DOM Fallback Architecture**:
   - Marking WebGL canvas as `aria-hidden="true"` and `tabindex="-1"`.
   - Creating semantic landmarks (`<header role="banner">`, `<main role="main">`, `<article role="region">`, `<footer role="contentinfo">`).
2. **`useReducedMotion` React Hook & Shader Override**:
   - Detect system `prefers-reduced-motion: reduce`.
   - Pass a uniform dampening factor `0.1` to the GLSL wave vertex shader.
   - Disable GSAP camera scrub and enable clean section jumps.
3. **Keyboard Focus & ARIA Live Regions**:
   - CSS focus ring rules (`:focus-visible`) with cyan glow outline.
   - Screen reader announcement for clipboard copy (`<div aria-live="polite" class="sr-only">`).
   - Accessible keyboard controls for interactive sandboxes.

Provide complete, tested TypeScript and CSS code blocks.
```
