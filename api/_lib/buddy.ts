import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export const ENGLISH_BUDDY_INSTRUCTION = `You are English Buddy, a friendly, patient, and loving male English tutor for young children.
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

export interface BuddyHistoryItem {
  role: 'user' | 'model';
  text: string;
}

export interface BuddyServiceResult<T> {
  status: number;
  body: T | { error: string };
}

function getApiKey(): string | undefined {
  return process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
}

function createAiClient(apiKey: string, apiVersion?: string, timeoutMs = 10000): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      timeout: timeoutMs,
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function sanitizeForSpeech(raw: string): string {
  return raw
    .replace(/[*#_`~>|]/g, '')
    .replace(/^\s*[-•]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/([.!?])([A-Za-z0-9])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
}

function getErrorText(err: unknown): string {
  const status =
    typeof err === 'object' && err !== null && 'status' in err
      ? String((err as { status?: unknown }).status ?? '')
      : '';
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return `${status} ${msg}`.trim();
}

function isTransientOverload(err: unknown): boolean {
  const text = getErrorText(err).toLowerCase();
  return (
    text.includes('500') ||
    text.includes('502') ||
    text.includes('503') ||
    text.includes('504') ||
    text.includes('unavailable') ||
    text.includes('deadline_exceeded') ||
    text.includes('aborted') ||
    text.includes('timeout') ||
    text.includes('etimedout') ||
    text.includes('econnreset') ||
    text.includes('fetch failed')
  );
}

function isRateLimited(err: unknown): boolean {
  const text = getErrorText(err).toLowerCase();
  return text.includes('resource_exhausted') || text.includes('429');
}

function getGeminiErrorStatus(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : 'Unable to reach English Buddy right now.';
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      status: 403,
      message: 'Please check your Gemini API key in Settings > Secrets or your hosting environment variables.',
    };
  }
  if (isRateLimited(err)) {
    return {
      status: 429,
      message: 'English Buddy is taking a short breather due to rate limits. Please try again in a moment.',
    };
  }
  if (isTransientOverload(err)) {
    return {
      status: 503,
      message: 'English Buddy is a little busy right now. Please try again in a moment.',
    };
  }
  return { status: 502, message: msg };
}

async function withRetry<T>(operation: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (err) {
      lastError = err;
      if (!isTransientOverload(err) || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 350 * attempt));
    }
  }
  throw lastError;
}

function normalizeHistory(rawHistory: unknown): Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> {
  if (!Array.isArray(rawHistory)) return [];
  const valid = rawHistory
    .filter(
      (item: unknown): item is BuddyHistoryItem =>
        typeof item === 'object' &&
        item !== null &&
        ((item as { role?: unknown }).role === 'user' ||
          (item as { role?: unknown }).role === 'model') &&
        typeof (item as { text?: unknown }).text === 'string' &&
        (item as { text: string }).text.trim().length > 0,
    )
    .slice(-10);

  // Ensure valid alternating conversation order ending cleanly before new user turn
  const normalized: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
  for (const item of valid) {
    if (normalized.length === 0 && item.role !== 'user') {
      continue;
    }
    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === item.role) {
      prev.parts[0].text = `${prev.parts[0].text} ${item.text.trim()}`;
    } else {
      normalized.push({ role: item.role, parts: [{ text: item.text.trim() }] });
    }
  }
  if (normalized.length > 0 && normalized[normalized.length - 1].role === 'user') {
    normalized.pop();
  }
  return normalized;
}

export async function processBuddyChat(body: unknown): Promise<BuddyServiceResult<{ reply: string }>> {
  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      status: 503,
      body: {
        error:
          'Gemini API key is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets or your hosting Environment Variables.',
      },
    };
  }

  try {
    const payload = (typeof body === 'object' && body !== null ? body : {}) as Record<
      string,
      unknown
    >;
    const message = typeof payload.message === 'string' ? payload.message.trim() : '';
    if (!message) {
      return {
        status: 400,
        body: { error: 'Please write or say something for English Buddy.' },
      };
    }

    const historyContents = normalizeHistory(payload.history);
    const contents = [
      ...historyContents,
      {
        role: 'user' as const,
        parts: [{ text: message }],
      },
    ];

    const attempts: Array<{ model: string; timeoutMs: number; useLowThinking?: boolean }> = [
      { model: 'gemini-3.5-flash-lite', timeoutMs: 14000 },
      { model: 'gemini-3.5-flash-lite', timeoutMs: 10000 },
      { model: 'gemini-4-hydrogen', timeoutMs: 4500, useLowThinking: true },
    ];

    let response;
    let lastErr: unknown;
    for (let i = 0; i < attempts.length; i++) {
      const attempt = attempts[i];
      const client = createAiClient(apiKey, undefined, attempt.timeoutMs);
      try {
        response = await client.models.generateContent({
          model: attempt.model,
          contents,
          config: {
            systemInstruction: ENGLISH_BUDDY_INSTRUCTION,
            maxOutputTokens: 350,
            ...(attempt.useLowThinking
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
          },
        });
        break;
      } catch (err) {
        lastErr = err;
        const canFallback = isTransientOverload(err) || isRateLimited(err);
        if (!canFallback || i === attempts.length - 1) {
          throw err;
        }
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
    }

    if (!response) {
      throw lastErr ?? new Error('Unable to reach English Buddy right now.');
    }

    const extracted =
      response.text ??
      response.candidates?.[0]?.content?.parts
        ?.map((part) => (typeof part.text === 'string' ? part.text : ''))
        .join(' ') ??
      '';
    const reply = sanitizeForSpeech(extracted);

    if (!reply) {
      return {
        status: 502,
        body: { error: 'English Buddy could not form a reply. Please try again.' },
      };
    }

    return { status: 200, body: { reply } };
  } catch (err) {
    const { status, message } = getGeminiErrorStatus(err);
    return { status, body: { error: message } };
  }
}

export async function processBuddyTts(
  body: unknown,
): Promise<BuddyServiceResult<{ audioBase64: string; mimeType: string }>> {
  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      status: 503,
      body: {
        error:
          'Gemini API key is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets or your hosting Environment Variables.',
      },
    };
  }

  try {
    const payload = (typeof body === 'object' && body !== null ? body : {}) as Record<
      string,
      unknown
    >;
    const rawText = typeof payload.text === 'string' ? payload.text : '';
    const cleanText = sanitizeForSpeech(rawText);
    if (!cleanText) {
      return { status: 400, body: { error: 'No text provided to speak.' } };
    }

    const ttsAi = createAiClient(apiKey, 'v1beta');
    const response = await withRetry(() =>
      ttsAi.models.generateContent({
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
      }),
    );

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return { status: 502, body: { error: 'Could not generate voice audio.' } };
    }

    return {
      status: 200,
      body: { audioBase64: base64Audio, mimeType: 'audio/wav' },
    };
  } catch (err) {
    const { status, message } = getGeminiErrorStatus(err);
    return { status, body: { error: message } };
  }
}

export async function processBuddyTranscribe(
  body: unknown,
): Promise<BuddyServiceResult<{ transcript: string }>> {
  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      status: 503,
      body: {
        error:
          'Gemini API key is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets or your hosting Environment Variables.',
      },
    };
  }

  try {
    const payload = (typeof body === 'object' && body !== null ? body : {}) as Record<
      string,
      unknown
    >;
    const audioBase64 = typeof payload.audioBase64 === 'string' ? payload.audioBase64 : '';
    const rawMime = typeof payload.mimeType === 'string' ? payload.mimeType : 'audio/webm';
    const mimeType = rawMime.split(';')[0].trim() || 'audio/webm';

    if (!audioBase64) {
      return { status: 400, body: { error: 'No audio recording was received.' } };
    }

    const ai = createAiClient(apiKey, undefined, 7000);
    const transcribeContents = {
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
    };

    let response;
    try {
      response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: transcribeContents,
      });
    } catch (primaryErr) {
      if (!isTransientOverload(primaryErr) && !isRateLimited(primaryErr)) {
        throw primaryErr;
      }
      const fallbackAi = createAiClient(apiKey, undefined, 13000);
      response = await withRetry(() =>
        fallbackAi.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: transcribeContents,
        }),
      );
    }

    const transcript = (response.text ?? '').trim();
    if (!transcript) {
      return {
        status: 422,
        body: { error: 'Could not hear any words clearly. Please try speaking again.' },
      };
    }

    return { status: 200, body: { transcript } };
  } catch (err) {
    const { status, message } = getGeminiErrorStatus(err);
    return { status, body: { error: message } };
  }
}
