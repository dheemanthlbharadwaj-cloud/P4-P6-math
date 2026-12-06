# 2024 Nanyang P5 EOY: structuring report

## Counts
- 47 questions: Paper 1 Q1-30 (Booklet A Q1-15 MCQ, Booklet B Q16-30 short/long), Paper 2 printed Q1-17 renumbered 31-47.
- Numbering: Paper 2 restarts at 1 in print. Continued the count (31 = Paper 2 Q1 ... 47 = Paper 2 Q17). Each record keeps the printed number in its fixes list.
- Figures: 18 has_figure true. Crops: 17 from crop_paper.py, Q03 added by hand (see below).
- Confidence: 4 low, 10 medium, 33 high.

## Answer disagreements / key notes
- Key pages (worked solutions, pp.40-48) were used. Paper 1 MCQ keys were solved myself and match.
- Q34 (Paper 2 Q4): first draft 62 changed to 28 after reading the 121 deg angle at B. Worked key agrees with 28.
- Q40(b) statement (ii): ratio 3:8 with 180 green gives 67.5 red, impossible, so marked False.
- Q14 (b): worked answer OCR read as 20.5; recomputed as 120.5 (rectangle 85 + (GCDE 55 - GHE 19.5)).
- Q15 options OCR'd garbled (2.708, 1.628, 0.908, 0.548). Solved 1.62 matches option 2.
- Q17 (Booklet B) "3+ 8" read as 3/8 (0.375). Q22 fractions read from image (2/7, 5/12).

## Unresolved doubts
- Q10: cube count in the isometric drawing, key 10 not recounted (low).
- Q36: Liling line graph not reopened; keys (Week 2; $60; $24) taken from worked solution (low).
- Q41-42: fraction read from OCR fragments and worked solution (Sam 2/7; Kevin 5/6 filled, 1000 mℓ). Q42 bottle capacity 575 vs 576 mℓ, same answer 9.
- Q29: key 96 from worked solution, figure not reopened.
- Q28, Q39: drawing questions, no answer value (answer null, validator flags "no answer").

## Pages opened
- Images: pp.3, 5, 6, 7, 8, 9, 14, 15, 20, 30, 33 (text.md for the rest). Q3 crop by hand from p.3.

## Crop problems
- Q03: cropper error (zero-size array in cropper); figures/2024_P5_Nanyang_EOY_Q03.png made by hand from p03.png (figures.json entry marked manual).
- Q08: left triangle A partly cut at the left edge of the crop.
- Q46: crop includes a stray fragment of question text at the top ("tank completely.").
- Q47: Figure 1 cut off at the left edge of the crop.
- Q39: box edge partly visible at the top-left; acceptable.

## Crop fix
- Crops fixed: Q08 (left triangle A was cut; widened left and down to the option letters), Q39 (box cut to a fragment; redone as the whole slanted dot box with P, Q, R), Q46 (stray line of question text removed from the top), Q47 (Figure 1 restored at the left; question text "(a) The table below..." inside the box whited out; the table kept).
- Q03 (manual crop) checked: whole grid and labels A to F, kept.
- figure_refs added: none. has_figure changes: none.
- Q18: question text ("Find ∠COD.") was inside the crop; top edge moved below it (y0 640).
