import unittest

from app.evaluation import metrics


class NumberTests(unittest.TestCase):
    def test_scale_words_convert(self):
        self.assertTrue(metrics.numbers_match('5 million', 'It was 5,000,000 dollars.'))
        self.assertTrue(metrics.numbers_match('$2,018mn', 'Adjusted EBITDA was $2.018 billion.'))
        self.assertFalse(metrics.numbers_match('5 million', 'It was 5 billion.'))

    def test_bare_figure_matches_report_scale(self):
        # FinanceBench writes '$11588.00' for a figure the report gives in millions.
        self.assertTrue(metrics.numbers_match('$11588.00', 'Capital expenditure was $11,588 million.'))
        self.assertTrue(metrics.numbers_match('$5466.00', 'Total current liabilities were $5,466,312 thousand.'))
        self.assertFalse(metrics.numbers_match('$5466.00', 'Total current liabilities were $5,466 thousand.'))

    def test_rounding_within_one_percent(self):
        self.assertTrue(metrics.numbers_match('3.46', 'The ratio is about 3.45.'))
        self.assertFalse(metrics.numbers_match('3.46', 'The ratio is 3.2.'))

    def test_percent_does_not_match_plain_number(self):
        self.assertTrue(metrics.numbers_match('36%', 'Gross margin was 36 percent.'))
        self.assertFalse(metrics.numbers_match('36%', 'There were 36 stores.'))

    def test_negative_in_parentheses(self):
        self.assertEqual(metrics.quantities('(1,234)')[0].value, -1234)

    def test_years_are_not_figures(self):
        self.assertEqual(metrics.quantities('In 2023 revenue rose'), [])

    def test_numeric_answer_detection(self):
        self.assertTrue(metrics.is_numeric_answer('$11588.00'))
        self.assertTrue(metrics.is_numeric_answer('3.46'))
        self.assertFalse(metrics.is_numeric_answer('Best Buy generated the most cash flow from operating activities ($1.8 bn)'))


class EvidenceTests(unittest.TestCase):
    def test_evidence_and_citation(self):
        passages = [{'page': 41, 'text': 'Cash from operations was $118.5 billion.'}, {'page': 3, 'text': 'Intro'}]
        self.assertTrue(metrics.evidence_retrieved([41], passages))
        self.assertFalse(metrics.evidence_retrieved([42], passages))
        self.assertTrue(metrics.citation_supported([41], '$118.5 billion', passages[:1]))
        # Off the expected page, but quoting the expected figure, still supports the answer.
        self.assertTrue(metrics.citation_supported([50], '$118.5 billion', passages[:1]))
        self.assertFalse(metrics.citation_supported([50], '$9 billion', passages[:1]))
        self.assertFalse(metrics.citation_supported([41], '$118.5 billion', []))


if __name__ == '__main__':
    unittest.main()
