# 2025_Nanyang (P4 EOY, Nanyang; Booklet A + Booklet B)
- 43 questions: Section A Q1-15 (MCQ, 2 marks; Booklet A), Section B Q16-35 (short, 2 marks; Booklet B), Section C Q36-43 (problem sums, 30 marks; printed without a letter, recorded as C). Numbering continuous 1..43. 21 figure questions (Q12 uses figure_ref to Q11).
- The "answer key" (pages 31-38) is a scan of a completed paper with handwritten workings and circled options; MCQ answers read from the circled numbers. Pages opened as images: 4-10, 13-29 (question pages as pairs) and 31-38 (key); pages 11-12, 30 blank/cover.

## Answer disagreements
None in value; all answers solved agree with the handwritten key.
- Q38: OCR of the question printed 3628 fiction books; the key working is 3528 / 7 = 504, so the question text records 3528 (medium).
- Q24 (measure, 87 deg), Q25 (53 deg) taken from the key, drawings Q31-33 described.
- Q36: 2019 and 2020 values (750 and 1250) read from the key's working.

## Unresolved doubts
- Drawing questions Q31, Q32, Q33: answers are written descriptions (key shows the drawings).
- Q8 options are pictures; Q11 options are four bar graphs (placeholders stored).

## Crop problems
- Q31: NO crop file produced (band starts too low; the given line DE and the angle area are missing). validate.py reports "figure missing" for Q31. Needs a manual crop on page 18 (about y 2100-2500).
- Q4: crop includes blank space below the figure but is complete.
- Q6: crop includes stray "∠a" option text.
- Q7: stray letter "e" at top right.
- Q8: crop is narrow and tiny (nets drawn small) but complete.
- Q9, Q10, Q13: fine (Q13 extra blank space).
- Q24: only the angle's arms are cropped; the lower horizontal arm is cut short on the right.
- Q30: ink-like horizontal lines are part of the figure (rectangles); fine.
- Q39: crop shows the footpath figure partly whited (field texture partly erased) and omits the right-hand 13 m label.
- Q12 (figure_ref Q11): no own crop, uses Q11's table/graphs.

## Crop fix
Crops checked: 6 flagged. Fixed: Q6 (stray angle option text removed; quadrilateral with a, b, c, d kept), Q7 (stray letter removed, question text removed; rectangle figure kept), Q24 (both arms of angle x now complete, lower arm no longer cut short), Q31 (no crop before; the given line DE with labels D and E is now cropped on page 18), Q39 (footpath figure with 3 m and 13 m and 24 m labels, question text removed; field hatching kept as printed). Q12 uses Q11 via figure_ref (valid). Q4, Q8, Q9, Q10, Q13, Q30 left as they are (complete). has_figure changes: none. Still imperfect: Q39 field texture is hatched as printed and partly faint from the scan; Q8 nets are small but complete.

## Answer review
Reviewed 6 flagged question(s) against the page images and the answer key.
- Q24: final 87. no change. ok (reviewed): measured 86.5 deg, key 87
- Q25: final 53. no change. ok (reviewed): the 37 deg is angle OXY, so angle OXW = 90 - 37 = 53
- Q31: final (drawing) ray EF from E so that angle DEF = 118 degrees (obtuse), F above line DE (up and to the right of E, as in the key); protractor centred on E with ED as base line; mark the angle with an arc and label it 118 degrees. answer text made precise (drawing question). ok (reviewed): key shows F up-right of E with 118 degrees marked
- Q32: final (drawing) square ABCD: AB goes 3 squares right and 2 squares up (A to B). BC goes 2 squares left and 3 squares up (B to C), CD goes 3 squares left and 2 squares down, DA goes 2 squares right and 3 squares down. So C is 2 left, 3 up from B and D is 2 left, 3 up from A (C top, D left, as in the key). answer text made precise (drawing question). ok (reviewed): key shows the tilted square with C at the top and D on the left
- Q33: final (drawing) mirror image in the dotted line MN: reflect each vertex of the given lower part to the same distance above MN. Vertices below MN are 2 squares down (column 3), 1 down (columns 4 and 6) and 3 down (column 7); draw the matching vertices 2, 1, 1 and 3 squares above MN in the same columns, the first vertex (column 1) staying on MN, joined in the same order, with the right vertical edge in column 7 going up 3 squares. answer text made precise (drawing question). ok (reviewed): key shows the reflected shape above MN
- Q38: final (a) 3024; (b) 4032. no change. ok (reviewed): scan prints 3528 fiction books; non-fiction 3528 / 7 = 504; (a) 3528 - 504 = 3024; (b) 3528 + 504 = 4032; key agrees
