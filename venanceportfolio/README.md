# Venance Houndete Portfolio

Application web statique, modulaire et compatible GitHub Pages.

## Structure

- `index.html` : portfolio public
- `admin.html` : tableau de bord local
- `data.json` : contenu centralise
- `assets/css` : design system et styles par domaine
- `assets/js` : modules ES6 par responsabilite
- `sw.js`, `manifest.json`, `robots.txt`, `sitemap.xml` : base PWA et SEO

## Administration

Le tableau de bord fonctionne cote client. Les changements peuvent etre exportes/importes en JSON ou sauvegardes via GitHub Contents API apres configuration d'un token personnel.

Mot de passe local de demonstration : `admin123`

Pour production, remplacez `ADMIN_PASS_HASH` dans `assets/js/config.js`.
