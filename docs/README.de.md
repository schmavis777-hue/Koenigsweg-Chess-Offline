# Königsweg – Schach komplett offline

Eine eigenständige Schach-App ohne Internet, ohne Konto, ohne Abo. Alles läuft lokal auf deinem Computer.

**Im Browser ausprobieren:** https://koenigswegchess.netlify.app (ohne Installation). Die Desktop-Version baust du wie unten beschrieben.

## Installieren (Windows) – Schritt für Schritt
Es gibt keinen fertigen Installer im Repository. Du baust ihn einmal selbst per Doppelklick (ca. 5 bis 10 Minuten).

**Was du installieren musst:** nur **Node.js (LTS)** von https://nodejs.org (Standardeinstellungen, immer „Weiter“). Kein Git, kein Python, kein Konto.
Du brauchst nur beim ersten Bauen Internet (ca. 150 MB) und etwa 1 GB freien Speicher. Die fertige App läuft komplett offline.

1. Node.js (LTS) installieren, Rechner neu starten, falls verlangt.
2. Auf GitHub auf **Code → Download ZIP** klicken.
3. ZIP **entpacken** (Rechtsklick → „Alle extrahieren“), z. B. nach `C:\Koenigsweg`. Nicht aus der ZIP heraus starten.
4. **`BAUEN.bat`** doppelklicken und warten, bis „Fertig“ erscheint.
5. Im Ordner **`release`** liegt `Koenigsweg-Setup-1.0.0.exe` (Installer mit Verknüpfung) und `Koenigsweg-Portable-1.0.0.exe` (ohne Installation, auch für USB-Stick).
6. Installer oder portable Datei doppelklicken und spielen.

Zeigt Windows „Der Computer wurde durch Windows geschützt“, klicke auf **Weitere Informationen → Trotzdem ausführen** (die App ist nicht signiert).

**Ohne Bauen ausprobieren:** `dist/schach.html` doppelklicken, öffnet sich im Browser und läuft offline.
**Desktop-Fenster ohne .exe:** `STARTEN.bat`.

## Was drin ist
- **Gegen Bots spielen**: 60 Bots in fünf Stufen wie bei chess.com (Neu im Schach, Anfänger, Fortgeschritten, Experte, Meister: 150–3000 Elo) mit Filter, dazu 18 Charakter-Bots mit eigenem Stil
  (z. B. Damen-Dieter, Randbauer Rudi, Opfer-Oskar, Gambit-Gerda, Hängende Hannah).
- **Zeitmodi**: Bullet, Blitz, Schnellschach, eigene Zeit, mit Inkrement, oder ohne Uhr.
- **Premove**, Zugziele beim Anklicken, Drag & Drop, Pfeile/Markierungen per Rechtsklick
  (Shift = rot, Strg = blau, Alt = gelb), Umwandlungsdialog, Brett drehen.
- **Training mit Coach**: Stärke frei von 400 bis 3000 Elo, Live-Bewertung jedes Zugs
  (Brillant, Großartig, Bester, Exzellent, Gut, Buchzug, Ungenauigkeit, Fehler, Verpasst, Patzer),
  Tipps, Zurücknehmen, dazu Endspiel-Stellungen (Matt mit Dame/Turm, Lucena, Opposition …).
- **Eröffnungen**: rund 490 Karten mit etwa 12.900 benannten Linien (Lichess-Liste, CC0, plus eco.json, MIT) plus handgeschriebene Eröffnungen mit Zugkommentaren.
  **Eigene Linien importieren**: Züge oder PGN einfügen (z. B. von lichess/chess.com), jede Partie wird eine Linie. Pro Eröffnung **Lernen**
  (Zug für Zug mit Erklärungen), **Üben** (du spielst die Linie), **Vertiefen** (zufällige Linien, Serien, Fehlerzähler). Der Fortschritt wird gespeichert.
- **Partieanalyse**: Genauigkeit pro Spieler, Bewertungsgraph, Zugbewertungen mit Symbolen,
  bester Zug als Pfeil, Engine-Variante, „Fehler üben“. PGN importieren/exportieren.
- **Personalisierung**: 8 Brettdesigns + eigene Farben, 6 Figurensätze + eigene Farben, Koordinaten,
  Animationen, Sounds. Der Coach hat Name, Avatar, Farbe, 7 Persönlichkeiten (ermutigend, streng,
  humorvoll, sachlich, Speed-Streamer, Hype-Kommentator, Trockener Witzbold; bei Brillant-Opfern kommentiert der Coach die geopferte Figur, z. B. „He sacrificed the queen!“, und bei eingestellten Figuren auch), Coach-Vorlagen (Coach Lena,
  Blitz-Benno, Kommentator Kai, Witz-Wanda …), Ausführlichkeit und Strenge.
- **Coach-Bild und Coach-Sprache**: Unter Einstellungen → Coach kannst du ein eigenes Bild hochladen (wird auf 256 px verkleinert und lokal gespeichert)
  und die Sprache der Coach-Kommentare unabhängig von der Oberfläche wählen (z. B. App deutsch, Coach englisch).
- **Coach-Stimme**: Unter Einstellungen → Coach nimmst du eigene Clips auf (Mikrofon) oder lädst Audiodateien hoch, z. B. mit einem
  Online-Dienst aus deiner eigenen Stimme erzeugt. Slots: Opfer pro Figur („He sacrificed the rook!“), eingestellte Dame/Turm,
  Brillant/Großartig/Fehler/Patzer/Verpasst, Sieg/Niederlage/Remis. Die App spielt den passenden Clip automatisch ab.
  Die Clips bleiben lokal (IndexedDB). Es wird keine Stimme geklont, es werden nur deine Dateien abgespielt.
- **Sprachausgabe / deine Stimme offline**: Der Coach kann alle Texte vorlesen. Modi: Windows-Stimme (offline) oder deine geklonte Stimme
  über ElevenLabs (API-Key + Voice-ID eintragen). Jeder online erzeugte Satz wird dauerhaft lokal gespeichert und danach offline
  in deiner Stimme abgespielt. Mit „Stimmpaket erzeugen“ werden alle festen Sätze eines Coach-Stils (ca. 100 Sätze) auf einmal
  erzeugt. Sätze mit Zügen, Zahlen oder Namen lassen sich nicht vorab erzeugen: Dafür gibt es das „Wortpaket“ (einzelne Wörter, Basis ca. 800 Wörter / 4.000 Zeichen, „Alles“ ca. 3.000 Wörter / 20.000 Zeichen). Offline setzt die App solche Sätze aus den gespeicherten Wörtern zusammen, was abgehackter klingt als ein ganzer Satz. Fehlt ein Wort, spricht die Windows-Stimme den Satz.
  Kein Stimmmodell läuft in der App selbst (das Klonen passiert bei ElevenLabs). Die Anbindung ist mit einer simulierten
  Antwort getestet, nicht gegen den echten Dienst.
- **Eigene Clips (Extra)**: Unter Einstellungen → Coach → Coach-Stimme nimmst du eigene Clips auf oder lädst Audiodateien hoch
  (Opfer pro Figur, eingestellte Dame/Turm, Brillant/Großartig/Fehler/Patzer/Verpasst, Sieg/Niederlage/Remis). Sie haben Vorrang
  vor der Sprachausgabe und sind separat ein- und ausschaltbar.
- **Deutsch / English**: Umschalter in der Seitenleiste (DE | EN) und unter Einstellungen → Allgemein.
  Alles ist übersetzt: Oberfläche, Coach-Texte, Bots, Eröffnungen und Kommentare.

## Projektaufbau
```
src/js/core.js      Schachregeln (0x88, perft-getestet)
src/js/engine.js    Suche (Alpha-Beta, TT, LMR, Nullzug), Elo-Skalierung, Bot-Stile
src/js/coach.js     Zugklassifizierung, Genauigkeit, Coach-Texte
src/js/data.js      Eröffnungen, Bots, Zeitmodi  <- hier kannst du Inhalte ergänzen
src/js/board.js     Brett, Figuren (SVG), Drag & Drop, Premove, Pfeile
src/js/game.js / openings.js / analysis.js / app.js   Ansichten
build.js            fasst alles zu dist/schach.html zusammen
electron/main.js    Desktop-Fenster
```
Eigene Eröffnung ergänzen: in `src/js/data.js` einen Eintrag kopieren, Züge in SAN eintragen
(Kommentar in `{…}` direkt hinter den Zug), dann `node build.js`.

## Ehrlich gesagt
- **Eröffnungen**: Die Linien der Datenbank enden dort, wo die Datenbank aufhört (meist nach 5 bis 12 Zügen) und haben keine eigenen Zugkommentare.
  Tiefere Repertoire-Linien kannst du über „Eigene Linien importieren“ als PGN laden.
- **Coach-Stile**: Die Streamer-Persönlichkeiten sind eigene Stil-Typen (schnell und frech, laut und dramatisch, staubtrocken),
  keine Nachahmung bestimmter echter Personen. Name und Avatar kannst du frei ändern.
- Die „KI“ ist eine selbst geschriebene klassische Schach-Engine (kein neuronales Netz, kein Sprachmodell).
  Der Coach erzeugt seine Erklärungen regelbasiert aus Engine-Bewertungen und den Eröffnungskommentaren.
- Die Elo-Zahlen der Bots sind Näherungswerte, keine geeichten Wertungen. Die Engine ist stark,
  erreicht aber nicht Stockfish-Niveau.

## Eröffnungsdatenbank
Zusätzlich zu den handgeschriebenen Eröffnungen mit Kommentaren sind rund 12.900 benannte Linien aus der freien Lichess-Eröffnungsliste und eco.json
(github.com/lichess-org/chess-openings, CC0) eingebaut: Sizilianisch ca. 400, Spanisch ca. 235, Französisch ca. 210, Caro-Kann ca. 110 Linien und so weiter.
Große Familien haben zusätzlich eigene Karten für ihre Hauptvarianten (z. B. Caro-Kann: Vorstoß, Panov, Klassisch). In der Studienansicht gibt es eine Liniensuche,
in der Auswahl einen ECO-Filter (A–E). Die Linien enden dort, wo die Datenbank aufhört (meist nach 5 bis 12 Zügen) und haben keine Zugkommentare.
Tiefere Linien (20+ Züge, wie in Repertoire-Kursen) kannst du über „Eigene Linien importieren“ als PGN hinzufügen.
Neu erzeugen: `node tools/gen_lichess.js <Ordner mit a.tsv … e.tsv> [<Ordner mit ecoA.json … ecoE.json>]`.

## Abwechslung beim Coach
Bewertungen und Meldungen werden aus Anfang, Kern und Schluss zusammengesetzt (pro Stil mehrere Hundert Kombinationen). Die App merkt sich die letzten 400 Sätze, auch nach einem Neustart, und wählt nur neue Sätze. Auch die Zugbeschreibungen haben mehrere Varianten. Ganz ohne Wiederholung geht es auf Dauer nicht, da die Menge der Texte endlich ist; Kommentare zu festen Zügen in den Eröffnungen sind fest und erscheinen bei jedem Üben desselben Zuges gleich.

## Natürlicher sprechen
- ElevenLabs: Einstellung „Ausdruck“ (ruhig, natürlich, lebhaft) steuert Stabilität und Stil der Stimme. Jeder Satz wird zusammen mit dem Satz davor und danach gesendet, damit die Betonung durchläuft. Großbuchstaben und Ausrufezeichen-Ketten werden vor dem Sprechen geglättet. Die Einstellung gilt für neu erzeugte Sätze; schon gespeicherte bleiben wie sie sind. Gegen den echten Dienst ist das nicht getestet.
- Windows-Stimme: Es wird bevorzugt eine „Natural“-Stimme gewählt (falls installiert); Tempo und Tonhöhe schwanken leicht. Natürlichere Windows-Stimmen gibt es unter Einstellungen → Zeit und Sprache → Sprache.
- Aus Wörtern zusammengesetzte Sätze haben weiche Übergänge, klingen aber weiterhin weniger natürlich als ganze Sätze.

## Android-App (APK, Hochformat)

1. Node.js LTS installieren (wie oben). Mehr nicht: Java 17 und das Android-SDK lädt das Skript selbst.
2. **`BAUEN-ANDROID.bat`** doppelklicken. Beim ersten Mal sind das etwa 1,5 GB und einige Minuten.
3. Danach liegt **`Koenigsweg-Android.apk`** im Projektordner.
4. Aufs Handy kopieren, antippen, „Installation aus unbekannten Quellen“ erlauben. Die APK ist mit dem Debug-Schlüssel signiert, das reicht für den eigenen Gebrauch (nicht für den Play Store).

Die App ist auf Hochformat festgelegt, hat unten eine Tab-Leiste und ein Brett in voller Breite. Die Coach-Stimme funktioniert wie am PC. Die Zurück-Taste führt ins Hauptmenü, doppelt drücken beendet die App.
