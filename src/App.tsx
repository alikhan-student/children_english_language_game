import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BookOpen, Code2, Gamepad2, Sparkles } from 'lucide-react';
import type { ActiveView, GameMode, PlayerProgress, TopicCardMeta, TopicId } from './types.ts';

const GameStage = lazy(() =>
  import('./components/GameStage.tsx').then((m) => ({ default: m.GameStage })),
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
    id: 'animals',
    title: 'Animals',
    subtitle: 'Meet friendly pets and forest creatures like cat, duck, and lion.',
    wordCount: 8,
    ageRange: 'Ages 4–8',
    imagePath: '/src/assets/images/topic_animals_1796886764986.jpg',
  },
  {
    id: 'fruits',
    title: 'Fruits & Food',
    subtitle: 'Learn tasty everyday foods from crisp apples to warm bread.',
    wordCount: 8,
    ageRange: 'Ages 4–8',
    imagePath: '/src/assets/images/topic_fruits_1796886764424.jpg',
  },
  {
    id: 'colors',
    title: 'Colors & Shapes',
    subtitle: 'Spot bright rainbow colors and simple shapes like circle and star.',
    wordCount: 8,
    ageRange: 'Ages 4–8',
    imagePath: '/src/assets/images/topic_colors_1796886767078.jpg',
  },
  {
    id: 'nature',
    title: 'Nature & Sky',
    subtitle: 'Explore the sunny outdoors with moon, cloud, tree, and rainbow.',
    wordCount: 8,
    ageRange: 'Ages 5–9',
    imagePath: '/src/assets/images/topic_nature_1796886764525.jpg',
  },
];

const MODE_OPTIONS: { id: GameMode; label: string }[] = [
  { id: 'match', label: 'Word Match' },
  { id: 'missing', label: 'Missing Letter' },
  { id: 'scramble', label: 'Word Scramble' },
  { id: 'mix', label: 'Mixed Fun' },
];

export default function App() {
  const [view, setView] = useState<ActiveView>('home');
  const [selectedTopic, setSelectedTopic] = useState<TopicId>('all');
  const [selectedMode, setSelectedMode] = useState<GameMode>('match');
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

          <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setView('home')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                view === 'home' || view === 'play'
                  ? 'text-slate-900 underline decoration-sky-600 decoration-2 underline-offset-8'
                  : 'hover:text-slate-900'
              }`}
            >
              Play Game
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
              Word Book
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
                    Simple Python English Adventure · 32 Illustrated Words
                  </p>
                  <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-slate-900 md:text-5xl text-balance">
                    Learn English Words Through Joyful Play
                  </h1>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
                    Read friendly clues, hear how each word sounds, and earn stars across word
                    matching, missing letters, and letter scrambles—all powered by one simple
                    Python script.
                  </p>
                </div>

                <div className="mt-8">
                  <p className="text-sm font-semibold text-slate-800">Choose a Game Mode</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1.5 w-fit">
                    {MODE_OPTIONS.map((opt) => {
                      const active = selectedMode === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedMode(opt.id)}
                          className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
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

                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => startRound('all', selectedMode)}
                      className="rounded-xl bg-sky-600 px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
                    >
                      Play All Topics
                    </button>
                    <button
                      type="button"
                      onClick={() => setView('python')}
                      className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-base font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      View Python Code
                    </button>
                  </div>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-5">
                {brokenImages['hero'] ? (
                  <div className="flex h-full min-h-72 flex-col items-center justify-center bg-gradient-to-br from-sky-50 to-amber-50 p-8 text-center">
                    <BookOpen className="h-12 w-12 text-sky-600" />
                    <p className="mt-3 font-display text-xl font-semibold text-slate-900">
                      SunnyWords Storybook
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
                  {progress.masteredWords.length} / 32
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

            {/* Topic Selection Grid */}
            <section className="mt-12">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-slate-900 md:text-3xl">
                    Pick a Topic to Start
                  </h2>
                  <p className="mt-1 text-base text-slate-600">
                    Choose a story world below for a calm 6-word round.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setView('wordbook')}
                  className="text-sm font-semibold text-sky-700 underline-offset-4 hover:underline whitespace-nowrap shrink-0"
                >
                  Browse All 32 Words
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
                      {brokenImages[card.id] ? (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-50 to-slate-100 text-slate-500">
                          <Gamepad2 className="h-10 w-10 text-sky-600" />
                        </div>
                      ) : (
                        <img
                          src={card.imagePath}
                          alt={card.title}
                          referrerPolicy="no-referrer"
                          onError={() => markImageBroken(card.id)}
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                        />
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
              muted={muted}
              onToggleMute={() => setMuted((prev) => !prev)}
              onExit={() => setView('home')}
              onRoundComplete={handleRoundComplete}
            />
          </Suspense>
        )}

        {view === 'wordbook' && (
          <Suspense
            fallback={
              <section className="mx-auto max-w-6xl px-6 py-12">
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-600">
                  Loading word book...
                </div>
              </section>
            }
          >
            <WordBook
              masteredWords={progress.masteredWords}
              onStartTopic={(topic) => startRound(topic, selectedMode)}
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
          <span>SunnyWords · Child-friendly English learning powered by simple Python</span>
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
