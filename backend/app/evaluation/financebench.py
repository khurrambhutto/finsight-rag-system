"""Build the FinanceBench subset and load its reports into FinSight's own pipeline."""
import json
import shutil
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from app.main import DATA, REPORTS, connect, init_db

EVALUATION = DATA / 'evaluation'
IDS_FILE = EVALUATION / 'subset_ids.json'
SUBSET_FILE = EVALUATION / 'subset.json'
PDFS = EVALUATION / 'pdfs'
RAW = 'https://raw.githubusercontent.com/patronus-ai/financebench/main'
LFS = 'https://media.githubusercontent.com/media/patronus-ai/financebench/main'


def download(url: str, destination: Path):
    request = urllib.request.Request(url, headers={'User-Agent': 'finsight-evaluation'})
    with urllib.request.urlopen(request, timeout=120) as response, destination.open('wb') as output:
        shutil.copyfileobj(response, output)


def prepare():
    """Download the questions and PDFs named in subset_ids.json and write subset.json (1-based pages)."""
    EVALUATION.mkdir(parents=True, exist_ok=True)
    PDFS.mkdir(exist_ok=True)
    source = EVALUATION / 'financebench_open_source.jsonl'
    if not source.exists():
        download(f'{RAW}/data/financebench_open_source.jsonl', source)
    lines = [line for line in source.read_text().splitlines() if line.strip()]
    records = {row['financebench_id']: row for row in map(json.loads, lines)}
    ids = json.loads(IDS_FILE.read_text())
    questions = []
    for entry in ids['questions']:
        row = records[entry['id']]
        questions.append({
            'id': entry['id'], 'split': entry['split'], 'doc_name': row['doc_name'], 'company': row['company'],
            'question_type': row['question_type'], 'question': row['question'], 'answer': row['answer'],
            # FinanceBench counts pages from 0; Docling and the app count from 1.
            'evidence_pages': sorted({e['evidence_page_num'] + 1 for e in row['evidence']}),
            'evidence_text': [e['evidence_text'] for e in row['evidence']],
        })
    for document in ids['documents']:
        path = PDFS / f"{document['doc_name']}.pdf"
        if not path.exists():
            try:
                download(f"{RAW}/pdfs/{document['doc_name']}.pdf", path)
                if not path.read_bytes().startswith(b'%PDF-'):
                    download(f"{LFS}/pdfs/{document['doc_name']}.pdf", path)
            except Exception:
                path.unlink(missing_ok=True)
                raise
    subset = {**{k: ids[k] for k in ('source', 'licence')}, 'page_index_base': 1,
              'documents': ids['documents'], 'questions': questions}
    SUBSET_FILE.write_text(json.dumps(subset, indent=2))
    return subset


def load_subset():
    if not SUBSET_FILE.exists():
        raise SystemExit('No subset found. Run: python -m app.evaluation prepare')
    return json.loads(SUBSET_FILE.read_text())


def document_id(doc_name: str) -> str:
    return 'fb-' + doc_name.lower()


def ensure_documents(subset, log=print):
    """Register each benchmark report as a normal FinSight document and process it once."""
    from app.ingestion.processing import process_document
    init_db()
    for document in subset['documents']:
        doc_id = document_id(document['doc_name'])
        with connect() as db:
            row = db.execute('SELECT status FROM documents WHERE id = ?', (doc_id,)).fetchone()
            if not row:
                shutil.copyfile(PDFS / f"{document['doc_name']}.pdf", REPORTS / f'{doc_id}.pdf')
                db.execute('INSERT INTO documents (id, filename, company, year, uploaded_at, status) VALUES (?, ?, ?, ?, ?, ?)',
                           (doc_id, f"{document['doc_name']}.pdf", document['company'], document['year'],
                            datetime.now(timezone.utc).isoformat(), 'pending'))
        if row and row['status'] == 'ready':
            continue
        log(f"Processing {document['doc_name']} ({document['pages']} pages)...")
        with connect() as db:
            db.execute("UPDATE documents SET status = 'processing', error = NULL WHERE id = ?", (doc_id,))
        started = datetime.now()
        process_document(doc_id)
        with connect() as db:
            status = db.execute('SELECT status, error FROM documents WHERE id = ?', (doc_id,)).fetchone()
        log(f"  {status['status']} in {(datetime.now() - started).seconds}s" + (f": {status['error']}" if status['error'] else ''))


def load_document(doc_name: str):
    doc_id = document_id(doc_name)
    with connect() as db:
        document = db.execute('SELECT * FROM documents WHERE id = ?', (doc_id,)).fetchone()
        if not document or document['status'] != 'ready':
            raise RuntimeError(f'{doc_name} is not processed. Run: python -m app.evaluation ingest')
        chunks = [dict(row) for row in db.execute(
            'SELECT id, page, section, content_type, text FROM chunks WHERE document_id = ? ORDER BY position', (doc_id,))]
    return dict(document), chunks
