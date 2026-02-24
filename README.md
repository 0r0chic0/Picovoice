# Picovoice

React + TypeScript app for **word-level Levenshtein** comparison of two sentences. Shows an animated word-to-word grid, WER and edits when the animation finishes.

## Algorithm (`src/levenshtein.ts`)

- Tokenize both sentences (case-insensitive).
- DP table: `lev_distance[i][j]` = min edit cost to align reference prefix `i` with hypothesis prefix `j`; `operation[i][j]` = chosen move (match/substitute/insert/delete).
- Base: first row/column = insert/delete costs; (0,0) = match.
- Fill: each cell = min of diagonal (match/substitute), left (insert), up (delete).
- Backtrack from bottom-right to (0,0) to get steps in reading order.

## Run

```bash
npm install
npm run dev
```

Then open the app, enter two sentences, click **Compare**. Use Pause/Resume and Reset as needed.

- `npm run build` — production build  
- `npm run preview` — serve production build
