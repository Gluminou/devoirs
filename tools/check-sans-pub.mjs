// Ni publicité, ni objets payants (backlog BIZ-28, règle de Glums, 26 décembre 2026) : tout se gagne en jouant.
// Ce contrôle lit tout le code que l'app charge (src/, d'où index.html est fabriqué, et les fichiers .js à la racine) et échoue :
//  1. sur la moindre trace d'une régie publicitaire ou d'un traceur publicitaire, où que ce soit ;
//  2. sur une trace de paiement (Apple, Google, Stripe, PayPal, Payment Request) ailleurs que dans les fichiers réservés
//     aux parents : l'achat de l'app elle-même (BIZ-18, BIZ-21) ne se fera que dans l'Espace parents ou les comptes,
//     jamais sur un écran de l'enfant, et aucun objet, familier ou monnaie du jeu ne s'achète.
//  3. (BIZ-18, règle de Glums du 26/12) sur un mot de vente de l'app (abonnement, essai gratuit, prix par mois, version
//     complète, restaurer ses achats) hors de ces mêmes fichiers : le prix et l'achat n'apparaissent que dans l'Espace
//     parents, derrière sa porte, jamais après une défaite, devant l'œuf, avec un compte à rebours ou un monstre triste.
//     Les euros des exercices de maths (monnaie) ne sont pas visés : seul le vocabulaire de la vente l'est.
// Une nouvelle régie, un nouveau moyen de paiement ou un nouveau mot de vente : ajoute-le ci-dessous.
//   node tools/check-sans-pub.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const PUB = /adsbygoogle|googlesyndication|doubleclick\.net|googleadservices|admob|googletag|applovin|unityads|unity3d\.com\/ads|ironsource|chartboost|vungle|mopub|inmobi|appodeal|connect\.facebook\.net|fbq\(|tiktok\.com\/i18n\/pixel|interstitiel|interstitial|rewarded_?ad|banner_?ad/i;
const PAIEMENT = /PaymentRequest|js\.stripe\.com|\bStripe\(|checkout\.stripe|paypal|storekit|SKPayment|in_app_purchase|inAppPurchase|BillingClient|play\.google\.com\/billing|ApplePaySession|google\.payments|pay\.google\.com|revenuecat|Purchases\.configure/i;
const VENTE = /abonn|s'abonner|essai gratuit|version complète|par mois|\/ ?mois\b|par an\b|per month|\/ ?month|per year|subscri|free trial|full version|unlock (all|everything)|restaurer (mes|les|vos) achats|restore purchases|acheter l'app|buy the app|achat intégré|in-app purchase/i;
// files where buying the app is allowed later, behind the parents' gate
const PARENTS = new Set(['comptes.js', 'src/js/20-espace-parents.js', 'src/js/47-offre-parents.js']);
// translation tables: they hold the parents' sentences too, checked where the French sentence is used
const TRAD = new Set(['i18n.js', 'pinyin.js']);
const files = [
  ...readdirSync(resolve(root, 'src/js')).filter(f => f.endsWith('.js')).map(f => 'src/js/' + f),
  'src/index.html',
  ...readdirSync(root).filter(f => f.endsWith('.js')),
];
const bad = [];
for (const f of files) {
  const lines = readFileSync(resolve(root, f), 'utf8').split('\n');
  lines.forEach((l, i) => {
    const p = l.match(PUB), m = l.match(PAIEMENT), v = l.match(VENTE);
    if (p) bad.push(`${f}:${i + 1} : publicité (« ${p[0]} »)`);
    if (m && !PARENTS.has(f)) bad.push(`${f}:${i + 1} : paiement hors de l'Espace parents (« ${m[0]} »)`);
    if (v && !PARENTS.has(f) && !TRAD.has(f)) bad.push(`${f}:${i + 1} : prix ou achat côté enfant, BIZ-18 (« ${v[0]} »)`);
  });
}
if (bad.length) {
  console.error("BIZ-28 et BIZ-18 : l'app n'a ni publicité ni objet payant, et le prix ne se montre que dans l'Espace parents (règles de Glums, 26/12/2026).\n" + bad.join('\n'));
  process.exit(1);
}
console.log(`Ni publicité, ni paiement, ni prix côté enfant : ${files.length} fichiers lus.`);
