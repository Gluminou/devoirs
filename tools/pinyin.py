#!/usr/bin/env python3
"""Writes pinyin.js: the pinyin of every run of Chinese characters in the app's Mandarin texts.

Glums (2026-12-21) chose simplified Chinese with the pinyin ABOVE the characters on the child's side.
The translations in i18n.js (I18N.zh, I18N.geo.zh) hold characters only; this tool works the pinyin out
with pypinyin (words first, so 长大 is zhǎng dà and 银行 yín háng) and writes, for each run of characters
found in a text, its syllables:  window.PINYIN={"你好":"nǐ hǎo", ...}
The page (index.html, pyWalk) puts each syllable above its character in a <ruby>.

A wrong reading: add the word and its right syllables to tools/pinyin-fix.txt (« 了不起 = liǎo bu qǐ »; in
brackets, « [只] = zhī », only when the whole run is that word),
then run this tool again. CI (tools/check-i18n.mjs) fails when a run of a Mandarin text has no pinyin.

Usage (only when Mandarin texts change):  pip install pypinyin  then  python3 tools/pinyin.py
"""
import json, os, re, subprocess, sys

try:
    from pypinyin import pinyin, Style
except ImportError:
    sys.exit('pypinyin is missing: pip install pypinyin')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HAN = re.compile(r'[\u3400-\u4dbf\u4e00-\u9fff]+')

# every Mandarin text of i18n.js, read by node exactly as the page reads it
DUMP = r"""
const vm=require('vm'),fs=require('fs');const window={};vm.runInNewContext(fs.readFileSync(process.argv[1],'utf8'),{window});
const I=window.I18N,out=[...Object.values(I.zh||{})];
for(const v of Object.values((I.geo||{}).zh||{}))out.push(...[].concat(v).filter(x=>typeof x==='string'));
console.log(JSON.stringify(out));
"""
texts = json.loads(subprocess.run(['node', '-e', DUMP, os.path.join(ROOT, 'i18n.js')],
                                  capture_output=True, text=True, check=True).stdout)

fixes = {}
fix_file = os.path.join(ROOT, 'tools', 'pinyin-fix.txt')
if os.path.exists(fix_file):
    for line in open(fix_file, encoding='utf-8'):
        line = line.split('#')[0].strip()
        if '=' in line:
            run, syl = (x.strip() for x in line.split('=', 1))
            if len(syl.split()) != len(run.strip('[]')):
                sys.exit(f'pinyin-fix.txt: « {run} » has {len(run)} characters but {len(syl.split())} syllables')
            fixes[run] = syl

TONE4, MARKS = 'àèìòùǜ', ['āēīōūǖ', 'áéíóúǘ', 'ǎěǐǒǔǚ', 'àèìòùǜ']
def tone(s):
    for n, m in enumerate(MARKS):
        if any(c in m for c in s):
            return n + 1
    return 0

def sandhi(run, syl):
    # 一 and 不 change tone as children's books print them (一起 yì qǐ, 一个 yí gè, 不对 bú duì, 数一数 shǔ yi shǔ);
    # other tone changes (你好 said ní hǎo) are not printed, so they are not made here
    for i, c in enumerate(run):
        if c not in '一不':
            continue
        nxt = run[i + 1] if i + 1 < len(run) else ''
        if c == '一':
            if i and nxt and run[i - 1] == nxt and not (i > 1 and run[i - 2] == '一'):  # 看一看, not 一个一个
                syl[i] = 'yi'
            elif not nxt or (i and run[i - 1] in '第之') or run[i + 1:i + 3] == '年级':
                syl[i] = 'yī'
            else:
                syl[i] = 'yí' if tone(syl[i + 1]) in (4, 0) else 'yì'
        else:
            if i and nxt and run[i - 1] == nxt:
                syl[i] = 'bu'
            else:
                syl[i] = 'bú' if nxt and tone(syl[i + 1]) == 4 else 'bù'
    return syl

runs = {}
for t in texts:
    for run in HAN.findall(str(t).split('|')[0]):
        if run in runs:
            continue
        syl = [s[0] for s in pinyin(run, style=Style.TONE, heteronym=False, errors=lambda x: ['?'] * len(x))]
        runs[run] = ' '.join(syl)

# the tone of 一 and 不 first, then the fixes (a whole run or a word inside a run, shorter first so that a longer
# fix wins)
for run in runs:
    syl = sandhi(run, runs[run].split())
    for word, good in sorted(fixes.items(), key=lambda x: len(x[0])):
        if word.startswith('[') and word.endswith(']'):  # [只] = zhī: only when the whole run is that word
            if run == word[1:-1]:
                syl = good.split()
            continue
        i = run.find(word)
        while i >= 0:
            syl[i:i + len(word)] = good.split()
            i = run.find(word, i + 1)
    runs[run] = ' '.join(syl)

body = ',\n'.join(f'{json.dumps(k, ensure_ascii=False)}:{json.dumps(v, ensure_ascii=False)}' for k, v in sorted(runs.items()))
open(os.path.join(ROOT, 'pinyin.js'), 'w', encoding='utf-8').write(
    '// Written by tools/pinyin.py from the Mandarin texts of i18n.js: do not edit, fix readings in tools/pinyin-fix.txt.\n'
    f'window.PINYIN={{\n{body}\n}};\n')
print(f'pinyin.js: {len(runs)} runs of characters, {len(fixes)} fixes')
