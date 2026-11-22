# FinSight AI

FinSight answers questions about company annual reports and shows where each answer came from. Upload a
report as a PDF, ask a question in plain English, and every answer lists the pages it used; each citation
opens the original page. Comparisons such as "How much did revenue grow?" are calculated by FinSight
itself, with both figures and their pages shown.

It is a retrieval-augmented generation (RAG) project, measured on the public FinanceBench benchmark.

![FinSight answering a revenue question with a verified calculation and the cited table](docs/screenshots/answer.png)

## What it does

- **Cited answers.** Every answer names the passages it used. Hover a citation to highlight its passage
  in the margin; click it to open the PDF at that page.
- **Checked calculations.** The model may only *request* a calculation (percentage change, difference,
  sum, ratio or share) on cited figures. FinSight checks that each figure appears in its passage, puts the
  figures in one unit, refuses zero denominators, mixed amounts and percentages, or figures dated after the
  report, and only then calculates.
- **Text and tables.** Docling extracts headings, paragraphs and tables page by page; tables stay tables.
- **Hybrid search.** Dense embeddings and BM25 keyword search, fused and reranked by a cross-encoder.
- **Your choice of model.** A free OpenRouter model, Google Gemini, or a local Ollama model.
- **Evaluation page.** Compare runs on FinanceBench questions, read every answer beside the expected one,
  and note why each failure happened.

## Results

Measured on 20 FinanceBench questions (14 to compare setups, 6 held out), answer model
`gemini-flash-lite-latest` at temperature 0. Full method and analysis: [docs/evaluation-results.md](docs/evaluation-results.md).

| Retrieval (development questions) | Evidence retrieved | Answer correct | Citation supported |
|---|---|---|---|
| Dense | 71% | 36% | 36% |
| Dense + keyword | 79% | 43% | 36% |
| **Dense + keyword + rerank** | 71% | **50%** | **50%** |

On the 6 held-out test questions the chosen setup answered 4 correctly (67%). Most failures are
"I don't know" answers rather than wrong figures. Prose answers are graded by an automated judge model,
labelled as such in every result; single figures are compared by rule.

## How it works

```text
Upload PDF ──> Docling (text, tables, page numbers) ──> passages in SQLite ──> embeddings in Qdrant

Question ──> dense search + BM25 keyword search ──> fused ──> cross-encoder rerank
         ──> 8 passages with page context ──> model ──> answer + citation ids (+ calculation request)
         ──> citations checked ──> calculation verified and run ──> answer with pages
```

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
| Deployment | Docker Compose with nginx |

## Run it with Docker

```sh
cp .env.example .env          # add GEMINI_API_KEY or OPENROUTER_API_KEY
docker compose up -d --build
```

Open <http://localhost:8080>. The first question downloads the embedding and reranking models, and the
first upload downloads Docling's models, so both take a minute. To answer with a local model instead:

```sh
docker compose --profile ollama up -d
docker compose exec ollama ollama pull bonsai-2:2b
```

On Linux with an NVIDIA GPU, add `-f docker-compose.yml -f docker-compose.gpu.yml` to those commands.

## Run it for development

Requirements: Python 3.10+, Node.js 20.19+ or 22.12+, Docker, and an API key or enough memory for Ollama.
Docling needs a few gigabytes of memory; a 100-page report takes about 5 minutes to process on a CPU.

```sh
docker compose up -d qdrant

python3 -m venv .venv && source .venv/bin/activate
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
pip install -r backend/requirements.txt
uvicorn app.main:app --app-dir backend --reload --env-file .env

cd frontend && npm install && npm run dev
```

Open <http://localhost:5173>. API documentation is at <http://127.0.0.1:8000/docs>.
[docs/sample-questions.md](docs/sample-questions.md) lists questions with checked answers for a demo.

## Configuration

Set these in `.env` (see [.env.example](.env.example)).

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

A key entered in the app is kept in the browser's local storage and sent with each question. OpenRouter
and Gemini receive the question and the retrieved passages. With Ollama and the default local endpoints,
everything runs on your machine.

## Evaluate

```sh
cd backend
python -m app.evaluation prepare                                  # 20 questions and 10 PDFs
python -m app.evaluation ingest                                   # process the reports
python -m app.evaluation run --split dev --retrieval hybrid_rerank
python -m app.evaluation run --split dev --retrieval hybrid_rerank --calculator
```

Each run is saved in `data/evaluation/runs/` with its configuration, every answer and a Markdown report,
and appears on the **Evaluation** page.

## API

| Endpoint | Purpose |
|---|---|
| `POST /documents` | Upload a PDF and start processing |
| `GET /documents` | List reports and their status |
| `POST /documents/{id}/process` | Process a report again |
| `GET /documents/{id}/chunks` | List extracted passages |
| `GET /documents/{id}/file` | Open the original PDF |
| `POST /questions` | Ask a question about one report |
| `GET /models/openrouter`, `GET /models/gemini` | List answer models |
| `GET /evaluations`, `GET /evaluations/{run_id}` | List runs, read one run |
| `PUT /evaluations/{run_id}/notes` | Save a note on a question in a run |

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
cd backend && python -m unittest discover -s tests
cd frontend && npm run build
```

## Limitations

- Answers can still misread a figure or cite a passage that does not support it. Check the linked page.
- Items that span two PDF pages are skipped, because they cannot be tied to one page; complex table
  headers can be extracted imperfectly.
- Questions target one report at a time.
- The benchmark is small (20 questions) and uses a Flash-Lite model because of free-tier limits; prose
  answers are graded by an automated judge that is sometimes inconsistent.
- FinanceBench's repository states no licence, so its PDFs and question file are downloaded, not committed.
