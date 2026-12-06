# 2022_NanHua report
- Questions: 47 (Paper 1 Booklet A Q1-15 MCQ, Booklet B Q16-30 short, Paper 2 Q1-17 long). The PDF holds Paper 1 and Paper 2, each numbered from 1; Paper 2 questions are renumbered 31-47 (Paper 2 Q n = question_no n+30). `section` is "A", "B", "Paper 2".
- Figures: 22 flagged.
- Answer disagreements: none (all key answers re-solved or consistent). Q11 options are drawings; described in words (medium). Q20 volume 36 cm3 taken from key (medium). Q24(a) angle measurement from key (medium). Q27 and Q29 answers are drawings (unsure/medium). Q42 text as printed ("Jack's money became 4 times of Jill's money") is odd but the key's working matches (50, 19.80).
- Answer-key Q2 (Paper 2, now Q32): statement 1 True, statement 2 Not possible to tell (read from the tick positions).
- Pages opened: 2-7, 9-18, 20-33, 35-39.
- Crop problems (cropper not edited):
  - Q09: table crop lost the "Enwei" header cell.
  - Q10: leftover option text "angle c = 90 deg" under the figure. Q14: leftover "(1) 52 deg".
  - Q08, Q25, Q24, Q27, Q28, Q29, Q30, Q38, Q43, Q44, Q45: crop bands run to the page bottom and include page footers/blank space (Q25 is mostly blank beneath the table).
  - Q24: crop splits the triangle and the grid with large gap; Q27: isometric dot grid cut at the right edge (only a strip of dots); Q29: grid cropped, bottom of the grid and part of the vertical line cut, leftover word "grid."; Q30: x-axis tick labels partly missing; Q40: time-axis tick numbers missing; Q28/Q43/Q45: leftover words ("cm2.", "his office.", "B and two rectangles, C and D.").
  - Q44: bar graph crop skips the 30 mark label and has stripe noise; price table included (fine).
- Low-confidence count: 0 (medium: Q11, Q20, Q24, Q27, Q29, Q42).

## Crop fix
Done in this pass (Q28, Q29, Q30, Q40, Q43, Q44, Q45), all crops re-cut with manual_crop.py and checked by eye.
- Q28: figure only; the Q27 answer-line text above it and the stray mark at the left corner whited out.
- Q29: grid box with triangle ABC and line PQ, the full box border included.
- Q30: both graphs (Machine A and B) in one crop; a stray scan line beside the x-axis of Machine A whited out.
- Q40: tank graph, including the y-axis label and all tick numbers; the question text above removed.
- Q43: distance diagram with all labels; the question text above and below removed.
- Q44: bar graph plus the price table; the (a) question text, the answer line and the table intro text inside the crop whited out.
- Q45: the square with A, B, C, D; the stray mark at the far left and the text below removed.
- figure_refs added: none. has_figure changes: none.
- Still imperfect (scan quality only): Q30 Machine A x-axis has a faint gap near 27-30; Q44 bar gridlines are stripy and there is a small stray tick on the Blue bar.

## Answer review
- Q11 (2) sun, Q20 36 cm3: confirmed.
- Q24: question completed with (a)/(b); top-level answer was None, now "(a) 70° (b) B" (confirmed by measuring and reasoning).
- Q27: drawing, kept (volume 6 units3, e.g. 3x2x1).
- Q29: drawing; question text completed; answer described from grid units (S 4 right of P; D 3 below C).
- Q42: question text completed with (a)(b); answer "(a) 50 (b) 19.80" confirmed, top-level answer was None.

