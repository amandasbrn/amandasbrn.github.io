# Portfolio redesign implementation report

Date: 16 December 2026  
Status: implemented locally; not pushed or deployed

## Executive summary

The site now follows an evidence-led, answer-first structure. The homepage leads with role, evidence and four selected projects; separates applied projects from research; and consolidates experience, recognition and skills. Every existing case-study URL now places a result–insight–action summary directly below the hero. The capstone is the reference template: it distinguishes individual and team work, keeps reported evidence qualified, uses one architecture flow, retains the authorised seller screenshot and makes limitations visible beside results.

The charity case and homepage card now use the current résumé figures by explicit user direction. No disputed banking number or unsupported revenue, savings, conversion or causal impact has been added.

## Phase A — credibility audit

### Claim audit

| Project | Claim | Source path | Model / run | Metric definition | Baseline | Dataset / split | Status | Published wording |
|---|---|---|---|---|---|---|---|---|
| Homepage | 4+ years in data | `assets/Dira_Amanda_Sabrina_Resume.pdf`; `assets/Dira_A_Sabrina_CV.pdf` | Employment chronology | March 2021–May 2025 professional data roles | n/a | n/a | Verified across both résumés | “4+ years in data” |
| Homepage / BI | 15+ enterprise dashboards | both résumé PDFs | Career-wide delivery count | Count of delivered dashboards | n/a | Multiple client engagements | Verified across résumé materials; not attributed to one case | “15+ enterprise dashboards” / career-wide count |
| Homepage | Four professional sectors | both résumé PDFs | Career experience | Banking, FMCG, manufacturing, telecommunications | n/a | n/a | Verified across résumé materials | Four professional sectors; fintech/e-commerce remain project domains |
| Manufacturing | ~0.09% positive-class prevalence | `assets/Dira_Amanda_Sabrina_Resume.pdf` | Confidential client workflow | Positive-class share | 99.91% majority-class accuracy is shown only as a conceptual warning | Client production data; split unavailable | Partially verified from résumé; original data unavailable | “reported ~0.09% positive class” |
| Manufacturing | Weekly retraining and production classification | both résumé PDFs; `manufacturing-defects.html` | Confidential client workflow | Delivery cadence, not performance | n/a | Confidential | Verified as résumé deliverable; implementation evidence unavailable | Production workflow and weekly retraining; no performance or savings claim |
| Sales optimisation | 30–43% estimated profit changes | public `amandasbrn/discount-optimization` README / notebook links | Synthetic public simulation | Predicted/simulated profit change | Historical scenario | Synthetic data; random split reported | Verified as reported simulation only; leakage and causal validity unresolved | Kept in detailed page with “simulation, not realised impact” beside it |
| Sales optimisation | Near-perfect adjusted R² | public repository README | Random Forest quantity model | Adjusted R², incorrectly called accuracy in README | None suitable | Random 80/20 split | Not promoted: leakage-safe comparison unavailable | “near-perfect fit statistic; not prediction accuracy” |
| Banking | ~85% “accuracy” | both résumé PDFs | Unspecified regression run | Undefined | Unspecified | Unspecified | Unresolved | Withheld from homepage and opening result |
| Banking | 91.45% test adjusted R² | `banking-profit.html` summary of presentation | Random Forest on transformed net revenue | Adjusted R² | Competing regressions | Test split details unavailable | Not independently reproduced; conflicts with résumé terminology | Detailed supporting evidence only; explicitly not accuracy |
| Capstone recommendations | Precision@12 0.488 vs 0.024; Recall@12 0.367 vs 0.010; MAP@12 0.534 vs 0.011 | `capstone.html`; linked `personalized-recommendation-system` notebook | Earlier exploratory evaluation | Top-12 ranking metrics | Popularity | 500 users; later-viewed items + 5,000 sampled unseen candidates reported | Source repository inaccessible; protocol not independently audited | Retained below the fold as “reported exploratory evaluation,” with leakage/transductive caveat |
| Capstone pricing | 42.8%, 49.6%, 29.9% lower MAE | `capstone.html` | Category Random Forest models | Relative held-out MAE reduction | Category median price | 20% final test reported; absolute errors/counts unavailable | Source outputs inaccessible | Retained below the fold as reported error reduction, not accuracy or commercial gain |
| Capstone delivery | Recommendation and pricing FastAPI services | `capstone.html`; `assets/capstone-price-suggestion.png` | Client capstone handover | Working capability | n/a | Prototype | Verified from portfolio artefact; private implementation not accessed | Two working services; individual/team responsibilities stated |
| HourLens | LSTM MAE 0.880148 vs seasonal 1.260211; 30.2% lower | `assets/hourlens-extract.json`; `hourlens.html` | Matched export | MAE across identical observations | Seasonal naive | 4,166 matched store-hours, 13 stores, 12–25 June 2024 | Verified from local export and recalculation | Headline result with matched-window context |
| Preference tuning | Overall 4.33 baseline vs 4.23 DPO; usefulness 4.00 vs 4.05; 8/6/6 | `assets/study-assistant-evaluation.json`; public repository links | Final 20-prompt comparison | Manual 1–5 rubric and recorded preference | Untuned baseline | 20 held-out prompts | Verified from local JSON | Negative overall result preserved; ties are not wins |
| ASTGCN | Two heads lowest MAE in 2/4/6 comparison | `astgcn.html`; page states experiment CSV check | Three-seed head comparison | Mean test MAE | Other head counts, not original ASTGCN | Shanghai and Chongqing; chronological 60/20/20 reported | Qualified: underlying CSVs absent and learning rate conflicts | Finding retained with 0.0001 vs 0.001 configuration discrepancy adjacent |
| Merchant risk | 1,500 merchants, seven signal groups, threshold explorer | `merchant-risk.html`; `merchant-risk.js` | Synthetic assessment | Rule-based priority and later-complaint summaries | Threshold variations | Synthetic data | Verified as a functional synthetic demonstration | Human-review priority, not fraud detection or deployed risk reduction |
| AWS document AI | End-to-end asynchronous processing | `assets/aws-pdf-retrieval-architecture.png`; `aws-document-ai.html` | University deployments | Completed processing states, not quality/load metrics | Two chunking paths, not a quality baseline | Lab deployment | Partially verified from authorised architecture and page evidence | Working deployments; no scale, retrieval-quality or summary-quality claim |
| Text-to-SQL | Multi-task LSTM for tags + SQL template | public `amandasbrn/multitask-lstm-nlp-assignment3/README.md` | Coursework model | No reproducible accuracy reported | n/a | 549 train, 49 dev, 279 test questions reported | Verified architecture and repository contents | Method shown; no invented performance figure |
| Bank marketing | Prediction + rule-based outreach policy | public repository README and `api/_shared.py` | AdaBoost artefact + explicit thresholds | Probability routed to call/email/do-not-contact rules | n/a | Public project data | Verified system behaviour; commercial outcomes unmeasured | Decision support, not commercial impact |
| AI meal planner | Ingredient/meal-plan guidance and SQLite persistence | public repository README | Gemini-based application | Working feature description | n/a | Personal project | Verified from public README | Applied AI project directory entry only |

### Discrepancies and confirmation required

1. **Banking profit prediction:** confirm what the résumé’s ~85% “accuracy” means and whether it belongs to the same target, split and run as the 91.45% test adjusted R². Adjusted R² must not be described as accuracy.
2. **Capstone evaluations:** provide the final recommendation notebook/export and pricing evaluation outputs if the exact figures should remain public. The currently linked recommendation repository was inaccessible during the audit.
3. **Availability:** confirm “Available from January 2027.” It was retained from the existing homepage and redesign brief, not independently verified.
4. **ASTGCN:** resolve the learning-rate mismatch (paper 0.0001 versus experiment CSVs 0.001) before presenting the head comparison as a definitive benchmark.
5. **Noisy labels / NMF:** confirm individual contribution and any publishable result before adding a repository or quantitative finding.

### Privacy and résumé review

- Removed the capstone pull-request screenshot, large marketplace homepage screenshot and search screenshot from public page markup. Their files remain in the working tree; deleting them or rewriting history was not authorised.
- Kept only the authorised seller price-suggestion screenshot in the capstone narrative and credited the wider frontend team.
- The linked résumé is `assets/Dira_Amanda_Sabrina_Resume.pdf`. It still contains the unresolved ~85% banking and 79.71% charity claims; it was not overwritten.
- `assets/Dira_A_Sabrina_CV.pdf` is not linked by the redesigned homepage but remains directly accessible in the repository and contains older wording, an Australian phone number and the same banking discrepancy. Confirm whether it is obsolete before deletion. Git history exposure would remain even after a normal deletion.
- No client identity, private repository name, student ID or contributor name was added.

## Phase B — homepage

Before: duplicated accomplishments, five professional-work cards including a capstone, a second large project grid, separate education/recognition, and disputed charity figures on a promotional card.

After:

1. Explicit role and business-to-decision hook with three evidence figures.
2. Four featured projects in the required order: manufacturing, discount optimisation, banking, marketplace.
3. Seven visual applied-project cards matching the selected-work layout, each with a short problem, contribution, result and “Read more” link.
4. Five-tile research gallery preserving the negative DPO result.
5. One professional journey combining roles, study and recognition.
6. Grouped, evidence-grounded skills with Azure analytics separated from AI/ML.
7. Compact contact and résumé access.

Legacy anchors `#work`, `#research`, `#journey`, `#capabilities` and `#contact` remain. The applied-project directory uses `#more-projects`; old case-study links to `#projects` were updated.

## Phase C — capstone reference template

- Results, insight and recommended action now appear directly below the hero.
- Individual contribution and wider-team responsibilities are explicit.
- One architecture flow replaces repeated method diagrams.
- The authorised seller screenshot, recommendation comparison table and pricing error-reduction chart remain.
- Removed low-value cosine, cluster, fictional recommendation and synthetic camera examples.
- Removed the incomplete “Public interactions and transactions are used” sentence.
- Reported figures are kept below the fold with evaluation context and an evidence-status warning.
- Limitations cover exploratory evaluation, market representativeness and unmeasured live outcomes.

## Phase D — remaining case studies

Opening result–insight–action summaries were added to:

- manufacturing defects;
- sales discount optimisation;
- banking profit prediction;
- enterprise BI consulting;
- merchant risk scoring;
- HourLens;
- charity financial risk;
- AWS document AI;
- preference-tuned study assistant; and
- Extended ASTGCN.

The HourLens prediction explorer, merchant threshold explorer, discount simulation and recorded DPO comparison explorer remain functional in the source. All page URLs are unchanged. Footers now expose All projects, Next project, Résumé and Contact.

### Plain-language follow-up

- Rewrote the homepage project cards and all 11 case studies in shorter, more direct language.
- Replaced formal labels and phrases with plain descriptions of the problem, my work, the result and the next step.
- Kept technical terms where they identify a real method or an important limit.
- Preserved the published metrics and caveats. The charity page now shows only the current résumé result, following the user’s direction; the banking and ASTGCN conflicts remain visible.
- Changed the selected-work heading to “Professional work & client projects” / “Work built for real client problems” so the capstone is not presented as employment.

## Phase E — QA

### Passed

- Loaded the homepage and all 11 case-study pages through a local HTTP server; requested HTML, CSS, JavaScript, JSON and image assets returned successfully.
- Checked the homepage and every case study at 1440×900, 768×1024 and 390×844. No horizontal overflow was detected. The featured grid is 2 columns at tablet/desktop and 1 column on mobile; the research gallery is 3/2/1 by breakpoint.
- Checked every page in both dark and light themes. The theme toggle changed the document theme and body colours correctly; the final preview state was restored to dark.
- Confirmed one `main` and one `h1` per changed page, meaningful `alt` attributes on images, opening summaries on all case studies and local `href`/`src` targets on disk.
- Confirmed the skip link receives keyboard focus with a visible 2px outline and expandable details open successfully.
- Confirmed reduced-motion and visible-focus rules remain in shared CSS.
- Tested preserved interactions:
  - discount simulation updated from 10% / 42,000 estimated profit to 20% / 36,000, then the “optimal” control restored 7.5% / 42,250;
  - merchant example selected two signal groups and produced a 75/100 high-priority review explanation;
  - HourLens loaded 13 store options, 24 time options and switched the comparison values from MAE to RMSE;
  - study-assistant explorer loaded 20 prompts and switched to the recorded BERT comparison with both answers and scores.
- No browser console warnings or errors were observed in the QA session.
- `git diff --check` passes.

### Follow-up QA

- Rechecked the homepage and every case study at 390×844 after the plain-language pass; no horizontal overflow was found.
- Confirmed the secondary project section contains seven visual cards and seven visible “Read more” links.
- Re-tested the discount slider (10 to 10.5) and merchant scoring example (0/100 to 75/100).
- Confirmed no browser console errors during the follow-up checks.

### Not independently tested

- Email and LinkedIn destinations were not activated because that would leave the local preview and could trigger external application state.
- Public GitHub repository links used for evidence were inspected where accessible, but every external destination was not exhaustively re-requested during browser QA.
- Linked Notion project notes and the capstone recommendation repository were inaccessible; their claims remain qualified as described in the audit.
- No assistive-technology screen-reader session or automated WCAG contrast audit was available. Semantic landmarks, labels, keyboard focus, alt text, responsive overflow and both theme states were checked.

## Changed files

- `index.html`, `home.css`
- `case-study.css`
- `capstone.html`
- `manufacturing-defects.html`
- `sales-discount.html`
- `banking-profit.html`
- `enterprise-bi.html`
- `merchant-risk.html`
- `hourlens.html`
- `charity-financial-risk.html`
- `aws-document-ai.html`
- `preference-tuned-study-assistant.html`
- `astgcn.html`
- `docs/portfolio-redesign-implementation-report.md`

No deployment, push, force-push or history rewrite was performed.
