import express from 'express';
import path from 'path';
import url from 'url';
import { setupAuth, isAuthenticated } from './server/replitAuth.js';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 5000;
const app = express();

// Express middleware setup
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'static'), {
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
}));

function pickProvider(req) {
  return (req.headers['x-provider'] || process.env.PROVIDER || 'openai').toLowerCase();
}

function pickKey(req, envVarName) {
  // Check user-provided key first, then environment variables
  const userKey = req.headers['x-user-api-key'];
  if (userKey) return userKey;
  
  // For Gemini, also check GOOGLE_API_KEY as fallback
  if (envVarName === 'GEMINI_API_KEY') {
    return process.env['GEMINI_API_KEY'] || process.env['GOOGLE_API_KEY'] || '';
  }
  
  return process.env[envVarName] || '';
}

// API endpoints
app.post('/api/describe', async (req, res) => {
  const { imageBase64, mimeType, prompt } = req.body;
  const provider = pickProvider(req);
  try {
    if (provider === 'gemini') {
      const apiKey = pickKey(req, 'GEMINI_API_KEY');
      if (!apiKey) return res.status(401).json({ error: 'Missing GEMINI_API_KEY' });
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
        method: 'POST',
        headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            role: 'user',
            parts: [
              { text: prompt || 'Describe this image in extreme detail…' },
              { inline_data: { mime_type: mimeType || 'image/png', data: imageBase64 || '' } }
            ]
          }]
        })
      });
      const txt = await r.text();
      if (!r.ok) return res.status(r.status).json({ error: txt });
      const j = JSON.parse(txt);
      const description = j?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return res.json({ description });
    } else {
      const apiKey = pickKey(req, 'OPENAI_API_KEY');
      if (!apiKey) return res.status(401).json({ error: 'Missing OPENAI_API_KEY' });
      const r = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{
            role: 'user',
            content: [
              { type: 'text', text: prompt || 'Describe this image in extreme detail…' },
              { type: 'image_url', image_url: { url: `data:${mimeType || 'image/png'};base64,${imageBase64 || ''}` } }
            ]
          }],
          temperature: 0.2
        })
      });
      const txt = await r.text();
      if (!r.ok) return res.status(r.status).json({ error: txt });
      const j = JSON.parse(txt);
      const description = j?.choices?.[0]?.message?.content || '';
      return res.json({ description });
    }
  } catch (e) {
    return res.status(500).json({ error: e?.message || 'describe failed' });
  }
});

app.post('/api/generate', async (req, res) => {
  const { prompt, size = '1024x1792', transparent = true } = req.body;
  const provider = pickProvider(req);
  try {
    if (provider === 'gemini') {
      const apiKey = pickKey(req, 'GEMINI_API_KEY');
      if (!apiKey) return res.status(401).json({ error: 'Missing GEMINI_API_KEY' });
      // Note: Gemini image generation through AI Studio API is currently limited
      // For now, we'll return an error directing users to use OpenAI
      return res.status(501).json({ error: 'Gemini image generation is not currently supported. Please use OpenAI provider.' });
    } else {
      const apiKey = pickKey(req, 'OPENAI_API_KEY');
      if (!apiKey) return res.status(401).json({ error: 'Missing OPENAI_API_KEY' });
      const r = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'dall-e-3', prompt, size, response_format: 'b64_json' })
      });
      const txt = await r.text();
      if (!r.ok) return res.status(r.status).json({ error: txt });
      const j = JSON.parse(txt);
      const b64 = j?.data?.[0]?.b64_json;
      if (!b64) return res.status(502).json({ error: 'No image bytes' });
      return res.json({ dataUrl: `data:image/png;base64,${b64}` });
    }
  } catch (e) {
    return res.status(500).json({ error: e?.message || 'generate failed' });
  }
});

// Initialize authentication and start server
async function startServer() {
  try {
    // Set up authentication system
    await setupAuth(app);
    
    // Start server
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`DeckCraft V26 Fixed running at http://0.0.0.0:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();