# 2022_MahaBodhi report
- Questions: 47 (Paper 1 Booklet A Q1-15 MCQ, Booklet B Q16-30 short, Paper 2 Q1-17 long). The PDF holds Paper 1 and Paper 2, each numbered from 1; Paper 2 questions are renumbered 31-47 (Paper 2 Q n = question_no n+30). `section` is "A", "B" and "Paper 2".
- Figures: 23 flagged (has_figure).
- Answer disagreements: none; all answers match the key. Q17 (symmetry shading) key is a drawing, so the answer is a verbal description (medium confidence).
- OCR fixes of note: P2 Q3 price is ＄9.90 (OCR 8.90; key and image agree); P2 Q10 sequence ends "3, 1"; P2 Q17 fractions 3/5 and 5/9 read from image; P1 Q22 fractions read from image; P2 Q15 "Figure 1" perimeter 36 cm.
- Pages opened: 3-7, 11-16, 19-21, 24, 27-31, 33.
- Crop problems (cropper not edited):
  - Q11: crop includes leftover option text "2400 cm3".
  - Q35: table first-column cell "First 8 hours" cut to "hours".
  - Q36, Q42, Q44, Q46: crops include leftover question text ("Find angle ...", Figure table in Q46 ok) and page footers.
  - Q43: graph crop lost the grid and the right edge (May point and axis label cut off).
  - Q10: options partly visible at left of number line crop.
  - Q06, Q18, Q23, Q26, Q28, Q30, Q45: page footers/mark boxes in crop.
- Low-confidence count: 0 (1 medium: Q17).

## Crop fix
- Re-cropped with manual_crop.py: Q11 (tank with 8, 6, 2, 15 and 20 cm labels; the answer options (1)-(4) excluded), Q18 (triangle ABC with x and 54 degrees; the mark box excluded), Q28 (two rectangles with 30, 20 and ? labels; the B-5 mark box excluded), Q30 (parallelogram WXYZ with 110, a and b; End of Booklet B and the mark box excluded), Q35 (wages table, complete rows; the page number excluded), Q36 (square XYZW with V, U and 45 degrees; the find-angle text excluded), Q42 (triangle ABC with D and 34 degrees; the find-angle text and page footer excluded), Q44 (figure with 73, 38 degrees; find-angle text excluded), Q46 (Figure 1 to 4 stacked with the grey/white table; the caption and footer excluded; the figure is stacked from two boxes).
- Q46 now has bbox of the stacked figure and the stacked field in figures.json.
- Q34 (beakers 500 ml), Q05, Q07, Q08, Q10, Q16, Q17, Q19, Q23, Q26, Q31, Q43, Q45 reviewed on the contact sheet and kept as they were.
- No has_figure changes; no figure_refs added.


## Answer review
- Q17: final Shade the 3rd square (middle) in the bottom row, and the 5th (last) square in the row just below line AB (third row from the top) (was Shade the two squares in the lower half that mirror the shaded squares in the top row (see key figure)). solved from figure (row 4 col 3 and row 3 col 5).
