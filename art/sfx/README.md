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

## Each familiar's own sounds (2026-12-21)

In `pet/<category>-<n>/`, volume in `PET_SFX` (`index.html`). Bip uses Pixel's wing flap (`pet-flap.mp3`). Écho's meow echoes and Coco's second « Bravo ! » replay the same file more softly (`PET_ECHO`).

| Familiar | File | Source |
|---|---|---|
| Zéro | `pet/maths-1/pet-swirl.mp3` | [Cartoon Spin Whirl](https://freesound.org/people/Qvantor/sounds/882288/) by Qvantor |
| Zéro | `pet/maths-1/pet-poof.mp3` | [Magic Vanish Disappear](https://freesound.org/people/Qvantor/sounds/880778/) by Qvantor |
| Zéro | `pet/maths-1/pet-pop.mp3` | [Cartoon Wink Sparkle](https://freesound.org/people/Qvantor/sounds/880770/) by Qvantor |
| Lumi | `pet/maths-2/pet-twinkle.mp3` | [Fairy Dust Sparkles](https://freesound.org/people/Qvantor/sounds/880767/) by Qvantor |
| Lumi | `pet/maths-2/pet-chime.mp3` | [Shine Chime](https://freesound.org/people/Qvantor/sounds/879797/) by Qvantor |
| Écho | `pet/dictee-0/pet-meow.mp3` | [meow-1.wav](https://freesound.org/people/nathan-osman/sounds/686775/) by nathan-osman |
| Écho | `pet/dictee-0/pet-pop.mp3` | [UI Bubble Pop](https://freesound.org/people/Qvantor/sounds/878245/) by Qvantor |
| Coco | `pet/dictee-1/pet-hop.mp3` | [Funny Boing](https://freesound.org/people/se2001/sounds/543641/) by se2001 |
| Coco | `pet/dictee-1/pet-squawk.mp3` | [Animal / Cartoon - Cooing, Curr - Parrot](https://freesound.org/people/Breviceps/sounds/445119/) by Breviceps |
| Bip | `pet/dictee-2/pet-loop.mp3` | [Kalimba Notification](https://freesound.org/people/Qvantor/sounds/879789/) by Qvantor |
| Bip | `pet/dictee-2/pet-pop.mp3` | [Message Pop](https://freesound.org/people/Qvantor/sounds/879790/) by Qvantor |
| Bip | `pet/dictee-2/pet-cry.mp3` | [Cartoon - Bat / Mouse Squeak](https://freesound.org/people/Breviceps/sounds/445958/) by Breviceps |
| Filou | `pet/geo-0/pet-spring.mp3` | [Slide Whistle Up](https://freesound.org/people/Qvantor/sounds/882280/) by Qvantor |
| Filou | `pet/geo-0/pet-roll.mp3` | [Magic Vortex Swirl](https://freesound.org/people/Qvantor/sounds/880777/) by Qvantor |
| Filou | `pet/geo-0/pet-thud.mp3` | [Low Thud](https://freesound.org/people/Qvantor/sounds/879272/) by Qvantor |
| Filou | `pet/geo-0/pet-pop.mp3` | [Cartoon Wink Ting](https://freesound.org/people/Qvantor/sounds/882268/) by Qvantor |
| Carapace | `pet/geo-1/pet-tick.mp3` | [UI Hover Micro Swish](https://freesound.org/people/Qvantor/sounds/878248/) by Qvantor |
| Carapace | `pet/geo-1/pet-hide.mp3` | [Cartoon - Slurp!](https://freesound.org/people/Breviceps/sounds/445974/) by Breviceps |
| Carapace | `pet/geo-1/pet-wobble.mp3` | [Rubber Band Twang](https://freesound.org/people/Qvantor/sounds/882279/) by Qvantor |
| Carapace | `pet/geo-1/pet-spring.mp3` | [Teleport In Arrival](https://freesound.org/people/Qvantor/sounds/880773/) by Qvantor |
| Pingo | `pet/geo-2/pet-step.mp3` | [Cartoon, Penguin 01.wav](https://freesound.org/people/LilMati/sounds/459156/) by LilMati |
| Pingo | `pet/geo-2/pet-slide.mp3` | [Slide Whistle Down](https://freesound.org/people/Qvantor/sounds/882281/) by Qvantor |
| Pingo | `pet/geo-2/pet-shake.mp3` | [Dog Shake Off](https://freesound.org/people/qubodup/sounds/827540/) by qubodup |
| Pingo | `pet/geo-2/pet-cry.mp3` | [Penguin Squeak](https://freesound.org/people/Breviceps/sounds/705839/) by Breviceps |
| Bzz | `pet/science-1/pet-buzz.mp3` | [BEE_buzzin_02.wav](https://freesound.org/people/Department64/sounds/103047/) by Department64 |
| Bzz | `pet/science-1/pet-pop.mp3` | [UI Bubble Pop](https://freesound.org/people/Qvantor/sounds/878245/) by Qvantor |
| Bzz | `pet/science-1/pet-chime.mp3` | [Gem Sparkle](https://freesound.org/people/Qvantor/sounds/878614/) by Qvantor |
| Comète | `pet/science-2/pet-tick.mp3` | [8-Bit - Collect sound / Timer / Countdown](https://freesound.org/people/Breviceps/sounds/450614/) by Breviceps |
| Comète | `pet/science-2/pet-rocket.mp3` | [S33-09 Small rocket launch.wav](https://freesound.org/people/craigsmith/sounds/675749/) by craigsmith |
| Comète | `pet/science-2/pet-chime.mp3` | [Shine Chime](https://freesound.org/people/Qvantor/sounds/879797/) by Qvantor |
| Comète | `pet/science-2/pet-thud.mp3` | [Wooden Thud (Mono)](https://freesound.org/people/Breviceps/sounds/449955/) by Breviceps |
