# Sound effects

Chosen by Glums on 2026-12-20 from a listening page (Pixel the owl and Plume the dragon first, plus the main moments of the game).
All from [Freesound](https://freesound.org), licence **CC0** (public domain, no credit required; listed here anyway). Each one was trimmed and its loudness evened out; the playback volume of each file is `SFX_FILES` in `index.html`.

| File | Plays for | Source |
|---|---|---|
| `pet-whoosh.mp3` | Pixel's head turns | [Cartoon Spin Whirl](https://freesound.org/people/Qvantor/sounds/882288/) by Qvantor |
| `pet-hoot.mp3` | Pixel's « hou hou » | [owl_hooting_000102_0145S3 002-070 000-002 068-074.wav](https://freesound.org/people/Gerent/sounds/558396/) by Gerent |
| `pet-flap.mp3` | wing flaps (Pixel, Bip) | [Light Wing Flap](https://freesound.org/people/TurboFool/sounds/561009/) by TurboFool |
| `pet-inhale.mp3` | Plume breathes in | [Power Up Charge](https://freesound.org/people/Qvantor/sounds/878599/) by Qvantor |
| `pet-flame.mp3` | Plume's fire | [fire-whoosh.wav](https://freesound.org/people/hnhnh/sounds/244926/) by hnhnh |
| `pet-puff.mp3` | Plume's smoke | [steam_burst.wav](https://freesound.org/people/pengo_au/sounds/90143/) by pengo_au |
| `pet-cry.mp3` | Plume's little cry of joy | [Raptor / Small Dragon cry](https://freesound.org/people/HowesenbergFilms/sounds/828228/) by HowesenbergFilms |
| `ok.mp3` | right answer | [Correct Answer Ding](https://freesound.org/people/Qvantor/sounds/878603/) by Qvantor |
| `ko.mp3` | wrong answer | [Cartoon Wobble Jelly](https://freesound.org/people/Qvantor/sounds/882278/) by Qvantor |
| `hit.mp3` | hit on the monster | [Cartoon Bonk Head Hit](https://freesound.org/people/Qvantor/sounds/882289/) by Qvantor |
| `victory.mp3` | monster beaten | [Win Jingle](https://freesound.org/people/Qvantor/sounds/878610/) by Qvantor |
| `fanfare.mp3` | unlock reveal (fanfare and bigfanfare) | [Treasure Chest Reveal](https://freesound.org/people/Qvantor/sounds/878615/) by Qvantor |

Changing a sound: replace the file with the same name and bump `SFX_V` in `index.html` (the iPad keeps old files otherwise). Other sounds (tick, pop, swish, coins…) are still synthesised in `sfx()`.
