# Cat Box

A neighborhood sandbox where you play a stray cat with something to prove. Browser first (three.js), Godot later.

Read first: `project-notes/DESIGN.md` (what the game is), `project-notes/DECISIONS.md` (what Connor agreed to), `project-notes/TODO.md` (what's next). For models and animation: `project-notes/ASSET-PIPELINE.md`.

## Rules
- The cat must match `reference/cat-*.png`. Never judge a model change without a review sheet (`python3 tools/review.py`), drawing on top, model below.
- The game owns timing, movement and hit frames. Animation follows. No canned clips, no root motion.
- UI: bold and colorful like Kingdom Hearts 2. No over-explaining, few small labels above headings. Windows keep their size when text changes.
- Connor designs and plays, he doesn't write code. Plain words, short, flag assumptions, say what couldn't be tested.
- No helper agents without his OK. Big jobs get a short plan first.
- Update DESIGN, DECISIONS and TODO with every change that affects them.
