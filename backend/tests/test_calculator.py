import unittest
from decimal import Decimal

from app.generation.calculator import CalculationError, calculate

PASSAGES = [
    {'page': 35, 'text': '| Revenue | $ 245,122 | $ 211,915 | 16% |'},
    {'page': 12, 'text': 'Segment revenue was 1.5 billion.'},
    {'page': 13, 'text': 'Other revenue was 500 million and a reserve of 0.'},
]


def figure(label, value, unit='million', citation=1, year=None):
    return {'label': label, 'value': value, 'unit': unit, 'citation': citation, 'year': year}


class CalculatorTests(unittest.TestCase):
    def test_percent_change_from_cited_table(self):
        result = calculate({'operation': 'percent_change', 'inputs': [
            figure('Revenue 2023', '211,915', year=2023), figure('Revenue 2024', 245122, year=2024)]}, PASSAGES, 2024)
        self.assertEqual(result.result, Decimal('15.67'))
        self.assertEqual(result.formatted(), '15.67%')
        self.assertEqual([f.page for f in result.figures], [35, 35])

    def test_units_are_converted_before_adding(self):
        result = calculate({'operation': 'sum', 'inputs': [
            figure('Segment', 1.5, 'billion', 2), figure('Other', 500, 'million', 3)]}, PASSAGES)
        self.assertEqual(result.result, Decimal('2.00'))
        self.assertEqual(result.formatted(), '2 billion')

    def test_figure_not_in_its_passage_is_rejected(self):
        with self.assertRaisesRegex(CalculationError, 'does not appear on page 35'):
            calculate({'operation': 'difference', 'inputs': [figure('A', 999), figure('B', 245122)]}, PASSAGES)

    def test_zero_denominator(self):
        with self.assertRaisesRegex(CalculationError, 'zero'):
            calculate({'operation': 'percent_change', 'inputs': [figure('Reserve', 0, citation=3), figure('Other', 500, citation=3)]}, PASSAGES)

    def test_missing_citation_and_unknown_operation(self):
        with self.assertRaisesRegex(CalculationError, 'not tied to a cited passage'):
            calculate({'operation': 'ratio', 'inputs': [figure('A', 245122, citation=None), figure('B', 211915)]}, PASSAGES)
        with self.assertRaisesRegex(CalculationError, 'not an operation'):
            calculate({'operation': 'eval', 'inputs': []}, PASSAGES)

    def test_wrong_year_is_rejected(self):
        with self.assertRaisesRegex(CalculationError, 'after the 2024 report'):
            calculate({'operation': 'difference', 'inputs': [figure('A', 211915, year=2023), figure('B', 245122, year=2025)]}, PASSAGES, 2024)

    def test_percent_and_amount_do_not_mix(self):
        with self.assertRaisesRegex(CalculationError, 'percentage and another is an amount'):
            calculate({'operation': 'difference', 'inputs': [figure('Growth', 16, 'percent'), figure('Revenue', 245122)]}, PASSAGES)


class AnswerCalculationTests(unittest.TestCase):
    def ask(self, payload):
        import json
        from unittest.mock import patch
        from app.generation.config import GeminiConfig
        from app.generation.llm import answer
        with patch('app.generation.gemini.complete', return_value=(json.dumps(payload), 'gemini-test')):
            return answer('How much did revenue grow?', PASSAGES, GeminiConfig(api_key='k'), document={'filename': 'r.pdf', 'company': 'Microsoft', 'year': 2024})

    def test_result_replaces_placeholder_and_cites_inputs(self):
        result = self.ask({'answer': 'Revenue grew {result} from 2023 to 2024.', 'citations': [1], 'calculation': {
            'operation': 'percent_change', 'inputs': [figure('Revenue 2023', '211,915', year=2023), figure('Revenue 2024', '245,122', year=2024)]}})
        self.assertEqual(result.text, 'Revenue grew 15.67% from 2023 to 2024.')
        self.assertEqual(result.calculation['display'], '15.67%')
        self.assertEqual([c['page'] for c in result.citations], [35])

    def test_unit_after_placeholder_is_not_doubled(self):
        result = self.ask({'answer': 'Revenue rose by {result} million.', 'citations': [1], 'calculation': {
            'operation': 'difference', 'inputs': [figure('Revenue 2023', '211,915'), figure('Revenue 2024', '245,122')]}})
        self.assertTrue(result.text.startswith('Revenue rose by 33,207 million'))
        self.assertNotIn('million million', result.text)

    def test_unverifiable_figure_explains_what_is_missing(self):
        result = self.ask({'answer': 'Revenue grew {result}.', 'citations': [1], 'calculation': {
            'operation': 'percent_change', 'inputs': [figure('Revenue 2023', '100'), figure('Revenue 2024', '245,122')]}})
        self.assertIn('could not verify', result.text)
        self.assertTrue(result.text.startswith('Revenue grew an unverified figure.'))
        self.assertIn('does not appear on page 35', result.calculation['error'])


if __name__ == '__main__':
    unittest.main()
