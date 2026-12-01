---
name: Pranava Upparlapalli — Central DNA
description: A scientific portfolio anchored by a scroll-driven molecular stage.
colors:
  cyan: "#86e6eb"
  cyan-hover: "#b0f4f4"
  night: "#07111f"
  night-ink: "#f1f6ff"
  night-muted: "#b3c7de"
  panel: "#0e2033"
  panel-border: "#365269"
  evidence: "#eaf2f8"
  evidence-ink: "#152c43"
  evidence-muted: "#3d566e"
  blue: "#184bd6"
  blue-dark: "#123ba8"
  validation: "#1539a4"
  comparison-blue: "#7191d1"
  surface: "#e9eef5"
  paper: "#f5f7fa"
  ink: "#172334"
  muted: "#4b5c70"
  white: "#ffffff"
  chapter-highlight: "#f2c274"
  helix-ice: "#a6f0f1"
  helix-blue: "#487bdc"
typography:
  display:
    fontFamily: '"Bricolage Grotesque", sans-serif'
    fontSize: "clamp(46px, 4.5vw, 72px)"
    fontWeight: 500
    lineHeight: 1.04
    letterSpacing: "-0.04em"
  headline:
    fontFamily: '"Bricolage Grotesque", sans-serif'
    fontSize: "clamp(32px, 3vw, 48px)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  title:
    fontFamily: '"Bricolage Grotesque", sans-serif'
    fontSize: "clamp(28px, 2.5vw, 40px)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  body:
    fontFamily: '"Public Sans", sans-serif'
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  lead:
    fontFamily: '"Public Sans", sans-serif'
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: '"Public Sans", sans-serif'
    fontSize: "14px"
    fontWeight: 400
rounded:
  square: "0px"
  orbit: "50%"
spacing:
  compact: "8px"
  base: "16px"
  inset: "24px"
  evidence: "28px"
  method: "30px"
  group: "32px"
components:
  button-primary:
    backgroundColor: "{colors.cyan}"
    textColor: "{colors.night}"
    typography: "{typography.body}"
    rounded: "{rounded.square}"
    padding: "17px 22px"
  button-primary-hover:
    backgroundColor: "{colors.cyan-hover}"
  lens:
    backgroundColor: "transparent"
    textColor: "{colors.night-muted}"
    padding: "8px 10px"
    height: "44px"
  lens-selected:
    backgroundColor: "{colors.cyan}"
    textColor: "{colors.night}"
  method-panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.night-ink}"
    padding: "30px"
    rounded: "{rounded.square}"
  artifact:
    backgroundColor: "{colors.evidence}"
    textColor: "{colors.evidence-ink}"
    padding: "28px"
    rounded: "{rounded.square}"
  cv-link:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.night-ink}"
    padding: "20px"
---

# Design System: Pranava Upparlapalli

## Overview

**Creative North Star: "Central DNA"**

A large lit DNA helix anchors a deep navy scientific environment. Direct typography, dark method panels, pale evidence surfaces, and restrained orbital geometry connect biological training to computational practice. Engineering and research share the same visual authority. The implementation is static HTML, CSS, and JavaScript.

**Key Characteristics:**
- A central molecular stage with scroll-driven chapter poses.
- Contribution, recorded evidence, attribution, and limitations stay together.
- Square reading surfaces, cyan actions, and two locally hosted font families.

## Colors

Cyan identifies primary actions, selected discipline controls, chapter links, and active method-panel edges. Navy is the continuous environment; night ink and muted blue-gray establish its reading hierarchy. Dark panels keep methods legible while pale evidence panels make recorded comparisons easy to inspect. Validation uses a saturated blue inverse panel. Chart blue and comparison blue distinguish recorded series with redundant labels and numeric tables.

Ice and blue define the molecular strands; amber highlights one conceptual project quarter at a time. These colors do not encode experimental sequence annotations.

**The Evidence Color Rule.** Chart colors distinguish recorded series; labels and values carry the meaning independently.

## Typography

Bricolage Grotesque supplies identity, section headings, chapter titles, and large recorded values. Public Sans handles prose, navigation, limitations, and controls. Fonts are locally hosted. Ordinary code uses the system monospace stack.

The display role uses the desktop identity scale; compact identity type becomes `clamp(44px,8vw,64px)`. Project titles become 34px on compact screens. Body text remains 16px; methods and source notes use 13–14px. Large values use tabular numerals and remain stationary while reading. Descriptions are bounded by their reading panels rather than stretched across the molecular stage.

## Layout

The journey contains a full-viewport sticky central stage (`100svh`) with an equal negative bottom margin, and content flowing above it. Desktop composition uses three columns: methods or identity on the left, a generous open molecular center, and evidence or introduction on the right. The grid is `minmax(0,1fr) minmax(300px,1.1fr) minmax(0,1fr)` with 32px gaps. Content margins begin at 40px and center a 1440px field; above 1800px they center 1560px. At 901–1190px, margins become 28px, the central minimum becomes 250px, gaps become 20px, and panels use 22px padding.

Project chapters occupy at least 110svh with 100px vertical padding. Method panels sit left; evidence is offset 100px down on the right. Experience reads on the left; the personal profile reads on the right. The central chapter caption and chapter anchors sit beneath the model. The desktop model viewport reserves 220px for this caption region.

At 900px and below, the model occupies the upper 44svh and its compact caption starts at 46svh. Chapter summaries, chapter anchors, and scene provenance are hidden in that compact caption. The content becomes one column with opaque reading panels flowing over the persistent stage. Project content begins after 53svh of breathing room; evidence follows methods with a 20px gap. Side margins become 24px, then 16px at 360px. The navigation menu collapses at 760px. These are native document sections, without captured wheel gestures.

Print removes the molecular stage and enhancement controls, uses a single reading column, and converts reading surfaces and text to white and black.

## Elevation & Depth

Depth comes from a real lit WebGL helix, a restrained radial light field, fine circular orbital traces, and opaque reading surfaces. The model is centered in the reserved stage, while typography stays crisp above it. Panels use tonal separation and thin functional borders rather than drop shadows. The active method border and its short connector turn cyan. Camera fitting projects the actual transformed geometry vertices for all eight chapter poses and transition midpoints, includes their depth, and adds a 6% margin. Results are cached by viewport aspect ratio.

## Shapes

Buttons, method panels, evidence panels, download blocks, and disclosures remain square. Circular orbital geometry and 10px plot dots are intentional exceptions. Icons are inline 16px SVG strokes. Method panels have a one-pixel border; chapter navigation uses a bottom rule. Native disclosure markers retain their ordinary keyboard behavior.

## Components

- **Primary action:** cyan with navy text, 52px minimum height and `17px 22px` padding; pale cyan hover and `scale(.98)` press feedback.
- **Discipline lens:** three 44px minimum-height buttons on a dark shared surface; selected cyan with `aria-pressed`. All four projects remain available when the order changes.
- **Method panel:** dark opaque surface, 30px desktop inset, thin blue-gray border, and cyan active edge. At compact widths the inset is 28px, then 20px at 360px.
- **Evidence panel:** pale opaque surface, 28px inset, dark values, source links, and visible scope notes. The local validation variant is inverse blue; its 106 succeeded tasks remain explicitly scoped to a two-patient toy local runtime.
- **Disclosure:** native `details` and `summary`, underlined label, 44px minimum summary height, and ordinary keyboard interaction.
- **Navigation and downloads:** main links have 44px minimum heights; chapter links have 40px minimum heights and cyan current state. CV blocks stack in one column with dark surfaces and visible PDF labels. The compact menu exposes `aria-expanded` and supports Escape.
- **Central DNA:** a local Three.js model of tubes, spheres, and paired cylinders, with eight chapters: introduction, OpenVax, Spatial Insights, TinyVariant, run triage, experience, about, and contact. The four project quarters highlight amber. The model is an authored conceptual representation.
- **Scroll motion:** each chapter interval holds its pose for 65%, then travels through a 35% smoothstep transition. Pause freezes pose travel while chapter labels and highlights keep updating. Reduced motion fixes the introductory pose while preserving current chapter emphasis. No idle spin. Updates are event-driven, capped near 30fps, with device pixel ratio capped at 1.5; rendering stops when hidden. A static DNA SVG remains when scripts or WebGL are unavailable.
- **Other motion and focus:** identity and selected headings use one-time reveal masks; project copy and scientific values stay still. Pointer reordering bridges over 240ms; keyboard reordering is instant. Focus uses a 3px outline offset 6px, cyan within the journey. Reduced motion removes CSS animation and transitions.

## Do's and Don'ts

- **Do** keep the DNA large and central with readable content on opaque surfaces.
- **Do** place recorded artifacts, attribution, and meaningful limitations together.
- **Do** give engineering and research equal access and retain all four projects when changing emphasis.
- **Do** preserve readable labels, keyboard focus, reduced motion, pause, and no-JavaScript content.
- **Don't** replace the central molecular stage with a small side guide.
- **Don't** fabricate evidence or imply toy validation establishes clinical or production performance.
- **Don't** animate scientific values continuously or imply highlighted DNA quarters are experimental annotations.
- **Don't** capture wheel scrolling or introduce continuous idle rotation.


## Revision — Cinematic column (1 December 2026)

Supersedes the Central DNA, Scroll motion and Do/Don't motion notes above where they conflict.

- **Column, not object.** The helix is a 7-turn conceptual B-DNA column (≈10.5 bp/turn, strands offset 2.4 rad so major/minor grooves read) that runs past the stage edges and dissolves into a CSS mask. The camera is fitted by width (≈24% of desktop width, 280–470px; ≈56% on compact), never by total height.
- **Rendering.** Strands are high-resolution tubes; nucleotides and rungs are two `InstancedMesh`es (7 draw calls total with particles). Clearcoat `MeshPhysicalMaterial` lit by a procedural PMREM studio. DPR up to 2 (1.75 compact), stepping down automatically if frames average slower than 40fps.
- **Motion.** 60fps, frame-rate-independent damping toward chapter poses; slow axial drift (0.085 rad/s) and a small scroll-inertia tilt (≤0.05 rad). One orchestrated load moment: the helix zips upward from the visible base. Chapter highlights blend amber over the visible quarter of the column for each project.
- **Parallax.** Three GPU particle depths (far dust, mid glints around the helix, near bokeh) at real z positions, so scroll and desktop pointer movement produce true perspective parallax. Orbital rings answer the pointer in CSS.
- **Guardrails kept.** Reduced motion: static pose, no intro, drift, particles motion or parallax. Pause freezes pose travel and drift. Rendering sleeps when settled, hidden or off-screen. SVG fallback remains. Debug handles (`window.__renderer__`) exist only on localhost.
- **Panels.** One dark glass panel (`--glass`, `--glass-border`, `--pad` 28/24/20px) and one pale evidence panel. Amber left edge marks only the Hi-C research thread. Side columns share the grid track width so all panel edges align.
- **Research interests** are a variant → regulation → expression → cell state → disease pathway with glyphs; it reveals once when scrolled into view.
- **No pause control (user decision, 1 Dec 2026).** Ambient motion (drift, particles) runs only while the visitor scrolls, moves the pointer or touches, plus 3.5 s, then eases to rest and rendering stops (0 frames idle). This satisfies WCAG 2.2.2 without an on-screen button; reduced motion still disables it entirely. The scene provenance line was removed too.
- **Split sections.** "More analyses" (with real repository figures on white figure paper) sits left; "Tools" (text cards) sits right, offset lower. About splits story + portrait (left) from Education + Skills (right).
- **Research interests** follow the statement of purpose as four questions: prioritize variants → test regulation → cell and tissue context → disease.
- **Tethers (desktop only).** Reading panels (projects, research interests) and each Research experience entry attach to the nearest front-facing base on the helix with a thin curved line, port and haloed node. Project panels attach inside their own highlighted quarter when lit. Opacity follows distance from the screen's reading line, so one or two connections read as lit at a time. Experience entries carry their start year, so the timeline runs along the strand. Geometry is read before the frame writes styles, then drawn after render.
- **Research interests source.** Derived from the Notion "Area & Goals Discovery" page (biological anchor + portable technical identity; "restore or correct biology"; disease kept open), not only the Yale SOP. Each step lists the projects that already support it. Copy follows the Notion "Personal Academic Voice Profile" (v1.1): reflective first person, measured confidence, no em dashes in prose.

## Color system (1 December 2026)

Colors now come from a generated system, not hand-picked hex values.
- **Primitives** (`assets/tokens/primitives.css`): palette "Nucleoplasm", four sources (navy #3b5878, ice #8fe3e8, signal #6f97f2, amber #f0bf6e), OKLCH, Radix 12-step, one Dark theme with lightness scale 6/10/15/20/26/33/42/52/66/75/85/95. Scoped to `:root[data-theme='dark']`.
- **Semantics** (`assets/tokens/semantics.css`): Role (background, surface, border, text, action, series, highlight) × Level (default, subtle, strong); 20 bound tokens, `background/strong` excluded. Page navy-4, panels navy-5, evidence navy-6 with border-strong, text navy-12/11/10, action ice-11 (hover ice-12, tint ice-7), series ice-11 / signal-9 / navy-9, highlight amber-11.
- `styles.css` maps legacy names (--night, --ink, --ice, …) onto the semantic tokens. To change color, regenerate the two token files in the palette tool; do not hand-edit hex in styles.css.
- All text pairs pass WCAG AA (worst: tertiary text on evidence surface, 5.49:1); data marks ≥ 3.86:1.

## Revision — "Chromatogram" light + dark (1 December 2026)

Supersedes the "Nucleoplasm" navy system above. The user found navy tiring and asked for something refreshing, with a dark mode as well.
- **Palette:** Sanger-trace base colors on a graphite neutral. Sources: Ink #5f6466, Adenine #1fa971 (action), Cytosine #2f6fdb (primary data), Guanine #e0a100 (Hi-C thread), Thymine #e5484d (sparing accent). OKLCH, Radix 12-step, Light scale 100→20 and Dark scale 16→95 so step 1 is always the app background and step 12 always the strongest text.
- **Semantics:** Role × Level (27 tokens, 24 bound, 3 excluded) incl. `on-action`. Dark overrides only where elevation direction flips: surface default/subtle/strong → ink 3/2/4, on-action → ink 1. Baseline series bound to ink 9 (ink 8 failed 3:1).
- **Themes:** light is the no-JS default; an inline pre-paint script applies the saved choice or the system setting; `.theme-toggle` in the header saves to localStorage; system changes are followed until the visitor chooses.
- **Helix:** pearl (light) / silver (dark) strands; each rung is a real A·T or G·C pair from a fixed conceptual sequence. With no chapter band every pair is in color; a project chapter concentrates color in its visible quarter and fades the rest to neutral. Scene colors come from `--scene-*` custom properties and update live on theme change. Particles blend additively on dark and normally on light.
- **Tints** are mixed in CSS (`color-mix`) from solid tokens; the generated light `-3` accent tints are too saturated for backgrounds and are unused.
- All text pairs pass WCAG AA in both themes (light tertiary 4.68:1 is the tightest); data marks ≥ 3:1.
- **Research interests as widgets (1 Dec 2026).** Four cards (variant, regulation, model, therapy) zig-zag down both sides of the helix, overlapping by half a card, each tethered to its own base. Each card's top edge and tether take its base color in order A green, C blue, G amber, T red. Stacked on phones.
- **Education and skills.** Schools use monogram badges (UTD, BV, SVU), not official crests (trademarked artwork; swap in official files only if supplied). Core tools are Simple Icons (CC0) inlined with `currentColor`, so they follow the theme; methods stay as text groups.
- **Copy rule.** No sublines that restate their heading (removed under Research, More analyses, Tools and Research experience).
- **School marks (1 Dec 2026, user request).** Official marks replace the monogram badges, shown on a white disc in both themes. Sources, from each school's Wikipedia infobox: UT Dallas "2 Color Emblem" SVG (Wikimedia Commons, CC BY-SA 4.0), Bharati Vidyapeeth logo and Sri Venkateswara University logo (English Wikipedia, non-free/fair-use files; 96px WebP crops). Used only to identify the applicant's own degrees; university trademarks remain with the institutions. Files: assets/icons/education/.
- **Mobile pass (2 Dec 2026).** ≤900px uses one consolidated layer at the end of styles.css. Header: wordmark | theme | menu, with an overlay dropdown. The helix is the hero; after the hero (`.stage-backdrop`, set in main.js) it glides to centre and fades to 14% as a backdrop. Sections use normal spacing (no 53svh offsets) and the chapter caption is hidden. Text blocks share card edges with no background strips. Touch targets ≥ 40px, text ≥ 13px. The footer is full width on the page background with a hairline.
