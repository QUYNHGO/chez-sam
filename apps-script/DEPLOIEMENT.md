# Chez Sam – Backend Google Apps Script

Ce dossier contient le « cerveau » du site : le programme qui reçoit les commandes,
les écrit dans la feuille Google Sheets et envoie un e-mail au restaurant.

Compte Google utilisé : **sarlquynh.go@gmail.com**

## Adresses utiles

| Quoi | Adresse / identifiant |
|---|---|
| URL du backend (à mettre dans `API_URL` de `index.html`) | `https://script.google.com/macros/s/AKfycbykOmpI-u3McvRnTekwdlZ580KvQsJsMl9P0q11VcP10_H3k0LSKm2GjF3zGDg_9YZY8A/exec` |
| ID du déploiement | `AKfycbykOmpI-u3McvRnTekwdlZ580KvQsJsMl9P0q11VcP10_H3k0LSKm2GjF3zGDg_9YZY8A` |
| Feuille « Chez Sam – Commandes » | https://docs.google.com/spreadsheets/d/1qkbfnSuPxkZAUy5E9uiKqvKpgz8w3PV4hSUyZEpappk/edit |
| Projet Apps Script « Chez Sam – Backend » | https://script.google.com/home/projects/1NBwqGYkATbhaDL6FjYMim5kzeaBpjB1OyzbGNDXwCRhiEGuJ6OsXD0qB/edit |

Test rapide : ouvrez l'URL du backend suivie de `?action=menu`. La réponse doit commencer par
`{"ok":true,"menu":[`.

## Le code manager

Il n'est écrit **nulle part** dans ce dossier, car le dépôt GitHub est public.
Pour le voir : ouvrez la feuille, menu **Chez Sam > Afficher le code manager**.
Pour en créer un nouveau (par exemple si quelqu'un l'a vu) : **Chez Sam > Créer un nouveau code manager**.
L'ancien code cesse alors de marcher, et il faut saisir le nouveau dans l'Espace manager.

## Ce que contient la feuille

- **Commandes** : une ligne par commande (numéro, jour, heure, nom, téléphone, retrait, articles, total, statut).
  Vous pouvez changer le statut directement dans la liste déroulante.
- **Menu** : la carte lue par le site. Les totaux des commandes sont recalculés à partir de cet onglet.
- **Par jour** : nombre de commandes et total par jour, hors commandes refusées.
- **Menu (sauvegarde)** : apparaît après la première modification de la carte depuis l'Espace manager.
  Il contient la carte d'avant.

Chaque nuit vers 1 h, le PDF des commandes de la veille est rangé dans Google Drive :
`Chez Sam – Commandes (PDF) / Année / Mois / Jour`.

## Mettre à jour le programme (avec clasp)

Dans PowerShell, depuis ce dossier `apps-script` :

```powershell
clasp push
```

```powershell
clasp update-deployment AKfycbykOmpI-u3McvRnTekwdlZ580KvQsJsMl9P0q11VcP10_H3k0LSKm2GjF3zGDg_9YZY8A --description "ce qui a changé"
```

La première commande envoie le code, la deuxième le met en ligne **en gardant la même URL**.
Inutile de toucher au site.
Si vous oubliez la deuxième commande, l'ancienne version reste en service.

N'utilisez pas `clasp create-deployment` pour une mise à jour : cela créerait une **nouvelle URL**,
et le site parlerait toujours à l'ancienne.

Si clasp dit que vous n'êtes pas connecté : `clasp login`, puis choisissez le compte sarlquynh.go@gmail.com.
La connexion clasp est enregistrée dans `C:\Users\vicha\.clasprc.json`. Ce fichier ne doit jamais être copié dans ce dossier ni envoyé sur GitHub.

## Fichiers

- `Code.js` : le programme.
- `appsscript.json` : réglages (fuseau Europe/Paris, application web exécutée avec votre compte, accessible à tous).
- `.clasp.json` : l'identifiant du projet, pour clasp. Ce n'est pas un secret.
- `.claspignore` : indique à clasp d'envoyer seulement `Code.js` et `appsscript.json`.
