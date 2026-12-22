// Coupe l'attente avant le premier mot des voix enregistrées (SON-18). Chirp commence souvent par 0,3 à 1 s d'un souffle
// presque inaudible (-47 dB, quand la voix est vers -10 dB) : la coupe de la 4.59 cherchait un silence sous -45 dB et ne
// le voyait pas. Ici on cherche la voix : trois centièmes de seconde de suite à moins de 22 dB du niveau de la phrase,
// puis on recule tant que le son dépasse le souffle de 7 dB (un « f » ou un « s » commence tout bas), et on garde MARGE
// avant. Les trames MP3 sont copiées, pas réencodées : la voix elle-même ne change pas, rien n'est payé.
//
//   node tools/voix-debut.mjs [--dry] [fichier.mp3 ...]     (sans fichier : tout voix/ ; relançable, ne recoupe pas)
//
// Des enregistrements changés sous la même clé : augmenter ID dans voix.mjs et « id » dans voix/index.json, sinon
// l'iPad garde les anciens. voix.mjs passe chaque nouvel enregistrement par coupeDebut().
import { spawn } from 'node:child_process';
import { readdirSync, existsSync, renameSync, unlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HZ = 24000, PAS = HZ / 100, MARGE = 0.12, SEUIL = 0.3;
const run = args => new Promise((ok, no) => { const p = spawn('ffmpeg', ['-nostdin', '-hide_banner', '-loglevel', 'error', ...args]), out = [];
  p.stdout.on('data', d => out.push(d)); p.stderr.resume(); p.on('error', no); p.on('close', c => c === 0 ? ok(Buffer.concat(out)) : no(new Error('ffmpeg ' + c))); });
const rang = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.round((s.length - 1) * p)]; };
// the start of the voice in seconds (null when there is no voice), measured on the level of each hundredth of a second
export async function debutVoix(f) {
  const b = await run(['-i', f, '-f', 's16le', '-ac', '1', '-ar', String(HZ), '-']), n = Math.floor(b.length / 2 / PAS), e = [];
  for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < PAS; k++) { const v = b.readInt16LE((i * PAS + k) * 2) / 32768; s += v * v; } e.push(20 * Math.log10(Math.sqrt(s / PAS) + 1e-6)); }
  if (n < 4) return null;
  const haut = rang(e, .95) - 22; let v = 0; while (v < n - 2 && !(e[v] > haut && e[v + 1] > haut && e[v + 2] > haut)) v++;
  if (v >= n - 2) return null;
  if (v > 25) { const souffle = rang(e.slice(3, v - 15), .6); while (v > 0 && e[v - 1] > souffle + 7) v--; }
  // a louder breath, or a very soft first letter, before that: nothing above -34 dB is ever cut
  const doux = e.findIndex((x, i) => i > 2 && x > -34); if (doux >= 0 && doux < v) v = doux;
  return v / 100;
}
// true when the clip was cut
export async function coupeDebut(f, dry) {
  const d = await debutVoix(f); if (d == null || d <= SEUIL) return false; if (dry) return true;
  const t = f + '.coupe.mp3';
  try { await run(['-y', '-ss', (d - MARGE).toFixed(3), '-i', f, '-c', 'copy', '-map_metadata', '-1', '-write_xing', '1', '-id3v2_version', '4', t]);
    // the cut clip must still start on its voice, a little after the margin: otherwise the original is kept
    const n = await debutVoix(t); if (n == null || n < .04 || n > SEUIL) { unlinkSync(t); console.log(`gardé tel quel (${d} s, puis ${n}) : ${f}`); return false; }
    renameSync(t, f); return true;
  } catch (err) { if (existsSync(t)) unlinkSync(t); console.log(`gardé tel quel (${err.message}) : ${f}`); return false; }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), dry = args.includes('--dry'), dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'voix');
  let fs = args.filter(a => !a.startsWith('--'));
  if (!fs.length) fs = ['fr', 'en', 'zh', 'yue'].flatMap(d => existsSync(join(dir, d)) ? readdirSync(join(dir, d)).filter(x => x.endsWith('.mp3')).map(x => join(dir, d, x)) : []);
  let n = 0, i = 0; const total = fs.length;
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < fs.length) if (await coupeDebut(fs[i++], dry)) n++; }));
  console.log(`${total} enregistrements, ${n} ${dry ? 'à couper' : 'coupés'}.`);
}
