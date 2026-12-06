# 2024 PLMGS P5 EOY: structuring report

## Counts
- 47 questions: Paper 1 Booklet A Q1-15 (MCQ), Booklet B Q16-30, Paper 2 printed Q1-17 renumbered 31-47.
- Numbering: Paper 2 restarts at 1 in print. Continued the count (31 = Paper 2 Q1 ... 47 = Paper 2 Q17).
- has_figure true: 25. Confidence: 10 low, 14 medium, 23 high.
- Answer keys: the paper's own key pages (pp.37-43, OCR'd inline) were used and checked by arithmetic. Paper 1 MCQ keys read from the key table; Q1-Q15 checked where solvable.

## Answer disagreements
- Q15: 23 pieces of rope at 3 m give 69 m (9 coils); the key says 1 (12 coils), which matches 4 m pieces. Recorded key 1 with the piece length read as 4 m (OCR read "3 min"). Confidence medium.
- Q3: stem OCR read as "12"; key 3 (1.20) matches 1 1/5. Recorded as 1 1/5.
- Q14: stem's ink-blot cell reconstructed from the other table values (Thai 16, Western 20): 44.

## Unresolved doubts (answer null or low)
- Q16 (1/4 - 1/6?): stem OCR garbled, key text unreadable. No answer.
- Q20: protractor measurement of angle XYZ. No answer.
- Q22(a): fraction product garbled in OCR, stem placeholder. Q22(b) 36.7 solved.
- Q26: blue fraction not legible; answer 1/6 from key's last line (low).
- Q28: drawing task, no answer value.
- Q29: January books; key partly legible (total 18 units, April 7 units), not determined.
- Q34: drawing task, no answer value.
- Q35: tick table not legible; no answer.
- Q38: 539 cm from key working (method not re-derived), low.
- Q44(a): fractions for men and women leaving garbled; (b) 208 from key.
- Q11, Q9, Q10, Q13, Q4 (key used, figures not recounted except Q4 checked on image: 5 of 20 shaded, 25%).
- Q45(c), Q37, Q43(b), Q47 use key values for some figure-based numbers.

## Pages opened
- Images: pp.3, 4, 6 (for Q4-Q5, Q7-Q8, Q11-Q12 figures and Q4 shading check).

## Crop problems
- Q04, Q05: cropper error (zero-size array), replaced by hand crops from p03.png (figures.json entries marked manual). Both look right.
- Q28, Q29: bar graph (p.16) not cropped (no figures entry), has_figure true. Needs a cropper fix or manual crop.
- Q03/Q07-Q13 etc: not visually checked on the contact sheet (sheet built, not reviewed due to budget).

## Crop fix
- Crops added: Q28 (bar graph was never cropped; now x 290-1870, y 790-1425 on p.16), Q35 (triangle figure was missing; cropped on p.23).
- figure_ref: Q29 uses the Q28 bar graph crop.
- Q04, Q05 (manual crops) and Q03, Q07-Q13 checked on the final contact sheet.
- has_figure changes: none. Q14 and Q27 keep has_figure off: their tables are written out in the question text.

- Q30 and Q45 were cut too tall: they ran into the question text (Q45) or the "End of Booklet" footer (Q30). Both now end at the bottom of their figures.
- Q45 and Q30 were checked on a sheet of the two fixed crops.
- Q30 final bbox 305,690,1818,1135: the question line "What is the length of AB?" sat below the figure and the A and D labels were cut at the left, so both were fixed.


## Answer review
- all 47 flagged: checked against the key (pages 37-43) and own working; MCQ keys Q1-Q15 agree with the key table. Changes below.
- 2024_P5_PLMGS_EOY_Q16: question text fixed to 1 - 1/4 - 1/6; answer 7/12 (was unsolved).
- 2024_P5_PLMGS_EOY_Q20: 80 degrees (was unmeasured).
- 2024_P5_PLMGS_EOY_Q22: (a) 3/8 (b) 36.7.
- 2024_P5_PLMGS_EOY_Q26: blue fraction read as 5/9 from the key; 1/6.
- 2024_P5_PLMGS_EOY_Q28: drawing: April bar 7 gridlines high.
- 2024_P5_PLMGS_EOY_Q29: 24 books (was undetermined).
- 2024_P5_PLMGS_EOY_Q34: drawing description from the key (medium).
- 2024_P5_PLMGS_EOY_Q35: True, True, False (was unread).
- 2024_P5_PLMGS_EOY_Q39: question text fixed (black = 1/4 of red; sold 1/3 and 5/8); 17/30 and 270.
- 2024_P5_PLMGS_EOY_Q44: (a) 26 women (was missing); (b) 208; question text fixed (2/3 men, 1/5 women).
- 2024_P5_PLMGS_EOY_Q45: CHANGED (b) 81 -> 54.
- 2024_P5_PLMGS_EOY_Q09: key 3, not re-derived (medium).
