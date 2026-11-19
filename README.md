# Pranava Upparlapalli — portfolio

Static bioinformatics and scientific software portfolio for GitHub Pages.

## Preview
From this directory, run `python -m http.server 8765 --bind 127.0.0.1`, then open http://127.0.0.1:8765/ . No build or package installation is required.

## Maintain
- `index.html`: content, project evidence links, metadata, and current CV downloads.
- `styles.css`: responsive layout, typography, accessibility states, and print rules.
- `main.js`: progressively enhanced mobile navigation and engineering/research project ordering. All projects remain readable without JavaScript.
- `dna-scene.js`: scroll-linked WebGL DNA chapter guide, a full-viewport central stage, chapter highlights, and pause/reduced-motion handling.
- `assets/vendor/three/`: locally bundled Three.js and its MIT license; no runtime CDN dependency.
- `analytics.js`: existing GA4 integration; localhost and file previews do not send events.
- `assets/`: portrait, evidence, icons, downloadable documents, and locally hosted OFL fonts. The page does not load the legacy WebGL scene or old project illustrations.
- `404.html`, `robots.txt`, `sitemap.xml`: GitHub Pages and search metadata.

The three linked CV PDFs reflect the September 26, 2026 source collection. When replacing them, retain the public filenames to preserve existing links. `OVERHAUL_NOTES.md` records historical work; `REVAMP_NOTES.md` describes the October 22–23 redesign and current verification. `PRODUCT.md`, `PORTFOLIO_STRATEGY.md`, and `DESIGN.md` preserve product facts, positioning, and the design system.

Production address: https://bit-2310.github.io/portfolio/ . Publishing requires deploying these changes through the existing repository's GitHub Pages setup.

The current experience is central 3D scrollytelling: a large DNA model occupies the center while project methods and evidence appear on opposite sides. It holds poses at each real content chapter and highlights a corresponding region. On compact screens, the upper-half model introduces each stop and readable panels scroll below/over it. The highlight is a navigation metaphor, not experimental genomic annotation. Run `node .impeccable/runtime-checks.mjs` for default/no-script/reduced-motion checks and `node .impeccable/scroll-checks.mjs` for chapter, plateau, reorder, and responsive checks. Both start temporary isolated local servers and save ignored captures under `.impeccable/review/`.
