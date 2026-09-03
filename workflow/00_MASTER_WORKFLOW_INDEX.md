# 00 — SAILORLABS MASTER WORKFLOW & AGENT EXECUTION PIPELINE

> **System Architecture**: High-Craft 3D Digital Ocean Laboratory  
> **Repository Base**: `sailorlabs.in`  
> **Target Experience**: 60 FPS WebGL, Scrollytelling Narrative, Paper Boat Protagonist, Zero AI Slop

---

## 1. The End-to-End Pipeline Blueprint

```
                      ┌──────────────────────────────────────┐
                      │    PHASE 00: VISION & ARCHITECTURE   │
                      │  [01_CREATIVE_BRIEF_AND_VISION.md]   │
                      │  [02_BRAND_WORLD_AND_METAPHOR.md]    │
                      └──────────────────┬───────────────────┘
                                         │
                                         ▼
                      ┌──────────────────────────────────────┐
                      │    PHASE 01: RESEARCH & FOUNDATION   │
                      │  [03_INSPIRATION_AND_BENCHMARKS.md]  │
                      │  [04_INFORMATION_ARCHITECTURE.md]    │
                      │  [05_DESIGN_SYSTEM_AND_TOKENS.md]    │
                      └──────────────────┬───────────────────┘
                                         │
                                         ▼
                      ┌──────────────────────────────────────┐
                      │      PHASE 02: 3D ASSETS & HERO      │
                      │  [06_3D_ART_DIRECTION_AND_ASSETS.md] │
                      │  [07_HERO_EXPERIENCE_PROTOTYPE.md]   │
                      └──────────────────┬───────────────────┘
                                         │
                                         ▼
                      ┌──────────────────────────────────────┐
                      │    PHASE 03: INTERACTION & MOTION    │
                      │  [08_INTERACTIVE_LAB_AND_PROJECTS.md]│
                      │  [09_ANIMATION_AND_CHOREOGRAPHY.md]  │
                      └──────────────────┬───────────────────┘
                                         │
                                         ▼
                      ┌──────────────────────────────────────┐
                      │      PHASE 04: QUALITY CRITIQUE      │
                      │  [10_DESIGN_REVIEW_AND_REDUCTION.md] │
                      └──────────────────┬───────────────────┘
                                         │
                                         ▼
                      ┌──────────────────────────────────────┐
                      │    PHASE 05: CODE & PERFORMANCE      │
                      │  [11_TECHNICAL_STACK_AND_ARCH.md]    │
                      │  [12_PERFORMANCE_AND_BUDGET.md]      │
                      └──────────────────┬───────────────────┘
                                         │
                                         ▼
                      ┌──────────────────────────────────────┐
                      │   PHASE 06: INCLUSION & MOBILE       │
                      │  [13_RESPONSIVE_MOBILE_EXPERIENCE.md]│
                      │  [14_ACCESSIBILITY_AND_INCLUSION.md] │
                      └──────────────────┬───────────────────┘
                                         │
                                         ▼
                      ┌──────────────────────────────────────┐
                      │    PHASE 07: VERIFICATION & LAUNCH   │
                      │  [15_VISITOR_TEST_AND_LAUNCH.md]     │
                      └──────────────────────────────────────┘
```

---

## 2. Directory Index & Documentation Matrix

| Phase | File Reference | Objective & Key Output |
| :--- | :--- | :--- |
| **Phase 0** | [01_CREATIVE_BRIEF_AND_VISION.md](file:///d:/Workspace/POCS/sailorlabs/workflow/01_CREATIVE_BRIEF_AND_VISION.md) | Mission manifesto, user personas, anti-slop guidelines, core value proposition. |
| **Phase 0** | [02_BRAND_WORLD_AND_METAPHOR.md](file:///d:/Workspace/POCS/sailorlabs/workflow/02_BRAND_WORLD_AND_METAPHOR.md) | The Digital Ocean Laboratory lore, Paper Boat protagonist, atmospheric ocean zones. |
| **Phase 1** | [03_INSPIRATION_AND_BENCHMARKS.md](file:///d:/Workspace/POCS/sailorlabs/workflow/03_INSPIRATION_AND_BENCHMARKS.md) | Deconstruction of Awwwards/Godly references, craft techniques, avoid-lists. |
| **Phase 1** | [04_INFORMATION_ARCHITECTURE.md](file:///d:/Workspace/POCS/sailorlabs/workflow/04_INFORMATION_ARCHITECTURE.md) | Narrative scrollytelling structure, section progression, action funnels. |
| **Phase 1** | [05_DESIGN_SYSTEM_AND_TOKENS.md](file:///d:/Workspace/POCS/sailorlabs/workflow/05_DESIGN_SYSTEM_AND_TOKENS.md) | Color tokens, fluid typography scales, monospace technical system, motion curves. |
| **Phase 2** | [06_3D_ART_DIRECTION_AND_ASSETS.md](file:///d:/Workspace/POCS/sailorlabs/workflow/06_3D_ART_DIRECTION_AND_ASSETS.md) | 3D origami paper boat geometry, wave shaders, lighting, floating tech artifacts. |
| **Phase 2** | [07_HERO_EXPERIENCE_PROTOTYPE.md](file:///d:/Workspace/POCS/sailorlabs/workflow/07_HERO_EXPERIENCE_PROTOTYPE.md) | First 10-second psychological hook, mouse wave disturbance, boat buoyancy. |
| **Phase 3** | [08_INTERACTIVE_LAB_AND_PROJECTS.md](file:///d:/Workspace/POCS/sailorlabs/workflow/08_INTERACTIVE_LAB_AND_PROJECTS.md) | Interactive 3D lab showcase for RelayFlow, SailorScaler, BlogForge, and sandbox. |
| **Phase 3** | [09_ANIMATION_AND_CHOREOGRAPHY.md](file:///d:/Workspace/POCS/sailorlabs/workflow/09_ANIMATION_AND_CHOREOGRAPHY.md) | GSAP/Lenis/Three.js camera tracks, particle dynamics, scroll timeline choreography. |
| **Phase 4** | [10_DESIGN_REVIEW_AND_REDUCTION.md](file:///d:/Workspace/POCS/sailorlabs/workflow/10_DESIGN_REVIEW_AND_REDUCTION.md) | Senior Design Critic audit prompt & the mandatory "Remove 30% Noise" pass. |
| **Phase 5** | [11_TECHNICAL_STACK_AND_ARCH.md](file:///d:/Workspace/POCS/sailorlabs/workflow/11_TECHNICAL_STACK_AND_ARCH.md) | React / Vite / Three.js / R3F / Tailwind architecture, component directory tree. |
| **Phase 5** | [12_PERFORMANCE_AND_BUDGET.md](file:///d:/Workspace/POCS/sailorlabs/workflow/12_PERFORMANCE_AND_BUDGET.md) | 60 FPS WebGL budget, draw calls (<30), instancing, vertex shader optimizations. |
| **Phase 6** | [13_RESPONSIVE_MOBILE_EXPERIENCE.md](file:///d:/Workspace/POCS/sailorlabs/workflow/13_RESPONSIVE_MOBILE_EXPERIENCE.md) | Touch wave physics, device gyroscope integration, lightweight fallback mesh. |
| **Phase 6** | [14_ACCESSIBILITY_AND_INCLUSION.md](file:///d:/Workspace/POCS/sailorlabs/workflow/14_ACCESSIBILITY_AND_INCLUSION.md) | Semantic DOM fallback tree behind WebGL, keyboard navigation, `prefers-reduced-motion`. |
| **Phase 7** | [15_VISITOR_TEST_AND_LAUNCH.md](file:///d:/Workspace/POCS/sailorlabs/workflow/15_VISITOR_TEST_AND_LAUNCH.md) | 3s/10s/30s/60s visitor retention test, cross-browser validation, deployment checklist. |

---

## 3. Strict Rules for AI Agents Working on SailorLabs

1. **Never Jump Ahead**: Do not write frontend code without checking the Design System ([05](file:///d:/Workspace/POCS/sailorlabs/workflow/05_DESIGN_SYSTEM_AND_TOKENS.md)) and 3D Art Direction ([06](file:///d:/Workspace/POCS/sailorlabs/workflow/06_3D_ART_DIRECTION_AND_ASSETS.md)).
2. **Never Generate Generic AI Gradients / Blobs**: All visuals must adhere to the **Abyssal Ocean + Bioluminescent Cyan + Paper White** palette.
3. **The Paper Boat is the Protagonist**: The 3D paper boat is not a static ornament; it is the physical vehicle that navigates the user through the narrative and interactive tools.
4. **Enforce the 30% Reduction Rule**: Before finalizing any section, audit the DOM/3D scene and remove 30% of unnecessary decorative visual noise.
5. **Progressive Enhancement**: If a mobile phone or low-spec device cannot render WebGL at 60 FPS, the site must seamlessly provide an ultra-clean, high-performance 2.5D CSS/SVG fallback.
