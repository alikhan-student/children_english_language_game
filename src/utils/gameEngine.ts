import pythonSource from '../../english_game.py?raw';
import vocabularyData from '../data/vocabulary.json';
import type {
  CheckAnswerResult,
  GameMode,
  GameQuestion,
  QuestionMode,
  TopicId,
  WordEntry,
} from '../types.ts';

const WORDS_DATA: WordEntry[] = vocabularyData as WordEntry[];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function makeBlankedSentence(word: string, example: string, clue: string): string {
  const pattern = new RegExp(`\\b${escapeRegExp(word)}\\b`, 'i');
  if (pattern.test(example)) {
    return example.replace(pattern, '_____');
  }
  return `Which word means: ${clue}`;
}

function buildLocalRound(topic: TopicId, mode: GameMode, count = 6): GameQuestion[] {
  const pool = topic === 'all' ? WORDS_DATA : WORDS_DATA.filter((item) => item.topic === topic);
  const selected = shuffle(pool).slice(0, Math.min(count, pool.length));
  const mixModes: Exclude<QuestionMode, 'flash'>[] = [
    'match',
    'missing',
    'scramble',
    'listen',
    'sentence',
    'urdu_en',
  ];

  return selected.map((item, idx) => {
    const activeMode: QuestionMode =
      mode === 'mix' || mode === 'memory' ? mixModes[idx % mixModes.length] : mode;

    if (activeMode === 'flash') {
      return {
        mode: 'flash',
        word: item.word,
        topic: item.topic,
        emoji: item.emoji,
        urdu: item.urdu,
        clue: item.clue,
        example: item.example,
        tip: item.tip,
      };
    }

    if (activeMode === 'missing') {
      const hiddenIndex =
        item.word.length > 2 ? Math.floor(Math.random() * (item.word.length - 2)) + 1 : 0;
      const missingLetter = item.word[hiddenIndex];
      const maskedLetters = item.word.split('').map((ch, i) => (i === hiddenIndex ? '_' : ch));
      const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter((c) => c !== missingLetter);
      const choices = shuffle([...shuffle(alphabet).slice(0, 3), missingLetter]);
      return {
        mode: 'missing',
        word: item.word,
        topic: item.topic,
        emoji: item.emoji,
        urdu: item.urdu,
        clue: item.clue,
        example: item.example,
        tip: item.tip,
        masked_letters: maskedLetters,
        hidden_index: hiddenIndex,
        missing_letter: missingLetter,
        choices,
      };
    }

    if (activeMode === 'scramble') {
      const letters = item.word.split('');
      let scrambled = shuffle(letters);
      for (let tries = 0; tries < 8 && scrambled.join('') === item.word; tries++) {
        scrambled = shuffle(letters);
      }
      if (scrambled.join('') === item.word && scrambled.length >= 2) {
        [scrambled[0], scrambled[scrambled.length - 1]] = [
          scrambled[scrambled.length - 1],
          scrambled[0],
        ];
      }
      return {
        mode: 'scramble',
        word: item.word,
        topic: item.topic,
        emoji: item.emoji,
        urdu: item.urdu,
        clue: item.clue,
        example: item.example,
        tip: item.tip,
        scrambled_letters: scrambled,
      };
    }

    const others = pool.filter((w) => w.word !== item.word).map((w) => w.word);
    const distractors = shuffle(
      others.length >= 3
        ? others
        : WORDS_DATA.filter((w) => w.word !== item.word).map((w) => w.word),
    ).slice(0, 3);

    if (activeMode === 'sentence') {
      return {
        mode: 'sentence',
        word: item.word,
        topic: item.topic,
        emoji: item.emoji,
        urdu: item.urdu,
        clue: item.clue,
        example: item.example,
        tip: item.tip,
        blanked_sentence: makeBlankedSentence(item.word, item.example, item.clue),
        choices: shuffle([...distractors, item.word]),
      };
    }

    return {
      mode: activeMode,
      word: item.word,
      topic: item.topic,
      emoji: item.emoji,
      urdu: item.urdu,
      clue: item.clue,
      example: item.example,
      tip: item.tip,
      choices: shuffle([...distractors, item.word]),
    };
  });
}

function checkLocalAnswer(
  mode: QuestionMode,
  word: string,
  guess: string,
  hiddenIndex?: number | null,
): CheckAnswerResult {
  const cleanWord = word.trim().toUpperCase();
  const cleanGuess = guess.trim().toUpperCase();
  const isCorrect =
    mode === 'missing' && hiddenIndex !== undefined && hiddenIndex !== null
      ? cleanGuess === cleanWord[hiddenIndex]
      : cleanGuess === cleanWord;

  const entry = WORDS_DATA.find((w) => w.word === cleanWord);
  const example = entry?.example ?? '';

  if (isCorrect) {
    const praises = [
      `Awesome job! ${cleanWord} is right!`,
      `Hooray! You got ${cleanWord}!`,
      `Super star! ${cleanWord} is correct!`,
      `Way to go! You learned ${cleanWord}!`,
    ];
    return {
      correct: true,
      message: praises[Math.floor(Math.random() * praises.length)],
      word: cleanWord,
      example,
    };
  }

  return {
    correct: false,
    message: 'Almost! Listen to the clue or peek at the hint and try again.',
    word: cleanWord,
    example,
  };
}

export async function fetchWords(topic: TopicId): Promise<WordEntry[]> {
  try {
    const res = await fetch(`/api/words?topic=${encodeURIComponent(topic)}`);
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = (await res.json()) as { words?: WordEntry[] };
      if (data.words && data.words.length > 0) return data.words;
    }
  } catch {
    // Fall back to static bundle on static hosting
  }
  return topic === 'all' ? WORDS_DATA : WORDS_DATA.filter((w) => w.topic === topic);
}

export async function fetchRound(
  topic: TopicId,
  mode: GameMode,
  count = 6,
): Promise<GameQuestion[]> {
  try {
    const res = await fetch(
      `/api/round?topic=${encodeURIComponent(topic)}&mode=${encodeURIComponent(mode)}&count=${count}`,
    );
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = (await res.json()) as { questions?: GameQuestion[] };
      if (data.questions && data.questions.length > 0) return data.questions;
    }
  } catch {
    // Fall back to static bundle on static hosting
  }
  return buildLocalRound(topic, mode, count);
}

export async function submitAnswer(
  mode: QuestionMode,
  word: string,
  guess: string,
  hiddenIndex?: number | null,
): Promise<CheckAnswerResult> {
  try {
    const res = await fetch('/api/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode,
        word,
        guess,
        hidden_index: hiddenIndex ?? null,
      }),
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = (await res.json()) as CheckAnswerResult;
      if (typeof data.correct === 'boolean') return data;
    }
  } catch {
    // Fall back to static bundle on static hosting
  }
  return checkLocalAnswer(mode, word, guess, hiddenIndex);
}

export async function fetchPythonSource(): Promise<string> {
  try {
    const res = await fetch('/api/python-source');
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = (await res.json()) as { source?: string };
      if (data.source) return data.source;
    }
  } catch {
    // Use bundled english_game.py source
  }
  return pythonSource;
}

export function getBundledPythonSource(): string {
  return pythonSource;
}
