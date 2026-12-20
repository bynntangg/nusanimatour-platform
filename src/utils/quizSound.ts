const SOUND_PREF_KEY = 'nusanimatour_quiz_sound';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContextClass(): (new () => AudioContext) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    AudioContext?: new () => AudioContext;
    webkitAudioContext?: new () => AudioContext;
  };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

function getOrCreateAudioContext(): AudioContext | null {
  const Ctor = getAudioContextClass();
  if (!Ctor) return null;
  try {
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new Ctor();
    }
    if (sharedAudioCtx.state === 'suspended' && typeof sharedAudioCtx.resume === 'function') {
      void sharedAudioCtx.resume().catch(() => {
        // Ignore resume failure in restricted environments
      });
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function isQuizSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(SOUND_PREF_KEY);
    return raw !== 'off';
  } catch {
    return true;
  }
}

export function setQuizSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SOUND_PREF_KEY, enabled ? 'on' : 'off');
  } catch {
    // Ignore storage restriction
  }
}

interface ToneStep {
  freq: number;
  startOffsetSec: number;
  durationSec: number;
  type?: OscillatorType;
  peakGain?: number;
}

function scheduleTones(steps: ToneStep[]): boolean {
  if (!isQuizSoundEnabled()) return false;
  const ctx = getOrCreateAudioContext();
  if (!ctx) return false;

  try {
    const now = ctx.currentTime;
    steps.forEach((step) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + step.startOffsetSec;
      const end = start + step.durationSec;
      const peak = step.peakGain ?? 0.12;

      osc.type = step.type ?? 'triangle';
      osc.frequency.setValueAtTime(step.freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peak, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(end + 0.02);
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Cheerful ascending bell chime when user answers correctly.
 * Adds a high sparkle note when on a 2+ answer streak.
 */
export function playQuizCorrectSound(streak = 1): boolean {
  const tones: ToneStep[] = [
    { freq: 523.25, startOffsetSec: 0, durationSec: 0.14, type: 'triangle', peakGain: 0.12 },
    { freq: 659.25, startOffsetSec: 0.08, durationSec: 0.16, type: 'triangle', peakGain: 0.13 },
    { freq: 783.99, startOffsetSec: 0.16, durationSec: 0.22, type: 'sine', peakGain: 0.11 },
  ];
  if (streak >= 2) {
    tones.push({
      freq: 1046.5,
      startOffsetSec: 0.24,
      durationSec: 0.24,
      type: 'sine',
      peakGain: 0.09,
    });
  }
  return scheduleTones(tones);
}

/**
 * Gentle muted descending tone when user answers incorrectly.
 */
export function playQuizWrongSound(): boolean {
  return scheduleTones([
    { freq: 329.63, startOffsetSec: 0, durationSec: 0.14, type: 'sine', peakGain: 0.12 },
    { freq: 246.94, startOffsetSec: 0.11, durationSec: 0.2, type: 'triangle', peakGain: 0.11 },
  ]);
}

/**
 * End-of-quiz fanfare when finishing all questions (celebratory for pass, gentle encouragement for retry).
 */
export function playQuizCompleteSound(passed: boolean): boolean {
  if (passed) {
    return scheduleTones([
      { freq: 523.25, startOffsetSec: 0, durationSec: 0.15, type: 'triangle', peakGain: 0.12 },
      { freq: 659.25, startOffsetSec: 0.1, durationSec: 0.15, type: 'triangle', peakGain: 0.12 },
      { freq: 783.99, startOffsetSec: 0.2, durationSec: 0.18, type: 'triangle', peakGain: 0.13 },
      { freq: 1046.5, startOffsetSec: 0.31, durationSec: 0.36, type: 'sine', peakGain: 0.14 },
    ]);
  }
  return scheduleTones([
    { freq: 392.0, startOffsetSec: 0, durationSec: 0.15, type: 'sine', peakGain: 0.1 },
    { freq: 329.63, startOffsetSec: 0.13, durationSec: 0.15, type: 'sine', peakGain: 0.1 },
    { freq: 392.0, startOffsetSec: 0.27, durationSec: 0.22, type: 'triangle', peakGain: 0.1 },
  ]);
}
