# Evaluation run 20261122-133339-dev-hybrid-calc

- Questions: 14 (dev split of the FinanceBench subset)
- Retrieval: `hybrid`, embeddings `sentence-transformers/all-MiniLM-L6-v2`
- Answer model: `gemini/gemini-flash-lite-latest`
- Prose answers judged by an automated judge (`gemini/gemini-3.1-flash-lite`): 5 of 14. Figures are compared by rule.

| Metric | Result |
|---|---|
| Evidence retrieval rate | 79% |
| Answer accuracy | 43% |
| Citation support rate | 43% |
| Median latency | 2.58 s |
| Errors | 0 |

## Questions

| Question | Type | Evidence pages | Retrieved pages | Evidence | Correct | Cited | Latency |
|---|---|---|---|---|---|---|---|
| financebench_id_00288 | novel-generated | [20] | [3, 8, 20, 21] | yes | yes | yes | 6.41 s |
| financebench_id_00460 | novel-generated | [17] | [14, 15, 17, 18, 19] | yes | no | no | 2.97 s |
| financebench_id_01902 | novel-generated | [18] | [13, 14, 15, 17, 18, 19] | yes | no | no | 1.13 s |
| financebench_id_00605 | novel-generated | [3] | [1, 2, 3, 5, 7] | yes | no | no | 1.29 s |
| financebench_id_00601 | novel-generated | [2] | [2, 3, 6] | yes | no | no | 9.04 s |
| financebench_id_00606 | novel-generated | [2] | [1, 2, 6, 8] | yes | no | no | 1.46 s |
| financebench_id_00438 | domain-relevant | [54] | [20, 33, 45, 64] | no | no | no | 5.91 s |
| financebench_id_00591 | novel-generated | [57] | [6, 10, 11, 13, 40, 47] | no | no | no | 10.22 s |
| financebench_id_00807 | domain-relevant | [5] | [34, 54, 57, 62, 70, 71] | no | no | no | 2.18 s |
| financebench_id_00941 | domain-relevant | [1] | [1, 71, 85] | yes | yes | yes | 1.34 s |
| financebench_id_01858 | novel-generated | [62] | [14, 15, 62, 70, 73, 83] | yes | yes | yes | 1.66 s |
| financebench_id_08286 | metrics-generated | [38] | [25, 28, 35, 38, 41, 64, 67] | yes | yes | yes | 7.84 s |
| financebench_id_04209 | metrics-generated | [38] | [30, 38, 39, 45, 51, 58, 64] | yes | yes | yes | 9.93 s |
| financebench_id_03282 | metrics-generated | [45] | [19, 27, 30, 44, 45, 47, 54] | yes | yes | yes | 1.26 s |

## Failed questions

### financebench_id_00460 (Best Buy)

**Question:** Was there any change in the number of Best Buy stores between Q2 of FY2024 and FY2023?

**Expected:** Yes, there is decline in number stores by 1.32% from 982 stores in Q2 FY 2023 to 969 by the end of Q2 FY2024.

**Generated:** In the International segment, the total number of stores decreased from 160 at the end of the second quarter of fiscal 2023 to 160 at the beginning of the second quarter of fiscal 2024 (and 160 total stores at the end of the second quarter of fiscal 2023 compared to 160 at the end of the second quarter of fiscal 2024, though Canada Best Buy stores increased from 127 to 128 while Best Buy Mobile decreased from 33 to 32).

**Expected evidence pages:** [17]. **Retrieved:** [14, 15, 17, 18, 19]. **Cited:** [19].

**Judge (automated judge (gemini-3.1-flash-lite)):** The candidate fails to identify the change in total store count and focuses only on the international segment instead of the company-wide figures.

### financebench_id_01902 (Best Buy)

**Question:** Which Best Buy product category performed the best (by top line) in the domestic (USA) Market during Q2 of FY2024?

**Expected:** The entertainment segment experienced the highest growth of 9% during Q2 FY2024, primarily from gaming division.

**Generated:** I don’t know based on the information in the selected report.

**Expected evidence pages:** [18]. **Retrieved:** [13, 14, 15, 17, 18, 19]. **Cited:** [].

**Judge (rule):** No answer was produced.

### financebench_id_00605 (Ulta Beauty)

**Question:** What percent of Ulta Beauty's total spend on stock repurchases for FY 2023 occurred in Q4 of FY2023?

**Expected:** 36%. The answer here assumes FY2023 refers to the 12 months ended on January 28, 2023 (although the company refers to this period as its fiscal 2022.

**Generated:** I don’t know based on the information in the selected report.

**Expected evidence pages:** [3]. **Retrieved:** [1, 2, 3, 5, 7]. **Cited:** [].

**Judge (rule):** No answer was produced.

### financebench_id_00601 (Ulta Beauty)

**Question:** What drove the reduction in SG&A expense as a percent of net sales in FY2023?

**Expected:** Lower marketing expenses and leverage of incentive compensation due to higher sales. The answer here assumes FY2023 refers to the 12 months ended on January 28, 2023 (although the company refers to this period as its fiscal 2022.

**Generated:** I don’t know based on the information in the selected report.

**Expected evidence pages:** [2]. **Retrieved:** [2, 3, 6]. **Cited:** [].

**Judge (rule):** No answer was produced.

### financebench_id_00606 (Ulta Beauty)

**Question:** Did Ulta Beauty's wages expense as a percent of net sales increase or decrease in FY2023?

**Expected:** Wages expense as a percent of net sales increased in FY2023. The answer here assumes FY2023 refers to the 12 months ended on January 28, 2023 (although the company refers to this period as its fiscal 2022.

**Generated:** I don’t know based on the information in the selected report.

**Expected evidence pages:** [2]. **Retrieved:** [1, 2, 6, 8]. **Cited:** [].

**Judge (rule):** No answer was produced.

### financebench_id_00438 (Adobe)

**Question:** Does Adobe have an improving operating margin profile as of FY2022? If operating margin is not a useful metric for a company like this, then state that and explain why.

**Expected:** No the operating margins of Adobe have recently declined from 36.8% in FY 2021 to 34.6% in FY2022. A drop by 2.2% in a year.

**Generated:** I don’t know based on the information in the selected report.

**Expected evidence pages:** [54]. **Retrieved:** [20, 33, 45, 64]. **Cited:** [].

**Judge (rule):** No answer was produced.

### financebench_id_00591 (Adobe)

**Question:** Does Adobe have an improving Free cashflow conversion as of FY2022?

**Expected:** Yes, the FCF conversion (using net income as the denominator) for Adobe has improved by ~13% from 143% in 2021 to 156% in 2022

**Generated:** I don’t know based on the information in the selected report.

**Expected evidence pages:** [57]. **Retrieved:** [6, 10, 11, 13, 40, 47]. **Cited:** [].

**Judge (rule):** No answer was produced.

### financebench_id_00807 (3M)

**Question:** Does 3M have a reasonably healthy liquidity profile based on its quick ratio for Q2 of FY2023? If the quick ratio is not relevant to measure liquidity, please state that and explain why.

**Expected:** No. The quick ratio for 3M was 0.96 by Jun'23 close, which needs a bit of an improvement to touch the 1x mark

**Generated:** Based on the selected report, 3M maintains a strong liquidity profile, stating that its primary short-term liquidity needs are met through cash on hand and U.S. commercial paper issuances [1]. The report does not discuss or provide a quick ratio figure for Q2 of FY2023.

**Expected evidence pages:** [5]. **Retrieved:** [34, 54, 57, 62, 70, 71]. **Cited:** [70].

**Judge (automated judge (gemini-3.1-flash-lite)):** The candidate reached a different conclusion regarding the liquidity profile and failed to provide the quick ratio figure requested.

