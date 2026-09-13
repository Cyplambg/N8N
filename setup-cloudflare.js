#!/usr/bin/env node

/**
 * Script de configuration automatique pour déployer n8n sur Cloudflare
 */

const { execSync } = require('child_process');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function prompt(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

function runCommand(command, description) {
  console.log(`\n🔄 ${description}...`);
  try {
    const output = execSync(command, { encoding: 'utf-8' });
    console.log(`✅ ${description} - OK`);
    return output;
  } catch (error) {
    console.error(`❌ Erreur: ${error.message}`);
    return null;
  }
}

async function main() {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🚀 Configuration n8n sur Cloudflare                     ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);

  // Vérifier si wrangler est installé
  console.log('\n📦 Vérification des prérequis...');
  
  try {
    execSync('wrangler --version', { encoding: 'utf-8' });
    console.log('✅ Wrangler est installé');
  } catch {
    console.log('❌ Wrangler n\'est pas installé');
    console.log('\n📥 Installation de Wrangler...');
    runCommand('npm install -g wrangler', 'Installation de Wrangler');
  }

  // Login Cloudflare
  console.log('\n🔐 Connexion à Cloudflare...');
  const shouldLogin = await prompt('Voulez-vous vous connecter à Cloudflare maintenant? (y/n): ');
  
  if (shouldLogin.toLowerCase() === 'y') {
    runCommand('wrangler login', 'Connexion Cloudflare');
  }

  // Créer la base de données D1
  console.log('\n🗄️  Configuration de la base de données D1...');
  const createDb = await prompt('Créer une nouvelle base de données D1? (y/n): ');
  
  if (createDb.toLowerCase() === 'y') {
    const dbOutput = runCommand(
      'wrangler d1 create n8n-workflows',
      'Création de la base D1'
    );
    
    if (dbOutput) {
      console.log('\n📝 Copiez le database_id et mettez-le à jour dans wrangler.toml');
      console.log(dbOutput);
    }
  }

  // Créer le namespace KV
  console.log('\n🔑 Configuration du stockage KV...');
  const createKv = await prompt('Créer un namespace KV pour le cache? (y/n): ');
  
  if (createKv.toLowerCase() === 'y') {
    const kvOutput = runCommand(
      'wrangler kv:namespace create N8N_CACHE',
      'Création du namespace KV'
    );
    
    if (kvOutput) {
      console.log('\n📝 Copiez l\'id du namespace et mettez-le à jour dans wrangler.toml');
      console.log(kvOutput);
    }
  }

  // Créer le bucket R2
  console.log('\n📦 Configuration du stockage R2...');
  const createR2 = await prompt('Créer un bucket R2 pour les fichiers? (y/n): ');
  
  if (createR2.toLowerCase() === 'y') {
    runCommand(
      'wrangler r2 bucket create n8n-files',
      'Création du bucket R2'
    );
  }

  // Configuration des secrets
  console.log('\n🔒 Configuration des secrets...');
  const configSecrets = await prompt('Voulez-vous configurer les secrets maintenant? (y/n): ');
  
  if (configSecrets.toLowerCase() === 'y') {
    console.log('\n📝 Vous allez configurer les secrets un par un...');
    console.log('Commandes à exécuter:');
    console.log('  wrangler secret put DB_PASSWORD');
    console.log('  wrangler secret put N8N_ENCRYPTION_KEY');
    console.log('  wrangler secret put SUPABASE_PASSWORD');
    
    const runNow = await prompt('\nExécuter maintenant? (y/n): ');
    if (runNow.toLowerCase() === 'y') {
      runCommand('wrangler secret put DB_PASSWORD', 'Configuration DB_PASSWORD');
      runCommand('wrangler secret put N8N_ENCRYPTION_KEY', 'Configuration N8N_ENCRYPTION_KEY');
      runCommand('wrangler secret put SUPABASE_PASSWORD', 'Configuration SUPABASE_PASSWORD');
    }
  }

  // Installation des dépendances
  console.log('\n📦 Installation des dépendances npm...');
  runCommand('npm install', 'Installation des dépendances');

  // Résumé
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   ✅ Configuration terminée !                             ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝

📋 Prochaines étapes:

1. Mettez à jour wrangler.toml avec vos IDs (database_id, kv id)

2. Déployez n8n sur Railway/Render:
   - Suivez le guide RAILWAY_DEPLOYMENT.md
   - Récupérez l'URL de votre instance

3. Mettez à jour src/index.js:
   - Remplacez N8N_BACKEND_URL par votre URL Railway/Render

4. Testez en local:
   npm run dev

5. Déployez sur Cloudflare:
   npm run deploy

🌐 Votre architecture finale:
   ┌─────────────────┐
   │  Cloudflare     │  ← Webhooks ultra-rapides
   │  Workers        │  ← Cache KV
   └────────┬────────┘
            │
            ▼
   ┌─────────────────┐
   │  Railway/Render │  ← Instance n8n principale
   │  + Supabase DB  │  ← Stockage PostgreSQL
   └─────────────────┘

📚 Documentation:
   - Cloudflare Workers: https://developers.cloudflare.com/workers/
   - Wrangler CLI: https://developers.cloudflare.com/workers/wrangler/
  `);

  rl.close();
}

main().catch(console.error);
