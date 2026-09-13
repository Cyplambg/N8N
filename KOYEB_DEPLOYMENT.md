# 🚀 Guide de Déploiement n8n sur Koyeb

Koyeb est une excellente plateforme Cloud pour héberger n8n :
- ⚡ **Région Paris (`par`) ou Francfort (`fra`)** : Latence ultra-faible vers Supabase (Irlande)
- 🔒 **HTTPS / SSL automatique** inclus
- 📦 **Support natif Docker** (déploiement direct via GitHub ou Docker Hub)
- 🆓 **Plan Eco gratuit disponible**

---

## 📋 Méthode la plus rapide : Déploiement via le Dashboard Koyeb (5 min)

### Étape 1 : Créer votre compte Koyeb
1. Rendez-vous sur **[koyeb.com](https://app.koyeb.com)** et créez un compte (gratuit avec GitHub ou email).

---

### Étape 2 : Créer un nouveau service

1. Cliquez sur le bouton **"Create Service"** (ou **"Deploy"**).
2. Choisissez la méthode de déploiement :
   - **Option A (Recommandée - GitHub)** : Sélectionnez **GitHub**, autorisez Koyeb et choisissez votre dépôt `N8N` (branche `main`). Koyeb détectera automatiquement votre `Dockerfile` avec Python 3.14.
   - **Option B (Docker Image direct)** : Sélectionnez **Docker Image** et entrez `n8nio/n8n:2.26.7`.

---

### Étape 3 : Configuration du conteneur

1. **Région** : Choisissez **Paris (par)** ou **Frankfurt (fra)** (au plus proche de Supabase Irlande).
2. **Instance Type** : Choisissez **Eco (Free)** ou **Nano/Micro** (selon votre plan).
3. **Port & Health Check** :
   - Port : `5678` (HTTP)
   - Health Check Path : `/healthz`

---

### Étape 4 : Variables d'environnement

Dans la section **"Environment variables"**, ajoutez les clés suivantes :

| Clé | Valeur | Description |
| :--- | :--- | :--- |
| `DB_TYPE` | `postgresdb` | Type de base de données |
| `DB_POSTGRESDB_HOST` | `aws-0-eu-west-1.pooler.supabase.com` | Host Supabase Pooler IPv4 |
| `DB_POSTGRESDB_PORT` | `6543` | Port du Pooler |
| `DB_POSTGRESDB_DATABASE` | `postgres` | Nom de la base |
| `DB_POSTGRESDB_USER` | `postgres.vtnqdcxaugstcxkmkpke` | Utilisateur Supabase |
| `DB_POSTGRESDB_PASSWORD` | `VOTRE_MOT_DE_PASSE_SUPABASE` | Mot de passe Supabase |
| `DB_POSTGRESDB_SSL` | `true` | Connexion chiffrée SSL |
| `DB_POSTGRESDB_POOL_SIZE` | `3` | Taille du pool de connexions |
| `N8N_ENCRYPTION_KEY` | `e4QdZxpFQoTWIN1yI8cxc1RzmV65AaYUvx864QXe5dY=` | Clé de chiffrement |
| `N8N_BASIC_AUTH_ACTIVE` | `true` | Activer l'authentification |
| `N8N_BASIC_AUTH_USER` | `admin` | Nom d'utilisateur n8n |
| `N8N_BASIC_AUTH_PASSWORD` | `admin123` *(ou votre choix)* | Mot de passe |
| `GENERIC_TIMEZONE` | `Europe/Paris` | Fuseau horaire |
| `N8N_DEFAULT_LOCALE` | `fr` | Langue française |
| `NODE_OPTIONS` | `--dns-result-order=ipv4first --max-old-space-size=460` | Optimisation RAM & DNS |
| `N8N_DIAGNOSTICS_ENABLED` | `false` | Désactiver télémétrie |
| `N8N_PERSONALIZATION_ENABLED`| `false` | Désactiver personnalisation |
| `EXECUTIONS_DATA_PRUNE` | `true` | Nettoyage des logs |
| `EXECUTIONS_DATA_MAX_AGE` | `24` | Garder max 24h d'historique |

---

### Étape 5 : Lancer le déploiement

1. Cliquez sur **"Deploy"**.
2. Koyeb va construire l'image et démarrer votre conteneur en 1 à 2 minutes.
3. Une URL publique vous sera attribuée :  
   👉 `https://votre-app-nom.koyeb.app`

---

### Étape 6 : Lier avec votre Cloudflare Worker (Optionnel)

Une fois votre URL Koyeb active :
1. Dans ce projet, modifiez [src/index.js](src/index.js) ou [wrangler.toml](wrangler.toml) :
   ```toml
   [vars]
   N8N_BACKEND_URL = "https://votre-app-nom.koyeb.app"
   ```
2. Redéployez le Worker :
   ```bash
   npm run deploy
   ```
Vos webhooks Cloudflare pointeront automatiquement vers votre instance Koyeb ultra-rapide !
