import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import app, { ensureDbReady } from './app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');
const PORT = Number(process.env.PORT) || 5000;

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(distDir, 'index.html'));
  });
}

async function startServer() {
  await ensureDbReady();
  app.listen(PORT, () => {
    console.log(`[API] Portfolio backend listening on http://localhost:${PORT}`);
  });
}

startServer();
