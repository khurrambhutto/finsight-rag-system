import unittest
from unittest.mock import patch

from qdrant_client import QdrantClient

from app.retrieval.keyword import BM25, tokens
from app.retrieval.search import Hit, fuse, search
from tests.test_retrieval import TestEncoder


class KeywordTests(unittest.TestCase):
    def test_exact_terms_rank_first(self):
        index = BM25(['Operating income increased 24%', 'Revenue grew in the cloud', 'Operating expenses fell'])
        self.assertEqual(index.top('operating income', 3)[0][0], 0)

    def test_numbers_keep_their_separators_out(self):
        self.assertIn('245122', tokens('Revenue was 245,122'))

    def test_no_match_returns_nothing(self):
        self.assertEqual(BM25(['alpha beta']).top('gamma', 5), [])


class FusionTests(unittest.TestCase):
    def test_segment_found_by_both_rankers_wins(self):
        a, b, c = ({'chunk_id': x, 'text': x} for x in 'abc')
        fused = fuse(('dense', [Hit(a), Hit(b)]), ('keyword', [Hit(b), Hit(c)]))
        self.assertEqual(fused[0].payload['chunk_id'], 'b')
        self.assertEqual(sorted(fused[0].sources), ['dense', 'keyword'])


class HybridSearchTests(unittest.TestCase):
    def setUp(self):
        store = QdrantClient(':memory:')
        self.addCleanup(store.close)
        self.enterContext(patch('app.retrieval.search.client', return_value=store))
        self.enterContext(patch('app.retrieval.search.embedder', return_value=TestEncoder()))
        self.document = {'id': 'report', 'company': 'Acme', 'year': 2023}
        self.chunks = [
            {'id': 'a', 'page': 5, 'section': 'Liquidity', 'content_type': 'text', 'text': 'Cash flow was stable.'},
            {'id': 'b', 'page': 9, 'section': 'Debt', 'content_type': 'text', 'text': 'The quick ratio was 0.96 at quarter end.'},
        ]

    def test_hybrid_finds_the_exact_term(self):
        passages = search(self.document, self.chunks, 'quick ratio', mode='hybrid')
        self.assertEqual(passages[0]['page'], 9)

    def test_rerank_orders_by_cross_encoder(self):
        with patch('app.retrieval.search.rerank', side_effect=lambda q, texts: [1.0 if 'Cash' in t else 0.0 for t in texts]):
            passages = search(self.document, self.chunks, 'quick ratio', mode='hybrid_rerank')
        self.assertEqual(passages[0]['page'], 5)

    def test_unknown_mode_is_rejected(self):
        with self.assertRaises(ValueError):
            search(self.document, self.chunks, 'x', mode='magic')


if __name__ == '__main__':
    unittest.main()
