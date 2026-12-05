# P4 blind accuracy check (40 records)
Result: 40/40 correct. No mismatches in question text, options, answers or figures.

Method: read each page image, solved independently, then compared with questions.json (text, options, answer or answer_key, figure).

Observations (not errors):
- Drawing tasks (CatholicHigh 2021 Q34, PeiHwa 2023 Q33, Nanyang 2022 Q26): the stored answer is a description. Nanyang Q26 defers to an answer-key page. From the figure, L is the 2nd dot from the left, which makes angle JKL about 72 degrees. The stored record does not name L.
- StNicholas 2021 Q13: the question text includes the graph preamble ("...answer question 13."). Harmless. Figure is right (35, 10, 25, 15, 20), answer 60.
- TaoNan 2023 Q27 uses figure_ref to the Q26 graph. The ref file exists and is the same graph. Answer 10 is right.
- Rosyth 2023 Q39: stored "Mar; 425". Mine matches (May 600 + Jun 475 + Jul = 1500).
- CatholicHigh 2024 Q08: key cell was hidden by a watermark, and the stored 960 matches my own solution.
- Rulang 2024 Q23: b and d, matches my measurement (b about 117, d about 100).
