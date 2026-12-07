# Königsweg

**Königsweg** is an offline-first chess app built with vanilla JavaScript and Electron. It bundles into a single HTML file or a Windows `.exe`, and needs no account or server.

> Deutsche Kurzanleitung: [docs/README.de.md](docs/README.de.md)

## Features

**Play**
- Bots from about 250 to 3000 Elo, plus 14 character bots with their own playing styles and chat lines
- Bullet, blitz and rapid time controls (or a custom time with increment, or no clock), premoves, legal-move hints, drag and drop
- A training mode against the coach with adjustable Elo, hints and takebacks
- Customizable boards (8 themes plus custom colors) and piece sets (6 sets plus custom colors)

**Learn openings**
- About 3,700 named lines (CC0 Lichess opening list) plus hand-written openings with move comments
- Learn (move by move with explanations), Practice (you play the line) and Deepen (random lines, streaks)
- Search, ECO filter, and import of your own lines from PGN or move lists

**Analyze**
- chess.com-style game review: brilliant, great, best, excellent, good, book, inaccuracy, mistake, miss, blunder
- Accuracy per player, evaluation graph, best move arrows, retry mode for your mistakes
- PGN import and export

**Coach**
- Seven original coach personalities, from warm to hype streamer to dry, with name, avatar and your own picture
- Sacrifice-aware commentary ("He sacrificed the queen!") and varied phrasing so lines rarely repeat
- German and English UI, and a separate coach language

**Voice**
- Offline speech through the system voice
- Optional ElevenLabs integration with your own cloned voice, with sentence and word packs that are generated once online and then played offline
- Record or upload your own clips for sacrifices, brilliant moves, blunders and results

## Installation

You need nothing for option 1. Options 2 and 3 need [Node.js](https://nodejs.org) (LTS).

### Option 1: just open it (no install)
1. Download or clone this repository.
2. Open `dist/schach.html` in Chrome, Edge or Firefox. It works offline.

### Option 2: desktop window
```bash
git clone https://github.com/schmavis777-hue/Koenigsweg-Chess-Offline.git
cd Koenigsweg-Chess-Offline
npm install        # once, needs internet
npm start          # builds and opens the desktop app
```
On Windows you can also double-click `STARTEN.bat`.

### Option 3: build a Windows `.exe`
```bash
npm install
npm run dist
```
Or double-click `BAUEN.bat` on Windows. The installer and a portable `.exe` appear in `release/`.
The `.exe` has to be built on your own machine, it is not part of this repository.

### Rebuilding the single HTML file
After changing anything in `src/`, run `node build.js`. It writes `dist/schach.html`.

## How to use

| Area | What to do |
|---|---|
| **Play** | Pick a bot (by Elo or a character), choose a time control and a color, then start. Click a piece to see where it can go, or drag it. Right-click draws arrows and marks squares (Shift = red, Ctrl = blue, Alt = yellow). Moves can be premoved while the opponent thinks. |
| **Training** | Play against your coach at any strength from 400 to 3000 Elo. Every move is rated live. Use hints and takebacks. Endgame drills are included. |
| **Openings** | Open an opening card, then choose **Learn**, **Practice** or **Deepen**. Use the search box inside an opening to find a line. Use **Import your own lines** to add your own PGN. Progress is saved. |
| **Analysis** | Open a saved game or paste a PGN. The review shows accuracy, move ratings, an evaluation graph and the engine's best move. Use **Practise mistakes** to replay your errors. |
| **Settings** | Board and pieces, sounds, language (DE or EN), and everything about the coach: name, avatar, personality, language, voice. |

Your games, progress and settings are stored locally in the app. Nothing is uploaded, except the text you send to ElevenLabs when you use that optional feature.

## Coach voice with your own cloned voice

The coach can speak with a voice you clone at ElevenLabs. Step-by-step instructions, costs and troubleshooting are in **[docs/VOICE_CLONING.md](docs/VOICE_CLONING.md)**.

## Project structure
```
src/js/core.js         chess rules (0x88, perft-tested)
src/js/engine.js       search (alpha-beta, TT, LMR, null move), Elo scaling, bot styles
src/js/coach.js        move classification, accuracy, coach texts
src/js/coach_var.js    phrase variety and no-repeat memory
src/js/data*.js        openings, bots, time controls (data_lichess.js is generated)
src/js/voice.js        voice clips, speech output, ElevenLabs cache and packs
src/js/board.js        board, SVG pieces, drag and drop, premove, arrows
src/js/game.js, openings.js, analysis.js, app.js    views
tools/gen_lichess.js   regenerates the opening database from the Lichess TSV files
build.js               bundles everything into dist/schach.html
electron/main.js       desktop window
tests/                 Node and Playwright tests
```

Regenerate the opening data: clone [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings), then run `node tools/gen_lichess.js <folder with a.tsv … e.tsv>`.

## Tests
```bash
node tests/data-test.js     # every opening line is legal
node tests/perft.js         # move generator
node tests/engine-test.js
python3 tests/ui3.py        # UI tests need Python with Playwright
```
Some UI tests expect a local mock audio file at `/tmp/fake.wav`.

## Known limitations
- The "AI" is a self-written classical chess engine, not a neural network and not an LLM. Bot Elo values are approximations. It is not Stockfish-strong.
- Opening lines end where the database ends (usually 5 to 12 moves) and have no per-move comments. Deeper lines can be imported as PGN.
- The ElevenLabs integration was only tested against a mocked API, not against the real service.
- The `.exe` is not built in this repository and the Windows packaging was not tested here.
- The coach personalities are original characters and do not imitate real people.

## Credits and license
- Opening names and moves: [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0).
- `package.json` declares the MIT license. Add a `LICENSE` file if you want to publish it that way.
