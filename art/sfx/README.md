# Sound effects

Chosen by Glums from listening pages (2026-12-20, full review 2026-12-21). All from [Freesound](https://freesound.org), licence **CC0** (public domain, no credit required; listed here anyway), except Coco's « Bravo ! » (Google Chirp voice, pitched up). Each one was trimmed and its loudness evened out; the playback volume of each file is `SFX_FILES` in `index.html`.

| File | Plays for | Source |
|---|---|---|
| `ok.mp3` | right answer | [Success Chime](https://freesound.org/people/Qvantor/sounds/878601/) by Qvantor |
| `ko.mp3` | wrong answer | [Cartoon Wobble Jelly](https://freesound.org/people/Qvantor/sounds/882278/) by Qvantor |
| `hit.mp3` | hit on the monster | [CartoonPunch.wav](https://freesound.org/people/nicholasdaryl/sounds/563356/) by nicholasdaryl |
| `victory.mp3` | monster beaten | [Win Jingle](https://freesound.org/people/Qvantor/sounds/878610/) by Qvantor |
| `flee.mp3` | the monster runs away | [8-Bit Lose Life](https://freesound.org/people/Qvantor/sounds/878326/) by Qvantor |
| `pop.mp3` | taps: choosing clothes, a familiar, placing a sticker, settings | [Message Pop](https://freesound.org/people/Qvantor/sounds/879790/) by Qvantor |
| `swish.mp3` | theme or décor change, taking off, deleting | [UI Hover Micro Swish](https://freesound.org/people/Qvantor/sounds/878248/) by Qvantor |
| `tick.mp3` | suspense before a reveal | [Wooden Thud (Mono)](https://freesound.org/people/Breviceps/sounds/449955/) by Breviceps |
| `open.mp3` | accessory reveal | [Treasure Chest Open](https://freesound.org/people/steprock/sounds/771164/) by steprock |
| `step.mp3` | shoes reveal | [Wood step Sample 4](https://freesound.org/people/Notarget/sounds/434759/) by Notarget |
| `coin.mp3` | gold reveal (7 times) | [8-Bit Coin Pickup](https://freesound.org/people/Qvantor/sounds/878307/) by Qvantor |
| `bell.mp3` | gold reveal | [Bright Bell](https://freesound.org/people/Qvantor/sounds/879796/) by Qvantor |
| `crack.mp3` | familiar egg cracks | [egg crack4.wav](https://freesound.org/people/Reitanna/sounds/244735/) by Reitanna |
| `grow.mp3` | familiar grows | [Level Up Magic Harp](https://freesound.org/people/Qvantor/sounds/878598/) by Qvantor |
| `peel.mp3` | sticker peeled | [Scotch Tape.wav](https://freesound.org/people/Mrthenoronha/sounds/369915/) by Mrthenoronha |
| `slap.mp3` | sticker stuck | [Cartoon Splat](https://freesound.org/people/Breviceps/sounds/445117/) by Breviceps |
| `fanfare.mp3` | unlock reveal (fanfare and bigfanfare) | [Treasure Chest Reveal](https://freesound.org/people/Qvantor/sounds/878615/) by Qvantor |
| `bigfanfare.mp3` | familiar and theme reveal | [Level Up Epic Brass](https://freesound.org/people/Qvantor/sounds/878597/) by Qvantor |
| `pet-whoosh.mp3` | Pixel's head turns | [Cartoon Spin Whirl](https://freesound.org/people/Qvantor/sounds/882288/) by Qvantor |
| `pet-hoot.mp3` | Pixel's « hou hou » | [owl_hooting_000102_0145S3 002-070 000-002 068-074.wav](https://freesound.org/people/Gerent/sounds/558396/) by Gerent |
| `pet-flap.mp3` | wing flaps (Pixel, Bip) | [Wing Flap 1.wav](https://freesound.org/people/_stubb/sounds/389634/) by _stubb |
| `pet-inhale.mp3` | Plume breathes in | [Inhale_10115a.wav](https://freesound.org/people/otherthings/sounds/65620/) by otherthings |
| `pet-flame.mp3` | Plume's fire | [Fireball](https://freesound.org/people/NearTheAtmoshphere/sounds/683179/) by NearTheAtmoshphere |
| `pet-puff.mp3` | Plume's smoke | [steam_burst.wav](https://freesound.org/people/pengo_au/sounds/90143/) by pengo_au |

Changing a sound: replace the file with the same name and bump `SFX_V` in `index.html` (the iPad keeps old files otherwise). Plume has no cry (Glums, 2026-12-21). Nothing is synthesised any more except as a fallback while the files load.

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
| Pixel | `pet/science-0/pet-tongue.mp3` | [Cartoon Slurp](https://freesound.org/people/Breviceps/sounds/573583/) by Breviceps |
| Pixel | `pet/science-0/pet-gulp.mp3` | [Cartoon - Gulp!](https://freesound.org/people/Breviceps/sounds/450624/) by Breviceps |
| Pixel | `pet/science-0/pet-colors.mp3` | [Cartoon Wink Sparkle](https://freesound.org/people/Qvantor/sounds/880770/) by Qvantor |
| Pixel | `pet/science-0/pet-twinkle.mp3` | same file as Lumi's `pet/maths-2/pet-twinkle.mp3` |
| Pixel | `pet/science-0/pet-hop.mp3` | [Jump EU FX](https://freesound.org/people/FunnyVoices/sounds/709045/) by FunnyVoices |
| Pixel | `pet/science-0/pet-chime.mp3` | [Celesta Chime Descending](https://freesound.org/people/Qvantor/sounds/879801/) by Qvantor |
| Pompon | `pet/lecture-0/pet-pop.mp3` | [Pop in sfx](https://freesound.org/people/Sadiquecat/sounds/824189/) by Sadiquecat |
| Pompon | `pet/lecture-0/pet-chime.mp3` | [Celesta Chime Descending](https://freesound.org/people/Qvantor/sounds/879801/) by Qvantor |
| Nounours | `pet/lecture-1/pet-inhale.mp3` | [fangsie yawn.wav](https://freesound.org/people/jinxycat49/sounds/490164/) by jinxycat49 |
| Nounours | `pet/lecture-1/pet-puff.mp3` | [Sleep](https://freesound.org/people/LilMati/sounds/528254/) by LilMati |
| Nounours | `pet/lecture-1/pet-pop.mp3` | [Pop in sfx](https://freesound.org/people/Sadiquecat/sounds/824189/) by Sadiquecat |
| Nounours | `pet/lecture-1/pet-hop.mp3` | [Jump EU FX](https://freesound.org/people/FunnyVoices/sounds/709045/) by FunnyVoices |
| Nounours | `pet/lecture-1/pet-chime.mp3` | [Celesta Chime Descending](https://freesound.org/people/Qvantor/sounds/879801/) by Qvantor |
| Lulu | `pet/lecture-2/pet-step.mp3` | [Cartoon - Bat / Mouse Squeak](https://freesound.org/people/Breviceps/sounds/445958/) by Breviceps |
| Lulu | `pet/lecture-2/pet-hide.mp3` | [book_page.wav](https://freesound.org/people/fellur/sounds/429724/) by fellur |
| Lulu | `pet/lecture-2/pet-wobble.mp3` | [Cartoon Shake](https://freesound.org/people/nomiqbomi/sounds/578405/) by nomiqbomi |
| Lulu | `pet/lecture-2/pet-spring.mp3` | [cartoon-sound-single-boing](https://freesound.org/people/sdroliasnick/sounds/731262/) by sdroliasnick |
| Lulu | `pet/lecture-2/pet-twinkle.mp3` | same file as Lumi's `pet/maths-2/pet-twinkle.mp3` |
| Frisou | `pet/histoire-0/pet-hoot.mp3` | [Elephant Trumpets Growls.flac](https://freesound.org/people/D.jones/sounds/527845/) by D.jones |
| Frisou | `pet/histoire-0/pet-puff.mp3` | [Splash](https://freesound.org/people/swordofkings128/sounds/398032/) by swordofkings128 |
| Frisou | `pet/histoire-0/pet-thud.mp3` | [Foot stomp 5](https://freesound.org/people/locky_Y/sounds/733167/) by locky_Y |
| Frisou | `pet/histoire-0/pet-twinkle.mp3` | same file as Lumi's `pet/maths-2/pet-twinkle.mp3` |
| Romu | `pet/histoire-1/pet-cry.mp3` | [Dog single howl](https://freesound.org/people/Jace/sounds/155322/) by Jace |
| Romu | `pet/histoire-1/pet-hop.mp3` | [Jump EU FX](https://freesound.org/people/FunnyVoices/sounds/709045/) by FunnyVoices |
| Galop | `pet/histoire-2/pet-step.mp3` | [ANIMAL_HORSE_TROT_HORSESHOE_PAVINGSLAB_FOLEY_COCONUT_01](https://freesound.org/people/oscarius3/sounds/810320/) by oscarius3 |
| Galop | `pet/histoire-2/pet-spring.mp3` | [Renill de cavall / Horse Neigh](https://freesound.org/people/Salsero_classic/sounds/826753/) by Salsero_classic |
| Galop | `pet/histoire-2/pet-chime.mp3` | [Celesta Chime Descending](https://freesound.org/people/Qvantor/sounds/879801/) by Qvantor |
| Galop | `pet/histoire-2/pet-twinkle.mp3` | same file as Lumi's `pet/maths-2/pet-twinkle.mp3` |
| Virgule | `pet/orthographe-0/pet-hoot.mp3` | [Cute Anime Jumps](https://freesound.org/people/plasterbrain/sounds/396196/) by plasterbrain |
| Virgule | `pet/orthographe-0/pet-puff.mp3` | [Splash](https://freesound.org/people/swordofkings128/sounds/398032/) by swordofkings128 |
| Virgule | `pet/orthographe-0/pet-thud.mp3` | [Foot stomp 5](https://freesound.org/people/locky_Y/sounds/733167/) by locky_Y |
| Virgule | `pet/orthographe-0/pet-twinkle.mp3` | same file as Lumi's `pet/maths-2/pet-twinkle.mp3` |
| Picot | `pet/orthographe-1/pet-cry.mp3` | [Cute Computer Squeak](https://freesound.org/people/qubodup/sounds/857748/) by qubodup |
| Picot | `pet/orthographe-1/pet-hop.mp3` | [Jump EU FX](https://freesound.org/people/FunnyVoices/sounds/709045/) by FunnyVoices |
| Encrette | `pet/orthographe-2/pet-step.mp3` | [Splat/Squish 3](https://freesound.org/people/mrickey13/sounds/515620/) by mrickey13 |
| Encrette | `pet/orthographe-2/pet-spring.mp3` | [Jump EU FX](https://freesound.org/people/FunnyVoices/sounds/709045/) by FunnyVoices |
| Encrette | `pet/orthographe-2/pet-chime.mp3` | [Celesta Chime Descending](https://freesound.org/people/Qvantor/sounds/879801/) by Qvantor |
| Encrette | `pet/orthographe-2/pet-twinkle.mp3` | same file as Lumi's `pet/maths-2/pet-twinkle.mp3` |
