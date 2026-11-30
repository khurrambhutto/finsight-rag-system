# FinSight AI

FinSight answers questions about company annual reports and shows where each answer came from. Upload a
report as a PDF, ask a question in plain English, and every answer lists the pages it used; each citation
opens the original page. Comparisons such as "How much did revenue grow?" are calculated by FinSight
itself, with both figures and their pages shown.

It is a retrieval-augmented generation (RAG) project, measured on the public
[FinanceBench](https://github.com/patronus-ai/financebench) benchmark.

**Landing page:** <https://khurrambhutto.github.io/finsight-rag-system/>. The app itself needs its backend,
so it runs locally: see [Run it with Docker](#run-it-with-docker).

![FinSight answering a revenue question with a verified calculation and the cited table](docs/screenshots/answer.png)

## Contents

- [What it does](#what-it-does)
- [Results](#results)
- [How it works](#how-it-works)
- [Run it with Docker](#run-it-with-docker)
- [Run it for development](#run-it-for-development)
- [Configuration](#configuration)
- [Evaluate](#evaluate)
- [Project layout](#project-layout)
- [Landing page and GitHub Pages](#landing-page-and-github-pages)
- [API](#api)
- [Tests](#tests)
- [Limitations](#limitations)
- [Data and sources](#data-and-sources)

## What it does

- **Cited answers.** Every answer names the passages it used. Hover a citation to highlight its passage
  in the margin; click it to open the PDF at that page.
- **Checked calculations.** The model may only *request* a calculation (percentage change, difference,
  sum, ratio or share) on cited figures. FinSight checks that each figure appears in its passage, puts the
  figures in one unit, refuses zero denominators, mixed amounts and percentages, or figures dated after the
  report, and only then calculates. The model never runs code.
- **Honest refusals.** When the retrieved passages do not hold the answer, FinSight says so instead of
  guessing.
- **Text and tables.** Docling extracts headings, paragraphs and tables page by page; tables stay tables,
  with their headers.
- **Hybrid search.** Dense embeddings and BM25 keyword search, fused and reranked by a cross-encoder.
- **Your choice of model.** A free OpenRouter model, Google Gemini, or a local Ollama model, chosen in the
  app's settings.
- **Evaluation page.** Compare runs on FinanceBench questions, read every answer beside the expected one,
  and note why each failure happened.

| Ask | Reports | Evaluation |
|---|---|---|
| ![Answer with citations](docs/screenshots/answer.png) | ![Extracted passages](docs/screenshots/passages.png) | ![Evaluation page](docs/screenshots/evaluation.png) |

## Results

Measured on 20 FinanceBench questions: 14 development questions to compare setups, 6 test questions held
out and run once. Answer model `gemini-flash-lite-latest` at temperature 0.

| Retrieval (development questions) | Evidence retrieved | Answer correct | Citation supported |
|---|---|---|---|
| Dense | 71% | 36% | 36% |
| Dense + keyword | 79% | 43% | 36% |
| **Dense + keyword + rerank** | 71% | **50%** | **50%** |

The chosen setup answered 4 of the 6 held-out test questions correctly (67%). Most failures are
"I don't know" answers rather than wrong figures. Single-figure answers are compared by rule; prose answers
are graded by an automated judge model, labelled as such in every result.

The full method, the calculator run, per-question analysis and scoring rules are in
[docs/evaluation-results.md](docs/evaluation-results.md).

## How it works

```text
Upload PDF ──> Docling (text, tables, page numbers) ──> passages in SQLite ──> embeddings in Qdrant

Question ──> dense search + BM25 keyword search ──> fused ──> cross-encoder rerank
         ──> 8 passages with page context ──> model ──> answer + citation ids (+ calculation request)
         ──> citations checked ──> calculation verified and run ──> answer with pages
```

**Document preparation.** `POST /documents` saves the PDF to `data/reports/` and records it in SQLite with
the company and year the user entered. Processing runs in the background, moving the report through
`pending`, `processing`, `ready` or `failed`. Docling splits each page into passages (text or table), and
every passage keeps its physical PDF page number, so a citation opens the page it came from. Passages are
embedded and stored in Qdrant.

**Answering.** The question is embedded and searched against the selected report in Qdrant, and also
scored with BM25. The two rankings are merged by reciprocal rank fusion, and a cross-encoder reorders the
best candidates. The top 8 passages go to the model with their pages, and the model replies in JSON: an
answer, the ids of the passages it used, and optionally a calculation request. FinSight rejects a reply
whose citations point at passages it did not send, then verifies and runs the calculation before returning
the answer.

| Part | Technology |
|---|---|
| Frontend | React, TypeScript, Vite; a static landing page at `/`, the app at `/app/` |
| Backend | Python, FastAPI |
| PDF extraction | Docling |
| Embeddings and reranking | Sentence Transformers (`all-MiniLM-L6-v2`, `ms-marco-MiniLM-L-6-v2`) |
| Vector search | Qdrant |
| Keyword search | BM25, in the backend |
| Answer models | Gemini, OpenRouter (free models) or Ollama |
| Storage | SQLite and the PDFs in `data/` |
| Deployment | Docker Compose with nginx; the landing page on GitHub Pages |

## Run it with Docker

```sh
cp .env.example .env          # add GEMINI_API_KEY or OPENROUTER_API_KEY
docker compose up -d --build
```

Open <http://localhost:8080> for the landing page, or <http://localhost:8080/app/> for the app. Upload a
report on the **Reports** page, wait for it to show as ready, then ask a question on the **Ask** page.
[docs/sample-questions.md](docs/sample-questions.md) lists questions with hand-checked answers for
Microsoft's fiscal 2024 annual report.

The first question downloads the embedding and reranking models, and the first upload downloads Docling's
models, so both take a minute. Processing a 100-page report takes about 5 minutes on a CPU.

To answer with a local model instead of a cloud API:

```sh
docker compose --profile ollama up -d
docker compose exec ollama ollama pull bonsai-2:2b
```

Then choose Ollama in the app's settings. On Linux with an NVIDIA GPU, add
`-f docker-compose.yml -f docker-compose.gpu.yml` to those commands.

## Run it for development

Requirements: Python 3.10+, Node.js 20.19+ or 22.12+, Docker, and an API key or enough memory for Ollama.
Docling needs a few gigabytes of memory.

```sh
docker compose up -d qdrant

python3 -m venv .venv && source .venv/bin/activate
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
pip install -r backend/requirements.txt
uvicorn app.main:app --app-dir backend --reload --env-file .env

cd frontend && npm install && npm run dev
```

Open <http://localhost:5173> for the landing page and <http://localhost:5173/app/> for the app. Vite
proxies `/documents`, `/questions`, `/models` and `/evaluations` to the backend on port 8000. API
documentation is at <http://127.0.0.1:8000/docs>.

## Configuration

Set these in `.env` (copy [.env.example](.env.example)). Every one is optional; with no key, choose Ollama
or enter a key in the app.

| Variable | Default | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | empty | Gemini key kept on the server |
| `OPENROUTER_API_KEY` | empty | OpenRouter key kept on the server |
| `QDRANT_URL` | `http://127.0.0.1:6333` | Qdrant endpoint |
| `OLLAMA_URL` | `http://127.0.0.1:11434` | Ollama endpoint |
| `OLLAMA_MODEL` | `bonsai-2:2b` | Local answer model |
| `FINSIGHT_EMBEDDING_MODEL` | `sentence-transformers/all-MiniLM-L6-v2` | Embedding model |
| `FINSIGHT_RERANKER_MODEL` | `cross-encoder/ms-marco-MiniLM-L-6-v2` | Reranking model |
| `FINSIGHT_RETRIEVAL` | `hybrid_rerank` | Retrieval: `dense`, `hybrid` or `hybrid_rerank` (the best measured) |
| `FINSIGHT_DATA_DIR` | `data/` | Where PDFs, SQLite and evaluation runs are stored |

Changing the embedding model means processing existing reports again: their vectors were made by the old
model.

**Where your data goes.** A key entered in the app is kept in the browser's local storage and sent with
each question. OpenRouter and Gemini receive the question and the retrieved passages. With Ollama and the
default local endpoints, everything runs on your machine.

## Evaluate

The evaluation runs a fixed FinanceBench subset through the same pipeline the app uses, scores every
answer, and saves the run. It needs `GEMINI_API_KEY`, because both the answer model and the judge are
Gemini models.

```sh
cd backend
python -m app.evaluation prepare                                  # download 20 questions and 10 PDFs
python -m app.evaluation ingest                                   # process the reports (about 35 minutes on a CPU)
python -m app.evaluation run --split dev --retrieval hybrid_rerank
python -m app.evaluation run --split dev --retrieval hybrid_rerank --calculator
python -m app.evaluation rescore all                              # grade saved runs again, no new answers
```

`python -m app.evaluation run --help` lists the other options (answer model, judge model, pause between
questions for rate limits). The question ids and their dev or test split are in
[data/evaluation/subset_ids.json](data/evaluation/subset_ids.json); keep the test split for a final run
once the setup is fixed.

Each run is saved in `data/evaluation/runs/<run id>/` as `results.json` and a readable `report.md`, and
appears on the app's **Evaluation** page, where you can note why each failed question failed. Judge verdicts
are cached in `data/evaluation/judge_cache.json`, so rescoring does not spend API quota on answers already
graded.

## Project layout

```text
backend/app/
  main.py            FastAPI app, SQLite schema, document upload and file endpoints
  api/               questions, evaluations and model-list routes
  ingestion/         Docling PDF parsing into page-grounded passages; background processing
  retrieval/         dense search (Qdrant), BM25, fusion, cross-encoder reranking, context assembly
  generation/        prompts, answer parsing, calculator, and the Gemini, OpenRouter and Ollama clients
  evaluation/        FinanceBench subset, runner, metrics, automated judge, Markdown reports, CLI
backend/tests/       unittest suite; runs without Qdrant, models or network

frontend/
  index.html         landing page (static HTML)
  public/assets/     the landing page's styles, scripts and icons, served as-is
  app/index.html     entry for the React app at /app/
  src/components/    ask, reports, evaluation, settings and shell views
  src/services/      API calls, one file per backend area
  src/styles/        CSS, split by view, with shared tokens in tokens.css

data/
  reports/           uploaded PDFs (not committed)
  evaluation/        subset ids, judge cache and saved runs
docs/                evaluation results, sample questions, screenshots
```

App bundles build into `static/` rather than `assets/`, so they never collide with the landing page's
files in `public/assets/`. The original project plan is in [plan.md](plan.md); coding and UI rules for
contributors and coding agents are in [AGENTS.md](AGENTS.md).

## Landing page and GitHub Pages

The landing page is published to GitHub Pages by
[.github/workflows/pages.yml](.github/workflows/pages.yml) on every push to `main` that changes
`frontend/`. It can also be started by hand from the repository's Actions tab.

The workflow runs `npm run build:pages`, which builds only the landing page into `frontend/dist-pages/`.
That build differs from the normal one in two ways:

- Paths are prefixed with `/finsight-rag-system/`, the repository's Pages address.
- The "Try the demo" buttons link to [Run it with Docker](#run-it-with-docker), because Pages serves static
  files only and the app needs its backend.

Reference landing-page files with root paths such as `/assets/...` in `index.html`, and with paths relative
to the script inside `public/assets/` scripts; both forms work locally and on Pages. To check a Pages build
locally, run `npm run build:pages` and open `frontend/dist-pages/index.html` through a server that serves
it under `/finsight-rag-system/`.

## API

| Endpoint | Purpose |
|---|---|
| `POST /documents` | Upload a PDF with its company and year, and start processing |
| `GET /documents` | List reports and their status |
| `POST /documents/{id}/process` | Process a report again |
| `GET /documents/{id}/chunks` | List extracted passages |
| `GET /documents/{id}/file` | Open the original PDF; add `#page=N` to open a page |
| `POST /questions` | Ask a question about one report |
| `GET /models/openrouter`, `GET /models/gemini` | List answer models |
| `GET /evaluations`, `GET /evaluations/{run_id}` | List runs, read one run |
| `PUT /evaluations/{run_id}/notes` | Save a note on a question in a run |

A question request:

```json
{
  "question": "What was the percentage increase in revenue from 2023 to 2024?",
  "document_id": "your-document-id",
  "generation": { "provider": "gemini", "model": "gemini-3.5-flash" },
  "retrieval_mode": "hybrid_rerank"
}
```

The response holds the answer, its citations, the retrieved passages, the model name and, when one was
run, the calculation with its inputs, pages, formula and result.

## Tests

```sh
cd backend && python -m unittest discover -s tests   # 57 tests; no Qdrant, models or network needed
cd frontend && npm run build                          # type-checks and builds both pages
cd frontend && npm run build:pages                    # the GitHub Pages build
```

## Limitations

- Answers can still misread a figure or cite a passage that does not support it. Check the linked page.
- Items that span two PDF pages are skipped, because they cannot be tied to one page; complex table
  headers can be extracted imperfectly.
- Questions target one report at a time.
- The benchmark is small (20 questions) and uses a Flash-Lite model because of free-tier limits; prose
  answers are graded by an automated judge that is sometimes inconsistent.
- The live landing page is static; the app runs only where its backend runs.

## Data and sources

- [FinanceBench](https://github.com/patronus-ai/financebench): the benchmark questions and reports. Its
  repository states no licence, so its PDFs and question file are downloaded by `prepare`, not committed.
- [Microsoft annual reports](https://www.microsoft.com/investor/reports/ar25/): the demo report used in
  [docs/sample-questions.md](docs/sample-questions.md).
- [Docling](https://docling.ai/), [Qdrant](https://qdrant.tech/),
  [Sentence Transformers](https://www.sbert.net/), [Ollama](https://ollama.com/).
