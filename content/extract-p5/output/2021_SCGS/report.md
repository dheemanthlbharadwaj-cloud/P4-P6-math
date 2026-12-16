# 2021_SCGS report
47 questions (Booklet A 1-15, Booklet B 16-30, Paper 2 numbered 31-47). 15 figures.
Answers from key pages 32-33; no disagreements. Q30 printed '97 left' (key 32 implies 3n=96).
Doubts: Q21 cubes count (key 13), Q37 and Q46 (medium confidence).
Pages opened: 2-6,8-14,17-30,32-33.
Crop problems: Q03 scale crop cuts the left end/ticks (only labels); Q09 crop includes leftover option text; Q15 includes 'End of Booklet A'; Q24 leftover question text; Q32 leftover '∠a.'; Q37 cut off at top/left (partial figure); Q44 tank figure cut at bottom; Q47 table kept in text (has_figure false).

## Crop fix
- Q03, Q09, Q15, Q24, Q32, Q37, Q44 re-cropped with manual_crop.py. Q09 leftover option text (the option fragments left of the figure) whited out; Q24 leftover question text (a and b lines) whited out.
- Q47: now a figure (the Correct/Wrong/Missed table), has_figure set to true; the crop is the table only, the footer is excluded.

## Answer review
- Q21: 13 cubes, key agrees.
- Q29: Drawing; text answer from key diagram.
- Q34: F.
- Q37: 400 cm².
- Q46: 171 cm² (rectangle 135 + square 81 - overlap 45).
