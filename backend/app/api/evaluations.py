"""Read saved evaluation runs and keep reviewer notes beside them."""
import json
import re

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.main import DATA

RUNS = DATA / 'evaluation' / 'runs'

router = APIRouter()
RUN_ID = re.compile(r'^[A-Za-z0-9_.-]+$')


def run_folder(run_id: str):
    folder = RUNS / run_id
    if not RUN_ID.match(run_id) or not (folder / 'results.json').exists():
        raise HTTPException(404, 'Evaluation run not found.')
    return folder


def read_notes(folder):
    path = folder / 'notes.json'
    return json.loads(path.read_text()) if path.exists() else {}


@router.get('/evaluations')
def list_runs():
    runs = []
    for path in sorted(RUNS.glob('*/results.json'), reverse=True) if RUNS.exists() else []:
        data = json.loads(path.read_text())
        runs.append({'config': data['config'], 'summary': data['summary']})
    return runs


@router.get('/evaluations/{run_id}')
def get_run(run_id: str):
    folder = run_folder(run_id)
    data = json.loads((folder / 'results.json').read_text())
    notes = read_notes(folder)
    for result in data['results']:
        result['note'] = notes.get(result['question_id'], '')
    return data


class Note(BaseModel):
    question_id: str = Field(min_length=1, max_length=100)
    note: str = Field(max_length=2000)


@router.put('/evaluations/{run_id}/notes')
def save_note(run_id: str, body: Note):
    folder = run_folder(run_id)
    data = json.loads((folder / 'results.json').read_text())
    if body.question_id not in {r['question_id'] for r in data['results']}:
        raise HTTPException(404, 'Question not found in this run.')
    notes = read_notes(folder)
    if body.note.strip():
        notes[body.question_id] = body.note.strip()
    else:
        notes.pop(body.question_id, None)
    (folder / 'notes.json').write_text(json.dumps(notes, indent=2))
    return {'question_id': body.question_id, 'note': notes.get(body.question_id, '')}
