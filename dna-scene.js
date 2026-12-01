// Central DNA stage: a conceptual B-DNA helix floating in a layered particle field.
// Scroll moves it between chapter poses; depth layers give true perspective parallax.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Vector3, Quaternion, Matrix4, Color,
  CatmullRomCurve3, TubeGeometry, SphereGeometry, CylinderGeometry, PlaneGeometry, BufferGeometry,
  Float32BufferAttribute, Mesh, InstancedMesh, Points, MeshPhysicalMaterial, MeshBasicMaterial,
  ShaderMaterial, HemisphereLight, NormalBlending, DirectionalLight, PMREMGenerator, BackSide, AdditiveBlending,
  SRGBColorSpace, ACESFilmicToneMapping
} from "./assets/vendor/three/three.bundle.min.js";

const host = document.querySelector(".research-scene");
const canvas = document.querySelector("#dna-canvas");
const viewport = host?.querySelector(".scene-viewport");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
const compact = matchMedia("(max-width: 900px)").matches;

// Conceptual B-DNA proportions: ~10.5 base pairs per turn, strands offset to open a minor groove.
// The column is deliberately taller than the stage: it runs through the centre and dissolves at the edges.
const TURNS = 7, PAIRS = 74, RADIUS = .72, HEIGHT = 10.4, GROOVE = 2.4, BASE_TILT = -.05;
// Matches the CSS palette tokens: ice, signal, amber; base-pair tones are tints between them.
// Colors are read from CSS custom properties (--scene-*) so the helix follows the light/dark token system.
const palette = {strandA: new Color(), strandB: new Color(), neutral: new Color(), dust: new Color(), glint: new Color(), bokeh: new Color(),
  A: new Color(), T: new Color(), G: new Color(), C: new Color()};
const cssVars = {strandA: "--scene-strand-a", strandB: "--scene-strand-b", neutral: "--scene-neutral", dust: "--scene-dust",
  glint: "--scene-glint", bokeh: "--scene-bokeh", A: "--scene-a", T: "--scene-t", G: "--scene-g", C: "--scene-c"};
function readPalette() {
  const style = getComputedStyle(document.documentElement);
  for (const [key, name] of Object.entries(cssVars)) {
    const value = style.getPropertyValue(name).trim();
    if (value) palette[key].setStyle(value);
  }
  return document.documentElement.getAttribute("data-theme") === "dark";
}
let darkTheme = readPalette();

const smoothstep = (a, b, x) => {const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t);};
const damp = (current, target, rate, dt) => current + (target - current) * (1 - Math.exp(-rate * dt));
const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

let renderer;
try {
  if (!canvas || !host || !viewport) throw new Error("DNA stage unavailable");
  renderer = new WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: "high-performance"});
  renderer.setClearColor(0x04172b, 0);
  let pixelRatio = Math.min(devicePixelRatio || 1, compact ? 1.75 : 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const world = new Scene();
  const camera = new PerspectiveCamera(34, 1, .1, 60);
  camera.position.set(0, 0, 9);

  // A small procedural studio, prefiltered once, gives the clearcoat something to reflect.
  {
    const pmrem = new PMREMGenerator(renderer);
    const studio = new Scene();
    const disposables = [];
    const add = (geometry, material, setup) => {const mesh = new Mesh(geometry, material); setup(mesh); studio.add(mesh); disposables.push(geometry, material);};
    add(new SphereGeometry(20, 32, 16), new MeshBasicMaterial({color: 0x0a1726, side: BackSide}), () => {});
    add(new PlaneGeometry(10, 6), new MeshBasicMaterial({color: new Color(0xe8fbff).multiplyScalar(3.2)}), m => {m.position.set(4, 7, 8); m.lookAt(0, 0, 0);});
    add(new PlaneGeometry(4, 12), new MeshBasicMaterial({color: new Color(0x6fb4ff).multiplyScalar(2.4)}), m => {m.position.set(-10, 1, -3); m.lookAt(0, 0, 0);});
    add(new PlaneGeometry(12, 3), new MeshBasicMaterial({color: new Color(0x86e6eb).multiplyScalar(.9)}), m => {m.position.set(0, -9, 4); m.lookAt(0, 0, 0);});
    world.environment = pmrem.fromScene(studio, .04).texture;
    world.environmentIntensity = .75;
    disposables.forEach(item => item.dispose());
    pmrem.dispose();
  }
  world.add(new HemisphereLight(0xc9e7ff, 0x0f2238, .9));
  const key = new DirectionalLight(0xffffff, 2.6); key.position.set(3, 4, 5); world.add(key);
  const rim = new DirectionalLight(0x7fc4ff, 2.4); rim.position.set(-4, 1.5, -3); world.add(rim);

  // Group structure: tilt (pose tilt + scroll inertia) > spin (pose turn + slow axial drift).
  const tilt = new Group(), spin = new Group();
  tilt.add(spin); world.add(tilt);

  const position = (fraction, phase = 0) => {
    const angle = fraction * TURNS * Math.PI * 2 + phase;
    return new Vector3(Math.cos(angle) * RADIUS, (fraction - .5) * HEIGHT, Math.sin(angle) * RADIUS);
  };
  const physical = options => new MeshPhysicalMaterial({clearcoat: 1, clearcoatRoughness: .16, roughness: .3, metalness: .04, ...options});

  const strands = [];
  for (const [phase, color] of [[0, palette.strandA], [GROOVE, palette.strandB]]) {
    const curve = new CatmullRomCurve3(Array.from({length: 513}, (_, i) => position(i / 512, phase)));
    const radial = compact ? 14 : 20;
    const geometry = new TubeGeometry(curve, compact ? 900 : 1400, .066, radial, false);
    const mesh = new Mesh(geometry, physical({color: color.clone(), emissive: color.clone(), emissiveIntensity: darkTheme ? .12 : 0}));
    spin.add(mesh);
    strands.push({mesh, total: geometry.index.count, stride: radial * 6});
  }

  // Nucleotides and base-pair rungs are instanced: four draw calls for the whole ladder.
  const nucleotides = new InstancedMesh(new SphereGeometry(.112, compact ? 20 : 28, compact ? 14 : 18), physical({color: 0xffffff, clearcoat: .85, roughness: .26}), PAIRS * 2);
  const rungs = new InstancedMesh(new CylinderGeometry(.04, .04, 1, compact ? 12 : 16, 1, true), physical({color: 0xffffff, clearcoat: .45, roughness: .4}), PAIRS * 2);
  spin.add(nucleotides, rungs);
  const up = new Vector3(0, 1, 0), unit = new Vector3(1, 1, 1), matrix = new Matrix4(), scratch = new Vector3();
  const instances = {nucleotides: [], rungs: []};
  const pairs = [];
  const mixed = new Color();
  // A fixed pseudo-random sequence (conceptual, not a real locus) so the pairing pattern is stable between visits.
  const SEQUENCE = "GATTACAGCTTGACCGTAAGCTAGGCATCGTACGTTAGCCATGACGTGCAATCGGATCCTAGTCAAGCTTGCA";
  const COMPLEMENT = {A: "T", T: "A", G: "C", C: "G"};
  for (let i = 0; i < PAIRS; i++) {
    const fraction = i / (PAIRS - 1), a = position(fraction), b = position(fraction, GROOVE);
    const middle = a.clone().add(b).multiplyScalar(.5), across = b.clone().sub(a).normalize();
    const gap = across.clone().multiplyScalar(.032); // a hint of the hydrogen-bond gap between bases
    for (const point of [a, b]) instances.nucleotides.push({position: point, quaternion: new Quaternion(), scale: unit.clone()});
    for (const [start, end] of [[a, middle.clone().sub(gap)], [middle.clone().add(gap), b]]) {
      const length = start.distanceTo(end);
      instances.rungs.push({position: start.clone().add(end).multiplyScalar(.5), quaternion: new Quaternion().setFromUnitVectors(up, end.clone().sub(start).normalize()), scale: new Vector3(1, length, 1)});
    }
    const letter = SEQUENCE[i % SEQUENCE.length];
    pairs.push({fraction, weight: 0, target: 0, left: palette[letter], right: palette[COMPLEMENT[letter]]});
  }
  function writeMatrices(progress) {
    for (const [mesh, list, perPair] of [[nucleotides, instances.nucleotides, 2], [rungs, instances.rungs, 2]]) {
      list.forEach((item, index) => {
        const fraction = pairs[Math.floor(index / perPair)].fraction;
        const grow = progress >= 1 ? 1 : easeOutCubic(smoothstep(fraction - .035, fraction + .01, progress));
        scratch.copy(item.scale).multiplyScalar(Math.max(grow, .0001));
        mesh.setMatrixAt(index, matrix.compose(item.position, item.quaternion, scratch));
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
  function writeColors() {
    pairs.forEach((pair, i) => {
      // Bases carry color only where the current chapter focuses; elsewhere they fade to the neutral.
      nucleotides.setColorAt(i * 2, palette.strandA);
      nucleotides.setColorAt(i * 2 + 1, palette.strandB);
      rungs.setColorAt(i * 2, mixed.lerpColors(palette.neutral, pair.left, pair.weight));
      rungs.setColorAt(i * 2 + 1, mixed.lerpColors(palette.neutral, pair.right, pair.weight));
    });
    nucleotides.instanceColor.needsUpdate = rungs.instanceColor.needsUpdate = true;
  }

  // Three particle depths. Real z positions make scroll and pointer movement produce true parallax.
  const particleVertex = /* glsl */ `
    attribute float aSize; attribute float aPhase; attribute float aSpeed;
    uniform float uTime; uniform float uScroll; uniform float uDepth; uniform float uPixelRatio; uniform float uSpan; uniform float uReveal;
    varying float vAlpha;
    void main() {
      vec3 p = position;
      p.y = mod(p.y + uTime * aSpeed + uScroll * uDepth + uSpan * .5, uSpan) - uSpan * .5;
      p.x += sin(uTime * aSpeed * 3.1 + aPhase) * .16;
      vec4 mv = modelViewMatrix * vec4(p, 1.);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = aSize * uPixelRatio * (7. / max(-mv.z, .5));
      float edge = 1. - smoothstep(uSpan * .32, uSpan * .5, abs(p.y));
      vAlpha = edge * (.6 + .4 * sin(uTime * .8 + aPhase)) * uReveal;
    }`;
  const particleFragment = /* glsl */ `
    uniform vec3 uColor; uniform float uOpacity; uniform float uCore;
    varying float vAlpha;
    void main() {
      float d = length(gl_PointCoord - .5) * 2.;
      float a = (1. - smoothstep(uCore, 1., d)) * vAlpha * uOpacity;
      if (a < .002) discard;
      gl_FragColor = vec4(uColor, a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  const layers = [];
  function particleLayer({count, x, z, span, size, speed, color, opacity, core, depth, kind}) {
    const random = (min, max) => min + Math.random() * (max - min);
    const data = {position: [], aSize: [], aPhase: [], aSpeed: []};
    for (let i = 0; i < count; i++) {
      data.position.push(random(-x, x), random(-span / 2, span / 2), random(z[0], z[1]));
      data.aSize.push(random(size[0], size[1])); data.aPhase.push(random(0, Math.PI * 2)); data.aSpeed.push(random(speed[0], speed[1]));
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(data.position, 3));
    for (const name of ["aSize", "aPhase", "aSpeed"]) geometry.setAttribute(name, new Float32BufferAttribute(data[name], 1));
    const material = new ShaderMaterial({
      vertexShader: particleVertex, fragmentShader: particleFragment, transparent: true, depthWrite: false, blending: AdditiveBlending,
      uniforms: {uTime: {value: 0}, uScroll: {value: 0}, uDepth: {value: depth}, uPixelRatio: {value: pixelRatio}, uSpan: {value: span}, uReveal: {value: 0},
        uColor: {value: new Color(color)}, uOpacity: {value: opacity}, uCore: {value: core}}
    });
    const points = new Points(geometry, material);
    points.frustumCulled = false; // positions wrap in the shader
    material.userData = {kind, opacity};
    world.add(points); layers.push(material);
  }
  particleLayer({count: compact ? 240 : 560, x: 10, z: [-14, -3], span: 13, size: [1.1, 3], speed: [.03, .09], color: 0xffffff, opacity: .55, core: 0, depth: .45, kind: "dust"});
  particleLayer({count: compact ? 36 : 70, x: 3.4, z: [-2.4, 1.6], span: 8, size: [2.4, 5], speed: [.05, .14], color: 0xffffff, opacity: .8, core: .15, depth: 1.1, kind: "glint"});
  particleLayer({count: compact ? 6 : 12, x: 4.6, z: [3, 5.4], span: 10, size: [26, 64], speed: [.04, .1], color: 0xffffff, opacity: .08, core: .55, depth: 2.6, kind: "bokeh"});

  const LIGHT_OPACITY = {dust: .32, glint: .45, bokeh: .1};
  function applyTheme() {
    darkTheme = readPalette();
    strands.forEach((strand, index) => {
      const color = index ? palette.strandB : palette.strandA;
      strand.mesh.material.color.copy(color);
      strand.mesh.material.emissive.copy(color);
      strand.mesh.material.emissiveIntensity = darkTheme ? .12 : 0;
    });
    renderer.toneMappingExposure = darkTheme ? 1.08 : .98;
    for (const material of layers) {
      const {kind, opacity} = material.userData;
      material.uniforms.uColor.value.copy(palette[kind]);
      material.uniforms.uOpacity.value = darkTheme ? opacity : LIGHT_OPACITY[kind];
      material.blending = darkTheme ? AdditiveBlending : NormalBlending;
      material.needsUpdate = true;
    }
  }
  applyTheme();

  // Chapters. Each pose: [axial turn, tilt x, tilt z, vertical offset, scale].
  const journey = document.querySelector("#research-journey");
  const content = journey.querySelector(".journey-content");
  const copy = host.querySelector(".chapter-copy");
  const title = host.querySelector(".chapter-title");
  const summary = host.querySelector(".chapter-summary");
  const links = [...host.querySelectorAll(".chapter-links a")];
  const chapters = [
    {id: "research-intro", title: "A question about folding", summary: "Distant variants, chromatin contacts and gene expression.", band: null, pose: [.3, .06, 0, 0, 1]},
    {id: "hic", title: "Contacts and expression", summary: "Xuan Lab · Hi-C-supported distal variants in brain cortex", band: 0, pose: [1.6, -.08, .04, 0, 1.04]},
    {id: "spatial", title: "Reading tissue architecture", summary: "Breast cancer Visium · how stable are the domains?", band: 1, pose: [3.1, .08, -.04, 0, 1.02]},
    {id: "tinyvariant", title: "Questioning the model", summary: "ClinVar · a simpler baseline sets the bar", band: 2, pose: [4.6, -.07, .04, 0, 1.04]},
    {id: "openvax", title: "From tumor to candidates", summary: "Neoantigen prioritization in Nextflow", band: 3, pose: [6.1, .08, -.03, 0, 1.02]},
    {id: "experience", title: "From bench to sequence", summary: "Laboratory training behind the computational work.", band: null, pose: [6.6, 0, -.03, 0, 1]},
    {id: "about", title: "The person behind the work", summary: "Bench training, statistical genetics, open questions.", band: null, pose: [7.3, .05, .03, 0, 1]},
    {id: "contact", title: "Start a conversation", summary: "A lab, a dataset or a regulatory question.", band: null, pose: [8.1, 0, -.04, 0, .98]}
  ];

  const state = {
    pose: [...chapters[0].pose], target: [...chapters[0].pose], drift: 0, time: 0, inertia: 0,
    scroll: scrollY, previousScroll: scrollY, pointer: {x: 0, y: 0}, pointerTarget: {x: 0, y: 0},
    intro: reduce.matches ? 1 : 0, introStart: 0, colorsDirty: true, activity: 1, lastActive: 0
  };
  let visibleBand = [.3, .7]; // fraction of the column on screen, set by fit()
  let anchors = [], activeId = "", visible = true, frame = 0, lastTime = 0, swapTimer = 0;
  const frameTimes = [];
  // Ambient motion (drift, particles) follows the visitor: it runs while they scroll or move the pointer and
  // settles a few seconds after they stop. That meets WCAG 2.2.2 without an on-screen pause control.
  const AWAKE_MS = 3500;
  const moving = () => !reduce.matches;
  const wake = () => {state.lastActive = performance.now(); requestFrame();};

  function selectChapter(chapter) {
    if (activeId === chapter.id) return;
    document.getElementById(activeId)?.classList.remove("chapter-active");
    activeId = chapter.id; host.dataset.chapter = activeId;
    document.getElementById(activeId)?.classList.add("chapter-active");
    links.forEach(link => link.getAttribute("href") === "#" + activeId ? link.setAttribute("aria-current", "location") : link.removeAttribute("aria-current"));
    const swap = () => {title.textContent = chapter.title; summary.textContent = chapter.summary; copy.classList.remove("is-swapping");};
    clearTimeout(swapTimer);
    if (reduce.matches || !title.textContent) swap(); else {copy.classList.add("is-swapping"); swapTimer = setTimeout(swap, 170);}
    applyBand(chapter);
  }
  // Each project lights one quarter of the part of the column that is actually visible.
  function applyBand(chapter) {
    const [low, high] = visibleBand, quarter = (high - low) / 4, soft = quarter * .18;
    const band = chapter.band === null ? null : [high - quarter * (chapter.band + 1), high - quarter * chapter.band];
    pairs.forEach(pair => {
      pair.target = band ? smoothstep(band[0] - soft, band[0] + soft, pair.fraction) * (1 - smoothstep(band[1] - soft, band[1] + soft, pair.fraction)) : 1;
    });
  }
  function readAnchors() {
    anchors = chapters.map(chapter => {
      const rect = document.getElementById(chapter.id).getBoundingClientRect();
      const offset = innerWidth <= 900 && chapter.id !== "research-intro" ? innerHeight * .5 : Math.min(rect.height * .1, 100);
      return {...chapter, top: scrollY + rect.top + offset};
    }).sort((a, b) => a.top - b.top);
    requestFrame();
  }
  function readTarget() {
    if (!anchors.length) return;
    const cursor = scrollY + innerHeight * (innerWidth <= 900 ? .65 : .42);
    let before = anchors[0], after = anchors[0], amount = 0;
    if (cursor >= anchors.at(-1).top) before = after = anchors.at(-1);
    else for (let i = 0; i < anchors.length - 1; i++) {
      if (cursor >= anchors[i].top && cursor < anchors[i + 1].top) {before = anchors[i]; after = anchors[i + 1]; amount = (cursor - before.top) / (after.top - before.top); break;}
    }
    // Hold briefly at each chapter, then travel through most of the interval; damping adds inertia on top.
    const eased = smoothstep(0, 1, (amount - .3) / .7);
    state.target = before.pose.map((value, i) => value + (after.pose[i] - value) * eased);
    selectChapter(before);
  }

  function step(dt, now) {
    readTarget();
    const animate = moving();
    if (state.intro < 1) {
      if (!state.introStart) state.introStart = now;
      state.intro = reduce.matches ? 1 : Math.min(1, (now - state.introStart) / 2000);
      // Zip upward from the bottom of the visible column; the off-screen tail below is already formed.
      const start = Math.max(0, visibleBand[0] - .08);
      const drawn = state.intro >= 1 ? 1 : start + (1 - start) * easeOutCubic(state.intro);
      strands.forEach(strand => strand.mesh.geometry.setDrawRange(0, state.intro >= 1 ? Infinity : Math.floor(strand.total * drawn / strand.stride) * strand.stride));
      writeMatrices(drawn);
    }
    if (reduce.matches) state.pose = [...chapters[0].pose];
    else state.pose = state.pose.map((value, i) => damp(value, state.target[i], 3.6, dt));
    if (!state.lastActive) state.lastActive = now;
    const awake = animate && (now - state.lastActive < AWAKE_MS || state.intro < 1);
    state.activity = damp(state.activity, awake ? 1 : 0, awake ? 3 : 1.1, dt);
    if (state.activity < .002 && !awake) state.activity = 0;
    const previous = state.scroll;
    state.scroll = reduce.matches ? 0 : damp(state.scroll, scrollY, 7, dt);
    const velocity = dt > 0 ? (state.scroll - previous) / dt / Math.max(innerHeight, 1) : 0;
    state.inertia = damp(state.inertia, animate ? Math.max(-.05, Math.min(.05, -velocity * .035)) : 0, 4.5, dt);
    if (animate) {state.drift += dt * .085 * state.activity; state.time += dt * state.activity;}
    const pointerOn = animate && finePointer.matches;
    state.pointer.x = damp(state.pointer.x, pointerOn ? state.pointerTarget.x : 0, 2.6, dt);
    state.pointer.y = damp(state.pointer.y, pointerOn ? state.pointerTarget.y : 0, 2.6, dt);
    let colorChange = state.colorsDirty;
    pairs.forEach(pair => {
      let next = reduce.matches ? pair.target : damp(pair.weight, pair.target, 5.5, dt);
      if (Math.abs(next - pair.target) <= .0005) next = pair.target; // snap the tail so the loop can sleep
      if (next !== pair.weight) colorChange = true;
      pair.weight = next;
    });
    if (colorChange) {writeColors(); state.colorsDirty = false;}

    const [turn, tiltX, tiltZ, offset, scale] = state.pose;
    spin.rotation.y = turn + state.drift;
    tilt.rotation.set(tiltX, 0, BASE_TILT + tiltZ + state.inertia);
    tilt.position.y = offset;
    tilt.scale.setScalar(scale);
    camera.position.x = state.pointer.x * .42;
    camera.position.y = state.pointer.y * .26;
    camera.lookAt(0, 0, 0);
    const reveal = easeOutCubic(Math.min(1, state.intro * 1.4));
    for (const material of layers) {
      material.uniforms.uTime.value = state.time;
      material.uniforms.uScroll.value = state.scroll / Math.max(innerHeight, 1);
      material.uniforms.uReveal.value = reveal;
    }
    document.documentElement.style.setProperty("--scene-px", state.pointer.x.toFixed(4));
    document.documentElement.style.setProperty("--scene-py", state.pointer.y.toFixed(4));
    document.documentElement.style.setProperty("--scene-turn", (state.drift + turn).toFixed(4));
  }
  const pointerSettled = () => {
    const on = moving() && finePointer.matches;
    return Math.abs(state.pointer.x - (on ? state.pointerTarget.x : 0)) + Math.abs(state.pointer.y - (on ? state.pointerTarget.y : 0)) < 1e-4;
  };
  const settled = () => state.intro >= 1 && pairs.every(pair => pair.weight === pair.target)
    && state.activity === 0
    && state.pose.every((value, i) => reduce.matches || Math.abs(value - state.target[i]) < 1e-4)
    && Math.abs(state.inertia) < 1e-4 && pointerSettled()
    && (reduce.matches || Math.abs(state.scroll - scrollY) < .5);

  function requestFrame() {if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);}
  function stop() {cancelAnimationFrame(frame); frame = 0; lastTime = 0;}

  // Tethers: thin lines that attach each reading panel, and each experience entry, to the nearest front-facing base
  // on the helix. Brightness follows distance from the middle of the screen, so only one or two read as "lit".
  const SVG = "http://www.w3.org/2000/svg";
  const tetherLayer = document.createElementNS(SVG, "svg");
  tetherLayer.setAttribute("class", "tethers");
  tetherLayer.setAttribute("aria-hidden", "true");
  host.appendChild(tetherLayer);
  const tethers = [...document.querySelectorAll(".journey-content .project-copy, .journey-content .interest-card, .journey-content .timeline article")].map(element => {
    const group = document.createElementNS(SVG, "g");
    const path = document.createElementNS(SVG, "path");
    const port = document.createElementNS(SVG, "circle");
    const node = document.createElementNS(SVG, "circle");
    port.setAttribute("r", "3"); port.setAttribute("class", "tether-port");
    node.setAttribute("r", "4.5"); node.setAttribute("class", "tether-node");
    const halo = document.createElementNS(SVG, "circle");
    halo.setAttribute("r", "10"); halo.setAttribute("class", "tether-halo");
    path.setAttribute("class", "tether-line");
    group.append(path, port, halo, node);
    const isTimeline = element.matches(".timeline article");
    let label = null;
    if (isTimeline) {
      const year = (element.querySelector(".mono")?.textContent.match(/\d{4}/) || [""])[0];
      label = document.createElementNS(SVG, "text");
      label.setAttribute("class", "tether-label");
      label.textContent = year;
      group.append(label);
    }
    group.classList.toggle("is-amber", !!element.closest(".project-hic"));
    // Interest cards tether in their own base color (A, C, G, T).
    const tone = ["variant", "regulation", "model", "disease"].find(key => element.classList.contains("path-" + key));
    if (tone) group.dataset.tone = tone;
    group.style.opacity = "0";
    tetherLayer.append(group);
    const isProject = element.matches(".project-copy");
    return {element, group, path, port, node, halo, label, isProject, anchorOffset: isTimeline ? 30 : isProject ? 150 : 46};
  });
  const projected = instances.nucleotides.map(() => ({x: 0, y: 0, front: false}));
  const basePoint = new Vector3(), view = new Vector3();
  const tetherOn = () => innerWidth > 900 && state.intro > .85;
  // Read phase: element geometry only, before anything this frame writes styles.
  function measureTethers() {
    if (!tetherOn()) return null;
    return {host: host.getBoundingClientRect(), stage: viewport.getBoundingClientRect(), rects: tethers.map(t => t.element.getBoundingClientRect())};
  }
  // Write phase: project bases with this frame's matrices, then route each tether.
  function drawTethers(measure) {
    tetherLayer.style.display = measure ? "" : "none";
    if (!measure) return;
    const {host: frameRect, stage, rects} = measure;
    instances.nucleotides.forEach((item, i) => {
      basePoint.copy(item.position).applyMatrix4(spin.matrixWorld);
      view.copy(basePoint).applyMatrix4(camera.matrixWorldInverse);
      basePoint.project(camera);
      const point = projected[i];
      point.x = stage.left - frameRect.left + (basePoint.x + 1) / 2 * stage.width;
      point.y = stage.top - frameRect.top + (1 - basePoint.y) / 2 * stage.height;
      point.front = view.z > -camera.position.z; // nearer than the helix axis
    });
    const centerX = stage.left - frameRect.left + stage.width / 2;
    const top = stage.top - frameRect.top + stage.height * .1, bottom = stage.top - frameRect.top + stage.height * .8;
    tethers.forEach((tether, index) => {
      const rect = rects[index];
      const left = rect.left + rect.width / 2 < innerWidth / 2;
      const edgeX = (left ? rect.right : rect.left) - frameRect.left;
      const anchorY = rect.top - frameRect.top + Math.min(tether.anchorOffset, rect.height / 2);
      if (!rect.height || anchorY < top || anchorY > bottom) {tether.group.style.opacity = "0"; return;}
      // A project panel attaches inside its own highlighted quarter of the helix when that quarter is lit.
      const ownBand = tether.isProject && tether.element.closest(".chapter-active") && pairs.some(pair => pair.weight > .5);
      let best = null, bestCost = Infinity;
      for (let i = 0; i < projected.length; i++) {
        const point = projected[i];
        if (left ? point.x > centerX + 4 : point.x < centerX - 4) continue;
        if (ownBand && pairs[Math.floor(i / 2)].weight < .5) continue;
        const cost = Math.abs(point.y - anchorY) + Math.abs(point.x - edgeX) * .3 + (point.front ? 0 : 48);
        if (cost < bestCost) {bestCost = cost; best = point;}
      }
      if (!best) {tether.group.style.opacity = "0"; return;}
      const reach = best.x - edgeX;
      tether.path.setAttribute("d", `M${edgeX.toFixed(1)},${anchorY.toFixed(1)} C${(edgeX + reach * .55).toFixed(1)},${anchorY.toFixed(1)} ${(best.x - reach * .3).toFixed(1)},${best.y.toFixed(1)} ${best.x.toFixed(1)},${best.y.toFixed(1)}`);
      tether.port.setAttribute("cx", edgeX.toFixed(1)); tether.port.setAttribute("cy", anchorY.toFixed(1));
      tether.node.setAttribute("cx", best.x.toFixed(1)); tether.node.setAttribute("cy", best.y.toFixed(1));
      tether.halo.setAttribute("cx", best.x.toFixed(1)); tether.halo.setAttribute("cy", best.y.toFixed(1));
      if (tether.label) {
        tether.label.setAttribute("x", (edgeX + (left ? 12 : -12)).toFixed(1));
        tether.label.setAttribute("y", (anchorY - 9).toFixed(1));
        tether.label.setAttribute("text-anchor", left ? "start" : "end");
      }
      const distance = Math.min(1, Math.abs(anchorY + frameRect.top - innerHeight * .45) / (innerHeight * .48));
      const weight = smoothstep(0, 1, 1 - distance);
      tether.group.style.opacity = (.12 + .88 * weight).toFixed(3);
    });
  }

  function tick(now) {
    frame = 0;
    const dt = lastTime ? Math.min((now - lastTime) / 1000, .05) : 1 / 60;
    lastTime = now;
    const measure = measureTethers();
    step(dt, now);
    renderer.render(world, camera);
    drawTethers(measure);
    adapt(dt);
    if (!settled()) requestFrame(); else lastTime = 0;
  }
  // If a device can't hold ~40fps, step the pixel ratio down once or twice rather than stutter.
  function adapt(dt) {
    frameTimes.push(dt);
    if (frameTimes.length < 90) return;
    const average = frameTimes.reduce((sum, value) => sum + value, 0) / frameTimes.length;
    frameTimes.length = 0;
    if (average > 1 / 40 && pixelRatio > 1) {
      pixelRatio = Math.max(1, pixelRatio - .5);
      renderer.setPixelRatio(pixelRatio);
      layers.forEach(material => {material.uniforms.uPixelRatio.value = pixelRatio;});
      fit();
    }
  }

  // Size the column by width so it fills the centre of the layout; its length runs past the stage edges.
  let fittedDistance = 9;
  function fit() {
    const rect = viewport.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    const tangent = Math.tan(camera.fov * Math.PI / 360);
    const wide = innerWidth > 900;
    const target = wide ? Math.min(470, Math.max(280, rect.width * .24)) : Math.min(rect.width * .56, rect.height * .5);
    const diameter = (RADIUS + .13) * 2 * 1.06; // widest pose scale
    fittedDistance = diameter * rect.width / (target * 2 * tangent * camera.aspect);
    camera.position.z = fittedDistance;
    camera.updateProjectionMatrix();
    const halfVisible = fittedDistance * tangent / HEIGHT;      // half the stage height, as a fraction of the column
    const half = Math.min(.46, halfVisible * (wide ? .74 : .7)); // keep highlights clear of the faded edges
    visibleBand = [.5 - half, .5 + half];
    const current = chapters.find(chapter => chapter.id === activeId);
    if (current) applyBand(current);
    readAnchors();
  }

  addEventListener("scroll", wake, {passive: true});
  // Recolor live when the theme toggle (or the system setting) changes data-theme.
  new MutationObserver(() => {applyTheme(); state.colorsDirty = true; wake();}).observe(document.documentElement, {attributes: true, attributeFilter: ["data-theme"]});
  addEventListener("resize", fit);
  addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") return;
    state.pointerTarget.x = event.clientX / innerWidth * 2 - 1;
    state.pointerTarget.y = -(event.clientY / innerHeight * 2 - 1);
    wake();
  }, {passive: true});
  document.addEventListener("pointerleave", () => {state.pointerTarget.x = state.pointerTarget.y = 0; wake();});
  addEventListener("touchstart", wake, {passive: true});
  document.addEventListener("visibilitychange", () => document.hidden ? stop() : requestFrame());
  reduce.addEventListener("change", () => {
    if (reduce.matches) {state.intro = 1; strands.forEach(s => s.mesh.geometry.setDrawRange(0, Infinity)); writeMatrices(1);}
    requestFrame();
  });
  document.querySelectorAll("details").forEach(detail => detail.addEventListener("toggle", readAnchors));
  if ("ResizeObserver" in window) {new ResizeObserver(fit).observe(viewport); new ResizeObserver(readAnchors).observe(content);}
  if ("IntersectionObserver" in window) new IntersectionObserver(entries => {visible = entries[0].isIntersecting; visible ? requestFrame() : stop();}, {threshold: .01}).observe(viewport);
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault(); stop();
    host.classList.remove("dna-ready"); host.dataset.dnaUnavailable = "true";
  });

  if (["localhost", "127.0.0.1"].includes(location.hostname)) Object.assign(window, {__renderer__: renderer, __scene__: world, __camera__: camera});
  writeMatrices(state.intro);
  if (state.intro >= 1) strands.forEach(s => s.mesh.geometry.setDrawRange(0, Infinity));
  host.classList.add("dna-ready", "scene-ready");
  host.dataset.activeScene = "dna";
  document.documentElement.classList.add("has-dna-journey");
  fit();
} catch (error) {
  console.warn("DNA scene unavailable; showing the static illustration.", error);
  renderer?.dispose();
  host?.classList.remove("dna-ready", "scene-ready");
  if (host) host.dataset.dnaUnavailable = "true";
}
