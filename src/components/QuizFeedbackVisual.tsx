import React, { useId } from 'react';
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

interface QuizAnswerFeedbackVisualProps {
  isCorrect: boolean;
  streak: number;
  correctAnswerText: string;
  explanation: string;
}

/**
 * Interactive visual feedback banner shown immediately after checking a quiz answer.
 * Renders a celebratory emerald-gold burst on correct answers or an encouraging clue visual on mistakes.
 */
export const QuizAnswerFeedbackVisual: React.FC<QuizAnswerFeedbackVisualProps> = ({
  isCorrect,
  streak,
  correctAnswerText,
  explanation,
}) => {
  const uid = useId().replace(/:/g, '');

  return (
    <div
      className={`quiz-feedback-visual ${isCorrect ? 'is-correct' : 'is-wrong'}`}
      role="status"
      aria-live="polite"
    >
      <div className="quiz-feedback-visual-art" aria-hidden="true">
        {isCorrect ? (
          <svg viewBox="0 0 88 88" className="quiz-feedback-svg">
            <defs>
              <linearGradient id={`q-ok-bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#22c55e" />
                <stop offset="100%" stopColor="#15803d" />
              </linearGradient>
              <linearGradient id={`q-ok-ring-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFC928" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
            {/* Festive Sparkles */}
            <circle cx="15" cy="18" r="4" fill="#FFC928" />
            <circle cx="74" cy="20" r="3.5" fill="#4ade80" />
            <path d="M72 64 L75 70 L81 73 L75 76 L72 82 L69 76 L63 73 L69 70 Z" fill="#FFC928" />
            <path d="M16 62 L18 66 L22 68 L18 70 L16 74 L14 70 L10 68 L14 66 Z" fill="#86efac" />
            {/* Gold Sunburst Ring + Emerald Check Coin */}
            <circle
              cx="44"
              cy="44"
              r="30"
              fill="none"
              stroke={`url(#q-ok-ring-${uid})`}
              strokeWidth="3.5"
              strokeDasharray="6 4"
            />
            <circle cx="44" cy="44" r="24" fill={`url(#q-ok-bg-${uid})`} />
            <path
              d="M33 44.5 L40.5 52 L56 36.5"
              fill="none"
              stroke="#ffffff"
              strokeWidth="4.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 88 88" className="quiz-feedback-svg">
            <defs>
              <linearGradient id={`q-err-bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#dc2626" />
              </linearGradient>
            </defs>
            {/* Gentle Clue Orbits & Compass Magnifier */}
            <circle cx="16" cy="22" r="3.5" fill="#fbbf24" />
            <circle cx="73" cy="64" r="3.5" fill="#fdba74" />
            <circle
              cx="44"
              cy="44"
              r="30"
              fill="#fff7ed"
              stroke="#fb923c"
              strokeWidth="2.5"
              strokeDasharray="5 4"
            />
            <circle cx="44" cy="44" r="22" fill={`url(#q-err-bg-${uid})`} />
            <path
              d="M36 36 L52 52 M52 36 L36 52"
              fill="none"
              stroke="#ffffff"
              strokeWidth="4.4"
              strokeLinecap="round"
            />
            {/* Glowing Clue Badge */}
            <circle cx="66" cy="24" r="11" fill="#FFC928" stroke="#ffffff" strokeWidth="2" />
            <path
              d="M66 18.5 V25 M66 28 V29.2"
              stroke="#202020"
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
                +1 Poin Benar
              </span>
              {streak >= 2 ? (
                <span className="badge quiz-pill-streak">
                  <Flame size={13} aria-hidden="true" />
                  Streak {streak}x Beruntun!
                </span>
              ) : (
                <span className="badge badge-gold">
                  <Sparkles size={12} aria-hidden="true" />
                  Mantap!
                </span>
              )}
            </>
          ) : (
            <>
              <span className="badge quiz-pill-wrong">
                <XCircle size={13} aria-hidden="true" />
                Perlu Dicek Lagi
              </span>
              <span className="badge quiz-pill-clue">
                <Lightbulb size={12} aria-hidden="true" />
                Fakta Baru
              </span>
            </>
          )}
        </div>

        <p className="quiz-feedback-heading">
          {isCorrect ? (
            <strong>Jawaban Tepat!</strong>
          ) : (
            <strong>Belum Tepat — Jawaban benar: {correctAnswerText}</strong>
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
  const uid = useId().replace(/:/g, '');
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
        {/* Custom Achievement / Expedition Scene SVG */}
        <div className="quiz-finish-illustration" aria-hidden="true">
          {passed ? (
            <svg viewBox="0 0 120 110" className="quiz-finish-svg">
              <defs>
                <linearGradient id={`trophy-gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFE17D" />
                  <stop offset="55%" stopColor="#FFC928" />
                  <stop offset="100%" stopColor="#d97706" />
                </linearGradient>
                <radialGradient id={`trophy-glow-${uid}`} cx="50%" cy="48%" r="50%">
                  <stop offset="0%" stopColor="#FFC928" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#FFC928" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="60" cy="54" r="48" fill={`url(#trophy-glow-${uid})`} />
              {/* Confetti */}
              <rect x="16" y="22" width="8" height="4" rx="2" transform="rotate(-24 20 24)" fill="#4ade80" />
              <rect x="94" y="26" width="8" height="4" rx="2" transform="rotate(28 98 28)" fill="#FFC928" />
              <circle cx="24" cy="68" r="4" fill="#fbbf24" />
              <circle cx="98" cy="66" r="4" fill="#34d399" />
              <path d="M90 12 L92 17 L97 19 L92 21 L90 26 L88 21 L83 19 L88 17 Z" fill="#fef08a" />
              <path d="M26 38 L27.5 42 L31.5 43.5 L27.5 45 L26 49 L24.5 45 L20.5 43.5 L24.5 42 Z" fill="#86efac" />
              {/* Trophy Cup */}
              <path
                d="M36 28 H84 V48 C84 62 73 73 60 73 C47 73 36 62 36 48 Z"
                fill={`url(#trophy-gold-${uid})`}
                stroke="#ffffff"
                strokeWidth="2"
              />
              {/* Handles */}
              <path
                d="M36 33 H25 C22 33 21 47 29 51 C32 52 36 51 37 49"
                fill="none"
                stroke="#FFC928"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M84 33 H95 C98 33 99 47 91 51 C88 52 84 51 83 49"
                fill="none"
                stroke="#FFC928"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {/* Center Star */}
              <path
                d="M60 36 L63.2 43 L71 44 L65.2 49.4 L66.8 57 L60 53.2 L53.2 57 L54.8 49.4 L49 44 L56.8 43 Z"
                fill="#202020"
              />
              {/* Stem & Base */}
              <rect x="54" y="72" width="12" height="12" rx="2" fill="#d97706" />
              <rect x="40" y="84" width="40" height="10" rx="4" fill="#ffffff" />
              <rect x="44" y="86" width="32" height="4" rx="2" fill="#FFC928" />
            </svg>
          ) : (
            <svg viewBox="0 0 120 110" className="quiz-finish-svg">
              <defs>
                <linearGradient id={`compass-face-${uid}`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fff7ed" />
                  <stop offset="100%" stopColor="#fed7aa" />
                </linearGradient>
              </defs>
              <circle cx="60" cy="54" r="44" fill="#fff7ed" stroke="#fdba74" strokeWidth="2.5" strokeDasharray="6 4" />
              <circle cx="60" cy="54" r="32" fill={`url(#compass-face-${uid})`} stroke="#ea580c" strokeWidth="3.5" />
              {/* Compass Needle */}
              <polygon points="60,29 66,54 54,54" fill="#dc2626" />
              <polygon points="60,79 66,54 54,54" fill="#202020" />
              <circle cx="60" cy="54" r="5" fill="#FFC928" stroke="#202020" strokeWidth="2" />
              {/* Sparkle Encouragement */}
              <circle cx="24" cy="24" r="4" fill="#fbbf24" />
              <circle cx="96" cy="28" r="3.5" fill="#fb923c" />
              <circle cx="94" cy="82" r="4" fill="#fbbf24" />
            </svg>
          )}
        </div>

        {/* Summary Heading & Accuracy Ring */}
        <div className="quiz-finish-summary">
          <div className="chip-row" style={{ gap: '0.35rem', marginBottom: '0.3rem' }}>
            {passed ? (
              <span className="badge quiz-pill-gold-solid">
                <Trophy size={13} aria-hidden="true" />
                Kuis Tuntas!
              </span>
            ) : (
              <span className="badge quiz-pill-wrong">
                <Compass size={13} aria-hidden="true" />
                Hampir Berhasil!
              </span>
            )}
            {passed && xpAwardedNow > 0 && (
              <span className="badge quiz-pill-correct">
                <Sparkles size={13} aria-hidden="true" />
                +{xpAwardedNow} XP Baru
              </span>
            )}
          </div>

          <h3 className="quiz-finish-title">
            {passed
              ? `Selamat! Misi Kuis ${destinationName} Tuntas`
              : `Skor ${correctCount}/${totalCount} — Yuk Coba Lagi!`}
          </h3>

          <p className="quiz-finish-subtitle">
            Skor benar: {correctCount} dari {totalCount} soal (syarat lulus minimal {minPassScore}{' '}
            benar).
            {passed
              ? xpAwardedNow > 0
                ? ` Anda memperoleh +${xpAwardedNow} XP menuju medali & peringkat!`
                : ' Misi kuis ini sudah tercatat tuntas pada skor Anda.'
              : ` Kurang ${remainingNeeded} jawaban benar lagi untuk membuka hadiah +60 XP!`}
          </p>

          {passed && (
            <div className="quiz-stars-row" aria-label={`Peringkat ${stars} dari 3 bintang`}>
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
                {stars === 3 ? 'Sempurna!' : stars === 2 ? 'Hebat Sekali!' : 'Misi Lulus!'}
              </span>
            </div>
          )}
        </div>

        {/* Circular Score Ring */}
        <div className="quiz-accuracy-ring-wrap" aria-label={`Akurasi ${accuracyPct} persen`}>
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
          <span className="quiz-accuracy-caption">Akurasi</span>
        </div>
      </div>

      {/* 10-Question Visual Scorecard */}
      <div className="quiz-scorecard-strip" aria-label="Ringkasan jawaban 10 soal">
        <div className="quiz-scorecard-head">
          <span>
            <Award size={13} aria-hidden="true" />
            Rincian {totalCount} Soal
          </span>
          <span>
            {correctCount} Benar • {Math.max(0, totalCount - correctCount)} Salah
          </span>
        </div>
        <div className="quiz-scorecard-pills">
          {results.map((res, idx) => (
            <span
              key={idx}
              className={`quiz-score-pill ${res === 'correct' ? 'is-ok' : 'is-err'}`}
              title={`Soal ${idx + 1}: ${res === 'correct' ? 'Benar' : 'Salah'}`}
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
