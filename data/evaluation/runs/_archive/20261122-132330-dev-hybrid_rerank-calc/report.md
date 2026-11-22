# Evaluation run 20261122-132330-dev-hybrid_rerank-calc

- Questions: 14 (dev split of the FinanceBench subset)
- Retrieval: `hybrid_rerank`, embeddings `sentence-transformers/all-MiniLM-L6-v2`, reranker `cross-encoder/ms-marco-MiniLM-L-6-v2`
- Answer model: `gemini/gemini-flash-lite-latest`
- Prose answers judged by an automated judge (`gemini/gemini-3.1-flash-lite`): 5 of 14. Figures are compared by rule.

| Metric | Result |
|---|---|
| Evidence retrieval rate | 71% |
| Answer accuracy | 29% |
| Citation support rate | 50% |
| Median latency | 3.16 s |
| Errors | 0 |

## Questions

| Question | Type | Evidence pages | Retrieved pages | Evidence | Correct | Cited | Latency |
|---|---|---|---|---|---|---|---|
| financebench_id_00288 | novel-generated | [20] | [3, 6, 8, 10, 20, 21] | yes | no | yes | 18.99 s |
| financebench_id_00460 | novel-generated | [17] | [8, 14, 17, 19, 27] | yes | no | yes | 4.02 s |
| financebench_id_01902 | novel-generated | [18] | [8, 13, 14, 17, 27] | no | no | no | 1.57 s |
| financebench_id_00605 | novel-generated | [3] | [1, 3, 6, 7, 9] | yes | no | no | 2.13 s |
| financebench_id_00601 | novel-generated | [2] | [1, 2, 3] | yes | no | no | 10.01 s |
| financebench_id_00606 | novel-generated | [2] | [1, 2] | yes | no | no | 2.0 s |
| financebench_id_00438 | domain-relevant | [54] | [20, 23, 29, 33, 40, 45, 64, 82] | no | no | no | 8.22 s |
| financebench_id_00591 | novel-generated | [57] | [3, 6, 10, 12, 13, 15, 40] | no | no | no | 1.98 s |
| financebench_id_00807 | domain-relevant | [5] | [26, 54, 57, 70, 71, 83] | no | no | no | 8.22 s |
| financebench_id_00941 | domain-relevant | [1] | [1, 18, 19, 70, 71, 73] | yes | yes | yes | 7.81 s |
| financebench_id_01858 | novel-generated | [62] | [54, 62, 70, 71, 73, 83] | yes | no | yes | 2.3 s |
| financebench_id_08286 | metrics-generated | [38] | [1, 35, 38, 39, 45, 67, 72, 73] | yes | yes | yes | 1.61 s |
| financebench_id_04209 | metrics-generated | [38] | [30, 38, 39, 45, 51, 58, 64] | yes | yes | yes | 1.63 s |
| financebench_id_03282 | metrics-generated | [45] | [19, 27, 30, 44, 45, 54, 60] | yes | yes | yes | 17.85 s |

## Failed questions

### financebench_id_00288 (Best Buy)

**Question:** Was there any drop in Cash & Cash equivalents between FY 2023 and Q2 of FY2024?

**Expected:** Yes, there was a decline of ~42% between FY2023 and Q2 of FY 2024.

**Generated:** Yes, there was a decrease in cash and cash equivalents from January 28, 2023, when it was $1,874 million, to July 29, 2023 (Q2 of fiscal 2024), when it dropped to $1,093 million, representing a drop of -781 million million.

**Expected evidence pages:** [20]. **Retrieved:** [3, 6, 8, 10, 20, 21]. **Cited:** [3, 8, 20].

**Judge (automated judge (gemini-3.1-flash-lite)):** The candidate incorrectly calculated the percentage change and expressed the absolute difference with an incorrect unit.

### financebench_id_00460 (Best Buy)

**Question:** Was there any change in the number of Best Buy stores between Q2 of FY2024 and FY2023?

**Expected:** Yes, there is decline in number stores by 1.32% from 982 stores in Q2 FY 2023 to 969 by the end of Q2 FY2024.

**Generated:** Yes, there was a change in the number of Best Buy stores. In the Domestic segment, the number of Best Buy stores at the end of the second quarter of fiscal 2023 was 930, and at the end of the second quarter of fiscal 2024 it was 907, representing a difference of -23 stores.

**Expected evidence pages:** [17]. **Retrieved:** [8, 14, 17, 19, 27]. **Cited:** [17].

**Judge (automated judge (gemini-3.1-flash-lite)):** The candidate provides different figures for the number of stores compared to the reference answer.

### financebench_id_01902 (Best Buy)

**Question:** Which Best Buy product category performed the best (by top line) in the domestic (USA) Market during Q2 of FY2024?

**Expected:** The entertainment segment experienced the highest growth of 9% during Q2 FY2024, primarily from gaming division.

**Generated:** In the Domestic segment during Q2 of FY2024 (three months ended July 29, 2023), the product category that performed the best by top line was Computing and Mobile Phones with revenue of $3,674 million.

**Expected evidence pages:** [18]. **Retrieved:** [8, 13, 14, 17, 27]. **Cited:** [13].

**Judge (automated judge (gemini-3.1-flash-lite)):** The candidate identified the highest revenue category rather than the highest growth category as specified in the reference answer.

### financebench_id_00605 (Ulta Beauty)

**Question:** What percent of Ulta Beauty's total spend on stock repurchases for FY 2023 occurred in Q4 of FY2023?

**Expected:** 36%. The answer here assumes FY2023 refers to the 12 months ended on January 28, 2023 (although the company refers to this period as its fiscal 2022.

**Generated:** I don’t know based on the information in the selected report.

**Expected evidence pages:** [3]. **Retrieved:** [1, 3, 6, 7, 9]. **Cited:** [].

**Judge (rule):** No answer was produced.

### financebench_id_00601 (Ulta Beauty)

**Question:** What drove the reduction in SG&A expense as a percent of net sales in FY2023?

**Expected:** Lower marketing expenses and leverage of incentive compensation due to higher sales. The answer here assumes FY2023 refers to the 12 months ended on January 28, 2023 (although the company refers to this period as its fiscal 2022.

**Generated:** I don’t know based on the information in the selected report.

**Expected evidence pages:** [2]. **Retrieved:** [1, 2, 3]. **Cited:** [].

**Judge (rule):** No answer was produced.

### financebench_id_00606 (Ulta Beauty)

**Question:** Did Ulta Beauty's wages expense as a percent of net sales increase or decrease in FY2023?

**Expected:** Wages expense as a percent of net sales increased in FY2023. The answer here assumes FY2023 refers to the 12 months ended on January 28, 2023 (although the company refers to this period as its fiscal 2022.

**Generated:** I don’t know based on the information in the selected report.

**Expected evidence pages:** [2]. **Retrieved:** [1, 2]. **Cited:** [].

**Judge (rule):** No answer was produced.

### financebench_id_00438 (Adobe)

**Question:** Does Adobe have an improving operating margin profile as of FY2022? If operating margin is not a useful metric for a company like this, then state that and explain why.

**Expected:** No the operating margins of Adobe have recently declined from 36.8% in FY 2021 to 34.6% in FY2022. A drop by 2.2% in a year.

**Generated:** I don’t know based on the information in the selected report.

**Expected evidence pages:** [54]. **Retrieved:** [20, 23, 29, 33, 40, 45, 64, 82]. **Cited:** [].

**Judge (rule):** No answer was produced.

### financebench_id_00591 (Adobe)

**Question:** Does Adobe have an improving Free cashflow conversion as of FY2022?

**Expected:** Yes, the FCF conversion (using net income as the denominator) for Adobe has improved by ~13% from 143% in 2021 to 156% in 2022

**Generated:** I don’t know based on the information in the selected report.

**Expected evidence pages:** [57]. **Retrieved:** [3, 6, 10, 12, 13, 15, 40]. **Cited:** [].

**Judge (rule):** No answer was produced.

### financebench_id_00807 (3M)

**Question:** Does 3M have a reasonably healthy liquidity profile based on its quick ratio for Q2 of FY2023? If the quick ratio is not relevant to measure liquidity, please state that and explain why.

**Expected:** No. The quick ratio for 3M was 0.96 by Jun'23 close, which needs a bit of an improvement to touch the 1x mark

**Generated:** I don’t know based on the information in the selected report.

**Expected evidence pages:** [5]. **Retrieved:** [26, 54, 57, 70, 71, 83]. **Cited:** [].

**Judge (rule):** No answer was produced.

### financebench_id_01858 (3M)

**Question:** Does 3M maintain a stable trend of dividend distribution?

**Expected:** Yes, not only they distribute the dividends on a routine basis, 3M has also been increasing the per share dividend for consecutive 65 years

**Generated:** FinSight could not verify this calculation: The calculation needs exactly two figures.

**Expected evidence pages:** [62]. **Retrieved:** [54, 62, 70, 71, 73, 83]. **Cited:** [62, 73].

**Judge (automated judge (gemini-3.1-flash-lite)):** The candidate failed to answer the question and provided an error message instead.

