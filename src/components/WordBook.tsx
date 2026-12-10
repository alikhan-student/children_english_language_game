import React, { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { TopicId, WordEntry } from '../types.ts';
import { speakEnglish } from '../utils/sound.ts';

interface WordBookProps {
  masteredWords: string[];
  onStartTopic: (topic: TopicId) => void;
}

const FILTER_TABS: { id: TopicId; label: string }[] = [
  { id: 'all', label: 'All Words' },
  { id: 'animals', label: 'Animals' },
  { id: 'fruits', label: 'Fruits & Food' },
  { id: 'colors', label: 'Colors & Shapes' },
  { id: 'nature', label: 'Nature & Sky' },
];

export const WordBook: React.FC<WordBookProps> = ({ masteredWords, onStartTopic }) => {
  const [selectedTopic, setSelectedTopic] = useState<TopicId>('all');
  const [words, setWords] = useState<WordEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadWords = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/words?topic=${encodeURIComponent(selectedTopic)}`);
        if (!res.ok) throw new Error('Could not load word book.');
        const data = (await res.json()) as { words?: WordEntry[] };
        if (!active) return;
        setWords(data.words ?? []);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load words.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadWords();
    return () => {
      active = false;
    };
  }, [selectedTopic]);

  return (
    <section className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 md:text-4xl text-balance">
            Illustrated Picture Word Book
          </h1>
          <p className="mt-2 max-w-2xl text-base text-slate-600">
            Explore all {words.length} everyday English words stored in Python. Tap any speaker
            button to hear how the word sounds and read an easy example sentence.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onStartTopic(selectedTopic)}
          className="rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
        >
          Practice These Words
        </button>
      </div>

      {/* Topic Filter Segmented Control */}
      <div className="mt-6 flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1.5 w-fit">
        {FILTER_TABS.map((tab) => {
          const isActive = selectedTopic === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedTopic(tab.id)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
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

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-44 rounded-2xl border border-slate-200 bg-white p-6" />
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
          {error}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {words.map((entry) => {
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
                          {entry.topic.charAt(0).toUpperCase() + entry.topic.slice(1)}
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

                <p className="mt-4 border-t border-slate-100 pt-3 text-sm text-slate-500">
                  “{entry.example}”
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
