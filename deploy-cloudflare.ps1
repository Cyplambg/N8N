#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Script de déploiement n8n sur Cloudflare Workers

.DESCRIPTION
    Ce script automatise le déploiement de n8n sur Cloudflare Workers
    en configurant tous les services nécessaires (D1, KV, R2)

.EXAMPLE
    .\deploy-cloudflare.ps1
#>

# Configuration des couleurs
$ErrorActionPreference = "Stop"

function Write-Step {
    param([string]$Message)
    Write-Host "`n🔄 $Message..." -ForegroundColor Cyan
}

function Write-Success {
    param([string]$Message)
    Write-Host "✅ $Message" -ForegroundColor Green
}

function Write-Error-Custom {
    param([string]$Message)
    Write-Host "❌ $Message" -ForegroundColor Red
}

function Write-Info {
    param([string]$Message)
    Write-Host "ℹ️  $Message" -ForegroundColor Yellow
}

# Banner
Write-Host @"

╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🚀 Déploiement n8n sur Cloudflare Workers              ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝

"@ -ForegroundColor Magenta

# Vérifier Node.js
Write-Step "Vérification de Node.js"
try {
    $nodeVersion = node --version
    Write-Success "Node.js installé : $nodeVersion"
} catch {
    Write-Error-Custom "Node.js n'est pas installé"
    Write-Info "Téléchargez Node.js depuis : https://nodejs.org"
    exit 1
}

# Vérifier/Installer Wrangler
Write-Step "Vérification de Wrangler CLI"
try {
    $wranglerVersion = wrangler --version 2>&1
    Write-Success "Wrangler installé : $wranglerVersion"
} catch {
    Write-Info "Wrangler n'est pas installé, installation en cours..."
    npm install -g wrangler
    Write-Success "Wrangler installé avec succès"
}

# Vérifier la connexion Cloudflare
Write-Step "Vérification de la connexion Cloudflare"
try {
    $whoami = wrangler whoami 2>&1
    if ($whoami -like "*not authenticated*" -or $whoami -like "*Not logged in*") {
        Write-Info "Non connecté à Cloudflare"
        $login = Read-Host "Voulez-vous vous connecter maintenant? (y/n)"
        if ($login -eq "y") {
            wrangler login
            Write-Success "Connecté à Cloudflare"
        } else {
            Write-Error-Custom "Connexion Cloudflare requise"
            exit 1
        }
    } else {
        Write-Success "Déjà connecté à Cloudflare"
    }
} catch {
    Write-Info "Connexion à Cloudflare requise"
    wrangler login
}

# Installer les dépendances npm
Write-Step "Installation des dépendances npm"
if (Test-Path "package.json") {
    npm install
    Write-Success "Dépendances installées"
} else {
    Write-Error-Custom "package.json introuvable"
    exit 1
}

# Créer la base D1
Write-Step "Configuration de la base de données D1"
$createDb = Read-Host "Créer une nouvelle base de données D1? (y/n)"
if ($createDb -eq "y") {
    try {
        $dbOutput = wrangler d1 create n8n-workflows 2>&1
        Write-Success "Base de données D1 créée"
        Write-Host "`n$dbOutput" -ForegroundColor Gray
        Write-Info "Copiez le database_id et mettez-le à jour dans wrangler.toml"
        Read-Host "Appuyez sur Entrée après avoir mis à jour wrangler.toml"
    } catch {
        Write-Info "La base existe peut-être déjà, continuons..."
    }
}

# Créer le namespace KV
Write-Step "Configuration du stockage KV"
$createKv = Read-Host "Créer un namespace KV pour le cache? (y/n)"
if ($createKv -eq "y") {
    try {
        $kvOutput = wrangler kv:namespace create N8N_CACHE 2>&1
        Write-Success "Namespace KV créé"
        Write-Host "`n$kvOutput" -ForegroundColor Gray
        Write-Info "Copiez l'id du namespace et mettez-le à jour dans wrangler.toml"
        Read-Host "Appuyez sur Entrée après avoir mis à jour wrangler.toml"
    } catch {
        Write-Info "Le namespace existe peut-être déjà, continuons..."
    }
}

# Créer le bucket R2
Write-Step "Configuration du stockage R2"
$createR2 = Read-Host "Créer un bucket R2 pour les fichiers? (y/n)"
if ($createR2 -eq "y") {
    try {
        wrangler r2 bucket create n8n-files
        Write-Success "Bucket R2 créé"
    } catch {
        Write-Info "Le bucket existe peut-être déjà, continuons..."
    }
}

# Configuration des secrets
Write-Step "Configuration des secrets"
$configSecrets = Read-Host "Voulez-vous configurer les secrets maintenant? (y/n)"
if ($configSecrets -eq "y") {
    Write-Info "Configuration des secrets (appuyez sur Entrée pour passer si déjà configuré)"
    
    Write-Host "`n🔑 DB_PASSWORD (mot de passe Supabase):"
    try { wrangler secret put DB_PASSWORD } catch { Write-Info "Secret déjà configuré ou ignoré" }
    
    Write-Host "`n🔑 N8N_ENCRYPTION_KEY (clé de chiffrement):"
    try { wrangler secret put N8N_ENCRYPTION_KEY } catch { Write-Info "Secret déjà configuré ou ignoré" }
    
    Write-Success "Secrets configurés"
}

# Vérifier la configuration
Write-Step "Vérification de la configuration"
$backendUrl = Read-Host "Quelle est l'URL de votre instance n8n backend? (ex: https://n8n.railway.app)"
if ($backendUrl) {
    Write-Info "Mise à jour de src/index.js avec l'URL backend..."
    $indexContent = Get-Content "src/index.js" -Raw
    $indexContent = $indexContent -replace "const N8N_BACKEND_URL = '.*';", "const N8N_BACKEND_URL = '$backendUrl';"
    Set-Content "src/index.js" -Value $indexContent
    Write-Success "URL backend mise à jour"
}

# Test en local
Write-Info "`nVoulez-vous tester le Worker en local avant de déployer?"
$testLocal = Read-Host "(y/n)"
if ($testLocal -eq "y") {
    Write-Info "Lancement du Worker en local..."
    Write-Info "Appuyez sur Ctrl+C pour arrêter et continuer"
    Write-Host "URL locale : http://localhost:8787`n" -ForegroundColor Cyan
    try {
        npm run dev
    } catch {
        Write-Info "Test local terminé"
    }
}

# Déploiement
Write-Step "Déploiement sur Cloudflare"
$deploy = Read-Host "Prêt à déployer sur Cloudflare? (y/n)"
if ($deploy -eq "y") {
    try {
        npm run deploy
        Write-Success "Déploiement réussi ! 🎉"
    } catch {
        Write-Error-Custom "Erreur lors du déploiement"
        exit 1
    }
} else {
    Write-Info "Déploiement annulé"
    exit 0
}

# Résumé final
Write-Host @"

╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   ✅ Déploiement terminé avec succès !                    ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝

📋 Prochaines étapes:

1. Récupérez votre URL Worker dans la console Cloudflare
2. Configurez vos webhooks n8n pour utiliser cette URL
3. Testez vos webhooks

📊 Monitoring:
   npm run tail          # Voir les logs en temps réel
   
🌐 Dashboard:
   https://dash.cloudflare.com

📚 Documentation:
   - Guide complet : CLOUDFLARE_DEPLOYMENT.md
   - Dépannage : CLOUDFLARE_DEPLOYMENT.md#dépannage

🎉 Félicitations ! Votre n8n est maintenant sur Cloudflare Edge Network !

"@ -ForegroundColor Green

Write-Host "Appuyez sur une touche pour quitter..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
