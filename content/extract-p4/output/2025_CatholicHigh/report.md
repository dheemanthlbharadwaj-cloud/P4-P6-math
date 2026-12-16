# 2025_CatholicHigh (P4 EOY, Catholic High)
- 45 questions: Section A Q1-20 (MCQ, 2 marks), Section B Q21-40 (short, 2 marks), Section C Q41-45 (long, 20 marks in total). 21 figure questions (Q40 uses figure_ref to Q39).
- OCR was poor for Section A (page text garbled); every page 2-24 and the key pages 25-26 were opened as images.
- Pages opened: 2-26 (all question pages), 17-19 and 25 zoomed.

## Answer disagreements
The answer key (pages 25-26, "PAPER 1, SA2") does not match this paper's Section A: it differs on Q1, Q2, Q4, Q6, Q9, Q11, Q15, Q16, Q19, Q20 (Q5 digit hidden by the watermark). Each of these has an unambiguous solution from the printed question (for example Q1: the tens digit of 56 780 is 8, option 4; key says 3). The key appears to belong to a version with a different option order. Recorded my solved option in answer_key and marked answer_check "solved:X differs from key", confidence medium. Section A questions where key = solution: Q3, 7, 8, 10, 12, 13, 14, 17, 18.
Section B/C disagreements: Q36 (solved 12 cm2 vs key 16), Q38 (measured about 19 degrees vs key 30), Q39 (solved March to April vs key April to May, which is an increase on the graph), Q40 (solved 40 kg vs key 80). The figures seem to differ from the key's version.
Q34, Q35 are drawing questions: answer is a description; key page shows the drawing.

## Unresolved doubts
- Q16: (1) judged symmetric (L-tromino, diagonal line); key says 3. Medium.
- Q38/Q40: readings are approximate (angle 18.6 deg; Feb about 220, Jun about 260).
- Options of Q16, Q17, Q19, Q20 are pictures, stored as placeholders like "(figure 1)".

## Crop problems
- Q16: crop shows only narrow left part of each figure; option labels missing.
- Q17: option (1) triangular pyramid missing at top of the crop, labels missing.
- Q19: crop cuts option labels (1) and part of the pies; fine otherwise.
- Q20: crop includes "END OF SECTION A"; option labels missing.
- Q38: crop includes the page footer "18 (Go on to the next page)".
- Q43: crop shows the balloon picture plus leftover question text fragments ("a oons", "balloons?").
- Q2: crop includes unneeded whitespace; fine.
- Q4: NO crop file produced (index.json put the Q4 start at y 1331 instead of about 397 on page 3, so the band missed the number line). validate.py reports "figure missing". Needs a manual crop of the number line on page 3 (about y 480-950).

## Crop fix
- Crops checked: all 21 figures plus the Q4 figure that had no file. Re-cropped: Q04 (own crop of the number line with 2, A and 3; it had no figure), Q16 (all four grids; the stray bracket removed), Q17 (all four solids with labels; the question text removed), Q19 (table and all four pie charts; the question sentence whited out between table and pies), Q20 (all four nets; the END OF SECTION A line removed).
- has_figure: Q04 stays true with its new crop. figure_refs: none. has_figure changes: none.
- Still imperfect: none known.


## Answer review
- 2025_P4_CatholicHigh_EOY_Q01: final answer 4; was 4. Unchanged (4); key is for another option order.
- 2025_P4_CatholicHigh_EOY_Q02: final answer 2; was 2. Unchanged (2).
- 2025_P4_CatholicHigh_EOY_Q04: final answer 1; was 1. Unchanged (1).
- 2025_P4_CatholicHigh_EOY_Q05: final answer 3; was 3. Unchanged (3).
- 2025_P4_CatholicHigh_EOY_Q06: final answer 1; was 1. Unchanged (1).
- 2025_P4_CatholicHigh_EOY_Q09: final answer 4; was 4. Unchanged (4).
- 2025_P4_CatholicHigh_EOY_Q11: final answer 2; was 2. Unchanged (2).
- 2025_P4_CatholicHigh_EOY_Q15: final answer 1; was 1. Unchanged (1).
- 2025_P4_CatholicHigh_EOY_Q16: final answer 1; was 1. Unchanged (1).
- 2025_P4_CatholicHigh_EOY_Q19: final answer 4; was 4. Unchanged (4).
- 2025_P4_CatholicHigh_EOY_Q20: final answer 4; was 4. Unchanged (4).
- 2025_P4_CatholicHigh_EOY_Q34: final answer (drawing) With columns 1-7 from the left and rows 1-7 from the top: shade the square in column 4, row 5 and the square in column 6, row 5 (the mirror images in XY of the shaded squares at column 5, row 4 and column 5, row 6).; was Drawing: shade the two squares that are the mirror images, in line XY, of the two unmatched shaded squares. Drawing described precisely.
- 2025_P4_CatholicHigh_EOY_Q35: final answer (drawing) Grid points counted from the left and from the top: P(1,3), Q(4,1). From Q go 2 right and 3 down to R(6,4); from P go 2 right and 3 down to S(3,6); draw QR, RS and SP.; was Drawing: from Q go 2 squares right and 3 down to R; from P go 2 right and 3 down to S; join Q to R, R to S and S to P. Drawing described precisely.
- 2025_P4_CatholicHigh_EOY_Q36: final answer 12; was 12. Key (16) kept out; counted 8 whole + 8 half squares = 12.
- 2025_P4_CatholicHigh_EOY_Q38: final answer 19; was 19. Unchanged (19); key (30) wrong for this printed angle.
- 2025_P4_CatholicHigh_EOY_Q39: final answer From March to April; was From March to April. Unchanged. Key (April to May) wrong.
- 2025_P4_CatholicHigh_EOY_Q40: final answer 40; was 40. Unchanged. Graph values are estimated from gridlines.
