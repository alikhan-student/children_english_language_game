import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  Apple,
  BookOpen,
  Code2,
  Compass,
  Footprints,
  Heart,
  Home,
  PawPrint,
  Shirt,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import type {
  ActiveView,
  GameMode,
  PlayerProgress,
  RoundCount,
  TopicCardMeta,
  TopicId,
} from './types.ts';

const GameStage = lazy(() =>
  import('./components/GameStage.tsx').then((m) => ({ default: m.GameStage })),
);
const EnglishBuddy = lazy(() =>
  import('./components/EnglishBuddy.tsx').then((m) => ({ default: m.EnglishBuddy })),
);
const PythonCodeView = lazy(() =>
  import('./components/PythonCodeView.tsx').then((m) => ({ default: m.PythonCodeView })),
);
const WordBook = lazy(() =>
  import('./components/WordBook.tsx').then((m) => ({ default: m.WordBook })),
);

const STORAGE_KEY = 'sunnywords_progress_v1';

const DEFAULT_PROGRESS: PlayerProgress = {
  totalStars: 0,
  roundsPlayed: 0,
  bestStreak: 0,
  masteredWords: [],
};

const TOPIC_CARDS: TopicCardMeta[] = [
  {
    id: 'home',
    title: 'Home & Things',
    subtitle: '50 daily household items: chair, bed, kitchen, broom, towel, clock, and mirror.',
    wordCount: 50,
    ageRange: 'Ages 4–10',
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-600',
    iconName: 'home',
  },
  {
    id: 'family',
    title: 'Family & People',
    subtitle: '50 everyday people & helpers: mother, father, friend, teacher, doctor, and chef.',
    wordCount: 50,
    ageRange: 'Ages 4–10',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-600',
    iconName: 'users',
  },
  {
    id: 'school',
    title: 'School & Study',
    subtitle: '50 classroom & study words: book, pencil, ruler, story, science, math, and learn.',
    wordCount: 50,
    ageRange: 'Ages 5–10',
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-600',
    iconName: 'book',
  },
  {
    id: 'actions',
    title: 'Daily Actions',
    subtitle: '50 common action verbs: walk, eat, drink, smile, help, cook, read, and listen.',
    wordCount: 50,
    ageRange: 'Ages 5–10',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-600',
    iconName: 'footprints',
  },
  {
    id: 'body',
    title: 'Body & Health',
    subtitle: '50 body parts & healthy words: hand, eye, ear, heart, teeth, sleep, and clean.',
    wordCount: 50,
    ageRange: 'Ages 4–9',
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-600',
    iconName: 'heart',
  },
  {
    id: 'food',
    title: 'Food & Kitchen',
    subtitle: '50 meals, fruits, & snacks: apple, mango, bread, milk, rice, soup, and honey.',
    wordCount: 50,
    ageRange: 'Ages 4–9',
    imagePath: '/src/assets/images/topic_fruits_1796886764424.jpg',
    accentBg: 'bg-orange-50',
    accentText: 'text-orange-600',
    iconName: 'apple',
  },
  {
    id: 'animals',
    title: 'Animals',
    subtitle: '50 pets, farm & wild animals: cat, dog, duck, rabbit, elephant, whale, and owl.',
    wordCount: 50,
    ageRange: 'Ages 4–9',
    imagePath: '/src/assets/images/topic_animals_1796886764986.jpg',
    accentBg: 'bg-teal-50',
    accentText: 'text-teal-600',
    iconName: 'paw',
  },
  {
    id: 'nature',
    title: 'Nature & Time',
    subtitle: '50 sky, seasons & time words: sun, moon, rain, morning, spring, and rainbow.',
    wordCount: 50,
    ageRange: 'Ages 5–10',
    imagePath: '/src/assets/images/topic_nature_1796886764525.jpg',
    accentBg: 'bg-cyan-50',
    accentText: 'text-cyan-600',
    iconName: 'sun',
  },
  {
    id: 'clothes',
    title: 'Clothes & Wear',
    subtitle: '50 everyday outfits & colors: shirt, coat, shoes, scarf, uniform, blue, and gold.',
    wordCount: 50,
    ageRange: 'Ages 4–9',
    imagePath: '/src/assets/images/topic_colors_1796886767078.jpg',
    accentBg: 'bg-fuchsia-50',
    accentText: 'text-fuchsia-600',
    iconName: 'shirt',
  },
  {
    id: 'places',
    title: 'Places & Travel',
    subtitle: '50 neighborhood & travel words: park, market, hospital, train, bridge, and compass.',
    wordCount: 50,
    ageRange: 'Ages 5–10',
    accentBg: 'bg-violet-50',
    accentText: 'text-violet-600',
    iconName: 'compass',
  },
];

const GAME_MODES: { id: GameMode; label: string; description: string }[] = [
  { id: 'match', label: 'Word Match', description: 'Pick the word matching the daily clue' },
  { id: 'urdu_en', label: 'Urdu → English', description: 'See the Urdu word and pick the English match' },
  { id: 'missing', label: 'Missing Letter', description: 'Spot and tap the missing letter' },
  { id: 'scramble', label: 'Word Scramble', description: 'Put scrambled letters in order' },
  { id: 'listen', label: 'Listen & Pick', description: 'Hear the English word and tap it' },
  { id: 'sentence', label: 'Sentence Builder', description: 'Fill in the missing everyday word' },
  { id: 'flash', label: 'Speed Flashcards', description: 'Flip daily cards with audio & Urdu' },
  { id: 'memory', label: 'Memory Pairs', description: 'Match English words with Urdu meanings' },
  { id: 'mix', label: 'Mixed Fun', description: 'Play a surprise mix of games' },
];

const ROUND_COUNTS: RoundCount[] = [6, 10, 15];

function renderTopicIcon(iconName: TopicCardMeta['iconName'], className: string) {
  switch (iconName) {
    case 'home':
      return <Home className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'footprints':
      return <Footprints className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'apple':
      return <Apple className={className} />;
    case 'paw':
      return <PawPrint className={className} />;
    case 'sun':
      return <Sun className={className} />;
    case 'shirt':
      return <Shirt className={className} />;
    case 'compass':
      return <Compass className={className} />;
  }
}

export default function App() {
  const [view, setView] = useState<ActiveView>('home');
  const [selectedTopic, setSelectedTopic] = useState<TopicId>('all');
  const [selectedMode, setSelectedMode] = useState<GameMode>('match');
  const [roundCount, setRoundCount] = useState<RoundCount>(6);
  const [buddyQuestion, setBuddyQuestion] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [progress, setProgress] = useState<PlayerProgress>(() => {
    if (typeof window === 'undefined') return DEFAULT_PROGRESS;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? { ...DEFAULT_PROGRESS, ...JSON.parse(saved) } : DEFAULT_PROGRESS;
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const startRound = (topic: TopicId = selectedTopic, mode: GameMode = selectedMode) => {
    setSelectedTopic(topic);
    setSelectedMode(mode);
    setView('play');
  };

  const handleAskBuddyWord = (word: string) => {
    setBuddyQuestion(
      `${word} ka Urdu matlab kya hai aur isay rozana ki English mein kaise use karte hain?`,
    );
    setView('buddy');
  };

  const handleRoundComplete = (
    starsEarned: number,
    roundStreak: number,
    learnedWords: string[],
  ) => {
    setProgress((prev) => {
      const mergedWords = Array.from(new Set([...prev.masteredWords, ...learnedWords]));
      return {
        totalStars: prev.totalStars + starsEarned,
        roundsPlayed: prev.roundsPlayed + 1,
        bestStreak: Math.max(prev.bestStreak, roundStreak),
        masteredWords: mergedWords,
      };
    });
  };

  const markImageBroken = (key: string) => {
    setBrokenImages((prev) => ({ ...prev, [key]: true }));
  };

  const activeModeInfo = GAME_MODES.find((m) => m.id === selectedMode) ?? GAME_MODES[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <button
            type="button"
            onClick={() => setView('home')}
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            SunnyWords
          </button>

          <nav className="flex items-center gap-6 overflow-x-auto text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setView('home')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                view === 'home' || view === 'play'
                  ? 'text-slate-900 underline decoration-sky-600 decoration-2 underline-offset-8'
                  : 'hover:text-slate-900'
              }`}
            >
              Play Games
            </button>
            <button
              type="button"
              onClick={() => setView('buddy')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                view === 'buddy'
                  ? 'text-slate-900 underline decoration-sky-600 decoration-2 underline-offset-8'
                  : 'hover:text-slate-900'
              }`}
            >
              English Buddy
            </button>
            <button
              type="button"
              onClick={() => setView('wordbook')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                view === 'wordbook'
                  ? 'text-slate-900 underline decoration-sky-600 decoration-2 underline-offset-8'
                  : 'hover:text-slate-900'
              }`}
            >
              Vocabulary Hub
            </button>
            <button
              type="button"
              onClick={() => setView('python')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                view === 'python'
                  ? 'text-slate-900 underline decoration-sky-600 decoration-2 underline-offset-8'
                  : 'hover:text-slate-900'
              }`}
            >
              Python Code
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => startRound(selectedTopic, selectedMode)}
              className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
            >
              Start Round
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {view === 'home' && (
          <div className="mx-auto max-w-6xl px-6 py-10 md:py-12">
            {/* Hero 2-Column Split */}
            <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
              <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8 lg:col-span-7 lg:p-10">
                <div>
                  <p className="text-sm font-medium text-sky-700">
                    Daily Life Vocabulary Hub · 500 Everyday Words · 8 Learning Games
                  </p>
                  <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-slate-900 md:text-5xl text-balance">
                    Learn 500 Everyday English Words Through Play
                  </h1>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
                    Practice 500 words from home, family, school, actions, body, food, animals,
                    nature, clothes, and places—or ask English Buddy in English, Urdu, or Roman Urdu.
                  </p>
                </div>

                <div className="mt-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-800">Choose a Game Mode</p>
                    <p className="text-xs text-slate-500">{activeModeInfo.description}</p>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1.5 w-full">
                    {GAME_MODES.map((opt) => {
                      const active = selectedMode === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedMode(opt.id)}
                          className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                            active
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-600">Words per round:</span>
                      <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                        {ROUND_COUNTS.map((count) => (
                          <button
                            key={count}
                            type="button"
                            onClick={() => setRoundCount(count)}
                            className={`rounded-md px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors ${
                              roundCount === count
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {count}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => startRound('all', selectedMode)}
                      className="rounded-xl bg-sky-600 px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
                    >
                      Play All 500 Words
                    </button>
                    <button
                      type="button"
                      onClick={() => setView('buddy')}
                      className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-base font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      Ask English Buddy
                    </button>
                  </div>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-5">
                {brokenImages['hero'] ? (
                  <div className="flex h-full min-h-72 flex-col items-center justify-center bg-gradient-to-br from-sky-50 to-amber-50 p-8 text-center">
                    <BookOpen className="h-12 w-12 text-sky-600" />
                    <p className="mt-3 font-display text-xl font-semibold text-slate-900">
                      SunnyWords Vocabulary Hub
                    </p>
                  </div>
                ) : (
                  <img
                    src="/src/assets/images/hero_storybook_owl_1796886764583.jpg"
                    alt="Storybook owl sitting on colorful ABC books in a sunny meadow"
                    referrerPolicy="no-referrer"
                    onError={() => markImageBroken('hero')}
                    className="h-full w-full object-cover lg:min-h-[380px]"
                  />
                )}
              </div>
            </section>

            {/* Full-Width 4-Column Progress Summary */}
            <section
              aria-label="Your Learning Progress"
              className="mt-8 grid grid-cols-2 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0"
            >
              <div className="p-5">
                <p className="text-xs font-medium text-slate-500">Total Stars</p>
                <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
                  {progress.totalStars}
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs font-medium text-slate-500">Words Learned</p>
                <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
                  {progress.masteredWords.length} / 500
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs font-medium text-slate-500">Best Streak</p>
                <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
                  {progress.bestStreak}
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs font-medium text-slate-500">Rounds Played</p>
                <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
                  {progress.roundsPlayed}
                </p>
              </div>
            </section>

            {/* 10 Daily Life Topic Cards */}
            <section className="mt-12">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-slate-900 md:text-3xl">
                    10 Daily Life Topics
                  </h2>
                  <p className="mt-1 text-base text-slate-600">
                    Pick any topic (50 words each) to play {activeModeInfo.label}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setView('wordbook')}
                  className="text-sm font-semibold text-sky-700 underline-offset-4 hover:underline whitespace-nowrap shrink-0"
                >
                  Open All 500 Words in Vocabulary Hub
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {TOPIC_CARDS.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => startRound(card.id, selectedMode)}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-all duration-150 hover:border-sky-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                      {card.imagePath && !brokenImages[card.id] ? (
                        <img
                          src={card.imagePath}
                          alt={card.title}
                          referrerPolicy="no-referrer"
                          onError={() => markImageBroken(card.id)}
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div
                          className={`flex h-full w-full flex-col items-center justify-center ${card.accentBg} transition-transform duration-200 group-hover:scale-[1.02]`}
                        >
                          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-sm">
                            {renderTopicIcon(card.iconName, `h-10 w-10 ${card.accentText}`)}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          {card.wordCount} words · {card.ageRange}
                        </p>
                        <h3 className="mt-1.5 font-display text-xl font-bold text-slate-900">
                          {card.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                          {card.subtitle}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700">
                        <Sparkles className="h-4 w-4" />
                        Play {card.title}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {view === 'play' && (
          <Suspense
            fallback={
              <section className="mx-auto max-w-4xl px-6 py-12">
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-600">
                  Loading game stage...
                </div>
              </section>
            }
          >
            <GameStage
              topic={selectedTopic}
              mode={selectedMode}
              roundCount={roundCount}
              muted={muted}
              onToggleMute={() => setMuted((prev) => !prev)}
              onExit={() => setView('home')}
              onRoundComplete={handleRoundComplete}
            />
          </Suspense>
        )}

        {view === 'buddy' && (
          <Suspense
            fallback={
              <section className="mx-auto max-w-6xl px-6 py-12">
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-600">
                  Loading English Buddy...
                </div>
              </section>
            }
          >
            <EnglishBuddy
              initialQuestion={buddyQuestion}
              onConsumeInitialQuestion={() => setBuddyQuestion(null)}
            />
          </Suspense>
        )}

        {view === 'wordbook' && (
          <Suspense
            fallback={
              <section className="mx-auto max-w-6xl px-6 py-12">
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-600">
                  Loading vocabulary hub...
                </div>
              </section>
            }
          >
            <WordBook
              masteredWords={progress.masteredWords}
              onStartTopic={(topic) => startRound(topic, selectedMode)}
              onAskBuddy={handleAskBuddyWord}
            />
          </Suspense>
        )}

        {view === 'python' && (
          <Suspense
            fallback={
              <section className="mx-auto max-w-6xl px-6 py-12">
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-600">
                  Loading Python source...
                </div>
              </section>
            }
          >
            <PythonCodeView />
          </Suspense>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5 text-sm text-slate-500">
          <span>SunnyWords · 500-Word Daily Life Vocabulary Hub powered by Python</span>
          <button
            type="button"
            onClick={() => setView('python')}
            className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-slate-900"
          >
            <Code2 className="h-4 w-4" />
            <span>Download english_game.py</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
