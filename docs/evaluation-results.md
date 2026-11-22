# Evaluation results

FinSight was measured on 20 questions from the public [FinanceBench](https://github.com/patronus-ai/financebench)
sample: 14 development questions used to compare setups, and 6 test questions run once with the chosen
setup. The questions come from 10 reports (10-Ks, a 10-Q and earnings releases from Best Buy, Ulta Beauty,
Amcor, Adobe, 3M, Amazon, Costco, Netflix and Nike), each processed by FinSight's normal upload pipeline.

All runs on this page used the same settings except retrieval:

| Setting | Value |
|---|---|
| Answer model | `gemini-flash-lite-latest` (served as `gemini-3.5-flash-lite`), temperature 0 |
| Embeddings | `sentence-transformers/all-MiniLM-L6-v2` |
| Reranker | `cross-encoder/ms-marco-MiniLM-L-6-v2` (rerank runs only) |
| Passages sent to the model | 8 |
| Answer judge | `gemini-3.1-flash-lite`, an automated judge, temperature 0 |

## Development questions

| Retrieval | Evidence retrieved | Answer correct | Citation supported | Median time |
|---|---|---|---|---|
| Dense | 71% (10/14) | 36% (5/14) | 36% | 1.4 s |
| Dense + keyword (BM25, reciprocal rank fusion) | 79% (11/14) | 43% (6/14) | 36% | 8.0 s* |
| Dense + keyword + cross-encoder rerank | 71% (10/14) | **50% (7/14)** | **50%** | 2.1 s |
| Rerank + calculator | 71% (10/14) | 36% (5/14) | 50% | 2.5 s |

\* The hybrid run's median includes waits while Gemini retried overloaded requests; retrieval itself adds
well under a second.

**Chosen setup:** dense + keyword + rerank, without the calculator, because it answered the most
development questions correctly.

## Test questions (run once)

| Retrieval | Evidence retrieved | Answer correct | Citation supported | Median time |
|---|---|---|---|---|
| Dense + keyword + rerank | 50% (3/6) | 67% (4/6) | 33% | 2.0 s |

## What the numbers say

- **Keyword search found more evidence.** Adding BM25 retrieved the expected page for one more question
  (79% against 71%): exact terms such as "quick ratio" or a store count are easy for keyword search and
  easy to miss for a small embedding model.
- **Reranking improved answers, not evidence.** The cross-encoder put the most useful passage first, which
  raised correct answers from 6 to 7 and citation support from 36% to 50%, even though one evidence page
  fell out of the top 8.
- **Most failures are refusals, not wrong figures.** Of the 7 development questions the best setup got
  wrong, 6 were "I don't know" answers. In 3 of those the evidence page *was* retrieved: all three are Ulta
  Beauty questions about "FY2023", a period the report calls fiscal 2022, and the model declines rather
  than map one name onto the other. The other 3 refusals (Adobe's margins and cash conversion, 3M's quick
  ratio) need figures from statement pages that retrieval did not find.
- **The calculator did not help this model on this set.** When it was used it computed exactly what it was
  asked, but the model asked for the wrong operation twice: a dollar difference where the expected answer
  was a percentage change. On the hand-checked comparison questions in
  [sample-questions.md](sample-questions.md) it gives the right result with both figures and their pages.
- **These are small samples.** One question moves a development result by 7 points and a test result by
  17. Treat the differences as directions to investigate, not settled findings.

## How answers are scored

- **Evidence retrieved:** one of the 8 passages sent to the model is on a page FinanceBench lists as evidence.
- **Answer correct:** an answer that is a single figure is compared by rule, after unit conversion and
  within 1% (FinanceBench's bare dollar figures are in millions). Prose answers are graded by an
  **automated judge** model against the reference answer; its reason is saved with every verdict. Spot
  checks found it sometimes inconsistent: it graded two nearly identical store-count answers differently.
- **Citation supported:** a passage the answer cites is on an expected evidence page, or quotes the
  expected figure.
- **"I don't know"** counts as incorrect.

## Reproduce a run

```sh
cd backend
python -m app.evaluation prepare                 # download the 20 questions and 10 PDFs (about 10 MB)
python -m app.evaluation ingest                  # process the reports with Docling (about 35 minutes on a CPU)
python -m app.evaluation run --split dev --retrieval hybrid_rerank
python -m app.evaluation rescore all             # grade saved runs again with the current rules
```

Runs are saved in `data/evaluation/runs/<run id>/` as `results.json` and a readable `report.md`, and
shown on the app's **Evaluation** page, where you can add a note to each failed question.
Question ids and splits are in [`data/evaluation/subset_ids.json`](../data/evaluation/subset_ids.json).

## Limitations and history

- The free Gemini tier allows 20 requests a day for each Flash model, so the benchmark uses a Flash-Lite
  model. A larger model would likely refuse less often.
- FinanceBench's repository states no licence, so its PDFs and full question file are not committed;
  `prepare` downloads them.
- Earlier runs are kept in `data/evaluation/runs/_archive/`. They used default sampling temperature and,
  before a fix, a judge whose replies were not always read; their numbers are not comparable with the
  ones above.
