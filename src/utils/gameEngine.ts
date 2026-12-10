import pythonSource from '../../english_game.py?raw';
import type { CheckAnswerResult, GameMode, GameQuestion, TopicId, WordEntry } from '../types.ts';

const WORDS_DATA: WordEntry[] = [
  { word: 'CAT', topic: 'animals', emoji: '🐱', clue: 'A small furry pet that says meow.', example: 'The happy cat naps on a warm rug.', tip: 'Rhymes with hat and mat.' },
  { word: 'DOG', topic: 'animals', emoji: '🐶', clue: 'A friendly pet that wags its tail and barks.', example: 'My dog likes to fetch the red ball.', tip: 'Starts with the D sound like duck.' },
  { word: 'DUCK', topic: 'animals', emoji: '🦆', clue: 'A bird that swims on a pond and says quack.', example: 'The yellow duck splashes in the water.', tip: 'Ends with the ck sound.' },
  { word: 'FROG', topic: 'animals', emoji: '🐸', clue: 'A little green jumper that lives near water.', example: 'A green frog hops onto a lily pad.', tip: 'Starts with fr like friend.' },
  { word: 'BEAR', topic: 'animals', emoji: '🐻', clue: 'A big furry forest animal that loves honey.', example: 'The brown bear walks through the woods.', tip: 'Rhymes with pear.' },
  { word: 'BIRD', topic: 'animals', emoji: '🐦', clue: 'An animal with feathers and wings that can fly.', example: 'A blue bird sings in the tall tree.', tip: 'Starts with B and has ir in the middle.' },
  { word: 'FISH', topic: 'animals', emoji: '🐟', clue: 'An animal with fins that swims underwater.', example: 'Three silver fish swim in the clear stream.', tip: 'Ends with the sh sound.' },
  { word: 'LION', topic: 'animals', emoji: '🦁', clue: 'A big wild cat with a golden mane that roars.', example: 'The lion rests under the shady tree.', tip: 'Has four letters: L - I - O - N.' },
  { word: 'APPLE', topic: 'fruits', emoji: '🍎', clue: 'A sweet crunchy fruit that is often red or green.', example: 'I pack a crisp red apple for lunch.', tip: 'Starts with A and has two p letters.' },
  { word: 'BANANA', topic: 'fruits', emoji: '🍌', clue: 'A long yellow fruit that you peel before eating.', example: 'Monkeys love to eat a ripe yellow banana.', tip: 'Has three a letters: b-a-n-a-n-a.' },
  { word: 'GRAPE', topic: 'fruits', emoji: '🍇', clue: 'A tiny round purple or green fruit that grows in bunches.', example: 'Each sweet grape pops in your mouth.', tip: 'Starts with gr like green.' },
  { word: 'ORANGE', topic: 'fruits', emoji: '🍊', clue: 'A juicy round citrus fruit named after its bright color.', example: 'We squeeze fresh orange juice for breakfast.', tip: 'Starts with O and ends with nge.' },
  { word: 'PEAR', topic: 'fruits', emoji: '🍐', clue: 'A sweet green fruit shaped like a little bell.', example: 'She takes a bite of a soft green pear.', tip: 'Rhymes with bear.' },
  { word: 'MELON', topic: 'fruits', emoji: '🍈', clue: 'A large sweet fruit with lots of juice inside.', example: 'Cold melon slices taste great in summer.', tip: 'Two syllables: mel-on.' },
  { word: 'BREAD', topic: 'fruits', emoji: '🍞', clue: 'A warm baked food used to make sandwiches and toast.', example: 'Dad slices fresh bread for morning toast.', tip: 'Starts with br like brown.' },
  { word: 'MILK', topic: 'fruits', emoji: '🥛', clue: 'A creamy white drink that keeps your bones strong.', example: 'I pour a cold glass of milk with cookies.', tip: 'Starts with M and ends with lk.' },
  { word: 'RED', topic: 'colors', emoji: '🟥', clue: 'The bright color of strawberries and fire trucks.', example: 'She painted a big red heart on paper.', tip: 'Three short letters: R - E - D.' },
  { word: 'BLUE', topic: 'colors', emoji: '🟦', clue: 'The calm color of a clear daytime sky and the ocean.', example: 'Look up at the bright blue sky!', tip: 'Rhymes with true and glue.' },
  { word: 'GREEN', topic: 'colors', emoji: '🟩', clue: 'The fresh color of spring grass and tree leaves.', example: 'The park is full of green trees.', tip: 'Has two e letters in the middle.' },
  { word: 'YELLOW', topic: 'colors', emoji: '🟨', clue: 'The cheerful color of lemons and the bright sun.', example: 'I drew a yellow sunflower in art class.', tip: 'Starts with Y and has two l letters.' },
  { word: 'CIRCLE', topic: 'colors', emoji: '⭕', clue: 'A round shape like a wheel or a cookie with no corners.', example: 'Trace a big circle around the plate.', tip: 'Starts with C that sounds like S.' },
  { word: 'SQUARE', topic: 'colors', emoji: '🟧', clue: 'A shape with four equal straight sides and four corners.', example: 'A window pane is shaped like a square.', tip: 'Starts with sq.' },
  { word: 'STAR', topic: 'colors', emoji: '⭐', clue: 'A bright twinkling shape in the night sky.', example: 'You earned a shiny gold star today!', tip: 'Rhymes with car and jar.' },
  { word: 'HEART', topic: 'colors', emoji: '❤️', clue: 'A loving shape you draw on friendly cards.', example: 'He cut out a paper heart for Mom.', tip: 'Contains the little word ear inside it.' },
  { word: 'SUN', topic: 'nature', emoji: '☀️', clue: 'The bright warm star that lights up our daytime.', example: 'The golden sun shines above the hills.', tip: 'Rhymes with fun and run.' },
  { word: 'MOON', topic: 'nature', emoji: '🌙', clue: 'The glowing white circle or crescent seen at night.', example: 'The silver moon glows softly in the dark.', tip: 'Has two o letters in the middle.' },
  { word: 'TREE', topic: 'nature', emoji: '🌳', clue: 'A tall plant with a wooden trunk, branches, and leaves.', example: 'Squirrels climb up the old oak tree.', tip: 'Ends with two e letters.' },
  { word: 'CLOUD', topic: 'nature', emoji: '☁️', clue: 'A fluffy white shape floating high in the sky.', example: 'That cloud looks just like a fluffy sheep.', tip: 'Starts with cl and has ou in the middle.' },
  { word: 'RAIN', topic: 'nature', emoji: '🌧️', clue: 'Gentle drops of water falling down from the sky.', example: 'Flowers drink up the cool spring rain.', tip: 'Rhymes with train.' },
  { word: 'FLOWER', topic: 'nature', emoji: '🌸', clue: 'A colorful blooming plant that smells sweet.', example: 'A busy bee landed on the pink flower.', tip: 'Starts with fl and ends with er.' },
  { word: 'RIVER', topic: 'nature', emoji: '🏞️', clue: 'A long flowing stream of fresh water moving to the sea.', example: 'Small boats float down the calm river.', tip: 'Two syllables: riv-er.' },
  { word: 'RAINBOW', topic: 'nature', emoji: '🌈', clue: 'A colorful arc in the sky after sun meets rain.', example: 'We spotted a bright rainbow after the storm.', tip: 'Made of two small words: rain + bow.' },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildLocalRound(topic: TopicId, mode: GameMode, count = 6): GameQuestion[] {
  const pool =
    topic === 'all' ? WORDS_DATA : WORDS_DATA.filter((item) => item.topic === topic);
  const selected = shuffle(pool).slice(0, Math.min(count, pool.length));

  return selected.map((item, idx) => {
    const activeMode: 'match' | 'missing' | 'scramble' =
      mode === 'mix' ? (['match', 'missing', 'scramble'] as const)[idx % 3] : mode;

    if (activeMode === 'missing') {
      const hiddenIndex =
        item.word.length > 2
          ? Math.floor(Math.random() * (item.word.length - 2)) + 1
          : 0;
      const missingLetter = item.word[hiddenIndex];
      const maskedLetters = item.word
        .split('')
        .map((ch, i) => (i === hiddenIndex ? '_' : ch));
      const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter((c) => c !== missingLetter);
      const choices = shuffle([...shuffle(alphabet).slice(0, 3), missingLetter]);
      return {
        mode: 'missing',
        word: item.word,
        topic: item.topic,
        emoji: item.emoji,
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
        clue: item.clue,
        example: item.example,
        tip: item.tip,
        scrambled_letters: scrambled,
      };
    }

    const others = pool.filter((w) => w.word !== item.word).map((w) => w.word);
    const distractors = shuffle(
      others.length >= 3 ? others : WORDS_DATA.filter((w) => w.word !== item.word).map((w) => w.word),
    ).slice(0, 3);

    return {
      mode: 'match',
      word: item.word,
      topic: item.topic,
      emoji: item.emoji,
      clue: item.clue,
      example: item.example,
      tip: item.tip,
      choices: shuffle([...distractors, item.word]),
    };
  });
}

function checkLocalAnswer(
  mode: 'match' | 'missing' | 'scramble',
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
      `Way to go! You spelled ${cleanWord}!`,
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
    // Fall back to static bundle when running on static hosting (e.g., Vercel)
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
    // Fall back to static bundle when running on static hosting (e.g., Vercel)
  }
  return buildLocalRound(topic, mode, count);
}

export async function submitAnswer(
  mode: 'match' | 'missing' | 'scramble',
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
    // Fall back to static bundle when running on static hosting (e.g., Vercel)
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
    // Use bundled english_game.py source when running on static hosting
  }
  return pythonSource;
}

export function getBundledPythonSource(): string {
  return pythonSource;
}
