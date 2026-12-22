/* ---------- Admin (backlog PAR-18, Glums 2026-12-21) ---------- */
/* Tools for whoever builds the app, out of the Espace parents: a page of its own (#admin), opened from the footer
   (behind the gear, link given to updates.js through window.APP_FOOTER_LINKS, a slot of app-common that is empty
   by default). This whole file is left out of the version for sale: `node tools/build.mjs --vente` skips the
   « @@include-admin » lines of src/index.html, so no link, no page, nothing to find. */
window.APP_FOOTER_LINKS=()=>[{label:'🛠 '+tt('Admin'),href:'#admin'}];
function adminScreen(){header(tt('Admin'),'#');
 view().innerHTML=`<p class="note">${tt("Outils de fabrication de l'app. Cette page n'existe pas dans la version vendue.")}</p>
  <p class="sect">${tt('Premier lancement')}</p>
  <div class="pbtns one">${SBX?`<button class="btn main" id="sbxbtn">🚪 ${tt("Quitter l'essai du premier lancement")}</button>`:`<button class="btn main" id="sbxbtn">🧪 ${tt('Rejouer le premier lancement')}</button>`}</div>
  <p class="note">${tt("Un profil d'essai, vide, qui n'est pas synchronisé : la progression de l'enfant ne bouge pas.")}</p>`;
 $('sbxbtn').onclick=()=>SBX?sbxQuit():sbxStart()}
