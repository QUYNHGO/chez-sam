/**
 * CHEZ SAM – Backend Google Apps Script (Google Sheets + Gmail + Drive)
 *
 * Ce fichier ne contient AUCUN secret : le code manager est rangé dans les
 * « Propriétés du script » (créé automatiquement par la fonction installer).
 *
 * Première fois : exécuter la fonction « installer » depuis l’éditeur.
 * Ensuite : déployer en « Application Web » (Exécuter en tant que : Moi,
 * Accès : Tout le monde).
 */

var CONFIG = {
  EMAIL: 'Sarlquynh.go@gmail.com',
  TZ: 'Europe/Paris',
  NOM: 'CHEZ SAM',
  ADRESSE: '201 Boulevard Malesherbes, 75017 Paris',
  TEL: '01 71 60 65 08',
  DOSSIER_PDF: 'Chez Sam – Commandes (PDF)',
  DOSSIER_PHOTOS: 'Chez Sam – Photos des plats',
  JOURS_LISTE: 92,     // jours de commandes envoyés à l’Espace manager
  RETRAIT_DEBUT: 450,  // 7h30 (en minutes)
  RETRAIT_FIN: 885,    // 14h45
  RETRAIT_PAS: 15,
  DELAI_MIN: 10,       // minutes minimum avant le retrait (le site en propose 20)
  JOURS_MAX: 10        // on peut commander jusqu’à 10 jours à l’avance
};

var CATS = ['Formules bánh mì', 'Formules plat 1 (bò bún, riz ou salade)', 'Formules plat 2 (nouilles ou bánh cuốn)', 'Bánh mì', 'Plats', 'Entrées', 'Boissons', 'Desserts'];
var ONGLET = { CMD: 'Commandes', MENU: 'Menu', JOUR: 'Par jour', SAUV: 'Menu (sauvegarde)' };
var EN_TETES_CMD = ['Numéro', 'Jour', 'Heure', 'Créée le', 'Nom', 'Téléphone', 'Retrait', 'Articles', 'Total (€)', 'Statut', 'Détail (ne pas modifier)', 'Modifiée le'];
var FORMATS_CMD = ['@', '@', '@', '@', '@', '@', '@', '@', '0.00', '@', '@', '@'];
var EN_TETES_MENU = ['id', 'Catégorie', 'Nom', 'Prix (€)', 'Description', 'Photo', 'Épuisé', 'Groupe (bm/p1/p2)', 'Formule : plat (bm/p1/p2)', 'Formule : boisson', 'Formule : dessert', 'Supplément boisson en formule (€)'];
var STATUTS = { 'refusée': 'Refusée', 'en cours': 'En cours', 'terminée': 'Terminée' };
var JOURS_FR = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
var MOIS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

// Carte de départ : copiée telle quelle du site (tableau MENU de index.html).
var MENU_DEFAUT = [{"c":"Formules bánh mì","d":"","id":"m02","img":"","n":"Bánh mì + Dessert + Boisson 33 cl","off":false,"p":11.99,"g":"","f":{"m":"bm","b":true,"d":true},"fs":null},{"c":"Formules plat 1 (bò bún, riz ou salade)","d":"","id":"m06","img":"","n":"Bò bún/Riz ou Salade + Dessert + Boisson 33 cl","off":false,"p":14.99,"g":"","f":{"m":"p1","b":true,"d":true},"fs":null},{"c":"Formules plat 2 (nouilles ou bánh cuốn)","d":"","id":"m09","img":"","n":"Nouilles ou bánh cuon +Dessert + Boisson 33 cl","off":false,"p":13.99,"g":"","f":{"m":"p2","b":true,"d":true},"fs":null},{"c":"Bánh mì","d":"Baguette artisanale, bœuf sauté à la citronnelle, carottes râpées, concombre, coriandre fraîche, mayonnaise, Maggi.","id":"m10","img":"","n":"Bánh mì au bœuf","off":false,"p":6.99,"g":"bm","f":null,"fs":null},{"c":"Bánh mì","d":"Baguette artisanale, poulet sauté à la citronnelle, carottes râpées, concombre, coriandre fraîche, mayonnaise, Maggi.","id":"m11","img":"","n":"Bánh mì au poulet","off":false,"p":6.99,"g":"bm","f":null,"fs":null},{"c":"Bánh mì","d":"Baguette artisanale, porc sauce xá xíu, carottes râpées, concombre, coriandre fraîche, mayonnaise, Maggi.","id":"m12","img":"","n":"Bánh mì au porc xá xíu","off":false,"p":6.99,"g":"bm","f":null,"fs":null},{"c":"Bánh mì","d":"","id":"m13","img":"","n":"Bánh mì au tofu","off":true,"p":6.99,"g":"bm","f":null,"fs":null},{"c":"Plats","d":"Vermicelles de riz, bœuf sauté, carottes râpées, salade iceberg, 2 nems au poulet, menthe, pousses de soja, oignons frits, cacahuètes.","id":"m14","img":"","n":"Bò bún Bœuf","off":false,"p":10.99,"g":"p1","f":null,"fs":null},{"c":"Plats","d":"Vermicelles de riz, poulet sauté, carottes râpées, salade iceberg, 2 nems au poulet, menthe, pousses de soja, oignons frits, cacahuètes.","id":"m15","img":"","n":"Bò bún poulet","off":false,"p":10.99,"g":"p1","f":null,"fs":null},{"c":"Plats","d":"Riz, bœuf sauté aux oignons et à la citronnelle, haricots verts.","id":"m16","img":"","n":"Riz au bœuf","off":false,"p":10.99,"g":"p1","f":null,"fs":null},{"c":"Plats","d":"Riz, poulet à la citronnelle, haricots verts.","id":"m17","img":"","n":"Riz au poulet","off":false,"p":10.99,"g":"p1","f":null,"fs":null},{"c":"Plats","d":"Riz, porc haché sauté avec du tofu, sauce piquante au soja, ciboule.","id":"m18","img":"","n":"Riz au porc haché et au tofu","off":false,"p":10.99,"g":"p1","f":null,"fs":null},{"c":"Plats","d":"Riz, œufs, carottes, petits pois.","id":"m19","img":"","n":"Riz cantonais végétarien","off":false,"p":10.99,"g":"p1","f":null,"fs":null},{"c":"Plats","d":"Nouilles, soja, carottes, poireau, pousses de soja, oignons frits.","id":"m20","img":"","n":"Nouilles sautées aux légumes","off":false,"p":8.99,"g":"p2","f":null,"fs":null},{"c":"Plats","d":"Crêpes vietnamiennes cuites à la vapeur, farcies au porc et aux champignons noirs.","id":"m21","img":"","n":"Bánh cuốn – crêpes vietnamiennes","off":false,"p":8.99,"g":"p2","f":null,"fs":null},{"c":"Plats","d":"Salade mélangée, maïs, carottes, concombre, taboulé, tomates cerises, mozzarella, sauce à l’huile d’olive.","id":"m22","img":"","n":"Salade de mozzarella","off":false,"p":10.99,"g":"p1","f":null,"fs":null},{"c":"Plats","d":"Salade mélangée, maïs, carottes, concombre, taboulé, tomates cerises, poulet, sauce à l’huile d’olive.","id":"m23","img":"","n":"Salade de poulet","off":false,"p":10.99,"g":"p1","f":null,"fs":null},{"c":"Plats","d":"Salade mélangée, maïs, carottes, concombre, taboulé, tomates cerises, feta, sauce à l’huile d’olive.","id":"m24","img":"","n":"Salade de feta","off":false,"p":10.99,"g":"p1","f":null,"fs":null},{"c":"Entrées","d":"4 pièces","id":"m25","img":"","n":"Bouchées de crevettes","off":false,"p":3.9,"g":"","f":null,"fs":null},{"c":"Entrées","d":"Salade, vermicelles de riz, menthe, crevettes, pousses de soja, carottes râpées.","id":"m26","img":"","n":"1 rouleau de printemps","off":false,"p":3.9,"g":"","f":null,"fs":null},{"c":"Boissons","d":"50 cl","id":"m27","img":"","n":"Eau minérale","off":false,"p":2.5,"g":"","f":null,"fs":0},{"c":"Boissons","d":"50 cl","id":"m28","img":"","n":"Eau pétillante","off":false,"p":3,"g":"","f":null,"fs":0},{"c":"Boissons","d":"33 cl","id":"m29","img":"","n":"Red Bull","off":false,"p":4.5,"g":"","f":null,"fs":1},{"c":"Boissons","d":"50 cl","id":"m30","img":"","n":"Monster","off":false,"p":4.5,"g":"","f":null,"fs":1},{"c":"Boissons","d":"33 cl","id":"m31","img":"","n":"Coca-Cola","off":false,"p":3,"g":"","f":null,"fs":0},{"c":"Boissons","d":"33 cl","id":"m32","img":"","n":"Fanta","off":false,"p":3,"g":"","f":null,"fs":0},{"c":"Boissons","d":"50 cl","id":"m33","img":"","n":"Coca-Cola","off":false,"p":4.5,"g":"","f":null,"fs":null},{"c":"Boissons","d":"33 cl","id":"m34","img":"","n":"Lipton Ice Tea pêche","off":false,"p":3,"g":"","f":null,"fs":0},{"c":"Boissons","d":"33 cl","id":"m35","img":"","n":"Lipton Ice Tea pastèque","off":false,"p":3,"g":"","f":null,"fs":0},{"c":"Boissons","d":"33 cl","id":"m36","img":"","n":"7UP mojito","off":false,"p":3,"g":"","f":null,"fs":0},{"c":"Boissons","d":"33 cl","id":"m37","img":"","n":"Coca-Cola zéro sucres","off":false,"p":3,"g":"","f":null,"fs":0},{"c":"Boissons","d":"33 cl","id":"m38","img":"","n":"Coca-Cola zéro sucres sans caféine","off":false,"p":3,"g":"","f":null,"fs":0},{"c":"Boissons","d":"33 cl","id":"m39","img":"","n":"Orangina","off":false,"p":3,"g":"","f":null,"fs":0},{"c":"Boissons","d":"33 cl","id":"m40","img":"","n":"Schweppes","off":false,"p":3,"g":"","f":null,"fs":0},{"c":"Boissons","d":"50 cl","id":"m41","img":"","n":"Aloe vera","off":false,"p":4.5,"g":"","f":null,"fs":null},{"c":"Boissons","d":"25 cl","id":"m42","img":"","n":"Jus (mangue, pomme-kiwi, abricot ou orange)","off":false,"p":5.5,"g":"","f":null,"fs":2},{"c":"Boissons","d":"33 cl","id":"m43","img":"","n":"Coca-Cola zéro, bouteille","off":false,"p":4.5,"g":"","f":null,"fs":null},{"c":"Desserts","d":"Lait de coco, tapioca, banane fraîche, cacahuètes.","id":"m44","img":"","n":"Chè chuối","off":false,"p":6.5,"g":"","f":null,"fs":null},{"c":"Desserts","d":"Lait de coco, tapioca, mangue fraîche, cacahuètes.","id":"m45","img":"","n":"Chè xoài","off":false,"p":6.5,"g":"","f":null,"fs":null},{"c":"Desserts","d":"2 pièces","id":"m46","img":"","n":"Perles de coco","off":false,"p":5.9,"g":"","f":null,"fs":null},{"c":"Desserts","d":"Crème liquide entière, mascarpone, boudoirs, café, cacao non sucré.","id":"m47","img":"","n":"Tiramisu","off":false,"p":6.5,"g":"","f":null,"fs":null},{"c":"Desserts","d":"Ananas, pomme, mangue, raisin.","id":"m48","img":"","n":"Salade de fruits","off":false,"p":6.5,"g":"","f":null,"fs":null},{"c":"Desserts","d":"","id":"m49","img":"","n":"Cookie nature aux pépites de chocolat","off":false,"p":5.9,"g":"","f":null,"fs":null},{"c":"Desserts","d":"","id":"m50","img":"","n":"Cookie cacao aux pépites de chocolat","off":false,"p":5.9,"g":"","f":null,"fs":null},{"c":"Desserts","d":"Avec un cœur au chocolat.","id":"m51","img":"","n":"Muffin nature aux pépites de chocolat","off":false,"p":5.9,"g":"","f":null,"fs":null},{"c":"Desserts","d":"Avec un cœur au chocolat.","id":"m52","img":"","n":"Muffin cacao-noisette","off":false,"p":5.9,"g":"","f":null,"fs":null},{"c":"Desserts","d":"Fromage blanc, coulis de fruits rouges, framboises surgelées.","id":"m53","img":"","n":"Fromage blanc à la framboise","off":false,"p":5.9,"g":"","f":null,"fs":null},{"c":"Desserts","d":"Fromage blanc, coulis sucré à la mangue, mangue fraîche, graines de chia.","id":"m54","img":"","n":"Fromage blanc à la mangue","off":false,"p":5.9,"g":"","f":null,"fs":null},{"c":"Desserts","d":"Fromage blanc, miel, graines de chia.","id":"m55","img":"","n":"Fromage blanc, graines de chia et miel","off":false,"p":5.9,"g":"","f":null,"fs":null}];

/* ======================= Points d’entrée web ======================= */

function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) || 'menu';
    if (action === 'menu') return repondre({ ok: true, menu: lireMenu(), cats: CATS });
    return repondre({ ok: false, erreur: 'Action inconnue.' });
  } catch (err) {
    return repondre({ ok: false, erreur: messageErreur(err) });
  }
}

// Le site envoie ses requêtes en text/plain (pas de « preflight » CORS).
function doPost(e) {
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    switch (d.action) {
      case 'commande':
        return repondre(creerCommande(d));
      case 'connexion':
        verifierJeton(d.jeton);
        return repondre({ ok: true });
      case 'commandes':
        verifierJeton(d.jeton);
        return repondre({ ok: true, commandes: listerCommandes(d.jours) });
      case 'statut':
        verifierJeton(d.jeton);
        return repondre(changerStatut(d.num, d.statut));
      case 'menu':
        verifierJeton(d.jeton);
        return repondre({ ok: true, menu: enregistrerMenu(d.items) });
      case 'photo':
        verifierJeton(d.jeton);
        return repondre(enregistrerPhoto(d));
      case 'changer_code':
        verifierJeton(d.jeton);
        return repondre(changerCode(d.nouveau));
      default:
        return repondre({ ok: false, erreur: 'Action inconnue.' });
    }
  } catch (err) {
    return repondre({ ok: false, erreur: messageErreur(err), code: (err && err.code) || '' });
  }
}

function repondre(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function Erreur(msg, code) {
  var e = new Error(msg);
  e.code = code || 'invalide';
  e.publique = true;
  return e;
}

function messageErreur(err) {
  if (err && err.publique) return err.message;
  console.error(err && err.stack ? err.stack : err);
  return 'Erreur du serveur. Réessayez ou appelez le ' + CONFIG.TEL + '.';
}

/* ======================= Code manager (jeton) ======================= */

function verifierJeton(j) {
  var attendu = PropertiesService.getScriptProperties().getProperty('JETON_MANAGER');
  if (!attendu) throw Erreur('Le code manager n’est pas encore créé (lancez « installer »).', 'jeton');
  if (typeof j !== 'string' || !egalSur(normaliserJeton(j), attendu)) {
    Utilities.sleep(800); // ralentit les essais au hasard
    throw Erreur('Code manager incorrect.', 'jeton');
  }
}

function normaliserJeton(j) {
  return String(j).toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function egalSur(a, b) {
  if (a.length !== b.length) return false;
  var r = 0;
  for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

function genererJeton() {
  var alpha = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 signes, sans 0/O ni 1/I
  var octets = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid() + Date.now());
  var s = '';
  for (var i = 0; i < 16; i++) s += alpha.charAt((octets[i] + 256) % 32);
  return s;
}

// Les codes de 16 signes créés automatiquement s'affichent par groupes de 4 ;
// un code choisi par le manager s'affiche tel quel (en majuscules).
function jetonLisible(j) {
  j = String(j || '');
  return j.length === 16 ? j.match(/.{4}/g).join('-') : j;
}

// Changement du code manager depuis l'Espace manager (le jeton actuel est déjà vérifié).
// Le code n'est jamais écrit dans un fichier ni dans un journal.
function changerCode(nouveau) {
  var brut = String(nouveau === null || nouveau === undefined ? '' : nouveau).trim();
  if (/[^A-Za-z0-9 \-]/.test(brut)) throw Erreur('Utilisez seulement des lettres sans accent et des chiffres.');
  var code = normaliserJeton(brut);
  if (code.length < 8) throw Erreur('Le nouveau code doit faire au moins 8 caractères.');
  if (code.length > 40) throw Erreur('Le nouveau code est trop long (40 caractères maximum).');
  if (!/[A-Z]/.test(code) || !/[0-9]/.test(code)) throw Erreur('Le nouveau code doit contenir au moins une lettre et un chiffre.');
  var verrou = LockService.getScriptLock();
  verrou.waitLock(20000);
  try {
    PropertiesService.getScriptProperties().setProperty('JETON_MANAGER', code);
  } finally {
    verrou.releaseLock();
  }
  return { ok: true };
}

/* ======================= Commandes ======================= */

function creerCommande(d) {
  if (d.site) throw Erreur('Commande refusée.'); // champ piège invisible (anti-robots)
  var nom = texte(d.name, 60);
  var tel = String(d.tel || '').trim();
  var chiffres = tel.replace(/\D/g, '');
  if (!nom) throw Erreur('Indiquez votre nom.');
  if (!/^[0-9+ .()\-]{9,25}$/.test(tel) || chiffres.length < 9 || chiffres.length > 15) throw Erreur('Indiquez un téléphone valide.');
  var retrait = verifierCreneau(d.slotDate, d.slotTime);
  var lignes = calculerLignes(d.items);
  var total = arrondi(lignes.reduce(function (s, l) { return s + l.p * l.q; }, 0));

  var cache = CacheService.getScriptCache();
  var cleTel = 'tel_' + chiffres;
  if (cache.get(cleTel)) throw Erreur('Une commande vient d’être envoyée avec ce numéro. Patientez une minute.');

  var verrou = LockService.getScriptLock();
  verrou.waitLock(20000);
  var c;
  try {
    var maintenant = new Date();
    var jour = fmt(maintenant, 'yyyy-MM-dd');
    var heure = fmt(maintenant, 'HH:mm');
    var num = prochainNumero(jour);
    c = {
      num: num,
      placed: fmt(maintenant, 'dd/MM/yyyy') + ' à ' + heure,
      created: maintenant.toISOString(),
      name: nom,
      tel: tel,
      slot: retrait.label,
      total: total,
      status: 'en cours',
      items: lignes
    };
    var articles = lignes.map(function (l) { return l.q + ' × ' + l.n; }).join('\n');
    ajouterLigne(feuille(ONGLET.CMD),
      [num, jour, heure, c.created, sur(nom), sur(tel), retrait.label, sur(articles), total, 'En cours', JSON.stringify(lignes), ''],
      FORMATS_CMD);
    SpreadsheetApp.flush();
  } finally {
    verrou.releaseLock();
  }
  cache.put(cleTel, '1', 30);

  try { envoyerEmail(c); } catch (err) { console.error('E-mail non envoyé : ' + err); } // la commande reste enregistrée
  c.ok = true;
  return c;
}

function verifierCreneau(date, heure) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !/^\d{2}:\d{2}$/.test(heure || '')) throw Erreur('Choisissez une heure de retrait.');
  var p = date.split('-').map(Number), h = heure.split(':').map(Number), min = h[0] * 60 + h[1];
  var dt = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
  if (dt.getUTCFullYear() !== p[0] || dt.getUTCMonth() !== p[1] - 1 || dt.getUTCDate() !== p[2]) throw Erreur('Date de retrait invalide.');
  var w = dt.getUTCDay();
  if (w < 1 || w > 5) throw Erreur('Le restaurant est ouvert du lundi au vendredi.');
  if (min < CONFIG.RETRAIT_DEBUT || min > CONFIG.RETRAIT_FIN || (min - CONFIG.RETRAIT_DEBUT) % CONFIG.RETRAIT_PAS !== 0) {
    throw Erreur('Les retraits se font de 7h30 à 14h45, toutes les 15 minutes.');
  }
  var maintenant = Date.now();
  var mini = fmt(new Date(maintenant + CONFIG.DELAI_MIN * 60000), "yyyy-MM-dd'T'HH:mm");
  var maxi = fmt(new Date(maintenant + CONFIG.JOURS_MAX * 86400000), 'yyyy-MM-dd');
  if (date + 'T' + heure < mini) throw Erreur('Ce créneau est déjà passé. Choisissez une heure plus tardive.');
  if (date > maxi) throw Erreur('Ce créneau est trop éloigné.');
  return { label: JOURS_FR[w] + ' ' + p[2] + ' ' + MOIS_FR[p[1] - 1] + ' à ' + heure, date: date, heure: heure };
}

// Recalcule chaque ligne à partir de l’onglet Menu : le prix envoyé par le navigateur n’est jamais utilisé.
function calculerLignes(items) {
  if (!Array.isArray(items) || !items.length) throw Erreur('Votre panier est vide.');
  if (items.length > 40) throw Erreur('Trop de lignes dans la commande.');
  var menu = lireMenu(), parId = {};
  menu.forEach(function (m) { parId[m.id] = m; });
  var nb = 0;
  return items.map(function (it) {
    var m = parId[it && it.id];
    if (!m) throw Erreur('Un article n’est plus sur la carte. Rechargez la page.');
    if (m.off) throw Erreur('« ' + m.n + ' » est épuisé. Retirez-le de votre panier.');
    var q = Math.floor(Number(it.q));
    if (!(q >= 1 && q <= 20)) throw Erreur('Quantité invalide pour « ' + m.n + ' ».');
    nb += q;
    if (nb > 60) throw Erreur('Pour plus de 60 articles, appelez le ' + CONFIG.TEL + '.');
    var p = Number(m.p) || 0, opts = [];
    if (estFormule(m)) {
      var c = it.c || {};
      var choisir = function (cle, liste, nomDe, supDe, libelle) {
        if (!liste.length) return;
        var x = liste.filter(function (y) { return y.id === c[cle]; })[0];
        if (!x) throw Erreur('Choisissez ' + libelle + ' pour « ' + m.n + ' ».');
        opts.push(nomDe(x));
        p += supDe(x);
      };
      var zero = function () { return 0; };
      if (m.f.m) choisir('m', menu.filter(function (x) { return x.g === m.f.m && !x.off; }), function (x) { return x.n; }, zero, 'votre plat');
      if (m.f.b) choisir('b', menu.filter(function (x) { return x.c === 'Boissons' && x.fs !== null && !x.off; }),
        function (x) { return x.n + (x.d ? ' ' + x.d : ''); }, function (x) { return Number(x.fs) || 0; }, 'votre boisson');
      if (m.f.d) choisir('d', menu.filter(function (x) { return x.c === 'Desserts' && !x.off; }), function (x) { return x.n; }, zero, 'votre dessert');
    }
    return { n: m.n + (opts.length ? ' (' + opts.join(', ') + ')' : ''), q: q, p: arrondi(p) };
  });
}

function estFormule(m) {
  return !!(m.f && (m.f.m || m.f.b || m.f.d));
}

// Numéro QG-AAAAMMJJ-NNNN, qui repart à 0001 chaque jour. À appeler sous verrou.
function prochainNumero(jour) {
  var props = PropertiesService.getScriptProperties();
  var j = jour.replace(/-/g, '');
  var v = (props.getProperty('COMPTEUR') || '').split(':');
  var n = v[0] === j ? (parseInt(v[1], 10) || 0) + 1 : 1;
  props.setProperty('COMPTEUR', j + ':' + n);
  return 'QG-' + j + '-' + ('000' + n).slice(-4);
}

function listerCommandes(jours) {
  var n = Math.min(Math.max(parseInt(jours, 10) || CONFIG.JOURS_LISTE, 1), 3660);
  var limite = fmt(new Date(Date.now() - n * 86400000), 'yyyy-MM-dd');
  return lignesCommandes().filter(function (r) { return txtJour(r[1]) >= limite; }).map(ligneVersCommande);
}

function lignesCommandes() {
  var v = feuille(ONGLET.CMD).getDataRange().getValues();
  v.shift();
  return v.filter(function (r) { return String(r[0]).trim(); });
}

function ligneVersCommande(r) {
  var jour = txtJour(r[1]), heure = txtHeure(r[2]), items;
  try { items = JSON.parse(r[10]); } catch (e) { items = null; }
  if (!Array.isArray(items)) {
    items = String(r[7] || '').split('\n').filter(String).map(function (l) {
      var m = l.match(/^(\d+)\s*×\s*(.*)$/);
      return m ? { n: m[2], q: Number(m[1]), p: 0 } : { n: l, q: 1, p: 0 };
    });
  }
  var p = jour.split('-');
  return {
    num: String(r[0]),
    placed: (p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : jour) + ' à ' + heure,
    created: String(r[3] || '') || (jour + 'T' + heure + ':00'),
    name: String(r[4]),
    tel: String(r[5]),
    slot: String(r[6]),
    total: Number(r[8]) || 0,
    status: statutCle(r[9]),
    items: items
  };
}

function statutCle(s) {
  var k = String(s || '').trim().toLowerCase();
  return k === 'terminée' || k === 'terminee' ? 'terminée' : (k === 'refusée' || k === 'refusee' ? 'refusée' : 'en cours');
}

function changerStatut(num, statut) {
  var k = String(statut || '').toLowerCase();
  if (!STATUTS[k]) throw Erreur('Statut inconnu.');
  num = String(num || '');
  if (!/^QG-\d{8}-\d{4}$/.test(num)) throw Erreur('Numéro de commande invalide.');
  var sh = feuille(ONGLET.CMD);
  var cellule = sh.getRange('A:A').createTextFinder(num).matchEntireCell(true).findNext();
  if (!cellule) throw Erreur('Commande introuvable.');
  sh.getRange(cellule.getRow(), 10).setValue(STATUTS[k]);
  sh.getRange(cellule.getRow(), 12).setValue(fmt(new Date(), 'dd/MM/yyyy HH:mm'));
  return { ok: true, num: num, status: k };
}

/* ======================= E-mail ======================= */

function envoyerEmail(c) {
  var lienFeuille = SpreadsheetApp.openById(idFeuille()).getUrl();
  var lignes = c.items.map(function (l) { return l.q + ' × ' + l.n + ' — ' + eur(l.p * l.q); });
  var corps = 'Nouvelle commande ' + c.num + '\n\n' +
    'Commandée le ' + c.placed + '\n' +
    'Retrait : ' + c.slot + '\n' +
    'Client : ' + c.name + ' – ' + c.tel + '\n\n' +
    lignes.join('\n') + '\n\n' +
    'Total : ' + eur(c.total) + ' (paiement sur place)\n\n' +
    'Toutes les commandes : ' + lienFeuille;
  var html = '<div style="font-family:Arial,sans-serif;font-size:15px;color:#14213d">' +
    '<h2 style="color:#2e9e4f;margin:0 0 8px">Nouvelle commande ' + h(c.num) + '</h2>' +
    '<p style="margin:4px 0">Commandée le <b>' + h(c.placed) + '</b></p>' +
    '<p style="margin:4px 0">Retrait : <b>' + h(c.slot) + '</b></p>' +
    '<p style="margin:4px 0">Client : <b>' + h(c.name) + '</b> – <a href="tel:' + h(c.tel.replace(/[^0-9+]/g, '')) + '">' + h(c.tel) + '</a></p>' +
    '<table style="border-collapse:collapse;margin:12px 0">' +
    c.items.map(function (l) {
      return '<tr><td style="padding:4px 10px 4px 0">' + l.q + ' ×</td><td style="padding:4px 10px">' + h(l.n) + '</td><td style="padding:4px 0;text-align:right">' + eur(l.p * l.q) + '</td></tr>';
    }).join('') +
    '<tr><td></td><td style="padding:8px 10px;border-top:1px solid #ccc"><b>Total (paiement sur place)</b></td><td style="padding:8px 0;border-top:1px solid #ccc;text-align:right"><b>' + eur(c.total) + '</b></td></tr></table>' +
    '<p><a href="' + lienFeuille + '">Ouvrir la feuille des commandes</a></p></div>';
  MailApp.sendEmail({
    to: CONFIG.EMAIL,
    subject: 'Commande ' + c.num + ' – retrait ' + c.slot,
    body: corps,
    htmlBody: html,
    name: 'Site Chez Sam'
  });
}

/* ======================= Menu ======================= */

function lireMenu() {
  var cache = CacheService.getScriptCache();
  var enCache = cache.get('menu');
  if (enCache) return JSON.parse(enCache);
  var v = feuille(ONGLET.MENU).getDataRange().getValues();
  v.shift();
  var menu = v.filter(function (r) { return String(r[0]).trim() && String(r[2]).trim(); }).map(ligneVersArticle);
  try { cache.put('menu', JSON.stringify(menu), 120); } catch (e) { /* menu trop gros pour le cache */ }
  return menu;
}

function ligneVersArticle(r) {
  var plat = String(r[8] || '').trim(), b = vrai(r[9]), d = vrai(r[10]);
  var fs = r[11];
  fs = (fs === '' || fs === null) ? null : Number(fs);
  if (fs !== null && isNaN(fs)) fs = null;
  return {
    id: String(r[0]).trim(),
    c: nfc(String(r[1] || '').trim()) || CATS[0],
    n: nfc(String(r[2]).trim()),
    p: arrondi(Number(r[3]) || 0),
    d: nfc(String(r[4] || '').trim()),
    img: String(r[5] || '').trim(),
    off: vrai(r[6]),
    g: String(r[7] || '').trim(),
    f: (plat || b || d) ? { m: plat, b: b, d: d } : null,
    fs: fs
  };
}

function articleVersLigne(m) {
  return [m.id, m.c, m.n, m.p, m.d || '', m.img || '', !!m.off, m.g || '',
    m.f ? (m.f.m || '') : '', m.f ? !!m.f.b : false, m.f ? !!m.f.d : false,
    (m.fs === null || m.fs === undefined || m.fs === '') ? '' : m.fs];
}

function enregistrerMenu(items) {
  if (!Array.isArray(items) || !items.length) throw Erreur('La carte est vide.');
  if (items.length > 300) throw Erreur('Trop de plats.');
  var vus = {}, groupes = ['bm', 'p1', 'p2'];
  var propres = items.map(function (m) {
    var id = String((m && m.id) || '').trim().slice(0, 40);
    if (!/^[A-Za-z0-9_-]+$/.test(id) || vus[id]) throw Erreur('Identifiant de plat invalide ou en double : ' + id);
    vus[id] = true;
    var n = texte(m.n, 120);
    if (!n) throw Erreur('Un plat n’a pas de nom.');
    var p = Number(m.p);
    if (!(p >= 0 && p < 1000)) throw Erreur('Prix invalide pour « ' + n + ' ».');
    var f = (m.f && (m.f.m || m.f.b || m.f.d)) ? { m: groupes.indexOf(m.f.m) >= 0 ? m.f.m : '', b: !!m.f.b, d: !!m.f.d } : null;
    var fs = (m.fs === '' || m.fs === null || m.fs === undefined) ? null : Number(m.fs);
    if (fs !== null && !(fs >= 0 && fs < 100)) fs = null;
    var img = texte(m.img, 400);
    if (img && !/^https:\/\/[^\s"'<>]+$/.test(img) && !/^[A-Za-z0-9_\/-]+\.(jpe?g|png|webp)$/i.test(img)) img = '';
    return {
      id: id, c: CATS.indexOf(m.c) >= 0 ? m.c : CATS[0], n: n, p: arrondi(p), d: texte(m.d, 300),
      img: img, off: !!m.off, g: groupes.indexOf(m.g) >= 0 ? m.g : '', f: f, fs: fs
    };
  });
  var verrou = LockService.getScriptLock();
  verrou.waitLock(20000);
  try {
    var ss = SpreadsheetApp.openById(idFeuille());
    var sm = ss.getSheetByName(ONGLET.MENU);
    // Copie de sécurité de la carte actuelle avant de la remplacer.
    var ancien = sm.getDataRange().getValues();
    var sauv = ss.getSheetByName(ONGLET.SAUV) || ss.insertSheet(ONGLET.SAUV);
    sauv.clear();
    sauv.getRange(1, 1, ancien.length, ancien[0].length).setValues(ancien);
    sauv.getRange(1, 14).setValue('Copie faite le ' + fmt(new Date(), 'dd/MM/yyyy HH:mm'));
    ecrireMenu(sm, propres);
  } finally {
    verrou.releaseLock();
  }
  CacheService.getScriptCache().remove('menu');
  return lireMenu();
}

function ecrireMenu(sm, items) {
  var n = EN_TETES_MENU.length;
  if (sm.getMaxRows() > 1) sm.getRange(2, 1, sm.getMaxRows() - 1, n).clearContent().clearDataValidations();
  if (sm.getMaxRows() < items.length + 1) sm.insertRowsAfter(sm.getMaxRows(), items.length + 1 - sm.getMaxRows());
  var rg = sm.getRange(2, 1, items.length, n);
  rg.setNumberFormats(items.map(function () { return ['@', '@', '@', '0.00', '@', '@', 'General', '@', '@', 'General', 'General', '0.00']; }));
  // Les cases à cocher d'abord : insertCheckboxes() remet toutes les cases à « non ».
  [7, 10, 11].forEach(function (col) { sm.getRange(2, col, items.length, 1).insertCheckboxes(); });
  rg.setValues(items.map(articleVersLigne));
}

// À lancer une seule fois si l'onglet Menu doit être remis à la carte d'origine du site
// (une copie de l'ancienne carte est gardée dans l'onglet « Menu (sauvegarde) »).
function reinitialiserMenuSite() {
  enregistrerMenu(MENU_DEFAUT);
  Logger.log('Onglet Menu remis à la carte du site (' + MENU_DEFAUT.length + ' articles).');
}

/* ======================= Photos (dossier Google Drive public) ======================= */

function enregistrerPhoto(d) {
  var types = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
  if (!types[d.type]) throw Erreur('Format de photo non accepté (JPEG, PNG ou WebP).');
  if (typeof d.data !== 'string' || d.data.length > 8 * 1024 * 1024) throw Erreur('Photo trop lourde (8 Mo maximum).');
  var nom = 'plat-' + fmt(new Date(), 'yyyyMMdd-HHmmss') + '.' + types[d.type];
  var fichier = dossierPhotos().createFile(Utilities.newBlob(Utilities.base64Decode(d.data), d.type, nom));
  fichier.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { ok: true, url: 'https://drive.google.com/thumbnail?id=' + fichier.getId() + '&sz=w1200' };
}

function dossierPhotos() {
  return dossierRacine('DOSSIER_PHOTOS_ID', CONFIG.DOSSIER_PHOTOS);
}

/* ======================= PDF quotidien dans Drive ======================= */

// Lancée chaque nuit par le déclencheur : PDF des commandes de la veille.
function pdfVeille() {
  genererPdf(fmt(new Date(Date.now() - 86400000), 'yyyy-MM-dd'));
}

// À lancer à la main pour tester : PDF des commandes d’aujourd’hui.
function pdfAujourdhui() {
  var f = genererPdf(fmt(new Date(), 'yyyy-MM-dd'));
  var msg = f ? 'PDF créé : ' + f.getUrl() : 'Aucune commande aujourd’hui : pas de PDF.';
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) { /* lancé depuis l’éditeur */ }
}

function genererPdf(jour) {
  var R = lignesCommandes().filter(function (r) { return txtJour(r[1]) === jour; }).map(ligneVersCommande)
    .sort(function (a, b) { return a.created > b.created ? 1 : -1; });
  if (!R.length) return null;
  var p = jour.split('-');
  var dateFr = p[2] + '/' + p[1] + '/' + p[0];
  var valides = R.filter(function (o) { return o.status !== 'refusée'; });
  var totalJour = arrondi(valides.reduce(function (s, o) { return s + o.total; }, 0));
  var td = 'style="border:1px solid #ccc;padding:4px 6px;vertical-align:top"';
  var html = '<html><head><meta charset="utf-8"><style>@page{size:A4 landscape;margin:12mm}body{font-family:Arial,sans-serif;font-size:10px;color:#14213d}h1{font-size:18px;color:#2e9e4f;margin:0}table{border-collapse:collapse;width:100%;margin-top:10px}th{background:#2e9e4f;color:#fff;text-align:left;padding:5px 6px}</style></head><body>' +
    '<h1>' + CONFIG.NOM + ' – Commandes du ' + dateFr + '</h1>' +
    '<p>' + CONFIG.ADRESSE + ' · ' + R.length + ' commande(s) · ' + valides.length + ' hors refusées · Total hors refusées : ' + eur(totalJour) + '</p>' +
    '<table><tr><th>N° commande</th><th>Commandée à</th><th>Nom</th><th>Téléphone</th><th>Retrait</th><th>Articles</th><th>Total</th><th>Statut</th></tr>' +
    R.map(function (o) {
      return '<tr><td ' + td + '>' + h(o.num) + '</td><td ' + td + '>' + h(o.placed.split(' à ')[1] || '') + '</td><td ' + td + '>' + h(o.name) +
        '</td><td ' + td + '>' + h(o.tel) + '</td><td ' + td + '>' + h(o.slot) + '</td><td ' + td + '>' +
        o.items.map(function (i) { return i.q + ' × ' + h(i.n); }).join('<br>') + '</td><td ' + td + '>' + eur(o.total) +
        '</td><td ' + td + '>' + h(STATUTS[o.status]) + '</td></tr>';
    }).join('') + '</table></body></html>';
  var nom = 'commandes-chez-sam-' + jour + '.pdf';
  var pdf = Utilities.newBlob(html, 'text/html', 'commandes.html').getAs('application/pdf').setName(nom);
  var dossier = sousDossier(sousDossier(sousDossier(dossierRacine('DOSSIER_PDF_ID', CONFIG.DOSSIER_PDF), p[0]), p[1] + ' - ' + MOIS_FR[Number(p[1]) - 1]), p[2]);
  var anciens = dossier.getFilesByName(nom);
  while (anciens.hasNext()) anciens.next().setTrashed(true); // remplace le PDF s’il existait déjà
  return dossier.createFile(pdf);
}

function dossierRacine(cle, nom) {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty(cle);
  if (id) {
    try {
      var f = DriveApp.getFolderById(id);
      if (!f.isTrashed()) return f;
    } catch (e) { /* dossier supprimé : on le recrée */ }
  }
  var dossier = DriveApp.createFolder(nom);
  props.setProperty(cle, dossier.getId());
  return dossier;
}

function sousDossier(parent, nom) {
  var it = parent.getFoldersByName(nom);
  return it.hasNext() ? it.next() : parent.createFolder(nom);
}

/* ======================= Installation ======================= */

function installer() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Ouvrez ce script depuis la feuille Google Sheets (Extensions > Apps Script).');
  var props = PropertiesService.getScriptProperties();
  props.setProperty('SHEET_ID', ss.getId());
  ss.setSpreadsheetTimeZone(CONFIG.TZ);
  ss.setSpreadsheetLocale('fr_FR');

  // Onglet Commandes : une ligne par commande, de la plus ancienne à la plus récente.
  var sc = ss.getSheetByName(ONGLET.CMD) || ss.insertSheet(ONGLET.CMD, 0);
  sc.getRange(1, 1, 1, EN_TETES_CMD.length).setValues([EN_TETES_CMD]).setFontWeight('bold').setBackground('#2e9e4f').setFontColor('#ffffff');
  sc.setFrozenRows(1);
  var max = sc.getMaxRows();
  FORMATS_CMD.forEach(function (f, i) { sc.getRange(2, i + 1, max - 1, 1).setNumberFormat(f); });
  sc.getRange(2, 10, max - 1, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['En cours', 'Terminée', 'Refusée'], true).build());
  sc.getRange(2, 8, max - 1, 1).setWrap(true);
  [150, 95, 60, 70, 140, 120, 190, 320, 80, 95, 60, 120].forEach(function (w, i) { sc.setColumnWidth(i + 1, w); });
  sc.hideColumns(4);
  sc.hideColumns(11);
  if (!sc.getFilter()) sc.getRange(1, 1, max, EN_TETES_CMD.length).createFilter();

  // Onglet Menu : la carte, lue par le site et utilisée pour recalculer les totaux.
  var sm = ss.getSheetByName(ONGLET.MENU) || ss.insertSheet(ONGLET.MENU, 1);
  sm.getRange(1, 1, 1, EN_TETES_MENU.length).setValues([EN_TETES_MENU]).setFontWeight('bold').setBackground('#2e9e4f').setFontColor('#ffffff');
  sm.setFrozenRows(1);
  if (sm.getLastRow() < 2) ecrireMenu(sm, MENU_DEFAUT);
  sm.autoResizeColumns(1, EN_TETES_MENU.length);

  // Onglet Par jour : classement par date (nombre de commandes et total, hors refusées).
  var sj = ss.getSheetByName(ONGLET.JOUR) || ss.insertSheet(ONGLET.JOUR, 2);
  sj.clear();
  sj.getRange('A1').setFormula('=IFERROR(QUERY(Commandes!A2:J, "select B, count(A), sum(I) where A is not null and J <> \'Refusée\' group by B order by B desc label B \'Jour\', count(A) \'Commandes\', sum(I) \'Total (€)\'", 0), "Aucune commande pour le moment")');
  sj.getRange('C:C').setNumberFormat('0.00 €');
  sj.setColumnWidths(1, 3, 130);

  // Supprime la feuille vide créée par défaut.
  ss.getSheets().forEach(function (s) {
    if ([ONGLET.CMD, ONGLET.MENU, ONGLET.JOUR, ONGLET.SAUV].indexOf(s.getName()) < 0 && s.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(s);
  });

  // Code manager (créé une seule fois).
  if (!props.getProperty('JETON_MANAGER')) props.setProperty('JETON_MANAGER', genererJeton());

  // Déclencheur quotidien : PDF de la veille, entre 1 h et 2 h du matin.
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'pdfVeille') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('pdfVeille').timeBased().everyDays(1).atHour(1).inTimezone(CONFIG.TZ).create();

  // Crée les dossiers Drive dès maintenant.
  dossierRacine('DOSSIER_PDF_ID', CONFIG.DOSSIER_PDF);
  dossierPhotos();
  CacheService.getScriptCache().remove('menu');

  Logger.log('Installation terminée. Pour voir le code manager : menu « Chez Sam » de la feuille > Afficher le code manager.');
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Chez Sam')
    .addItem('Afficher le code manager', 'afficherCodeManager')
    .addItem('Créer un nouveau code manager', 'nouveauCodeManager')
    .addItem('Créer le PDF d’aujourd’hui', 'pdfAujourdhui')
    .addToUi();
}

function afficherCodeManager() {
  var j = PropertiesService.getScriptProperties().getProperty('JETON_MANAGER');
  var msg = j ? 'Code manager : ' + jetonLisible(j) + '\n\nÀ saisir une fois dans l’Espace manager du site. Ne le partagez pas.' : 'Pas encore de code : lancez « installer ».';
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) { Logger.log(msg); }
}

function nouveauCodeManager() {
  PropertiesService.getScriptProperties().setProperty('JETON_MANAGER', genererJeton());
  afficherCodeManager();
}

/* ======================= Petits outils ======================= */

function idFeuille() {
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) throw new Error('Lancez d’abord la fonction « installer ».');
  return id;
}

function feuille(nom) {
  var sh = SpreadsheetApp.openById(idFeuille()).getSheetByName(nom);
  if (!sh) throw new Error('Onglet introuvable : ' + nom);
  return sh;
}

function ajouterLigne(sh, ligne, formats) {
  var r = sh.getLastRow() + 1;
  if (r > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 100);
  var rg = sh.getRange(r, 1, 1, ligne.length);
  rg.setNumberFormats([formats]);
  rg.setValues([ligne]);
}

function fmt(d, motif) { return Utilities.formatDate(d, CONFIG.TZ, motif); }
function arrondi(n) { return Math.round(n * 100) / 100; }
function eur(n) { return arrondi(n).toFixed(2).replace('.', ',') + ' €'; }
function vrai(x) { return x === true || /^(true|vrai|oui|x|1)$/i.test(String(x).trim()); }
function h(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

function texte(s, max) {
  return nfc(String(s === null || s === undefined ? '' : s)).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
}

// Regroupe les accents détachés (ex. « chuố i ») en un seul caractère.
function nfc(s) {
  try { return String(s).normalize('NFC'); } catch (e) { return String(s); }
}

// Empêche qu’un texte saisi par un client soit lu comme une formule par Google Sheets.
function sur(s) {
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function txtJour(v) {
  return v instanceof Date ? fmt(v, 'yyyy-MM-dd') : String(v || '').trim();
}

function txtHeure(v) {
  return v instanceof Date ? fmt(v, 'HH:mm') : String(v || '').trim();
}
