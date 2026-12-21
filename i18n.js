/* The app's texts in other languages (localisation, Glums 2026-12-21: English then Mandarin, one screen at a time).
   (tt, not t: the page uses t as a local name in hundreds of places.)

   The page is written in French. Every text shown or spoken goes through tt('…'), with the French text itself as the key:
     tt('Bonjour !')                        -> 'Hello!' in English
     tt('Bonjour {name} !',{name:esc(n)})   -> placeholders in braces, filled after the translation
   A text missing here shows in French, so a screen can be translated a little at a time.
   Same French text, two meanings or lengths: add a note after a bar, tt('hier|court'); French shows « hier ».
   en = British English (colour, maths, Year 2/3/4 for CP/CE1/CE2). zh = simplified Chinese; on the child's side the
   page will show the pinyin above the characters (format to come with the first Mandarin texts).

   The language is chosen per profile in Espace parents › Matières (devoirs.lang, synced); index.html sets I18N.lang
   when it starts and reloads the page when it changes. This file is loaded before the drawings, so they can call tt()
   inside their functions (never at the top of the file: the language is not known yet when they load).
   tools/check-i18n.mjs (CI) lists the texts still to translate in each language and fails when tt() is called with
   anything but a written text, because a computed key can never be found here. */
window.I18N={
 lang:'fr',
 // A language shows « en préparation » in the language list until it is marked ready (when Glums validates it).
 ready:{en:false,zh:false},
 en:{
  "La langue de l'app":"App language",
  "en préparation":"coming soon",
  "Les textes pas encore traduits restent en français. Les langues de la dictée ne changent pas.":"Texts not translated yet stay in French. The dictation languages do not change.",
  // home (4.61)
  "Mots":"Words",
  "Écouter et écrire":"Listen and write",
  "Dictée des nombres":"Number dictation",
  "Exercice et test":"Practice and test",
  "Lecture":"Reading",
  "Lire et comprendre":"Read and understand",
  "Mathématiques":"Maths",
  "Géographie":"Geography",
  "Science":"Science",
  "auj.":"today",
  "hier":"yesterday",
  "hier|court":"yest.",
  "aujourd'hui":"today",
  "reporter":"reporter",
  "magicienne des nombres":"number wizard",
  "exploratrice":"explorer",
  "scientifique":"scientist",
  "Moi":"Me",
  "Mon personnage":"My character",
  "Crée ton personnage !":"Make your character!",
  "Ma garde-robe":"My wardrobe",
  "Mes familiers":"My pets",
  "Mon bestiaire":"My monster book",
  "Mes thèmes":"My themes",
  "Mes stickers":"My stickers",
  "{n} sur {m}":"{n} of {m}",
  "Bonjour {name} !":"Hello {name}!",
  "Qu'est-ce qu'on fait aujourd'hui ?":"What shall we do today?",
  "Mes activités":"My activities",
  "Espace parents":"Parents' corner",
  "Trier :":"Sort:",
  "Niveau le plus haut":"Highest level",
  "Par matière":"By subject",
  "Matière":"Subject",
  "Niveau":"Level",
  "Niv.":"Lvl",
  "Dernier test":"Last test",
  "Test":"Test",
  "7 derniers jours":"Last 7 days",
  "7 jours":"7 days",
  "Dictée":"Dictation",
  "Monstres en sieste (un test raté : les exercices les réveillent)":"Sleeping monsters (a lost test: practice wakes them up)",
  "{ok} / {n} exercices :":"{ok} / {n} practice tasks:",
  "{ok} / {n} exercice :":"{ok} / {n} practice task:",
  "Réveiller":"Wake up",
  "Tests quittés avant la fin (ils reprennent là où elle les a laissés)":"Tests left before the end (they resume where the child stopped)",
  "Suivi détaillé":"Detailed results",
  "Réglages de la dictée":"Dictation settings",
  "Envoyer des devoirs":"Send homework",
  "Voix":"Voices",
  "Quitter l'essai du premier lancement":"Leave the first-launch trial",
  "Matières":"Subjects",
  "Sauvegardes":"Backups",
  "Rejouer le premier lancement":"Replay the first launch",
  "CP":"Year 2",
  "CE1":"Year 3",
  "CE2":"Year 4",
  "débutant":"beginner",
  "avancé":"intermediate",
  "expert":"expert",
  "programme terminé":"programme complete",
  "niveau {L}":"level {L}",
  "{i} questions sur {n}":"{i} questions of {n}",
  "{i} question sur {n}":"{i} question of {n}",
  "{ok} justes":"{ok} right",
  "{ok} juste":"{ok} right",
  "commencé {when}":"started {when}",
  "quitté {k} fois":"left {k} times",
  "quitté 1 fois":"left once",
 },
 zh:{
  "La langue de l'app":"应用语言",
  "en préparation":"准备中",
  "Les textes pas encore traduits restent en français. Les langues de la dictée ne changent pas.":"尚未翻译的文字仍显示为法语。数字听写的语言不变。",
 }
};
window.tt=function(fr,v){const I=window.I18N,d=I&&I.lang!=='fr'?I[I.lang]:null,x=d&&d[fr];
 let s=typeof x==='string'&&x?x:String(fr).split('|')[0];
 if(v)s=s.replace(/\{(\w+)\}/g,(m,k)=>Object.prototype.hasOwnProperty.call(v,k)?String(v[k]):m);
 return s};
