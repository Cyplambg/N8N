# 🌐 Déploiement n8n sur Cloudflare

## 🎯 Architecture Hybride Optimale

n8n ne peut pas tourner directement sur Cloudflare Workers (limitations Workers), mais nous utilisons une **architecture hybride** qui combine le meilleur des deux mondes :

```
┌─────────────────────────────────────────────────┐
│         CLOUDFLARE WORKERS (Edge)               │
│  ⚡ Webhooks ultra-rapides (< 50ms)            │
│  🌍 CDN global (300+ villes)                   │
│  💾 Cache KV pour les réponses                 │
│  🔒 DDoS protection                            │
└───────────────┬─────────────────────────────────┘
                │
                │ Forward requests
                ▼
┌─────────────────────────────────────────────────┐
│      RAILWAY/RENDER (Backend n8n)               │
│  🤖 Instance n8n complète                      │
│  🗄️  Supabase PostgreSQL                       │
│  📦 Workflows, executions, credentials         │
│  🔄 Gestion des workflow complexes             │
└─────────────────────────────────────────────────┘
```

## 🚀 Avantages de cette architecture

| Avantage | Description |
|----------|-------------|
| ⚡ **Performance** | Webhooks servis depuis l'edge Cloudflare (< 50ms) |
| 🌍 **Global** | 300+ datacenters, proche de vos utilisateurs |
| 💰 **Économique** | Workers gratuit (100k req/jour), Railway 5$/mois |
| 🔒 **Sécurité** | DDoS protection, WAF, SSL automatique |
| 📈 **Scalabilité** | Workers scale automatiquement à l'infini |
| 🛡️ **Résilience** | Si Railway est down, Workers peut répondre du cache |

---

## 📦 Prérequis

1. **Compte Cloudflare** : [Inscription gratuite](https://dash.cloudflare.com/sign-up)
2. **Node.js et npm** : Pour Wrangler CLI
3. **Instance n8n déployée** : Railway/Render (voir guides existants)

---

## 🔧 Installation rapide

### Étape 1 : Installation des outils

```bash
# Installer Wrangler (CLI Cloudflare)
npm install -g wrangler

# Vérifier l'installation
wrangler --version
```

### Étape 2 : Connexion à Cloudflare

```bash
# Se connecter (ouvre le navigateur)
wrangler login

# Vérifier la connexion
wrangler whoami
```

### Étape 3 : Configuration automatique

Nous avons créé un script qui configure tout automatiquement :

```bash
# Dans le dossier n8n
cd C:\Users\PLC\Documents\N8N

# Installer les dépendances
npm install

# Lancer la configuration interactive
npm run setup
```

Le script va :
- ✅ Créer la base de données D1
- ✅ Créer le namespace KV pour le cache
- ✅ Créer le bucket R2 pour les fichiers
- ✅ Configurer les secrets
- ✅ Installer les dépendances

---

## ⚙️ Configuration manuelle (alternative)

Si vous préférez configurer manuellement :

### 1. Créer la base D1

```bash
wrangler d1 create n8n-workflows
```

Récupérez le `database_id` et mettez-le dans `wrangler.toml` :

```toml
[[d1_databases]]
binding = "DB"
database_name = "n8n-workflows"
database_id = "votre-database-id-ici"
```

### 2. Créer le namespace KV

```bash
wrangler kv:namespace create N8N_CACHE
```

Récupérez l'`id` et mettez-le dans `wrangler.toml` :

```toml
[[kv_namespaces]]
binding = "N8N_CACHE"
id = "votre-kv-id-ici"
```

### 3. Créer le bucket R2

```bash
wrangler r2 bucket create n8n-files
```

(Déjà configuré dans wrangler.toml)

### 4. Configurer les secrets

```bash
# Mot de passe Supabase
wrangler secret put DB_PASSWORD
# Entrez: Cypla2705.mbg

# Clé de chiffrement n8n
wrangler secret put N8N_ENCRYPTION_KEY
# Entrez: e4QdZxpFQoTWIN1yI8cxc1RzmV65AaYUvx864QXe5dY=

# Mot de passe Supabase (backup)
wrangler secret put SUPABASE_PASSWORD
# Entrez: Cypla2705.mbg
```

---

## 🔗 Connecter à votre instance n8n

### Étape 1 : Déployer n8n sur Railway/Render

Suivez un de ces guides :
- 📘 [RAILWAY_DEPLOYMENT.md](./RAILWAY_DEPLOYMENT.md) **(Recommandé)**
- 📗 [RENDER_DEPLOYMENT_GUIDE.md](./RENDER_DEPLOYMENT_GUIDE.md)

Récupérez votre URL, exemple :
- Railway : `https://n8n-production.up.railway.app`
- Render : `https://n8n-xxxx.onrender.com`

### Étape 2 : Mettre à jour le Worker

Éditez `src/index.js` ligne 12 :

```javascript
const N8N_BACKEND_URL = 'https://n8n-production.up.railway.app'; // ← Votre URL ici
```

---

## 🧪 Test en local

Avant de déployer, testez localement :

```bash
# Lancer le worker en local
npm run dev

# Le worker sera accessible sur:
# http://localhost:8787
```

Testez les endpoints :
- `http://localhost:8787/` → Page d'accueil
- `http://localhost:8787/health` → Health check
- `http://localhost:8787/proxy/healthz` → Proxy vers n8n backend

---

## 🚀 Déploiement sur Cloudflare

### Déploiement initial

```bash
# Déployer le Worker
npm run deploy

# Output attendu:
# ✅ Successfully published n8n-cloudflare
# 🌐 https://n8n-cloudflare.your-subdomain.workers.dev
```

### Configuration du domaine personnalisé (optionnel)

1. Dans le dashboard Cloudflare : **Workers & Pages**
2. Cliquez sur votre worker `n8n-cloudflare`
3. Onglet **Triggers** > **Custom Domains**
4. Ajoutez votre domaine : `n8n.votredomaine.com`

---

## 🔧 Configuration des Webhooks n8n

Une fois déployé, configurez vos webhooks n8n pour utiliser Cloudflare :

### Option 1 : Via variables d'environnement

Dans Railway/Render, mettez à jour :

```env
WEBHOOK_URL=https://n8n-cloudflare.your-subdomain.workers.dev/webhook
```

### Option 2 : Dans chaque workflow

Dans vos workflows n8n, utilisez :
- URL Webhook : `https://n8n-cloudflare.your-subdomain.workers.dev/webhook/[workflow-id]`

---

## 📊 Monitoring et Logs

### Voir les logs en temps réel

```bash
npm run tail
```

### Dashboard Cloudflare

1. Allez sur [dash.cloudflare.com](https://dash.cloudflare.com)
2. **Workers & Pages** > Votre worker
3. Onglet **Metrics** :
   - Requêtes/seconde
   - Erreurs
   - Latence P50/P99
   - CPU time

### Logs et analytics

- **Real-time logs** : Disponibles 24h
- **Analytics** : Graphiques de performance
- **Logs archivés** : Avec Logpush (payant)

---

## 💰 Coûts Cloudflare

### Plan Gratuit (Free)

| Ressource | Limite Gratuite |
|-----------|-----------------|
| **Requêtes** | 100,000/jour |
| **CPU Time** | 10ms/requête |
| **KV Reads** | 100,000/jour |
| **KV Writes** | 1,000/jour |
| **KV Storage** | 1 GB |
| **R2 Storage** | 10 GB |
| **D1 Reads** | 5M/jour |
| **D1 Writes** | 100k/jour |

**👉 Largement suffisant pour n8n en usage personnel/PME**

### Plan Payant ($5/mois)

Si vous dépassez :
- 10M requêtes/mois : $0.50/million supplémentaire
- Plus de quotas sur KV, R2, D1

---

## 🎯 Cas d'usage optimaux

### ✅ Excellent pour :

- 🔔 **Webhooks** : Réception ultra-rapide
- 🌍 **Webhooks internationaux** : Edge proche des utilisateurs
- 📊 **Réponses simples** : Cache des réponses fréquentes
- 🔒 **Sécurité** : DDoS protection incluse
- 🚀 **Scalabilité** : Scale automatique

### ⚠️ Moins optimal pour :

- 🤖 Workflows très complexes (>10 secondes)
- 📁 Traitement de gros fichiers (>100MB)
- 🔄 Tâches planifiées longues

**💡 Solution** : Ces tâches restent sur Railway/Render, seuls les webhooks passent par Cloudflare.

---

## 🔄 Flux de requête complet

### Exemple : Webhook de formulaire

```
1. Utilisateur soumet un formulaire
   └─> POST https://n8n-cloudflare.workers.dev/webhook/abc123

2. Cloudflare Worker reçoit (< 10ms)
   ├─> Log dans KV pour debugging
   └─> Forward vers Railway/Render

3. Railway exécute le workflow n8n
   ├─> Traite les données
   ├─> Envoie un email
   └─> Retourne la réponse

4. Cloudflare renvoie la réponse
   └─> Cache dans KV si nécessaire
```

**Latence totale** : ~100-300ms (vs 500ms+ sans Cloudflare)

---

## 🛠️ Commandes utiles

```bash
# Développement local
npm run dev

# Déployer en production
npm run deploy

# Voir les logs en temps réel
npm run tail

# Lister les secrets
wrangler secret list

# Mettre à jour un secret
wrangler secret put SECRET_NAME

# Supprimer un secret
wrangler secret delete SECRET_NAME

# Voir les KV namespaces
wrangler kv:namespace list

# Lire une valeur KV
wrangler kv:key get --binding=N8N_CACHE "key-name"

# Voir les buckets R2
wrangler r2 bucket list

# Voir les bases D1
wrangler d1 list
```

---

## 🆘 Dépannage

### Worker ne démarre pas

**Erreur** : `Error: Could not resolve "hono"`

**Solution** :
```bash
npm install
npm run deploy
```

### Erreur 502 Bad Gateway

**Cause** : Backend n8n inaccessible

**Vérifications** :
1. Instance Railway/Render active ?
2. URL correcte dans `src/index.js` ?
3. Firewall bloque Cloudflare ?

### Webhooks ne fonctionnent pas

**Vérifications** :
1. URL webhook correcte ?
2. Workflow activé dans n8n ?
3. Logs Worker : `npm run tail`

### Dépassement de quotas

**Plan gratuit dépassé** :

1. Vérifiez dashboard : Workers & Pages > Analytics
2. Optimisez : Réduisez les logs KV
3. Upgrade au plan payant ($5/mois)

---

## 📈 Optimisations avancées

### 1. Cache intelligent des réponses

Ajoutez dans `src/index.js` :

```javascript
// Cache les réponses 200 pendant 1h
if (response.status === 200) {
  return new Response(response.body, {
    status: response.status,
    headers: {
      ...response.headers,
      'Cache-Control': 'public, max-age=3600'
    }
  });
}
```

### 2. Rate limiting avec Durable Objects

Protégez vos webhooks contre les abus :

```javascript
// Dans N8NState Durable Object
async rateLimit(ip) {
  const key = `rate:${ip}`;
  const count = await this.state.storage.get(key) || 0;
  
  if (count > 100) return false; // 100 req/min max
  
  await this.state.storage.put(key, count + 1, {
    expirationTtl: 60
  });
  
  return true;
}
```

### 3. Géolocalisation des requêtes

```javascript
app.post('/webhook/:id', async (c) => {
  const country = c.req.header('CF-IPCountry');
  const city = c.req.header('CF-IPCity');
  
  console.log(`Webhook from ${city}, ${country}`);
  // ...
});
```

---

## 🌟 Fonctionnalités futures

- [ ] Interface de monitoring dans le Worker
- [ ] Retry automatique des webhooks échoués
- [ ] Queue persistante avec Queues Cloudflare
- [ ] Analytics détaillées par workflow
- [ ] Authentification JWT pour les webhooks
- [ ] Support des websockets pour l'UI n8n

---

## 📚 Ressources

### Documentation officielle
- [Cloudflare Workers](https://developers.cloudflare.com/workers/)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)
- [Durable Objects](https://developers.cloudflare.com/durable-objects/)
- [Workers KV](https://developers.cloudflare.com/kv/)
- [R2 Storage](https://developers.cloudflare.com/r2/)
- [D1 Database](https://developers.cloudflare.com/d1/)

### Communauté
- [Discord Cloudflare Developers](https://discord.gg/cloudflaredev)
- [Forum Cloudflare](https://community.cloudflare.com/)
- [GitHub Cloudflare](https://github.com/cloudflare)

### Tutoriels
- [Hono Framework](https://hono.dev/)
- [Workers Examples](https://developers.cloudflare.com/workers/examples/)

---

## 🎉 Félicitations !

Vous avez maintenant n8n déployé sur une infrastructure professionnelle :

✅ **Cloudflare Workers** : Webhooks ultra-rapides  
✅ **Railway/Render** : Backend puissant  
✅ **Supabase** : Base de données PostgreSQL  
✅ **Architecture scalable** : Prête pour la production  

**Prochaines étapes** :
1. Créez vos premiers workflows
2. Configurez les webhooks
3. Monitorer les performances
4. Profitez ! 🚀

---

**Version** : 1.0.0  
**Date** : Janvier 2025  
**Auteur** : Architecture hybride n8n + Cloudflare
