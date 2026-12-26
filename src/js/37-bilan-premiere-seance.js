/* ---------- PAR-36: the first adventure, for the parents ---------- */
/* Glums (backlog PAR-36, FTUE redesign of 22/12, for new customers): in the Espace parents, a simple account of the
   child's first adventure, without any success rate: when, how long, how many fights and victories (the level each
   subject starts at is in the Matières tab since PAR-73).
   Only on a profile made by the first launch (devoirs.ftue.place, never Chloé's), during the 7 days after its first day
   of play. Everything comes from what is already kept (devoirs.sessions, devoirs.tests, devoirs.place.*).
   Function declarations only: the home page draws before this file runs. */
function firstDay(){const f=store.get('devoirs.ftue',null);if(!f||!f.place||typeof f.done!=='string')return null;
 const S=store.get(SLOG,[]).filter(x=>x.d>=f.done),T=store.get(TKEY,[]).filter(x=>x.d>=f.done);
 const d=[...S,...T].map(x=>x.d).sort()[0];return d||null}
// One line under the account of the last day played (PAR-73): nothing while that day is still the first one.
function firstRecap(){const d=firstDay();if(!d)return '';const end=new Date(d+'T12:00');end.setDate(end.getDate()+7);if(today()>dstr(end))return '';
 const S=store.get(SLOG,[]);if(!S.some(x=>x.d>d))return '';const D=S.filter(x=>x.d===d),T=store.get(TKEY,[]).filter(x=>x.d===d);
 const min=Math.max(1,Math.round(D.reduce((a,x)=>a+(x.sec||0),0)/60)),won=T.filter(x=>x.win).length,ns=starts().filter(x=>x.p.d===d).length;
 return `<div class="epa epfirst"><span class="ic">🌱</span><div><b>${tt('Sa première aventure')}</b> <small>${esc(whenText(d))}</small>${epStats([timeStat(min),firstStat(ns),testStat(T.length),wonStat(won)])}</div></div>`}
