# 2022_Nanyang report
- 43 questions: Section A Q1-15 MCQ (2 marks), Section B Q16-35 short (2 marks), Section C Q36-43 long (marks from brackets: 3,3,4,4,4,4,4,4 = 30). 21 with figures. Booklets A and B continue one numbering.
- OCR dropped most Q numbers in Booklet A (Q4-Q9, Q13, Q14 read as 14/15 etc.); resolved from order and the key (page 25 read from the image).
- Answer key vs my solutions: no disagreements. Q14 key 3 (September) follows "increase during the month" (1 Sep to 1 Oct, +10.1 cm).
- Q26, Q30, Q31 answers are drawings in the key (page 25), recorded as text. Q29 key reads False, True.
- Q4: options 1 and 2 were garbled in the OCR and rewritten as 3/4 and 4/3 by inference (answer is option 4, 12); page 4 image only opened for Q6.
- Pages opened: 4,7,9,11,12,14,15,16,20,22,25,26.
- Low-confidence: 0 (medium: Q4, Q30, Q42).

## Crop problems
- Q11: crop includes leftover option text "64 cm".
- Q15: only the line graph is cropped; the table of food/transportation spending is missing.
- Q33: x-axis time labels (7 a.m. ... 11 a.m.) cut off.
- Q39: crop table is missing the "Wednesday" row label (and the Monday/Tuesday rows are fine).
- Q25: crop shows the square without the "64 m^2" statement (the area is in the question text, so acceptable).
- Q12: crop includes the data table above the graphs; option numbers (1)-(4) are only partly visible.
- Q13-Q14 etc. fine; Q27 clock crop fine.
- Q24: has_figure true but no crop produced (angle to be measured is missing).

## Crop fix
- Checked 21 figures. Fixed (manual): Q11 (option text removed), Q12 (table and four graph options with (1)-(4) labels, question text whited out), Q15 (line graph plus the spending table, stacked), Q24 (angle figure, was missing), Q33 (x-axis time labels restored), Q39 (full table with Wednesday label). Automatic crops kept: Q06, Q10, Q14, Q17, Q22, Q25-Q31, Q35, Q38, Q40.
- figure_ref added: none. has_figure changes: none.
- Still imperfect: scan noise only.

## Answer review

- 2022_P4_Nanyang_EOY_Q04: final '4' (was '4'); confidence high. 4 wholes = 12 thirds; option 4 (12), options read from the page
- 2022_P4_Nanyang_EOY_Q30: final 'Square ABCD has side 4 units: D is 4 units right of A, C is 4 units right of B (AB is 4 units). Rectangle CDEF: E is 9 units right of A on the line through A and D, F is 9 units right of B on the line through B and C (so BCF = 9 units and the rectangle is 5 by 4), joined D-E, E-F, F-C.' (was '(drawing; see answer key page 25)'); confidence high. AB is 4 units; key drawing shows C and D 4 units from AB and E, F 9 units from AB (BCF = 9)
- 2022_P4_Nanyang_EOY_Q42: final '(a) $\\frac{3}{8}$; (b) 48' (was '(a) $\\frac{3}{8}$; (b) 48'); confidence high. 3u = 144, 1u = 48; total 8u = 384; sister 144, brother 96, difference 48; (a) 3/8; key agrees
