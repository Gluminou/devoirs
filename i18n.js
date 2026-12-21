/* The app's texts in other languages (localisation, Glums 2026-12-21: English then Mandarin, one screen at a time).
   (tt, not t: the page uses t as a local name in hundreds of places.)

   The page is written in French. Every text shown or spoken goes through tt('…'), with the French text itself as the key:
     tt('Bonjour !')                        -> 'Hello!' in English
     tt('Bonjour {name} !',{name:esc(n)})   -> placeholders in braces, filled after the translation
   A text missing here shows in French, so a screen can be translated a little at a time.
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
 },
 zh:{
  "La langue de l'app":"应用语言",
  "en préparation":"准备中",
  "Les textes pas encore traduits restent en français. Les langues de la dictée ne changent pas.":"尚未翻译的文字仍显示为法语。数字听写的语言不变。",
 }
};
window.tt=function(fr,v){const I=window.I18N,d=I&&I.lang!=='fr'?I[I.lang]:null,x=d&&d[fr];
 let s=typeof x==='string'&&x?x:String(fr);
 if(v)s=s.replace(/\{(\w+)\}/g,(m,k)=>Object.prototype.hasOwnProperty.call(v,k)?String(v[k]):m);
 return s};
