# Evaluation run 20261122-132626-test-hybrid_rerank

- Questions: 6 (test split of the FinanceBench subset)
- Retrieval: `hybrid_rerank`, embeddings `sentence-transformers/all-MiniLM-L6-v2`, reranker `cross-encoder/ms-marco-MiniLM-L-6-v2`
- Answer model: `gemini/gemini-flash-lite-latest`
- Prose answers judged by an automated judge (`gemini/gemini-3.1-flash-lite`): 4 of 6. Figures are compared by rule.

| Metric | Result |
|---|---|
| Evidence retrieval rate | 50% |
| Answer accuracy | 67% |
| Citation support rate | 33% |
| Median latency | 4.68 s |
| Errors | 0 |

## Questions

| Question | Type | Evidence pages | Retrieved pages | Evidence | Correct | Cited | Latency |
|---|---|---|---|---|---|---|---|
| financebench_id_01275 | domain-relevant | [42] | [18, 29, 42] | yes | yes | yes | 34.8 s |
| financebench_id_00685 | domain-relevant | [40] | [8, 26, 32, 36, 50, 69] | no | no | no | 2.14 s |
| financebench_id_01077 | domain-relevant | [51] | [4, 6, 22, 23, 32, 36, 38, 44] | no | yes | no | 1.54 s |
| financebench_id_01928 | novel-generated | [12] | [1, 2, 7, 11, 12] | yes | yes | yes | 7.22 s |
| financebench_id_01930 | novel-generated | [10] | [1, 2, 3, 6, 7, 8] | no | yes | no | 1.78 s |
| financebench_id_04080 | metrics-generated | [59, 61] | [37, 57, 59, 60, 61, 70, 98, 99] | yes | no | no | 28.18 s |

## Failed questions

### financebench_id_00685 (Best Buy)

**Question:** Are Best Buy's gross margins historically consistent (not fluctuating more than roughly 2% each year)? If gross margins are not a relevant metric for a company like this, then please state that and explain why.

**Expected:** Yes, the margins have been consistent, there has been a minor decline of 1.1% in gross margins between FY2022 and FY2023.

**Generated:** I don’t know based on the information in the selected report.

**Expected evidence pages:** [40]. **Retrieved:** [8, 26, 32, 36, 50, 69]. **Cited:** [].

**Judge (rule):** No answer was produced.

### financebench_id_04080 (Nike)

**Question:** When primarily referencing the income statement and the statement of financial position, what is the FY2021 inventory turnover ratio for Nike? Inventory turnover ratio is defined as: (FY2021 COGS) / (average inventory between FY2020 and FY2021). Round your answer to two decimal places.

**Expected:** 3.46

**Generated:** I don’t know based on the information in the selected report.

**Expected evidence pages:** [59, 61]. **Retrieved:** [37, 57, 59, 60, 61, 70, 98, 99]. **Cited:** [].

**Judge (rule):** No answer was produced.

