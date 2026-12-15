import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Mic,
  RotateCcw,
  Send,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { BuddyMessage } from '../types.ts';
import { speakEnglish } from '../utils/sound.ts';

const INITIAL_GREETING: BuddyMessage = {
  id: 'buddy-welcome',
  role: 'model',
  text: 'Assalam o Alaikum mere pyare dost! Main hoon English Buddy, aapka English seekhne ka dost. Aap mujhse English, Urdu, ya Roman Urdu mein koi bhi lafz, spelling, ya grammar pooch sakte hain. Jaise aap pooch sakte hain, Apple ko Urdu mein kya kehte hain. Batayiye, aaj hum kaunsa naya English word seekhein?',
};

const QUICK_QUESTIONS = [
  'Apple ko Urdu mein kya kehte hain?',
  'سیب کو انگلش میں کیا کہتے ہیں؟',
  'How do you spell Elephant?',
  'Is aur Are kab use karte hain?',
];

interface EnglishBuddyProps {
  initialQuestion?: string | null;
  onConsumeInitialQuestion?: () => void;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

export const EnglishBuddy: React.FC<EnglishBuddyProps> = ({
  initialQuestion,
  onConsumeInitialQuestion,
}) => {
  const [messages, setMessages] = useState<BuddyMessage[]>([INITIAL_GREETING]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [avatarBroken, setAvatarBroken] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioRequestSeqRef = useRef(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const messagesRef = useRef<BuddyMessage[]>(messages);
  const sendingRef = useRef<boolean>(sending);
  const playingMessageIdRef = useRef<string | null>(playingMessageId);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    sendingRef.current = sending;
  }, [sending]);

  useEffect(() => {
    playingMessageIdRef.current = playingMessageId;
  }, [playingMessageId]);

  const stopAllAudio = useCallback(() => {
    audioRequestSeqRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPlayingMessageId(null);
    setLoadingAudioId(null);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const lastAutoAskedRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      stopAllAudio();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stopAllAudio]);

  const playMessageAudio = useCallback(
    async (msg: BuddyMessage) => {
      if (playingMessageIdRef.current === msg.id) {
        stopAllAudio();
        return;
      }

      stopAllAudio();
      const requestSeq = audioRequestSeqRef.current;

      if (msg.audioBase64) {
        const audio = new Audio(`data:audio/wav;base64,${msg.audioBase64}`);
        audioRef.current = audio;
        setPlayingMessageId(msg.id);
        audio.onended = () => {
          setPlayingMessageId(null);
          audioRef.current = null;
        };
        audio.onerror = () => {
          setPlayingMessageId(null);
          audioRef.current = null;
        };
        await audio.play().catch(() => {
          if (audioRequestSeqRef.current === requestSeq) {
            speakEnglish(msg.text, false, () => setPlayingMessageId(null));
          }
        });
        return;
      }

      setLoadingAudioId(msg.id);
      try {
        const res = await fetchWithTimeout(
          '/api/buddy/tts',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: msg.text }),
          },
          14000,
        );

        if (audioRequestSeqRef.current !== requestSeq) {
          return;
        }

        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          throw new Error('TTS unavailable');
        }

        const data = (await res.json()) as { audioBase64?: string };
        if (audioRequestSeqRef.current !== requestSeq) {
          return;
        }

        if (!data.audioBase64) {
          throw new Error('Empty audio');
        }

        const audioBase64 = data.audioBase64;
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, audioBase64 } : m)),
        );

        const audio = new Audio(`data:audio/wav;base64,${audioBase64}`);
        audioRef.current = audio;
        setPlayingMessageId(msg.id);
        audio.onended = () => {
          setPlayingMessageId(null);
          audioRef.current = null;
        };
        audio.onerror = () => {
          setPlayingMessageId(null);
          audioRef.current = null;
        };
        await audio.play();
      } catch {
        if (audioRequestSeqRef.current === requestSeq) {
          setPlayingMessageId(msg.id);
          speakEnglish(msg.text, false, () => setPlayingMessageId(null));
        }
      } finally {
        if (audioRequestSeqRef.current === requestSeq) {
          setLoadingAudioId(null);
        }
      }
    },
    [stopAllAudio],
  );

  const sendQuestion = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || sendingRef.current) return;

      setError(null);
      stopAllAudio();

      const userMsg: BuddyMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        text: trimmed,
      };

      const nextMessages = [...messagesRef.current, userMsg];
      messagesRef.current = nextMessages;
      setMessages(nextMessages);
      setInput('');
      sendingRef.current = true;
      setSending(true);

      try {
        const historyPayload = nextMessages
          .filter((m) => m.id !== INITIAL_GREETING.id)
          .slice(0, -1)
          .map((m) => ({ role: m.role, text: m.text }));

        const res = await fetchWithTimeout(
          '/api/buddy/chat',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: trimmed,
              history: historyPayload,
            }),
          },
          33000,
        );

        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error(
            'English Buddy AI endpoint did not respond with JSON. Make sure the /api/buddy/chat route and GEMINI_API_KEY are configured.',
          );
        }

        const data = (await res.json()) as { reply?: string; error?: string };
        if (!res.ok || !data.reply) {
          throw new Error(data.error || 'English Buddy could not answer right now.');
        }

        const buddyMsg: BuddyMessage = {
          id: `buddy-${Date.now()}`,
          role: 'model',
          text: data.reply,
        };

        setMessages((prev) => {
          const updated = [...prev, buddyMsg];
          messagesRef.current = updated;
          return updated;
        });
        if (autoSpeak) {
          void playMessageAudio(buddyMsg);
        }
      } catch (err) {
        if (err instanceof DOMException && (err.name === 'AbortError' || err.name === 'TimeoutError')) {
          setError('English Buddy took a little too long to reply. Please tap Ask again!');
        } else {
          setError(
            err instanceof Error
              ? err.message
              : 'Could not reach English Buddy. Please try again.',
          );
        }
      } finally {
        sendingRef.current = false;
        setSending(false);
      }
    },
    [autoSpeak, playMessageAudio, stopAllAudio],
  );

  useEffect(() => {
    if (!initialQuestion) {
      lastAutoAskedRef.current = null;
      return;
    }
    if (initialQuestion !== lastAutoAskedRef.current) {
      lastAutoAskedRef.current = initialQuestion;
      void sendQuestion(initialQuestion);
      onConsumeInitialQuestion?.();
    }
  }, [initialQuestion, onConsumeInitialQuestion, sendQuestion]);

  const handleToggleRecording = async () => {
    if (recording) {
      mediaRecorderRef.current?.stop();
      setRecording(false);
      return;
    }

    setError(null);
    stopAllAudio();

    if (
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setError('Voice recording is not supported in this browser. Please type your question.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : MediaRecorder.isTypeSupported('audio/mp4')
            ? 'audio/mp4'
            : MediaRecorder.isTypeSupported('audio/ogg')
              ? 'audio/ogg'
              : '';
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);
      const rawMime = recorder.mimeType || preferredMime || 'audio/webm';
      const cleanMime = rawMime.split(';')[0].trim() || 'audio/webm';
      mediaChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          mediaChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;

        const blob = new Blob(mediaChunksRef.current, { type: cleanMime });
        if (blob.size < 100) {
          setError('Recording was too short. Tap Speak, talk clearly, then tap Stop Recording.');
          return;
        }

        setTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const result = typeof reader.result === 'string' ? reader.result : '';
              const parts = result.split(',');
              resolve(parts[1] || '');
            };
            reader.onerror = () => reject(new Error('Could not read audio recording.'));
            reader.readAsDataURL(blob);
          });

          const res = await fetchWithTimeout(
            '/api/buddy/transcribe',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                audioBase64: base64,
                mimeType: cleanMime,
              }),
            },
            25000,
          );

          const contentType = res.headers.get('content-type') || '';
          if (!contentType.includes('application/json')) {
            throw new Error(
              'Voice transcription endpoint did not respond with JSON. Make sure the /api/buddy/transcribe route is deployed.',
            );
          }

          const data = (await res.json()) as { transcript?: string; error?: string };
          if (!res.ok || !data.transcript) {
            throw new Error(data.error || 'Could not understand the recording.');
          }

          await sendQuestion(data.transcript);
        } catch (err) {
          if (err instanceof DOMException && (err.name === 'AbortError' || err.name === 'TimeoutError')) {
            setError('Listening took too long. Please try speaking again.');
          } else {
            setError(
              err instanceof Error
                ? err.message
                : 'Could not hear your voice clearly. Please try again.',
            );
          }
        } finally {
          setTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setRecording(true);
    } catch (err) {
      const errorName = err instanceof DOMException ? err.name : '';
      if (errorName === 'NotFoundError' || errorName === 'DevicesNotFoundError') {
        setError('No microphone was found on this device. Please connect a mic or type your question.');
      } else if (errorName === 'NotReadableError' || errorName === 'TrackStartError') {
        setError('Your microphone is being used by another app. Close the other app and try again.');
      } else {
        setError('Microphone permission is blocked or not allowed. Allow microphone access in your browser and reload.');
      }
    }
  };

  const handleReset = () => {
    stopAllAudio();
    setError(null);
    setMessages([INITIAL_GREETING]);
  };

  return (
    <section className="mx-auto max-w-6xl px-6 py-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Zone: English Buddy Guide & Starter Questions */}
        <aside className="flex flex-col gap-6 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-sky-50">
                {avatarBroken ? (
                  <div className="flex h-full w-full items-center justify-center">
                    <BookOpen className="h-8 w-8 text-sky-600" />
                  </div>
                ) : (
                  <img
                    src="/src/assets/images/hero_storybook_owl_1796886764583.jpg"
                    alt="English Buddy friendly tutor"
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarBroken(true)}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-slate-900">
                  English Buddy
                </h1>
                <p className="text-sm text-slate-600">
                  English · Urdu · Roman Urdu Tutor
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              Ask about any English word, spelling, translation, or grammar rule. Type or tap Speak
              in English, Urdu, or Roman Urdu and English Buddy will answer kindly and read it aloud.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5">
              <button
                type="button"
                onClick={() => {
                  const next = !autoSpeak;
                  setAutoSpeak(next);
                  if (!next) stopAllAudio();
                }}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  autoSpeak
                    ? 'border-sky-200 bg-sky-50 text-sky-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {autoSpeak ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                <span>{autoSpeak ? 'Voice Auto-Read On' : 'Voice Auto-Read Off'}</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" />
                <span>New Chat</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Try Asking English Buddy
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Tap any question to hear how he answers.
            </p>
            <div className="mt-4 flex flex-col gap-2.5">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={sending || transcribing}
                  onClick={() => void sendQuestion(q)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm font-medium text-slate-800 transition-colors hover:border-sky-300 hover:bg-sky-50 disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Zone: Conversation Stage */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white lg:col-span-8 min-h-[560px]">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Talk with English Buddy
              </h2>
              <p className="text-xs text-slate-500">
                Short, gentle answers built for voice read-aloud
              </p>
            </div>
            {playingMessageId && (
              <button
                type="button"
                onClick={stopAllAudio}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                <Square className="h-3.5 w-3.5 fill-slate-700" />
                <span>Stop Voice</span>
              </button>
            )}
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-6 max-h-[480px]">
            {messages.map((msg) => {
              const isBuddy = msg.role === 'model';
              const isPlaying = playingMessageId === msg.id;
              const isLoadingAudio = loadingAudioId === msg.id;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isBuddy ? 'items-start' : 'items-end'}`}
                >
                  <span className="mb-1.5 text-xs font-medium text-slate-500">
                    {isBuddy ? 'English Buddy' : 'You'}
                  </span>
                  <div
                    className={`max-w-2xl rounded-2xl px-5 py-4 text-base leading-relaxed ${
                      isBuddy
                        ? 'border border-slate-200 bg-slate-50 text-slate-900'
                        : 'bg-sky-600 text-white'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {isBuddy && (
                      <div className="mt-3 flex items-center gap-3 border-t border-slate-200/80 pt-3">
                        <button
                          type="button"
                          onClick={() => void playMessageAudio(msg)}
                          disabled={isLoadingAudio}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-sky-300 hover:bg-sky-50 whitespace-nowrap shrink-0"
                        >
                          {isPlaying ? (
                            <>
                              <Square className="h-3.5 w-3.5 fill-sky-600 text-sky-600" />
                              <span>Stop</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3.5 w-3.5 text-sky-600" />
                              <span>{isLoadingAudio ? 'Loading Voice...' : 'Listen'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex flex-col items-start">
                <span className="mb-1.5 text-xs font-medium text-slate-500">
                  English Buddy
                </span>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-base text-slate-600">
                  English Buddy is thinking of a friendly answer...
                </div>
              </div>
            )}

            {transcribing && (
              <div className="flex flex-col items-end">
                <span className="mb-1.5 text-xs font-medium text-slate-500">You</span>
                <div className="rounded-2xl bg-sky-50 px-5 py-3 text-sm font-medium text-sky-800">
                  Listening to your voice...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {error && (
            <div className="mx-6 mb-3 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
              <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
              <span>{error}</span>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion(input);
            }}
            className="border-t border-slate-200 p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
              <button
                type="button"
                onClick={() => void handleToggleRecording()}
                disabled={sending || transcribing}
                className={`inline-flex h-12 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  recording
                    ? 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-300 hover:bg-sky-50'
                }`}
              >
                {recording ? (
                  <Square className="h-4 w-4 fill-rose-600 text-rose-600" />
                ) : (
                  <Mic className="h-4 w-4 text-sky-600" />
                )}
                <span>{recording ? 'Stop Recording' : 'Speak'}</span>
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={sending || recording || transcribing}
                placeholder="Type in English, Urdu, or Roman Urdu..."
                className="h-12 w-full flex-1 rounded-xl border border-slate-200 bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
              />

              <button
                type="submit"
                disabled={!input.trim() || sending || recording || transcribing}
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-sky-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Send className="h-4 w-4" />
                <span>Ask</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
