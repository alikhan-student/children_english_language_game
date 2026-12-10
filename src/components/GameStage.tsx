import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  CheckAnswerResult,
  GameMode,
  GameQuestion,
  RoundCount,
  TopicId,
} from '../types.ts';
import { fetchRound, submitAnswer } from '../utils/gameEngine.ts';
import { playChime, speakEnglish } from '../utils/sound.ts';
import { FlashcardStage } from './FlashcardStage.tsx';
import { MemoryGameStage } from './MemoryGameStage.tsx';

interface GameStageProps {
  topic: TopicId;
  mode: GameMode;
  roundCount?: RoundCount;
  muted: boolean;
  onToggleMute: () => void;
  onExit: () => void;
  onRoundComplete: (starsEarned: number, roundStreak: number, learnedWords: string[]) => void;
}

const TOPIC_NAMES: Record<TopicId, string> = {
  all: 'All Daily Topics',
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

const MODE_NAMES: Record<GameMode, string> = {
  match: 'Word Match',
  missing: 'Missing Letter',
  scramble: 'Word Scramble',
  listen: 'Listen & Pick',
  sentence: 'Sentence Builder',
  urdu_en: 'Urdu → English',
  flash: 'Speed Flashcards',
  memory: 'Memory Pairs',
  mix: 'Mixed Adventure',
};

const QuizGameStage: React.FC<GameStageProps> = ({
  topic,
  mode,
  roundCount = 6,
  muted,
  onToggleMute,
  onExit,
  onRoundComplete,
}) => {
  const [questions, setQuestions] = useState<GameQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [stars, setStars] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestRoundStreak, setBestRoundStreak] = useState(0);
  const [learnedWords, setLearnedWords] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<CheckAnswerResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const [roundSeed, setRoundSeed] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [hadWrongAttempt, setHadWrongAttempt] = useState(false);

  useEffect(() => {
    let active = true;
    const loadRound = async () => {
      setLoading(true);
      setError(null);
      setCurrentIndex(0);
      setStars(0);
      setStreak(0);
      setBestRoundStreak(0);
      setLearnedWords([]);
      setShowHint(false);
      setFeedback(null);
      setPickedIndices([]);
      setHadWrongAttempt(false);
      setRoundDone(false);

      try {
        const loaded = await fetchRound(topic, mode, roundCount);
        if (!active) return;
        if (!loaded || loaded.length === 0) {
          throw new Error('No questions returned.');
        }
        setQuestions(loaded);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Something went wrong.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadRound();
    return () => {
      active = false;
    };
  }, [topic, mode, roundCount, roundSeed]);

  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    if (currentQuestion && currentQuestion.mode === 'listen' && !feedback?.correct) {
      speakEnglish(currentQuestion.word, muted);
    }
  }, [currentQuestion, feedback?.correct, muted]);

  const handleSubmitGuess = async (guess: string) => {
    if (!currentQuestion || submitting || feedback?.correct) return;
    setSubmitting(true);

    try {
      const result = await submitAnswer(
        currentQuestion.mode,
        currentQuestion.word,
        guess,
        currentQuestion.hidden_index ?? null,
      );
      setFeedback(result);

      if (result.correct) {
        playChime('correct', muted);
        speakEnglish(currentQuestion.word, muted);
        setStars((prev) => prev + 1);
        const nextStreak = hadWrongAttempt ? 1 : streak + 1;
        setStreak(nextStreak);
        setBestRoundStreak((prev) => Math.max(prev, nextStreak));
        setLearnedWords((prev) =>
          prev.includes(currentQuestion.word) ? prev : [...prev, currentQuestion.word],
        );
      } else {
        playChime('try_again', muted);
        setHadWrongAttempt(true);
        setStreak(0);
      }
    } catch {
      setFeedback({
        correct: false,
        message: 'Could not check your answer right now. Please try again.',
        word: currentQuestion.word,
        example: currentQuestion.example,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 >= questions.length) {
      playChime('victory', muted);
      setRoundDone(true);
      onRoundComplete(stars, bestRoundStreak, learnedWords);
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setShowHint(false);
    setFeedback(null);
    setPickedIndices([]);
    setHadWrongAttempt(false);
  };

  const handleScramblePick = (tileIndex: number) => {
    if (!currentQuestion || feedback?.correct || pickedIndices.includes(tileIndex)) return;
    playChime('tap', muted);
    const nextPicked = [...pickedIndices, tileIndex];
    setPickedIndices(nextPicked);

    const letters = currentQuestion.scrambled_letters ?? [];
    if (nextPicked.length === letters.length) {
      const assembled = nextPicked.map((i) => letters[i]).join('');
      void handleSubmitGuess(assembled);
    }
  };

  const handleScrambleRemove = (slotPosition: number) => {
    if (feedback?.correct) return;
    playChime('tap', muted);
    setFeedback(null);
    setPickedIndices((prev) => prev.filter((_, idx) => idx !== slotPosition));
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-2xl font-semibold text-slate-900">
            Getting your daily-life word cards ready...
          </p>
          <p className="mt-2 text-base text-slate-600">
            Picking {roundCount} fresh words from {TOPIC_NAMES[topic]}.
          </p>
        </div>
      </section>
    );
  }

  if (error || !currentQuestion) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-2xl font-semibold text-slate-900">
            Oops, we could not load this round
          </p>
          <p className="mt-2 text-base text-slate-600">{error || 'Please try again.'}</p>
          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setRoundSeed((s) => s + 1)}
              className="rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={onExit}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Back to Topics
            </button>
          </div>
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
              Round Complete! Great Reading!
            </h2>
            <p className="mt-2 text-base text-slate-600">
              You earned <span className="font-semibold text-slate-900 tabular-nums">{stars}</span>{' '}
              out of{' '}
              <span className="font-semibold text-slate-900 tabular-nums">{questions.length}</span>{' '}
              stars in {TOPIC_NAMES[topic]}.
            </p>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-8">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Daily Words You Practiced
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {questions.map((q) => (
                <div
                  key={q.word}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl" aria-hidden="true">
                      {q.emoji}
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-lg font-bold tracking-wide text-slate-900">
                        {q.word}{' '}
                        <span className="font-sans text-sm font-medium text-slate-500">
                          · {q.urdu}
                        </span>
                      </p>
                      <p className="truncate text-sm text-slate-600">{q.clue}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakEnglish(q.word, false)}
                    aria-label={`Listen to ${q.word}`}
                    className="ml-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:border-sky-300 hover:text-sky-700"
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setRoundSeed((s) => s + 1)}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </button>
            <button
              type="button"
              onClick={onExit}
              className="rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-base font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Choose Another Topic
            </button>
          </div>
        </div>
      </section>
    );
  }

  const scrambledLetters = currentQuestion.scrambled_letters ?? [];
  const maskedLetters = currentQuestion.masked_letters ?? [];

  return (
    <section className="mx-auto max-w-4xl px-6 py-8">
      {/* Unobtrusive Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
        <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-600">
          <span className="font-semibold text-slate-900">{TOPIC_NAMES[topic]}</span>
          <span aria-hidden="true">·</span>
          <span>{MODE_NAMES[mode]}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Question {currentIndex + 1} of {questions.length}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 tabular-nums">
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
            <span>{stars} Stars</span>
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span>{muted ? 'Sound Off' : 'Sound On'}</span>
          </button>
          <button
            type="button"
            onClick={onExit}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            Exit Round
          </button>
        </div>
      </div>

      {/* Progress Line */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-sky-600 transition-transform duration-200 ease-out origin-left"
          style={{
            transform: `scaleX(${(currentIndex + (feedback?.correct ? 1 : 0)) / questions.length})`,
          }}
        />
      </div>

      {/* Main Play Card */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 md:p-10">
        {/* Clue / Prompt Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-sky-50 text-6xl select-none">
            <span role="img" aria-label={currentQuestion.topic}>
              {currentQuestion.emoji}
            </span>
          </div>

          {currentQuestion.mode === 'listen' ? (
            <>
              <p className="mt-6 font-display text-2xl font-semibold text-slate-900 md:text-3xl text-balance">
                Listen carefully and pick the English word you hear!
              </p>
              <p className="mt-2 text-base text-slate-500">
                Urdu meaning: {currentQuestion.urdu}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => speakEnglish(currentQuestion.word, false)}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Hear Word Again</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowHint((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <HelpCircle className="h-4 w-4 text-amber-500" />
                  <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                </button>
              </div>
            </>
          ) : currentQuestion.mode === 'urdu_en' ? (
            <>
              <p className="mt-5 text-xs font-medium text-slate-500">
                Translate this Urdu word into English
              </p>
              <p className="mt-2 font-display text-3xl font-bold text-slate-900 md:text-4xl text-balance">
                {currentQuestion.urdu}
              </p>
              <p className="mt-2 max-w-xl text-sm text-slate-600">
                {currentQuestion.clue}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => speakEnglish(currentQuestion.clue, false)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-sky-300 hover:bg-sky-50 whitespace-nowrap shrink-0"
                >
                  <Volume2 className="h-4 w-4 text-sky-600" />
                  <span>Read Clue Aloud</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowHint((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <HelpCircle className="h-4 w-4 text-amber-500" />
                  <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                </button>
              </div>
            </>
          ) : currentQuestion.mode === 'sentence' ? (
            <>
              <p className="mt-5 text-xs font-medium text-slate-500">
                Fill in the missing everyday word · Urdu: {currentQuestion.urdu}
              </p>
              <p className="mt-3 max-w-xl font-display text-2xl font-semibold leading-snug text-slate-900 md:text-3xl text-balance">
                {currentQuestion.blanked_sentence || currentQuestion.clue}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => speakEnglish(currentQuestion.example, false)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-sky-300 hover:bg-sky-50 whitespace-nowrap shrink-0"
                >
                  <Volume2 className="h-4 w-4 text-sky-600" />
                  <span>Hear Full Sentence</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowHint((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <HelpCircle className="h-4 w-4 text-amber-500" />
                  <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="mt-6 max-w-xl font-display text-2xl font-semibold leading-snug text-slate-900 md:text-3xl text-balance">
                {currentQuestion.clue}
              </p>
              <p className="mt-2 text-sm font-medium text-slate-500">
                Urdu: {currentQuestion.urdu}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => speakEnglish(currentQuestion.clue, false)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-sky-300 hover:bg-sky-50 whitespace-nowrap shrink-0"
                >
                  <Volume2 className="h-4 w-4 text-sky-600" />
                  <span>Read Clue Aloud</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowHint((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <HelpCircle className="h-4 w-4 text-amber-500" />
                  <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                </button>
              </div>
            </>
          )}

          {showHint && (
            <p className="mt-4 rounded-xl bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-900">
              Hint: {currentQuestion.tip}
            </p>
          )}
        </div>

        {/* Mode Interaction Zone */}
        <div className="mt-8 border-t border-slate-200 pt-8">
          {(currentQuestion.mode === 'match' ||
            currentQuestion.mode === 'listen' ||
            currentQuestion.mode === 'sentence' ||
            currentQuestion.mode === 'urdu_en') && (
            <div>
              <p className="mb-4 text-center text-sm font-medium text-slate-500">
                {currentQuestion.mode === 'listen'
                  ? 'Tap the word you just heard'
                  : currentQuestion.mode === 'sentence'
                    ? 'Tap the word that fits the blank'
                    : currentQuestion.mode === 'urdu_en'
                      ? 'Tap the matching English word'
                      : 'Tap the English word that matches the clue'}
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {(currentQuestion.choices ?? []).map((choice) => {
                  const isSolved = feedback?.correct && choice === currentQuestion.word;
                  return (
                    <button
                      key={choice}
                      type="button"
                      disabled={Boolean(feedback?.correct) || submitting}
                      onClick={() => void handleSubmitGuess(choice)}
                      className={`min-h-16 rounded-xl border px-6 py-4 font-display text-2xl font-bold tracking-wider transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                        isSolved
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                          : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-sky-400 hover:bg-sky-50 active:scale-[0.98]'
                      }`}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {currentQuestion.mode === 'missing' && (
            <div className="flex flex-col items-center">
              <p className="mb-4 text-sm font-medium text-slate-500">
                Tap the missing letter to complete the word
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {maskedLetters.map((letter, idx) => {
                  const isBlank = letter === '_';
                  const revealed = isBlank && feedback?.correct ? currentQuestion.word[idx] : letter;
                  return (
                    <div
                      key={`${idx}-${letter}`}
                      className={`flex h-14 w-12 items-center justify-center rounded-xl border font-display text-2xl font-bold sm:h-16 sm:w-14 sm:text-3xl ${
                        isBlank
                          ? feedback?.correct
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                            : 'border-sky-400 bg-sky-50 text-sky-700'
                          : 'border-slate-200 bg-slate-50 text-slate-900'
                      }`}
                    >
                      {revealed === '_' ? '?' : revealed}
                    </div>
                  );
                })}
              </div>

              <div className="mt-7 grid w-full max-w-md grid-cols-4 gap-3">
                {(currentQuestion.choices ?? []).map((letter) => (
                  <button
                    key={letter}
                    type="button"
                    disabled={Boolean(feedback?.correct) || submitting}
                    onClick={() => void handleSubmitGuess(letter)}
                    className="min-h-14 rounded-xl border border-slate-200 bg-white font-display text-2xl font-bold text-slate-900 transition-all duration-150 hover:border-sky-400 hover:bg-sky-50 active:scale-[0.97]"
                  >
                    {letter}
                  </button>
                ))}
              </div>
            </div>
          )}

          {currentQuestion.mode === 'scramble' && (
            <div className="flex flex-col items-center">
              <p className="mb-4 text-sm font-medium text-slate-500">
                Tap the scrambled letters in order to spell the word
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {scrambledLetters.map((_, slotIdx) => {
                  const pickedTileIdx = pickedIndices[slotIdx];
                  const hasLetter = pickedTileIdx !== undefined;
                  const letter = hasLetter ? scrambledLetters[pickedTileIdx] : '';

                  return (
                    <button
                      key={`slot-${slotIdx}`}
                      type="button"
                      disabled={!hasLetter || Boolean(feedback?.correct)}
                      onClick={() => handleScrambleRemove(slotIdx)}
                      aria-label={hasLetter ? `Remove letter ${letter}` : 'Empty letter slot'}
                      className={`flex h-14 w-12 items-center justify-center rounded-xl border font-display text-2xl font-bold transition-colors sm:h-16 sm:w-14 sm:text-3xl ${
                        hasLetter
                          ? feedback?.correct
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                            : 'border-sky-500 bg-sky-50 text-sky-900 hover:bg-sky-100'
                          : 'border-dashed border-slate-300 bg-slate-50 text-slate-400'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                {scrambledLetters.map((letter, tileIdx) => {
                  const isUsed = pickedIndices.includes(tileIdx);
                  return (
                    <button
                      key={`tile-${tileIdx}`}
                      type="button"
                      disabled={isUsed || Boolean(feedback?.correct) || submitting}
                      onClick={() => handleScramblePick(tileIdx)}
                      className={`flex h-14 w-14 items-center justify-center rounded-xl border font-display text-2xl font-bold transition-all duration-150 ${
                        isUsed
                          ? 'border-slate-200 bg-slate-100 text-slate-300'
                          : 'border-slate-200 bg-white text-slate-900 hover:border-sky-400 hover:bg-sky-50 active:scale-[0.97]'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>

              {pickedIndices.length > 0 && !feedback?.correct && (
                <button
                  type="button"
                  onClick={() => {
                    setPickedIndices([]);
                    setFeedback(null);
                  }}
                  className="mt-4 text-sm font-semibold text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
                >
                  Clear Letters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`mt-8 flex flex-col justify-between gap-4 rounded-xl border p-5 sm:flex-row sm:items-center ${
              feedback.correct
                ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                : 'border-amber-200 bg-amber-50 text-amber-950'
            }`}
          >
            <div className="flex items-start gap-3">
              {feedback.correct ? (
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              ) : (
                <HelpCircle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
              )}
              <div>
                <p className="font-display text-lg font-semibold">{feedback.message}</p>
                {feedback.correct && feedback.example && (
                  <p className="mt-1 text-sm text-emerald-900">
                    Example: {feedback.example}
                  </p>
                )}
              </div>
            </div>

            {feedback.correct && (
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => speakEnglish(currentQuestion.word, false)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 whitespace-nowrap shrink-0"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Say Word</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
                >
                  <span>
                    {currentIndex + 1 >= questions.length ? 'Finish Round' : 'Next Word'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export const GameStage: React.FC<GameStageProps> = (props) => {
  if (props.mode === 'memory') {
    return (
      <MemoryGameStage
        topic={props.topic}
        topicLabel={TOPIC_NAMES[props.topic]}
        pairCount={(props.roundCount ?? 6) >= 10 ? 6 : 4}
        muted={props.muted}
        onToggleMute={props.onToggleMute}
        onExit={props.onExit}
        onRoundComplete={props.onRoundComplete}
      />
    );
  }

  if (props.mode === 'flash') {
    return (
      <FlashcardStage
        topic={props.topic}
        topicLabel={TOPIC_NAMES[props.topic]}
        roundCount={props.roundCount ?? 6}
        muted={props.muted}
        onToggleMute={props.onToggleMute}
        onExit={props.onExit}
        onRoundComplete={props.onRoundComplete}
      />
    );
  }

  return <QuizGameStage {...props} />;
};
