// Passt das von "npx cap add android" erzeugte Projekt an:
// Hochformat, Mikrofon-Rechte, Audio ohne Tipp-Pflicht, Statusleistenfarbe, Icons.
// Kann beliebig oft ausgeführt werden.
const fs = require('fs'), path = require('path');
const root = path.join(process.argv[2] || path.join(__dirname, '..', 'android'));
const main = path.join(root, 'app', 'src', 'main');
function walk(d, out) { out = out || []; for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p, out) : out.push(p); } return out; }
if (!fs.existsSync(main)) { console.error('Android-Projekt nicht gefunden: ' + main); process.exit(1); }

/* 1. Manifest */
const mf = path.join(main, 'AndroidManifest.xml'); let m = fs.readFileSync(mf, 'utf8');
if (!/screenOrientation/.test(m)) m = m.replace(/<activity\b/, '<activity\n            android:screenOrientation="portrait"');
if (!/windowSoftInputMode/.test(m)) m = m.replace(/<activity\b/, '<activity\n            android:windowSoftInputMode="adjustResize"');
['RECORD_AUDIO', 'MODIFY_AUDIO_SETTINGS'].forEach(function (p) { if (!m.includes('android.permission.' + p)) m = m.replace('</manifest>', '    <uses-permission android:name="android.permission.' + p + '" />\n</manifest>'); });
fs.writeFileSync(mf, m);

/* 2. MainActivity */
const ma = walk(path.join(main, 'java')).find(function (f) { return /MainActivity\.java$/.test(f); });
if (!ma) { console.error('MainActivity.java nicht gefunden'); process.exit(1); }
const pkg = /package\s+([\w.]+);/.exec(fs.readFileSync(ma, 'utf8'))[1];
fs.writeFileSync(ma, `package ${pkg};

import android.graphics.Color;
import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.parseColor("#14171C"));
        getWindow().setNavigationBarColor(Color.parseColor("#14171C"));
    }

    @Override
    public void onStart() {
        super.onStart();
        WebView wv = getBridge().getWebView();
        WebSettings st = wv.getSettings();
        st.setMediaPlaybackRequiresUserGesture(false); /* Coach-Stimme ohne extra Tippen */
        st.setDomStorageEnabled(true);
        st.setTextZoom(100);
    }
}
`);

/* 3. Icons (runde und eckige Varianten, Adaptive-Icons entfernen, damit unser Icon überall gilt) */
const icons = path.join(__dirname, '..', 'icons'), res = path.join(main, 'res');
fs.rmSync(path.join(res, 'mipmap-anydpi-v26'), { recursive: true, force: true });
['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi'].forEach(function (d) {
  ['ic_launcher', 'ic_launcher_round', 'ic_launcher_foreground'].forEach(function (n) {
    const s = path.join(icons, d + '_' + n + '.png'), t = path.join(res, 'mipmap-' + d, n + '.png');
    if (fs.existsSync(s) && fs.existsSync(path.dirname(t))) fs.copyFileSync(s, t);
  });
});
/* 4. Optional: Gradle aus lokaler Datei statt per Java-Download (hilft bei Zertifikatsproblemen) */
if (process.argv[3]) {
  const wp = path.join(root, 'gradle', 'wrapper', 'gradle-wrapper.properties');
  if (fs.existsSync(wp)) {
    const url = 'file:///' + process.argv[3].replace(/\\/g, '/').replace(/:/g, '\\:');
    fs.writeFileSync(wp, fs.readFileSync(wp, 'utf8').replace(/^distributionUrl=.*$/m, 'distributionUrl=' + url));
    console.log('Gradle kommt aus lokaler Datei: ' + process.argv[3]);
  }
}
console.log('Android-Projekt angepasst (Hochformat, Mikrofon, Audio, Icons).');
