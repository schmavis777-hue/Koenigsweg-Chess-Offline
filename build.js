// Fasst alles zu EINER Offline-Datei zusammen: dist/schach.html
const fs = require('fs'), path = require('path');
const R = (p) => fs.readFileSync(path.join(__dirname, 'src', p), 'utf8');
const css = R('css/board.css') + '\n' + R('css/app.css');
const worker = ['js/core.js', 'js/engine.js', 'js/worker-glue.js'].map(R).join('\n;\n');
const main = ['js/i18n.js', 'js/i18n_en.js', 'js/core.js', 'js/data.js', 'js/data_en.js', 'js/data2.js', 'js/data_lichess.js', 'js/coach.js', 'js/coach_humor.js', 'js/coach_var.js', 'js/board.js', 'js/util.js', 'js/voice.js', 'js/game.js', 'js/openings.js', 'js/analysis.js', 'js/app.js'].map(R).join('\n;\n');
if (/<\/script/i.test(worker + main)) throw new Error('Unzulässiges </script im Code');
const html = `<!doctype html>
<html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#14171c">
<meta http-equiv="Content-Security-Policy" content="default-src 'self' 'unsafe-inline' blob: data:; worker-src blob:; script-src 'self' 'unsafe-inline' blob:; img-src 'self' data: blob:; media-src 'self' blob: data:; connect-src https://api.elevenlabs.io">
<title>Königsweg – Schach offline</title>
<style>${css}</style></head>
<body><div id="app"></div>
<script type="text/plain" id="worker-src">${worker}</script>
<script>${main}</script>
</body></html>`;
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist', 'schach.html'), html);
fs.mkdirSync(path.join(__dirname, 'web'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'web', 'index.html'), html);
console.log('dist/schach.html', (html.length / 1024).toFixed(0) + ' KB');
