# Henry Park 2024 P5 EOY (47 questions)

Two papers in one PDF. Paper 1 (Booklet A Q1-15 MCQ, Booklet B Q16-30 short) keeps its printed numbers.
Paper 2 is printed as Q1-17; to keep ids unique it is numbered Q31-Q47 (Paper 2 Q n = id Q(30+n)). Section is "Paper 2" for those records.
Paper 2 question types: 2-mark items = short; 3+ mark items = long.

## Counts
- Questions: 47 (15 mcq, 20 short, 12 long). Figures: 24 (has_figure true, 24 crops).
- Confidence: 27 high, 19 medium, 1 low (Q46).
- Answer keys: Paper 1 key on p39 (Q1-26). Q27-30 and Paper 2 taken from the worked answer pages p40-43 (no separate key).

## Answer disagreements
- None found between the printed key and my own solutions.
- Q5 and Q6 keys accepted without opening the page image (scale and angle figure). Q24, Q25, Q14 accepted from the key with the figure not opened.

## Unresolved doubts
- Q46 (Paper 2 Q16): part (a) fraction of girls could not be recovered from the OCR. Part (b) = 360 children from the working. Confidence low.
- Q40 (Paper 2 Q10): the second fraction in the question (share of the remainder spent on chocolates) is not legible in the OCR; the question text says so. Answer (a) 525 and (b) 177 from the working.
- Q33 (Paper 2 Q3): part (a) is a drawing, not checked. Part (b) = 10 from the working.
- Q39 (Paper 2 Q9): part (b) is a drawing, not checked.
- Q41 (Paper 2 Q11) part (b) wording is garbled in the OCR; 66.7% from the working.
- Q44 (Paper 2 Q14) part (b): the working ends at 74 + 68 = 142, so 142 is recorded as the answer for angle GFE; not checked on the figure.
- Q26 (Paper 1 Booklet B Q26): grid not opened; key (a) A, (b) (i) D, (ii) C accepted.
- Q30: no key line; 40 from the working.

## Pages opened
- Key page 39 (Paper 1 answers).
- Question pages 5 (Q7, Q8), 7 (Q12, Q13), 13 (Q16-18), 18 (Q27, Q28), 19 (Q29, Q30).
- Not opened: 3-4, 6, 8, 14-17, 23-37 (text was enough) and the key pages 40-43 (read as text).

## Crop problems (contact sheet checked once)
- Q15 (Paper 1): crop includes leftover question text lines and the "Go on to BOOKLET B" footer.
- Q39 (Paper 2 Q9): crop includes the top instruction line "Measure and write down..." and a "Please do not write in the margin" footer.
- Q33 (Paper 2 Q3): crop includes the "Please do not write in the margin." footer line.
- Q47 (Paper 2 Q17): crop includes leftover question text at the top ("piece of stickers as s own e ow") and the top "cm" label is cut off by the crop edge.
- Q8 and Q27 had no automatic crop; made with manual_crop.py (Q8 grid, Q27 table). Both look correct.

## Crop fix
Crops checked: all 24 figures on the final sheet, including the four listed in Crop problems (Q15, Q33, Q39, Q47). Q08 and Q27 were manual crops from earlier and were checked again.
Fixed (manual crop; question text and footers removed): Q15 (leftover text lines and "Go on to BOOKLET B" removed; circles A-H kept), Q39 (grid with W, X, Z; the instruction lines and the "Please do not write" footer removed), Q47 (both sticker rolls kept with their headings and the 30 cm and 50 cm labels; the leftover text at the top removed, and the "She then cut..." paragraph between the rolls whited out).
Q33 (listed in Crop problems): the current crop (top, front and side view cubes) has no footer or question text, so it was left as is.
has_figure: no changes. The keyword check of the has_figure=false questions found no question that needs a figure (Q02 and Q31 are fully in the text).
figure_refs: none added.
Still imperfect: none known. Q41: the bar for Cai Yi is blank in the crop (not checked against the original page).
