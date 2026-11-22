"""Cross-encoder reranking: score each (question, passage) pair together and reorder the candidates."""
import os
from functools import lru_cache

MODEL_NAME = os.getenv('FINSIGHT_RERANKER_MODEL', 'cross-encoder/ms-marco-MiniLM-L-6-v2')


@lru_cache(maxsize=1)
def cross_encoder():
    from sentence_transformers import CrossEncoder
    return CrossEncoder(MODEL_NAME, device='cpu', max_length=512)


def rerank(question: str, texts: list[str]) -> list[float]:
    if not texts:
        return []
    return [float(score) for score in cross_encoder().predict([(question, text) for text in texts], batch_size=16)]
