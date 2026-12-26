/* ---------- PAR-02: several children in one family, one profile each ---------- */
/* The storage of each child is in 01-socle.js (FAM_K, PID, famRaw, PLS). Here: « Qui joue ? » when the app opens and
   there is more than one child, « Changer de joueur » on the home page, and Espace parents › Les enfants (add, play,
   remove). Assumed (to confirm with Glums): a new child starts with the first launch (language, parents' screen,
   character, trial fights), as a new family would; the first child can't be removed; removing another child makes a
   backup of the whole family first (backups/, as for a restore) and does nothing if the backup fails.
   Function declarations only: the home page draws before this file runs. */
function famRead(pid,k,d){try{const v=localStorage.getItem(famRaw(pid,k));return v==null?d:JSON.parse(v)}catch(e){return d}}
function famPeople(){const name=pid=>String(famRead(pid,'devoirs.child','')||'').trim()||(pid?'':String((C||{}).child||'').trim())||String(famRead(pid,'devoirs.name','')||'').trim();
 return [{id:''},...famList()].map((x,i)=>({id:x.id,i,name:name(x.id)||(x.id?tt('Nouvel enfant'):tt('Enfant {n}',{n:1})),grade:famRead(x.id,'devoirs.grade','')}))}
// the app opens on « Qui joue ? » once per opening when there is another child (never in the test profile)
function famPickNeeded(){if(SBX||!famList().length)return false;let s='';try{s=sessionStorage.getItem(FAM_SES)||''}catch(e){return false}return !s||(s!=='-'&&!PID)}
function famGo(pid){try{sessionStorage.setItem(FAM_SES,pid||'-')}catch(e){}location.replace(location.pathname)}
function famBubble(p){const c=[...String(p.name||'?')][0]||'?',col=['#e0773a','#3a7be0','#2fa36b','#b44fb0','#d9a514','#c94545'];return `<span class="fambub" style="background:${col[p.i%col.length]}">${esc(c.toUpperCase())}</span>`}
function famPick(){header(tt('Monstres Malins|nom de l\'app'),'');companion('');
 view().innerHTML=`<div class="fampick"><h2>${tt('Qui joue ?')}</h2><div class="famlist">${famPeople().map(p=>`<button class="famkid" data-pid="${p.id}">${famBubble(p)}<b>${esc(p.name)}</b></button>`).join('')}</div></div>`;
 view().querySelectorAll('[data-pid]').forEach(b=>b.onclick=()=>{sfx('pop');famGo(b.dataset.pid)})}
// home page, under « Bonjour » (only when there is another child)
function famChip(){return !SBX&&famList().length?`<button class="famchg" id="famchg">🔄 ${tt('Changer de joueur')}</button>`:''}
function famWire(){const b=$('famchg');if(b)b.onclick=()=>{try{sessionStorage.removeItem(FAM_SES)}catch(e){}location.replace(location.pathname)}}
// Espace parents › Les enfants
function famScreen(){header(tt('Les enfants'),'#espace/reglages');if(SBX)return home();let ask=null;
 const draw=(msg)=>{const P=famPeople();
  view().innerHTML=`<p class="note" style="text-align:left;margin:0">${tt("Chaque enfant a sa propre progression, ses récompenses et ses réglages. Quand il y a plusieurs enfants, l'app demande qui joue à chaque ouverture.")}</p>
  <div class="famrows">${P.map(p=>`<div class="famrow">${famBubble(p)}<span class="famwho"><b>${esc(p.name)}</b>${p.grade&&CLASSES.length>1?`<small>${esc(gradeName(p.grade))}</small>`:''}</span>
   ${p.id===PID?`<span class="tag">${tt('Joue en ce moment')}</span>`:`<button class="btn" data-play="${p.id}">${tt('Jouer')}</button>`}
   ${p.id&&p.id!==PID?`<button class="btn famdel" data-del="${p.id}">${tt('Retirer')}</button>`:''}
   ${ask===p.id?`<div class="famask"><p>${tt('Retirer {name} et toute sa progression ? Une sauvegarde de toute la famille est faite juste avant.',{name:esc(p.name)})}</p>
    <div class="row"><button class="btn" data-no="1">${tt('Annuler')}</button><button class="btn main famdel" data-yes="${p.id}">${tt('Oui, retirer')}</button></div></div>`:''}</div>`).join('')}</div>
  ${msg?`<p class="note famerr">${esc(msg)}</p>`:''}
  <button class="btn main" id="famadd">➕ ${tt('Ajouter un enfant')}</button>`;
  view().querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>famGo(b.dataset.play));
  view().querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{ask=b.dataset.del;draw()});
  view().querySelectorAll('[data-no]').forEach(b=>b.onclick=()=>{ask=null;draw()});
  view().querySelectorAll('[data-yes]').forEach(b=>b.onclick=async()=>{b.disabled=true;b.textContent=tt('Retrait en cours…');
   try{await famRemove(b.dataset.yes);ask=null;draw()}catch(e){ask=null;draw(tt("Sauvegarde impossible, rien n'a été retiré : {m}",{m:e&&e.message||'?'}))}});
  $('famadd').onclick=()=>famAdd()};
 draw()}
function gradeName(g){return typeof GRADES!=='undefined'&&Array.isArray(GRADES)?((GRADES.find(x=>x[0]===g)||[])[1]||g):g}
function famAdd(){const l=famList();let id;do{id=Math.random().toString(36).slice(2,8).replace(/[^a-z0-9]/g,'')}while(id.length<4||l.some(x=>x.id===id));
 l.push({id,at:new Date().toISOString().slice(0,10)});localStorage.setItem(FAM_K,JSON.stringify(l));try{sessionStorage.setItem('mm.ajout',id)}catch(e){}famGo(id)}
// PAR-42: a parent is adding this child right now (the Espace parents, then its first launch, app not closed since): the
// parent is there, so the first launch opens their form at once instead of sending the child to fetch a grown-up.
function famAdding(){try{return !!PID&&sessionStorage.getItem('mm.ajout')===PID}catch(e){return false}}
// every key of that child goes, after a backup of the whole family; the backup failing stops everything
async function famRemove(id){if(!id||id===PID)return;await bkSave(bkSnap(),'avant-retrait-enfant');
 const gone=[];for(let i=0;i<localStorage.length;i++){const r=localStorage.key(i),m=r&&FAM_RE.exec(r);if(m&&m[2]===id)gone.push(r)}
 gone.forEach(r=>localStorage.removeItem(r));localStorage.setItem(FAM_K,JSON.stringify(famList().filter(x=>x.id!==id)))}
