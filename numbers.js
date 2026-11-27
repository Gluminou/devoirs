/* Numbers written out in words, for the number dictation.
   Used by the page (window.NumWords) and by tools/test-numbers.mjs in the CI.
     NumWords.say(n, lang) -> text the voice reads and the child sees after answering
     NumWords.pinyin(n)    -> pinyin of the Mandarin form (shown under the characters)
   Languages: fr-FR, en-GB, zh-CN. Range 0 to 1000. */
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
    return 'mille';
  }

  var EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var EN_T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function en(n) {
    if (n < 20) return EN[n];
    if (n < 100) { var u = n % 10; return EN_T[Math.floor(n / 10)] + (u ? '-' + EN[u] : ''); }
    if (n < 1000) { var c = Math.floor(n / 100), r = n % 100; return EN[c] + ' hundred' + (r ? ' and ' + en(r) : ''); }
    return 'one thousand';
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
    return ['一千', ['yì', 'qiān']];
  }

  function check(n) { if (!(Number.isInteger(n) && n >= 0 && n <= 1000)) throw new Error('number out of range: ' + n); }
  g.NumWords = {
    say: function (n, lang) {
      check(n);
      if (/^zh/i.test(lang)) return zh(n)[0];
      if (/^en/i.test(lang)) return en(n);
      return fr(n);
    },
    pinyin: function (n) { check(n); return zh(n)[1].join(' '); },
    // Is what the child wrote a right way to write n? Accents count.
    // French: traditional spelling, or the 1990 one with hyphens everywhere (vingt-et-un, deux-cent-un).
    // English: with or without "and". Mandarin: 两百 or 二百 for 200 to 299.
    accepts: function (n, lang, text) {
      check(n);
      var t = String(text || '').toLowerCase().trim().replace(/\s+/g, ' ').replace(/ ?- ?/g, '-');
      var w = this.say(n, lang), ok = [w];
      if (/^zh/i.test(lang)) { t = t.replace(/\s/g, ''); if (w.indexOf('两') === 0) ok.push('二' + w.slice(1)); }
      else if (/^en/i.test(lang)) ok.push(w.replace(' and ', ' '));
      else ok.push(w.replace(/ /g, '-'));
      return ok.indexOf(t) >= 0;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
