# Mise en ligne — checklist

Hébergement : cPanel mutualisé, sans VPS. Backend via l'option **"Setup Node.js App"** de cPanel (Phusion Passenger). Cette checklist est à suivre dans l'ordre — chaque étape dépend de la précédente.

## 0. Prérequis à vérifier avant de commencer

- [ ] **PostgreSQL disponible sur cPanel ?** Dans cPanel → section "Bases de données" → chercher une option "PostgreSQL Databases" (pas seulement MySQL/MariaDB).
  - **Si oui** : créer une base + un utilisateur PostgreSQL directement là.
  - **Si non** : créer un projet gratuit sur [neon.com](https://neon.com) (Postgres serverless, tier gratuit largement suffisant pour démarrer). Dans les deux cas, on obtient une chaîne `DATABASE_URL` complète (`postgresql://user:password@host:port/dbname`).
- [x] ~~La base accepte-t-elle les connexions distantes ?~~ **Non sur cet hébergeur** : "Remote Database Access" autorise l'IP côté base, mais le pare-feu du serveur bloque quand même le port 5432 en externe (confirmé par un test direct). Sans importance : ce cPanel a une option **Terminal** (section "Avancé") — les migrations/le seed se lancent directement depuis le serveur (voir étape 4), pas besoin de connexion distante.

## 1. Sous-domaine pour l'API

Dans cPanel → "Domaines" → créer un sous-domaine, ex. `api.eden-datawize.com`, pointant vers un dossier dédié (ex. `api_eden` — **pas** `public_html`, pour ne pas mélanger avec le frontend statique).

## 2. Déployer le backend (app Node.js cPanel)

1. cPanel → "Setup Node.js App" → "Create Application" :
   - **Node.js version** : la plus récente disponible (18+ minimum — le code utilise `crypto.randomUUID`, `fetch` natif).
   - **Application mode** : Production.
   - **Application root** : le dossier du sous-domaine (ex. `api_eden`).
   - **Application URL** : le sous-domaine créé à l'étape 1.
   - **Application startup file** : `dist/index.js`.
2. Uploader le contenu de `server/` (tout sauf `node_modules/` et `.env`) dans le dossier d'application root, **via FTP/gestionnaire de fichiers**, pas de terminal nécessaire.
3. Dans l'interface "Setup Node.js App", section variables d'environnement — saisir (voir tableau ci-dessous), puis **Save**.
4. ⚠️ **Ne pas utiliser le bouton "Run NPM Install" de l'interface web** — sur cet hébergeur (CloudLinux/CageFS), ce bouton ne permet pas de savoir quand l'exécution est réellement terminée ; cliquer à nouveau (ou en cas de lenteur) empile des tâches incomplètes qui finissent par saturer la limite de processus du compte (`cagefs_enter: Unable to fork`, confirmé par le support de l'hébergeur). **Toujours passer par le Terminal cPanel** à la place :
   ```bash
   source /home/jnsgbyxm/nodevenv/api.eden-datawize.com/<version>/bin/activate   # vérifier le numéro de version exact dans le message "Enter to the virtual environment" de l'interface
   cd /home/jnsgbyxm/api.eden-datawize.com
   npm install --include=dev   # --include=dev est nécessaire : ce venv semble avoir NODE_ENV=production actif, qui fait sinon ignorer typescript/tsx/@types/* — indispensables pour npm run build
   npm run build
   ```
   (`npm install` déclenche automatiquement `prisma generate` via son propre postinstall — aucune commande Prisma manuelle nécessaire à ce stade.)

   ⚠️ Si le code a été uploadé via un zip créé sous Windows (`Compress-Archive`) puis extrait via le gestionnaire de fichiers cPanel, les dossiers perdent leur bit d'exécution Unix — `npm run build`/`npm install` échoueront avec des erreurs "Cannot find module" trompeuses. Corriger juste après l'extraction :
   ```bash
   find /home/jnsgbyxm/api.eden-datawize.com -type d -exec chmod 755 {} \;
   find /home/jnsgbyxm/api.eden-datawize.com -type f -exec chmod 644 {} \;
   ```
5. Retourner dans "Setup Node.js App" et cliquer **"Start App"** (ou "Restart" si déjà démarrée) — ce bouton-là ne pose pas le même problème, seul "Run NPM Install"/"Run JS script" sont à éviter.

### Variables d'environnement de production (jamais les valeurs de `server/.env.example`)

| Variable | Valeur de prod |
| --- | --- |
| `NODE_ENV` | `production` |
| `DATABASE_URL` | celle obtenue à l'étape 0 |
| `JWT_ACCESS_SECRET` | secret aléatoire **nouveau**, ≥32 caractères (`openssl rand -hex 32` ou équivalent) |
| `JWT_REFRESH_SECRET` | un **autre** secret aléatoire, différent du précédent |
| `JWT_2FA_CHALLENGE_SECRET` | un **troisième** secret aléatoire, différent des deux précédents |
| `CORS_ORIGIN` | `https://www.eden-datawize.com,https://eden-datawize.com` (les domaines réels du frontend, sans espace) |
| `FRONTEND_URL` | `https://www.eden-datawize.com` (utilisé dans les liens des emails transactionnels) |
| `SEED_ADMIN_EMAIL` | l'email du premier compte super-admin réel |
| `SEED_ADMIN_PASSWORD` | un vrai mot de passe fort — **jamais** `ChangeMe123!` |
| `SMTP_HOST` | `mail.eden-datawize.com` (ou l'hôte SMTP indiqué dans "Comptes emails" cPanel) |
| `SMTP_PORT` | `465` |
| `SMTP_SECURE` | `true` |
| `SMTP_USER` | l'adresse email cPanel complète (ex. `no-reply@eden-datawize.com`) |
| `SMTP_PASSWORD` | le mot de passe de ce compte email |
| `SMTP_FROM` | `"Eden Datawize <no-reply@eden-datawize.com>"` |

Les variables de paiement (`PAYPAL_*`, `PAYPACK_*`, `GIMACPAY_*`, `MTN_MOMO_*`) restent **vides en production pour ce lancement** — les paiements en ligne restent "coming soon", décision explicite. `PORT` n'a pas besoin d'être défini : cPanel/Passenger l'injecte automatiquement et le code (`server/src/config/env.ts`) le lit déjà.

## 3. Build et déploiement du frontend

1. En local, dans `.env` (racine du repo, **pas** `server/.env`) :
   ```
   VITE_API_BASE_URL=https://api.eden-datawize.com/api/v1
   VITE_SITE_URL=https://www.eden-datawize.com
   ```
   ⚠️ `VITE_API_BASE_URL` est lu **au moment du build**, pas à l'exécution — un oubli ici fait pointer le site publié vers `localhost` pour tous les visiteurs.
2. `npm run build` (génère `dist/` — vérification TypeScript, pages statiques, sitemap).
3. Copier **tout le contenu** de `dist/` dans `public_html/` sur cPanel (écraser l'existant).

## 4. Migrations et données initiales

Via le **Terminal cPanel** (section "Avancé"), directement sur le serveur, dans le dossier où le code de `server/` a été uploadé (étape 2) :

```bash
cd ~/api_eden   # ou le dossier "Application root" choisi à l'étape 2
export DATABASE_URL="postgresql://jnsgbyxm_user_datawize:<mot de passe encodé>@localhost:5432/jnsgbyxm_edendataw_prod?schema=public"
export SEED_ADMIN_EMAIL="..."
export SEED_ADMIN_PASSWORD="..."
npx prisma migrate deploy
npm run seed
```

Note : en local (depuis le Terminal cPanel, donc *sur* le serveur), l'hôte de connexion est `localhost` — c'est seulement depuis l'extérieur que le pare-feu bloquait (voir plus haut). `npm run seed` crée le premier compte super-admin ainsi que les cours/pays/devises/moyens de paiement réels du site — sûr à ré-exécuter (upsert par clé naturelle).

## 5. HTTPS

cPanel → "SSL/TLS Status" → vérifier qu'AutoSSL (Let's Encrypt gratuit) est actif sur le domaine principal **et** sur le sous-domaine `api.eden-datawize.com` une fois celui-ci créé et propagé (peut prendre jusqu'à quelques heures).

## 6. Vérification finale

- [x] `https://api.eden-datawize.com/health` répond `{"status":"ok","env":"production"}`
- [x] Le site public charge sur `https://www.eden-datawize.com`
- [x] Connexion admin réussie sur `/fr/administration` avec le vrai compte super-admin
- [x] Un formulaire (contact ou newsletter) soumis avec succès et visible dans l'admin
- [x] Un email transactionnel réel reçu (ex. mot de passe oublié) — confirme que `SMTP_*` fonctionne réellement, pas juste le fallback "log only" du mode dev
- [ ] Le bandeau d'annonce (`home.announcement.text` dans les fichiers i18n) contient une vraie info à jour, pas le texte "date à valider" laissé en attente

## Ce qui reste explicitement pour une phase suivante

Paiements en ligne (PayPal, Paypack, GIMACPAY, MTN MoMo) : moteur déjà construit et testé en sandbox (voir `server/src/lib/paymentProviders/`), mais nécessite de vraies clés de production par prestataire avant activation. Rien à faire ici pour ce lancement.
