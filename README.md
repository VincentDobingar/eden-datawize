# Eden Datawize — Site web

Site public bilingue (FR/EN) d'Eden Datawize : React + TypeScript + Vite, rendu en pages HTML statiques (SSG) via [vite-react-ssg](https://github.com/Rachel030219/vite-react-ssg), stylé avec Tailwind CSS v4.

**Statut** : frontend public + backend (API, base de données, authentification, back-office administrateur) tous deux fonctionnels — voir `server/` pour l'API. Reste en attente : intégration réelle des paiements en ligne (moteur déjà construit derrière un mode simulation admin, en attente de vraies clés de production par prestataire — PayPal, Paypack, GIMACPAY, MTN MoMo) et mise en ligne effective (voir `DEPLOYMENT.md`).

## Installation

```bash
npm install
cp .env.example .env   # ajuster VITE_SITE_URL si besoin
npm run dev             # http://localhost:5173
```

## Scripts

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement Vite (hot reload). |
| `npm run build` | Build de production : vérification TypeScript, génération statique de toutes les pages (SSG), puis génération de `sitemap.xml` / `robots.txt`. Sortie dans `dist/`. |
| `npm run preview` | Sert le contenu de `dist/` localement pour vérifier le build de production. |
| `npm run sitemap` | Régénère `sitemap.xml` / `robots.txt` à partir d'un `dist/` déjà construit (déjà inclus dans `npm run build`). |
| `npm run lint` | Lint (Oxlint). |

## Déploiement (cPanel mutualisé, sans VPS)

Le frontend produit un site **100 % statique** dans `dist/` : aucun processus Node n'est requis pour le servir. Le backend (`server/`), lui, tourne en continu via l'option **"Setup Node.js App"** de cPanel (Phusion Passenger) — pas besoin de VPS.

Voir **`DEPLOYMENT.md`** pour la checklist complète et détaillée (sous-domaine API, config de l'app Node, variables d'environnement de production, migrations, SSL). Résumé :

1. Frontend : `npm run build` (avec `VITE_API_BASE_URL` pointé sur la vraie URL de l'API — cette variable est lue **au moment du build**, pas à l'exécution) puis copier `dist/` dans `public_html/`. `dist/.htaccess` (copié depuis `public/.htaccess`) gère le service des `index.html` par dossier, la page 404 localisée et le cache des assets.
2. Backend : sous-domaine dédié (ex. `api.eden-datawize.com`) pointé vers une app Node.js cPanel (dossier racine `server/`, fichier de démarrage `dist/index.js`), variables d'environnement de production saisies dans l'interface cPanel — jamais les valeurs de dev de `server/.env.example`.

## Structure

```
src/
  i18n/            fichiers de traduction FR/EN (namespaces par domaine) + table des routes localisées
  data/            contenu (catalogue formations, ressources, blog...) — voir note sur les données ci-dessous
  components/
    ui/            composants génériques (Button, Card, Input, CourseCard...)
    layout/        Navbar, Footer, AnnouncementBar, sélecteur de langue
    sections/      sections de la page d'accueil
  pages/           une page par route
  router/routes.tsx   arborescence complète du site (bilingue)
  lib/             seo.tsx (meta/hreflang/JSON-LD), format.ts (dates/devises), api.ts (passerelle formulaires)
scripts/generate-sitemap.mjs
public/brand/      déclinaisons du logo (voir docs/brand-source pour le script de génération)
```

## Données et contenus

Aucun chiffre, prix, date de session, témoignage, partenaire ou coordonnée n'a été inventé. Lorsqu'une information n'a pas été fournie, l'interface affiche un repère explicite (`[À compléter]` / `[To be completed]`) plutôt qu'une valeur fictive. Voir le rapport de livraison pour la liste complète des informations à fournir par Eden Datawize.

## Prochaines phases

Backend API, base de données, authentification réelle, back-office administrateur et espace apprenant sont fonctionnels (voir `server/`). Restent : mise en ligne effective (voir `DEPLOYMENT.md`) et activation des paiements en ligne avec de vraies clés de production par prestataire (le moteur de paiement existe déjà, testé en sandbox — voir `server/src/lib/paymentProviders/`).
