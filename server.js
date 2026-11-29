// Dinner Planner server
// Serves the static frontend and proxies AI recipe generation to the chosen provider:
// Mistral, OpenAI (ChatGPT), Anthropic (Claude), Google (Gemini) or a local LM Studio model.
// Provider API keys are read from environment variables (or a .env file next to this
// script) and are never sent to the browser.

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const MAX_BODY_BYTES = 10 * 1024; // 10 KB is far more than an ingredient list needs
const UPSTREAM_TIMEOUT_MS = 60 * 1000;
const LOCAL_TIMEOUT_MS = 3 * 60 * 1000; // local models can be slow
const LOCAL_PING_TIMEOUT_MS = 2000;

// Minimal .env loader: fills missing env vars from a .env file, no dependencies
function loadEnvFile() {
    const envPath = path.join(ROOT, '.env');
    let content;
    try {
        content = fs.readFileSync(envPath, 'utf8');
    } catch {
        return;
    }
    for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eq = trimmed.indexOf('=');
        if (eq === -1) continue;
        const key = trimmed.slice(0, eq).trim();
        let value = trimmed.slice(eq + 1).trim();
        if ((value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
        }
        if (!(key in process.env)) {
            process.env[key] = value;
        }
    }
}
loadEnvFile();

// ============================================
// AI PROVIDERS
// ============================================

// Each provider knows how to build its upstream request and extract the text
// answer from its response. Cloud providers require an API key; LM Studio is local.
const PROVIDERS = {
    mistral: {
        label: 'Mistral',
        keyEnv: 'MISTRAL_API_KEY',
        model: () => process.env.MISTRAL_MODEL || 'mistral-small-latest',
        request: (apiKey, model, prompt) => ({
            url: 'https://api.mistral.ai/v1/chat/completions',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: { model, messages: [{ role: 'user', content: prompt }], temperature: 0.7 }
        }),
        extract: data => data.choices[0].message.content
    },
    openai: {
        label: 'OpenAI (ChatGPT)',
        keyEnv: 'OPENAI_API_KEY',
        model: () => process.env.OPENAI_MODEL || 'gpt-4o-mini',
        request: (apiKey, model, prompt) => ({
            url: 'https://api.openai.com/v1/chat/completions',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: { model, messages: [{ role: 'user', content: prompt }], temperature: 0.7 }
        }),
        extract: data => data.choices[0].message.content
    },
    anthropic: {
        label: 'Anthropic (Claude)',
        keyEnv: 'ANTHROPIC_API_KEY',
        model: () => process.env.ANTHROPIC_MODEL || 'claude-3-5-haiku-latest',
        request: (apiKey, model, prompt) => ({
            url: 'https://api.anthropic.com/v1/messages',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01'
            },
            body: { model, max_tokens: 4096, temperature: 0.7, messages: [{ role: 'user', content: prompt }] }
        }),
        extract: data => data.content[0].text
    },
    google: {
        label: 'Google (Gemini)',
        keyEnv: 'GOOGLE_API_KEY',
        model: () => process.env.GOOGLE_MODEL || 'gemini-2.0-flash',
        request: (apiKey, model, prompt) => ({
            url: `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
            headers: { 'Content-Type': 'application/json' },
            body: {
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { temperature: 0.7 }
            }
        }),
        extract: data => data.candidates[0].content.parts[0].text
    },
    lmstudio: {
        label: 'LM Studio (local)',
        keyEnv: null, // no key needed for a local model
        model: () => process.env.LMSTUDIO_MODEL || null,
        request: (_apiKey, model, prompt) => ({
            url: lmstudioUrl() + '/v1/chat/completions',
            headers: { 'Content-Type': 'application/json' },
            body: { model, messages: [{ role: 'user', content: prompt }], temperature: 0.7, stream: false }
        }),
        extract: data => data.choices[0].message.content
    }
};

function lmstudioUrl() {
    let base = (process.env.LMSTUDIO_URL || 'http://localhost:1234').trim().replace(/\/+$/, '');
    if (base.endsWith('/v1')) base = base.slice(0, -3);
    return base;
}

function isConfigured(id) {
    const provider = PROVIDERS[id];
    if (!provider) return false;
    return !provider.keyEnv || Boolean(process.env[provider.keyEnv]);
}

// LM Studio is only offered when it answers AND has at least one model loaded
async function lmstudioReachable() {
    try {
        const response = await fetch(lmstudioUrl() + '/v1/models', { signal: AbortSignal.timeout(LOCAL_PING_TIMEOUT_MS) });
        if (!response.ok) return false;
        const data = await response.json();
        return Array.isArray(data.data) && data.data.length > 0;
    } catch {
        return false;
    }
}

// LM Studio: candidate models to try, best first. The configured model wins;
// otherwise rank chat models (loaded before not-yet-loaded) and skip embeddings.
async function localModelCandidates() {
    if (process.env.LMSTUDIO_MODEL) return [process.env.LMSTUDIO_MODEL];
    const candidates = [];
    try {
        const response = await fetch(lmstudioUrl() + '/api/v0/models', { signal: AbortSignal.timeout(LOCAL_PING_TIMEOUT_MS) });
        if (response.ok) {
            const data = await response.json();
            const chatModels = (data.data || []).filter(m => m.type === 'llm' || m.type === 'vlm');
            candidates.push(...chatModels.filter(m => m.state === 'loaded').map(m => m.id));
            candidates.push(...chatModels.filter(m => m.state !== 'loaded').map(m => m.id));
        }
    } catch {
        // REST API unavailable; fall back to the OpenAI-compatible list below
    }
    if (candidates.length === 0) {
        try {
            const response = await fetch(lmstudioUrl() + '/v1/models', { signal: AbortSignal.timeout(LOCAL_PING_TIMEOUT_MS) });
            if (response.ok) {
                const data = await response.json();
                candidates.push(...(data.data || [])
                    .map(m => m.id)
                    .filter(id => !/embed|whisper|tts|rerank/i.test(id)));
            }
        } catch {
            // handled by the caller: empty candidate list
        }
    }
    return [...new Set(candidates)];
}

// Which providers can be used right now; labels only, no secrets
async function availableProviders() {
    const checks = Object.keys(PROVIDERS).map(async id => {
        if (id === 'lmstudio') {
            return (await lmstudioReachable()) ? { id, label: PROVIDERS[id].label } : null;
        }
        return isConfigured(id) ? { id, label: PROVIDERS[id].label } : null;
    });
    return (await Promise.all(checks)).filter(Boolean);
}

function buildPrompt(ingredients) {
    return `You are a cooking assistant for a dinner planner app. The user has these ingredients: ${ingredients.join(', ')}.

Suggest 3 dinner recipes the user can cook, prioritizing recipes that use what they have. For each recipe:
- "name" must have both "pl" (Polish) and "en" (English) translations
- "ingredients" is a list where each item has "name" (with "pl" and "en"), "amount" (number), "unit" (string), "required" (true for essential, false for optional)
- every ingredient the user has should NOT be listed as missing, so only include ingredients actually needed for the recipe
- "prepTime" in minutes (max 60), "servings" (number), "instructions" with "pl" and "en" (2-3 sentences each)
- each recipe needs a unique "id" in kebab-case

Return ONLY a valid JSON array, no markdown, no code fences, no explanations.`;
}

// Coerce a value into the {pl, en} shape the frontend expects. Small local
// models often return a plain string; "Polish / English" splits into the pair.
function bilingual(value) {
    if (value && typeof value === 'object' && typeof value.pl === 'string' && typeof value.en === 'string') {
        return { pl: value.pl, en: value.en };
    }
    if (typeof value === 'string' && value.trim()) {
        const text = value.trim();
        const slash = text.indexOf(' / ');
        if (slash > 0 && slash < text.length - 3) {
            return { pl: text.slice(0, slash).trim(), en: text.slice(slash + 3).trim() };
        }
        return { pl: text, en: text };
    }
    return { pl: '', en: '' };
}

// Coerce AI recipes into the exact shape the frontend relies on
function normalizeRecipes(recipes) {
    return recipes.map((recipe, index) => ({
        id: typeof recipe.id === 'string' && recipe.id ? recipe.id : `ai-recipe-${index + 1}`,
        name: bilingual(recipe.name),
        ingredients: (Array.isArray(recipe.ingredients) ? recipe.ingredients : []).map(ing => ({
            name: bilingual(ing && ing.name),
            amount: ing && typeof ing.amount === 'number' ? ing.amount : 1,
            unit: ing && typeof ing.unit === 'string' ? ing.unit : '',
            required: Boolean(ing && ing.required)
        })),
        prepTime: typeof recipe.prepTime === 'number' ? recipe.prepTime : 30,
        servings: typeof recipe.servings === 'number' ? recipe.servings : 2,
        instructions: bilingual(recipe.instructions)
    }));
}

// Parse the model's answer into an array. Local models often add prose around
// the JSON or leave trailing commas, so repair both before parsing.
function parseRecipeArray(content) {
    const start = content.indexOf('[');
    const end = content.lastIndexOf(']');
    if (start === -1 || end === -1 || end <= start) {
        throw new Error('AI response contains no JSON array');
    }
    const json = content.slice(start, end + 1).replace(/,\s*([}\]])/g, '$1');
    return JSON.parse(json);
}

// One chat completion attempt against a provider; returns the parsed recipe array
async function chatCompletion(provider, model, prompt, timeout) {
    const { url, headers, body } = provider.request(
        provider.keyEnv ? process.env[provider.keyEnv] : '',
        model,
        prompt
    );

    let response;
    try {
        response = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(timeout)
        });
    } catch (error) {
        if (provider === PROVIDERS.lmstudio) {
            throw Object.assign(new Error(`Cannot reach local LM Studio at ${lmstudioUrl()}. Is its server running?`), { statusCode: 502 });
        }
        throw Object.assign(new Error(`Could not reach ${provider.label}: ${error.message}`), { statusCode: 502 });
    }

    if (!response.ok) {
        const status = response.status;
        if (status === 401 || status === 403) {
            throw Object.assign(new Error(`${provider.label} rejected the configured API key`), { statusCode: 500 });
        }
        throw Object.assign(new Error(`${provider.label} API error: ${status}`), { statusCode: 502 });
    }

    const data = await response.json();
    const content = provider.extract(data).trim().replace(/^```(json)?\s*|\s*```$/g, '');
    const parsed = parseRecipeArray(content);
    if (!Array.isArray(parsed)) {
        throw new Error('AI response is not a recipe array');
    }
    return normalizeRecipes(parsed);
}

// Call the chosen provider and return the parsed recipe array
async function callProvider(id, ingredients) {
    const provider = PROVIDERS[id];
    const prompt = buildPrompt(ingredients);
    const timeout = id === 'lmstudio' ? LOCAL_TIMEOUT_MS : UPSTREAM_TIMEOUT_MS;

    if (id === 'lmstudio') {
        const candidates = await localModelCandidates();
        if (candidates.length === 0) {
            throw Object.assign(new Error('No chat model available in LM Studio. Load one in the app and try again.'), { statusCode: 502 });
        }
        let lastError;
        for (const model of candidates) {
            try {
                return await chatCompletion(provider, model, prompt, timeout);
            } catch (error) {
                lastError = error;
                if (error.statusCode !== 400) throw error;
                // 400 usually means this model cannot serve chat requests; try the next
            }
        }
        throw lastError;
    }

    return chatCompletion(provider, provider.model(), prompt, timeout);
}

// ============================================
// STATIC FILE SERVING
// ============================================

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.ico': 'image/x-icon'
};

// Serve a static file, refusing any path that escapes the project directory
function serveStatic(req, res, urlPath) {
    let pathname;
    try {
        pathname = decodeURIComponent(new URL(urlPath, 'http://localhost').pathname);
    } catch {
        res.writeHead(400).end('Bad request');
        return;
    }
    if (pathname === '/') pathname = '/index.html';
    // Refuse .env and dotfiles explicitly, even though traversal is blocked below
    if (pathname.includes('/.') || pathname.startsWith('.')) {
        res.writeHead(403).end('Forbidden');
        return;
    }

    const filePath = path.normalize(path.join(ROOT, pathname));
    if (!filePath.startsWith(ROOT + path.sep) && filePath !== ROOT) {
        res.writeHead(403).end('Forbidden');
        return;
    }

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            res.writeHead(404).end('Not found');
            return;
        }
        res.writeHead(200, {
            'Content-Type': MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
            'Content-Length': stats.size,
            'Cache-Control': 'no-cache'
        });
        fs.createReadStream(filePath).pipe(res);
    });
}

// ============================================
// API HANDLERS
// ============================================

// Read the request body up to MAX_BODY_BYTES, rejecting anything larger
function readBody(req) {
    return new Promise((resolve, reject) => {
        let size = 0;
        const chunks = [];
        req.on('data', chunk => {
            size += chunk.length;
            if (size > MAX_BODY_BYTES) {
                reject(new Error('Body too large'));
                req.destroy();
                return;
            }
            chunks.push(chunk);
        });
        req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
        req.on('error', reject);
    });
}

function sendJson(res, statusCode, payload) {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(payload));
}

// GET /api/providers -> { providers: [{ id, label }] }
async function handleProviders(res) {
    sendJson(res, 200, { providers: await availableProviders() });
}

// POST /api/generate-recipes  { "ingredients": [...], "provider": "mistral" }
async function handleGenerate(req, res) {
    let body;
    try {
        body = JSON.parse(await readBody(req));
    } catch {
        sendJson(res, 400, { error: 'Invalid JSON body' });
        return;
    }

    const ingredients = body.ingredients;
    if (!Array.isArray(ingredients) || ingredients.length === 0 ||
        ingredients.length > 50 ||
        !ingredients.every(i => typeof i === 'string' && i.length > 0 && i.length <= 100)) {
        sendJson(res, 400, { error: 'ingredients must be a non-empty array of short strings (max 50)' });
        return;
    }

    const providerId = body.provider;
    if (!PROVIDERS[providerId]) {
        sendJson(res, 400, { error: 'Unknown provider' });
        return;
    }
    if (!isConfigured(providerId)) {
        sendJson(res, 400, { error: `No API key configured for ${PROVIDERS[providerId].label}. Set ${PROVIDERS[providerId].keyEnv} in the .env file.` });
        return;
    }

    try {
        const recipes = await callProvider(providerId, ingredients);
        sendJson(res, 200, { recipes });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        console.error(`AI generation failed (${providerId}):`, error.message);
        sendJson(res, statusCode, { error: 'AI generation failed. Please try again later.' });
    }
}

// ============================================
// SERVER
// ============================================

const server = http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/api/generate-recipes') {
        handleGenerate(req, res);
        return;
    }
    if (req.method === 'GET' && req.url === '/api/providers') {
        handleProviders(res);
        return;
    }
    if (req.method === 'GET') {
        serveStatic(req, res, req.url);
        return;
    }
    res.writeHead(405, { 'Allow': 'GET, POST' }).end('Method not allowed');
});

server.listen(PORT, HOST, async () => {
    console.log(`Dinner Planner running at http://localhost:${PORT}`);
    const available = await availableProviders();
    if (available.length === 0) {
        console.log('Warning: no AI provider is available. Add an API key to .env, or start the LM Studio server with a model loaded.');
    } else {
        console.log(`Available AI providers: ${available.map(p => p.id).join(', ')}`);
    }
});
