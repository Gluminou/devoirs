# Mes devoirs

Homework app for Chloé (CP, age 6): pronunciation flashcards with the microphone, number dictation, reading and maths.

Live at https://gluminou.github.io/devoirs/

## The activities

The home page shows the sections listed in `content.json` → `sections` (`flash`, `dictee`, `lecture`, `maths`; all four when it is missing), plus **Mes progrès**. Mots and Lecture are hidden for now: their content stays, links to them in the week card become plain text. The sync and version footer shows on the home page only.


- **Mots**: one deck per language (Français, English), to which each new lesson adds its words. Every round takes 10 words at random from the whole deck; the device says each word and she writes it, as in the French dictées and the English spelling tests. Numbers in words stay in the number dictation. The Chinese decks keep the pronunciation practice with the microphone.
- **Pronunciation detail**: a card shows a word (with pinyin for Mandarin, jyutping for Cantonese, and the French meaning). 🔊 reads it, 🎤 listens to her and says whether it matched, ⏺ records her voice so she can compare it with the model. A grown-up can always tap "C'était bien ✓". Decks in French, Mandarin, English and Cantonese.
- **Dictée des nombres**: the device says a number in French, Mandarin or English and she writes it **in words** (in characters for Mandarin) on an on-screen keyboard, so no autocorrect gives the answer away. Accents count. French accepts the traditional spelling and the 1990 one with hyphens everywhere (vingt-et-un); English accepts "one hundred five" as well as "one hundred and five"; Mandarin accepts 两百 (liǎng bǎi) and 二百 (èr bǎi). She writes with the on-screen keyboard or, in **Stylet** mode, with the Apple Pencil straight into a box (iPadOS Scribble turns her handwriting into text). 🐢 says the number slowly, and the end of a round lists every number with what she wrote, the right spelling and a 🔊 to hear it again. Sessions of 15 numbers (`dictee.count`). In **Mon niveau** mode the range follows a ladder per language (0 to 10, 16, 20, 30, 50, 69, 79, 100): 13/15 or more opens the next level, 7/15 or less goes back one, about half of each session comes from the newest part of the level, and numbers she got wrong come back from the next day until written right. `dictee.start` picks the first level; − and + let a parent move it. **Je choisis** keeps a typed range (0 to 1000). A right answer moves on by itself after a second; a wrong one waits so she can read the correction. A wrong answer shows what she wrote, struck through, and the right spelling in a red frame; the progress dots turn green or red.
- **Lecture**: the Calimots textbook pages with her class's reading sheets, the "tableaux d'imprégnation" and the mots outils. Syllables in alternating blue and red and silent letters in grey, as in the book. Tap a tile or a word to hear it; "🎤 Je lis tout seul" lights each one in turn and listens. A ⏱ Chrono times the reading (lecture fluence) and keeps every time and the best one.
- **Les 15 calculs du jour** (top of Mathématiques): up to 4 questions missed on earlier days, then one question per theme, themes drawn with more weight where she makes the most mistakes (and where she has few answers yet). The list is kept for the day and synced, as recipes (theme, level, seed) rebuilt the same way on every device. The day's best score is kept.
- **Mathématiques**: counting by 2, giving change, shapes (square, rectangle, triangle, circle), subtractions with a missing number, subtracting on the number line, additions with a missing number, tens and units (blocks), money (tap coins and a note to make a sum), short word problems read aloud, additions, subtractions, making 10, counting, comparing, number before and after, doubles. Ten questions per round. One exercise per type: each answer is recorded per type (synced: total, last 20, one line per day, level). Each type has a level ladder (for example additions up to 5, 10, 20, 50, 100); the level rises after 8 answers or more at 90 % since the last change and falls at 50 % or less; `max` in `content.json` sets the starting level. A missed question comes back from the next day, in the 15 of the day or its theme, until she gets it right. A wrong answer shows her answer struck through, the whole calculation with the answer highlighted, and a short reason; the dots turn green or red. Money: no running total, she adds the coins in her head.
- **Mes progrès**: per theme and per dictation language, the share right over the last 20 answers, a trend arrow (last 10 against the 10 before), bars for the last days of practice, the level, the mistakes left to see again, and the scores of the 15 of the day over two weeks. It sorts maths into À travailler, Ça va bien and Pas encore assez de réponses.
- **Cette semaine**: a card on the home screen lists the week's homework, each line opening the right exercise, with a tick box.

80 % right answers in a round earn a star. Stars are synced between devices.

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

Syllables are separated with `·` (middle dot) and silent letters go in brackets, shown grey: `lou[p]`, `Lo·la est un[e] a·mi[e].` Reading sections: `lettres`, `syllabes`, `mots`, `phrases`, `texte`, each with an optional `title`. `chrono: true` puts the timer forward. Word decks: one per language, cards carry `list` (the lesson they come from); `write: true` opens the deck in writing mode. `week` is the home-screen card.

## Checks

`node tools/test-numbers.mjs` checks the numbers in words (the `numwords` block inside `index.html`, kept in the page so a cached old file can never be paired with a newer page) in the three dictation languages, and which written answers are accepted or refused. The CI (`.github/workflows/verification.yml`) runs it, then `verify.mjs` and `check-common.mjs` on every push.

## Versions

```
node tools/release.mjs patch "What changed, in plain words"
```

`patch` for a fix, `minor` for something new on screen, `major` for a rework.

## Sync between devices

`sync.js` (the same file in every Gluminou app) copies the stars and settings between devices through `data.json` in **Gluminou/devoirs-data**. Each person connects once with a fine-grained GitHub key that has **Contents: Read and write** on that repo (**Read-only** gives view-only access).
