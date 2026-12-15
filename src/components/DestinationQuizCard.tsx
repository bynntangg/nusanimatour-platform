import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { Destination } from '../types/models';
import { useApp } from '../context/AppContext';
import { DESTINATIONS } from '../services/dataService';
import { getDestinationQuiz } from '../services/quizService';

interface DestinationQuizCardProps {
  destination: Destination;
  hideQuestLink?: boolean;
}

export const DestinationQuizCard: React.FC<DestinationQuizCardProps> = ({
  destination,
  hideQuestLink = false,
}) => {
  const { state, completeDestinationQuiz } = useApp();
  const questions = useMemo(
    () => getDestinationQuiz(destination, DESTINATIONS),
    [destination],
  );
  const alreadyCompleted = state.completedQuizzes.includes(destination.slug);

  const [qIdx, setQIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [xpAwardedNow, setXpAwardedNow] = useState(0);

  useEffect(() => {
    setQIdx(0);
    setSelectedIdx(null);
    setChecked(false);
    setCorrectCount(0);
    setFinished(false);
    setXpAwardedNow(0);
  }, [destination.slug]);

  const currentQ = questions[qIdx];
  const minPassScore = Math.min(
    questions.length,
    Math.max(2, Math.ceil(questions.length * 0.6)),
  );
  const passed = correctCount >= minPassScore;

  const handleCheck = () => {
    if (selectedIdx === null || checked || !currentQ) return;
    setChecked(true);
    if (selectedIdx === currentQ.correctIndex) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (qIdx < questions.length - 1) {
      setQIdx((i) => i + 1);
      setSelectedIdx(null);
      setChecked(false);
      return;
    }

    setFinished(true);
    if (correctCount >= minPassScore) {
      const res = completeDestinationQuiz(destination.slug);
      setXpAwardedNow(res.xpAwarded);
    }
  };

  const handleRestart = () => {
    setQIdx(0);
    setSelectedIdx(null);
    setChecked(false);
    setCorrectCount(0);
    setFinished(false);
    setXpAwardedNow(0);
  };

  return (
    <section
      className="card quiz-mission-card"
      aria-labelledby={`quiz-heading-${destination.slug}`}
    >
      <div className="card-body stack-md">
        <div className="row-between quiz-card-header" style={{ flexWrap: 'wrap', gap: '0.45rem' }}>
          <div style={{ minWidth: 0 }}>
            <span className="badge badge-gold badge-singleline">
              <Sparkles size={12} aria-hidden="true" />
              Misi Kuis {questions.length} Soal • +60 XP
            </span>
            <h2
              id={`quiz-heading-${destination.slug}`}
              style={{ margin: '0.32rem 0 0', fontSize: 'clamp(1.06rem, 2.5vw, 1.24rem)' }}
            >
              Kuis Edukasi {destination.name}
            </h2>
          </div>

          {alreadyCompleted ? (
            <span className="badge badge-success badge-singleline">
              <CheckCircle2 size={13} aria-hidden="true" />
              Misi Kuis Lulus (+60 XP)
            </span>
          ) : (
            <span className="badge badge-brand badge-singleline">
              Min. {minPassScore}/{questions.length} Benar
            </span>
          )}
        </div>

        {finished ? (
          <div className="stack-md quiz-summary-box">
            <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Award
                  size={24}
                  color={passed ? '#15803d' : '#b45309'}
                  aria-hidden="true"
                />
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                    {passed
                      ? `Selamat! Misi Kuis ${destination.name} Tuntas`
                      : `Skor ${correctCount}/${questions.length} — Yuk Coba Lagi!`}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    Skor benar: {correctCount} dari {questions.length} soal (syarat lulus minimal {minPassScore}{' '}
                    benar).
                    {passed &&
                      (xpAwardedNow > 0
                        ? ` Anda memperoleh +${xpAwardedNow} XP menuju medali & peringkat!`
                        : ' Misi kuis ini sudah tercatat tuntas pada skor Anda.')}
                  </div>
                </div>
              </div>
            </div>

            <div className="chip-row">
              <button
                type="button"
                className="btn btn-secondary btn-sm hero-compact-btn"
                onClick={handleRestart}
              >
                <RotateCcw size={14} aria-hidden="true" />
                Ulangi Kuis
              </button>
              {!hideQuestLink && (
                <Link to="/quest" className="btn btn-primary btn-sm hero-compact-btn">
                  <Trophy size={14} aria-hidden="true" />
                  Lihat Medali & Peringkat
                </Link>
              )}
            </div>
          </div>
        ) : (
          currentQ && (
            <div className="stack-sm">
              <div className="row-between" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <strong>
                  Pertanyaan {qIdx + 1} dari {questions.length}
                </strong>
                <span className="badge badge-neutral badge-singleline">Topik: {currentQ.topic}</span>
              </div>

              <div className="quiz-segments-bar" aria-hidden="true">
                {questions.map((item, idx) => (
                  <span
                    key={item.id}
                    className={`quiz-segment-pip ${
                      idx < qIdx || (idx === qIdx && checked)
                        ? 'done'
                        : idx === qIdx
                          ? 'current'
                          : ''
                    }`}
                  />
                ))}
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

              <div className="quiz-options-grid" role="group" aria-label="Pilihan jawaban kuis">
                {currentQ.options.map((opt, idx) => {
                  const isSelected = selectedIdx === idx;
                  const isCorrectOpt = idx === currentQ.correctIndex;
                  const stateClass = checked
                    ? isCorrectOpt
                      ? 'correct'
                      : isSelected
                        ? 'wrong'
                        : ''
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
                    </button>
                  );
                })}
              </div>

              {checked && (
                <div
                  className={`notice-banner ${
                    selectedIdx === currentQ.correctIndex ? 'notice-info' : 'notice-demo'
                  }`}
                  style={{ marginTop: '0.25rem', marginBottom: 0 }}
                  role="status"
                >
                  {selectedIdx === currentQ.correctIndex ? (
                    <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                  ) : (
                    <XCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                  )}
                  <div style={{ fontSize: '0.88rem' }}>
                    <strong>
                      {selectedIdx === currentQ.correctIndex
                        ? 'Jawaban Tepat!'
                        : `Belum Tepat — Jawaban benar: ${currentQ.options[currentQ.correctIndex]}`}
                    </strong>{' '}
                    {currentQ.explanation}
                  </div>
                </div>
              )}

              <div className="row-between" style={{ marginTop: '0.25rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Benar sementara: {correctCount}/{questions.length}
                </span>
                {!checked ? (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={selectedIdx === null}
                    onClick={handleCheck}
                  >
                    Periksa Jawaban
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    onClick={handleNext}
                  >
                    {qIdx < questions.length - 1 ? 'Soal Berikutnya' : 'Selesaikan Kuis'}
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
