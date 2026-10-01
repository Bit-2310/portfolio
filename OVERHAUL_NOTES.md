# Portfolio overhaul — 27 September 2026

## Evidence and positioning
Audience: bioinformatics workflow and research software hiring teams; secondary audience: computational biology researchers. Primary action: inspect selected work, then contact or download a role-specific CV.

Sources: current CV masters 1–3 and their September 26 PDFs; September 24 GitHub evidence audit in `../Curriculum Vitae/evidence/github-audit.md`. The newer audit supersedes conflicting claims in PROJECT_AUDIT_NOTES.md.

Strongest proof: approximately 1,100 human samples in UTD RNA-seq/TWAS execution; 51 source rules mapped in the OpenVax port; 7,783 Visium spots across two sections; documented comparative model evaluation. Research and personal projects remain distinct from employment.

Boundaries: OpenVax validation is a reduced local toy runtime; run-risk is retrospective telemetry analysis; spatial agreement is not ground-truth accuracy; TinyVariant is an attributed architecture adaptation with a stronger recorded baseline. No clinical validity, external generalization, cloud validation, or production use is inferred.

## Design and goals
Editorial scientific notebook: ivory paper, forest-green ink, rust accents, oversized serif headlines, fine rules and numbered sections. Signature visual: an explicitly illustrative sequence-to-analysis diagram, not an experimental result. Static HTML/CSS/JS with no framework or WebGL dependency. Content stays available without JavaScript. Mobile navigation, keyboard focus and reduced motion are supported.

Identity and role → four selected projects with methods/limitations → supporting software → experience → background and methods → three current CVs and contact. A recruiter should see role fit immediately; a technical reviewer should reach code and validation directly.

Backup of the pre-overhaul site: `../portfolio-backup-20260927/` (outside the published directory, including pre-existing edits). Original CV masters are unchanged. Publishing is separate from the local overhaul.

## Verification completed
- Chromium layout checks at 320, 390, 768, 1024, and 1440 px: no horizontal overflow, all images loaded, one H1, no page errors or failed local asset requests.
- Inspected desktop/mobile screenshots of the hero, selected projects, experience, about, and contact sections.
- Mobile menu opens, closes after navigation, and returns focus on Escape. Native project disclosures expand and collapse. Skip link focuses main content; reduced motion disables entrance animation.
- Navigation and content remain available with JavaScript disabled.
- Axe checks for WCAG 2 A/AA and 2.1 AA at 320, 390, and 1440 px: zero detected violations after correcting accent contrast. Automated testing does not replace a complete accessibility audit.
- All seven internal anchor targets resolve. Three CV URLs return HTTP 200; actual browser download succeeds. All three PDF hashes match the current source files. The analyst source was renamed to `Pranava_Upparlapalli_Bioinformatics_CV.pdf` during this session; its contents are identical.
- All 11 GitHub links, including pinned validation/outputs links, returned HTTP 200. LinkedIn URL retained from the current CV; authenticated profile content was not tested.
- Local preview analytics are disabled to keep test traffic out of GA4. The configured production measurement ID is preserved.
- Git diff whitespace check passed. Screenshots and repeatable checks are in `../portfolio-qa/`, outside the website.

Remaining deployment step: review and publish the local changes to the existing GitHub Pages site. No commit, push, or deployment was performed.

## Evidence and readability refinement
- Opening now names Nextflow workflows and transcriptomics, with specific Python/R and RNA-seq, single-cell, and spatial scope.
- Raised small CSS labels/captions to 12 px and supporting navigation/body elements to 14 px where appropriate; preserved the existing editorial hierarchy.
- Replaced the OpenVax workflow illustration with an attributed excerpt from pinned v1.2 local-validation documentation. It is labeled as documentation, not a fresh execution.
- Replaced schematic spatial spots with a plot of the actual recorded pairwise agreement scores from BC_01/BC_02 CSVs. Downloadable files preserve full precision; phone/tablet layouts show a readable numeric table and a full-size plot link.
- Replaced run-risk's decorative bars with actual scenario identifiers from the pinned run matrix. Saved reports are absent from the repository, so no report was fabricated.
- Source data and provenance are under `assets/evidence/`. Desktop/mobile layout, download, keyboard, and automated accessibility checks repeated after the refinement.

## Story-first refinement
The four selected projects now use equal-weight story cards. Spatial transcriptomics and OpenVax lead side by side; run triage and model evaluation follow. Each card gives the purpose, personal contribution, one scoped result, tools, and a direct repository link. Source charts, configuration excerpts, and detailed limitations remain in native expandable sections. The earlier evidence assets are retained.

Verified the revised layout at all five widths, inspected desktop/mobile cards and a 320 px expanded evidence panel, and checked all four disclosures open without horizontal overflow. Automated accessibility checks passed on the default view; source links and downloads remain available.
