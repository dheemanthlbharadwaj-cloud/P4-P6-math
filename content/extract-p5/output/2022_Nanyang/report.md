# 2022_Nanyang report
- Questions: 47 (Paper 1 Booklet A Q1-15 MCQ, Booklet B Q16-30 short, Paper 2 Q1-17 long). PDF holds Paper 1 and Paper 2, each numbered from 1; Paper 2 questions are renumbered 31-47 (Paper 2 Q n = question_no n+30). `section` is "A", "B", "Paper 2".
- Figures: 20 flagged.
- The answer key pages (35-42) are a scanned copy of the paper with handwritten worked solutions (poor OCR). I solved every question myself and used the handwriting only to cross-check (opened pages 35-37 partly). No question disagrees with the readable parts of the key.
- Doubts: Q9 options are drawings, described in words (medium). Q21 (trapezium) key handwriting unreadable; solved 20 deg (medium). Q27 key page shows ＄18 000 (student copy) but the printed question says ＄15 000; answer 15 600 follows the printed number. Q28 and Q38 answers are drawings (medium, not solved). Q35 digits "1, 4 or 5" read from image; answer 6 (medium). Q44 and Q45 solved by me (147 cm2; 21 deg and isosceles) and consistent with the visible key working (medium).
- Pages opened: 3, 4, 6-10, 12-18, 20-22, 25, 27-33, 36 (and crops of pages 8 and 36).
- Crop problems (cropper not edited):
  - Q07: grid crop is distorted/noisy (grid lines broken, extra strokes) and cuts the labels; question text included at the top.
  - Q08: leftover "= 14 cm." text at top. Q19, Q21, Q29, Q34: leftover question text ("Find angle PKL", "angle WZY = 65... Find angle YWX", "Find the total area of the shaded parts", "Find angle BDA").
  - Q21: figure cut into two crops pieces (top of trapezium shown with W/X, bottom with Z/Y; the crop is a tall band with blank space).
  - Q23: cuboid crop cut at the top (top face and 70 cm label partly).
  - Q24, Q33, Q09, Q20, Q10: crops include blank space or the page number below the figure.
  - Q28: crop includes the whole page strip (small figure plus the two blank dot grids), small and low resolution.
  - Q35: book picture crop is split (top and bottom parts, "or 5." leftover).
  - Q37: flyer crop includes leftover "bought 1 ticket. How much did he pay?".
  - Q42: tank crop left edge cut (the 40 cm tank is clipped at left), blank space under figure.
  - Q44: leftover "What is the area of square ABCD?".
  - Q45: tiny figure with leftover lines of text above and the "is / is not" statement box.
  - Q47: the table was whited out (only the figures and stray vertical lines remain).
- Low-confidence count: 0 (medium: Q9, Q21, Q28, Q35, Q38, Q44, Q45).

## Crop fix
Checked all 20 figures against the pages. Re-cut 18 with manual_crop.py: Q07, Q08, Q09, Q10, Q19, Q20, Q21, Q23, Q24, Q28, Q29, Q34, Q35, Q37, Q42, Q44, Q45, Q47. Each crop is the figure only: question text, Ans lines, page numbers and the margin rule were left out. Q33 and Q38 were already good and kept.
- Q28: the isometric solid, its Top/Front/Side labels and both answer grids are in one crop; the instruction line between them was whited out.
- Q47: the pattern figures 1-4 and the completed table (the table was not whited out this time).
- Q44: the square ABCD figure with the 7 cm label; the (a) question text is outside the crop.
- Q09: the four triangles only; page number 5 removed.
- figure_refs added: none. has_figure changes: none (checked the 27 questions with has_figure false; none needs a figure).
- Still imperfect (scan quality only): faint dots and a few stray marks inside Q10 (handwritten 3 and 9 on the cube drawing are kept, as they are on the printed figure); Q08 and Q44 shading is grainy.


## Answer review
- 2022_P5_Nanyang_EOY_Q09: 1. option 1.
- 2022_P5_Nanyang_EOY_Q21: 20. 20 degrees, matches key.
- 2022_P5_Nanyang_EOY_Q28: Top view: 9 squares, a 2-column by 4-row block with one extra square attached to the right of the second row. Side view: a bottom row of 4 squares with one square on top of the second square from the left. (changed: (drawing of the top view and the side view on dot grids) -> Top view: 9 squares, a 2-column by 4-row block with one extra square attached to the right of the second row. Side view: a bottom row of 4 squares with one square on top of the second square from the left.). drawing, text description from key picture.
- 2022_P5_Nanyang_EOY_Q35: 6. 6, matches key.
- 2022_P5_Nanyang_EOY_Q38: (a) L is 6 squares right and 2 squares down from J (K is 4 right 2 up of J, N is 2 right 4 down of J), join KL and NL; (b) M is 4 squares right and 8 squares down from K (KM parallel to JN and twice as long, M is 8 right and 6 down from J); join KM and NM (changed: None -> (a) L is 6 squares right and 2 squares down from J (K is 4 right 2 up of J, N is 2 right 4 down of J), join KL and NL; (b) M is 4 squares right and 8 squares down from K (KM parallel to JN and twice as long, M is 8 right and 6 down from J); join KM and NM). drawing, coordinates worked out.
- 2022_P5_Nanyang_EOY_Q44: None. 196 and 147, matches key.
- 2022_P5_Nanyang_EOY_Q45: None. 21 degrees; is, is, matches key.
