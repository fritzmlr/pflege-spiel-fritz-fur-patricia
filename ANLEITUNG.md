# Pet Fritz: selbst etwas ändern

Alles Persönliche steht in **`inhalte.js`**: Texte, Kosenamen, Nachrichten, Essen, Kleidung, Geschichte, Brief, besondere Tage, Aussehen.

- **Fotos fürs Memory:** Bild nach `fotos/memory/` legen und in `inhalte.js` bei `fotos` eintragen: `{datei:'fotos/memory/01.jpg', titel:'Am See', text:'…'}`. Am besten quadratisch, ungefähr 600 x 600 Pixel.
- **Aufnahmen:** Datei in `audio/` mit gleichem Namen ersetzen (MP3). Noch frei und schon eingebaut: `kuss.mp3` und `geheim.mp3` (spielt beim Brief). Fehlt eine Datei, läuft das Spiel trotzdem.
- **Nach jeder Änderung:** in `sw.js` die Zahl bei `VERSION` um 1 erhöhen, sonst zeigt das Handy die alte Version.
- **Spielstand:** liegt nur auf dem Handy. Unter „Mehr“ lässt er sich als Code kopieren und wiederherstellen.
