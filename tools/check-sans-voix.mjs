// Aucune phrase dite par l'app ne doit retomber sur la voix de l'appareil (SON-13, SON-17).
//
// tools/voix.mjs enregistre une LISTE de phrases ; son option --strict relit cette même liste, donc elle ne voit pas ce
// qui y manque (22/12 : sept thèmes de maths, les diplômes, les consignes anglaises de la Lecture). Ici on part de l'app :
//  1. on ouvre la page dans chaque langue enregistrée, on fabrique de vraies questions (combats d'essai, Tests et
//     exercices de tous les niveaux) et les phrases des écrans, et on cherche chacune dans voix/index.json ;
//  2. on relève dans le code chaque appel à speak(), gSpeak(), gribSpeak(), sayUI() : un appel nouveau, absent de la liste CONNUS,
//     fait échouer le contrôle, pour qu'une nouvelle phrase soit ajoutée ici et dans voix.mjs.
// Restent permis : les textes de 3 caractères au plus (syllabes que Chirp rate), et les nombres de la dictée au-delà de
// 1000 (SON-19). Le mandarin de l'app n'est pas encore enregistré (SON-02) : l'ajouter à UI ce jour-là.
//
//   node tools/check-sans-voix.mjs [content.json]   (défaut : ../devoirs-data/content.json ; passé s'il est absent)
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), UI = ['fr', 'en'];
const bad = [];

// 2. the calls that speak, by file and first words of what they say
// Phrases sorties SANS voix, en attente de l'accord de Glums (une carte par lot). Chacune est affichée à chaque passage
// de ce contrôle, pour ne pas l'oublier ; à retirer d'ici dès qu'elle est enregistrée.
// (vide : la consigne anglaise de CON-65, sortie sans voix en 4.130, a été enregistrée avec les voix de JEU-53, 4.132)
// CON-99 (25/12): the trip around the world says its new sentences only once recorded (voySay checks voxHas), written meanwhile.
// JEU-108 + ART-27 (26/12): « Combat » sentences of Gribouille recorded once Glums said yes (04:59 UTC); list empty again
// SON-29 (26/12): the sentences of « Mes défis » recorded the same day (Glums' OK, 10:06 UTC); list empty again
// SON-39 (29/12): « Le temps est écoulé ! » recorded (Glums' OK, 08:36 UTC); list empty again
// JEU-211 (2/01/2027): « La Catapulte », 11 rules and 5 announces of the present, in French and in English, wait for Glums' OK
const ATTENTE = new Set(["A new mini-game: The Catapult!", "New levels in The Catapult: levels 4 and 5!", "New levels in The Catapult: levels 6 and 7!", "New levels in The Catapult: levels 8 and 9!", "New levels in The Catapult: level 10!", "Pull back, then let go! Knock the whole castle down!", "Pull back, then let go! Watch out, the presents go bang!", "Pull back, then let go! The giant smashes everything!", "Pull back, then let go! Sometimes three monsters fly together!", "Pull back, then let go! Everything slides on the ice!", "Pull back, then let go! Aim well, the boat is moving!", "Pull back, then let go! It is dark, look where the castle is!", "Pull back, then let go! Fly over the wall!", "Pull back, then let go! Everything is light on the Moon!", "Pull back, then let go! Miss the guard who goes up and down!", "Pull back, then let go! It is the big trip through time!", "Un nouveau mini-jeu : La Catapulte !", "De nouveaux niveaux dans La Catapulte : niveaux 4 et 5 !", "De nouveaux niveaux dans La Catapulte : niveaux 6 et 7 !", "De nouveaux niveaux dans La Catapulte : niveaux 8 et 9 !", "De nouveaux niveaux dans La Catapulte : niveau 10 !", "Tire en arrière, puis lâche ! Fais tomber tout le château !", "Tire en arrière, puis lâche ! Attention, les cadeaux explosent !", "Tire en arrière, puis lâche ! Le géant casse tout !", "Tire en arrière, puis lâche ! Parfois, trois monstres partent ensemble !", "Tire en arrière, puis lâche ! Sur la glace, tout glisse !", "Tire en arrière, puis lâche ! Vise bien, le bateau bouge !", "Tire en arrière, puis lâche ! Il fait noir, regarde bien où est le château !", "Tire en arrière, puis lâche ! Passe par-dessus le mur !", "Tire en arrière, puis lâche ! Sur la Lune, tout est léger !", "Tire en arrière, puis lâche ! Évite le gardien qui monte et qui descend !", "Tire en arrière, puis lâche ! C’est le grand voyage dans le temps !"]), attente = [];
const CONNUS = new Set(`13-maths.js:mh 64-corrections-lues.js:s 02-sons-et-voix.js:text,lang,rate 02-sons-et-voix.js:text
03-ecrans.js:b.dataset.n 03-ecrans.js:say 03-ecrans.js:b.dataset.w
07-exercices-et-sieste.js:tt('Le 07-exercices-et-sieste.js:napSay(c.ex.length)
10-combats.js:bossSay(boss) 10-combats.js:dipSay(false) 10-combats.js:napSay(cd.ex.length) 10-combats.js:tt("Ton 10-combats.js:r.say 49-effet-gagne.js:r.say 10-combats.js:x.dataset.n 10-combats.js:allWonSay(cat) 10-combats.js:t
11-dictee.js:String(n)
12-lecture-ancienne.js:item(+b.dataset.s,+b.dataset.i) 12-lecture-ancienne.js:w.dataset.w 12-lecture-ancienne.js:item(si,j) 12-lecture-ancienne.js:x.t
13-maths.js:q.say 13-maths.js:x 07-exercices-et-sieste.js:t 16-science.js:String(q.n) 13-maths.js:t 13-maths.js:b.dataset.say 16-science.js:cap(label(q,x.dataset.say)) 16-science.js:said 16-science.js:q.fix
20-espace-parents.js:tt('Bonjour 20-espace-parents.js:"Qu'est-ce 20-espace-parents.js:SAMPLE[sel.dataset.l] 20-espace-parents.js:SAMPLE[b.dataset.test]
21-premier-lancement.js:text 21-premier-lancement.js:t 21-premier-lancement.js:t1 21-premier-lancement.js:hi 21-premier-lancement.js:g.dataset.say 21-premier-lancement.js:G_SAY.hand
21-premier-lancement.js:G_SAY.child 21-premier-lancement.js:say 21-premier-lancement.js:t===G_SAY.pick?G_SAY.pick:G_SAY.tour 21-premier-lancement.js:say||text 21-premier-lancement.js:x.dataset.n
23-diplomes.js:dipSay(grand,k) 23-diplomes.js:G_SAY.dipNone 10-combats.js:easy?G_SAY.lostEasy:G_SAY.lost 24-mini-jeux.js:+b.dataset.lv>miniCap(miniCat(id))?G_SAY.shutWins:G_SAY.shutPrev 24-mini-jeux.js:rec?G_SAY.record:won?G_SAY.bravo:G_SAY.tried
03-ecrans.js:good?G_SAY.bravo:G_SAY.worked 35-tutoriel.js:t 41-appris.js:say 41-appris.js:t 41-telephone-debout.js:G_SAY.turn
53-affiche-mini-jeux.js:say 24-mini-jeux.js:c.x.w 24-mini-jeux.js:String(x.n)
51-bouboules.js:String(n)
27-minuteur.js:t
32-fin-premiere-seance.js:hi 32-fin-premiere-seance.js:bye 47-version-gratuite.js:say
45-victoire.js:t 45-victoire.js:say 45-victoire.js:start?G_SAY.redoEnd:G_SAY.fight 34-choix-oeuf.js:eggSay() 48-orthographe-fermee.js:G_SAY.orthLock 48-orthographe-fermee.js:G_SAY.orthOpen 38-avec-objets.js:t 35-tutoriel.js:q.say 35-tutoriel.js:q.tip 35-tutoriel.js:t2 35-tutoriel.js:hi 38-montrer-le-geste.js:p.say 33-choix-matiere.js:s 21-premier-lancement.js:G_SAY.redoEnd 21-premier-lancement.js:G_SAY.fight
lecture.js:t 46-mes-defis.js:t 42-voyage.js:t lecture.js:say lecture.js:q.say lecture.js:q.ask lecture.js:b.dataset.lsay lecture.js:id==='vocab'?q.Q:q.Q.q lecture.js:pk.plain(q.t.w) lecture.js:fixSay lecture.js:m lecture.js:tt('Regarde, lecture.js:D.w lecture.js:D.s lecture.js:pk.plain(o[m].w) lecture.js:D.v[m]`.split(/\s+/));
const files = readdirSync(join(root, 'src/js')).filter(f => f.endsWith('.js')).map(f => ['src/js/' + f, f]).concat([['lecture.js', 'lecture.js']]);
for (const [path, f] of files) {
  const lines = readFileSync(join(root, path), 'utf8').split('\n');
  lines.forEach((l, i) => { if (/^\s*(\/\/|\*|\/\*)/.test(l)) return;
    for (const m of l.matchAll(/(?<![\w.$]|function )(?:speak|gSpeak|gribSpeak|sayUI)\(/g)) {
      // the first argument: up to a comma outside brackets and quotes, or the closing bracket
      let k = m.index + m[0].length, deep = 0, q = '', arg = '';
      for (; k < l.length; k++) { const c = l[k]; if (q) { if (c === q && l[k - 1] !== '\\') q = ''; } else if (c === "'" || c === '"' || c === '`') q = c;
        else if ('([{'.includes(c)) deep++; else if (')]}'.includes(c)) { if (!deep) break; deep--; } else if (c === ',' && !deep) break; arg += c; }
      const id = f + ':' + arg.trim().split(/\s/)[0];
      if (arg.trim() && !CONNUS.has(id)) bad.push(`${path}:${i + 1} parle, sans être connu de ce contrôle : ${id}`); } });
}

// 1. what the app says
const contenu = process.argv[2] || join(root, '..', 'devoirs-data', 'content.json');
if (!existsSync(contenu)) console.log(`contenu privé absent (${contenu}) : seuls les appels du code sont contrôlés.`);
else {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
  const srv = createServer((q, r) => { const f = join(root, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
    if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404).end(); return; }
    r.writeHead(200, { 'Content-Type': types[(/\.\w+$/.exec(f) || [''])[0]] || 'application/octet-stream' }).end(readFileSync(f)); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  let pw; try { pw = await import('playwright'); } catch { pw = await import('playwright-core'); }
  const b = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), c = readFileSync(contenu, 'utf8');
  await Promise.all(UI.map(async ui => {
    const p = await (await b.newContext({ serviceWorkers: 'block' })).newPage();
    p.on('pageerror', e => bad.push(`${ui} : erreur de la page : ${e.message}`));
    await p.route(u => u.hostname !== '127.0.0.1', r => r.abort());
    await p.addInitScript(([c, ui]) => { localStorage.setItem('devoirs-content', c); localStorage.setItem('devoirs.lang', JSON.stringify(ui)); }, [c, ui]);
    await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
    await p.waitForFunction(() => VOX && window.LECT && window.GEO, null, { timeout: 30000 });
    const r = await p.evaluate(() => {
      const V = UI_VOICE, seen = new Set(), out = [], DL = ['fr-FR', 'en-GB', 'zh-CN'];
      const add = (z, l, t) => { if (t == null || t === '') return; const x = sayable(hanSay(String(t), l)), k = l + '|' + x; if (!x || seen.has(k)) return; seen.add(k); if ([...x].length > 3 && !voxHas(x, l)) out.push([z, l, x]); };
      // first launch, home visit, trial fights, session timer, diplomas, boss, sleeping monsters, prizes
      // SON-22: Gribouille in his own voice (gribSayAll); the number of the tutorial is the narrator's
      const grib = t => { const x = sayable(hanSay(String(t), V)), k = 'grib|' + x; if (!x || seen.has(k)) return; seen.add(k); if (!gvoxHas(x, V)) out.push(['Gribouille', V, x]); };
      gribSayAll().forEach(grib); tutoNarrSays().forEach(t => add('tutoriel', V, t));
      add('écrans', V, tt('Bonjour ! Voici la vitesse de la voix.'));
      // SON-32: what each monster of the CP taught, in « Mon bestiaire »
      learnedSayAll().forEach(([l, t]) => add('bestiaire', l, t));
      // SON-25: the presents as they are really said, for a girl then for a boy; the rules of the mini-games
      for (const genre of ['f', 'm']) { store.set('devoirs.avatar', { genre }); for (const k of Object.keys(CATS)) { if (k === 'grammaire' && UIL !== 'fr') continue; for (let v = 1; v <= ladderOf(k).length; v++) { const r = rewardOf(k, v, ladderOf(k)[v - 1]); if (r) grib(r.say); } } }
      miniSayAll().forEach(grib);
      // JEU-160: the number that changes in « Les Bouboules », the narrator
      for (const [, T] of BOUB_T) T.forEach(n => add('mini-jeux', V, String(n)));
      // dictation
      for (const l of DL) for (let n = 0; n <= 1000; n++) add('dictée', l, String(n));
      // questions with choices, geography
      // CON-71: Histoire and Grammaire are in the French app only
      for (const k of QCM_CATS) for (const Q of (k === 'grammaire' && UIL !== 'fr' ? [] : sQs(k))) { const q = makeSci({ id: Q.id, s: 1 }, k); if (!q) continue; const l = q.lg || V; add(k, l, q.voice || q.say); add(k, l, q.fix); if (!q.noHear) q.choices.forEach(x => add(k, l, cap(q.labels[x]))); }
      for (const l of geoAll()) for (const id of l.items) for (const f of formsOf(l.kind)) for (let s = 1; s <= (GBANK(l.kind) ? 60 : 3); s++) { const q = makeGeo({ k: l.kind, f, id, s: s * 7919 + 13, upTo: 99 }); if (!q) continue;
        add('géographie', V, q.say); add('géographie', V, q.fix); (q.choices || []).forEach(x => add('géographie', V, cap(q.labels ? q.labels[x] : gname(x).n))); }
      // maths: every theme at every step, with the seeds of real questions, then whole trial fights and Tests
      for (const e of exList()) (MSTEPS[e.type] || []).forEach(([, m], j) => { for (let i = 0; i < 500; i++) { const q = make({ t: e.type, m, lo: i % 2 && j ? MSTEPS[e.type][j - 1][1] : 0, s: i * 7919317 + j * 131 + 7 }); if (q) add('maths : ' + e.type, V, q.say); } });
      ['CE1', 'CE2'].forEach(g => CLASSES.includes(g) || CLASSES.push(g)); // closed in the app until v1.0 (PAR-79), still checked here
      for (const g of ['CP', 'CE1', 'CE2']) { store.set('devoirs.grade', g); for (let i = 0; i < 20; i++) trialQs('maths', '', trialProbes('maths', '')).qs.forEach(q => add("maths : combat d'essai", V, q.say)); }
      for (let L = 0; L < levelsOf('maths'); L++) { store.set(lvlKey('maths'), L); for (let i = 0; i < 5; i++) buildTest(L).forEach(q => add('maths : Test', V, q.say)); }
      // reading: instructions in the language of the app, questions and corrections in the language that is read
      LECT.consignes().forEach(t => add('Lecture : consignes', V, t)); objSayAll().forEach(t => add('maths : avec des objets', V, t));
      for (const l of Object.keys(LECT.PACKS)) { const pk = LECT.PACKS[l]; for (let k = 0; k < LECT.levels(l); k++) for (const q of LECT.testQs(pk, k, 60)) {
        if (q.g) { [].concat(q.say || []).forEach(t => add('Lecture', l, t)); if (q.fix) add('Lecture', l, q.fix.say); }
        else if (q.id === 'texte') add('Lecture', l, q.Q.q); else if (q.id === 'vocab') add('Lecture', l, q.Q); else if (q.t && q.t.w && typeof q.t.w === 'string') add('Lecture', l, pk.plain(q.t.w)); } }
      return { out, n: seen.size };
    });
    r.out.forEach(([z, l, t]) => { if (ATTENTE.has(t)) { attente.push(`${ui} · ${z} · ${l} : « ${t} »`); return; } bad.push(`${ui} · ${z} · ${l} : « ${t} »`); });
    console.log(`app en ${ui} : ${r.n} phrases dites, ${r.out.length} sans voix enregistrée.`);
  }));
  await b.close(); srv.close();
}
if (attente.length) console.log(`⚠️ ${attente.length} phrase(s) sortie(s) sans voix, en attente de l'accord de Glums (liste ATTENTE de tools/check-sans-voix.mjs) :\n` + attente.join('\n'));
if (bad.length) { console.error(`${bad.length} problème(s) :\n` + bad.slice(0, 60).join('\n') + (bad.length > 60 ? `\n… et ${bad.length - 60} autres` : '') + '\nEnregistrer (avec l\'accord de Glums) : node tools/voix.mjs ../devoirs-data/content.json'); process.exit(1); }
console.log('Chaque phrase a sa voix enregistrée.');
