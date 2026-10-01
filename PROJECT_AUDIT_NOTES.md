# Project Audit Notes

> Historical notes from July 2026. The September 2026 portfolio uses the newer audit in `../Curriculum Vitae/evidence/github-audit.md`. In particular, the newer source narrows run-risk to retrospective analysis, identifies ambiguity in spatial dataset provenance, and clarifies the OpenVax toy-runtime scope. See `OVERHAUL_NOTES.md` for the current presentation decisions.

These notes summarize the code-and-results review behind the public portfolio copy.

## nf-core/rnaseq Run-Risk Predictor

Public positioning: a tested Python CLI/package for Nextflow telemetry parsing, risk labeling, interpretable modeling, and JSON/Markdown reporting.

Evidence reviewed:
- `src/runrisk/cli.py`, `dataset_builder.py`, parser modules, `modeling/train.py`, `predictor.py`
- pytest suite across parsers, dataset builder, CLI smoke tests, model artifacts, validation
- README/model-card language describing proof-of-concept status

Critical read:
- Strong engineering surface: real commands, model-card output, parser null-handling, test coverage.
- Current model claims should stay bounded. README states training used 51 small nf-core/rnaseq yeast/test-profile runs.
- Local Windows pytest run: 27 passed, 1 failed because a test expects `runs/r1/trace.tsv` while Windows emits `runs\r1\trace.tsv`. This is a portability/test expectation issue, not a core parser/model failure.

Best portfolio language:
> Built a Python CLI that parses nf-core/rnaseq trace/log telemetry, labels failed and resource-risk runs, trains interpretable logistic models, and emits risk reports for run triage.

Avoid:
> Production predictor for all nf-core/rnaseq failures.

## Spatial Insights Cohort

Public positioning: Nextflow/R spatial transcriptomics workflow and review dashboard.

Evidence reviewed:
- `main.nf`, all module files, R scripts for ingest/QC/normalization/integration/domains/SVG/neighborhoods
- Shiny app helpers and dashboard code
- `outputs.zip` validation report, step summaries, domain/SVG/neighborhood outputs

Critical read:
- Strong workflow story: seven-step pipeline, validation report, Nextflow reports, result CSVs, Shiny explorer.
- Result artifacts show `BC_01` and `BC_02` through all seven steps, 7,783 total spots, and validation status `pass`.
- One summary artifact, `domains_cohort_summary.csv`, contains only `BC_02` even though per-sample files exist for both. Public copy should rely on validation/step logs and per-sample outputs rather than overstate cohort-level biological findings.

Best portfolio language:
> Designed a validation-passing Nextflow/R demo workflow for DLPFC Visium data with spot QC, normalization, domain detection, SVG ranking, neighborhood summaries, and dashboard review.

Avoid:
> Large cohort biological discovery engine.

## OpenVax Nextflow Port

Public positioning: a faithful first-pass Nextflow DSL2 port of the public OpenVax neoantigen vaccine pipeline, with Docker-ready local validation and patient-keyed outputs.

Evidence reviewed:
- `README.md`, `TODO.md`, `main.nf`, `workflows/faithful_port.nf`, process modules, profile config, Docker/container docs
- `docs/faithful_port_completion_report.md`, `docs/v1_deep_dive_audit.md`, `docs/v1.2_local_validation.md`, `docs/benchmark_mapping.md`
- Local repo metadata and GitHub remote

Critical read:
- Strong pipeline engineering evidence: all `51 / 51` source Snakemake rules are mapped to Nextflow implementation paths, the connected `faithful_port` workflow exists, and outputs are patient-isolated.
- v1.2 local Docker validation is the honest public milestone: published compatibility image, startup checks, resource labels, run metadata, output index, patient manifests, Nextflow trace/report outputs.
- The two-patient Docker mini runtime passed with `106` succeeded tasks and created Vaxrank reports/QC summaries for `mini` and `mini2`.
- Claims must stay inside rule-level parity plus local Docker mini-runtime validation. HPC, AWS Batch, Google Batch, larger cohorts, and clinical use are still not runtime-validated.

Best portfolio language:
> Ported the public OpenVax pipeline shape from Snakemake into Nextflow DSL2, with 51/51 source rules mapped, patient-keyed outputs, run metadata, manifests, and a two-patient Docker mini runtime.

Avoid:
> Clinically validated neoantigen vaccine pipeline or fully cloud-validated production workflow.

## Colorectal Cancer TME Single-Cell Analysis

Public positioning: reproducible Scanpy/scVI single-cell analysis with visual outputs.

Evidence reviewed:
- `src/01_sc_ingest_qc.py` through `src/04_sc_compposition_analysis.py`
- validation helper `check_python_outs.py`
- result figures and `results/README.md`

Critical read:
- Good portfolio evidence: 63,689 retained cells, 2,000 HVGs, 31 clusters, UMAPs, marker plot, composition figures.
- Manual annotation is heuristic. The marker-threshold code can overwrite earlier labels as later marker sets are applied.
- The repo includes figures but not the result TSV tables that would independently verify p-values/log2FC. Public copy should not lean too hard on statistical significance claims.
- Python syntax check passed.

Best portfolio language:
> Processed public CRC scRNA-seq data through QC, integration, clustering, marker-informed annotation, and tumor-normal composition visualization.

Avoid:
> Clinically validated tumor microenvironment conclusions.

## TinyVariant

Public positioning: careful ML benchmark showing that a simpler baseline beat a neural recursive model.

Evidence reviewed:
- ClinVar preprocessing, TRM dataset builder, logistic regression baseline, evaluator, sweep tooling
- model code and configs
- `sweep_summary.csv`, `TinyVariant_log.md`, README results
- tests for no ClinSig leakage, sequence length, phenotype/provenance metadata

Critical read:
- Very strong judgment signal: clear objective, baseline comparison, leakage tests, ablations, sweep, and documented negative result.
- Best current result: logistic regression ROC AUC 0.959 / accuracy 0.896; best TRM ROC AUC 0.951 / accuracy 0.887.
- Local pytest skipped because generated ClinVar data is not committed in the cloned repo. Syntax check passed with one minor Python warning about an unescaped regex string.

Best portfolio language:
> Built a reproducible ClinVar benchmark and documented that logistic regression remained stronger than the repurposed Tiny Recursive Model.

Avoid:
> Neural model outperformed classical ML.

## SeqOps

Public positioning: a lightweight genomics data-operations CLI for scanning standard sequencing files, checking index readiness, and generating dry-run recommendations.

Evidence reviewed:
- `README.md`, `CHANGELOG.md`, `src/seqops/scanner.py`, `src/seqops/recommendations.py`, `src/seqops/report.py`
- `tests/test_recommendations.py`, `tests/test_realistic_dataset_generator.py`, realistic dataset evaluation docs

Critical read:
- Good supporting project for operational bioinformatics tooling: FASTA/FASTQ/BAM/CRAM/VCF/VCF.gz detection, index-readiness checks, TSV export, safely quoted dry-run recommendation strings.
- v0.2 validation is synthetic/public-safe: classification accuracy `21/21`, index dependency accuracy `21/21`, recommendation accuracy `12/12`, and `69` tests passed in project docs.
- Public copy should emphasize dry-run recommendations and local evaluation. Do not imply it modifies genomic files, replaces samtools/bgzip/tabix, or handles clinical data.

Best portfolio language:
> Built a dry-run genomics data-operations CLI that scans sequencing files, evaluates index readiness, and writes explainable recommendations without modifying data.

Avoid:
> Clinical genomics data manager or replacement for established genomics tools.

## ctDNA KRAS Variant Analysis

Public positioning: transparent ctDNA analysis workflow with careful low-VAF interpretation.

Evidence reviewed:
- four notebooks, selected run table, KRAS variant CSV/JSON, MultiQC report, VAF/depth figures

Critical read:
- Good workflow story: metadata filtering, patient selection, FASTQ QC, BWA-MEM2 alignment, pileup extraction, plots.
- Selected patient: CTC252 baseline plus two follow-ups.
- Exported table contains 93 position-sample rows across chr12:25245350-25245380. Depth ranges roughly 1.1k-3.1k; max VAF is about 0.17%.
- Notebook 03 markdown says “heterozygous KRAS mutation,” but the data and later report support low/no confident KRAS signal. Public copy should use the data-driven interpretation.

Best portfolio language:
> Built a ctDNA KRAS inspection workflow that reports depth, alt counts, VAF, and visual summaries across three plasma timepoints, with conservative interpretation of low-frequency signal.

Avoid:
> Diagnostic or treatment claims from one patient demo.
