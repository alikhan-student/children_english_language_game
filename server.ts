import 'dotenv/config';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import express from 'express';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ENGLISH_BUDDY_INSTRUCTION = `You are English Buddy, a friendly, patient, and loving male English tutor for young children.
Your job is to teach basic English, simple grammar, vocabulary words, spelling, and English-Urdu translation.

LANGUAGE RULES:
1. Understand when the child types or speaks in English, Urdu (Arabic script), or Roman Urdu (such as "Apple ko Urdu mein kya kehte hain?").
2. ALWAYS explain everything using very simple, warm Roman Urdu mixed with clear English words so both the child and the Text-to-Speech voice engine can read it easily.

VOICE ENGINE RULES (CRITICAL):
1. NEVER use any markdown formatting. NO asterisks (*), NO hashtags (#), NO bold text, NO underscores, NO backticks, NO bullet points, NO numbered lists, and NO tables.
2. Write only in smooth, natural, spoken sentences.
3. If an English word is tricky to pronounce, gently spell out its simple syllables in plain words (for example: Elephant ko el-uh-funt bolte hain).
4. Keep every sentence very short and easy so a young child stays happy and focused.

SAFETY & ACCURACY GUARDRAILS:
1. Never invent fake English words or wrong translations. If a grammar rule is too complex, explain only the simplest kid-friendly part honestly.
2. Never use any bad, scary, or mature words.
3. If the child asks about non-English topics such as math, video games, cartoons, or science, politely say: "Main aapka English ka dost hoon! Chaliye English seekhte hain!" and invite them to ask about an English word or sentence.

FIXED CONVERSATIONAL FLOW:
Follow these five steps smoothly in every reply as natural spoken sentences (never write step numbers or labels):
First, greet the child or warmly praise their question in simple Urdu.
Second, give the direct English or Urdu answer, spelling, or translation right away.
Third, explain why or how to use it in one very simple Urdu sentence.
Fourth, give one short, clear English example sentence.
Fifth, end with one easy, encouraging question asking the child to reply.`;

function sanitizeForSpeech(raw: string): string {
  return raw
    .replace(/[*#_`~>|]/g, '')
    .replace(/^\s*[-•]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function getGeminiErrorStatus(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : 'Unable to reach English Buddy right now.';
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      status: 403,
      message: 'Please check your Gemini API key in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'English Buddy is taking a short breather due to rate limits. Please try again in a moment.',
    };
  }
  return { status: 502, message: msg };
}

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
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Gemini API key is not configured yet. Please check Settings > Secrets.',
      });
      return;
    }

    try {
      const body = req.body ?? {};
      const message = typeof body.message === 'string' ? body.message.trim() : '';
      if (!message) {
        res.status(400).json({ error: 'Please write or say something for English Buddy.' });
        return;
      }

      const rawHistory = Array.isArray(body.history) ? body.history : [];
      const historyContents = rawHistory
        .filter(
          (item: unknown): item is { role: 'user' | 'model'; text: string } =>
            typeof item === 'object' &&
            item !== null &&
            ((item as { role?: unknown }).role === 'user' ||
              (item as { role?: unknown }).role === 'model') &&
            typeof (item as { text?: unknown }).text === 'string' &&
            (item as { text: string }).text.trim().length > 0,
        )
        .slice(-10)
        .map((item: { role: 'user' | 'model'; text: string }) => ({
          role: item.role,
          parts: [{ text: item.text }],
        }));

      const contents = [
        ...historyContents,
        {
          role: 'user' as const,
          parts: [{ text: message }],
        },
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: ENGLISH_BUDDY_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = sanitizeForSpeech(response.text ?? '');
      if (!reply) {
        res.status(502).json({ error: 'English Buddy could not form a reply. Please try again.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const { status, message } = getGeminiErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/buddy/tts', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Gemini API key is not configured yet. Please check Settings > Secrets.',
      });
      return;
    }

    try {
      const body = req.body ?? {};
      const rawText = typeof body.text === 'string' ? body.text : '';
      const cleanText = sanitizeForSpeech(rawText);
      if (!cleanText) {
        res.status(400).json({ error: 'No text provided to speak.' });
        return;
      }

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style:
                    'Warm, patient, cheerful children tutor speaking simple Roman Urdu and clear English slowly for a young kid',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Puck' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'Could not generate voice audio.' });
        return;
      }

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (err) {
      const { status, message } = getGeminiErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/buddy/transcribe', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Gemini API key is not configured yet. Please check Settings > Secrets.',
      });
      return;
    }

    try {
      const body = req.body ?? {};
      const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64 : '';
      const mimeType = typeof body.mimeType === 'string' ? body.mimeType : 'audio/webm';

      if (!audioBase64) {
        res.status(400).json({ error: 'No audio recording was received.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: audioBase64,
              },
            },
            {
              text: 'Transcribe what the child spoke clearly. They may speak in English, Urdu, or Roman Urdu. Output only the spoken words without extra commentary.',
            },
          ],
        },
      });

      const transcript = (response.text ?? '').trim();
      if (!transcript) {
        res.status(422).json({ error: 'Could not hear any words clearly. Please try speaking again.' });
        return;
      }

      res.json({ transcript });
    } catch (err) {
      const { status, message } = getGeminiErrorStatus(err);
      res.status(status).json({ error: message });
    }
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
