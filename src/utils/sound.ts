let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playChime(type: 'correct' | 'try_again' | 'victory' | 'tap', muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playNote = (freq: number, startOffset: number, duration: number, gainPeak: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  if (type === 'tap') {
    playNote(520, 0, 0.07, 0.05);
  } else if (type === 'correct') {
    playNote(523.25, 0, 0.14, 0.09); // C5
    playNote(659.25, 0.09, 0.18, 0.09); // E5
    playNote(783.99, 0.18, 0.25, 0.1); // G5
  } else if (type === 'try_again') {
    playNote(330, 0, 0.12, 0.06);
    playNote(293.66, 0.1, 0.16, 0.06);
  } else if (type === 'victory') {
    playNote(523.25, 0, 0.15, 0.09);
    playNote(659.25, 0.1, 0.15, 0.09);
    playNote(783.99, 0.2, 0.15, 0.09);
    playNote(1046.5, 0.3, 0.35, 0.11);
  }
}

export function speakEnglish(text: string, muted: boolean, onDone?: () => void) {
  if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onDone?.();
    return;
  }

  let finished = false;
  let fallbackTimer: number | undefined;
  const finish = () => {
    if (finished) return;
    finished = true;
    if (fallbackTimer !== undefined) {
      window.clearTimeout(fallbackTimer);
    }
    onDone?.();
  };

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.toLowerCase());
    utterance.lang = 'en-US';
    utterance.rate = 0.88;
    utterance.pitch = 1.05;
    utterance.onend = finish;
    utterance.onerror = finish;
    const estimatedMs = Math.min(20000, Math.max(2500, text.length * 95));
    fallbackTimer = window.setTimeout(finish, estimatedMs);
    window.speechSynthesis.speak(utterance);
  } catch {
    finish();
  }
}
