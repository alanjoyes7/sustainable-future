import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import 'dotenv/config';
import { classifyWithGemini } from './gemini.ts';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '7mb' }));
  app.post('/api/classify', async (req, res) => {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      res.status(503).json({ error: 'Remote classification is disabled' });
      return;
    }
    const input = req.body?.input;
    const validText = typeof input === 'string' && input.trim().length > 0 && input.length <= 500;
    const validImage = input && typeof input.data === 'string' &&
      input.data.length > 0 && input.data.length <= 6_000_000 &&
      ['image/jpeg', 'image/png', 'image/webp'].includes(input.mimeType);
    if (!validText && !validImage) {
      res.status(400).json({ error: 'Supply a supported image or short description' });
      return;
    }
    try {
      res.json(await classifyWithGemini(input, key));
    } catch {
      res.status(502).json({ error: 'Remote classification is temporarily unavailable' });
    }
  });
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  const frontendPath = path.join(process.cwd(), 'frontend');

  // Vite middleware for development
  if (process.argv.includes('--dev')) {
    const vite = await createViteServer({
      root: frontendPath,
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(frontendPath, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
