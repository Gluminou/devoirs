// Records the app's voice: every fixed text the app reads aloud becomes voix/<lang>/<key>.mp3,
// spoken by Google Chirp 3 HD, voice « Leda » (Glums' choice, 20 December 2026: free up to
// 1 million characters a month). index.html plays a clip when voix/index.json lists it, and
// falls back on the device's voice otherwise.
//
//   node tools/voix.mjs <path to devoirs-data/content.json> [--dry]
//
// The texts come from the app itself: the page is opened in Chromium with the private content,
// and its own builders (geography, science, maths problems, rewards, monsters, word lists,
// reading, numbers in words) are run to list what speak() would say; the key is the page's own
// voxKey(). Only missing clips are recorded. Clips no text seems to need any more are KEPT and counted (SON-17: the
// list above is drawn at random for some subjects, and each run deleted hundreds of good clips); --nettoyer deletes them.
// --dry lists and counts without recording (--liste prints the texts still without a clip, --strict fails on them). --syllabes records again the French one-syllable texts (SON-10). --only=fr-FR,zh-CN records (and prunes) those languages only, when
// another language is being recorded elsewhere; voix/index.json lists only clips that exist.
//
// Google key: in Claude's environment the proxy adds it (network secret for
// texttospeech.googleapis.com). Elsewhere, set GOOGLE_TTS_KEY.
// Chromium: the `playwright` or `playwright-core` package; CHROME=<path> to use an installed Chrome.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync, statSync, renameSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { coupeDebut } from './voix-debut.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), dry = args.includes('--dry'), resyl = args.includes('--syllabes');
// --texte=<regular expression>: only the texts that match, so a run records what Glums has accepted and nothing else
const texte = (args.find(a => a.startsWith('--texte=')) || '').slice(8), reTexte = texte ? new RegExp(texte, 'i') : null;
const only = ((args.find(a => a.startsWith('--only=')) || '').slice(7)).split(',').filter(Boolean);
const contentPath = args.find(a => !a.startsWith('--'));
if (!contentPath) { console.error('usage: node tools/voix.mjs <content.json> [--dry]'); process.exit(1); }
const content = readFileSync(contentPath, 'utf8');

const VOICE = 'Leda', RATE = 0.75, ID = 'chirp3-leda-5'; // -5: the breath before the first word is cut (SON-18); -4: lone syllables re-recorded with IPA (SON-10, 4.126); -2: leading silences cut (4.59); -3: the cut clips get their header back (4.121.3)
const NMAX = 1000; // numbers recorded for the dictation, in each language (more would mean thousands of files)
const TTS = { 'fr-FR': 'fr-FR', 'en-GB': 'en-GB', 'zh-CN': 'cmn-CN', 'zh-HK': 'yue-HK' };
const DIR = { 'fr-FR': 'fr', 'en-GB': 'en', 'zh-CN': 'zh', 'zh-HK': 'yue', 'g:fr-FR': 'gfr', 'g:en-GB': 'gen' };
// SON-22, SON-23 (Glums 25/12): Gribouille's own voice, « plus enfantine », in voix/gfr and voix/gen. Chirp
// has no such voice: his sentences are acted by Gemini TTS (voice Sadachbia, chosen by Glums among four), told how to play
// them. Same proxy key as the drawings (aiplatform.googleapis.com); elsewhere GOOGLE_GENAI_KEY. ffmpeg is required.
const GRIB = { model: 'gemini-3.1-flash-tts-preview', voice: 'Sadachbia', project: '428730873969', style: {
  'g:fr-FR': "Tu es Gribouille, un petit monstre tout rond et très gentil, héros d'un jeu pour enfants de six ans. Parle avec une petite voix de monstre enfantin de dessin animé, aiguë, un tout petit peu éraillée, malicieuse et pleine d'énergie, comme un enfant qui joue au monstre. Articule bien chaque mot. Dis",
  'g:en-GB': 'You are Scribble, a small, round, very kind monster, the hero of a game for six-year-old children. Speak with a little cartoon child-monster voice, high, very slightly raspy, mischievous and full of energy, like a child playing at being a monster, with a British accent. Pronounce every word clearly. Say' } };

let pw;
try { pw = await import('playwright'); } catch { pw = await import('playwright-core'); }
const browser = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
// The app's own sentences are recorded in each language of the app that has a voice (Glums 2026-12-21: English with
// the same voice, Leda en-GB). The page is opened once per language (devoirs.lang); what does not change with the
// language of the app (numbers, word lists, reading) is listed on the first pass only.
const UI = ['fr', 'en'];
const list = [];
const PRON = {}; // CON-42: text -> [character, numbered pinyin] for Chinese characters with several readings
for (const ui of UI) {
const page = await browser.newPage();
await page.addInitScript(([c, ui]) => { localStorage.setItem('devoirs-content', c); localStorage.setItem('devoirs.lang', JSON.stringify(ui)); }, [content, ui]);
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.goto(pathToFileURL(join(root, 'index.html')).href);
await page.waitForTimeout(1500);
if (errors.length) { console.error('page errors:\n' + errors.join('\n')); }

for (const x of await page.evaluate(({ NMAX, first, idx }) => {
  const out = [], V = UI_VOICE; // the voice of the app's own sentences in this language
  // SON-17: hanSay first, as speak() does (a Chinese dictation monster named in French or English), else the key differs
  const add = (lang, text, src) => { const t = sayable(hanSay(String(text == null ? '' : text), lang.replace(/^g:/, ''))); if (t) out.push([lang, t, src == null ? t : String(src), voxKey(t)]); };
  const DL = (C.dictee && C.dictee.langs) || ['fr-FR', 'en-GB', 'zh-CN'];
  if (first) {
  // dictation of numbers: the page says the digits, the clip says the words
  for (const l of DL) for (let n = 0; n <= NMAX; n++) add(l, String(n), NumWords.say(n, l));
  // word decks and reading (also hidden ones)
  for (const d of C.flashcards || []) for (const c of d.cards || []) add(d.lang, c.say || c.t);
  for (const L of C.reading || []) { const lang = L.lang || 'fr-FR';
    for (const s of L.sections || []) for (const it of s.items || []) { add(lang, it);
      for (const w of String(it).split(/\s+/)) add(lang, plain(w).replace(/[^\p{L}'’-]/gu, '')); } }
  }
  // science: question, answer + reason, each choice
  // 4.112: every subject of questions with choices (science, histoire, orthographe); a spelling question is said with
  // its word (q.voice) and its choices are never said (q.noHear: they sound the same)
  // CON-71: Grammaire is shown in the French app only (shownBase): no English or Mandarin clip for it (Histoire: CON-38, sQs)
  for (const cat of (typeof QCM_CATS !== 'undefined' ? QCM_CATS : ['science'])) for (const Q of (cat === 'grammaire' && typeof UIL !== 'undefined' && UIL !== 'fr' ? [] : sQs(cat))) { const q = makeSci({ id: Q.id, s: 1 }, cat); if (!q) continue;
    const l = q.lg || V; // CON-73: a question of Orthographe is said in its own language
    add(l, q.voice || q.say); add(l, q.fix); if (!q.noHear) q.choices.forEach(c => add(l, cap(q.labels[c]))); }
  // geography: every place in every form, and every name that can be a choice
  const ids = new Set(['eu', 'as', 'af', 'am', 'oc']);
  for (const l of (typeof geoAll === 'function' ? geoAll() : geoLevels())) for (const id of l.items) { if (!GBANK(l.kind)) ids.add(id);
    // the drawn questions (geoq.js) have many drawings, and the names and objects change with them
    for (const f of formsOf(l.kind)) for (let s = 1; s <= (GBANK(l.kind) ? 300 : 4); s++) { const q = makeGeo({ k: l.kind, f, id, s, upTo: 99 }); if (!q) continue;
      add(V, q.say); add(V, q.fix); (q.choices || []).forEach(c => add(V, cap(q.labels ? q.labels[c] : gname(c).n))); } }
  const CAP = (window.GEO && GEO.capitals) || {};
  ids.forEach(id => { add(V, cap(gname(id).n)); if (CAP[id]) add(V, CAP[id]); });
  // maths: the spoken questions (word problems, change, sharing), every variant drawn until no new one comes
  // 4.111 (CON-12 à CON-17): the spoken CP questions (ranks, position, solids, groups, tables, ruler, balance); SON-03: the
  // two-step problems (probleme2) and the problems above 20 come from a fixed bank, so they are recorded too
  // CON-68: the clock (whole hours, moments of the day, placing the small hand), until then said by the device
  // SON-17: every theme of the app, no longer a list written here (seven new CP themes were missing from it)
  for (const t of Object.keys(GEN)) { if (!MSTEPS[t]) continue; { const q = GEN[t](MSTEPS[t][0][1], 0); if (!q) continue; }
    for (const [, m] of MSTEPS[t]) {
      const seen = new Set(); let calm = 0;
      for (let s = 0; s < 60000 && calm < 4000; s++) { const real = Math.random; Math.random = seeded('q' + s); let q = null;
        try { q = GEN[t](m, 0); } catch (e) {} finally { Math.random = real; }
        if (q && q.say && !seen.has(q.say)) { seen.add(q.say); calm = 0; add(V, q.say); } else calm++; } } }
  // SON-26: the instructions of the maths themes that are written on the screen, and the names of the shapes
  if (typeof mathHearAll === 'function') mathHearAll().forEach(t => add(V, t));
  if (typeof corrAll === 'function') corrAll().forEach(t => add(V, t)); // SON-41: the corrections of maths, the answer then its rule
  // CON-70: the mystery number (French only), the instruction and every clue it can give
  if (UIL === 'fr' && typeof motifAsk === 'function') for (let p = 9; p <= 20; p++) add(V, motifAsk(p)); // CON-192: asked only once recorded
  if (UIL !== 'zh' && typeof payAsk === 'function') for (const r of ['moins', 'sans1']) add(V, payAsk(r)); // CON-193: idem
  if (UIL === 'fr' && typeof tracePts === 'function') add(V, tt('Trois points sont alignés. Trace la droite avec ton doigt.')); // CON-195: idem
  if (GEN.mystere && GEN.mystere.texts) GEN.mystere.texts().forEach(t => add(V, t));
  // the example of the voices' speed in Espace parents (SON-07)
  add(V, tt('Bonjour ! Voici la vitesse de la voix.'));
  // SON-25: the presents, naps, boss, diplomas and mini-game rules are said by Gribouille (gribSayAll, below)
  // the instructions of the Lecture are said in the language of the app (SON-17: they were listed in French only)
  // « 1 syllabe » was read « un syllabe » (SON-31)
  if (window.LECT && LECT.consignes) LECT.consignes().forEach(t => add(V, t, /\b1 syllabe\b/.test(t) ? t.replace('1 syllabe', 'une syllabe') : null));
  // Lecture sans micro (lecture.js): instructions, and in each language every word and sentence a correction reads
  if (first && window.LECT && LECT.sayAll) LECT.sayAll().forEach(([l, t]) => add(l, t));
  // the mat « Avec des objets » (CON-83)
  if (typeof objSayAll === 'function') objSayAll().forEach(t => add(V, t)); else if (typeof objSay === 'function') objSay().forEach(t => add(V, t));
  // what each monster of the CP taught, said when it is touched in « Mon bestiaire » (SON-32)
  // with the list of the clips: a monster recalls a sentence that already has its own (CON-158)
  if (idx && typeof voxList === 'function') voxList(idx);
  if (typeof learnedSayAll === 'function') learnedSayAll().forEach(([l, t]) => add(l, t,
    // two takes each came out wrong (« Pour aligner », babble after the last word): said a little differently
    { 'Points alignés.': 'Les points alignés.', 'Tu as un vélo rouge.': 'Toi, tu as un vélo rouge.', 'Quel est le déterminant ? « Mon chien aboie. » Mon.': "Quel est le déterminant dans : mon chien aboie ? C'est le mot mon." }[t]));
  // the trip around the world (CON-99): its questions and its end; the arrival sentences are the GFACT of geography
  if (typeof voyageSayAll === 'function' && UIL === 'fr') voyageSayAll().forEach(t => add(V, t));
  // Gribouille: every sentence he says, in his own voice (SON-22); the number of the tutorial is the narrator's
  // the numbers of a rule are given in words: a digit can be read in another language
  gribSayAll().forEach(t => add('g:' + V, t, /\d/.test(t) && !/Year|CE|CP/.test(t) ? t.replace(/\d+/g, d => NumWords.say(+d, V)) : null)); tutoNarrSays().forEach(t => add(V, t));
  return out;
}, { NMAX, first: ui === UI[0], idx: existsSync(join(root, 'voix/index.json')) ? JSON.parse(readFileSync(join(root, 'voix/index.json'), 'utf8')) : null })) list.push(x); // one by one: a spread of a very long list overflows the stack
Object.assign(PRON, await page.evaluate(() => (window.LECT && LECT.zhPron ? LECT.zhPron() : {})));
await page.close();
}
await browser.close();

// SON-10 (22/12, Glums' test page « Essai de voix : syllabes »): alone, a French syllable is read at random by Chirp
// (« ca » came out « aiguillette », « gé » silent or spelled). Its pronunciation is now given in IPA
// (input.customPronunciations), built from its letters; null when the text is not one simple written syllable.
const FR_C = [['ch', 'ʃ'], ['gn', 'ɲ'], ['ph', 'f'], ['qu', 'k'], ['b', 'b'], ['p', 'p'], ['t', 't'], ['d', 'd'], ['k', 'k'], ['f', 'f'], ['v', 'v'],
  ['s', 's'], ['z', 'z'], ['j', 'ʒ'], ['l', 'l'], ['r', 'ʁ'], ['m', 'm'], ['n', 'n'], ['x', 'ks'], ['w', 'w']];
const FR_V = [['eau', 'o'], ['ain', 'ɛ̃'], ['ein', 'ɛ̃'], ['oin', 'wɛ̃'], ['ou', 'u'], ['oi', 'wa'], ['au', 'o'], ['ai', 'ɛ'], ['ei', 'ɛ'], ['eu', 'ø'],
  ['on', 'ɔ̃'], ['om', 'ɔ̃'], ['an', 'ɑ̃'], ['am', 'ɑ̃'], ['en', 'ɑ̃'], ['em', 'ɑ̃'], ['in', 'ɛ̃'], ['im', 'ɛ̃'], ['un', 'ɛ̃'],
  ['a', 'a'], ['à', 'a'], ['â', 'a'], ['é', 'e'], ['è', 'ɛ'], ['ê', 'ɛ'], ['e', 'ə'], ['i', 'i'], ['î', 'i'], ['y', 'i'], ['o', 'o'], ['ô', 'o'], ['u', 'y'], ['û', 'y']];
function frIPA(t) {
  let w = String(t).toLowerCase(), out = '', vowels = 0, last = '';
  if (!/^[a-zàâéèêîôûç]{1,4}$/.test(w)) return null;
  while (w) {
    const d = FR_C.slice(0, 4).find(([g]) => w.startsWith(g)); // ch, gn, ph, qu first
    if (d) { out += d[1]; last = 'c'; w = w.slice(2); continue; }
    // c and g are soft before e, i, y
    if (/^c[eéèêiy]/.test(w) || w[0] === 'ç') { out += 's'; last = 'c'; w = w.slice(1); continue; }
    if (w[0] === 'c') { out += 'k'; last = 'c'; w = w.slice(1); continue; }
    if (/^ge/.test(w) && w.length > 2 && /^ge[aou]/.test(w)) { out += 'ʒ'; last = 'c'; w = w.slice(2); continue; }
    if (/^g[eéèêiy]/.test(w)) { out += 'ʒ'; last = 'c'; w = w.slice(1); continue; }
    if (/^gu[eéèêi]/.test(w)) { out += 'g'; last = 'c'; w = w.slice(2); continue; }
    if (w[0] === 'g') { out += 'g'; last = 'c'; w = w.slice(1); continue; }
    if (w[0] === 'h') { w = w.slice(1); continue; }
    const v = FR_V.find(([g]) => w.startsWith(g) && !(g.length === 2 && /[nm]$/.test(g) && /^[aeiouyéèê]/.test(w.slice(2))));
    if (v) { out += v[1]; vowels++; last = 'v'; w = w.slice(v[0].length); continue; }
    const c = FR_C.find(([g]) => w.startsWith(g)); if (!c) return null;
    out += c[1]; last = 'c'; w = w.slice(c[0].length);
  }
  // one vowel sound, and it ends the syllable (« mot », « mer » keep their plain text: their last letter is not said alike)
  return vowels === 1 && last === 'v' ? out : null;
}
// one clip per language and text; two texts with one key would play the wrong clip
const want = {}; let chars = 0;
for (const [lang, t, src, key] of list) {
  if (!DIR[lang]) continue;
  const m = want[lang] = want[lang] || new Map();
  if (m.has(key)) { if (m.get(key).t !== t) { console.error(`same key ${key} for "${t}" and "${m.get(key).t}"`); process.exit(1); } continue; }
  m.set(key, { t, src }); chars += [...src].length;
}
let missing = [];
for (const lang of Object.keys(want)) for (const [key, x] of want[lang]) {
  const f = join(root, 'voix', DIR[lang], key + '.mp3');
  // --syllabes (SON-10): records again the French one-syllable texts that already have a clip, now with their IPA
  const again = resyl && lang === 'fr-FR' && frIPA(x.src) && existsSync(f);
  if ((!existsSync(f) || again) && (!only.length || only.includes(lang)) && (!reTexte || reTexte.test(x.src))) missing.push({ lang, key, ...x, f, again });
}
const total = Object.values(want).reduce((a, m) => a + m.size, 0);
console.log(`${total} clips (${Object.entries(want).map(([l, m]) => l + ' ' + m.size).join(', ')}), ${chars} characters; ${missing.length} to record (${missing.reduce((a, x) => a + [...x.src].length, 0)} characters).`);
// SON-13: the texts the app would say with the device's voice, listed (tools/check-sans-voix.mjs fails on them)
if (dry && missing.length && args.includes('--liste')) missing.forEach(x => console.log(`  ${x.lang} « ${x.src} »`));
// lone letters and syllables (3 characters at most) are left out: Chirp often fails on them, and the app never asks a
// question on one that has no clip
const gaps = missing.filter(x => [...x.src].length > 3);
if (dry && args.includes('--strict')) console.log(gaps.length ? `${gaps.length} sentences would be said by the device's voice.` : 'Every sentence has its recorded voice.');
if (dry) process.exit(gaps.length && args.includes('--strict') ? 1 : 0);

// Chirp sometimes starts a clip with up to a second of silence, heard as a wait after a tap on 🔊 (Glums, 4.59):
// with ffmpeg installed, the silence before the voice is cut down to 0.05 s (frames copied, not re-encoded).
// The cut clip must keep an ID3 tag and an Info header: 4.59 to 4.121.2 wrote bare MPEG frames, and the iPad played
// those clips as silence (Glums 22/12: syllables of the Lecture and numbers of the Dictée mute, full clips heard).
const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0;
if (!hasFfmpeg) console.log('ffmpeg not found: new clips keep their leading silence.');
function trimStart(f) {
  if (!hasFfmpeg) return;
  const r = spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'silencedetect=n=-45dB:d=0.03', '-f', 'null', '-'], { encoding: 'utf8' });
  const m = /silence_start: (\S+)[\s\S]*?silence_end: (\S+)/.exec(r.stderr || '');
  // a clip with no silence to cut still gets its header (ID3 + Info): without one, the iPad may play nothing (TEC-19)
  if (!m || +m[1] > 0.01 || +m[2] <= 0.12) { const t = f + '.tmp.mp3', h = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', f, '-c', 'copy', '-map_metadata', '-1', '-write_xing', '1', '-id3v2_version', '4', t]); if (h.status === 0) writeFileSync(f, readFileSync(t)); try { unlinkSync(t); } catch {} return; }
  const tmp = f + '.tmp.mp3';
  const c = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-ss', String(+m[2] - 0.05), '-i', f, '-c', 'copy', '-map_metadata', '-1', '-write_xing', '1', '-id3v2_version', '4', tmp]);
  if (c.status === 0) writeFileSync(f, readFileSync(tmp));
  try { unlinkSync(tmp); } catch {}
}

// P0 22/12: Chirp sometimes returns SILENCE for a lone syllable or letter (« ca », « bé », « tu »: loudest point
// below -20 dB, where speech peaks near -1 dB). The iPad then played nothing. Such a clip is not kept: the text stays
// without a clip, so the Lecture does not ask a question on it, and the next run tries again.
const mute = [];
function silent(f) {
  if (!hasFfmpeg) return false;
  const r = spawnSync('ffmpeg', ['-nostdin', '-hide_banner', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' });
  const m = /max_volume: (-?[\d.]+) dB/.exec(r.stderr || '');
  return !!m && +m[1] < -20;
}
// 25/12 (CON-107): short words Chirp kept saying wrong alone, three takes each (« Écolier » heard « collier », « Lampe »
// « lente », « Laverie » « l'abri », « Neiger » « nageur »): their pronunciation in IPA
const IPA_MOTS = { 'Ai': 'e', 'Écolier': 'ekɔlje', 'Lampe': 'lɑ̃p', 'Laverie': 'lavəʁi', 'Neiger': 'neʒe', 'un loup': 'ɛ̃ lu', // SON-27: « un loup » heard « allô », three takes
  'pavé': 'pave', 'sous la table': 'su la tabl', // CON-163: heard « t'avais », « sur la table »
  // SON-35, SON-36: « pine », « l'est » with one syllable too many. Their clips are the first words of their correction, cut
  // with ffmpeg; this only serves if they are ever recorded again (then one more in VOX_REDO, 02-sons-et-voix.js)
  'Une pomme de pin': 'yn pɔm də pɛ̃', "L'est": 'lɛst',
  'Océans': 'ɔ.se.ɑ̃', 'Continents': 'kɔ̃.ti.nɑ̃' }; // CON-202: heard « au sein », « conchino »
// SON-44: « un » alone comes out « ah », 0.16 s long, IPA or not. The clips « 1 » and « 101 » (chosen by Glums, 02/01/2027) are CUT by hand:
// « Deux, un. » at speakingRate 0.5, only « un » kept; « cent, un » with its pause shortened. Never record them again alone.
// a word never said well alone, whatever its pronunciation (« cône » heard « conne », « connu »): said with its article
const DIT = { 'cône': 'Le cône.', 'Pays': 'Des pays.', // CON-202: « pays » heard « peille » ; « Lou nous » heard « L'Oumou », « Nous nous »: a comma
  "Lou nous tourne le dos. Qu'est-ce qui est devant elle ?": "Lou, nous tourne le dos. Qu'est-ce qui est devant elle ?", 'Lou nous tourne le dos. Où est le chat ?': 'Lou, nous tourne le dos. Où est le chat ?' };
async function synth(x) {
  if (GRIB.style[x.lang]) return synthGrib(x);
  const ipa = x.lang === 'fr-FR' ? (IPA_MOTS[x.src] || frIPA(x.src)) : null;
  // CON-42: a Chinese character with several readings gets its reading in numbered pinyin (LECT.zhPron)
  const zp = x.lang === 'zh-CN' && PRON[x.src];
  if (zp) return synthBody(x, { text: x.src, customPronunciations: { pronunciations: [{ phrase: zp[0], phoneticEncoding: 'PHONETIC_ENCODING_PINYIN', pronunciation: zp[1] }] } });
  if (x.lang === 'fr-FR' && DIT[x.src]) return synthBody(x, { text: DIT[x.src] });
  return synthBody(x, ipa ? { text: x.src, customPronunciations: { pronunciations: [{ phrase: x.src, phoneticEncoding: 'PHONETIC_ENCODING_IPA', pronunciation: ipa }] } } : { text: x.src });
}
// Gribouille's sentence, played by Gemini, then brought to the loudness of the other clips, without silence around it.
async function synthGrib(x) {
  if (!hasFfmpeg) throw new Error("Gribouille's voice needs ffmpeg");
  const body = { contents: [{ role: 'user', parts: [{ text: `${GRIB.style[x.lang]}: ${x.src}` }] }], generation_config: { response_modalities: ['AUDIO'],
    speech_config: { language_code: x.lang.slice(2), voice_config: { prebuilt_voice_config: { voice_name: GRIB.voice } } } } };
  for (let a = 0; a < 12; a++) {
    const r = await fetch(`https://aiplatform.googleapis.com/v1beta1/projects/${GRIB.project}/locations/global/publishers/google/models/${GRIB.model}:generateContent`, { method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GOOGLE_GENAI_KEY || 'dummy' }, body: JSON.stringify(body) });
    if (r.status === 429 || r.status >= 500) { await new Promise(s => setTimeout(s, Math.min(60000, 5000 * (a + 1)))); continue; }
    // Gemini sometimes refuses a harmless sentence (400): asked again, then left without a clip and named at the end
    if (r.status === 400) { if (a < 4) continue; mute.push(`${x.lang} "${x.src}" (400)`); return; }
    if (!r.ok) throw new Error(`${r.status} for "${x.src}": ${(await r.text()).slice(0, 200)}`);
    const j = await r.json(), part = ((((j.candidates || [])[0] || {}).content || {}).parts || []).find(p => p.inlineData);
    gribTokens += (j.usageMetadata || {}).candidatesTokenCount || 0;
    if (!part) continue; // an answer without sound: asked again
    mkdirSync(dirname(x.f), { recursive: true });
    const cut = 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.08', c = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', 'pipe:0',
      '-af', `${cut},areverse,${cut.replace('0.08', '0.15')},areverse,loudnorm=I=-15:TP=-1.5:LRA=11`, '-ar', '24000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '48k', '-map_metadata', '-1', '-write_xing', '1', '-id3v2_version', '4', x.f],
      { input: Buffer.from(part.inlineData.data, 'base64') });
    if (c.status !== 0) throw new Error(`ffmpeg: ${c.stderr}`);
    if (silent(x.f)) { unlinkSync(x.f); mute.push(`${x.lang} "${x.src}"`); }
    return;
  }
  throw new Error(`gave up on "${x.src}"`);
}
let gribTokens = 0;
async function synthBody(x, input) {
  const body = { input, voice: { languageCode: TTS[x.lang], name: `${TTS[x.lang]}-Chirp3-HD-${VOICE}` },
    audioConfig: { audioEncoding: 'MP3', sampleRateHertz: 24000, speakingRate: RATE } };
  for (let a = 0; a < 30; a++) { // the free quota allows a few hundred requests a minute: wait when Google says so
    const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', { method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GOOGLE_TTS_KEY || 'dummy' }, body: JSON.stringify(body) });
    if (r.ok) {
      // a clip recorded again (--syllabes) replaces the old one only when the new one is not silent: never lose a clip
      const j = await r.json(), out = x.again ? x.f + '.new.mp3' : x.f; mkdirSync(dirname(x.f), { recursive: true });
      writeFileSync(out, Buffer.from(j.audioContent, 'base64')); trimStart(out); if (hasFfmpeg) await coupeDebut(out); // SON-18: the faint breath too
      if (silent(out)) { unlinkSync(out); mute.push(`${x.lang} "${x.src}"`); } else if (x.again) renameSync(out, x.f);
      return; }
    if (r.status === 429 || r.status >= 500) { await new Promise(s => setTimeout(s, Math.min(60000, 5000 * (a + 1)))); continue; }
    const pr = input.customPronunciations && input.customPronunciations.pronunciations[0].pronunciation;
    if (r.status === 400 && pr) { mute.push(`${x.lang} "${x.src}" (prononciation ${pr} refusée)`); return; } // left without a clip, like a silent one
    throw new Error(`${r.status} for "${x.src}": ${(await r.text()).slice(0, 200)}`);
  }
  throw new Error(`gave up on "${x.src}"`);
}
let done = 0;
const queue = missing.slice();
// Gemini takes about ten sentences at a time; Chirp's free quota does better with three
await Promise.all(Array.from({ length: missing.every(x => GRIB.style[x.lang]) ? 9 : 3 }, async () => {
  while (queue.length) { const x = queue.shift(); await synth(x); if (++done % 250 === 0) console.log(`${done}/${missing.length}`); }
}));

// free check: a clip much too short or too long for its text is suspicious (32 kbit/s mp3: 4000 bytes a second)
const odd = [];
for (const lang of Object.keys(want)) for (const [key, x] of want[lang]) {
  const cf = join(root, 'voix', DIR[lang], key + '.mp3'); if (!existsSync(cf)) continue;
  const sec = statSync(cf).size / (GRIB.style[lang] ? 6000 : 4000), n = [...x.src].length;
  const lo = /^zh/.test(lang) ? n * 0.12 : n * 0.03, hi = (/^zh/.test(lang) ? n * 0.6 : n * 0.2) + 3;
  if (sec < Math.min(lo, 0.3) || sec > hi) odd.push(`${lang} ${key} ${sec.toFixed(1)} s "${x.src}"`);
}
if (mute.length) console.log(`silent clips not kept (${mute.length}), no question is asked on them:\n` + mute.join('\n'));
if (odd.length) console.log(`check by ear (${odd.length}):\n` + odd.join('\n'));

// the list the app reads, and the clips nothing needs any more
const index = { id: ID, voice: `Chirp 3 HD ${VOICE}` };
for (const lang of Object.keys(DIR)) { const d = DIR[lang]; if (want[lang]) index[d] = [...want[lang].keys()].sort().join(' ');
  const dir = join(root, 'voix', d); if (!existsSync(dir)) continue;
  const prune = args.includes('--nettoyer');
  if (!only.length || only.includes(lang)) { let gone = 0;
    for (const f of readdirSync(dir)) if (f.endsWith('.mp3') && !(want[lang] && want[lang].has(f.slice(0, -4)))) { if (prune) unlinkSync(join(dir, f)); gone++; }
    if (gone) console.log(`${d}: ${gone} clips no longer needed, ${prune ? 'deleted' : 'kept (--nettoyer deletes them)'}`); }
  index[d] = readdirSync(dir).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)).sort().join(' '); }
writeFileSync(join(root, 'voix', 'index.json'), JSON.stringify(index) + '\n');
console.log(`recorded ${done}; voix/index.json written.`);
if (gribTokens) console.log(`Gribouille: ${gribTokens} audio tokens, about ${(gribTokens * 20 / 1e6).toFixed(2)} $.`);
