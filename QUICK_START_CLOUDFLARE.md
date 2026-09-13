# ⚡ Démarrage Rapide - n8n sur Cloudflare

## 🎯 En 5 minutes chrono !

### Étape 1 : Prérequis (2 min)

```bash
# Installer Node.js si pas déjà fait
# Télécharger depuis: https://nodejs.org

# Installer Wrangler
npm install -g wrangler

# Se connecter à Cloudflare
wrangler login
```

### Étape 2 : Configuration automatique (2 min)

```bash
# Dans le dossier n8n
cd C:\Users\PLC\Documents\N8N

# Installer les dépendances
npm install

# Lancer le setup automatique
npm run setup
```

Le script va vous guider à travers :
- ✅ Création de la base D1
- ✅ Création du namespace KV
- ✅ Création du bucket R2
- ✅ Configuration des secrets

### Étape 3 : Déployer n8n backend (1 min)

**Option A : Railway (Recommandé)**
```bash
# Suivre le guide
# Voir: RAILWAY_DEPLOYMENT.md
```

**Option B : Render**
```bash
# Suivre le guide
# Voir: RENDER_DEPLOYMENT_GUIDE.md
```

Récupérez votre URL (exemple) :
- `https://n8n-production.up.railway.app`

### Étape 4 : Configurer le Worker

Éditez `src/index.js` ligne 12 :

```javascript
const N8N_BACKEND_URL = 'https://VOTRE-URL-ICI.railway.app';
```

### Étape 5 : Déployer ! (30 sec)

```bash
# Déployer sur Cloudflare
npm run deploy

# Output:
# ✅ Successfully published n8n-cloudflare
# 🌐 https://n8n-cloudflare.votresubdomain.workers.dev
```

## 🎉 C'est fait !

Votre n8n est maintenant accessible via :
- 🌐 **Worker Cloudflare** : `https://n8n-cloudflare.votresubdomain.workers.dev`
- 🤖 **Backend n8n** : `https://votre-url.railway.app`

### Tester vos webhooks

```bash
# Test du health check
curl https://n8n-cloudflare.votresubdomain.workers.dev/health

# Test d'un webhook
curl -X POST https://n8n-cloudflare.votresubdomain.workers.dev/webhook/test \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'
```

## 📊 Monitoring

```bash
# Voir les logs en temps réel
npm run tail
```

## 🆘 Problème ?

Consultez le guide complet : **CLOUDFLARE_DEPLOYMENT.md**

---

**Prochaines étapes** :
1. ✅ Créez vos workflows dans n8n
2. ✅ Configurez les webhooks pour utiliser Cloudflare
3. ✅ Profitez des performances edge !

**Temps total** : ~5 minutes ⚡
