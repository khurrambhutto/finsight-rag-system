import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

import app.main  # noqa: F401  (loads the app and its routers before patching)


class EvaluationApiTests(unittest.TestCase):
    def setUp(self):
        self.runs = Path(tempfile.mkdtemp())
        folder = self.runs / 'run-1'
        folder.mkdir()
        (folder / 'results.json').write_text(json.dumps({
            'config': {'run_id': 'run-1'}, 'summary': {'questions': 1},
            'results': [{'question_id': 'q1', 'answer_correct': False}]}))
        self.enterContext(patch('app.api.evaluations.RUNS', self.runs))
        from app.main import app
        self.client = TestClient(app)

    def test_list_and_read(self):
        self.assertEqual(self.client.get('/evaluations').json()[0]['config']['run_id'], 'run-1')
        self.assertEqual(self.client.get('/evaluations/run-1').json()['results'][0]['note'], '')

    def test_notes_round_trip(self):
        self.client.put('/evaluations/run-1/notes', json={'question_id': 'q1', 'note': 'Table header split across pages.'})
        self.assertEqual(self.client.get('/evaluations/run-1').json()['results'][0]['note'], 'Table header split across pages.')

    def test_unknown_run_and_path_tricks(self):
        self.assertEqual(self.client.get('/evaluations/missing').status_code, 404)
        self.assertEqual(self.client.get('/evaluations/..%2F..').status_code, 404)
        self.assertEqual(self.client.put('/evaluations/run-1/notes', json={'question_id': 'nope', 'note': 'x'}).status_code, 404)


if __name__ == '__main__':
    unittest.main()
