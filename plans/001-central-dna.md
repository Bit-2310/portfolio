# 001 — Make DNA the central narrative stage

- **Status**: IMPLEMENTED; final review pending
- **Commit**: ccf3b02
- **Severity**: HIGH
- **Category**: Purpose, cohesion, missed opportunity
- **Estimated scope**: index.html, styles.css, dna-scene.js

## Confirmed audit

| Before | After | Why |
| --- | --- | --- |
| DNA in a right rail, compact header on smaller screens | Central near-screen-height helix, content around it | The previous composition contradicted the user's intended focal point. |
| Static left-column project stack | Methods left and real evidence right at each stop | Connect the central molecular metaphor to informative portfolio chapters. |
| Caption selection tied to old compact rail geometry | Reading-line selection accounts for central mobile stage | Keep chapter names aligned with the visible project. |

## Target and conventions

Use existing local Three.js, eight chapter records, four amber highlight bands, native scroll, event-driven rendering at approximately 30 fps, and DPR <=1.5. Preserve all research claims and destinations. Hold each pose through 65% of the chapter interval and interpolate the last 35% with smoothstep. Keep the existing UI ease-out token cubic-bezier(0.23,1,0.32,1), 160–240ms for press/state feedback. No idle animation. Reduced motion uses the introductory pose; pause freezes transform travel. No new dependencies.

## Implementation

1. Replace the sticky side rail grid with a full-viewport central stage in styles.css.
2. Split the hero into left identity and right profile. Give each project methods/evidence columns around the center.
3. Fit the model to a large central viewport and derive chapter anchors from real section geometry, including expanded disclosures and reordered projects.
4. Preserve compact-screen reading surfaces beneath the upper-half model, native navigation, keyboard focus, and static fallback.

## Boundaries

Keep numeric evidence, scientific limitations, attribution, contact details, and source/download links. Do not deploy or change repository history.

## Verification

Run node .impeccable/runtime-checks.mjs and node .impeccable/scroll-checks.mjs. Open desktop/mobile chapter and progress captures. Confirm: DNA is the central first-view focal point; poses stop while reading; highlights match the section; backward scrolling reverses travel; pause freezes within a transition; reduced motion removes travel; all evidence remains readable; no overflow with disclosures open at 320–1440px. Check 900/901px breakpoint and actual in-app browser width. Complete independent visual/motion review before marking DONE.
