"""A small, controlled calculator for comparing report figures.

The model never runs code. It may only name one operation and the figures to use, each tied to a
cited passage. Every figure is checked against that passage, put into the same unit, and only then
calculated here. Anything that cannot be verified is reported instead of guessed."""
from dataclasses import dataclass, field
from decimal import Decimal, InvalidOperation

from app.evaluation.metrics import SCALES, quantities, same_quantity, Quantity

OPERATIONS = {
    'percent_change': ('Percentage change', '(b - a) / a × 100', 2),
    'difference': ('Difference', 'b - a', 2),
    'sum': ('Sum', 'a + b + …', None),
    'ratio': ('Ratio', 'a / b', 2),
    'share': ('Share of total', 'a / b × 100', 2),
}
UNIT_NAMES = {1.0: '', 1e3: 'thousand', 1e6: 'million', 1e9: 'billion', 1e12: 'trillion'}


class CalculationError(ValueError):
    """A figure is missing, unverifiable or unusable. The message says what to fix."""


@dataclass
class Figure:
    label: str
    value: Decimal
    unit: str                 # 'million', 'billion', 'percent', '' ...
    page: int
    year: int | None = None

    @property
    def scale(self) -> Decimal:
        return Decimal(str(SCALES.get(self.unit, 1.0))) if self.unit != 'percent' else Decimal(1)


@dataclass
class Calculation:
    operation: str
    name: str
    formula: str
    figures: list[Figure]
    result: Decimal
    unit: str
    problems: list[str] = field(default_factory=list)

    def formatted(self) -> str:
        value = f'{self.result:,.2f}'.rstrip('0').rstrip('.') if self.result % 1 else f'{self.result:,.0f}'
        if self.unit == 'percent':
            return f'{value}%'
        return f'{value} {self.unit}'.strip()

    def as_dict(self):
        return {'operation': self.operation, 'name': self.name, 'formula': self.formula,
                'inputs': [{'label': f.label, 'value': str(f.value), 'unit': f.unit, 'page': f.page, 'year': f.year}
                           for f in self.figures],
                'result': str(self.result), 'unit': self.unit, 'display': self.formatted()}


def parse_figure(raw: dict, passages: list[dict], document_year: int | None) -> Figure:
    label = str(raw.get('label') or 'Figure').strip()[:80]
    try:
        value = Decimal(str(raw['value']).replace(',', ''))
    except (KeyError, InvalidOperation):
        raise CalculationError(f'The value for “{label}” is missing or not a number.') from None
    unit = str(raw.get('unit') or '').lower().strip()
    unit = {'%': 'percent', 'thousands': 'thousand', 'millions': 'million', 'billions': 'billion', 'units': ''}.get(unit, unit)
    if unit not in ('', 'percent') and unit not in SCALES:
        raise CalculationError(f'The unit “{unit}” for “{label}” is not one FinSight can convert.')
    citation = raw.get('citation')
    if not isinstance(citation, int) or not 1 <= citation <= len(passages):
        raise CalculationError(f'“{label}” is not tied to a cited passage, so it cannot be checked.')
    passage = passages[citation - 1]
    wanted = Quantity(float(value), 1.0, unit == 'percent')
    if not any(same_quantity(wanted, Quantity(q.value, 1.0, q.percent), tolerance=0.0005) for q in quantities(passage['text'])):
        raise CalculationError(f'{label} ({value}) does not appear on page {passage["page"]}, the passage it cites.')
    year = raw.get('year')
    year = int(year) if isinstance(year, (int, str)) and str(year).isdigit() else None
    if year and document_year and year > document_year:
        raise CalculationError(f'{label} is for {year}, after the {document_year} report it was taken from.')
    return Figure(label, value, unit, passage['page'], year)


def calculate(request: dict, passages: list[dict], document_year: int | None = None) -> Calculation:
    operation = request.get('operation')
    if operation not in OPERATIONS:
        raise CalculationError(f'“{operation}” is not an operation FinSight can do.')
    raw = request.get('inputs') or []
    if len(raw) < 2 or (operation != 'sum' and len(raw) != 2):
        raise CalculationError('The calculation needs exactly two figures' + (' or more.' if operation == 'sum' else '.'))
    figures = [parse_figure(item, passages, document_year) for item in raw]
    percents = {f.unit == 'percent' for f in figures}
    if len(percents) > 1:
        raise CalculationError('One figure is a percentage and another is an amount, so they cannot be combined.')
    # Bring every amount to the largest stated unit, e.g. thousands and millions both to millions.
    if percents == {True}:
        target, values = 'percent', [f.value for f in figures]
    else:
        target_scale = max(f.scale for f in figures)
        target = UNIT_NAMES.get(float(target_scale), '')
        values = [f.value * f.scale / target_scale for f in figures]
    a, b = values[0], values[-1]
    name, formula, places = OPERATIONS[operation]
    if operation == 'percent_change':
        if a == 0:
            raise CalculationError(f'{figures[0].label} is zero, so a percentage change cannot be calculated.')
        result, unit = (b - a) / abs(a) * 100, 'percent'
    elif operation == 'difference':
        result, unit = b - a, target
    elif operation == 'sum':
        result, unit = sum(values), target
    elif operation == 'ratio':
        if b == 0:
            raise CalculationError(f'{figures[1].label} is zero, so the ratio cannot be calculated.')
        result, unit = a / b, ''
    else:
        if b == 0:
            raise CalculationError(f'{figures[1].label} is zero, so the share cannot be calculated.')
        result, unit = a / b * 100, 'percent'
    if places is not None:
        result = result.quantize(Decimal(1).scaleb(-places))
    return Calculation(operation, name, formula, figures, result, unit)
