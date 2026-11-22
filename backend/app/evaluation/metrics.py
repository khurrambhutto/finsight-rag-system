"""Score one answer: number matching, evidence retrieval and citation support."""
import re
from dataclasses import dataclass

SCALES = {
    'thousand': 1e3, 'thousands': 1e3, 'k': 1e3,
    'million': 1e6, 'millions': 1e6, 'mn': 1e6, 'mm': 1e6, 'm': 1e6,
    'billion': 1e9, 'billions': 1e9, 'bn': 1e9, 'b': 1e9,
    'trillion': 1e12, 'tn': 1e12,
}
NUMBER = re.compile(
    r'(?P<neg>\(|-|−)?\$?\s?(?P<num>\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)\)?\s?'
    r'(?P<unit>%|percent\b|thousands?\b|millions?\b|billions?\b|trillion\b|mn\b|mm\b|bn\b|tn\b|[kmb]\b)?',
    re.I)
YEAR = re.compile(r'^(19|20)\d{2}$')
WORD = re.compile(r'[A-Za-z]{3,}')


@dataclass(frozen=True)
class Quantity:
    value: float          # the number as written
    scale: float          # 1, 1e3, 1e6 ...; 1 when no scale word follows
    percent: bool

    @property
    def absolute(self) -> float:
        return self.value * self.scale


def quantities(text: str) -> list[Quantity]:
    """Every number in the text with its sign, scale and percent marker. Bare years are skipped."""
    found = []
    for match in NUMBER.finditer(text):
        raw = match['num'].replace(',', '')
        unit = (match['unit'] or '').lower()
        if YEAR.match(raw) and not unit and '$' not in match.group(0):
            continue
        value = float(raw) * (-1 if match['neg'] else 1)
        percent = unit in ('%', 'percent')
        found.append(Quantity(value, 1.0 if percent else SCALES.get(unit, 1.0), percent))
    return found


def is_numeric_answer(answer: str) -> bool:
    """True when the expected answer is essentially a single figure, e.g. '$11588.00' or '3.46'."""
    stripped = NUMBER.sub(' ', answer)
    return bool(quantities(answer)) and len(WORD.findall(stripped)) <= 2


def same_quantity(expected: Quantity, got: Quantity, tolerance: float = 0.01) -> bool:
    """Equal within 1% (rounding), treating '5 million' and '5,000,000' as the same figure.

    When only one side states a scale, the bare number is also compared as written, because
    FinanceBench often gives '$11588.00' for a figure the report states in millions."""
    if expected.percent != got.percent:
        return False
    candidates = [(expected.absolute, got.absolute)]
    if got.scale == 1:
        candidates.append((expected.value, got.value))
    if expected.scale == 1 and got.scale > 1 and not expected.percent:
        # A bare benchmark figure such as '$5466.00' is in millions: compare the answer in millions too.
        candidates.append((expected.value, got.absolute / 1e6))
    for want, have in candidates:
        if want == 0:
            if abs(have) < 1e-9:
                return True
        elif abs(want - have) <= tolerance * abs(want):
            return True
    return False


def numbers_match(expected_answer: str, generated: str) -> bool:
    """Every figure in the expected answer appears in the generated answer."""
    expected = quantities(expected_answer)
    got = quantities(generated)
    return bool(expected) and all(any(same_quantity(e, g) for g in got) for e in expected)


def pages(passages) -> list[int]:
    return sorted({p['page'] for p in passages})


def evidence_retrieved(expected_pages, retrieved) -> bool:
    return bool(set(expected_pages) & set(pages(retrieved)))


def citation_supported(expected_pages, expected_answer: str, citations) -> bool:
    """A citation supports the answer when it is on an expected evidence page, or quotes the expected figure."""
    if not citations:
        return False
    if set(expected_pages) & set(pages(citations)):
        return True
    figures = [q for q in quantities(expected_answer) if abs(q.value) >= 10]
    return bool(figures) and any(any(same_quantity(f, q) for q in quantities(c['text'])) for c in citations for f in figures)
