import React, { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, Star, Volume2, VolumeX } from 'lucide-react';
import type { TopicId, WordEntry } from '../types.ts';
import { fetchWords } from '../utils/gameEngine.ts';
import { playChime, speakEnglish } from '../utils/sound.ts';

interface MemoryCard {
  uid: string;
  word: string;
  kind: 'english' | 'meaning';
  label: string;
  sublabel?: string;
  emoji?: string;
}

interface MemoryGameStageProps {
  topic: TopicId;
  topicLabel: string;
  pairCount?: number;
  muted: boolean;
  onToggleMute: () => void;
  onExit: () => void;
  onRoundComplete: (starsEarned: number, roundStreak: number, learnedWords: string[]) => void;
}

function shuffleCards<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const MemoryGameStage: React.FC<MemoryGameStageProps> = ({
  topic,
  topicLabel,
  pairCount = 4,
  muted,
  onToggleMute,
  onExit,
  onRoundComplete,
}) => {
  const [words, setWords] = useState<WordEntry[]>([]);
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedWords, setMatchedWords] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [loading, setLoading] = useState(true);
  const [seed, setSeed] = useState(0);
  const [locked, setLocked] = useState(false);
  const [completedReported, setCompletedReported] = useState(false);

  useEffect(() => {
    let active = true;
    const setup = async () => {
      setLoading(true);
      setFlippedIds([]);
      setMatchedWords([]);
      setMoves(0);
      setLocked(false);
      setCompletedReported(false);

      const pool = await fetchWords(topic);
      if (!active) return;
      const chosen = shuffleCards(pool).slice(0, Math.min(pairCount, pool.length));
      setWords(chosen);

      const deck: MemoryCard[] = chosen.flatMap((entry) => [
        {
          uid: `en-${entry.word}`,
          word: entry.word,
          kind: 'english',
          label: entry.word,
        },
        {
          uid: `ur-${entry.word}`,
          word: entry.word,
          kind: 'meaning',
          label: entry.urdu,
          emoji: entry.emoji,
        },
      ]);

      setCards(shuffleCards(deck));
      setLoading(false);
    };

    void setup();
    return () => {
      active = false;
    };
  }, [topic, pairCount, seed]);

  const allMatched = words.length > 0 && matchedWords.length === words.length;

  useEffect(() => {
    if (allMatched && !completedReported) {
      setCompletedReported(true);
      playChime('victory', muted);
      onRoundComplete(words.length, words.length, matchedWords);
    }
  }, [allMatched, completedReported, matchedWords, muted, onRoundComplete, words.length]);

  const handleCardClick = (card: MemoryCard) => {
    if (locked || allMatched) return;
    if (matchedWords.includes(card.word) || flippedIds.includes(card.uid)) return;

    playChime('tap', muted);
    if (card.kind === 'english') {
      speakEnglish(card.word, muted);
    }

    const nextFlipped = [...flippedIds, card.uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const first = cards.find((c) => c.uid === nextFlipped[0]);
      const second = cards.find((c) => c.uid === nextFlipped[1]);

      if (first && second && first.word === second.word) {
        playChime('correct', muted);
        speakEnglish(first.word, muted);
        setMatchedWords((prev) => [...prev, first.word]);
        setFlippedIds([]);
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setFlippedIds([]);
          setLocked(false);
        }, 750);
      }
    }
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-600">
          Setting up Memory Pairs cards...
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
        <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-600">
          <span className="font-semibold text-slate-900">{topicLabel}</span>
          <span aria-hidden="true">·</span>
          <span>Memory Pairs</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {matchedWords.length} of {words.length} pairs · {moves} moves
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 tabular-nums">
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
            <span>{matchedWords.length} Stars</span>
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span>{muted ? 'Sound Off' : 'Sound On'}</span>
          </button>
          <button
            type="button"
            onClick={onExit}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            Exit Round
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
        <div className="text-center">
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Match Each English Word with Its Picture & Urdu Meaning
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Tap two cards to flip them over. Find all {words.length} daily-life pairs!
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {cards.map((card) => {
            const isMatched = matchedWords.includes(card.word);
            const isFlipped = isMatched || flippedIds.includes(card.uid);

            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleCardClick(card)}
                disabled={isMatched}
                className={`flex min-h-32 flex-col items-center justify-center rounded-2xl border p-4 text-center transition-all duration-150 ${
                  isMatched
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                    : isFlipped
                      ? 'border-sky-400 bg-sky-50 text-slate-900'
                      : 'border-slate-200 bg-slate-100 text-slate-500 hover:border-sky-300 hover:bg-slate-50'
                }`}
              >
                {!isFlipped ? (
                  <span className="font-display text-3xl font-bold text-slate-400">?</span>
                ) : card.kind === 'english' ? (
                  <div>
                    <p className="text-xs font-medium text-slate-500">English</p>
                    <p className="mt-1 font-display text-xl font-bold tracking-wide text-slate-900">
                      {card.label}
                    </p>
                  </div>
                ) : (
                  <div>
                    <span className="text-3xl" aria-hidden="true">
                      {card.emoji}
                    </span>
                    <p className="mt-2 text-sm font-semibold text-slate-800">{card.label}</p>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {allMatched && (
          <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5 sm:flex-row">
            <div className="flex items-center gap-3 text-emerald-950">
              <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
              <div>
                <p className="font-display text-lg font-semibold">
                  You matched all {words.length} pairs in {moves} moves!
                </p>
                <p className="text-sm text-emerald-900">
                  Words learned: {matchedWords.join(', ')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setSeed((s) => s + 1)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={onExit}
                className="rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-100 whitespace-nowrap shrink-0"
              >
                All Topics
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
