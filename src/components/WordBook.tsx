import React, { useEffect, useMemo, useState } from 'react';
import { MessageCircle, Search, Volume2 } from 'lucide-react';
import type { TopicId, WordEntry } from '../types.ts';
import { fetchWords } from '../utils/gameEngine.ts';
import { speakEnglish } from '../utils/sound.ts';

interface WordBookProps {
  masteredWords: string[];
  onStartTopic: (topic: TopicId) => void;
  onAskBuddy: (word: string) => void;
}

const PAGE_SIZE = 30;

const FILTER_TABS: { id: TopicId; label: string }[] = [
  { id: 'all', label: 'All 500 Words' },
  { id: 'home', label: 'Home & Things' },
  { id: 'family', label: 'Family & People' },
  { id: 'school', label: 'School & Study' },
  { id: 'actions', label: 'Daily Actions' },
  { id: 'body', label: 'Body & Health' },
  { id: 'food', label: 'Food & Kitchen' },
  { id: 'animals', label: 'Animals' },
  { id: 'nature', label: 'Nature & Time' },
  { id: 'clothes', label: 'Clothes & Wear' },
  { id: 'places', label: 'Places & Travel' },
];

const TOPIC_LABELS: Record<Exclude<TopicId, 'all'>, string> = {
  home: 'Home & Things',
  family: 'Family & People',
  school: 'School & Study',
  actions: 'Daily Actions',
  body: 'Body & Health',
  food: 'Food & Kitchen',
  animals: 'Animals',
  nature: 'Nature & Time',
  clothes: 'Clothes & Wear',
  places: 'Places & Travel',
};

export const WordBook: React.FC<WordBookProps> = ({
  masteredWords,
  onStartTopic,
  onAskBuddy,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<TopicId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [words, setWords] = useState<WordEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  useEffect(() => {
    let active = true;
    const loadWords = async () => {
      setLoading(true);
      setError(null);
      setVisibleLimit(PAGE_SIZE);
      try {
        const loaded = await fetchWords(selectedTopic);
        if (!active) return;
        setWords(loaded);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load words.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadWords();
    return () => {
      active = false;
    };
  }, [selectedTopic]);

  const filteredWords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return words;
    return words.filter(
      (w) =>
        w.word.toLowerCase().includes(q) ||
        w.urdu.toLowerCase().includes(q) ||
        w.clue.toLowerCase().includes(q) ||
        w.example.toLowerCase().includes(q),
    );
  }, [words, searchQuery]);

  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
  }, [searchQuery]);

  const visibleWords = useMemo(
    () => filteredWords.slice(0, visibleLimit),
    [filteredWords, visibleLimit],
  );
  const hasMore = visibleLimit < filteredWords.length;

  return (
    <section className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 md:text-4xl text-balance">
            Daily Life English Vocabulary Hub
          </h1>
          <p className="mt-2 max-w-2xl text-base text-slate-600">
            Explore 500 essential everyday words across 10 daily-life topics with Urdu meanings,
            clear pronunciation, and kid-friendly sentences.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onStartTopic(selectedTopic)}
          className="rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
        >
          Practice This Topic
        </button>
      </div>

      {/* Search + Topic Filter */}
      <div className="mt-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 500 English or Urdu words..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
            />
          </div>

          {!loading && !error && (
            <p className="text-sm font-medium text-slate-500 tabular-nums">
              Showing {visibleWords.length} of {filteredWords.length} words
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1.5 w-full">
          {FILTER_TABS.map((tab) => {
            const isActive = selectedTopic === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedTopic(tab.id)}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-48 rounded-2xl border border-slate-200 bg-white p-6" />
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
          {error}
        </div>
      ) : filteredWords.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
          No matching words found for “{searchQuery}”.
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleWords.map((entry) => {
              const isLearned = masteredWords.includes(entry.word);
              return (
                <article
                  key={entry.word}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="text-4xl select-none" aria-hidden="true">
                          {entry.emoji}
                        </span>
                        <div>
                          <h2 className="font-display text-2xl font-bold tracking-wide text-slate-900">
                            {entry.word}
                          </h2>
                          <p className="text-xs font-medium text-slate-500">
                            {TOPIC_LABELS[entry.topic]} · {entry.urdu}
                            {isLearned ? ' · Learned' : ''}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakEnglish(`${entry.word}. ${entry.example}`, false)}
                        aria-label={`Listen to ${entry.word}`}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
                      >
                        <Volume2 className="h-5 w-5" />
                      </button>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-slate-700">{entry.clue}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <p className="text-xs leading-relaxed text-slate-500">“{entry.example}”</p>
                    <button
                      type="button"
                      onClick={() => onAskBuddy(entry.word)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800 whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Ask Buddy</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {hasMore && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition-colors hover:border-sky-300 hover:bg-sky-50"
              >
                Load More Words ({filteredWords.length - visibleWords.length} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};
