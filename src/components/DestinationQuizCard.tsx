import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Flame,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import type { Destination } from '../types/models';
import { useApp } from '../context/AppContext';
import { DESTINATIONS } from '../services/dataService';
import { getDestinationQuiz } from '../services/quizService';
import { localizeDestination } from '../services/contentI18n';
import { t, tr, translateQuizTopic } from '../services/i18n';
import {
  QuizAnswerFeedbackVisual,
  QuizCompletionVisual,
} from './QuizFeedbackVisual';
import {
  isQuizSoundEnabled,
  playQuizCompleteSound,
  playQuizCorrectSound,
  playQuizWrongSound,
  setQuizSoundEnabled,
} from '../utils/quizSound';

interface DestinationQuizCardProps {
  destination: Destination;
  hideQuestLink?: boolean;
  variant?: 'card' | 'embedded';
  onStepChange?: () => void;
}

export const DestinationQuizCard: React.FC<DestinationQuizCardProps> = ({
  destination,
  hideQuestLink = false,
  variant = 'card',
  onStepChange,
}) => {
  const { state, completeDestinationQuiz } = useApp();
  const lang = state.user.preferences.language;
  const localizedDest = useMemo(
    () => localizeDestination(destination, lang),
    [destination, lang],
  );
  const questions = useMemo(
    () => getDestinationQuiz(destination, DESTINATIONS, lang),
    [destination, lang],
  );
  const alreadyCompleted = state.completedQuizzes.includes(destination.slug);

  const [qIdx, setQIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [answerResults, setAnswerResults] = useState<Array<'pending' | 'correct' | 'wrong'>>(
    () => Array(questions.length).fill('pending'),
  );
  const [finished, setFinished] = useState(false);
  const [xpAwardedNow, setXpAwardedNow] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => isQuizSoundEnabled());

  useEffect(() => {
    setQIdx(0);
    setSelectedIdx(null);
    setChecked(false);
    setCorrectCount(0);
    setStreak(0);
    setAnswerResults(Array(questions.length).fill('pending'));
    setFinished(false);
    setXpAwardedNow(0);
  }, [destination.slug, questions.length]);

  const currentQ = questions[qIdx];
  const minPassScore = Math.min(
    questions.length,
    Math.max(2, Math.ceil(questions.length * 0.6)),
  );
  const passed = correctCount >= minPassScore;
  const isCurrentCorrect = Boolean(currentQ && checked && selectedIdx === currentQ.correctIndex);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setQuizSoundEnabled(next);
  };

  const handleCheck = () => {
    if (selectedIdx === null || checked || !currentQ) return;
    const isRight = selectedIdx === currentQ.correctIndex;
    setChecked(true);
    setAnswerResults((prev) =>
      prev.map((item, idx) => (idx === qIdx ? (isRight ? 'correct' : 'wrong') : item)),
    );
    if (isRight) {
      const nextStreak = streak + 1;
      setCorrectCount((c) => c + 1);
      setStreak(nextStreak);
      if (soundEnabled) {
        playQuizCorrectSound(nextStreak);
      }
    } else {
      setStreak(0);
      if (soundEnabled) {
        playQuizWrongSound();
      }
    }
  };

  const handleNext = () => {
    if (qIdx < questions.length - 1) {
      setQIdx((i) => i + 1);
      setSelectedIdx(null);
      setChecked(false);
      onStepChange?.();
      return;
    }

    setFinished(true);
    if (soundEnabled) {
      playQuizCompleteSound(passed);
    }
    if (passed) {
      const res = completeDestinationQuiz(destination.slug);
      setXpAwardedNow(res.xpAwarded);
    }
    onStepChange?.();
  };

  const handleRestart = () => {
    setQIdx(0);
    setSelectedIdx(null);
    setChecked(false);
    setCorrectCount(0);
    setStreak(0);
    setAnswerResults(Array(questions.length).fill('pending'));
    setFinished(false);
    setXpAwardedNow(0);
    onStepChange?.();
  };

  const wrapperClass =
    variant === 'embedded' ? 'quiz-mission-embedded' : 'card quiz-mission-card';
  const bodyClass = variant === 'embedded' ? 'stack-sm' : 'card-body stack-md';

  return (
    <section
      className={wrapperClass}
      aria-labelledby={`quiz-heading-${destination.slug}`}
    >
      <div className={bodyClass}>
        <div
          className="row-between quiz-card-header"
          style={{ flexWrap: 'wrap', gap: '0.45rem' }}
        >
          <div style={{ minWidth: 0 }}>
            {variant !== 'embedded' && (
              <span className="badge badge-gold badge-singleline" style={{ marginBottom: '0.3rem' }}>
                <Sparkles size={12} aria-hidden="true" />
                {t(lang, 'quizBadgeTop', { n: questions.length })}
              </span>
            )}
            <h2
              id={`quiz-heading-${destination.slug}`}
              style={{
                margin: 0,
                fontSize: variant === 'embedded' ? '0.96rem' : 'clamp(1.06rem, 2.5vw, 1.24rem)',
                fontWeight: 800,
              }}
            >
              {t(lang, 'quizHeading', { name: localizedDest.name })}
            </h2>
          </div>

          <div className="chip-row" style={{ gap: '0.35rem', alignItems: 'center' }}>
            <button
              type="button"
              className={`quiz-sound-toggle ${soundEnabled ? 'is-on' : 'is-muted'}`}
              aria-pressed={soundEnabled}
              aria-label={
                soundEnabled
                  ? tr(lang, {
                      id: 'Matikan efek suara kuis',
                      en: 'Mute quiz sound effects',
                      ja: 'クイズ効果音をミュート',
                      zh: '关闭答题音效',
                      ko: '퀴즈 효과음 끄기',
                      fr: 'Couper les sons du quiz',
                    })
                  : tr(lang, {
                      id: 'Aktifkan efek suara kuis',
                      en: 'Enable quiz sound effects',
                      ja: 'クイズ効果音を有効化',
                      zh: '开启答题音效',
                      ko: '퀴즈 효과음 켜기',
                      fr: 'Activer les sons du quiz',
                    })
              }
              onClick={handleToggleSound}
            >
              {soundEnabled ? (
                <Volume2 size={14} aria-hidden="true" />
              ) : (
                <VolumeX size={14} aria-hidden="true" />
              )}
              <span>{soundEnabled ? t(lang, 'quizSoundOn') : t(lang, 'quizSoundMuted')}</span>
            </button>

            {variant !== 'embedded' &&
              (alreadyCompleted ? (
                <span className="badge badge-success badge-singleline">
                  <CheckCircle2 size={13} aria-hidden="true" />
                  {t(lang, 'quizPassedBadge')}
                </span>
              ) : (
                <span className="badge badge-brand badge-singleline">
                  {t(lang, 'quizPassReqBadge', { min: minPassScore, total: questions.length })}
                </span>
              ))}
          </div>
        </div>

        {finished ? (
          <div className="stack-md">
            <QuizCompletionVisual
              destinationName={localizedDest.name}
              passed={passed}
              correctCount={correctCount}
              totalCount={questions.length}
              minPassScore={minPassScore}
              xpAwardedNow={xpAwardedNow}
              results={answerResults}
            />

            <div className="chip-row">
              <button
                type="button"
                className="btn btn-secondary btn-sm hero-compact-btn"
                onClick={handleRestart}
              >
                <RotateCcw size={14} aria-hidden="true" />
                {t(lang, 'quizRetryBtn')}
              </button>
              {!hideQuestLink && (
                <Link to="/quest" className="btn btn-primary btn-sm hero-compact-btn">
                  <Trophy size={14} aria-hidden="true" />
                  {t(lang, 'quizSeeMedalsBtn')}
                </Link>
              )}
            </div>
          </div>
        ) : (
          currentQ && (
            <div className="stack-sm">
              <div
                className="row-between"
                style={{
                  fontSize: '0.8rem',
                  color: 'var(--text-muted)',
                  flexWrap: 'wrap',
                  gap: '0.35rem',
                }}
              >
                <strong>
                  {t(lang, 'quizQProgress', { cur: qIdx + 1, total: questions.length })}
                </strong>
                <div className="chip-row" style={{ gap: '0.35rem', alignItems: 'center' }}>
                  {streak >= 2 && (
                    <span className="badge quiz-pill-streak badge-singleline">
                      <Flame size={12} aria-hidden="true" />
                      {t(lang, 'quizStreakBadge', { n: streak })}
                    </span>
                  )}
                  <span className="retro-mono-kicker">
                    {t(lang, 'quizTopicLabel', {
                      topic: translateQuizTopic(lang, currentQ.topic),
                    })}
                  </span>
                </div>
              </div>

              <div
                className="quiz-segments-bar"
                style={{ '--quiz-count': questions.length } as React.CSSProperties}
                aria-hidden="true"
              >
                {questions.map((item, idx) => {
                  const status = answerResults[idx];
                  const segClass =
                    status === 'correct'
                      ? 'correct'
                      : status === 'wrong'
                        ? 'wrong'
                        : idx === qIdx
                          ? 'current'
                          : '';
                  return <span key={item.id} className={`quiz-segment-pip ${segClass}`} />;
                })}
              </div>

              <p style={{ margin: '0.25rem 0 0', fontWeight: 700, fontSize: '1rem' }}>
                <HelpCircle
                  size={16}
                  color="var(--brand-primary)"
                  style={{ display: 'inline', marginRight: '0.4rem', verticalAlign: '-2px' }}
                  aria-hidden="true"
                />
                {currentQ.question}
              </p>

              <div className="quiz-options-grid" role="group" aria-label={t(lang, 'quizHeading', { name: localizedDest.name })}>
                {currentQ.options.map((opt, idx) => {
                  const isSelected = selectedIdx === idx;
                  const isCorrectOpt = idx === currentQ.correctIndex;
                  const stateClass = checked
                    ? isCorrectOpt
                      ? 'correct'
                      : isSelected
                        ? 'wrong'
                        : 'dimmed'
                    : isSelected
                      ? 'selected'
                      : '';
                  return (
                    <button
                      key={`${currentQ.id}-${idx}`}
                      type="button"
                      disabled={checked}
                      className={`quiz-option-btn ${stateClass}`}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedIdx(idx)}
                    >
                      <span className="quiz-opt-letter">{String.fromCharCode(65 + idx)}</span>
                      <span style={{ flex: 1, textAlign: 'left' }}>{opt}</span>
                      {checked && isCorrectOpt && (
                        <CheckCircle2
                          size={17}
                          color="#15803d"
                          aria-hidden="true"
                          style={{ flexShrink: 0 }}
                        />
                      )}
                      {checked && !isCorrectOpt && isSelected && (
                        <XCircle
                          size={17}
                          color="#b91c1c"
                          aria-hidden="true"
                          style={{ flexShrink: 0 }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {checked && (
                <QuizAnswerFeedbackVisual
                  isCorrect={isCurrentCorrect}
                  streak={streak}
                  correctAnswerText={currentQ.options[currentQ.correctIndex]}
                  explanation={currentQ.explanation}
                />
              )}

              <div
                className="row-between"
                style={{ marginTop: '0.3rem', gap: '0.5rem', flexWrap: 'wrap' }}
              >
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  {t(lang, 'quizTempCorrect', { n: correctCount, total: questions.length })}
                </span>
                {!checked ? (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={selectedIdx === null}
                    onClick={handleCheck}
                  >
                    {t(lang, 'quizCheckBtn')}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    onClick={handleNext}
                  >
                    {qIdx < questions.length - 1
                      ? t(lang, 'quizNextBtn')
                      : t(lang, 'quizFinishBtn')}
                  </button>
                )}
              </div>
            </div>
          )
        )}
      </div>
    </section>
  );
};
