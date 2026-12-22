import React from 'react';
import {
  Award,
  CheckCircle2,
  Compass,
  Flame,
  Lightbulb,
  Sparkles,
  Star,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t, tr } from '../services/i18n';

interface QuizAnswerFeedbackVisualProps {
  isCorrect: boolean;
  streak: number;
  correctAnswerText: string;
  explanation: string;
}

/**
 * Interactive visual feedback banner shown immediately after checking a quiz answer.
 * Uses flat retro pixel-outlined colors for AA clarity.
 */
export const QuizAnswerFeedbackVisual: React.FC<QuizAnswerFeedbackVisualProps> = ({
  isCorrect,
  streak,
  correctAnswerText,
  explanation,
}) => {
  const { state } = useApp();
  const lang = state.user.preferences.language;

  return (
    <div
      className={`quiz-feedback-visual ${isCorrect ? 'is-correct' : 'is-wrong'}`}
      role="status"
      aria-live="polite"
    >
      <div className="quiz-feedback-visual-art" aria-hidden="true">
        {isCorrect ? (
          <svg viewBox="0 0 88 88" className="quiz-feedback-svg">
            {/* Retro Pixel Sparkles */}
            <rect x="12" y="14" width="7" height="7" fill="#FFC93C" stroke="#16120F" strokeWidth="1.5" />
            <rect x="70" y="16" width="6" height="6" fill="#17A67C" stroke="#16120F" strokeWidth="1.5" />
            <path d="M72 64 L75 70 L81 73 L75 76 L72 82 L69 76 L63 73 L69 70 Z" fill="#FFC93C" stroke="#16120F" strokeWidth="1.2" />
            {/* Sunburst Ring + Mint Check Coin */}
            <circle
              cx="44"
              cy="44"
              r="30"
              fill="#FFFBF2"
              stroke="#FFC93C"
              strokeWidth="4"
              strokeDasharray="6 4"
            />
            <circle cx="44" cy="44" r="24" fill="#17A67C" stroke="#16120F" strokeWidth="2.8" />
            <path
              d="M33 44.5 L40.5 52 L56 36.5"
              fill="none"
              stroke="#16120F"
              strokeWidth="4.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 88 88" className="quiz-feedback-svg">
            <rect x="13" y="19" width="6" height="6" fill="#FFC93C" stroke="#16120F" strokeWidth="1.5" />
            <circle
              cx="44"
              cy="44"
              r="30"
              fill="#FFFBF2"
              stroke="#F6633F"
              strokeWidth="2.8"
              strokeDasharray="5 4"
            />
            <circle cx="44" cy="44" r="22" fill="#F6633F" stroke="#16120F" strokeWidth="2.8" />
            <path
              d="M36 36 L52 52 M52 36 L36 52"
              fill="none"
              stroke="#16120F"
              strokeWidth="4.4"
              strokeLinecap="round"
            />
            {/* High-Contrast Clue Badge */}
            <circle cx="66" cy="24" r="11" fill="#FFC93C" stroke="#16120F" strokeWidth="2.4" />
            <path
              d="M66 18.5 V25 M66 28 V29.2"
              stroke="#16120F"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>

      <div className="quiz-feedback-visual-body">
        <div className="quiz-feedback-badges">
          {isCorrect ? (
            <>
              <span className="badge quiz-pill-correct">
                <CheckCircle2 size={13} aria-hidden="true" />
                {t(lang, 'quizCorrectPill')}
              </span>
              {streak >= 2 ? (
                <span className="badge quiz-pill-streak">
                  <Flame size={13} aria-hidden="true" />
                  {t(lang, 'quizStreakBadge', { n: streak })}
                </span>
              ) : (
                <span className="badge badge-gold">
                  <Sparkles size={12} aria-hidden="true" />
                  {t(lang, 'quizGreatPill')}
                </span>
              )}
            </>
          ) : (
            <>
              <span className="badge quiz-pill-wrong">
                <XCircle size={13} aria-hidden="true" />
                {t(lang, 'quizWrongPill')}
              </span>
              <span className="badge quiz-pill-clue">
                <Lightbulb size={12} aria-hidden="true" />
                {t(lang, 'quizNewFactPill')}
              </span>
            </>
          )}
        </div>

        <p className="quiz-feedback-heading">
          {isCorrect ? (
            <strong>{t(lang, 'quizCorrectHeading')}</strong>
          ) : (
            <strong>{t(lang, 'quizWrongHeading', { ans: correctAnswerText })}</strong>
          )}
        </p>
        <p className="quiz-feedback-desc">{explanation}</p>
      </div>
    </div>
  );
};

interface QuizCompletionVisualProps {
  destinationName: string;
  passed: boolean;
  correctCount: number;
  totalCount: number;
  minPassScore: number;
  xpAwardedNow: number;
  results: Array<'pending' | 'correct' | 'wrong'>;
}

/**
 * Celebratory / encouraging end-of-quiz visual showcase with SVG trophy or lantern art,
 * accuracy ring, star rating, and 10-question result scorecard.
 */
export const QuizCompletionVisual: React.FC<QuizCompletionVisualProps> = ({
  destinationName,
  passed,
  correctCount,
  totalCount,
  minPassScore,
  xpAwardedNow,
  results,
}) => {
  const { state } = useApp();
  const lang = state.user.preferences.language;
  const safeTotal = Math.max(1, totalCount);
  const accuracyPct = Math.round((correctCount / safeTotal) * 100);
  const stars = !passed ? 0 : accuracyPct >= 95 ? 3 : accuracyPct >= 75 ? 2 : 1;
  const remainingNeeded = Math.max(1, minPassScore - correctCount);
  const radius = 25;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (accuracyPct / 100) * circumference;

  return (
    <div className={`quiz-finish-visual ${passed ? 'is-passed' : 'is-retry'}`}>
      <div className="quiz-finish-top">
        {/* Flat Retro Trophy / Compass Visual */}
        <div className="quiz-finish-illustration" aria-hidden="true">
          {passed ? (
            <svg viewBox="0 0 120 110" className="quiz-finish-svg">
              <circle cx="60" cy="54" r="46" fill="#2B45C8" stroke="#FFC93C" strokeWidth="2.5" strokeDasharray="6 4" />
              {/* Pixel Confetti */}
              <rect x="16" y="20" width="8" height="8" fill="#17A67C" stroke="#16120F" strokeWidth="1.5" />
              <rect x="94" y="24" width="8" height="8" fill="#F6633F" stroke="#16120F" strokeWidth="1.5" />
              <rect x="22" y="68" width="7" height="7" fill="#FFC93C" stroke="#16120F" strokeWidth="1.5" />
              <rect x="94" y="64" width="7" height="7" fill="#17A67C" stroke="#16120F" strokeWidth="1.5" />
              {/* Trophy Cup */}
              <path
                d="M36 28 H84 V48 C84 62 73 73 60 73 C47 73 36 62 36 48 Z"
                fill="#FFC93C"
                stroke="#16120F"
                strokeWidth="2.6"
              />
              {/* Handles */}
              <path
                d="M36 33 H25 C22 33 21 47 29 51 C32 52 36 51 37 49"
                fill="none"
                stroke="#FFC93C"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M84 33 H95 C98 33 99 47 91 51 C88 52 84 51 83 49"
                fill="none"
                stroke="#FFC93C"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {/* Center Star */}
              <path
                d="M60 36 L63.2 43 L71 44 L65.2 49.4 L66.8 57 L60 53.2 L53.2 57 L54.8 49.4 L49 44 L56.8 43 Z"
                fill="#16120F"
              />
              {/* Stem & Base */}
              <rect x="54" y="72" width="12" height="12" fill="#F28B3A" stroke="#16120F" strokeWidth="2" />
              <rect x="40" y="84" width="40" height="10" rx="4" fill="#FFFBF2" stroke="#16120F" strokeWidth="2.2" />
            </svg>
          ) : (
            <svg viewBox="0 0 120 110" className="quiz-finish-svg">
              <circle cx="60" cy="54" r="44" fill="#FFFBF2" stroke="#16120F" strokeWidth="2.5" strokeDasharray="6 4" />
              <circle cx="60" cy="54" r="32" fill="#FFC93C" stroke="#16120F" strokeWidth="3" />
              {/* Compass Needle */}
              <polygon points="60,29 66,54 54,54" fill="#F6633F" stroke="#16120F" strokeWidth="1.5" />
              <polygon points="60,79 66,54 54,54" fill="#16120F" />
              <circle cx="60" cy="54" r="5" fill="#FFFBF2" stroke="#16120F" strokeWidth="2" />
              <rect x="20" y="22" width="7" height="7" fill="#F6633F" stroke="#16120F" strokeWidth="1.5" />
              <rect x="92" y="26" width="7" height="7" fill="#17A67C" stroke="#16120F" strokeWidth="1.5" />
            </svg>
          )}
        </div>

        {/* Summary Heading & Accuracy Ring */}
        <div className="quiz-finish-summary">
          <div className="chip-row" style={{ gap: '0.35rem', marginBottom: '0.3rem' }}>
            {passed ? (
              <span className="badge quiz-pill-gold-solid">
                <Trophy size={13} aria-hidden="true" />
                {t(lang, 'quizDonePill')}
              </span>
            ) : (
              <span className="badge quiz-pill-wrong">
                <Compass size={13} aria-hidden="true" />
                {t(lang, 'quizRetryPill')}
              </span>
            )}
            {passed && xpAwardedNow > 0 && (
              <span className="badge quiz-pill-correct">
                <Sparkles size={13} aria-hidden="true" />
                {t(lang, 'quizNewXpPill', { xp: xpAwardedNow })}
              </span>
            )}
          </div>

          <h3 className="quiz-finish-title">
            {passed
              ? t(lang, 'quizPassTitle', { name: destinationName })
              : t(lang, 'quizFailTitle', { correct: correctCount, total: totalCount })}
          </h3>

          <p className="quiz-finish-subtitle">
            {t(lang, 'quizPassSubtitle', {
              correct: correctCount,
              total: totalCount,
              min: minPassScore,
            })}{' '}
            {passed
              ? xpAwardedNow > 0
                ? `+${xpAwardedNow} XP!`
                : ''
              : `(-${remainingNeeded})`}
          </p>

          {passed && (
            <div className="quiz-stars-row" aria-label={`${stars}/3`}>
              {[1, 2, 3].map((idx) => (
                <Star
                  key={idx}
                  size={18}
                  fill={idx <= stars ? '#FFC928' : 'rgba(255,255,255,0.18)'}
                  color={idx <= stars ? '#FFC928' : 'rgba(255,255,255,0.35)'}
                  aria-hidden="true"
                />
              ))}
              <span className="quiz-stars-label">
                {stars === 3
                  ? tr(lang, {
                      id: 'Sempurna!',
                      en: 'Perfect!',
                      ja: 'パーフェクト！',
                      zh: '完美满分！',
                      ko: '완벽해요!',
                      fr: 'Parfait !',
                    })
                  : stars === 2
                    ? tr(lang, {
                        id: 'Hebat Sekali!',
                        en: 'Awesome!',
                        ja: '素晴らしい！',
                        zh: '表现优异！',
                        ko: '훌륭해요!',
                        fr: 'Excellent !',
                      })
                    : tr(lang, {
                        id: 'Misi Lulus!',
                        en: 'Mission Passed!',
                        ja: 'ミッションクリア！',
                        zh: '闯关成功！',
                        ko: '미션 통과!',
                        fr: 'Mission Réussie !',
                      })}
              </span>
            </div>
          )}
        </div>

        {/* Circular Score Ring */}
        <div className="quiz-accuracy-ring-wrap" aria-label={`${accuracyPct}%`}>
          <svg viewBox="0 0 64 64" width="64" height="64">
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              stroke={passed ? 'rgba(255,255,255,0.18)' : 'rgba(234,88,12,0.18)'}
              strokeWidth="6"
            />
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              stroke={passed ? '#FFC928' : '#ea580c'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
              transform="rotate(-90 32 32)"
            />
            <text
              x="32"
              y="36"
              textAnchor="middle"
              fontSize="13.5"
              fontWeight="800"
              fill={passed ? '#FFFFFF' : '#242424'}
            >
              {accuracyPct}%
            </text>
          </svg>
          <span className="quiz-accuracy-caption">{t(lang, 'quizAccuracyLabel')}</span>
        </div>
      </div>

      {/* 10-Question Visual Scorecard */}
      <div className="quiz-scorecard-strip" aria-label={t(lang, 'quizScorecardTitle', { n: totalCount })}>
        <div className="quiz-scorecard-head">
          <span>
            <Award size={13} aria-hidden="true" />
            {t(lang, 'quizScorecardTitle', { n: totalCount })}
          </span>
          <span>
            {t(lang, 'quizScorecardCounts', {
              correct: correctCount,
              wrong: Math.max(0, totalCount - correctCount),
            })}
          </span>
        </div>
        <div className="quiz-scorecard-pills">
          {results.map((res, idx) => (
            <span
              key={idx}
              className={`quiz-score-pill ${res === 'correct' ? 'is-ok' : 'is-err'}`}
              title={`#${idx + 1}`}
            >
              {res === 'correct' ? (
                <CheckCircle2 size={11} aria-hidden="true" />
              ) : (
                <XCircle size={11} aria-hidden="true" />
              )}
              {idx + 1}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
