from bs4 import BeautifulSoup
from pathlib import Path
import json

root=Path(__file__).resolve().parent.parent
old=BeautifulSoup((root/'.impeccable/site-before/index.html').read_text(encoding='utf-8'),'html.parser')
head=old.head
for t in head.select('link[href*="fonts.googleapis"], link[href*="fonts.gstatic"]'): t.decompose()
head.select_one('meta[name="theme-color"]')['content']='#f5f7fa'
head.select_one('link[href^="styles.css"]')['href']='styles.css?v=20261022'
head.select_one('script[src^="main.js"]')['src']='main.js?v=20261022'
font=old.new_tag('link',rel='stylesheet',href='assets/fonts/fonts.css');head.append(font)
projects={p['id']:p for p in old.select('.story-card')}
def details(pid):
 d=projects[pid].select_one('details')
 for e in d.select('.eyebrow,.visual-label'):e.decompose()
 for e in d.select('span[aria-hidden]'):e.decompose()
 d.select_one('summary').string='Methods, evidence & limitations'
 return str(d)
def repo(pid,label):
 a=projects[pid].select_one('.story-repo'); a.string=label; a['class']=['project-link'];return str(a)
more=old.select_one('.more-work')
more.select_one('.eyebrow').decompose()
for e in more.select('[aria-hidden]'):e.decompose()
experience=old.select_one('.experience-list') or old.select_one('#experience .timeline')
if experience is None:
 experience=old.select_one('#experience').find_all('article')
 experience=''.join(str(e) for e in experience)
else:experience=''.join(str(e) for e in experience.find_all('article'))
about=old.select_one('.about-copy')
paras=about.find_all('p',recursive=False)
about_text=''.join(str(p) for p in paras if 'eyebrow' not in p.get('class',[]))
education=str(about.select_one('.education'))
cv='assets/Pranava_Upparlapalli_'
html=f'''<!doctype html>
<html lang="en">{head}
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header wrap" id="home">
 <a class="wordmark" href="#home" aria-label="Pranava Upparlapalli, home">Pranava<br>Upparlapalli<span aria-hidden="true">.</span></a>
 <button class="menu-toggle" hidden aria-expanded="false" aria-controls="navigation">Menu <span aria-hidden="true">+</span></button>
 <nav id="navigation" aria-label="Main navigation"><a href="#work">Work</a><a href="#experience">Experience</a><a href="#about">About</a><a class="nav-contact" href="mailto:pxu.bioinfo@gmail.com">Get in touch <span aria-hidden="true">↗</span></a></nav>
</header>
<main id="main" tabindex="-1">
 <section class="hero wrap" aria-labelledby="hero-title">
  <h1 id="hero-title"><span>Bioinformatics.</span><span>Built to inspect.</span></h1>
  <div class="hero-bottom"><div><p class="hero-intro">I’m Pranava, a bioinformatics engineer and analyst connecting biological questions with reproducible software.</p><p class="hero-support">Nextflow workflows. Transcriptomics. Careful model evaluation.<br>Based in Hyderabad, India.</p></div>
   <div class="hero-actions"><a class="button primary" href="#work">Explore selected work <span aria-hidden="true">↓</span></a><div class="cv-shortcuts"><a download href="{cv}Bioinformatics_Engineer.pdf">Engineering CV <span>PDF ↓</span></a><a download href="{cv}Research_CV.pdf">Research CV <span>PDF ↓</span></a></div></div></div>
 </section>
 <section class="work-section" id="work" aria-labelledby="work-title">
  <div class="work-heading wrap"><div><h2 id="work-title">Selected work</h2><p>Built workflows. Asked questions. Kept the evidence.</p></div><div class="lens-controls" hidden role="group" aria-label="Emphasize projects by discipline"><button class="is-active" data-lens="all" aria-pressed="true">All work</button><button data-lens="engineering" aria-pressed="false">Engineering</button><button data-lens="research" aria-pressed="false">Research</button></div></div>
  <p class="lens-status wrap" aria-live="polite">Engineering and research, side by side.</p>
  <div class="project-list">
   <article class="project project-openvax" id="openvax" data-discipline="engineering">
    <div class="project-inner wrap"><div class="project-copy"><h3>OpenVax, in Nextflow</h3><p class="project-purpose">A complex scientific workflow, with a clearer path from inputs to reports.</p><p>I ported OpenVax’s Snakemake workflow into modular Nextflow DSL2, mapping 51 source rules with patient-keyed outputs, resource controls, and run manifests.</p><p class="tools">Nextflow DSL2 · Docker · Python</p>{repo('openvax','View OpenVax repository ↗')}{details('openvax')}</div>
    <figure class="artifact validation-artifact"><figcaption>From the recorded local validation</figcaption><blockquote><strong>106</strong><span>succeeded tasks</span></blockquote><p>Two-patient toy dataset · Local Docker</p><div class="artifact-note">Workflow connectivity checked.<br>Clinical validity and cloud execution not established.</div><a href="https://github.com/Bit-2310/neoantigen-vaccine-pipeline-scalable/blob/d6d32c7dac626ca442c48dc7ad668bf3ae68c552/docs/v1.2_local_validation.md" target="_blank" rel="noopener noreferrer">Read the validation record ↗</a></figure></div>
   </article>
   <article class="project project-spatial" id="spatial" data-discipline="research">
    <div class="project-inner wrap"><div class="project-copy"><h3>Spatial Insights</h3><p class="project-purpose">How much do the domains change when the analysis settings change?</p><p>I built a Nextflow/R workflow and Shiny views connecting Visium quality checks, spatial domains, and neighborhood summaries: 7,783 spots across two sections.</p><p class="tools">Nextflow · R · SpatialExperiment · Shiny</p>{repo('spatial','View spatial workflow ↗')}{details('spatial')}</div>
    <figure class="artifact spatial-artifact" data-ui><figcaption>Agreement between cluster settings</figcaption><div class="plot-legend"><span><i class="dot bc1"></i>BC_01</span><span><i class="dot bc2"></i>BC_02</span></div><div class="agreement-plot" aria-hidden="true"><div><span>6 vs 7</span><div><b style="--value:69.536%"></b><b class="bc2-bar" style="--value:80.446%"></b></div></div><div><span>6 vs 8</span><div><b style="--value:65.966%"></b><b class="bc2-bar" style="--value:62.991%"></b></div></div><div><span>7 vs 8</span><div><b style="--value:91.135%"></b><b class="bc2-bar" style="--value:69.408%"></b></div></div></div><table><caption>Recorded adjusted Rand agreement</caption><thead><tr><th scope="col">Settings</th><th scope="col">BC_01</th><th scope="col">BC_02</th></tr></thead><tbody><tr><th scope="row">6 vs 7</th><td>0.695</td><td>0.804</td></tr><tr><th scope="row">6 vs 8</th><td>0.660</td><td>0.630</td></tr><tr><th scope="row">7 vs 8</th><td>0.911</td><td>0.694</td></tr></tbody></table><p class="artifact-note">Replotted from saved outputs. Setting agreement is not accuracy against biological ground truth.</p><a download href="assets/evidence/BC_01_stability.csv">BC_01 data ↓</a><a download href="assets/evidence/BC_02_stability.csv">BC_02 data ↓</a></figure></div>
   </article>
   <article class="project project-tiny" id="tinyvariant" data-discipline="research">
    <div class="project-inner wrap"><div class="project-copy"><h3>TinyVariant</h3><p class="project-purpose">The simpler model won. That’s a useful result.</p><p>I adapted Samsung SAIT Montreal’s Tiny Recursive Models architecture for ClinVar classification and compared it with logistic regression, adding data preparation, model sweeps, and phenotype/provenance ablations.</p><p class="tools">PyTorch · ClinVar · Model evaluation</p>{repo('tinyvariant','View TinyVariant repository ↗')}{details('tinyvariant')}</div>
    <figure class="artifact comparison-artifact"><figcaption>Recorded ROC AUC</figcaption><div class="model-result"><span>Logistic regression</span><strong>0.959</strong></div><div class="model-result"><span>Recursive model</span><strong>0.951</strong></div><p class="artifact-note">Random variant split. Proof of concept, without external or gene-held-out validation.</p></figure></div>
   </article>
   <article class="project project-runrisk" id="runrisk" data-discipline="engineering">
    <div class="project-inner wrap"><div class="project-copy"><h3>Workflow run triage</h3><p class="project-purpose">Make completed run logs easier to investigate.</p><p>I built a Python CLI that parses nf-core/rnaseq telemetry, constructs features and labels, and produces interpretable JSON/Markdown reports for retrospective run triage.</p><p class="tools">Python · nf-core · scikit-learn</p>{repo('runrisk','View run-risk repository ↗')}{details('runrisk')}</div>
    <figure class="artifact runrisk-artifact"><figcaption>What the experiment configured</figcaption><ul class="scenario-list"><li><span>Baseline</span><code>good</code></li><li><span>Memory pressure</span><code>oom_lowmem</code></li><li><span>Time limit</span><code>timeout_lowtime</code></li><li><span>Input checks</span><span>Samplesheet, reference & parameters</span></li></ul><p class="artifact-note">51 small runs in the documented proof of concept. Retrospective analysis, not validated early warning. Raw runs and trained models are not committed.</p></figure></div>
   </article>
  </div>
  <div class="supporting wrap"><h3>Also on the workbench</h3>{more}</div>
 </section>
 <section class="experience-section" id="experience" aria-labelledby="experience-title"><div class="wrap"><div class="section-intro"><h2 id="experience-title">From bench to pipeline</h2><p>Biology at the bench. Analysis on an HPC cluster.<br>Software that helps connect the two.</p></div><div class="timeline">{experience}</div></div></section>
 <section class="about wrap" id="about" aria-labelledby="about-title"><div class="about-heading"><h2 id="about-title">The person behind the work</h2><figure class="portrait"><img src="assets/icons/profile.webp" width="400" height="400" loading="lazy" alt="Pranava Upparlapalli at his University of Texas at Dallas graduation"><figcaption>Pranava Upparlapalli · Hyderabad, India</figcaption></figure></div><div class="about-copy">{about_text}{education}<div class="toolkit"><div><h3>Build</h3><p>Python · Nextflow · Bash · Docker<br>Linux · SLURM · Git</p></div><div><h3>Analyze</h3><p>R · SQL · Scanpy · scVI<br>edgeR · SpatialExperiment</p></div><div><h3>Communicate</h3><p>Shiny · Plotly · ggplot2<br>Jupyter · R Markdown</p></div></div></div></section>
 <section class="contact-section" id="contact" aria-labelledby="contact-title"><div class="wrap"><div class="contact-top"><h2 id="contact-title">Let’s work on<br>a good question.</h2><div><p>Engineering teams. Research groups.<br>If the work sounds relevant, I’d like to hear from you.</p><a class="contact-email" href="mailto:pxu.bioinfo@gmail.com">pxu.bioinfo@gmail.com <span aria-hidden="true">↗</span></a><div class="social-links"><a href="https://github.com/Bit-2310" target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href="https://www.linkedin.com/in/pranava-upparlapalli/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></div></div></div><div class="cv-section" id="cv"><h3>Take a closer look</h3><p>CVs updated September 2026</p><div class="cv-links"><a download href="{cv}Bioinformatics_Engineer.pdf"><strong>Engineering CV</strong><span>Download PDF ↓</span></a><a download href="{cv}Research_CV.pdf"><strong>Research CV</strong><span>Download PDF ↓</span></a><a download href="{cv}Bioinformatics_Analyst.pdf"><strong>Analyst CV</strong><span>Download PDF ↓</span></a></div></div></div></section>
</main>
<footer class="wrap"><a href="#home" class="footer-name">Pranava Upparlapalli.</a><div><span>© 2026</span><a href="#home">Back to top ↑</a></div></footer>
</body></html>'''
(root/'index.html').write_text(html,encoding='utf-8')
print('Rebuilt homepage, retaining original project disclosures, evidence links, experience and education.')
