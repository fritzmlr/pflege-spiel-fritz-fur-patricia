/* ============================================================
   PET FRITZ: ALLE INHALTE ZUM AUSTAUSCHEN
   Hier stehen alle Texte, Sprüche, Fotos und Töne.
   Text zwischen den Anführungszeichen ändern, speichern, fertig.
   Danach in sw.js die VERSION um 1 erhöhen, damit das Handy
   die neue Fassung lädt.
   ============================================================ */
const INHALT = {
  spielname: 'Pet Fritz',
  figur: 'Fritz',
  kosenamen: ['Schatz', 'Pa'],
  begruessung: 'Hey Schatz, schön dich zu sehen. Ich liebe dich.',

  /* ---- AUSSEHEN DER FIGUR (nach Fritz' Fotos gezeichnet) ---- */
  aussehen: {
    haut: '#f1c29c', hautSchatten: '#d99b73', haare: '#2f221d', haareLicht: '#5f4638',
    augen: '#7a4a28', bart: 1,        // bart: 0 = keiner, 1 = kurzer Vollbart (auch .5 geht)
    frisur: 'kurz',                   // Notlösung; die Frisuren stehen unten bei KLEIDUNG (teil: 'haare')
  },

  /* ---- TÖNE: Datei im Ordner audio/ und Text in der Sprechblase ---- */
  stimme: {
    'wuff-1': 'Wuff!', 'wuff-2': 'Wuff!', 'wuff-3': 'Wuff!',
    'immer-recht': 'Du hast immer recht.',
    'froh': 'Ich bin so froh, dich zu haben.',
    'essen': 'Mmmh!', 'hunger': 'Ich hab Hunger!', 'gaehnen': 'Uaaah …',
    'beleidigt': 'Hmpf!', 'kichern': 'Hihihi!',
    'hallo': 'Da bist du ja!', 'vermisst': 'Ich hab dich vermisst.',
    'guten-morgen': 'Guten Morgen!', 'gute-nacht': 'Gute Nacht, schlaf schön.',
    'schnarchen': '', 'niesen': 'Hatschi!', 'medizin': 'Bäääh!',
    'duschen': '♪ ♫ ♪', 'gewonnen': 'Jaaa!', 'verloren': 'Oh nein!',
    'traktor': 'Brumm, brumm!',
    'kuss': 'Mwah!',
    'geheim': '',                     // spielt am Ende der Geschichte beim Brief
  },
  // Was er ab und zu von selbst sagt (die ersten beiden kommen am häufigsten)
  vonSelbst: ['immer-recht', 'froh', 'immer-recht', 'froh', 'vermisst', 'kichern'],

  /* ---- FOTOS: Dateien in fotos/memory/ legen und hier eintragen ----
     Beispiel: { datei: 'fotos/memory/01.jpg', titel: 'Am See', text: 'Sommer in Erbach' },  */
  fotos: [
    { datei: 'fotos/memory/01.jpg', titel: 'Expedition Zunge', text: 'Du hinten, ich vorne, keiner normal.' },
    { datei: 'fotos/memory/02.jpg', titel: 'Abendhimmel', text: 'Du, ich und ganz viel Himmel.' },
    { datei: 'fotos/memory/03.jpg', titel: 'Spiegelbild', text: 'Zwei Zungen, ein Handy.' },
    { datei: 'fotos/memory/04.jpg', titel: 'Partymodus', text: 'Ich voll da, du kurz weg.' },
    { datei: 'fotos/memory/05.jpg', titel: 'Pokerface', text: 'Einer von uns nimmt das Spiel ernst.' },
    { datei: 'fotos/memory/06.jpg', titel: 'Schräges Grinsen', text: 'Kamera schief, Laune gut.' },
    { datei: 'fotos/memory/07.jpg', titel: 'Wandertag', text: 'Peace vom Berg.' },
    { datei: 'fotos/memory/08.jpg', titel: 'Denkerlocken', text: 'Ich denke. Vermutlich ans Essen.' },
    { datei: 'fotos/memory/09.jpg', titel: 'Peace', text: 'Deine Maus war hier.' },
    { datei: 'fotos/memory/10.jpg', titel: 'Bäääh', text: 'Mein bestes Argument.' },
    { datei: 'fotos/memory/11.jpg', titel: 'Feingemacht', text: 'Ausnahmsweise mal im Hemd.' },
    { datei: 'fotos/memory/12.jpg', titel: 'Kussmund', text: 'Für dich, Pa.' },
    { datei: 'fotos/memory/13.jpg', titel: 'Zungenprofi', text: 'Sehr erwachsen.' },
    { datei: 'fotos/memory/14.jpg', titel: 'I love Roma', text: 'Falsche Stadt, richtige Frau.' },
    { datei: 'fotos/memory/15.jpg', titel: 'Am Fluss', text: 'Kopf an Kopf.' },
    { datei: 'fotos/memory/16.jpg', titel: 'Sydney bei Nacht', text: 'Du und ich am anderen Ende der Welt.' },
    { datei: 'fotos/memory/17.jpg', titel: 'Vor der Oper', text: 'Schönste Aussicht. Die Oper war auch okay.' },
    { datei: 'fotos/memory/18.jpg', titel: 'Nach dem Sport', text: 'Komplett fertig, komplett schön.' },
    { datei: 'fotos/memory/19.jpg', titel: 'Rote Nase', text: 'Keine Ahnung mehr, warum.' },
    { datei: 'fotos/memory/20.jpg', titel: 'Es geht los', text: 'Rucksack auf, Schatz dabei.' },
  ],

  /* ---- NACHRICHT DES TAGES (jeden Tag die nächste) ---- */
  nachrichten: [
    'Hey Pa, trink mal was.',
    'Schatz, du schaffst das heute.',
    'Ich denk grad an dich.',
    'Du siehst heute bestimmt wieder super aus.',
    'Heute schon gelacht? Sonst komm ich vorbei.',
    'Ich würd dir meinen letzten Pfannkuchen geben. Vielleicht.',
    'Ich hab nichts gemacht. Wirklich.',
    'Kochst du heute? Ich hasse Kochen.',
    'Dich am See zu treffen war das Beste.',
    'Danke, dass du es mit mir aushältst.',
    'Deine Maus vermisst dich.',
    'Schlaf gut, Schatz. Ich liebe dich.',
    'Wenn ich dich ärgere, heißt das, ich mag dich.',
    'Heute gibt es Pasta. Hab ich so beschlossen. Du kochst.',
    'Ein Hund würde dich heute auch umarmen wollen.',
    'Ich hab extra für dich geduscht. Also im Spiel.',
    'Du bist mein Lieblingsmensch, Pa.',
    'Mach heute mal früher Schluss.',
    'Ich hätte dir Kaiserschmarrn aufgehoben. Hätte.',
    'Mit dir ist sogar Einkaufen gut.',
    'Blau steht dir einfach.',
    'Ich bin stolz auf dich.',
    'Falls du heute recht haben willst: hast du.',
    'Ich freu mich auf dich.',
    'Pass gut auf dich auf. Und auf mich.',
    'Klavier geübt, an dich gedacht.',
    'Du und ich und ein Berg. Mehr brauch ich nicht.',
    'Hab dich lieb. Jetzt iss was.',
  ],

  /* ---- RAGE-BAIT: damit ärgert er sie, bis sie ihn 3x stupst ---- */
  rageBait: [
    'Pasta ist eigentlich überbewertet.',
    'Blau ist auch nur trauriges Grün.',
    'Katzen sind die besseren Hunde.',
    'Ich hab gewonnen. Egal was.',
    'Ich bin gar nicht am Provozieren.',
    'Du hättest auch einfach fragen können.',
    'Das hab ich dir doch gesagt.',
    'Ich brauch nur 5 Minuten. Versprochen.',
  ],

  /* ---- SPRÜCHE NACH STIMMUNG (nur Text) ---- */
  sprueche: {
    hungrig: ['Mein Bauch redet mit dir.', 'Pfannkuchen wären jetzt was.', 'Nur ein kleines Müsli?'],
    muede: ['Nur kurz die Augen zumachen …', 'Machst du das Licht aus?'],
    dreckig: ['Ich rieche nach Abenteuer.', 'Duschen? Hab ich doch letzte Woche.'],
    krank: ['Männergrippe. Ganz schlimm.', 'Ich brauch Tee. Und dich.'],
    traurig: ['Mir ist langweilig.', 'Spielst du was mit mir?'],
    beleidigt: ['Ich red nicht mehr mit dir.', 'Erst kraulen, dann reden.'],
    gluecklich: ['Läuft bei uns.', 'Schön, dass du da bist.', 'Kraulst du mich mal?'],
    satt: ['Ich platze gleich.', 'Später vielleicht.'],
    kochen: ['Muss ich helfen? Ich hasse Kochen.', 'Ich schau lieber zu.', 'Ich kann super aufessen.'],
    angebrannt: ['Das war ich nicht.', 'Knusprig. Sagt man so.'],
    schwamm: ['Welcher Schwamm?', 'Such ihn doch.'],
    socken: ['Die Socke liegt da mit Absicht.'],
  },

  /* ---- ESSEN: satt = wie viel Hunger es stillt ---- */
  essen: [
    { id: 'pfannkuchen', name: 'Pfannkuchen', preis: 12, satt: 28, spass: 8, ab: 1, liebling: true },
    { id: 'muesli', name: 'Schokomüsli', preis: 6, satt: 18, spass: 4, ab: 1, liebling: true },
    { id: 'lyoner', name: 'Lyonerbrot', preis: 7, satt: 20, spass: 4, ab: 1, liebling: true },
    { id: 'apfel', name: 'Apfel', preis: 4, satt: 10, gesund: 5, ab: 1 },
    { id: 'pesto', name: 'Nudeln mit Pesto', preis: 14, satt: 34, spass: 5, ab: 2, liebling: true },
    { id: 'wrap', name: 'Nutella-Wrap', preis: 12, satt: 22, spass: 12, ab: 3, liebling: true },
    { id: 'banane', name: 'Banane', preis: 5, satt: 12, energie: 5, ab: 3 },
    { id: 'schmarrn', name: 'Kaiserschmarrn', preis: 18, satt: 34, spass: 10, ab: 4, liebling: true },
    { id: 'klopse', name: 'Königsberger Klopse', preis: 22, satt: 45, spass: 6, ab: 6, liebling: true },
    { id: 'pasta', name: 'Patricias Pasta', preis: 20, satt: 40, spass: 14, ab: 8, liebling: true },
    { id: 'eis', name: 'Eis vom See', preis: 10, satt: 10, spass: 16, ab: 5 },
    { id: 'suppe', name: 'Nudelsuppe', preis: 12, satt: 24, gesund: 12, ab: 7 },
    { id: 'langos', name: 'Lángos aus Budapest', preis: 24, satt: 42, spass: 12, ab: 14 },
    { id: 'shake', name: 'Proteinshake', preis: 14, satt: 15, energie: 18, ab: 10 },
    { id: 'torte', name: 'Geburtstagstorte', preis: 40, satt: 50, spass: 30, ab: 16 },
    { id: 'gold', name: 'Goldener Pfannkuchen', preis: 150, satt: 100, spass: 50, gesund: 30, energie: 30, ab: 20 },
  ],

  medizin: [
    { id: 'tee', name: 'Kräutertee', preis: 5, gesund: 15, ab: 1 },
    { id: 'saft', name: 'Hustensaft', preis: 12, gesund: 35, ab: 1, bitter: true },
    { id: 'pflaster', name: 'Pflaster', preis: 8, gesund: 20, ab: 2 },
    { id: 'vitamine', name: 'Vitamine', preis: 20, gesund: 40, energie: 15, ab: 5, bitter: true },
  ],

  /* ---- KLEIDUNG: teil = haare, oben, unten, hut, brille ---- */
  kleidung: [
    { id: 'f-kurz', teil: 'haare', art: 'kurz', name: 'Kurz mit Pony', farbe: '#2f221d', preis: 0, ab: 1 },
    { id: 'f-locken', teil: 'haare', art: 'locken', name: 'Locken', farbe: '#2f221d', preis: 0, ab: 1 },
    { id: 'f-blond', teil: 'haare', art: 'locken', name: 'Locken mit blonden Spitzen', farbe: '#2f221d', farbe2: '#c9a468', preis: 60, ab: 2 },
    { id: 'o-hoodie-blau', teil: 'oben', art: 'hoodie', name: 'Blauer Hoodie', farbe: '#3768d8', preis: 0, ab: 1 },
    { id: 'o-shirt', teil: 'oben', art: 'shirt', name: 'Weißes T-Shirt', farbe: '#f5f3ee', preis: 0, ab: 1 },
    { id: 'o-shirt-dunkel', teil: 'oben', art: 'shirt', name: 'Dunkelblaues T-Shirt', farbe: '#3d4a60', preis: 40, ab: 2 },
    { id: 'o-pulli-streifen', teil: 'oben', art: 'pulli', name: 'Streifenpulli', farbe: '#e9583c', farbe2: '#ffe3b0', preis: 80, ab: 2 },
    { id: 'o-hemd', teil: 'oben', art: 'hemd', name: 'Weißes Leinenhemd', farbe: '#fbf8f0', preis: 110, ab: 3 },
    { id: 'o-wander', teil: 'oben', art: 'hoodie', name: 'Wander-Longsleeve', farbe: '#b9c8bd', preis: 90, ab: 4 },
    { id: 'o-roma', teil: 'oben', art: 'shirt', name: 'I love Roma', farbe: '#f5f3ee', motiv: 'roma', preis: 120, ab: 5 },
    { id: 'o-trikot', teil: 'oben', art: 'trikot', name: 'Radtrikot', farbe: '#28b4c8', farbe2: '#1b2350', preis: 140, ab: 5 },
    { id: 'o-hoodie-gruen', teil: 'oben', art: 'hoodie', name: 'Grüner Hoodie', farbe: '#3f8f5b', preis: 120, ab: 6 },
    { id: 'o-fussball', teil: 'oben', art: 'trikot', name: 'Fußballtrikot', farbe: '#ffffff', farbe2: '#c8302f', nummer: '8', preis: 180, ab: 7 },
    { id: 'o-tank', teil: 'oben', art: 'tank', name: 'Gym-Tanktop', farbe: '#2a2f3d', preis: 150, ab: 9 },
    { id: 'o-pulli-hund', teil: 'oben', art: 'pulli', name: 'Pulli mit Hund', farbe: '#7257c4', farbe2: '#7257c4', motiv: 'hund', preis: 260, ab: 11 },
    { id: 'o-weste', teil: 'oben', art: 'weste', name: 'Grüne Weste', farbe: '#24594a', preis: 300, ab: 13 },
    { id: 'o-anzug', teil: 'oben', art: 'anzug', name: 'Schicker Anzug', farbe: '#26305e', preis: 420, ab: 16 },
    { id: 'o-herz', teil: 'oben', art: 'pulli', name: 'Pulli „Patricia“', farbe: '#e24a6e', farbe2: '#e24a6e', motiv: 'herz', preis: 500, ab: 20 },
    { id: 'o-gold', teil: 'oben', art: 'hoodie', name: 'Goldener Hoodie', farbe: '#f0b429', preis: 1500, ab: 30 },
    { id: 'u-baggy', teil: 'unten', art: 'baggy', name: 'Baggy-Jeans', farbe: '#5577a8', preis: 0, ab: 1 },
    { id: 'u-jogger', teil: 'unten', art: 'jogger', name: 'Jogginghose', farbe: '#8d929e', preis: 0, ab: 1 },
    { id: 'u-leinen', teil: 'unten', art: 'leinen', name: 'Leinenhose', farbe: '#dcc9a3', preis: 90, ab: 3 },
    { id: 'u-jorts', teil: 'unten', art: 'jorts', name: 'Baggy-Jorts', farbe: '#a7bfd8', preis: 80, ab: 3 },
    { id: 'u-shorts', teil: 'unten', art: 'shorts', name: 'Sportshorts', farbe: '#1f2c5c', preis: 70, ab: 4 },
    { id: 'u-baggy-schwarz', teil: 'unten', art: 'baggy', name: 'Schwarze Baggy', farbe: '#343844', preis: 130, ab: 6 },
    { id: 'u-karo', teil: 'unten', art: 'jogger', name: 'Schlafanzughose', farbe: '#c65b7c', preis: 110, ab: 8 },
    { id: 'u-anzug', teil: 'unten', art: 'leinen', name: 'Anzughose', farbe: '#26305e', preis: 240, ab: 16 },
    { id: 'h-breit', teil: 'hut', art: 'breit', name: 'Grauer breiter Hut', farbe: '#8d8a92', band: true, preis: 90, ab: 2 },
    { id: 'h-cap', teil: 'hut', art: 'cap', name: 'Rote Cap', farbe: '#d8453c', preis: 60, ab: 3 },
    { id: 'h-muetze', teil: 'hut', art: 'beanie', name: 'Strickmütze', farbe: '#f0a63a', preis: 80, ab: 5 },
    { id: 'h-stroh', teil: 'hut', art: 'breit', name: 'Strohhut vom Feld', farbe: '#e4c06a', preis: 120, ab: 7 },
    { id: 'h-helm', teil: 'hut', art: 'helm', name: 'Fahrradhelm', farbe: '#2f9bd8', preis: 140, ab: 9 },
    { id: 'h-koch', teil: 'hut', art: 'koch', name: 'Kochmütze (hasst er)', farbe: '#ffffff', preis: 160, ab: 10 },
    { id: 'h-party', teil: 'hut', art: 'party', name: 'Partyhut', farbe: '#ef5da8', preis: 120, ab: 12 },
    { id: 'h-hund', teil: 'hut', art: 'hund', name: 'Hundeohren', farbe: '#a86f3f', preis: 240, ab: 13 },
    { id: 'h-krone', teil: 'hut', art: 'krone', name: 'Krone', farbe: '#f5c431', preis: 900, ab: 24 },
    { id: 'b-schnell', teil: 'brille', art: 'schnell', name: 'Schnelle blaue Brille', farbe: '#2f7df0', preis: 90, ab: 2 },
    { id: 'b-sonne', teil: 'brille', art: 'sonne', name: 'Sonnenbrille', farbe: '#22242c', preis: 70, ab: 4 },
    { id: 'b-rund', teil: 'brille', art: 'rund', name: 'Runde Brille', farbe: '#7a4b2a', preis: 80, ab: 6 },
    { id: 'b-herz', teil: 'brille', art: 'herz', name: 'Herzchenbrille', farbe: '#ea4c79', preis: 200, ab: 12 },
    { id: 'b-pixel', teil: 'brille', art: 'pixel', name: 'Deal-with-it-Brille', farbe: '#15161c', preis: 350, ab: 18 },
  ],

  /* ---- TAPETEN für die Zimmer ---- */
  tapeten: [
    { id: 't-standard', name: 'Original', preis: 0, ab: 1 },
    { id: 't-blau', name: 'Patricia-Blau', wand: '#7fb2f0', wand2: '#6ba2e6', muster: 'punkte', preis: 120, ab: 2 },
    { id: 't-streifen', name: 'Butterstreifen', wand: '#ffe19a', wand2: '#ffd57a', muster: 'streifen', preis: 160, ab: 4 },
    { id: 't-mint', name: 'Seeluft', wand: '#a8dfd2', wand2: '#90d2c2', muster: 'wellen', preis: 200, ab: 7 },
    { id: 't-herz', name: 'Herzklopfen', wand: '#f7a8b8', wand2: '#f08fa4', muster: 'herzen', preis: 260, ab: 10 },
    { id: 't-pfoten', name: 'Pfoten', wand: '#d8c2a0', wand2: '#c9af87', muster: 'pfoten', preis: 300, ab: 13 },
    { id: 't-sterne', name: 'Sternenhimmel', wand: '#34407e', wand2: '#f7dd7a', muster: 'sterne', preis: 450, ab: 18 },
  ],

  /* ---- DIE GESCHICHTE ----
     szene: Hintergrund (see, berg, radtour, budapest, sterne, feld)
     ab: ab welchem Level · ziele: was Patricia vorher machen soll */
  geschichte: [
    { id: 'see', titel: 'Der See', ort: 'See in Erbach', szene: 'see', ab: 2, tag: 2,
      ziele: [['fuettern', 3, 'Fritz 3x füttern'], ['spiel', 2, '2 Minispiele spielen']],
      zeilen: [
        'Erbach. Der See. Ein ganz normaler Tag, dachte ich.',
        'Jannis hatte noch jemanden eingeladen, dazuzustoßen.',
        'Und dann kamst du.',
        'Da habe ich dich das erste Mal gesehen.',
        'Ich habe natürlich komplett cool reagiert. Glaube ich.',
      ], belohnung: { muenzen: 80 } },
    { id: 'berg', titel: 'Der Berg', ort: 'Berg in Blaubeuren', szene: 'berg', ab: 5, tag: 6,
      ziele: [['waschen', 3, 'Fritz 3x waschen'], ['kraulen', 10, 'Fritz 10x kraulen']],
      zeilen: [
        'Mit der Zeit ist man sich nähergekommen.',
        'Und dann gibt es da diesen Berg in Blaubeuren.',
        'Oben ist es still. Man sieht alles. Ich hab meistens dich angeschaut.',
        'Das ist unser Platz, Pa.',
      ], belohnung: { muenzen: 120 } },
    { id: 'radtour', titel: 'Die Radtour', ort: 'Auf dem Rad', szene: 'radtour', ab: 8, tag: 11,
      ziele: [['spiel', 12, '12 Minispiele spielen'], ['schlafen', 3, 'Fritz 3x schlafen legen']],
      zeilen: [
        'Dann war ich weg. Mit dem Fahrrad.',
        'Viele Kilometer, viel Gegenwind, sehr viele Nudeln.',
        'Man hat viel Zeit zum Nachdenken auf so einem Sattel.',
        'Rate mal, an wen ich gedacht habe.',
      ], belohnung: { muenzen: 160, item: 'b-schnell' } },
    { id: 'budapest', titel: 'Budapest', ort: 'Budapest', szene: 'budapest', ab: 12, tag: 17,
      ziele: [['aufgabe', 6, '6 Tagesaufgaben schaffen'], ['fund', 3, '3 Fundstücke finden']],
      zeilen: [
        'Budapest. Beine müde, Brille schnell.',
        'Und da warst du. Das erste Mal wieder, nach der ganzen Tour.',
        'Die Stadt war schön. Hab ich gehört.',
        'Ich hab nur dich gesehen.',
      ], belohnung: { muenzen: 200 } },
    { id: 'liebe', titel: 'Die drei Worte', ort: 'Unter den Sternen', szene: 'sterne', ab: 16, tag: 23,
      ziele: [['kraulen', 40, 'Fritz 40x kraulen'], ['kochen', 8, '8x zusammen kochen']],
      zeilen: [
        'Irgendwann musste es raus.',
        'Ich, der sonst immer einen dummen Spruch hat, hatte auf einmal keinen.',
        'Also hab ich es einfach gesagt.',
        'Ich liebe dich.',
        'Bester Satz, den ich je rausbekommen habe.',
      ], belohnung: { muenzen: 260, item: 'o-herz' } },
    { id: 'feld', titel: 'Das Baumwollfeld', ort: 'Baumwollfeld', szene: 'feld', ab: 20, tag: 30,
      ziele: [['traktor', 8, '8x Traktor fahren'], ['fund', 10, '10 Fundstücke finden']],
      zeilen: [
        'Ein Traktor, ganz viel Baumwolle und ich mittendrin.',
        'Egal wo ich gerade rumfahre: Ich denke an dich.',
        'Und jetzt hast du dich so lange um mich gekümmert.',
        'Ich hab dir was geschrieben.',
      ], belohnung: { muenzen: 500 }, brief: true },
  ],
  brief: 'Hi Pa,\n\nich liebe dich. Ich hoffe, dir hat alles Spaß gemacht und du pflegst mich weiterhin auch im echten Leben so gut.\n\nIch will, dass das mit uns beiden für immer hält, weil du bist echt ein besonderer Mensch und es ist mir wert, mit dir durch dick und dünn zu gehen.\n\nDein Fritz',

  /* ---- FUNDSTÜCKE an den Orten: selten 1 (oft) bis 4 (sehr selten) ---- */
  funde: [
    { id: 'f-stein', name: 'Flacher Stein', ort: 'see', selten: 1, text: 'Hüpft fünfmal. Behauptet er.' },
    { id: 'f-ente', name: 'Neugierige Ente', ort: 'see', selten: 2, text: 'Wollte eigentlich nur Brot.' },
    { id: 'f-seerose', name: 'Seerose', ort: 'see', selten: 3, text: 'Für dich gepflückt. Fast reingefallen.' },
    { id: 'f-tannenzapfen', name: 'Tannenzapfen', ort: 'berg', selten: 1, text: 'Gutes Wurfgeschoss.' },
    { id: 'f-kristall', name: 'Bergkristall', ort: 'berg', selten: 3, text: 'Glitzert fast so wie du.' },
    { id: 'f-fahne', name: 'Gipfelfahne', ort: 'berg', selten: 2, text: 'Wir waren hier.' },
    { id: 'f-schlauch', name: 'Geflickter Schlauch', ort: 'radtour', selten: 1, text: 'Nummer sieben.' },
    { id: 'f-klingel', name: 'Fahrradklingel', ort: 'radtour', selten: 2, text: 'Macht Ring. Mehr nicht.' },
    { id: 'f-postkarte', name: 'Postkarte', ort: 'radtour', selten: 3, text: 'An Pa. Nie abgeschickt.' },
    { id: 'f-magnet', name: 'Kühlschrankmagnet', ort: 'budapest', selten: 1, text: 'Kitsch muss sein.' },
    { id: 'f-bruecke', name: 'Kleine Kettenbrücke', ort: 'budapest', selten: 3, text: 'Mit echten Löwen. Mini-Löwen.' },
    { id: 'f-paprika', name: 'Paprikapulver', ort: 'budapest', selten: 2, text: 'Scharf. So wie du.' },
    { id: 'f-stern', name: 'Sternschnuppe', ort: 'liebe', selten: 3, text: 'Wunsch schon erfüllt.' },
    { id: 'f-gluehwurm', name: 'Glühwürmchen', ort: 'liebe', selten: 2, text: 'Kleine Nachttischlampe.' },
    { id: 'f-ring', name: 'Ring aus Gras', ort: 'liebe', selten: 4, text: 'Übergangslösung.' },
    { id: 'f-baumwolle', name: 'Baumwollbausch', ort: 'feld', selten: 1, text: 'Wird mal ein Hoodie.' },
    { id: 'f-kaenguru', name: 'Känguru-Foto', ort: 'feld', selten: 3, text: 'Es hat für mich posiert.' },
    { id: 'f-schluessel', name: 'Traktorschlüssel', ort: 'feld', selten: 4, text: 'Den sollte ich zurückgeben.' },
  ],

  /* ---- MINISPIELE: Name, Erklärung, ab Level ---- */
  spiele: {
    fangen: { name: 'Essen fangen', ab: 1, hilfe: 'Zieh Fritz mit dem Finger hin und her. Fang das Essen, aber geh den Kochtöpfen aus dem Weg. Er hasst Kochen.' },
    springen: { name: 'Höher springen', ab: 1, hilfe: 'Fritz springt von selbst und folgt deinem Finger. Triff die Wolken, die gelben Federn schleudern ihn hoch.' },
    traktor: { name: 'Baumwollfeld', ab: 1, hilfe: 'Lenk den Traktor mit dem Finger über die Baumwolle. Pass auf Steine und Kängurus auf.' },
    memory: { name: 'Memory', ab: 1, hilfe: 'Finde alle Paare mit möglichst wenigen Zügen.' },
    klavier: { name: 'Klavier', ab: 4, hilfe: 'Tipp die Taste, wenn die Note die Linie erreicht. Fritz singt nicht mit. Zum Glück.' },
    elfmeter: { name: 'Elfmeter', ab: 6, hilfe: 'Wisch den Ball aufs Tor. Fritz steht drin und ist ein schlechter Verlierer.' },
    rad: { name: 'Radtour', ab: 9, hilfe: 'Tippen zum Springen, in der Luft noch mal tippen für einen zweiten Sprung.' },
    gym: { name: 'Gym', ab: 12, hilfe: 'Tipp, wenn der Zeiger im grünen Bereich ist. Je mehr Gewicht, desto kleiner der Bereich.' },
  },
  // Ortsschilder in der Radtour: [Kilometer, Name]
  radOrte: [[0, 'Erbach'], [100, 'Donauwörth'], [250, 'Regensburg'], [400, 'Passau'], [600, 'Linz'], [800, 'Wien'], [900, 'Bratislava'], [1100, 'Budapest']],

  /* ---- BESONDERE TAGE: 'TT.MM.' ---- */
  tage: {
    '16.01.': { titel: 'Alles Gute zum Geburtstag, Pa!', text: 'Heute dreht sich alles um dich. Ich hab Torte besorgt. Selbst backen? Nein.', muenzen: 200, essen: 'torte', deko: 'party' },
    '08.04.': { titel: 'Fritz hat Geburtstag!', text: 'Heute darf ich alles. Also noch mehr als sonst.', muenzen: 100, essen: 'torte', deko: 'party' },
    '28.05.': { titel: 'Unser Jahrestag', text: 'Wieder ein Jahr mit dir. Bestes Jahr. Ich liebe dich.', muenzen: 280, essen: 'pasta', deko: 'herzen' },
    '14.02.': { titel: 'Valentinstag', text: 'Ich hab keine Blumen, aber ich hab mich.', muenzen: 80, deko: 'herzen' },
    '24.12.': { titel: 'Frohe Weihnachten, Schatz', text: 'Das größte Geschenk bin natürlich ich.', muenzen: 100, deko: 'schnee' },
    '31.12.': { titel: 'Guten Rutsch, Pa', text: 'Nächstes Jahr ärgere ich dich weiter. Versprochen.', muenzen: 80, deko: 'party' },
  },
  unserLied: { titel: 'Sommerregen von JORIS', link: 'https://music.apple.com/de/search?term=JORIS%20Sommerregen' },
};
