# Sound effects

Chosen by Glums from listening pages (2026-12-20, full review 2026-12-21). All from [Freesound](https://freesound.org), licence **CC0** (public domain, no credit required; listed here anyway), except Coco's « Bravo ! » (Google Chirp voice, pitched up). Each one was trimmed and its loudness evened out; the playback volume of each file is `SFX_FILES` in `index.html`.

| File | Plays for | Source |
|---|---|---|
| `ok.mp3` | right answer | two kalimba notes (SON-34, Glums' choice of 26/12) made from [this recording](https://freesound.org/s/691790/) by hollandm |
| `ko.mp3` | wrong answer | [Cartoon Wobble Jelly](https://freesound.org/people/Qvantor/sounds/882278/) by Qvantor |
| `hit.mp3` | hit on the monster | [CartoonPunch.wav](https://freesound.org/people/nicholasdaryl/sounds/563356/) by nicholasdaryl |
| `victory.mp3` | monster beaten | [Win Jingle](https://freesound.org/people/Qvantor/sounds/878610/) by Qvantor |
| `flee.mp3` | the monster runs away | the whole scene of a lost fight, 3.2 s (SON-42, Glums' choice of 1 January 2027): hops from [Cute Anime Jumps](https://freesound.org/s/396196/) by plasterbrain, [bongos](https://freesound.org/s/90453/) by Warhawk717, [Whoosh Short](https://freesound.org/s/789840/) |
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

## Battle effects (backlog SON-20, Glums' choices of 23/12)

Short sounds in `fx/`, combined by `FX_SND` (src/js/30-effets-de-combat.js) so each effect's sound follows its animation. Since 26/12 they only serve the effects not redone yet as scenes (Histoire, Grammaire, the old Dictée) and the animated familiars (familiers.js).

| File | Source |
| --- | --- |
| `fx/boink.mp3` | [Cartoon Boink](https://freesound.org/people/Qvantor/sounds/882275/) by Qvantor |
| `fx/bonk.mp3` | [Cartoon Bonk Head Hit](https://freesound.org/people/Qvantor/sounds/882289/) by Qvantor |
| `fx/bpop.mp3` | [Cartoon Bubble Pop](https://freesound.org/people/Qvantor/sounds/882269/) by Qvantor |
| `fx/bubble.mp3` | [The Best Bubble Pop Sound For Game and UI](https://freesound.org/people/el_boss/sounds/669918/) by el_boss |
| `fx/burst.mp3` | [Sparkle Burst](https://freesound.org/people/Qvantor/sounds/880771/) by Qvantor |
| `fx/coin3.mp3` | [Coin Dropped](https://freesound.org/people/kermite607/sounds/368203/) by kermite607 |
| `fx/coinshower.mp3` | [Coin Shower](https://freesound.org/people/Qvantor/sounds/878613/) by Qvantor |
| `fx/cpop.mp3` | [Cartoon Pop](https://freesound.org/people/Qvantor/sounds/882262/) by Qvantor |
| `fx/crack.mp3` | [thunder-crack 3.wav](https://freesound.org/people/Logicogonist/sounds/545748/) by Logicogonist |
| `fx/drip2.mp3` | [Water_Drip_UI-02](https://freesound.org/people/SignatureSoundsOrg/sounds/873024/) by SignatureSoundsOrg |
| `fx/droplet.mp3` | [Quick Water Droplet](https://freesound.org/people/qubodup/sounds/792931/) by qubodup |
| `fx/dropsplash.mp3` | [Water drop (splash)](https://freesound.org/people/bolkmar/sounds/451126/) by bolkmar |
| `fx/glass.mp3` | [UI Hover Glass Ping](https://freesound.org/people/Qvantor/sounds/878247/) by Qvantor |
| `fx/key.mp3` | [typewriter two strokes](https://freesound.org/people/khwez/sounds/712228/) by khwez |
| `fx/leaves.mp3` | [LeavesRustlingFast05](https://freesound.org/people/falcospizaetus/sounds/489939/) by falcospizaetus |
| `fx/plop.mp3` | [Plop!](https://freesound.org/people/Breviceps/sounds/447910/) by Breviceps |
| `fx/pluck.mp3` | [pluck_can 10 cute.wav](https://freesound.org/people/Ayavaron/sounds/126502/) by Ayavaron |
| `fx/popper.mp3` | [partypopper.flac](https://freesound.org/people/Streety/sounds/26349/) by Streety |
| `fx/sent.mp3` | [Message Sent Swoosh](https://freesound.org/people/Qvantor/sounds/879792/) by Qvantor |
| `fx/shutter.mp3` | [camera shutter.wav](https://freesound.org/people/mywhats/sounds/175517/) by mywhats |
| `fx/snowhit.mp3` | [sfx_snowball_hit-01.wav](https://freesound.org/people/bajko/sounds/378057/) by bajko |
| `fx/spin.mp3` | [Spinning - Short 2](https://freesound.org/people/NearTheAtmoshphere/sounds/676984/) by NearTheAtmoshphere |
| `fx/splash.mp3` | [Water splash](https://freesound.org/people/nilbul/sounds/404829/) by nilbul |
| `fx/stun.mp3` | [Civilian Stun Gun 1/10s zap](https://freesound.org/people/AnthonyChan0/sounds/264779/) by AnthonyChan0 |
| `fx/swoosh.mp3` | [swoosh_v2](https://freesound.org/people/migoreng1/sounds/786514/) by migoreng1 |
| `fx/thunder.mp3` | [SFX Thunder3](https://freesound.org/people/SwitchDs/sounds/815095/) by SwitchDs |
| `fx/wings.mp3` | [Whoosh Flutter Wings](https://freesound.org/people/Qvantor/sounds/877979/) by Qvantor |
| `fx/woosh.mp3` | [Short Woosh 01.wav](https://freesound.org/people/ironcross32/sounds/582892/) by ironcross32 |
| `fx/xylo.mp3` | [Note 3.wav](https://freesound.org/people/connersaw8/sounds/125279/) by connersaw8 |
| `fx/zap7.mp3` | [Zap_C_07](https://freesound.org/people/cabled_mess/sounds/350915/) by cabled_mess |
| `fx/zap9.mp3` | [Zap_C_09](https://freesound.org/people/cabled_mess/sounds/350916/) by cabled_mess |

## Battle effects as little scenes (2026-12-26, JEU-150, SON-33)

In `fx2/`, all CC0. Each sound is made of what is seen on the screen; which ones an effect plays, when, how loud, how fast and on which side is in `SONS` (src/js/48-scenes-effets.js). Stored at -18 dB (loudest 100 ms). Glums chose them effect by effect.

| File | Source |
| --- | --- |
| `fx2/averse.mp3` | [rainPatter.wav](https://freesound.org/s/329489/) |
| `fx2/billes.mp3` | [marbles - 15cm ceramic bowl - drop - 1 ~13mm marble 06.wav](https://freesound.org/s/448234/) |
| `fx2/bloup.mp3` | [waterbloop.mp3](https://freesound.org/s/611642/) |
| `fx2/bois-choc.mp3` | [wood hit](https://freesound.org/s/547414/) |
| `fx2/bois-chute.mp3` | [Wooden blocks falling.wav](https://freesound.org/s/245919/) |
| `fx2/bois-tic.mp3` | [Woodblock-med.wav](https://freesound.org/s/692819/) |
| `fx2/bois-toc.mp3` | [Wood block hit](https://freesound.org/s/218460/) |
| `fx2/bonk.mp3` | [Cartoon Bonk Head Hit](https://freesound.org/people/Qvantor/sounds/882289/) by Qvantor |
| `fx2/bouillon.mp3` | [Bubbles 004.wav](https://freesound.org/s/539819/) |
| `fx2/carillon.mp3` | [wind chimes - single 03.wav](https://freesound.org/s/398492/) |
| `fx2/clochette.mp3` | [bell9.wav](https://freesound.org/s/531030/) |
| `fx2/couic.mp3` | [Squeaky Toy #1](https://freesound.org/s/468443/) |
| `fx2/courant.mp3` | [Buzzing Electricity](https://freesound.org/s/861643/) |
| `fx2/coussin.mp3` | [Soft Impact - Pillow Hit](https://freesound.org/s/872227/) |
| `fx2/disparait.mp3` | [Freesound 802472](https://freesound.org/s/802472/) |
| `fx2/drip2.mp3` | [Water_Drip_UI-02](https://freesound.org/people/SignatureSoundsOrg/sounds/873024/) by SignatureSoundsOrg |
| `fx2/droplet.mp3` | [Quick Water Droplet](https://freesound.org/people/qubodup/sounds/792931/) by qubodup |
| `fx2/eau1.mp3` | [Waboba Moon Ball Water Splash 4](https://freesound.org/s/867459/) |
| `fx2/eau2.mp3` | [Waboba Moon Ball Water Splash 7](https://freesound.org/s/867462/) |
| `fx2/eau3.mp3` | [Water Splash Free](https://freesound.org/s/842165/) |
| `fx2/etincelle.mp3` | [Spark.wav](https://freesound.org/s/94132/) |
| `fx2/feuilles1.mp3` | [LeavesRustlingFast02](https://freesound.org/s/489936/) |
| `fx2/feuilles2.mp3` | [LeavesRustlingFast04](https://freesound.org/s/489938/) |
| `fx2/glock.mp3` | [Glockenspiel_30_b3_03](https://freesound.org/s/348905/) |
| `fx2/gloup.mp3` | [Bubble Burst Free](https://freesound.org/s/842185/) |
| `fx2/glousse.mp3` | [cute giggle.wav](https://freesound.org/s/252218/) |
| `fx2/gros-pop.mp3` | [pop.aiff](https://freesound.org/s/431592/) |
| `fx2/machine2.mp3` | [Typewriter - single key - type 1.wav](https://freesound.org/s/380138/) |
| `fx2/marqueur.mp3` | [marker-whiteboard-short04](https://freesound.org/s/335948/) |
| `fx2/neige-gros.mp3` | [JM_IMPACT_01b - Snow on cement.wav](https://freesound.org/s/167081/) |
| `fx2/neige-roule.mp3` | [Snow step.wav](https://freesound.org/s/380388/) |
| `fx2/neige2.mp3` | [sfx_snowball_hit-03.wav](https://freesound.org/s/378058/) |
| `fx2/paille.mp3` | [raw_bubblingdrink2.ogg](https://freesound.org/s/398024/) |
| `fx2/papier.mp3` | [Flutter.wav](https://freesound.org/s/468113/) |
| `fx2/ping.mp3` | [Ping Pong 2](https://freesound.org/s/785060/) |
| `fx2/plop3.mp3` | [Cartoon Plop](https://freesound.org/s/882265/) |
| `fx2/pop-sec.mp3` | [Bubble Pop](https://freesound.org/s/411462/) |
| `fx2/pouic.mp3` | [Freesound 861824](https://freesound.org/s/861824/) |
| `fx2/ressort.mp3` | [Cartoon Boing](https://freesound.org/s/882272/) |
| `fx2/savon-pop.mp3` | [Bubble_Pop](https://freesound.org/s/733264/) |
| `fx2/siffle-bas.mp3` | [Freesound 882281](https://freesound.org/s/882281/) |
| `fx2/slime2.mp3` | [Slime 27.wav](https://freesound.org/s/433840/) |
| `fx2/sortilege.mp3` | [Magic Spell 09, Remastered 01.wav](https://freesound.org/s/659595/) |
| `fx2/souffle.mp3` | [Whoosh Short](https://freesound.org/s/789840/) |
| `fx2/splat1.mp3` | [Splat 2](https://freesound.org/s/719130/) |
| `fx2/splat2.mp3` | [Splat 3](https://freesound.org/s/719131/) |
| `fx2/tampon.mp3` | [traditional stamp.wav](https://freesound.org/s/470710/) |
| `fx2/tintement.mp3` | [chime-rhythm.wav](https://freesound.org/s/9243/) |
| `fx2/tonnerre.mp3` | [thunder2.wav](https://freesound.org/s/693875/) |
| `fx2/tourbillon.mp3` | [Whoosh Swirl Spinning](https://freesound.org/s/877983/) |
| `fx2/tresse.mp3` | [ContinuousSpark.wav](https://freesound.org/s/94128/) |

## Animated familiars (2026-12-26, JEU-102)

In `neuf/`, on top of the files above. When each sound plays, its volume and its pitch are in `familiers.js` (`SON`, `SON_OEUF`, `NIVEAU`).

| File | Plays for | Source |
|---|---|---|
| `neuf/atchoum.mp3` | Picot, Bzz | [sneeze 2.mp3](https://freesound.org/s/411548/) |
| `neuf/coquille1.mp3` | hatching | [egg crack11.wav](https://freesound.org/s/244721/) |
| `neuf/coquille2.mp3` | hatching | [egg crack4.wav](https://freesound.org/s/244735/) |
| `neuf/couic.mp3` | Lulu | [Squeaky Toy #1](https://freesound.org/s/468443/) |
| `neuf/glousse.mp3` | Corail, Filou | [cute giggle.wav](https://freesound.org/s/252218/) |
| `neuf/gonfle.mp3` | Corail, Frisou | [FX swanee whistle up.wav](https://freesound.org/s/497092/) |
| `neuf/hoquet.mp3` | Croc, Carapace, Nounours | [Gasp 4.wav](https://freesound.org/s/333396/) |
| `neuf/lame.mp3` | hatching | [Kalimba D5.wav](https://freesound.org/s/441139/) |
| `neuf/plume.mp3` | Encrette | [Pencil Scribble (9)](https://freesound.org/s/761665/) |
| `neuf/rire.mp3` | Croc | [cute giggles.wav](https://freesound.org/s/19260/) |
| `neuf/ronfle.mp3` | Nounours | [Ronquidos.wav](https://freesound.org/s/392510/) |
| `neuf/ronron.mp3` | Zéro | [CatPurr01.wav](https://freesound.org/s/690525/) |
| `neuf/rugit.mp3` | Croc | [Roar3.wav](https://freesound.org/s/614006/) |
| `neuf/youpi.mp3` | Noisette | [funny yay.wav](https://freesound.org/s/323703/) |
