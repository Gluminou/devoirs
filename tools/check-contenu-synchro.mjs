// TEC-22 (Glums 22/12, « Je ne vois pas la nouvelle matière »): the app does not read devoirs-data/content.json, it gets
// the content through the sync, under the key "devoirs-content" of data.json. From 21/12 morning to 22/12 07:15 the
// content was changed in content.json only: Histoire, Orthographe and every addition stayed off the iPad.
// Run before every release (tools/release.json): fails when data.json does not hold the current content.json.
// Skipped when the private repo is not next to this one (CI, another machine).
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), data = join(root, '..', 'devoirs-data');
if (!existsSync(join(data, 'content.json'))) { console.log('devoirs-data not found next to the app: content sync not checked.'); process.exit(0); }
const r = spawnSync(process.execPath, [join(root, 'tools', 'content.mjs'), 'check', join(data, 'content.json'), join(data, 'data.json'), 'devoirs-content'], { stdio: 'inherit' });
if (r.status) console.error('Run: node tools/content.mjs put ../devoirs-data/content.json ../devoirs-data/data.json devoirs-content, then commit and push devoirs-data.');
process.exit(r.status || 0);
