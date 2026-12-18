# Mes devoirs

Homework app for Chloé (CP, age 6): number dictation, maths and geography as monster fights, plus word decks and reading (hidden for now).

Live at https://gluminou.github.io/devoirs/

## The activities

Homework app for Chloé, now built as a game. Dictée, Mathématiques and Géographie each have two parts. **Exercice** is free practice: nothing is recorded. **Test** is a fight against a monster, and it is what the results follow.

### The game

- **Her character**: on first launch the home page asks her to make it (🎨 Mon personnage): hairstyle (long, pigtails, ponytail, bob, curly), hair colour, skin colour, outfit colour (`devoirs.avatar`, synced). It is drawn in SVG (`avatarSVG()`), stands in the bottom left corner (not catching taps) and in the arena. It jumps on a right answer, droops with a tear on a wrong one, celebrates a victory and waves otherwise; it stays still when the device asks for reduced motion.
- **Rewards**: each monster beaten in a category brings something (`rewardOf()`; dictation: the best language counts): victories 1 to 6, the 6 pieces of equipment; 7, a familiar, a little animal at her feet (Pixel the owl in maths, Écho the kitten in dictation, Filou the fox cub in geography); 8 to 13, each piece turns to gold, one by one; 14, the familiar grows up (graduation cap, superhero headphones and cape, backpack and glowing tail); after that, a trophy per monster. Every reward comes with the chest reveal.
- **Equipment**: in each category she wears that category's outfit (`EQUIP`): maths, a scientist (lab goggles, white coat, test tube, bow tie, pencils, propeller hat); dictation, a reporter (headphones, beret, giant pencil, scarf, notebook, cape); geography, an explorer (hat, binoculars, backpack, compass, vest, treasure map). The base look never changes; the home page shows it without equipment. A new piece arrives with a reveal: a treasure chest shakes, bursts open with a flash and a fanfare (synthesised with Web Audio, `sfx()`), the piece spins in the light, then she appears wearing it while the voice says its name (`gearReveal()`).
- **Monsters**: each Test is the monster of the current level, starting at level 0 (`devoirs.lvl.<category>`, and `devoirs.lvl.dictee.<language>` per dictation language). Each right answer takes some of its life; 10 right answers beat levels 0 and 1, 12 the next ones, out of 15 questions. The fight stops as soon as it falls, the level goes up, and a new piece of equipment comes with each of the first 6 victories. If it still stands after 15 questions it runs away and the same level comes back next time. A wrong answer costs her nothing. Each category has its own bestiary (`BEAST` in the page), a new monster at every level, bigger and fiercer: maths, shapes and numbers (Pluchon, Cubitou, Triangluche, Moinsor, Abakor, Calcubot, Divizor, Géomaure, Équatox, Roi Infinitus); dictation, noise makers (Chuchoti, Bruitou, Perroquor, Bavardeau, Tambourin, Mégaphor, Écholoss, Cacophon, Vacarmus, Roi Brouhaha); geography, creatures of nature (Champinou, Champignator, Cactoufou, Cactor, Rocaille, Cristalor, Pieuvrocéan, Kraknor, Volcanor, Titan Tellurique). After level 9 the last one comes back with a number and another colour. The arena is centred: her character on one side, the monster and its life bar on the other.
- Stars are gone.
- **Bestiaire** (`#bestiaire`): every monster of every category, the beaten ones in colour with their names, the next one dashed, the others as shadows.
- **Exercise levels**: each exercise has its own level (`devoirs.ex.<category>.<theme>`): a maths theme moves along its `MSTEPS`, a kind of geography question adds the places of its next level, the dictation in a language moves along the number ranges. A good score (80 % or more) moves it up one step, a poor one keeps it; it is never below what the Tests have reached.

### The categories

The home page shows the sections listed in `content.json` → `sections` (`flash`, `dictee`, `lecture`, `maths`, `geo`; all when it is missing), then **Suivi des résultats**: per category (and per dictation language) the next monster, how many were beaten and the last test; the block folds away (closed by default, remembered on the device); tapping a line opens that category's page (`#suivi/maths`): her character large in the middle with what she has won there, the monsters she beat, then the tests and statistics. Mots and Lecture are hidden for now: their content stays. The sync and version footer shows on the home page only.

- **Dictée des nombres**: the device says a number in French, Mandarin or English and she writes it **in words** (in characters for Mandarin) on an on-screen keyboard, so no autocorrect gives the answer away. Accents count. French accepts the traditional spelling and the 1990 one with hyphens everywhere (vingt-et-un); English accepts "one hundred five" as well as "one hundred and five"; Mandarin accepts 两百 (liǎng bǎi) and 二百 (èr bǎi). Keyboard or **Stylet** (Apple Pencil with iPadOS Scribble). 🐢 says the number slowly; the end lists every number with what she wrote and the right spelling. **Test**: the monster's level sets the numbers (level 0: 0 to 10, then 16, 20, 30, 50, 69, 79, 100, and 0 to 100 after that); about half of each test comes from the newest part, and numbers she got wrong come back from the next day. **Exercice**: 🚀 Mon niveau (its own level, up after 12/15) or 🎯 Je choisis (any typed range, 0 to 1000).
- **Mathématiques**: counting, additions, number after and before, comparing, shapes, subtractions, doubles, making 10, additions and subtractions with a missing number, money (tap coins and a note, no running total), the number line, counting by 2, short word problems read aloud, giving change. `MSTEPS` in the page says at which monster level each theme opens and how big its numbers get (level 0: counting to 10, additions to 5, number after to 10; level 9: everything, up to 100). The Test mixes the open themes, with more questions where she makes mistakes and where a theme just opened, plus up to 4 questions missed in earlier tests. **Exercice**: pick a theme (each line: its name, then its level), 10 questions at the theme's exercise level.
- **Géographie**: levels in `content.json` → `geo.levels`, from the biggest and best known to smaller places: 4 continents, 6 flags (France, China, United States, United Kingdom, Japan, Hong Kong), the 6 continents, the 3 oceans, the 7 biggest countries on the map, 8 more flags, 6 countries of Europe and Japan (zoomed map), 8 more countries, 17 more flags, then "which continent is this country on?". Question forms: tap the place on the map, name the coloured place, pick the flag of a country, name a flag. Every question is spoken and every answer has a 🔊, so she does not need to read; wrong answers only use places she has already met. Level 0 is the continents alone; from level 1 the Test mixes every theme opened so far: about a third on what the current level brings, the rest shared out evenly between the themes. Each answer has its own big 🔊 button beside it, so listening never answers by mistake. **Exercice**: one kind (continents, oceans, flags, countries), at its exercise level. Ocean questions show the borders between the oceans (dashed) and each ocean in its own blue. After an answer only the right place stays coloured (green) and everything else turns grey. Antarctica is light grey with an outline.
- **Suivi des résultats** (detail page, `#suivi`): the monsters beaten and the equipment per category, the last 10 tests (victory or run away), then per theme and per dictation language the share right over the last 20 test answers, a trend arrow, bars for the last days, and the mistakes left to see again.
- A wrong answer always shows the correction (the whole calculation in maths, the spelling in the dictation, the place on the map or the right flag in geography) and the progress dots turn green or red.

Listening uses the browser's speech recognition (Safari and Chrome); reading aloud uses the device's voices. The app takes the best voice of the right language (natural/neural, premium/enhanced, Google, then the rest; never novelty voices), retries with an installed voice when an online one fails, and stays silent rather than read with another language's voice. The 🔊 Voix screen lists the voices per language on this device, plays a sample and keeps the choice locally. Best results: Microsoft Edge on a computer (Natural voices), a Premium voice on iPad.

## Sending homework from the app

"📷 Envoyer des devoirs (parents)" on the home screen uploads photos or screenshots (shrunk to 2000 px JPEG), plus an optional note, into `inbox/` of **Gluminou/devoirs-data**, using the device's sync key (it needs Read and write). Then tell Claude "traite les devoirs".

## Where the content is

Not in this public repo. The cards, reading lessons and exercise list live in the private repo **Gluminou/devoirs-data**, in `content.json`, and reach devices through `sync.js` once connected with a key. Without a key the app shows only the key screen.

## Adding homework (from photos of her books)

In the private repo (adjust the path to this repo):

1. Edit `content.json` (decks, reading lessons, number ranges, maths exercises).
2. `node ../devoirs/tools/check-content.mjs content.json` checks ids, pinyin with tone marks on every Mandarin card, jyutping on every Cantonese card, one syllable per character, known exercise types, one maths exercise per type, known sections.
3. `node ../devoirs/tools/content.mjs put content.json data.json devoirs-content`, then commit and push the private repo.

Syllables are separated with `·` (middle dot) and silent letters go in brackets, shown grey: `lou[p]`, `Lo·la est un[e] a·mi[e].` Reading sections: `lettres`, `syllabes`, `mots`, `phrases`, `texte`, each with an optional `title`. `chrono: true` puts the timer forward. Word decks: one per language, cards carry `list` (the lesson they come from); `write: true` opens the deck in writing mode. The home-screen week card is gone: `check-content` refuses a `week` field.

## The world map and the flags

`geo.js` (the map, already projected, with the French names and their articles) and `flags/` are generated:

```
npm install --no-save world-atlas@2.0.2 topojson-client@3.1.0 d3-geo@3.1.2 polygon-clipping@0.15.7 i18n-iso-countries@7.14.0 countries-list@3.4.1 flag-icons@7.9.0
node tools/build-geo.mjs
```

Sources: Natural Earth 1:110m countries (public domain) through world-atlas, flags from flag-icons (MIT). Russia is cut at the Urals (60° E) between Europe and Asia, French Guiana is apart from France. The ocean zones cover the whole sea between 60° S and 66° N; their sides run through land except where oceans really meet (20° E south of Africa, 147° E south of Tasmania, 68° W at the Drake Passage, the Indonesian islands, the Bering Strait), so their edges draw the borders. A new place in the geography levels needs its French name in `tools/build-geo.mjs` (and a flag there for a flag question); `check-content` refuses a place the map or the flags do not have. The CI rebuilds both and fails if they differ from the repo.

## Checks

`node tools/test-numbers.mjs` checks the numbers in words (the `numwords` block inside `index.html`, kept in the page so a cached old file can never be paired with a newer page) in the three dictation languages, and which written answers are accepted or refused. The CI (`.github/workflows/verification.yml`) runs it, then `verify.mjs` and `check-common.mjs` on every push.

## Versions

```
node tools/release.mjs patch "What changed, in plain words"
```

`patch` for a fix, `minor` for something new on screen, `major` for a rework.

## Sync between devices

`sync.js` (the same file in every Gluminou app) copies her character, levels, results and settings between devices through `data.json` in **Gluminou/devoirs-data**. Each person connects once with a fine-grained GitHub key that has **Contents: Read and write** on that repo (**Read-only** gives view-only access).
