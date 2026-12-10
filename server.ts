import 'dotenv/config';
import express from 'express';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  processBuddyChat,
  processBuddyTranscribe,
  processBuddyTts,
} from './api/_lib/buddy.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PYTHON_SCRIPT = path.resolve(__dirname, 'english_game.py');

const ALLOWED_TOPICS = new Set([
  'all',
  'home',
  'family',
  'school',
  'actions',
  'body',
  'food',
  'animals',
  'nature',
  'clothes',
  'places',
]);
const ALLOWED_MODES = new Set([
  'match',
  'missing',
  'scramble',
  'listen',
  'sentence',
  'urdu_en',
  'flash',
  'memory',
  'mix',
]);

function runPython(args: string[], stdinPayload?: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn('python3', [PYTHON_SCRIPT, ...args], {
      cwd: __dirname,
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString('utf8');
    });

    child.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString('utf8');
    });

    child.on('error', (err) => {
      reject(err);
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve(stdout);
      } else {
        reject(new Error(stderr || `Python exited with code ${code}`));
      }
    });

    if (stdinPayload !== undefined) {
      child.stdin.write(stdinPayload);
    }
    child.stdin.end();
  });
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '10mb' }));

  app.get('/api/words', async (req, res) => {
    try {
      const rawTopic = typeof req.query.topic === 'string' ? req.query.topic : 'all';
      const topic = ALLOWED_TOPICS.has(rawTopic) ? rawTopic : 'all';
      const output = await runPython(['--words', '--topic', topic]);
      res.json(JSON.parse(output));
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Could not load words from Python.',
      });
    }
  });

  app.get('/api/round', async (req, res) => {
    try {
      const rawTopic = typeof req.query.topic === 'string' ? req.query.topic : 'all';
      const rawMode = typeof req.query.mode === 'string' ? req.query.mode : 'match';
      const rawCount = Number(req.query.count ?? 6);

      const topic = ALLOWED_TOPICS.has(rawTopic) ? rawTopic : 'all';
      const mode = ALLOWED_MODES.has(rawMode) ? rawMode : 'match';
      const count = Number.isFinite(rawCount)
        ? Math.max(1, Math.min(25, Math.floor(rawCount)))
        : 6;

      const output = await runPython([
        '--round',
        '--topic',
        topic,
        '--mode',
        mode,
        '--count',
        String(count),
      ]);
      res.json(JSON.parse(output));
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Could not create game round in Python.',
      });
    }
  });

  app.post('/api/check', async (req, res) => {
    try {
      const body = req.body ?? {};
      const payload = JSON.stringify({
        mode: typeof body.mode === 'string' ? body.mode : 'match',
        word: typeof body.word === 'string' ? body.word : '',
        guess: typeof body.guess === 'string' ? body.guess : '',
        hidden_index:
          typeof body.hidden_index === 'number' && Number.isInteger(body.hidden_index)
            ? body.hidden_index
            : null,
      });

      const output = await runPython(['--check'], payload);
      res.json(JSON.parse(output));
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Could not check answer in Python.',
      });
    }
  });

  app.get('/api/python-source', async (_req, res) => {
    try {
      const source = await fs.readFile(PYTHON_SCRIPT, 'utf8');
      res.json({ filename: 'english_game.py', source });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Could not read english_game.py.',
      });
    }
  });

  app.get('/api/download-python', async (_req, res) => {
    try {
      const source = await fs.readFile(PYTHON_SCRIPT, 'utf8');
      res.setHeader('Content-Type', 'text/x-python; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="english_game.py"');
      res.send(source);
    } catch {
      res.status(500).send('Could not read english_game.py');
    }
  });

  app.post('/api/buddy/chat', async (req, res) => {
    const result = await processBuddyChat(req.body);
    res.status(result.status).json(result.body);
  });

  app.post('/api/buddy/tts', async (req, res) => {
    const result = await processBuddyTts(req.body);
    res.status(result.status).json(result.body);
  });

  app.post('/api/buddy/transcribe', async (req, res) => {
    const result = await processBuddyTranscribe(req.body);
    res.status(result.status).json(result.body);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, allowedHosts: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SunnyWords server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
