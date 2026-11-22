# Evaluation run 20261122-133615-test-hybrid

- Questions: 6 (test split of the FinanceBench subset)
- Retrieval: `hybrid`, embeddings `sentence-transformers/all-MiniLM-L6-v2`
- Answer model: `gemini/gemini-flash-lite-latest`
- Prose answers judged by an automated judge (`gemini/gemini-3.1-flash-lite`): 4 of 6. Figures are compared by rule.

| Metric | Result |
|---|---|
| Evidence retrieval rate | 67% |
| Answer accuracy | 83% |
| Citation support rate | 67% |
| Median latency | 7.17 s |
| Errors | 0 |

## Questions

| Question | Type | Evidence pages | Retrieved pages | Evidence | Correct | Cited | Latency |
|---|---|---|---|---|---|---|---|
| financebench_id_01275 | domain-relevant | [42] | [29, 42, 55] | yes | yes | yes | 6.92 s |
| financebench_id_00685 | domain-relevant | [40] | [8, 21, 25, 26, 28, 60, 70] | no | no | no | 1.16 s |
| financebench_id_01077 | domain-relevant | [51] | [12, 42, 44] | no | yes | no | 8.73 s |
| financebench_id_01928 | novel-generated | [12] | [1, 2, 7, 11, 12] | yes | yes | yes | 7.42 s |
| financebench_id_01930 | novel-generated | [10] | [2, 3, 4, 7, 10] | yes | yes | yes | 4.84 s |
| financebench_id_04080 | metrics-generated | [59, 61] | [32, 57, 59, 61, 67, 70] | yes | yes | yes | 10.48 s |

## Failed questions

### financebench_id_00685 (Best Buy)

**Question:** Are Best Buy's gross margins historically consistent (not fluctuating more than roughly 2% each year)? If gross margins are not a relevant metric for a company like this, then please state that and explain why.

**Expected:** Yes, the margins have been consistent, there has been a minor decline of 1.1% in gross margins between FY2022 and FY2023.

**Generated:** I don’t know based on the information in the selected report.

**Expected evidence pages:** [40]. **Retrieved:** [8, 21, 25, 26, 28, 60, 70]. **Cited:** [].

**Judge (rule):** No answer was produced.

