# Portfolio strategy — 22 October 2026

## Scope and sources
- Full code-first redesign; engineering and computational biology research receive equal weight.
- Content baseline: `index.html`, `OVERHAUL_NOTES.md`, and `assets/evidence/`.
- This map preserves existing claims; linked external repositories have not been re-audited for this document.
- Proposed visual direction: Evidence Atlas, cool white/blue and clear grotesk typography; user direction remains pending.

## Marketing notes
- Positioning: Pranava Upparlapalli builds bioinformatics workflows and examines biological data with inspectable methods.
- Equal audiences: bioinformatics engineering hiring teams and computational biology research supervisors.
- Supporting audience: recruiters screening analyst opportunities.
- Differentiator: bench-to-computation background, workflow implementation, and careful comparative evaluation.
- Core promise: make the contribution, artifact, source, and limits easy to inspect.
- Avoid broad expertise claims, clinical claims, invented impact, or project work presented as employment.
- Reviewer concern: reported scale alone does not demonstrate useful behavior; pair counts with concrete deliverables.
- Reviewer concern: research breadth can obscure role fit; show engineering and research as two related routes.

## Evidence map and ranking
| Rank | Work | Supported contribution / proof | Boundary |
|---|---|---|---|
| 1A | Spatial Insights | Nextflow/R workflow and Shiny views; 7,783 Visium spots across two sections; saved agreement CSVs and plot | Agreement between settings is not ground-truth accuracy; some cohort summaries contain one section |
| 1B | OpenVax port | Snakemake-to-Nextflow DSL2 port; 51 source rules mapped; patient-keyed outputs, manifests, resource controls | Reduced local toy runtime demonstrates connectivity, not clinical validity, cloud execution, or larger-cohort performance |
| 3 | TinyVariant | Attributed adaptation of Tiny Recursive Models for ClinVar; baseline 0.959 versus recursive model 0.951 recorded ROC AUC | Random variant split; no external or gene-held-out validation |
| 4 | Run triage | Python CLI for nf-core/rnaseq telemetry; parsers, logistic-regression analysis, JSON/Markdown reports; 51 documented small runs | Retrospective proof of concept; raw run datasets and trained models are not committed |
| Supporting | UTD experience | RNA-seq/TWAS execution across approximately 1,100 human samples on SLURM HPC; Python QC and R/DBI/SQLite work | Employment experience, separate from independent project metrics |
| Supporting | Additional repositories | SeqMorph, CORE-seq, colorectal single-cell, yeast RNA-seq | Keep concise; do not imply unverified production use or new outcomes |

## Portfolio goals
- Primary conversion: inspect a selected project and its source evidence.
- Secondary conversions: contact Pranava and download an appropriate CV.
- First viewport: full name, bioinformatics identity, engineering/research scope, clear project and contact actions.
- Give spatial research and OpenVax engineering equal visual prominence.
- Show a genuine artifact before a long biography or conceptual illustration.
- Keep Engineering, Analyst, and Research CVs reachable through a clearly labeled, compact group.
- Success: a reviewer can identify role fit and find a relevant project within ten seconds.
- Success: source, personal contribution, result, and material limitation are discoverable without visiting every repository.
- Success: mobile readers reach selected work quickly, with readable labels and no joined words or horizontal overflow.

## Copy and content hierarchy
1. Name and concise positioning: bioinformatics workflows, transcriptomics, inspectable analysis.
2. Two equal lead stories: spatial analysis and workflow engineering, using concrete project names.
3. Each lead: question, personal contribution, artifact/result, tools, source, scoped limitation.
4. Model comparison and run triage as smaller supporting studies with substantive evidence.
5. Compressed experience; distinguish employment, volunteer activity, and project work.
6. Bench-to-computation background, education, and methods grouped by use.
7. Contact, GitHub, LinkedIn, and all three existing CV downloads.

## Visual and interaction brief
- Foreground `spatial-domain-agreement.svg` and its CSV provenance as recorded comparison evidence.
- OpenVax may use the existing attributed validation excerpt; label it as documentation, not a fresh execution.
- Run triage may show the existing scenario configuration; do not fabricate a saved report.
- TinyVariant may show the recorded comparison with its split and validation limits.
- Use restrained hover/focus feedback; reserve motion for orientation and respect reduced motion.
- Keep semantic landmarks, keyboard access, native disclosures, and content availability without JavaScript.
- Preserve the existing static HTML/CSS/JS stack, links, downloadable assets, and analytics behavior.
