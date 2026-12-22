import type { LanguageCode } from '../types/models';

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function stopNarration(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // No-op in environments blocking speech synthesis
  }
}

const SPEECH_LANG_MAP: Record<LanguageCode, string> = {
  id: 'id-ID',
  en: 'en-US',
  ja: 'ja-JP',
  zh: 'zh-CN',
  ko: 'ko-KR',
  fr: 'fr-FR',
};

export function speakNarration(
  text: string,
  language: LanguageCode = 'id',
  onEnd?: () => void,
): boolean {
  if (!isSpeechSupported() || !text.trim()) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LANG_MAP[language] ?? 'id-ID';
    utterance.rate = 0.98;
    utterance.pitch = 1;
    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
