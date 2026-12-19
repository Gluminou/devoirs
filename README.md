# Monstres Malins

(The repo is still called `devoirs`.) Homework app for Chloé (CP, age 6): number dictation, maths and geography as monster fights, plus word decks and reading (hidden for now).

Live at https://gluminou.github.io/devoirs/

## The activities

Homework app for Chloé (CP), built as a game for her and a detailed results area for her parents. The home page shows the categories listed in `content.json` → `sections` (`dictee`, `maths`, `geo`, `science`; Mots and Lecture are kept but hidden), the **Mon personnage** tile (first, full width, with her character's name) and the folded **Espace parents**. The sync and version footer shows on the home page only.

### For Chloé

- **A category page** (`#maths`, `#dictee`, `#geo`, `#science`): her character large in the middle, dressed for the category, the monsters she beat and the ones still in the shadows (a strip of the 43 monsters of the ladder, opened on the next one), then **Exercice** (practice) and **Test** (a fight). The pages and lists are the same in every category: each exercise is one line with its name and one with its level.
- **Her character**: she makes it in **Mon personnage** (`#perso`): her character's name (`devoirs.name`, shown on the home tile, in the greeting "Bonjour <name>" and in the header), hairstyle, hair, skin, outfit colour (`devoirs.avatar`, saved on each tap), **her familiar** (one at a time, or none, `devoirs.pet` `{cat,i}`), **her theme** (`devoirs.theme` `{cat,i}`, or Classique), her outfits per category and every monster she beat. In each category she wears that category's outfit (dictation a reporter, maths a number magician, geography an explorer, science a scientist), plus the shoes and the latest robe she won there. Her character, with her familiar, stands in the bottom left corner of every screen and reacts to every answer.
- **Unlocks** per category: one per victory, from the ladder `LADDER` (43 victories since 4.5, the same order in every category, decided with Glums in the Claude Doc "Déblocages niveau par niveau"). 9 kinds: accessory (`A`, 7 (the 7th, for the eyes, since 4.4), in an order that spreads the places on her body: the same victory dresses a different place in each category, and two in a row never go to the same place), shoes (`C`, 4), robe (`R`, 4), gold piece (`O`, 6), familiar (`F`, 3), familiar grows (`G`, 3), theme (`T`, 3), sticker (`S`, 10 per category, drawn in `stickers.js`), album décor (`D`, 3 per category, drawn in `decors.js`); familiars and themes are the rarest. Each kind has its own reveal (`gearReveal()`): a chest, a shoe box whose shoes walk out, a fitting room with curtains, a rain of coins, an egg that hatches, an aura that makes the familiar grow, a wave of the theme's colour, a sticker peeled off, a rolled poster that unrolls on the new décor. Nothing after the 43rd for now. Since 4.2 (Glums' choice) what she has is exactly the first victories of `LADDER` in each category: the migration emptied `devoirs.got.<category>` and `devoirs.keep.<category>`, and queued what the table gave that she did not have yet in `devoirs.show` (played on the home page). 4.3 reordered the accessories (migration 6: what the new order gives her that she did not have is queued in `devoirs.show`, her outfit follows the items). Those two keys remain for a future ladder change: `got` freezes what she had won, `keep` the accessories from before 4.0, and `ladderOf()` = `got`, then the rest of `LADDER`. `devoirs.seen.<category>` is the last victory whose unlock she saw; any unlock not yet shown plays on the home page (`pendingReveals()`).
- **Ma garde-robe** (`#garderobe`, a home tile next to the album): she dresses her own character with everything she unlocked, all categories mixed (an accessory turned gold can be worn plain or gold), one thing per place: head, eyes (the lab goggles, so a hat fits over them), neck, over the dress, back, each hand, dress, shoes. Tapping a worn thing takes it off. What she has not won yet shows as a silhouette with the monster that brings it; the next one in each category says « Le prochain ! » and leads to the test. Saved in `devoirs.outfit` (`{slot:'cat:j[:g]'}`, synced). Her own outfit shows on the home page, in the corner and in Mon personnage; category pages and fights keep that category's outfit.
- **Mon album** (`#album/<page>`, a home tile): a sticker book of free pages: she starts with one white page, adds up to 8, and gives each page a décor she has won (white until then). Her themed stickers and every monster she has beaten (as bonus stickers) sit in two trays; a tap sticks one in the middle, a drag drops it where she wants, then she can move it, make it bigger or smaller, turn it or take it off. Stickers can be used several times. Saved in `devoirs.album` (synced, `{v:2,pages:[{bg,s:[…]}]}`; the 4.1 book with one page per category is read as white pages).
- **Familiars**: 12, three per category (`PETS`), drawn beside her; a grown familiar stays about a third of her height. Since 4.8 a tap on her familiar, wherever it stands beside her (corner, home, Mon personnage, category pages, wardrobe), except in a fight, plays its own reaction and sound effect (`PET_FX`, `petReact()`; no voice): Plume breathes fire, Zéro vanishes in smoke, Lumi blinks in stars, Écho shakes its ears, Coco says « Bravo ! », Bip loops with notes, Filou rolls, Carapace hides in its shell, Pingo slides on its belly, Pixel turns its head, Bzz zigzags, Comète takes off like a rocket. A grown familiar does the same, bigger. The tap is caught before the button the familiar sits in.
- **Themes**: 12, three per category (`THEMES`): colours of the whole app, a pattern, a band at the top and a few things that move (stars, notes, fish, snow, bubbles...). `applyTheme()` puts the chosen one on every screen.
- **Icons**: drawn in the style of the characters (`ICO`); screens are still written with emoji and `icoify()` swaps the ones listed in `EMOI` for their drawing. The app icon is her character's head (`icon-*.png`, made from `headSVG()`); after a change of look, the icon only changes when the app is reinstalled on the home screen.
- **Monsters**: each Test is the monster of the current level, from level 0, with no top level. 10 right answers beat levels 0 and 1, 12 the next ones, out of 15 questions; the fight stops when it falls. If it still stands after 15 questions it runs away and falls asleep (since 4.6, Glums' choice): to wake it she must pass the exercises of the themes she got wrong in that fight (the 3 most missed; in dictation, that language), at the monster's level, with at least 6 right out of 10. While it sleeps, its Test page shows it snoring with that list of exercises (ticked as she passes them), and those exercises say « Réveille le monstre » in the Exercice list; there is no waiting time. Leaving a fight before the end counts for nothing. Parents can wake a monster from the Espace parents (« Monstres en sieste »). Saved in `devoirs.cd.<category>[.<language>]` (`{L,d,ex:[{id,ok}]}`, synced; it only counts while the monster is still level `L`). A cooldown exercise counts for the exercise's own level too, but never lowers it. Each category has its own bestiary of 10 (maths: shapes and numbers; dictation: noise makers; geography: creatures of nature; science: microbes, insects, plants, storms, planets); after level 9 the last one comes back with a number and another colour.
- **Exercise levels**: each exercise has its own level (`devoirs.ex.<category>.<theme>`): 80 % or more moves it up, less keeps it; it is never below what the Tests reached.
- **No ceiling**: past the CP, the levels go on into CE1 and CE2 (programme 2025): maths numbers up to 1000 then 10 000, tables of multiplication, reading the time, halves, hundreds; dictation up to 1000 then 10 000 (in the three languages); geography more countries and flags, then capitals; science CE1 and CE2 questions.

### The categories

- **Dictée des nombres**: one line per language (French, English, Mandarin), with its own monsters: the same family of noise makers, in other colours and with a hat (a beret in French, a top hat in English, a straw hat in Mandarin), named in their language (`DNAMES`; the Mandarin names with their pinyin). Every monster beaten, in any language, counts for the dictation rewards. The device says a number, she writes it **in words** (characters for Mandarin). French accepts the traditional and the 1990 spelling, English with or without "and", Mandarin 两 or 二. Levels: 0 to 10, 16, 20, 30, 50, 69, 79, 100 (CP), 200, 500, 1000 (CE1), 2000, 5000, 10 000 (CE2). Numbers she got wrong come back in the next tests. Keyboard or Apple Pencil and a free dictation on any range are in the parents' settings (`#parents`).
- **Mathématiques**: `MSTEPS` in the page says at which monster level each theme opens and how far its numbers go (since 4.9, one grid decided with Glums: levels 0-11 CP, 12-21 CE1, 22 and after CE2, at most 3 new things per level, the numbers on the same milestones as the dictation, calculations a little behind reading the numbers). Every question has a floor (`stepFloor()`): 2 out of 3 are drawn above the theme's previous step, 1 out of 3 above the step before that, as review, so a level never mixes « fais 2 € » with big additions. The Test mixes the open themes, more where she makes mistakes, plus up to 4 earlier mistakes; a theme mastered (80 % right) whose last step is 5 levels back gives at most one question (`mastered()`).
- **Géographie**: `content.json` → `geo.levels`, 21 levels (since 4.9: 6 to 8 new places per level, the big flag and capital levels split, flags and countries alternating): continents, flags, oceans, countries on the map (zoomed for Europe and East Asia), which continent a country is on, then CE1-CE2 countries, flags and capitals. Level 0 is the continents alone; after that the Test mixes every theme opened, a third on the newest. Every question and every answer can be heard (big 🔊 beside each answer). Since 4.7 the map is an explorer's treasure map (Glums' choice): parchment frame, drawn waves, a compass rose, and on the world map two boats and a whale at sea, never on land; everything moves slowly (still if the device asks for reduced motion) and never catches a tap. The place she touches lifts under her finger. After a right answer a pin with her character's head drops on the place, with sparkles, and the animal or monument of its continent or ocean pops up (`PLACE_ART`: Eiffel tower, giraffe, panda, llama, kangaroo, penguin, turtle, dolphin, clownfish); only after the answer, so it never gives it away. Ocean borders are drawn; after an answer only the right place stays coloured.
- **Science**: `content.json` → `science` (built from `science.py` in the content sources): 4 themes (le vivant, le corps humain, la matière, le ciel et le temps), 153 questions with a picture (since 4.9, 40 added straight in `content.json` so levels 6-13 have 9 or 10 each), 2 to 4 spoken choices and a short reason, levels 0-5 CP, 6-9 CE1, 10-13 CE2. The Test mixes the themes, a third on the newest level.

- **Mots** and **Lecture** (hidden for now, content kept): word decks written from dictation, Mandarin and Cantonese pronunciation with the microphone; the Calimots reading pages with coloured syllables, silent letters in grey and a reading chrono.

### For the parents (`#suivi`, and the Espace parents on the home page)

Per category: the combat level and its programme year (CP, CE1, CE2), a table of skills of the French programme (cycle 2, 2025) with the share of right answers over the last 30 test answers, the trend, the number of answers, one bar per day of tests and a benchmark (for example "fin de CP : nombres jusqu'à 100"), the monsters beaten, and the recent mistakes with the question, her answer and the right one (`devoirs.errlog`, tests and exercises). At the top, the time spent per day over two weeks and per week (`devoirs.sessions`, tests and exercises; a pause of more than 90 seconds between two answers is not counted).

### Starting again from zero

`content.json` → `reset`: when it changes, the first device to see it erases every synced `devoirs.*` key (progression, results, rewards, mistakes, settings, character) and stores the value in `devoirs.reset`; the deletions sync to the other devices, which do not erase again. The voice choice, kept on each device, stays.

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

**Monsters.** 43 different monsters per category (one per victory of the ladder), from the weakest to the fiercest (since 4.11, Glums' choice, which changed some monsters she had already beaten). Ten are drawn by hand in `index.html` (`BEAST`, `MNAMES`, `DNAMES`) and take the places listed in `MON_HAND` (monsters 1, 3, 6, 10, 14, 18, 23, 28, 34, 42); the other 33 come from `monsters.js` in their order (`monSrc(L)` says which one a level shows): one line per monster in `SPEC` (shape, colour, eyes, head, arms, legs, belly pattern, extras) put together from drawn parts in the same style, fiercer level after level, crowned chiefs, an emperor at 43; their names in `NAMES2` (dictation: French, English, Chinese with pinyin). Dictation monsters take their language's colours and hat. After the 43rd, the last one comes back with another colour and a number.
