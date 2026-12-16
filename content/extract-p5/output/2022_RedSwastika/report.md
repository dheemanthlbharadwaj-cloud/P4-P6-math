# 2022_RedSwastika report
- Questions: 47 (Paper 1 Booklet A Q1-15 MCQ, Booklet B Q16-30 short, Paper 2 Q1-17 long). PDF holds Paper 1 and Paper 2, each numbered from 1; Paper 2 questions renumbered 31-47 (Paper 2 Q n = question_no n+30). `section` is "A", "B", "Paper 2".
- Figures: 25 flagged.
- Answer disagreements: none. Doubts (medium): Q18, Q20, Q26a (drawings, answer text is a description); Q26b measurement (4 cm) and Q34 letters taken from the key; Q30 key says False/False; Q35 key text garbled, solved 27 myself (matches); Q40(a) bar for 4th month described.
- Q6 note: the side labelled 16 cm in the figure is BC (slanted), text "BC = 16 cm" as printed; area 48 cm2 from key.
- Pages opened: 3-8, 10-16, 18-30 (the answer key pages 31, 33, 34 read from text only).
- Crop problems (cropper not edited):
  - Q03: leftover answer text "6 km 600 m"; Q11: leftover "up of a square an triangle." and "84 cm2".
  - Q14: wrong crop, only a fragment of the table ("First 3 games / Every additional game") with option text; the table is incomplete (right column cut).
  - Q15: crop begins below the top row (top row of the grid cut) and shows only part of the figure.
  - Q18, Q20, Q26: crops include page footers/mark boxes; Q26 crop includes leftover "the length of AB..." and answer line, and the grid is clipped at the bottom.
  - Q24: ok but blank space; Q29: tanks fine but crop cuts the top of the cuboid and has leftover blank.
  - Q30: table crop is cut (header row partly missing: "Statement/True/False" cut) plus "END OF PAPER" and page number.
  - Q32: leftover "2 triangles such that AD = / of the shaded triangle". Q34: leftover "parallelogram and a trapezium.".
  - Q35: tiny table crop with big blank space; Q38: crop starts mid-figure (tile strip's top row cut; "45 cm" label present).
  - Q40: table top cut off and "month?" leftover; Q41: leftover "Find angle CDE", "Find angle CAD".
  - Q42: wrong picture: the crop is the mark box ("4"), not the sale sign (first pair at 40% discount, second pair at 55% discount are included in the question text).
  - Q43: price table fine but crop includes big blank area; Q45: triangles figure fine, blank area below.
- Low-confidence count: 0 (medium: Q18, Q20, Q26, Q30, Q34, Q35, Q40).
- Q25: has_figure set to false after the cropper found no drawing (the Day 1 / Day 2 / Last Day values are in the question text).

## Crop fix
- Re-cropped (manual, boxes read from OCR line positions, every result checked visually): Q03, Q11, Q12 (question line above figure removed), Q14 (full table), Q15, Q18, Q20, Q24, Q26, Q29, Q30, Q32, Q34, Q35, Q38, Q40, Q41, Q42 (sale-sign crop), Q43, Q45.
- figure_refs added: none. has_figure changes: none (Q25 stays off: values are in the question text).
- Still imperfect: none known; Q33 and the rest of the paper were already correct.

## Answer review
- Q18, Q20: drawing answers made precise (Q18 by dot coordinates, medium; Q20 C is 4 left and 4 up from A).
- Q26: question completed with (a)(b); top-level answer was None; (b) 4 cm confirmed by measuring.
- Q30: (a) False certain. (b) False kept from the key but arguable; confidence medium.
- Q34 PRSU / PUSQ confirmed. Q35 27 confirmed (2 h = 12, 2.25 h more = 3 x 5). Q40: 8 and 25 confirmed, top-level answer was None.

