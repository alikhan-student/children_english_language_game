import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GameQuestion, RoundCount, TopicId } from '../types.ts';
import { fetchRound } from '../utils/gameEngine.ts';
import { playChime, speakEnglish } from '../utils/sound.ts';

interface FlashcardStageProps {
  topic: TopicId;
  topicLabel: string;
  roundCount: RoundCount;
  muted: boolean;
  onToggleMute: () => void;
  onExit: () => void;
  onRoundComplete: (starsEarned: number, roundStreak: number, learnedWords: string[]) => void;
}

export const FlashcardStage: React.FC<FlashcardStageProps> = ({
  topic,
  topicLabel,
  roundCount,
  muted,
  onToggleMute,
  onExit,
  onRoundComplete,
}) => {
  const [cards, setCards] = useState<GameQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [stars, setStars] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [knownWords, setKnownWords] = useState<string[]>([]);
  const [reviewWords, setReviewWords] = useState<string[]>([]);
  const [roundDone, setRoundDone] = useState(false);
  const [seed, setSeed] = useState(0);

  useEffect(() => {
    let active = true;
    const setup = async () => {
      setLoading(true);
      setCurrentIndex(0);
      setFlipped(false);
      setStars(0);
      setStreak(0);
      setBestStreak(0);
      setKnownWords([]);
      setReviewWords([]);
      setRoundDone(false);

      const loaded = await fetchRound(topic, 'flash', roundCount);
      if (!active) return;
      setCards(loaded);
      setLoading(false);
    };

    void setup();
    return () => {
      active = false;
    };
  }, [topic, roundCount, seed]);

  const currentCard = cards[currentIndex];

  useEffect(() => {
    if (currentCard && !roundDone) {
      speakEnglish(currentCard.word, muted);
    }
  }, [currentCard, roundDone, muted]);

  const advanceCard = (knewIt: boolean) => {
    if (!currentCard) return;

    let nextStars = stars;
    let nextBest = bestStreak;
    let nextKnown = knownWords;

    if (knewIt) {
      playChime('correct', muted);
      nextStars = stars + 1;
      const nextStreak = streak + 1;
      nextBest = Math.max(bestStreak, nextStreak);
      nextKnown = knownWords.includes(currentCard.word)
        ? knownWords
        : [...knownWords, currentCard.word];
      setStars(nextStars);
      setStreak(nextStreak);
      setBestStreak(nextBest);
      setKnownWords(nextKnown);
    } else {
      playChime('tap', muted);
      setStreak(0);
      setReviewWords((prev) =>
        prev.includes(currentCard.word) ? prev : [...prev, currentCard.word],
      );
    }

    if (currentIndex + 1 >= cards.length) {
      playChime('victory', muted);
      setRoundDone(true);
      onRoundComplete(nextStars, nextBest, nextKnown);
      return;
    }

    setCurrentIndex((prev) => prev + 1);
    setFlipped(false);
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-600">
          Preparing your Speed Flashcards deck...
        </div>
      </section>
    );
  }

  if (!currentCard) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-xl font-semibold text-slate-900">
            Could not load flashcards right now.
          </p>
          <button
            type="button"
            onClick={onExit}
            className="mt-4 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
          >
            Back to Topics
          </button>
        </div>
      </section>
    );
  }

  if (roundDone) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 md:p-12">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
              <Star className="h-9 w-9 fill-amber-400 text-amber-500" />
            </div>
            <h2 className="mt-5 font-display text-3xl font-bold text-slate-900 text-balance">
              Flashcard Deck Complete!
            </h2>
            <p className="mt-2 text-base text-slate-600">
              You knew <span className="font-semibold text-slate-900 tabular-nums">{stars}</span>{' '}
              out of <span className="font-semibold text-slate-900 tabular-nums">{cards.length}</span>{' '}
              words in {topicLabel}.
              {reviewWords.length > 0 ? ` Keep practicing: ${reviewWords.join(', ')}.` : ''}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 border-t border-slate-200 pt-8 sm:grid-cols-2">
            {cards.map((card) => (
              <div
                key={card.word}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl" aria-hidden="true">
                    {card.emoji}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-lg font-bold tracking-wide text-slate-900">
                      {card.word}{' '}
                      <span className="font-sans text-sm font-medium text-slate-500">
                        · {card.urdu}
                      </span>
                    </p>
                    <p className="truncate text-sm text-slate-600">{card.example}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakEnglish(card.word, false)}
                  aria-label={`Listen to ${card.word}`}
                  className="ml-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:text-sky-700"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setSeed((s) => s + 1)}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-6 py-3.5 text-base font-semibold text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" />
              New Flashcard Deck
            </button>
            <button
              type="button"
              onClick={onExit}
              className="rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-base font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Choose Another Topic
            </button>
          </div>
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
          <span>Speed Flashcards</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Card {currentIndex + 1} of {cards.length}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 tabular-nums">
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
            <span>{stars} Known</span>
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
            Exit Deck
          </button>
        </div>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-sky-600 transition-transform duration-200 ease-out origin-left"
          style={{
            transform: `scaleX(${(currentIndex + (flipped ? 1 : 0)) / cards.length})`,
          }}
        />
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 md:p-12">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-sky-50 text-6xl select-none">
            <span role="img" aria-label={currentCard.topic}>
              {currentCard.emoji}
            </span>
          </div>

          <h2 className="mt-6 font-display text-4xl font-bold tracking-wider text-slate-900 md:text-5xl">
            {currentCard.word}
          </h2>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => speakEnglish(currentCard.word, false)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50 whitespace-nowrap shrink-0"
            >
              <Volume2 className="h-4 w-4 text-sky-600" />
              <span>Hear Word</span>
            </button>

            {!flipped && (
              <button
                type="button"
                onClick={() => {
                  playChime('tap', muted);
                  setFlipped(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
              >
                <Eye className="h-4 w-4" />
                <span>Show Urdu Meaning & Sentence</span>
              </button>
            )}
          </div>
        </div>

        {flipped && (
          <div className="mt-8 border-t border-slate-200 pt-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Urdu Meaning
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-sky-800">
              {currentCard.urdu}
            </p>
            <p className="mx-auto mt-3 max-w-xl text-base text-slate-700">
              {currentCard.clue}
            </p>
            <p className="mx-auto mt-3 max-w-xl rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800">
              “{currentCard.example}”
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => advanceCard(false)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                Practice Again Later
              </button>
              <button
                type="button"
                onClick={() => advanceCard(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>I Know This Word</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
