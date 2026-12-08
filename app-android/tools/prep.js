// Kopiert die gebaute Offline-Seite in den Web-Ordner der Android-App (www/index.html)
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..', '..', 'dist', 'schach.html');
if (!fs.existsSync(src)) { console.error('dist/schach.html fehlt. Erst "node build.js" im Hauptordner ausführen.'); process.exit(1); }
const www = path.join(__dirname, '..', 'www');
fs.mkdirSync(www, { recursive: true });
fs.copyFileSync(src, path.join(www, 'index.html'));
console.log('www/index.html bereit (' + (fs.statSync(src).size / 1024).toFixed(0) + ' KB)');
