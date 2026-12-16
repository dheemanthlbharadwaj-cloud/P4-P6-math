# 2023_AiTong

Counts: 47 questions, 23 with figures, confidence: low 0, medium 11.
47 questions (Booklet A 1-15, Booklet B 16-30, Paper 2 numbered 31-47 continuing the count).

Answer disagreements / doubts: All 15 MCQ agree with key. Q12 option 1 fixed to 52 kg, Q11 option 1 '5 : 11' fixed from image. Q41 (P2 Q11) text OCR 58 deg but figure/key use 55 deg: recorded 55. Q44 fractions reconstructed from key working (medium). Q52? n/a. Q8 and Q9 had cropper errors (no crop): cropped manually with manual_crop.py (Q8 widened to show point B). Q25 answer 274 (reflex angle z) from key, medium.

Pages opened: 3-9, 11, 14, 22, 24, 25, 33.

## Crop problems
Crop problems: Q13 (crop includes answer options and page footer), Q15 (cube box small in a full-width crop with footer), Q22 crop has leftover text 'was the cost of the smallest share', footer and mark box; Q23 crop small, includes footer; Q25 crop leftover 'ABCD is a...' text and footer; Q27 crop leftover text 'a library.' and footer; Q29 crop includes footer; Q30 crop is large and includes footers; Q32 (P2 Q2) crop is a different figure (squares) fine but includes legends; Q36..Q47 crops (P2) are whole-band crops with large empty areas and footers/mark boxes (Q39, Q40, Q41, Q42, Q43, Q45, Q46, Q47).

## Crop fix
- Re-cropped and checked visually (ink-block scan, then visual check): Q13 (the 100/123 angle figure with its vertex label, options and footer removed), Q15 (cube box), Q22 (mango tray and special offer box), Q23 (front and top view dot grids), Q25 (parallelogram with labels), Q27 (overdue charges table, question text removed), Q29 (figure, footer removed), Q30 (dot grid triangle, label B kept), Q32 (square net), Q36 (figure labels A, B kept, question text removed), Q39 (triangle figure with 40 cm, 42 cm and 78 cm labels), Q40 (frequency table, question text and mark box removed), Q41 (rhombus-like figure with its labels), Q42 (volume of water chart with axes), Q43 (box with 72 cm, 50 cm, 80 cm labels), Q45 (Figures 1-4), Q46 (1st to 43rd figures, question text and answer lines removed), Q47 (bicycle hire table).
- Checked, no change: Q08, Q09, Q10, Q21, Q24.
- figure_refs added: none. has_figure changes: none.
- Still imperfect: none known (Q23 and Q40 have scan noise only).


## Answer review
- 2023_P5_AiTong_EOY_Q15: 2. option 2 (32).
- 2023_P5_AiTong_EOY_Q23: Front view: staircase of squares, bottom row 3 squares, middle row 2 squares, top row 1 square, all aligned at the left. Top view: a 3-column by 3-row block of 9 squares plus 1 extra square below the left column (10 squares). (changed: (drawing: front view and top view on dot grids) -> Front view: staircase of squares, bottom row 3 squares, middle row 2 squares, top row 1 square, all aligned at the left. Top view: a 3-column by 3-row block of 9 squares plus 1 extra square below the left column (10 squares).). drawing, text description from key picture.
- 2023_P5_AiTong_EOY_Q24: 13 : 3. 13:3, matches key.
- 2023_P5_AiTong_EOY_Q25: 274. 274 degrees, matches key.
- 2023_P5_AiTong_EOY_Q30: (a) Triangle ABC has base AC = 6 dot-spaces and height 4, area 12 square units; draw triangle ACD with D exactly 4 dot-spaces below the line AC (e.g. below B, the answer key shows a kite ABCD). (b) a square of side 6 dot-spaces (area 36 = 3 x 12). (changed: (drawing: (a) triangle ACD; (b) square) -> (a) Triangle ABC has base AC = 6 dot-spaces and height 4, area 12 square units; draw triangle ACD with D exactly 4 dot-spaces below the line AC (e.g. below B, the answer key shows a kite ABCD). (b) a square of side 6 dot-spaces (area 36 = 3 x 12).). drawing, described with measurements.
- 2023_P5_AiTong_EOY_Q32: 25. 25%, matches key.
- 2023_P5_AiTong_EOY_Q36: 113; is not; is not. 113; is not; is not, matches key.
- 2023_P5_AiTong_EOY_Q39: 338. 338, matches key.
- 2023_P5_AiTong_EOY_Q42: 28; 5 p.m.; 5 hours. 28 L; 5 p.m.; 5 hours, matches key.
- 2023_P5_AiTong_EOY_Q44: $\frac{10}{21}$; 28. 10/21; 28.
- 2023_P5_AiTong_EOY_Q45: white 15, grey 21, total 36; 11; 1275. 15/21/36; 11; 1275.
