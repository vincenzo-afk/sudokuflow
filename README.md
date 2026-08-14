# SudokuFlow

SudokuFlow is a premium, Notion-inspired Sudoku workspace built entirely with pure HTML, CSS, and JavaScript — no frameworks, no fluff. Play, learn, analyze, and compete across game modes with a clean minimal UI, smart hints, AI solver, daily challenges, and full offline support.

## Features

- **Puzzle Generation** — Every puzzle is generated on the fly with a guaranteed unique solution (verified by the solver engine)
- **5 Difficulty Levels** — Easy, Medium, Hard, Expert, Insane, plus a Custom mode where you choose the exact number of clues (17–50)
- **6 Game Modes** — Classic, Timed Rush (10-minute countdown), Zen, Hardcore (3-mistake limit), Infinite, and Daily Challenge
- **Smart Hints** — 3 hint levels: Gentle, Pointed, and Full (with technique explanation)
- **Pencil Notes** — Toggle notes mode (N) and annotate candidates on any cell
- **Undo / Redo** — Full move history with Ctrl+Z / Ctrl+Y support
- **Mistake Detection** — Immediate, On Submit, or Off, with conflict highlighting
- **Live Statistics** — Timer, progress ring, mistake counter, hints used, score, streak, and best times
- **Strategy Assistant** — Real-time technique suggestions (naked singles, hidden singles, and more)
- **Daily Challenge** — Same puzzle for everyone each day, with streak tracking and a daily leaderboard
- **Leaderboard** — Daily and All-Time best scores stored locally
- **Achievements** — 10 unlockable achievements
- **Themes** — Notion Light, Notion Dark, Cream, Paper, Forest, Midnight
- **Learn Module** — 6 lessons covering Naked Singles through Swordfish
- **Custom Puzzles** — Load any 81-character puzzle string (validated and solved automatically)
- **Share** — Copy puzzle strings or share links via URL hash
- **Offline Support** — Full localStorage persistence: auto-save, continue games, settings, and stats

## How to Play

1. Open `index.html` in any modern browser (or host it with any static server)
2. Pick a difficulty and game mode, or hit New Game from the sidebar
3. Click a cell and type a number (1–9), or use the number pad
4. Use N for notes, H for hints, and Ctrl+Z to undo

Keyboard shortcuts: `1–9` fill, `Backspace` erase, `Arrows` navigate, `N` notes, `H` hint, `P` pause, `F` focus mode, `?` shortcuts help, `Space` deselect.
