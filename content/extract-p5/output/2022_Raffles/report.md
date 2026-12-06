# 2022_Raffles report
- Questions: 47 (Paper 1 Booklet A Q1-15 MCQ, Booklet B Q16-30 short, Paper 2 Q1-17 long). The PDF holds Paper 1 and Paper 2, each numbered from 1; Paper 2 questions are renumbered 31-47 (Paper 2 Q n = question_no n+30). `section` is "A", "B", "Paper 2".
- Figures: 17 flagged.
- Answer key: Booklet A answers are an image table (page 35), read from the image; all other answers from the printed worked key. I solved the questions and found no disagreement except Q17 (below).
- Doubt: Q17 asks "What fraction of the pies did each neighbour receive?" (5 pies, 3 neighbours) but the key gives 1 2/3 (pies each); strictly the fraction would be 1/3. Recorded the key value, answer_check "solved:1/3 differs from key", confidence low.
- Q43 (Paper 2 Q13): scale readings were not re-read; answers follow the key and its consistent working (medium).
- Q13 figure carries "340 deg" (reflex angle at Z) only in the picture; the key answer 40 deg is consistent.
- Pages opened: 2-7, 10, 11, 13-16, 19, 21-26, 28, 29, 31, 32, 35-38.
- Crop problems (cropper not edited):
  - Q11: only one book drawn; the stack of books is cut/missing.
  - Q12: leftover word "rectangle" under the figure. Q13: ok, but blank space below.
  - Q24: crop is split in two pieces (figure above, answer table partly clipped across the break; header row cut).
  - Q36: label "Figure 1" missing (Figures 2 and 3 labels present).
  - Q35: leftover "angle WZX." text at the bottom.
  - Q42: wrong crop, only the stray label "(a)" (the table of hours is missing).
  - Q31: crop includes "Ans : $" at the bottom.
  - Q37: bar graph crop starts inside the graph (top frame/y-axis label missing).
  - Q39: crop starts with a fraction fragment and misses the question text at the top; Q43/Q45/Q46 ok but with blank space or leftover "(a) Find..." lines.
- Low-confidence count: 1 (Q17).
- Q06: cropper found no drawing (grid with P, Q, R, S, T sits above the question number); crop file missing, the figure is needed. Not fixable without editing the cropper.

## Crop fix
Checked all 16 figures against the pages. Re-cut 11 with manual_crop.py: Q06, Q11, Q12, Q24, Q31, Q35, Q36, Q37, Q39, Q42, Q45. Each crop is the figure only, with question text, Ans lines, the Page x of 16 footers and the option text left out.
- Q06: the grid with P, Q, R, S, T and the north arrow (previously there was no crop file; now created).
- Q24: the quadrilateral ABCD with G-F line, plus the True/False/Impossible table; the instruction paragraph between them whited out.
- Q36: all three figures with their labels; a stray scan line beside Figure 3 whited out. Figure 1 label restored.
- Q37: the full bar graph including the Number of visitors label and the frame top; a stray scan line beside the label whited out.
- Q42: the hours table (was only a stray (a) label).
- Q35, Q45: the leftover Find angle lines below the figure removed.
- figure_refs added: none. has_figure changes: none (checked the 30 questions with has_figure false; none needs a figure).
- Kept as they were (already good): Q08, Q13, Q20, Q25, Q43, Q46.
- Still imperfect (scan quality only): Q12 and Q37 shading is grainy; Q37 bars and frame lines have scan breaks.

## Answer review

- Q17: **$\frac{1}{3}$**. As printed, each of 3 neighbours gets 1/3 of the pies (1 2/3 pies each). Key says 5/3 = 1 2/3, which answers a different question (number of pies, not fraction of the pies). Set to 1/3; the key's 1 2/3 is its intended answer if the school meant pies each.
- Q43: **(a) 0.08 kg (b) 2**. Scale 1: 1 apple + 2 durians = 3.4 kg (pointer 3.4); scale 2: 3 apples + 1 durian = 1.9 kg. So apple = 0.08 kg, durian = 1.66 kg. 3 durians + 4 apples = 5.3 kg; 4.7 / 1.66 gives 2 more durians. Matches key. Top-level answer 'None' replaced.
