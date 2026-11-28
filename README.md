# Chez Sam – site de commande à retirer

Site du restaurant Chez Sam (201 boulevard Malesherbes, 75017 Paris) : page d’accueil, carte, commande avec heure de retrait, paiement sur place.

## Mettre le site en ligne avec GitHub Pages

1. Sur github.com, cliquez sur **New repository**, donnez un nom (par exemple `chez-sam`), laissez-le **Public**, puis **Create repository**.
2. Cliquez sur **uploading an existing file**, glissez `index.html` et `.nojekyll`, puis **Commit changes**.
3. Allez dans **Settings → Pages**. Sous **Build and deployment**, choisissez **Deploy from a branch**, branche **main**, dossier **/ (root)**, puis **Save**.
4. Après une ou deux minutes, le site est disponible à l’adresse `https://VOTRE-NOM.github.io/chez-sam/`.

## Ce qui fonctionne sur GitHub Pages

- Page d’accueil, carte par catégories, formules à composer, zoom sur les photos.
- Panier, choix de l’heure de retrait (lundi au vendredi, 7h30 à 15h).
- Envoi de la commande par e-mail à Sarlquynh.go@gmail.com (le client appuie sur « Envoyer » dans sa messagerie).

## Ce qui ne fonctionne pas sans serveur

GitHub Pages n’héberge que des fichiers : il n’y a pas de base de données.

- Les commandes ne sont pas enregistrées en ligne, donc la liste des commandes, les statuts, les archives et les PDF de l’Espace manager restent vides.
- La modification de la carte (prix, photos) et l’onglet Marketing (génération avec Claude) ne marchent que dans la version hébergée par Claude.
- Le code 11111 de l’Espace manager est écrit dans le fichier : il ne protège rien sur un site public.

Pour recevoir et stocker les commandes, il faut ajouter un petit serveur (par exemple Google Apps Script avec une feuille Google Sheets, ou la base PostgreSQL du projet Next.js).
