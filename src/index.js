/**
 * n8n Cloudflare Workers Proxy
 * 
 * Cette Worker sert de proxy/orchestrateur pour n8n déployé ailleurs
 * et gère les webhooks avec Durable Objects pour la persistance
 */

import { Hono } from 'hono';

const app = new Hono();

// Configuration : URL du backend n8n (Render par défaut ou variable d'environnement)
const DEFAULT_N8N_BACKEND_URL = 'https://n8n-ic76.onrender.com';

const getBackendUrl = (c) => c.env?.N8N_BACKEND_URL || DEFAULT_N8N_BACKEND_URL;

// Page d'accueil
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>n8n on Cloudflare</title>
      <style>
        body {
          font-family: system-ui;
          max-width: 800px;
          margin: 50px auto;
          padding: 20px;
        }
        .status { padding: 20px; background: #f0f0f0; border-radius: 8px; }
        .success { background: #d4edda; color: #155724; }
      </style>
    </head>
    <body>
      <h1>🚀 n8n sur Cloudflare</h1>
      <div class="status success">
        <h2>✅ Worker active</h2>
        <p>Cette Worker Cloudflare gère vos webhooks n8n avec des performances optimales.</p>
      </div>
      <h3>Endpoints disponibles:</h3>
      <ul>
        <li><code>GET /health</code> - Vérifier le statut</li>
        <li><code>POST /webhook/*</code> - Recevoir les webhooks</li>
        <li><code>GET /proxy/*</code> - Proxy vers l'instance n8n</li>
      </ul>
    </body>
    </html>
  `);
});

// Health check
app.get('/health', (c) => {
  return c.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    worker: 'n8n-cloudflare',
    version: '1.0.0'
  });
});

// Webhook handler avec cache KV
app.post('/webhook/:workflowId', async (c) => {
  const workflowId = c.req.param('workflowId');
  const body = await c.req.text();
  
  try {
    // Log du webhook dans KV pour debugging
    if (c.env.N8N_CACHE) {
      const key = `webhook:${workflowId}:${Date.now()}`;
      await c.env.N8N_CACHE.put(key, body, {
        expirationTtl: 3600 // 1 heure
      });
    }
    
    // Forward vers l'instance n8n backend
    const backendUrl = getBackendUrl(c);
    const response = await fetch(`${backendUrl}/webhook/${workflowId}`, {
      method: 'POST',
      headers: c.req.header(),
      body: body
    });
    
    return new Response(response.body, {
      status: response.status,
      headers: response.headers
    });
    
  } catch (error) {
    console.error('Webhook error:', error);
    return c.json({ 
      error: 'Webhook processing failed',
      workflowId,
      message: error.message 
    }, 500);
  }
});

// Proxy général vers n8n backend
app.all('/proxy/*', async (c) => {
  const path = c.req.path.replace('/proxy', '');
  
  try {
    const backendUrl = getBackendUrl(c);
    const response = await fetch(`${backendUrl}${path}`, {
      method: c.req.method,
      headers: c.req.header(),
      body: c.req.method !== 'GET' ? await c.req.text() : undefined
    });
    
    return new Response(response.body, {
      status: response.status,
      headers: response.headers
    });
    
  } catch (error) {
    return c.json({ error: 'Proxy error', message: error.message }, 502);
  }
});

// Durable Object pour gérer l'état des workflows
export class N8NState {
  constructor(state, env) {
    this.state = state;
    this.env = env;
  }
  
  async fetch(request) {
    const url = new URL(request.url);
    
    switch (url.pathname) {
      case '/state':
        // Récupérer l'état
        const state = await this.state.storage.get('workflow-state') || {};
        return new Response(JSON.stringify(state), {
          headers: { 'Content-Type': 'application/json' }
        });
        
      case '/update':
        // Mettre à jour l'état
        const data = await request.json();
        await this.state.storage.put('workflow-state', data);
        return new Response('OK');
        
      default:
        return new Response('Not Found', { status: 404 });
    }
  }
}

export default app;
