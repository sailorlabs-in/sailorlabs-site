# Claude Prompt: Structural Simplification & DOM Bloat Reduction

```markdown
Role: Principal Code & Performance Architect.

Context:
We are conducting the technical code-reduction audit for SailorLabs, simplifying DOM trees, eliminating redundant CSS classes, and stripping GPU overhead.

Task:
Perform a structural simplification and code-cleanup audit:

Please analyze:
1. **DOM Flattening**: Identify nested wrapper divs, redundant flex containers, and unnecessary z-index stacking layers that can be safely collapsed.
2. **CSS Rule Consolidation**: Detect redundant CSS classes, duplicate border rules, and overlapping backdrop-filter blur layers that cause GPU compositing overhead.
3. **Particle & Geometry Pruning**: Formulate exact reduction thresholds (e.g., reducing ambient particle instances from 500 to 120, capping max light sources to 2).
4. **Refactored Component Code**: Provide clean, stripped-down component code removing all non-essential decorative wrappers.

Provide before/after code diffs highlighting stripped complexity and performance wins.
```
