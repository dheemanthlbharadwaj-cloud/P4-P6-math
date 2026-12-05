# 2022_ACSJ report
- 45 questions (Q1-20 Section A MCQ 2 marks; Q21-40 Section B short 2 marks; Q41-45 Section C long 4 marks each, marks inferred from the 20-mark section and part marks), 20 with figures.
- The PDF also contains a second, unrelated paper "SA2 REVISION 2" (pdf pages 25-36, Booklet A only, 20 MCQs, with its own key on page 35). NOT extracted; only the real SA2 paper (pdf pages 1-23, key on pages 33-34) is in questions.json.
- Answer key: all 45 match my own solutions (Q7, Q8, Q38 checked against the image; Q30 key is a shaded grid picture, recorded as text). No disagreements.
- OCR key page 33 missed Q5/Q10/Q15/Q20; read from image (3, 2, 1, 2).
- Q37 is printed as "bar graph" but is a line graph; wording kept, noted in ocr_fixes.
- Q34/Q35 share one table; both flagged has_figure.
- Pages opened: 2,3,4,5,6,7,8,10,11,14,16,17,22,33.
- Low-confidence: 0.

## Crop problems
- Q24: crop is the empty answer box, the angle figure is missing.
- Q34, Q35: crops (if any) are answer boxes or footer; the shared table is not captured.
- Q6: includes question text/options and footer; Q7: leftover option text "angle d"; Q14: includes page footer.
- Q8: bar graph without options (fine); Q12: only options 1 and 2 shown, options 3 and 4 missing.
- Q4: label A cut off. Q17: 8 cm side label/arrow cut. Q37: faint grid noise, answer box included. Q38, Q36, Q40, Q27, Q30: contain answer box/footer (minor).

## Crop fix
- Checked 19 figures plus all text-only questions. Fixed (manual): Q04, Q06, Q07, Q08, Q12, Q14, Q16, Q17, Q24, Q27, Q30, Q32, Q33, Q34, Q36, Q37, Q38, Q40 (answer boxes, footers, question text removed; cut labels and missing options restored). Q10 kept from the automatic cropper.
- figure_ref added: Q35 -> Q34 (shared CCA table).
- has_figure changes: none.
- Still imperfect: scan noise (speckled shading in Q30, faint grid in Q37).
