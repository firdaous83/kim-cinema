# KIM cinema

Un mini-projet en HTML, CSS et JavaScript pour découvrir des films et chercher leurs fiches avec OMDb.

## Lancer le site

1. Décompresser le ZIP et ouvrir le dossier `kim-cinema` dans VS Code.
2. Faire un clic droit sur `index.html`, puis choisir **Open with Live Server**. Avec Node.js, on peut aussi lancer `npm start` et ouvrir [localhost:3000](http://localhost:3000).
3. [Demander une clé OMDb](https://www.omdbapi.com/apikey.aspx) et l’activer depuis le mail reçu. Sur le site, ouvrir **Configurer la clé OMDb** en bas de page et enregistrer la clé.

## Les pages

- `index.html` affiche les films de l’accueil et les catégories.
- `search.html` cherche des films par titre, au fil de la frappe et sans recharger la page.
- `movie.html` affiche l’affiche, le résumé, le genre et les acteurs. Les notes et la date DVD s’affichent quand OMDb les fournit.
- `favorites.html` regroupe les films marqués **J’aime**. Les favoris et les recherches récentes restent dans le navigateur.

## GitHub

[Dépôt KIM cinema](https://github.com/firdaous83/kim-cinema)
