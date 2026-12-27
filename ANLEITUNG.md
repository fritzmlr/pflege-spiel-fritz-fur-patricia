# Pet Fritz: selbst etwas ändern

Alles Persönliche steht in **`inhalte.js`**: Texte, Kosenamen, Nachrichten, Essen, Kleidung, Geschichte, Brief, besondere Tage, Aussehen.

- **Fotos fürs Memory:** Bild nach `fotos/memory/` legen und in `inhalte.js` bei `fotos` eintragen: `{datei:'fotos/memory/01.jpg', titel:'Am See', text:'…'}`. Am besten quadratisch, ungefähr 600 x 600 Pixel.
- **Frisuren und Kleidung:** stehen in `inhalte.js` bei `kleidung`. Frisuren haben `teil: 'haare'`, `farbe2` sind die hellen Spitzen.
- **Startoutfit:** `startOutfit` in `inhalte.js`, gleich über `kleidung`.
- **Tempo der Geschichte:** in `inhalte.js` bei `geschichte`: `ab` ist das nötige Level, `tag` die Zahl der Tage, an denen gespielt wurde. Das letzte Kapitel mit dem Brief kommt frühestens am 30. Spieltag. `ziele` sind die Herausforderungen je Kapitel (Art, Anzahl, Text). Tagesaufgaben stehen in `js/kern.js` bei `PFLEGE` und `SPIELEN`.
- **Neue Sprüche:** `duell` (Fritz fordert sie heraus, `{x}` ist sein Ergebnis), `unterwegs` (was er gemacht hat, während sie weg war), `traeume` (nach dem Aufwachen).
- **Trinken und Werte:** Getränke stehen bei `trinken`. Bei `werte` stellst du ein, wie schnell Hunger, Durst und Co. sinken und wie lange Fritz schläft.
- **Geld:** Bei `geld` in `inhalte.js` stellst du ein, wie knapp die Münzen sind.
- **Medaillen:** Die Ziele je Spiel stehen in `js/spiele2.js` bei `MEDAILLEN`.
- **Kunststücke:** Die kleinen Ziele je Spiel stehen in `js/spiele2.js` bei `KUNST`.
- **Schwierigkeit:** Die Spiele lernen mit. `SOLL` in `js/spiele.js` sagt, wie viele Sekunden eine Runde ungefähr dauern soll. Dauert sie bei ihr länger, wird es schwerer, sonst leichter.
- **Aufnahmen:** Datei in `audio/` mit gleichem Namen ersetzen (MP3). `geheim.mp3` spielt beim Brief am Ende der Geschichte. Fehlt eine Datei, läuft das Spiel trotzdem.
- **Nach jeder Änderung:** in `sw.js` die Zahl bei `VERSION` um 1 erhöhen, sonst zeigt das Handy die alte Version.
- **Spielstand:** liegt nur auf dem Handy. Unter „Mehr“ lässt er sich als Code kopieren und wiederherstellen.
