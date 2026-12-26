// Ni publicité, ni objets payants (backlog BIZ-28, règle de Glums, 26 décembre 2026) : tout se gagne en jouant.
// Ce contrôle lit tout le code que l'app charge (src/, d'où index.html est fabriqué, et les fichiers .js à la racine) et échoue :
//  1. sur la moindre trace d'une régie publicitaire ou d'un traceur publicitaire, où que ce soit ;
//  2. sur une trace de paiement (Apple, Google, Stripe, PayPal, Payment Request) ailleurs que dans les fichiers réservés
//     aux parents : l'achat de l'app elle-même (BIZ-18, BIZ-21) ne se fera que dans l'Espace parents ou les comptes,
//     jamais sur un écran de l'enfant, et aucun objet, familier ou monnaie du jeu ne s'achète.
// Une nouvelle régie ou un nouveau moyen de paiement : ajoute son nom ci-dessous.
//   node tools/check-sans-pub.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const PUB = /adsbygoogle|googlesyndication|doubleclick\.net|googleadservices|admob|googletag|applovin|unityads|unity3d\.com\/ads|ironsource|chartboost|vungle|mopub|inmobi|appodeal|connect\.facebook\.net|fbq\(|tiktok\.com\/i18n\/pixel|interstitiel|interstitial|rewarded_?ad|banner_?ad/i;
const PAIEMENT = /PaymentRequest|js\.stripe\.com|\bStripe\(|checkout\.stripe|paypal|storekit|SKPayment|in_app_purchase|inAppPurchase|BillingClient|play\.google\.com\/billing|ApplePaySession|google\.payments|pay\.google\.com|revenuecat|Purchases\.configure/i;
// files where buying the app is allowed later, behind the parents' gate
const PARENTS = new Set(['comptes.js', 'src/js/20-espace-parents.js']);
const files = [
  ...readdirSync(resolve(root, 'src/js')).filter(f => f.endsWith('.js')).map(f => 'src/js/' + f),
  'src/index.html',
  ...readdirSync(root).filter(f => f.endsWith('.js')),
];
const bad = [];
for (const f of files) {
  const lines = readFileSync(resolve(root, f), 'utf8').split('\n');
  lines.forEach((l, i) => {
    const p = l.match(PUB), m = l.match(PAIEMENT);
    if (p) bad.push(`${f}:${i + 1} : publicité (« ${p[0]} »)`);
    if (m && !PARENTS.has(f)) bad.push(`${f}:${i + 1} : paiement hors de l'Espace parents (« ${m[0]} »)`);
  });
}
if (bad.length) {
  console.error("BIZ-28 : l'app n'a ni publicité ni objet payant (règle de Glums, 26/12/2026).\n" + bad.join('\n'));
  process.exit(1);
}
console.log(`Ni publicité ni paiement côté enfant : ${files.length} fichiers lus.`);
