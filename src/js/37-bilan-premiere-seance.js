/* ---------- PAR-36: the first adventure, for the parents ---------- */
/* Glums (backlog PAR-36, FTUE redesign of 22/12, for new customers): in the Espace parents, a simple account of the
   child's first adventure, without any success rate: when, how long, how many fights and victories, and the level each
   subject starts at after its first fight (the placement), with one sentence saying this level adjusts by itself.
   Only on a profile made by the first launch (devoirs.ftue.place, never Chloé's), during the 7 days after its first day
   of play. Everything comes from what is already kept (devoirs.sessions, devoirs.tests, devoirs.place.*).
   Function declarations only: the home page draws before this file runs. */
function firstDay(){const f=store.get('devoirs.ftue',null);if(!f||!f.place||typeof f.done!=='string')return null;
 const S=store.get(SLOG,[]).filter(x=>x.d>=f.done),T=store.get(TKEY,[]).filter(x=>x.d>=f.done);
 const d=[...S,...T].map(x=>x.d).sort()[0];return d||null}
function firstRecap(){const d=firstDay();if(!d)return '';const end=new Date(d+'T12:00');end.setDate(end.getDate()+7);if(today()>dstr(end))return '';
 const S=store.get(SLOG,[]).filter(x=>x.d===d),T=store.get(TKEY,[]).filter(x=>x.d===d);
 const min=Math.max(1,Math.round(S.reduce((a,x)=>a+(x.sec||0),0)/60)),won=T.filter(x=>x.win).length,ns=starts().filter(x=>x.p.d===d).length;
 const rows=Object.keys(CATS).filter(isShown).flatMap(c=>catLangs(c).map(l=>({c,l,p:store.get(placeKey(c,l),null)}))).filter(x=>x.p&&typeof x.p.L==='number');
 const unit=(c,l)=>`${CATS[c].icon} ${esc(CATS[c].name)}${l?' '+LANGS[l].flag:''}`;
 return `<div class="pfirst"><p class="psec">🌱 ${tt('Sa première aventure ({when})',{when:esc(whenText(d))})}</p>
  <div class="pweek${ns?' four':''}"><span><b>${min}</b> ${tt('min')}</span>${ns?`<span><b>${ns}</b> ${pl(ns,tt('premier combat'),tt('premiers combats'))}</span>`:''}<span><b>${T.length}</b> ${pl(T.length,tt('test'),tt('tests'))}</span><span><b>${won}</b> ${pl(won,tt('victoire'),tt('victoires'))}</span></div>
  ${rows.length?`<div class="pdig"><div><p class="psub">🧭 ${tt('Où chaque matière commence')}</p><ul>${rows.map(x=>`<li>${unit(x.c,x.l)} : ${tt('niveau {L}',{L:x.p.L})}</li>`).join('')}</ul>
  <small>${tt('Ce niveau vient de son premier combat dans la matière. Il monte à chaque monstre battu, à son rythme.')}</small></div></div>`:''}</div>`}
