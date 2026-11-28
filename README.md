# Chez Sam – site de commande à retirer

Site du restaurant **Chez Sam** (cuisine vietnamienne), 201 boulevard Malesherbes, 75017 Paris – 01 71 60 65 08.
Ouvert du lundi au vendredi, de 7h30 à 15h.

- **Adresse du site** : https://quynhgo.github.io/chez-sam/
- **Dépôt GitHub** : https://github.com/QUYNHGO/chez-sam

## ⚠️ Ce dépôt est PUBLIC

Tout le monde peut lire les fichiers de ce dépôt. N’y mettez **jamais** :

- le code manager de l’Espace manager ;
- un mot de passe, un jeton ou une clé d’accès ;
- un fichier `.clasprc.json` (identifiants de clasp) ou `.env`.

Le code manager est rangé dans Google Apps Script (Propriétés du script) et se lit dans la feuille Google Sheets : menu **Chez Sam > Afficher le code manager**.

## Comment ça marche

| Élément | Où il se trouve | Rôle |
|---|---|---|
| `index.html` | ce dépôt, publié par GitHub Pages | Le site : accueil, carte, panier, Espace manager |
| `apps-script/` | ce dépôt + Google Apps Script | Le « serveur » gratuit : reçoit les commandes, recalcule le total, envoie l’e-mail |
| Feuille « Chez Sam – Commandes » | Google Sheets (compte du restaurant) | Onglets Commandes, Menu et Par jour |
| PDF des commandes | Google Drive, dossiers Année / Mois / Jour | Créé chaque nuit pour la veille |

Le paiement se fait sur place : le site ne demande et ne stocke aucune donnée bancaire.

## Publier une mise à jour du site

Après avoir modifié un fichier (par exemple `index.html`), ouvrez PowerShell dans le dossier du site, puis tapez ces trois commandes, une par une.

1. Préparer le fichier modifié (remplacez `index.html` par le nom du fichier) :

   ```powershell
   git add index.html
   ```

2. Enregistrer la modification avec une courte phrase qui la décrit :

   ```powershell
   git commit -m "Nouveaux prix des boissons"
   ```

3. Envoyer sur GitHub :

   ```powershell
   git push
   ```

Le site est à jour sur https://quynhgo.github.io/chez-sam/ après une ou deux minutes. Si vous ne voyez pas le changement, rechargez la page avec **Ctrl + F5**.

Astuce : `git status` affiche la liste des fichiers modifiés et pas encore envoyés.

## Mettre à jour le script Google (Apps Script)

Voir `apps-script/DEPLOIEMENT.md` : on envoie le code avec `clasp push`, puis on met à jour le déploiement existant pour garder la même adresse.

## Réglage de GitHub Pages (déjà fait)

Settings > Pages > Build and deployment : **Deploy from a branch**, branche **main**, dossier **/ (root)**.
Le fichier vide `.nojekyll` demande à GitHub de publier les fichiers tels quels.
