// Correctif 4.121.3 (22 December 2026): from 4.59 the clips whose leading silence was cut lost their ID3 tag and their
// Info header (bare MPEG frames), and the iPad played them as silence: syllables of the Lecture, numbers of the Dictée.
// Every recorded clip must start with an ID3 tag followed by MPEG frames, and voix/index.json must list only clips that
// exist. To fix a clip: ffmpeg -i x.mp3 -c copy -write_xing 1 -id3v2_version 4 y.mp3 (tools/voix.mjs does it).
//   node tools/check-voix.mjs            (--son: also listens to every short clip with ffmpeg; a clip whose loudest
//                                         point is below -20 dB is silence, as Chirp gave for some lone syllables, P0 22/12)
import { readFileSync, readdirSync, existsSync, openSync, readSync, closeSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(new URL('..', import.meta.url).pathname), dir = resolve(root, 'voix');
const index = JSON.parse(readFileSync(resolve(dir, 'index.json'), 'utf8'));
const bad = [], head = Buffer.alloc(10);
let n = 0;
for (const d of readdirSync(dir, { withFileTypes: true }).filter(x => x.isDirectory() && /^[a-z]+$/.test(x.name)).map(x => x.name)) {
  for (const f of readdirSync(resolve(dir, d)).filter(x => x.endsWith('.mp3'))) {
    const fd = openSync(resolve(dir, d, f), 'r'); readSync(fd, head, 0, 10, 0); closeSync(fd); n++;
    if (head.toString('latin1', 0, 3) !== 'ID3') bad.push(`voix/${d}/${f}: no ID3 tag (the iPad may stay silent)`);
    if (process.argv.includes('--son') && statSync(resolve(dir, d, f)).size < 7000) {
      const r = spawnSync('ffmpeg', ['-nostdin', '-hide_banner', '-i', resolve(dir, d, f), '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' });
      const m = /max_volume: (-?[\d.]+) dB/.exec(r.stderr || ''); if (m && +m[1] < -20) bad.push(`voix/${d}/${f}: silent (loudest ${m[1]} dB)`);
    }
  }
  for (const k of String(index[d] || '').split(' ').filter(Boolean)) if (!existsSync(resolve(dir, d, k + '.mp3'))) bad.push(`voix/index.json lists ${d}/${k} but the file is missing`);
}
if (bad.length) { console.error(`${bad.length} problem(s) with the recorded voice:\n` + bad.slice(0, 30).map(x => '  - ' + x).join('\n')); process.exit(1); }
console.log(`Voice: ${n} clips, each with its header, every clip of the index exists.`);
