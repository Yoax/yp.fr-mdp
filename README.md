# Apprendre à créer une phrase de passe

Site pédagogique statique (HTML/CSS/JavaScript, sans build ni dépendance à installer) en deux étapes :

- **Étape A** : saisir un mot de passe et voir sa force ainsi qu'une estimation du temps nécessaire pour le craquer, selon plusieurs scénarios d'attaque.
- **Étape B** : partir d'une phrase normale, lui appliquer des règles de substitution ("algorithmes" comme A → @, E → 3…) et comparer la force de la phrase avant/après transformation.

## Lancer le site

Aucune installation n'est nécessaire.

- Le plus simple : double-cliquer sur `index.html` pour l'ouvrir dans votre navigateur.
- Ou, pour éviter d'éventuelles restrictions du navigateur sur les fichiers locaux, servez le dossier avec un petit serveur statique, par exemple :

```bash
npx serve .
```

puis ouvrez l'URL affichée (ex. `http://localhost:3000`).

## Confidentialité

Aucun mot de passe ni aucune phrase saisie n'est jamais transmis sur le réseau ou enregistré :

- Tout le calcul de force se fait dans le navigateur grâce à la librairie [zxcvbn](https://github.com/dropbox/zxcvbn), dont une copie est incluse localement dans `js/vendor/zxcvbn.js` (aucun chargement depuis un CDN externe).
- Le site ne fait aucun appel réseau (`fetch`/`XHR`) et n'utilise ni cookies, ni `localStorage`.

## Structure du projet

```
index.html              Page principale (onglets Étape A / Étape B)
css/style.css           Styles
js/vendor/zxcvbn.js      Librairie zxcvbn (vendorisée)
js/crack-time-fr.js      Traduction en français des temps de craquage
js/strength-ui.js        Composant partagé d'affichage de la force
js/step-a.js             Logique de l'étape A
js/step-b.js             Logique de l'étape B
js/main.js               Navigation entre les onglets
```
