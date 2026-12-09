# Königsweg

**Königsweg** is an offline-first chess app built with vanilla JavaScript and Electron. It bundles into a single HTML file or a Windows `.exe`, and needs no account or server.

**Try it in the browser:** https://koenigswegchess.netlify.app (the same app as a web page, no install). For the Windows desktop version, follow the install guide below.

> Deutsche Kurzanleitung: [docs/README.de.md](docs/README.de.md)

## Features

**Play**
- 60 bots in five tiers like chess.com (Neu im Schach / Beginner, Intermediate, Advanced, Expert, Master: 150 to 3000 Elo) with filter chips, plus 18 character bots with their own playing styles and chat lines
- Bullet, blitz and rapid time controls (or a custom time with increment, or no clock), premoves, legal-move hints, drag and drop
- A training mode against the coach with adjustable Elo, hints and takebacks
- Customizable boards (8 themes plus custom colors) and piece sets (6 sets plus custom colors)

**Learn openings**
- About 12,900 named lines in roughly 490 opening cards (CC0 Lichess opening list merged with eco.json), plus hand-written openings with move comments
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
- The humorous coach draws from large phrase pools and never repeats a sentence or a sentence opening until a whole pool has been used once (state is kept across restarts)
- Optional ElevenLabs integration with your own cloned voice, with sentence and word packs that are generated once online and then played offline
- Record or upload your own clips for sacrifices, brilliant moves, blunders and results

## Installation

There is no ready-made installer in this repository. You build it once on your own PC with a double-click. This takes about 5 to 10 minutes. Windows 10 or 11 (64-bit) is recommended.

### What you need to install
| Program | Why | Where |
|---|---|---|
| **Node.js (LTS version)** | Builds the app. This is the only program you have to install yourself. | [nodejs.org](https://nodejs.org) |

Also needed: an internet connection **for the first build only** (it downloads about 150 MB of build tools) and about 1 GB of free disk space. The finished app works completely offline.

You do **not** need Git, Python, Visual Studio or an account of any kind.

### Install on Windows (step by step)
1. **Install Node.js.** Download the **LTS** version from [nodejs.org](https://nodejs.org), run the installer and keep clicking "Next" with the default settings. Restart the PC if the installer asks for it.
2. **Download the app.** On this page click the green **Code** button, then **Download ZIP**.
3. **Extract the ZIP.** Right-click the file, choose **Extract All…**, and put the folder somewhere simple such as `C:\Koenigsweg`. Do not run it from inside the ZIP file.
4. **Build it.** Open the extracted folder and double-click **`BAUEN.bat`**. A black window opens, installs the tools (including `npm audit fix --force` for security updates) and builds the app. Wait until it says "Fertig" (done). Do not close the window before that.
5. **Install or start it.** A folder named **`release`** opens automatically. It contains:
   - `Koenigsweg-Setup-1.0.0.exe`: the **installer**. Double-click it to install the app with a Start menu and desktop shortcut.
   - `Koenigsweg-Portable-1.0.0.exe`: the **portable version**. It needs no installation, just double-click it. You can also copy it to a USB stick.
6. **Start playing.** Open "Königsweg" from the desktop shortcut or double-click the portable `.exe`.

After this you no longer need Node.js, the ZIP or an internet connection to play.

**If Windows shows "Windows protected your PC":** the app is not code-signed, so SmartScreen warns about it. Click **More info**, then **Run anyway**.

### Quickest way to try it without building anything
Extract the ZIP and double-click **`dist/schach.html`**. It opens in Chrome, Edge or Firefox and works offline. Some browser features (such as the optional voice setup) can behave slightly differently than in the desktop app.

### Android app (APK, portrait)

The app also runs on Android phones as a real app. The phone layout (bottom tab bar, full-width board) is built in, and the coach voice works the same way (system voice, ElevenLabs, stored sentence and word packs). You build the APK on your Windows PC:

1. Install **Node.js LTS** (see above). Nothing else: the script downloads Java 17 and the Android SDK itself.
2. Double-click **`BAUEN-ANDROID.bat`**. The first run downloads about 1.5 GB and takes several minutes. Later runs are fast.
3. When it says "Fertig", the file **`Koenigsweg-Android.apk`** is in the project folder.
4. Copy it to your phone (USB, cloud, mail), tap it and allow "Install from unknown sources". The APK is signed with the debug key, which is fine for your own use. It is not meant for the Play Store.

Notes: the app is locked to portrait. The Android back button goes back to the main menu and exits on a double press. Stored voice packs live in the app's storage, so create them inside the app on the phone (or use ElevenLabs online). If the build fails, run the bat again and read the last messages; the usual causes are no internet or too little disk space (about 3 GB).

### Other options
- **Desktop window without building an `.exe`:** double-click `STARTEN.bat`, or run `npm install` once and then `npm start`.
- **Command line build:** `npm install` then `npm run dist`. The files appear in `release/`.
- **After changing the source:** run `node build.js` to regenerate `dist/schach.html`.
- **macOS and Linux:** `BAUEN.bat` is Windows only. Run `npm install && npm start` to use the desktop window. Building installers for these systems is untested.

### Troubleshooting

- `self-signed certificate in certificate chain` while downloading Electron: an antivirus "HTTPS scan" or a company network is rewriting the connection. `BAUEN.bat` already uses the Windows certificate store. If it still fails, switch off the web shield / HTTPS scanning briefly, use a phone hotspot, or answer "J" when the script offers to disable the certificate check for this one build.
| Problem | Fix |
|---|---|
| "Node.js fehlt" (Node.js is missing) | Install Node.js LTS from [nodejs.org](https://nodejs.org), then close and reopen the window and run `BAUEN.bat` again. |
| The build stops with a red error | Check that you are online and that the folder path has no special characters. Run `BAUEN.bat` again. If it still fails, open an issue and paste the last 20 lines of the window. |
| Antivirus deletes or blocks the `.exe` | Unsigned apps are sometimes flagged by mistake. Allow the file in your antivirus, or use `dist/schach.html` instead. |
| Nothing happens when double-clicking `BAUEN.bat` | You are probably inside the ZIP file. Extract it first. |

The Windows build was not tested in this repository's environment, so please report problems you run into.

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
web/index.html         the same app as a single page, published at koenigswegchess.netlify.app (rebuilt by `node build.js`)
BAUEN-ANDROID.bat      builds the Android APK (Capacitor project in app-android/)
src/js/data*.js        openings, bots, time controls (data_lichess.js is generated)
src/js/voice.js        voice clips, speech output, ElevenLabs cache and packs
src/js/board.js        board, SVG pieces, drag and drop, premove, arrows
src/js/game.js, openings.js, analysis.js, app.js    views
tools/gen_lichess.js   regenerates the opening database from the Lichess TSV files (and optionally eco.json)
build.js               bundles everything into dist/schach.html
electron/main.js       desktop window
tests/                 Node and Playwright tests
```

Regenerate the opening data: clone [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings), then run `node tools/gen_lichess.js <folder with a.tsv … e.tsv> [<folder with ecoA.json … ecoE.json>]`. The second folder is optional ([JeffML/eco.json](https://github.com/JeffML/eco.json), MIT).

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
- The `.exe` has to be built on your own PC with `BAUEN.bat`. The Windows packaging was not tested by the author of the code.
- The coach personalities are original characters and do not imitate real people.

## Credits and license
- Opening names and moves: [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0) and [JeffML/eco.json](https://github.com/JeffML/eco.json) (MIT). See THIRD_PARTY_NOTICES.md.
- `package.json` declares the MIT license. Add a `LICENSE` file if you want to publish it that way.
