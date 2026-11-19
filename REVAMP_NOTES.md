# Evidence Atlas — 22 October 2026

## Current experience — central DNA, 23 October 2026

The user rejected the side-guide layout and asked for a big central 3D DNA, with the portfolio appearing at scroll stops in a futuristic but informative presentation. The current implementation replaces that layout entirely.

- The DNA occupies a full-viewport persistent central stage. The opening places identity left and introduction/CVs right; project contributions and real evidence appear on opposite sides of the molecule.
- Midnight navy, ice/cyan molecular geometry, amber highlighted project regions, dark method panels, and pale scientific figures establish the new presentation. Orbital traces are authored geometry, not scientific measurements.
- Eight real-content chapters retain native scrolling, 65% reading holds and 35% eased pose travel, responsive reading surfaces, pause/resume, and fixed-pose reduced motion. The compact stage uses the upper part of the viewport; evidence panels pass over it while reading.
- Camera framing uses actual projected geometry across chapter poses and transition midpoints, with a separate caption area. The geometry is generated locally; no runtime CDN or new dependency was added.
- Runtime and scroll verification passed: all eight chapters, four retained projects, exact holds, changed poses, pause, reordering, reduced motion, no-script content, and zero console exceptions. Expanded panels fit widths 320, 390, 696, 768, 900, 901, 1024, and 1440px without horizontal overflow. Current screenshots and reports are in `.impeccable/review/`.
- Motion findings and the implementation contract are recorded in `plans/001-central-dna.md`. Scientific values, attribution, caveats, source destinations, and all three CVs remain available.

Changes remain local and unpublished.

## Earlier side-guide implementation — 23 October 2026

The user subsequently requested a more dynamic research portfolio and clarified the interaction as a 3D DNA model that travels between sections, stops, and highlights regions. The current implementation supersedes the initial static visual treatment described below.

- Added a locally bundled Three.js DNA scene in `dna-scene.js`. The model remains pinned beside the real content on desktop and becomes a compact sticky guide on smaller screens.
- Connected eight chapters to actual section positions. Each chapter holds its pose for the first 65% of its interval, then turns toward the next; the four project chapters highlight different regions in amber. Caption and highlight changes follow the section at the reading line. Project reordering and expanded evidence panels recalculate these positions.
- Kept native page scrolling, direct project links, real research results, source links, and evidence qualifications. The DNA is explicitly labeled a conceptual chapter map.
- Added pause/resume, fixed-pose reduced-motion support, and a static SVG fallback. Rendering is event driven, capped at approximately 30 fps, and stops when hidden or offscreen. There is no idle spinning.
- Reviewed desktop and mobile captures at every tenth of the page and each project. `.impeccable/scroll-checks.mjs` passed all eight chapter checks, exact pose holds, pose changes, pause behavior, reordered projects, reduced motion, and zero browser errors. At 320, 390, 768, 1024, and 1440px, all four projects remained available with no horizontal overflow, including expanded evidence panels.
- Independent final review approved the current scroll experience with no material defects. Report: `.impeccable/review/motion/finish-review.md`. JavaScript syntax, design JSON, HTML IDs/local references, and Git whitespace checks passed.

The implementation is local; no commit, push, or deployment was performed.

The user confirmed equal emphasis on bioinformatics engineering and computational biology research, direct implementation in code, and the Evidence Atlas direction: cool white, blue, visible results, direct project navigation.

## What changed

- Replaced warm notebook styling, conceptual hero artwork, and equal project cards with a typographic opening and full-width evidence-led project sections.
- Exposed OpenVax's recorded local validation, spatial cluster-setting agreement, TinyVariant's baseline comparison, and run-risk's actual experiment scope.
- Added engineering/research ordering with real buttons, pressed states, and a live status message. Every view retains all four projects; the default alternates the two disciplines.
- Made engineering and research CVs equally visible in the introduction, retaining all three PDF filenames and downloads below.
- Rebuilt responsive styles with 16px body text and 14px supporting text, visible focus, native disclosures, and consistent SVG icons.
- Self-hosted Bricolage Grotesque and Public Sans with OFL licenses and origin records in assets/fonts. Retained the user's original portrait and favicon; no stock or AI imagery was added.
- Kept a single authored hero entrance and a meaningful spatial chart reveal; reduced-motion preferences disable travel and smooth scrolling.
- Updated the 404 page to the new palette and fonts. Preserved the static stack, metadata, GA4 configuration, and local-preview analytics suppression.

## Evidence boundaries

All original GitHub and asset source destinations are retained. Project implementation scale is not presented as clinical or biological validity. OpenVax's 106 succeeded tasks come from the pinned two-patient toy local runtime documentation. Spatial agreement compares settings, not biological ground truth. TinyVariant uses a random variant split without external or gene-held-out validation. Run-risk is retrospective and its raw runs/models are not committed. Employment and independent projects remain separate.

## Verification

- CUA browser interaction checks at 320, 390, 768, 1024, and 1440 pixels: zero horizontal overflow, including all four disclosures open. Project ordering/reset, menu navigation, Escape focus restoration, and source links checked.
- Final headless browser capture at 1440, 768, and 390 pixels after icon/motion refinements: zero overflow and broken images; screenshots opened and inspected. Script: .impeccable/runtime-checks.mjs; results: .impeccable/review/runtime-checks.json.
- Runtime JavaScript-disabled mobile check: navigation and all four projects available, enhancement-only controls hidden, zero overflow.
- Runtime reduced-motion check: media preference matches, heading animation none, scroll behavior auto. Both local fonts loaded. No browser exceptions.
- All local files/fragment references resolve; one H1, no duplicate IDs, no lost original GitHub/asset evidence links. All three CV URLs returned 200 with application/pdf. Browser download completion itself was not confirmed.
- Main JavaScript syntax and git whitespace checks passed. Taste source lint: zero failures; date punctuation triggers one stylistic warning.
- Taste render inspection before the final icon/motion fix: zero failures with two explicit allowances. Scientific figure/model labels were flagged as decorative eyebrows, and the gallery's four-photo minimum conflicts with authentic scientific evidence. No unrelated photos were added to satisfy it. Remaining warnings: no stock footage, a second reading typeface, left-aligned tablet work controls. Final captures and runtime checks supersede those pre-fix images.
- Impeccable detector emitted four warnings: print/inherited-color approximations and a wrapper-inset warning. Actual inherited colors and responsive padding were checked; no live contrast failure was established. No comprehensive WCAG conformance claim is made.
- Independent finish review requested consistent SVG icons and removal of repeated section entrances. Both were resolved; the subsequent ship verdict covers those scored fixes. Reports: .impeccable/review/finish-review.md and finish-verdict.md.

Source backup: .impeccable/site-before/. Review captures and measurements: .impeccable/review/ and .taste-skill/. Temporary verification servers and browser profiles were closed. No commit, push, or deployment was performed.

## Final polish follow-up

Corrected print-specific inheritance: TinyVariant and validation-record links use black text, while the validation scope note uses dark text on white. A real browser under print media confirmed the computed colors, hidden navigation, and zero overflow; the print capture was opened and inspected. Repeat with `node .impeccable/print-checks.mjs` while the local preview is running. Generated before/after screenshots, review output, choice records, and source snapshots are ignored by Git; installed skills, design documentation, and QA scripts remain available.
