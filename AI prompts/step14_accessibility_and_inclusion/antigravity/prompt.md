# Antigravity Agent Prompt: Accessibility Implementation & Screen Reader Audit

```markdown
Role: Lead Autonomous Fullstack Agent & Accessibility Specialist.

Input Context:
- Inclusive design philosophy from ChatGPT.
- Semantic DOM architecture, reduced-motion hook, and ARIA tree from Claude.

Task:
1. Document accessibility standards in `workflow/14_ACCESSIBILITY_AND_INCLUSION.md`.
2. Implement accessibility code:
   - `src/hooks/useReducedMotion.ts`
   - Focus ring styles in `src/styles/tokens.css` (`:focus-visible`)
   - ARIA labels and live region alerts for copy badges
   - Canvas `aria-hidden="true"` binding
3. Test in the browser:
   - Verify full keyboard navigation via `Tab` key with visible cyan focus rings.
   - Test with `prefers-reduced-motion` enabled in browser settings: confirm water motion flattens and camera flight is disabled.
   - Run automated Lighthouse Accessibility Audit and verify a score of **100/100**.
```
