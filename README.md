# Pranava Upparlapalli · research portfolio

Static portfolio for PhD applications in computational and functional genomics, served by GitHub Pages at
https://bit-2310.github.io/portfolio/ . No build step or dependencies.

## Preview

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Then open http://127.0.0.1:8765/ .

## Structure

- `index.html`: content, project evidence, metadata and the Academic CV link.
- `styles.css`: layout, panels, both themes and print rules. Colors come from the token files below.
- `assets/tokens/primitives.css`, `semantics.css`: the "Chromatogram" color system (OKLCH, Radix 12-step, Light + Dark),
  generated with UI Color Palette. Regenerate these rather than editing colors by hand.
- `main.js`: mobile menu, theme toggle (system preference until the visitor chooses), chart controls and reveals.
- `dna-scene.js`: the central Three.js helix, particle parallax, chapter focus and the tethers that link panels to bases.
  Motion settles when idle, honors reduced motion, and falls back to a static SVG without WebGL.
- `assets/vendor/three/`: locally bundled Three.js (MIT); no runtime CDN.
- `assets/`: Academic CV, portrait, evidence data, repository figures, school marks, icons and self-hosted fonts.
- `404.html`, `robots.txt`, `sitemap.xml`, `_config.yml`: GitHub Pages setup. `_config.yml` keeps working notes off the site.

`DESIGN.md` and `PRODUCT.md` record the design system, content decisions and their reasons.
