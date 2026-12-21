/* Numbers written out in words, for the number dictation.
   Kept inside the page (not in a separate file) so a cached old copy can never be paired with a newer page.
   Used by the page (window.NumWords) and by tools/test-numbers.mjs in the CI, which reads this block.
     NumWords.say(n, lang) -> text the voice reads and the child sees after answering
     NumWords.pinyin(n)    -> pinyin of the Mandarin form (shown under the characters)
   Languages: fr-FR, en-GB, zh-CN. Range 0 to 10 000, 99 999 in Mandarin (万). */
(function (g) {
  var FR = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix',
    'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
  var FR_T = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];
  function fr(n) {
    if (n < 20) return FR[n];
    if (n < 70) { var t = Math.floor(n / 10), u = n % 10; return FR_T[t] + (u === 0 ? '' : u === 1 ? ' et un' : '-' + FR[u]); }
    if (n < 80) { var r7 = n - 60; return r7 === 11 ? 'soixante et onze' : 'soixante-' + FR[r7]; }
    if (n < 100) { var r8 = n - 80; return r8 === 0 ? 'quatre-vingts' : 'quatre-vingt-' + FR[r8]; }
    if (n < 1000) {
      var c = Math.floor(n / 100), r = n % 100;
      var head = c === 1 ? 'cent' : FR[c] + ' cent' + (r === 0 ? 's' : '');
      return r ? head + ' ' + fr(r) : head;
    }
    // mille never takes an s; "cent" before mille keeps none either (deux cent mille is not needed here)
    var m = Math.floor(n / 1000), q = n % 1000, mh = m === 1 ? 'mille' : fr(m) + ' mille';
    return q ? mh + ' ' + fr(q) : mh;
  }

  var EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var EN_T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function en(n) {
    if (n < 20) return EN[n];
    if (n < 100) { var u = n % 10; return EN_T[Math.floor(n / 10)] + (u ? '-' + EN[u] : ''); }
    if (n < 1000) { var c = Math.floor(n / 100), r = n % 100; return EN[c] + ' hundred' + (r ? ' and ' + en(r) : ''); }
    var m = Math.floor(n / 1000), q = n % 1000;
    return en(m) + ' thousand' + (q ? (q < 100 ? ' and ' : ' ') + en(q) : '');
  }

  var ZH = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  var PY = ['líng', 'yī', 'èr', 'sān', 'sì', 'wǔ', 'liù', 'qī', 'bā', 'jiǔ'];
  // Returns [characters, pinyin syllables]. 200 is said 两百 liǎng bǎi; 一 before 百 or 千 is yì.
  function zh(n) {
    if (n < 10) return [ZH[n], [PY[n]]];
    if (n < 20) { var u = n % 10; return ['十' + (u ? ZH[u] : ''), ['shí'].concat(u ? [PY[u]] : [])]; }
    if (n < 100) {
      var t = Math.floor(n / 10), v = n % 10;
      return [ZH[t] + '十' + (v ? ZH[v] : ''), [PY[t], 'shí'].concat(v ? [PY[v]] : [])];
    }
    if (n < 1000) {
      var c = Math.floor(n / 100), r = n % 100;
      var hc = c === 1 ? '一' : c === 2 ? '两' : ZH[c], hp = c === 1 ? 'yì' : c === 2 ? 'liǎng' : PY[c];
      var ch = hc + '百', py = [hp, 'bǎi'];
      if (r === 0) return [ch, py];
      if (r < 10) return [ch + '零' + ZH[r], py.concat(['líng', PY[r]])];
      if (r < 20) { var w = r % 10; return [ch + '一十' + (w ? ZH[w] : ''), py.concat(['yī', 'shí'], w ? [PY[w]] : [])]; }
      var rest = zh(r); return [ch + rest[0], py.concat(rest[1])];
    }
    if (n < 10000) {
      // 一 before 千 is yì; 2000 is 两千 liǎng qiān; a missing hundreds digit is said 零 (一千零五, 一千零一十)
      var k = Math.floor(n / 1000), s = n % 1000;
      var kc = k === 1 ? '一' : k === 2 ? '两' : ZH[k], kp = k === 1 ? 'yì' : k === 2 ? 'liǎng' : PY[k];
      var c2 = kc + '千', p2 = [kp, 'qiān'];
      if (s === 0) return [c2, p2];
      if (s < 10) return [c2 + '零' + ZH[s], p2.concat(['líng', PY[s]])];
      if (s < 100) { var tz = s < 20 ? ['一十' + (s % 10 ? ZH[s % 10] : ''), ['yī', 'shí'].concat(s % 10 ? [PY[s % 10]] : [])] : zh(s); return [c2 + '零' + tz[0], p2.concat(['líng'], tz[1])]; }
      var hz = zh(s); return [c2 + hz[0], p2.concat(hz[1])];
    }
    // 4.58 (Glums): Mandarin goes on to 99 999 to learn 万 wàn. 一万 is yí wàn, 两万 liǎng wàn; a missing thousands digit is 零 (一万零五百)
    var m = Math.floor(n / 10000), q = n % 10000;
    var mc = m === 1 ? '一' : m === 2 ? '两' : ZH[m], mp = m === 1 ? 'yí' : m === 2 ? 'liǎng' : PY[m];
    var c3 = mc + '万', p3 = [mp, 'wàn'];
    if (q === 0) return [c3, p3];
    if (q < 10) return [c3 + '零' + ZH[q], p3.concat(['líng', PY[q]])];
    if (q < 20) { var x = q % 10; return [c3 + '零一十' + (x ? ZH[x] : ''), p3.concat(['líng', 'yī', 'shí'], x ? [PY[x]] : [])]; }
    if (q < 1000) { var qz = zh(q); return [c3 + '零' + qz[0], p3.concat(['líng'], qz[1])]; }
    var kz = zh(q); return [c3 + kz[0], p3.concat(kz[1])];
  }

  function check(n, lang) { var top = /^zh/i.test(lang || 'zh') ? 99999 : 10000; if (!(Number.isInteger(n) && n >= 0 && n <= top)) throw new Error('number out of range: ' + n); }
  g.NumWords = {
    say: function (n, lang) {
      check(n, lang);
      if (/^zh/i.test(lang)) return zh(n)[0];
      if (/^en/i.test(lang)) return en(n);
      return fr(n);
    },
    pinyin: function (n) { check(n, 'zh'); return zh(n)[1].join(' '); },
    // Is what the child wrote a right way to write n? Accents count.
    // French: traditional spelling, or the 1990 one with hyphens everywhere (vingt-et-un, deux-cent-un).
    // English: with or without "and". Mandarin: 两 or 二 for a 2 before 百, 千 or at the start.
    accepts: function (n, lang, text) {
      check(n, lang);
      var t = String(text || '').toLowerCase().trim().replace(/\s+/g, ' ').replace(/ ?- ?/g, '-');
      var w = this.say(n, lang), ok = [w];
      if (/^zh/i.test(lang)) { t = t.replace(/\s/g, '').replace(/两/g, '二'); ok = [w.replace(/两/g, '二')]; }
      else if (/^en/i.test(lang)) ok.push(w.replace(/ and /g, ' '));
      else ok.push(w.replace(/ /g, '-'));
      return ok.indexOf(t) >= 0;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
