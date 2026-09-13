# 📝 Commandes Cloudflare - Référence Rapide

## 🚀 Déploiement

### Installation initiale
```bash
# Installer Wrangler CLI
npm install -g wrangler

# Se connecter à Cloudflare
wrangler login

# Vérifier la connexion
wrangler whoami
```

### Déploiement automatique
```bash
# Windows : Double-cliquez sur
deploy-cloudflare.bat

# Ou via PowerShell
.\deploy-cloudflare.ps1

# Ou via Node.js
npm run setup
```

### Déploiement manuel
```bash
# Installer les dépendances
npm install

# Déployer
npm run deploy

# Ou directement avec Wrangler
wrangler deploy
```

---

## 🗄️ Base de données D1

```bash
# Créer une base de données
wrangler d1 create n8n-workflows

# Lister les bases
wrangler d1 list

# Exécuter une requête SQL
wrangler d1 execute n8n-workflows --command="SELECT * FROM workflows"

# Exécuter un fichier SQL
wrangler d1 execute n8n-workflows --file=./schema.sql

# Supprimer une base (attention !)
wrangler d1 delete n8n-workflows
```

---

## 🔑 Stockage KV (Key-Value)

```bash
# Créer un namespace
wrangler kv:namespace create N8N_CACHE

# Créer un namespace de preview (dev)
wrangler kv:namespace create N8N_CACHE --preview

# Lister les namespaces
wrangler kv:namespace list

# Écrire une valeur
wrangler kv:key put --binding=N8N_CACHE "ma-cle" "ma-valeur"

# Lire une valeur
wrangler kv:key get --binding=N8N_CACHE "ma-cle"

# Lister toutes les clés
wrangler kv:key list --binding=N8N_CACHE

# Supprimer une clé
wrangler kv:key delete --binding=N8N_CACHE "ma-cle"

# Uploader en masse depuis un JSON
wrangler kv:bulk put --binding=N8N_CACHE data.json

# Supprimer un namespace
wrangler kv:namespace delete --binding=N8N_CACHE
```

---

## 📦 Stockage R2 (Object Storage)

```bash
# Créer un bucket
wrangler r2 bucket create n8n-files

# Lister les buckets
wrangler r2 bucket list

# Uploader un fichier
wrangler r2 object put n8n-files/file.txt --file=./local-file.txt

# Télécharger un fichier
wrangler r2 object get n8n-files/file.txt --file=./downloaded-file.txt

# Lister les objets
wrangler r2 object list n8n-files

# Supprimer un objet
wrangler r2 object delete n8n-files/file.txt

# Supprimer un bucket (doit être vide)
wrangler r2 bucket delete n8n-files
```

---

## 🔒 Secrets

```bash
# Ajouter un secret (mode interactif)
wrangler secret put SECRET_NAME

# Lister les secrets (noms seulement, pas les valeurs)
wrangler secret list

# Supprimer un secret
wrangler secret delete SECRET_NAME

# Secrets pour ce projet
wrangler secret put DB_PASSWORD
wrangler secret put N8N_ENCRYPTION_KEY
wrangler secret put SUPABASE_PASSWORD
```

---

## 🧪 Développement Local

```bash
# Lancer le Worker en local
npm run dev

# Ou directement avec Wrangler
wrangler dev

# Avec remote mode (utilise les vrais services Cloudflare)
wrangler dev --remote

# Spécifier un port
wrangler dev --port 3000

# Mode debug avec logs détaillés
wrangler dev --log-level debug
```

---

## 📊 Monitoring et Logs

```bash
# Voir les logs en temps réel (tail)
npm run tail

# Ou avec Wrangler
wrangler tail

# Filtrer par status code
wrangler tail --status error

# Filtrer par méthode HTTP
wrangler tail --method POST

# Logs avec format JSON
wrangler tail --format json

# Logs d'une production spécifique
wrangler tail --env production
```

---

## 🔄 Gestion des Versions

```bash
# Lister les déploiements
wrangler deployments list

# Voir les détails d'un déploiement
wrangler deployment view [DEPLOYMENT_ID]

# Rollback vers une version précédente
wrangler rollback [DEPLOYMENT_ID]

# Supprimer un déploiement
wrangler deployment delete [DEPLOYMENT_ID]
```

---

## 🌐 Domaines et Routes

```bash
# Lister les routes
wrangler routes list

# Ajouter une route
wrangler route create "example.com/webhook/*"

# Supprimer une route
wrangler route delete [ROUTE_ID]
```

---

## ⚙️ Configuration Worker

```bash
# Voir la configuration actuelle
wrangler whoami

# Publier sans prompts
wrangler deploy --yes

# Publier sur un environnement spécifique
wrangler deploy --env production

# Dry-run (test sans publier)
wrangler deploy --dry-run

# Voir les variables d'environnement
wrangler secret list
```

---

## 🧹 Nettoyage

```bash
# Supprimer le Worker
wrangler delete n8n-cloudflare

# Supprimer tous les secrets
wrangler secret delete DB_PASSWORD
wrangler secret delete N8N_ENCRYPTION_KEY
wrangler secret delete SUPABASE_PASSWORD

# Supprimer les ressources (KV, R2, D1)
wrangler kv:namespace delete --binding=N8N_CACHE
wrangler r2 bucket delete n8n-files
wrangler d1 delete n8n-workflows
```

---

## 🐛 Dépannage

```bash
# Vérifier la syntaxe de wrangler.toml
wrangler config validate

# Voir la version de Wrangler
wrangler --version

# Mettre à jour Wrangler
npm update -g wrangler

# Logs de build détaillés
wrangler deploy --log-level debug

# Nettoyer le cache local
rm -rf .wrangler/

# Se reconnecter à Cloudflare
wrangler logout
wrangler login
```

---

## 📈 Analytics et Metrics

Malheureusement, ces commandes nécessitent l'API Cloudflare directement.
Utilisez le dashboard : https://dash.cloudflare.com

Dans le dashboard, vous pouvez voir :
- 📊 Requêtes par seconde
- ⏱️ Latence (P50, P95, P99)
- 💾 CPU time utilisé
- ❌ Taux d'erreur
- 🌍 Distribution géographique

---

## 🔧 Commandes Utiles du Projet

```bash
# Installation complète
npm install

# Setup automatique
npm run setup

# Développement local
npm run dev

# Déploiement production
npm run deploy

# Logs en temps réel
npm run tail

# Windows : Déploiement guidé
.\deploy-cloudflare.bat
```

---

## 💡 Tips

### Variables d'environnement locales

Créez un fichier `.dev.vars` pour le développement local :

```env
N8N_BACKEND_URL=https://your-n8n.railway.app
DB_PASSWORD=your-password
N8N_ENCRYPTION_KEY=your-key
```

### Tester les webhooks localement

```bash
# Terminal 1 : Lancer le Worker
wrangler dev

# Terminal 2 : Tester avec curl
curl -X POST http://localhost:8787/webhook/test \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'
```

### Debug avec console.log

Les `console.log()` dans votre Worker apparaissent dans `wrangler tail` :

```javascript
console.log('Webhook received:', data);
```

### Environnements multiples

Créez plusieurs environnements dans `wrangler.toml` :

```toml
[env.staging]
name = "n8n-cloudflare-staging"
vars = { ENVIRONMENT = "staging" }

[env.production]
name = "n8n-cloudflare-production"
vars = { ENVIRONMENT = "production" }
```

Puis déployez :
```bash
wrangler deploy --env staging
wrangler deploy --env production
```

---

## 📚 Ressources

- [Documentation Wrangler](https://developers.cloudflare.com/workers/wrangler/)
- [API Cloudflare](https://api.cloudflare.com/)
- [Discord Cloudflare](https://discord.gg/cloudflaredev)
- [Status Cloudflare](https://www.cloudflarestatus.com/)

---

## 🆘 Support

Problème ? Consultez :
1. **CLOUDFLARE_DEPLOYMENT.md** - Guide complet
2. **TROUBLESHOOTING.md** - Solutions aux problèmes courants
3. [Discord Cloudflare](https://discord.gg/cloudflaredev) - Communauté

---

**Dernière mise à jour** : Janvier 2025
