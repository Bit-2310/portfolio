/**
 * 3D Knowledge Graph - Stable Production Build
 * Fixes: Syntax errors, Link mismatches, and Asset paths.
 * Features: HUD Card, Hover Particles, Mobile Optimization.
 */

document.addEventListener('DOMContentLoaded', () => {
  const avatarTrigger = document.querySelector('.pc-avatar');
  let isActive = false;
  let graphInstance = null;
  let librariesLoaded = false;
  let highlightNodes = new Set();
  let highlightLinks = new Set();
  let hoverNode = null;

  // 1. LIBRARIES (CDN URLs)
  const LIBS = {
    three: 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.min.js', 
    forceGraph: 'https://unpkg.com/3d-force-graph@1.73.0/dist/3d-force-graph.min.js',
    spriteText: 'https://unpkg.com/three-spritetext@1.8.1/dist/three-spritetext.min.js'
  };

  // 2. DATA (Strictly audited against your file tree)
  const graphData = {
    nodes: [
      // --- ROOT ---
      { 
        id: 'Pranava', 
        group: 0, 
        size: 45, 
        type: "Scientist", 
        desc: "Bioinformatics Scientist. Building reproducible pipelines & interpreting genomic data.", 
        img: "assets/icons/profile.webp" 
      },
      
      // --- CATEGORIES ---
      { id: 'Skills', group: 1, size: 18, type: "Category", desc: "Technical Stack" },
      { id: 'Projects', group: 1, size: 18, type: "Category", desc: "Research & Dev" },
      { id: 'History', group: 1, size: 18, type: "Category", desc: "Education & Experience" },

      // --- SKILLS ---
      { id: 'Python', group: 2, size: 12, type: "Language", desc: "BioPython, Pandas, Scikit-learn", img: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg" },
      { id: 'R', group: 2, size: 12, type: "Language", desc: "Bioconductor, Seurat, Tidyverse", img: "assets/icons/r_logos.webp" },
      { id: 'Nextflow', group: 2, size: 14, type: "Workflow", desc: "Pipeline Orchestration (DSL2)", img: "assets/icons/pipeline.webp" },
      { id: 'Docker', group: 2, size: 10, type: "Tool", desc: "Containerization", img: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg" },
      { id: 'AWS', group: 2, size: 10, type: "Cloud", desc: "EC2, S3, Batch", img: "assets/education/aws_training_cloud101.webp" },
      { id: 'RNA-Seq', group: 2, size: 11, type: "Genomics", desc: "Transcriptomic Analysis", img: "assets/icons/NGS.webp" },
      { id: 'scRNA-Seq', group: 2, size: 11, type: "Genomics", desc: "Single-Cell Clustering", img: "assets/icons/NGS.webp" },
      { id: 'PyTorch', group: 2, size: 10, type: "ML/AI", desc: "Deep Learning Models", img: "assets/icons/ML.webp" },
      { id: 'Bioinformatics', group: 2, size: 10, type: "Core", desc: "Variant Calling & Stats", img: "assets/icons/chromosome.webp" },

      // --- PROJECTS ---
      { id: 'CRC-TME', group: 3, size: 16, type: "Pipeline", desc: "Dissecting Tumor Heterogeneity. Integrated 63k+ single-cell transcriptomes.", img: "assets/project_img/crc-tme.webp", url: "https://github.com/Bit-2310/colorectal-singlecell-rnaseq-pipeline" },
      { id: 'Yeast-Stress', group: 3, size: 14, type: "Pipeline", desc: "Transcriptional Adaptation. Automated Nextflow pipeline for stress response.", img: "assets/project_img/yeast-stress.webp", url: "https://github.com/Bit-2310/yeast-oxidative-stress-analysis" },
      { id: 'Cancer-RNA', group: 3, size: 14, type: "Pipeline", desc: "Pan-Cancer Molecular Subtyping. Standardized workflow for survival analysis.", img: "assets/project_img/cancer-rnaseq.webp", url: "https://github.com/Bit-2310/cancer-rna-seq-analysis" },
      { id: 'Gleason-AI', group: 3, size: 14, type: "ML Model", desc: "AI-Assisted Histological Grading. ResNet-50 classifier (90% acc).", img: "assets/project_img/gleason.webp", url: "https://github.com/Bit-2310/Gleason_Classifier" },
      { id: 'TinyVariant', group: 3, size: 12, type: "ML Model", desc: "Predicting Pathogenicity. Experimental transformer model for VUS.", img: "assets/project_img/tinyvariant.webp", url: "https://github.com/Bit-2310/TinyVariant" },
      { id: 'SeqMorph', group: 3, size: 12, type: "Tool", desc: "Variant Simulation Tool. CLI for generating synthetic mutations.", img: "assets/project_img/seqmorph.webp", url: "https://github.com/Bit-2310/SeqMorph" },
      { id: 'CORE-seq', group: 3, size: 10, type: "Tool", desc: "Genomic Compression Library. High-performance Python library.", img: "assets/project_img/coreseq.webp", url: "https://github.com/Bit-2310/CORE-seq" },
      { id: 'Antimicrobial', group: 3, size: 10, type: "Research", desc: "Bioactive Compound Isolation. Validated efficacy of Biancaea sappan.", img: "assets/project_img/antimicrobial.webp" },
      { id: 'Nociception', group: 3, size: 10, type: "Research", desc: "Microbiome-Gut-Brain Axis. Collaboration with Palmer & Sadler Labs (UTD).", img: "assets/project_img/nociception.webp" },

      // --- EXPERIENCE & EDUCATION ---
      { id: 'Dr. Xuan Lab', group: 4, size: 13, type: "Work", desc: "Graduate Researcher (Genomics)", img: "assets/icons/study.webp" },
      { id: 'UT Dallas', group: 4, size: 12, type: "Education", desc: "MS Bioinformatics", img: "assets/education/utd.webp" },
      { id: 'BVDU', group: 4, size: 10, type: "Education", desc: "Adv. Diploma", img: "assets/education/bvdu.webp" },
      { id: 'Sree Vidyanikethan', group: 4, size: 10, type: "Education", desc: "BSc Microbiology", img: "assets/education/svdc.webp" },

      // --- CONTACT ---
      { id: 'Connect', group: 5, size: 18, type: "Contact", desc: "Get in Touch" },
      { id: 'LinkedIn', group: 5, size: 12, type: "Social", desc: "Connect Professionally", img: "assets/icons/linkedin.webp", url: "https://linkedin.com/in/pranava-u" },
      { id: 'GitHub', group: 5, size: 12, type: "Code", desc: "View Repositories", img: "assets/icons/github.webp", url: "https://github.com/Bit-2310" },
      { id: 'Email', group: 5, size: 12, type: "Message", desc: "pxu.bioinfo@gmail.com", img: "assets/icons/email.webp", url: "mailto:pxu.bioinfo@gmail.com" }
    ],
    links: [
      // 1. Hubs
      { source: 'Pranava', target: 'Skills' }, { source: 'Pranava', target: 'Projects' }, { source: 'Pranava', target: 'History' }, { source: 'Pranava', target: 'Connect' },
      
      // 2. Contact
      { source: 'Connect', target: 'LinkedIn' }, { source: 'Connect', target: 'GitHub' }, { source: 'Connect', target: 'Email' },
      
      // 3. Skills
      { source: 'Skills', target: 'Python' }, { source: 'Skills', target: 'R' }, { source: 'Skills', target: 'Nextflow' }, { source: 'Skills', target: 'Docker' }, 
      { source: 'Skills', target: 'AWS' }, { source: 'Skills', target: 'RNA-Seq' }, { source: 'Skills', target: 'scRNA-Seq' }, { source: 'Skills', target: 'PyTorch' }, { source: 'Skills', target: 'Bioinformatics' },
      
      // 4. Projects & Context
      { source: 'Projects', target: 'CRC-TME' }, { source: 'CRC-TME', target: 'scRNA-Seq' }, { source: 'CRC-TME', target: 'Python' },
      { source: 'Projects', target: 'Yeast-Stress' }, { source: 'Yeast-Stress', target: 'Nextflow' }, { source: 'Yeast-Stress', target: 'Docker' }, { source: 'Yeast-Stress', target: 'RNA-Seq' },
      { source: 'Projects', target: 'Cancer-RNA' }, { source: 'Cancer-RNA', target: 'R' }, { source: 'Cancer-RNA', target: 'Bioinformatics' },
      { source: 'Projects', target: 'Gleason-AI' }, { source: 'Gleason-AI', target: 'PyTorch' }, { source: 'Gleason-AI', target: 'Python' },
      { source: 'Projects', target: 'TinyVariant' }, { source: 'TinyVariant', target: 'PyTorch' },
      { source: 'Projects', target: 'SeqMorph' }, { source: 'SeqMorph', target: 'Python' }, { source: 'SeqMorph', target: 'Bioinformatics' },
      { source: 'Projects', target: 'CORE-seq' }, { source: 'CORE-seq', target: 'Python' },
      { source: 'Projects', target: 'Antimicrobial' }, 
      { source: 'Projects', target: 'Nociception' },
      
      // 5. History
      { source: 'History', target: 'UT Dallas' }, { source: 'History', target: 'Dr. Xuan Lab' }, { source: 'History', target: 'BVDU' }, { source: 'History', target: 'Sree Vidyanikethan' },
      { source: 'Dr. Xuan Lab', target: 'Bioinformatics' }, { source: 'Dr. Xuan Lab', target: 'Python' },
      { source: 'Antimicrobial', target: 'Sree Vidyanikethan' },
      
      // 6. Nociception -> UTD
      { source: 'Nociception', target: 'UT Dallas' }, 
      { source: 'Nociception', target: 'Bioinformatics' }
    ]
  };

  // 3. UI & STYLES
  const injectOverlay = () => {
    if (document.getElementById('graph-overlay')) return;
    
    const overlay = document.createElement('div');
    overlay.id = 'graph-overlay';
    overlay.innerHTML = `
      <div id="graph-container"></div>
      <div id="graph-loader"><div class="spinner"></div><div style="margin-top:12px; font-size:0.9rem; letter-spacing:0.5px;">Initializing 3D Graph...</div></div>
      
      <div class="graph-controls">
        <div class="graph-instruction">Left Click: Rotate • Right Click: Pan • Click Nodes to Inspect</div>
        <button id="exit-graph-btn">Exit 3D View</button>
      </div>

      <div id="info-card">
        <div class="mobile-handle"></div>
        <div class="card-header-row">
          <span class="card-type" id="card-type">TYPE</span>
          <button id="close-card-btn" aria-label="Close details">×</button>
        </div>
        <div id="card-content"></div>
      </div>
    `;
    document.body.appendChild(overlay);
    
    const style = document.createElement('style');
    style.textContent = `
      #graph-overlay { position: fixed; inset: 0; z-index: 9999; background: radial-gradient(circle at center, #0f172a 0%, #000 100%); opacity: 0; visibility: hidden; transition: all 0.6s ease; }
      #graph-overlay.active { opacity: 1; visibility: visible; }
      #graph-container { width: 100%; height: 100%; }
      
      #graph-loader { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); color: #5DADE2; font-family: 'Poppins', sans-serif; text-align: center; pointer-events: none; }
      .spinner { width: 40px; height: 40px; border: 3px solid rgba(93,173,226,0.15); border-top-color: #5DADE2; border-radius: 50%; margin: 0 auto; animation: spin 1s linear infinite; }
      @keyframes spin { to { transform: rotate(360deg); } }

      .graph-controls { position: absolute; bottom: 35px; width: 100%; display: flex; flex-direction: column; align-items: center; gap: 12px; pointer-events: none; z-index: 10001; }
      .graph-instruction { color: rgba(255,255,255,0.4); font-size: 0.85rem; font-family: 'Poppins', sans-serif; }
      
      #exit-graph-btn {
        pointer-events: auto; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15); color: rgba(255,255,255,0.9); 
        padding: 12px 28px; border-radius: 50px; cursor: pointer; font-weight: 600; font-family: 'Poppins', sans-serif; font-size: 0.9rem;
        backdrop-filter: blur(12px); transition: all 0.3s ease; box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      }
      #exit-graph-btn:hover { background: rgba(231, 76, 60, 0.15); border-color: rgba(231, 76, 60, 0.5); color: #e74c3c; transform: translateY(-2px); }

      /* HUD Card */
      #info-card {
        position: absolute; top: 80px; right: 40px; width: 360px; max-height: calc(100vh - 160px);
        background: rgba(15, 23, 42, 0.85); backdrop-filter: blur(20px); border: 1px solid rgba(93, 173, 226, 0.25);
        border-radius: 20px; box-shadow: 0 25px 60px rgba(0,0,0,0.6); display: flex; flex-direction: column;
        transform: translateX(120%); transition: transform 0.5s cubic-bezier(0.19, 1, 0.22, 1); z-index: 10002; overflow: hidden;
      }
      #info-card.open { transform: translateX(0); }

      .card-header-row { display: flex; justify-content: space-between; align-items: center; padding: 24px 28px 12px; border-bottom: 1px solid rgba(255,255,255,0.06); }
      .card-type { font-size: 0.7rem; color: #5DADE2; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; opacity: 0.9; }
      #close-card-btn { background: none; border: none; color: rgba(255,255,255,0.4); font-size: 1.8rem; cursor: pointer; padding: 0; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; border-radius: 50%; transition: all 0.2s; }
      #close-card-btn:hover { color: #fff; background: rgba(255,255,255,0.1); }

      #card-content { padding: 24px 28px 32px; overflow-y: auto; color: #e2e8f0; font-family: 'Poppins', sans-serif; }
      #card-content::-webkit-scrollbar { width: 6px; }
      #card-content::-webkit-scrollbar-track { background: rgba(0,0,0,0.1); }
      #card-content::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 3px; }

      .card-img { width: 100%; height: 160px; object-fit: cover; border-radius: 12px; margin-bottom: 20px; border: 1px solid rgba(255,255,255,0.1); }
      .card-title { font-size: 1.5rem; font-weight: 700; margin: 0 0 12px 0; line-height: 1.3; color: #f8fafc; }
      .card-desc { font-size: 0.95rem; line-height: 1.7; color: #94a3b8; margin-bottom: 24px; font-weight: 400; }
      
      .tech-section { margin-top: 10px; }
      .tech-title { font-size: 0.75rem; font-weight: 600; color: #64748b; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 1px; }
      .tech-tags { display: flex; flex-wrap: wrap; gap: 8px; }
      .tech-tag { font-size: 0.8rem; background: rgba(93,173,226,0.08); color: #5DADE2; padding: 6px 14px; border-radius: 50px; border: 1px solid rgba(93,173,226,0.15); transition: all 0.2s; }
      .tech-tag:hover { background: rgba(93,173,226,0.15); border-color: rgba(93,173,226,0.3); }

      .card-btn { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; margin-top: 30px; background: linear-gradient(135deg, #5DADE2, #2980b9); color: white; padding: 14px; border-radius: 12px; text-decoration: none; font-weight: 600; font-size: 0.95rem; border: 1px solid rgba(255,255,255,0.1); transition: all 0.2s; }
      .card-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 25px rgba(93,173,226,0.35); }

      @media (max-width: 768px) {
        #info-card { top: auto; left: 12px; right: 12px; bottom: 20px; width: auto; max-height: 55vh; background: rgba(15, 23, 42, 0.95); border-radius: 24px; transform: translateY(120%); border: 1px solid rgba(255,255,255,0.1); box-shadow: 0 -10px 40px rgba(0,0,0,0.5); }
        #info-card.open { transform: translateY(0); }
        .mobile-handle { display: block; width: 40px; height: 4px; background: rgba(255,255,255,0.2); border-radius: 4px; margin: 12px auto 4px; }
        body.card-active .graph-controls { opacity: 0; pointer-events: none; }
      }
    `;
    document.head.appendChild(style);
    
    document.getElementById('exit-graph-btn').addEventListener('click', closeGraph);
    document.getElementById('close-card-btn').addEventListener('click', closeCard);
  };

  // 4. LIBRARY LOADER
  const loadLibraries = async () => {
    if (librariesLoaded) return;
    const load = (src) => new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
      const s = document.createElement('script'); 
      s.src = src; 
      s.onload = resolve;
      s.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(s);
    });
    
    try {
      await load(LIBS.three);
      await load(LIBS.spriteText);
      await load(LIBS.forceGraph);
      librariesLoaded = true;
    } catch (error) {
      console.error('Graph Lib Error:', error);
      alert('Could not load 3D Visualization. Please check connection.');
    }
  };

  // 5. GRAPH INIT
  const initGraph = async () => {
    const container = document.getElementById('graph-container');
    const loader = document.getElementById('graph-loader');
    
    await loadLibraries();
    if(!librariesLoaded) return;
    
    loader.style.display = 'none';

    const colors = { 0: '#ffffff', 1: '#94a3b8', 2: '#2A9E9C', 3: '#5DADE2', 4: '#f1c40f', 5: '#e056fd' };
    const isMobile = window.innerWidth < 768;
    const nodeParticles = isMobile ? 2 : 4; 

    graphInstance = ForceGraph3D()
      (container)
      .graphData(graphData)
      .backgroundColor('rgba(0,0,0,0)')
      .showNavInfo(false)
      .d3VelocityDecay(0.4)
      .d3AlphaDecay(0.01)
      .enableNodeDrag(false) 
      
      // === VISUALS ===
      .nodeThreeObject(node => {
        const group = new THREE.Group();
        const color = colors[node.group] || '#ccc';
        const isDim = hoverNode && !highlightNodes.has(node);

        let mesh;
        // 0: Profile (Sphere)
        if (node.group === 0) { 
          const img = new THREE.TextureLoader().load(node.img);
          mesh = new THREE.Mesh(new THREE.SphereGeometry(node.size, 32, 32), new THREE.MeshBasicMaterial({ map: img }));
          const ring = new THREE.Mesh(new THREE.TorusGeometry(node.size + 4, 0.4, 16, 100), new THREE.MeshBasicMaterial({ color: 0x5DADE2, transparent: true, opacity: 0.6 }));
          group.add(ring);
          group.add(mesh);
        } 
        // 5: Contact (Cubes)
        else if (node.group === 5) {
           const geometry = new THREE.BoxGeometry(node.size, node.size, node.size);
           const material = new THREE.MeshPhongMaterial({ color: color, emissive: color, emissiveIntensity: 0.6, transparent: true, opacity: isDim ? 0.3 : 0.95 });
           mesh = new THREE.Mesh(geometry, material);
           group.add(mesh);
        }
        // 4: Education (Coins)
        else if (node.group === 4 && node.img) {
           const img = new THREE.TextureLoader().load(node.img);
           const geometry = new THREE.CylinderGeometry(node.size, node.size, 2, 32);
           geometry.rotateX(Math.PI / 2);
           const matLogo = new THREE.MeshBasicMaterial({ map: img });
           const matSide = new THREE.MeshBasicMaterial({ color: color });
           mesh = new THREE.Mesh(geometry, [matSide, matLogo, matLogo]);
           if(isDim) mesh.material.forEach(m => m.opacity = 0.3);
           group.add(mesh);
        } 
        // Others (Icosahedron)
        else { 
          mesh = new THREE.Mesh(
            new THREE.IcosahedronGeometry(node.size, 1),
            new THREE.MeshPhongMaterial({ color: color, emissive: color, emissiveIntensity: isDim ? 0.1 : 0.6, transparent: true, opacity: isDim ? 0.2 : 0.9, flatShading: true })
          );
          group.add(mesh);
        }

        // Labels
        if (!isDim || node.group === 0) { 
          const sprite = new SpriteText(node.id);
          sprite.color = node.group === 0 ? '#5DADE2' : '#ffffff';
          sprite.textHeight = 3.5 + (node.size / 6);
          sprite.position.y = -(node.size + 8); 
          sprite.fontFace = "Poppins";
          sprite.fontWeight = "600"; 
          sprite.backgroundColor = 'rgba(0,0,0,0.7)';
          sprite.padding = 4;
          sprite.borderRadius = 8;
          group.add(sprite);
        }
        return group;
      })

      // === LINK ANIMATIONS (Dotted Lines) ===
      .linkWidth(link => highlightLinks.has(link) ? 2 : 0.5)
      .linkColor(link => highlightLinks.has(link) ? '#ffffff' : 'rgba(100, 200, 255, 0.15)')
      .linkDirectionalParticles(link => highlightLinks.has(link) ? nodeParticles : 0)
      .linkDirectionalParticleWidth(3)
      .linkDirectionalParticleSpeed(0.006)

      // === INTERACTIONS ===
      .onNodeHover(node => {
        highlightNodes.clear(); highlightLinks.clear();
        if (node) {
          highlightNodes.add(node);
          graphData.links.forEach(link => {
            if (link.source.id === node.id || link.target.id === node.id) {
              highlightLinks.add(link);
              highlightNodes.add(link.source); highlightNodes.add(link.target);
            }
          });
        }
        hoverNode = node || null;
        // Refresh Visuals
        graphInstance.nodeThreeObject(graphInstance.nodeThreeObject())
                     .linkWidth(graphInstance.linkWidth())
                     .linkDirectionalParticles(graphInstance.linkDirectionalParticles());
      })
      .onNodeClick(node => {
        const isMobile = window.innerWidth < 768;
        const offset = isMobile ? { x: 0, y: 80, z: 120 } : { x: -80, y: 0, z: 150 };
        const newPos = { 
          x: node.x + (isMobile ? 0 : offset.x), 
          y: node.y + (isMobile ? offset.y : 0),
          z: node.z + offset.z 
        };
        graphInstance.cameraPosition(newPos, node, 1000);
        openCard(node);
      })
      .onBackgroundClick(closeCard);

    // PHYSICS
    graphInstance.d3Force('charge').strength(-1200); // Strong repulsion for clarity
    
    // Lights
    const scene = graphInstance.scene();
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dl = new THREE.DirectionalLight(0xffffff, 1.5);
    dl.position.set(20, 50, 50);
    scene.add(dl);

    window.addEventListener('resize', () => {
      if (graphInstance) { 
        graphInstance.width(window.innerWidth); 
        graphInstance.height(window.innerHeight); 
      }
    });
  };

  // 6. HUD LOGIC
  const openCard = (node) => {
    const card = document.getElementById('info-card');
    const typeLabel = document.getElementById('card-type');
    const content = document.getElementById('card-content');
    
    document.body.classList.add('card-active');

    const connected = [];
    graphData.links.forEach(l => {
      const s = l.source.id || l.source;
      const t = l.target.id || l.target;
      if(s === node.id) connected.push(t);
      if(t === node.id) connected.push(s);
    });

    typeLabel.textContent = node.type || 'NODE';
    let html = '';

    // Special: Profile
    if (node.id === 'Pranava') {
      html += `<img src="${node.img}" class="card-img" alt="Profile">`;
      html += `<h2 class="card-title">Pranava Upparlapalli</h2>`;
      html += `<p class="card-desc">${node.desc}</p>`;
      html += `
        <div class="tech-section">
          <div class="tech-title">Connect</div>
          <div class="tech-tags">
            <a href="https://linkedin.com/in/pranava-u" target="_blank" class="tech-tag" style="text-decoration:none;">LinkedIn</a>
            <a href="mailto:pxu.bioinfo@gmail.com" class="tech-tag" style="text-decoration:none;">Email</a>
            <a href="assets/Pranava_Upparlapalli_Resume.pdf" target="_blank" class="tech-tag" style="text-decoration:none;">Resume</a>
          </div>
        </div>`;
    } 
    // Standard
    else {
      if (node.img && (node.group === 3 || node.group === 4)) {
         const fit = node.group === 4 ? 'contain' : 'cover';
         const bg = node.group === 4 ? 'rgba(255,255,255,0.05)' : 'transparent';
         html += `<img src="${node.img}" class="card-img" style="object-fit:${fit}; background:${bg}">`;
      }
      html += `<h2 class="card-title">${node.id}</h2>`;
      html += `<p class="card-desc">${node.desc}</p>`;

      if (connected.length > 0) {
        html += `
          <div class="tech-section">
            <div class="tech-title">Related Context</div>
            <div class="tech-tags">
              ${connected.filter(id => !['Projects','Skills','History','Pranava','Connect'].includes(id))
                .map(id => `<span class="tech-tag">${id}</span>`).join('')}
            </div>
          </div>`;
      }

      if (node.url) {
        const label = node.url.includes('github') ? 'View Repository' : 'View Link';
        html += `<a href="${node.url}" target="_blank" class="card-btn">${label}</a>`;
      }
    }

    content.innerHTML = html;
    card.classList.add('open');
  };

  const closeCard = () => {
    document.getElementById('info-card').classList.remove('open');
    document.body.classList.remove('card-active');
    if(graphInstance) graphInstance.zoomToFit(1000, 50);
  };

  // 7. GLOBAL HANDLERS
  const openGraph = async () => {
    injectOverlay();
    document.getElementById('graph-overlay').classList.add('active');
    document.body.style.overflow = 'hidden';
    isActive = true;
    if (!graphInstance) await initGraph();
  };

  const closeGraph = () => {
    document.getElementById('graph-overlay').classList.remove('active');
    document.body.style.overflow = '';
    isActive = false;
    closeCard();
  };

  if (avatarTrigger) avatarTrigger.addEventListener('click', (e) => { e.preventDefault(); openGraph(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isActive) closeGraph(); });
});