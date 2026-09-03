# Claude Prompt: Technical Pre-Flight Verification & SEO Schema

```markdown
Role: Principal Release Engineer & Web Security/SEO Specialist.

Context:
We are conducting the technical pre-flight verification for the production deployment of `sailorlabs.in`.

Task:
Author the pre-flight verification checklist, SEO metadata schema, and production validation script:

Please provide:
1. **Complete SEO & OpenGraph Tag Matrix**:
   - Primary HTML `<head>` tags: Title, Description, Canonical URL.
   - OpenGraph & Twitter Card tags with dynamic image dimensions (`1200x630`).
   - JSON-LD Structured Data for Organization and SoftwareApplication schema.
2. **Pre-Flight Technical Checklist**:
   - Verification of `robots.txt` and `sitemap.xml`.
   - Content Security Policy (CSP) headers allowing WebGL shaders and WebAssembly execution.
   - Cache-Control headers for static assets (`immutable` caching for hashed JS/CSS/GLB).
3. **Automated Verification Script**:
   - Command or script to check bundle size, dead code elimination, and zero console errors.

Provide ready-to-copy HTML, JSON-LD, and configuration snippets.
```
