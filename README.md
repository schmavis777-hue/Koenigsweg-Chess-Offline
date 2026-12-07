# Königsweg

**Königsweg** is an offline-first chess app built with vanilla JavaScript and Electron. It bundles into a single HTML file or a Windows `.exe`, and needs no account or server.

## Play
- Bots from about 250 to 2800 Elo, including character bots with their own personalities and chat lines
- Bullet, blitz and rapid time controls, premoves, and legal-move hints
- A training mode against the coach, with adjustable Elo
- Customizable board and piece themes

## Learn
- An opening trainer with Learn, Practice and Deepen modes
- About 3,700 named lines, built from the CC0 Lichess opening list plus hand-written openings with move comments
- Search, an ECO filter, and PGN or move import for your own lines

## Analyze
- Game review with chess.com-style move classifications (brilliant, great, best, mistake, blunder and so on)
- Accuracy scores, a retry mode for your mistakes, and coach commentary that follows the game

## Coach
- Seven original coach personas, from warm to hype streamer to dry, with their own names, avatars and uploadable images
- Sacrifice-aware commentary ("He sacrificed the queen!") and varied phrasing, so lines don't repeat
- German and English UI, with a separate coach language

## Voice
- Offline speech through the system voice
- Optional ElevenLabs integration with your own cloned voice. Generate sentence and word packs once online, then play them offline from a local cache.
- Record your own clips for sacrifices, brilliant moves and blunders

## Notes
- The personas are original characters and don't imitate real streamers.
- The ElevenLabs integration was only tested against a mocked API.
- Opening lines end where the database ends (usually 5 to 12 moves) and have no per-move comments. Deeper lines can be imported as PGN.

## Build
`node build.js` creates `dist/schach.html`. Run `BAUEN.bat` on Windows to package the `.exe`.

## Credits
Opening data from [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0).
