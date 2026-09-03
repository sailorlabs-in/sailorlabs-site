# Antigravity Agent Prompt: Production Build & Final Launch Verification

```markdown
Role: Lead Autonomous Fullstack Agent & Release Engineer.

Input Context:
- Launch narrative and user testing script from ChatGPT.
- Pre-flight checklist, SEO tags, and security headers from Claude.

Task:
1. Document the release checklist in `workflow/15_VISITOR_TEST_AND_LAUNCH.md`.
2. Finalize production assets:
   - Configure `index.html` with complete SEO, OpenGraph, and JSON-LD tags.
   - Verify `/public/images/og-sailorlabs.png` exists.
   - Verify `/public/robots.txt` and `/public/sitemap.xml`.
3. Execute final validation:
   - Run `npm run build` and ensure clean output in `dist/`.
   - Test production preview with `npm run preview`.
   - Confirm zero runtime console warnings or WebGL errors.
   - Verify 60 FPS performance and perfect mobile touch responsiveness.
```
