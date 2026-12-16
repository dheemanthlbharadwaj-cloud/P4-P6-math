# 2022 ACS (Junior) report
47 questions: Q1-15 Booklet A, Q16-30 Booklet B, Q31-47 = Paper 2 Q1-17 (numbering continued). 23 figures.
Disagreements: Q24 key printed as $5356 (OCR said 6356; image 5356, 5200x1.03=5356 ok). Q30 key 5001 g read from image. Q47 key (b) 601 (OCR 604).
Note: Q33 fare table is written into the question text, has_figure false (cropper found no region).
Doubts: Q2/Q3 question text partly reconstructed from key; Q19, Q23, Q29 figure values medium confidence.
Pages opened: 4,5,6,7,11,13,16,22,33,34,35,36,37.
Crop problems: Q11 (crop includes option text fragments), Q19 (leftover margin text), Q22 (bar graph crop cut at top, Fri bar area missing), Q23 (cut off at top), Q30 (postage table text cut/garbled, wrong region), Q35 (ribbon table crop wrong, includes blank), Q38/Q36 pages with empty crops (Q36, Q37 fine), Q42 (labels partly cut), Q44 (small, text left in), Q47 (includes blank space and sub-total box).

## Crop fix
- Re-cropped with manual_crop.py: Q11, Q18, Q19, Q22, Q23, Q28, Q29, Q30 (postage table only), Q35 (ribbon table only), Q37, Q38, Q39, Q40, Q42, Q43, Q44, Q47 (hexagon figures and the table only). Margin text, answer lines, sub-total boxes and page numbers removed from all of them.
- Q09: the leftover option text (angle a = c, b = c, c + d = 180) whited out, figure kept.
- Q42: a stray pen mark between the two boxes whited out.
- Q43: margin text at the left whited out; Q47: margin fragment whited out.
- Q11: its fraction options are in the question options, so they are not in the figure.
- No has_figure changes; no figure_refs added.

## Answer review
- Q02 260, Q03 3.625, Q19 38, Q20 1.6, Q23 40, Q29 67, Q30 5001 g, Q37 34: re-solved, all agree with the key, no change.
- Q40: question text completed with (a)(b)(c); drawing parts made precise; (c) 2:3 kept. Ambiguity: E at B+(2,4) coincides with D and would give 1:2; the key's 2:3 is used.
- Q42: question text completed with (a) and (b); answers 12000 cm3 and 5.7 l confirmed.

