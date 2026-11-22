"""BM25 keyword ranking over a report's search segments, for exact terms such as 'operating income'."""
import math
import re
from collections import Counter

TOKEN = re.compile(r'[a-z0-9]+(?:[.,][0-9]+)*')
STOP = frozenset('a an and are as at be by for from has have in is it its of on or that the this to was were what which with how did does do'.split())


def tokens(text: str) -> list[str]:
    return [t.replace(',', '') for t in TOKEN.findall(text.lower()) if t not in STOP]


class BM25:
    def __init__(self, documents: list[str], k1: float = 1.5, b: float = 0.75):
        self.k1, self.b = k1, b
        self.docs = [Counter(tokens(text)) for text in documents]
        self.lengths = [sum(doc.values()) for doc in self.docs]
        self.average = (sum(self.lengths) / len(self.lengths)) if self.lengths else 0.0
        frequency = Counter(term for doc in self.docs for term in doc)
        total = len(self.docs)
        self.idf = {term: math.log(1 + (total - count + 0.5) / (count + 0.5)) for term, count in frequency.items()}

    def scores(self, query: str) -> list[float]:
        terms = [t for t in set(tokens(query)) if t in self.idf]
        result = []
        for doc, length in zip(self.docs, self.lengths):
            score = 0.0
            norm = self.k1 * (1 - self.b + self.b * length / (self.average or 1))
            for term in terms:
                tf = doc.get(term, 0)
                if tf:
                    score += self.idf[term] * tf * (self.k1 + 1) / (tf + norm)
            result.append(score)
        return result

    def top(self, query: str, limit: int) -> list[tuple[int, float]]:
        ranked = sorted(((i, s) for i, s in enumerate(self.scores(query)) if s > 0), key=lambda pair: -pair[1])
        return ranked[:limit]
