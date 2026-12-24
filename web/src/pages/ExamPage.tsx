import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  answerPuan,
  checkAnswer,
  correctAnswerText,
  startLevel,
  stepStaircase,
  type Staircase,
} from '../../../shared/engine.ts';
import { topicSkills } from '../../../shared/skills.ts';
import type { AnsweredQuestion, AnswerResult, Level, Question, SubjectId } from '../../../shared/types.ts';
import { Mascot } from '../components/Mascot.tsx';
import { MathVisual } from '../components/MathVisual.tsx';
import { ParentGate } from '../components/ParentGate.tsx';
import { api, mediaUrl } from '../lib/api.ts';
import { playAlmost, playClick, playCorrect, playGentleBeep, playWrong, speakTr, stopSpeaking } from '../lib/audio.ts';
import { useAppStore } from '../store/useAppStore.ts';

interface ExamLocationState {
  topicId: string;
  subject: SubjectId;
  count: number;
  timed: boolean;
  isDaily?: boolean;
  readMode?: 'normal' | 'long';
  bilsemMode?: 'warmup' | 'exam';
}

export function ExamPage() {
  const nav = useNavigate();
  const loc = useLocation();
  const state = loc.state as ExamLocationState | null;
  const { profileState, refreshProfile } = useAppStore();
  const profile = profileState?.profile;

  const skills = useMemo(() => (state ? topicSkills(state.topicId) : []), [state]);

  const [staircases, setStaircases] = useState<Record<string, Staircase>>(() => {
    const init: Record<string, Staircase> = {};
    if (!profileState) return init;
    for (const sk of skills) {
      const m = profileState.mastery.find((x) => x.skill === sk.id);
      init[sk.id] = { level: startLevel(m?.level, m?.override), streak: 0 };
    }
    return init;
  });

  const [index, setIndex] = useState(0);
  const [question, setQuestion] = useState<Question | null>(null);
  const [loadingQ, setLoadingQ] = useState(true);
  const [inputVal, setInputVal] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ result: AnswerResult; earned: number; correctText: string } | null>(null);
  const [answers, setAnswers] = useState<AnsweredQuestion[]>([]);
  const [combo, setCombo] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const startedAtRef = useRef(new Date().toISOString());
  const qStartRef = useRef(Date.now());
  const seenRef = useRef<string[]>([]);

  const totalCount = state?.count ?? 10;
  const isBilsemExam = state?.subject === 'bilsem' && state?.bilsemMode === 'exam';
  const timeLimitSec = state?.timed && !isBilsemExam ? totalCount * (profile?.settings.secondsPerQuestion ?? 30) : null;
  const [timeLeft, setTimeLeft] = useState<number | null>(timeLimitSec);
  const [qTimeLeft, setQTimeLeft] = useState<number | null>(isBilsemExam ? 45 : null);

  const loadQuestion = useCallback(
    async (idx: number, currentStaircases: Record<string, Staircase>) => {
      if (!profile || skills.length === 0) return;
      setLoadingQ(true);
      setFeedback(null);
      setInputVal('');
      setSelectedChoice(null);
      if (isBilsemExam) setQTimeLeft(45);
      const sk = skills[idx % skills.length];
      const lvl = currentStaircases[sk.id]?.level ?? 1;
      try {
        const res = await api.nextQuestion(profile.id, sk.id, lvl, seenRef.current, state?.readMode, state?.bilsemMode);
        seenRef.current.push(res.question.id);
        setQuestion(res.question);
        qStartRef.current = Date.now();
        if (profile.settings.autoRead && res.question.type !== 'read_aloud') {
          speakTr(res.question.prompt);
        }
      } finally {
        setLoadingQ(false);
      }
    },
    [profile, skills],
  );

  useEffect(() => {
    if (!state || !profile) return;
    loadQuestion(0, staircases);
    return () => stopSpeaking();
  }, []);

  const finishExam = useCallback(
    async (finalAnswers: AnsweredQuestion[], finalStaircases: Record<string, Staircase>, timedOut = false) => {
      if (!profile || !state || submitting) return;
      setSubmitting(true);
      stopSpeaking();
      const finishedAt = new Date().toISOString();
      const timeUsedSec = Math.max(1, Math.round((Date.now() - Date.parse(startedAtRef.current)) / 1000));
      const endLevels: Record<string, number> = {};
      for (const [k, v] of Object.entries(finalStaircases)) endLevels[k] = v.level;

      const reward = await api.submitExam({
        profileId: profile.id,
        topicId: state.topicId,
        subject: state.subject,
        startedAt: startedAtRef.current,
        finishedAt,
        questionCount: totalCount,
        timed: state.timed,
        timeLimitSec,
        timeUsedSec,
        timedOut,
        isDaily: state.isDaily,
        endLevels,
        answers: finalAnswers,
      });
      await refreshProfile();
      nav('/results', { state: { reward, topicId: state.topicId, subject: state.subject }, replace: true });
    },
    [profile, state, submitting, totalCount, timeLimitSec, refreshProfile, nav],
  );

  // Countdown timer
  useEffect(() => {
    if (timeLeft === null) return;
    if (timeLeft <= 0) {
      finishExam(answers, staircases, true);
      return;
    }
    const t = window.setTimeout(() => setTimeLeft((s) => (s !== null ? s - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, answers, staircases, finishExam]);

  const submitAnswer = useCallback(
    (given: string | number | null) => {
      if (!question || feedback) return;
      const result = checkAnswer(question, given);
      const nextCombo = result === 'correct' ? combo + 1 : 0;
      const lvl = (staircases[question.skill]?.level ?? question.difficulty) as Level;
      const earned = answerPuan(lvl, result, nextCombo);

      if (result === 'correct') {
        playCorrect();
        if (nextCombo >= 3) confetti({ particleCount: 45, spread: 60, origin: { y: 0.7 } });
      } else if (result === 'almost') {
        playAlmost();
      } else {
        playWrong();
      }

      const nextStair = {
        ...staircases,
        [question.skill]: stepStaircase(staircases[question.skill] ?? { level: lvl, streak: 0 }, result),
      };
      const entry: AnsweredQuestion = {
        index,
        skill: question.skill,
        level: lvl,
        question,
        given,
        result,
        timeMs: Date.now() - qStartRef.current,
        combo: nextCombo,
      };

      setCombo(nextCombo);
      setStaircases(nextStair);
      setAnswers((prev) => [...prev, entry]);
      setFeedback({ result, earned, correctText: correctAnswerText(question) });
    },
    [question, feedback, combo, staircases, index],
  );

  // Per-question 45s timer for BİLSEM Exam mode (gentle beep after 35s elapsed, i.e. <= 10s left)
  useEffect(() => {
    if (!isBilsemExam || qTimeLeft === null || feedback || loadingQ || !question) return;
    if (qTimeLeft <= 0) {
      submitAnswer(null);
      return;
    }
    if (qTimeLeft <= 10) {
      playGentleBeep();
    }
    const t = window.setTimeout(() => setQTimeLeft((s) => (s !== null ? s - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [isBilsemExam, qTimeLeft, feedback, loadingQ, question, submitAnswer]);

  // Keyboard support for number_input
  useEffect(() => {
    if (!question || question.type !== 'number_input' || feedback) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') setInputVal((v) => (v.length < 6 ? v + e.key : v));
      else if (e.key === 'Backspace') setInputVal((v) => v.slice(0, -1));
      else if (e.key === 'Enter' && inputVal) submitAnswer(inputVal);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [question, feedback, inputVal, submitAnswer]);

  if (!state || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <button onClick={() => nav('/map')} className="kid-btn px-6 py-3 bg-sky-500 text-white">Haritaya Dön</button>
      </div>
    );
  }

  function handleNext() {
    playClick();
    if (index + 1 >= totalCount) {
      finishExam(answers, staircases, false);
    } else {
      const nextIdx = index + 1;
      setIndex(nextIdx);
      loadQuestion(nextIdx, staircases);
    }
  }

  const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const currentLvl = question ? staircases[question.skill]?.level ?? question.difficulty : 1;

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-indigo-50 to-pink-50 flex flex-col">
      {/* Exam Header */}
      <header className="bg-white/85 backdrop-blur-md border-b-2 border-sky-100 px-3 py-2.5 safe-top">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <button
            onClick={() => { stopSpeaking(); nav(-1); }}
            className="kid-btn px-3 py-1.5 bg-slate-100 text-slate-600 text-sm"
          >
            ✕ Çık
          </button>

          {/* Progress Dots */}
          <div className="flex-1 flex items-center justify-center gap-1 overflow-hidden">
            {Array.from({ length: totalCount }).map((_, i) => {
              const a = answers[i];
              const color = a
                ? a.result === 'correct'
                  ? 'bg-emerald-400'
                  : a.result === 'almost'
                    ? 'bg-amber-400'
                    : 'bg-rose-400'
                : i === index
                  ? 'bg-sky-500 scale-125'
                  : 'bg-slate-200';
              return <div key={i} className={`h-2.5 flex-1 max-w-6 rounded-full transition ${color}`} />;
            })}
          </div>

          <div className="flex items-center gap-2">
            {combo >= 2 && (
              <span className="px-2.5 py-1 rounded-full bg-orange-100 text-orange-700 font-black text-xs animate-bounce">
                🔥 {combo}x
              </span>
            )}
            {timeLeft !== null && (
              <span className={`px-3 py-1 rounded-full font-black text-sm ${timeLeft <= 15 ? 'bg-rose-100 text-rose-700' : 'bg-sky-100 text-sky-800'}`}>
                ⏱️ {fmtTime(timeLeft)}
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-5 flex flex-col justify-between gap-4">
        {loadingQ || !question ? (
          <div className="kid-card p-12 text-center font-black text-xl text-sky-700">Soru hazırlanıyor...</div>
        ) : (
          <motion.div
            key={question.id + index}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="kid-card p-5 md:p-7 space-y-5"
          >
            {/* Top meta row */}
            <div className="flex items-center justify-between text-xs font-black text-slate-500">
              <span>Soru {index + 1} / {totalCount}</span>
              <div className="flex items-center gap-2">
                {isBilsemExam && qTimeLeft !== null && !feedback && (
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-black tabular-nums ${
                      qTimeLeft <= 10
                        ? 'bg-rose-100 text-rose-700 animate-pulse'
                        : 'bg-sky-100 text-sky-800'
                    }`}
                    title="Soru başına maksimum 45 saniye"
                  >
                    ⏱️ {qTimeLeft} sn
                  </span>
                )}
                {question.tags?.[0] && ['Kolay', 'Orta', 'Zor'].includes(question.tags[0]) && (
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-black ${
                      question.tags[0] === 'Zor'
                        ? 'bg-rose-100 text-rose-700'
                        : question.tags[0] === 'Orta'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {question.tags[0]}
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-700">
                  Zorluk {currentLvl}/5
                </span>
                {(question.type !== 'read_aloud' || feedback) && (
                  <button
                    type="button"
                    onClick={() => speakTr(question.prompt)}
                    className="px-2.5 py-1 rounded-full bg-sky-100 hover:bg-sky-200 text-sky-800 cursor-pointer"
                  >
                    🔊 Dinle
                  </button>
                )}
              </div>
            </div>

            {/* Prompt */}
            <h2 className="text-xl md:text-2xl font-black text-center text-slate-800 leading-snug">
              {question.prompt}
            </h2>

            {/* Image or Emoji */}
            {(question.image || question.emoji) && (
              <div className="flex justify-center">
                {question.image ? (
                  <img
                    src={mediaUrl(question.image)}
                    alt="Soru görseli"
                    className="w-44 h-44 md:w-52 md:h-52 object-contain rounded-3xl bg-white border-4 border-sky-100 p-2 shadow-sm"
                  />
                ) : (
                  <div className="w-36 h-36 rounded-3xl bg-sky-50 border-4 border-sky-100 flex items-center justify-center text-7xl shadow-inner select-none">
                    {question.emoji}
                  </div>
                )}
              </div>
            )}

            {/* Visual aid (counting, fractions, geometry) */}
            {question.visual && <MathVisual visual={question.visual} />}

            {/* Big Math Display */}
            {question.display && (
              <div className="text-4xl md:text-5xl font-black text-center text-indigo-700 tracking-wide py-2">
                {question.display}
              </div>
            )}

            {/* Input Area */}
            {!feedback && (
              <div className="pt-2">
                {question.type === 'multiple_choice' && question.choices && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {question.choices.map((ch, idx) => {
                      const label = typeof ch === 'string' ? ch : ch.text ?? '';
                      const img = typeof ch === 'string' ? undefined : ch.image;
                      const vis = typeof ch === 'string' ? undefined : ch.visual;
                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            setSelectedChoice(idx);
                            submitAnswer(idx);
                          }}
                          className={`kid-btn min-h-[64px] p-4 text-xl border-2 flex flex-col items-center justify-center gap-2 ${
                            selectedChoice === idx
                              ? 'bg-sky-500 text-white border-sky-600'
                              : 'bg-sky-50 hover:bg-sky-100 text-slate-800 border-sky-200 shadow-[0_5px_0_#bae6fd]'
                          }`}
                        >
                          {img && <img src={mediaUrl(img)} alt="" className="w-20 h-20 object-contain" />}
                          {vis && <MathVisual visual={vis} />}
                          {label && <span>{label}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}

                {question.type === 'number_input' && (
                  <div className="max-w-xs mx-auto space-y-3">
                    <div className="h-16 rounded-2xl bg-slate-100 border-3 border-sky-300 flex items-center justify-center text-3xl font-black text-slate-800">
                      {inputVal || <span className="text-slate-300">?</span>}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'].map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => {
                            playClick();
                            if (k === '⌫') setInputVal((v) => v.slice(0, -1));
                            else if (k === '✓') {
                              if (inputVal) submitAnswer(inputVal);
                            } else setInputVal((v) => (v.length < 6 ? v + k : v));
                          }}
                          className={`kid-btn h-14 text-2xl ${
                            k === '✓'
                              ? 'bg-emerald-500 text-white shadow-[0_4px_0_#047857]'
                              : k === '⌫'
                                ? 'bg-rose-100 text-rose-700 shadow-[0_4px_0_#fecdd3]'
                                : 'bg-white border-2 border-slate-200 text-slate-800 shadow-[0_4px_0_#cbd5e1]'
                          }`}
                        >
                          {k}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {question.type === 'text_input' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (inputVal.trim()) submitAnswer(inputVal);
                    }}
                    className="max-w-md mx-auto flex flex-col sm:flex-row gap-3"
                  >
                    <input
                      type="text"
                      autoFocus
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={inputVal}
                      onChange={(e) => setInputVal(e.target.value)}
                      placeholder="Cevabını buraya yaz..."
                      className="flex-1 px-5 py-4 rounded-2xl border-3 border-sky-300 focus:border-sky-500 outline-none text-2xl font-black text-center bg-white"
                    />
                    <button
                      type="submit"
                      disabled={!inputVal.trim()}
                      className="kid-btn px-7 py-4 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white text-xl shadow-[0_5px_0_#047857]"
                    >
                      Kontrol Et ✓
                    </button>
                  </form>
                )}

                {question.type === 'read_aloud' && (
                  <div className="pt-2 flex justify-center">
                    <ParentGate onConfirm={(ok) => submitAnswer(ok ? 'ok' : 'no')} />
                  </div>
                )}
              </div>
            )}

            {/* Feedback Banner */}
            {feedback && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-3xl p-4 md:p-5 border-2 flex flex-col sm:flex-row items-center justify-between gap-4 ${
                  feedback.result === 'correct'
                    ? 'bg-emerald-50 border-emerald-300'
                    : feedback.result === 'almost'
                      ? 'bg-amber-50 border-amber-300'
                      : 'bg-rose-50 border-rose-300'
                }`}
              >
                <Mascot
                  pose={feedback.result === 'correct' ? 'cheer' : feedback.result === 'almost' ? 'encourage' : 'thinking'}
                  size={68}
                  message={
                    feedback.result === 'correct'
                      ? `Harika! +${feedback.earned} puan! 🎉`
                      : feedback.result === 'almost'
                        ? `Neredeyse! Doğru yazımı: "${feedback.correctText}" (+${feedback.earned} puan)`
                        : `Doğrusu: ${feedback.correctText || 'Tekrar deneyelim!'}${question.explanation ? ` — ${question.explanation}` : ''}`
                  }
                />
                <button
                  autoFocus
                  onClick={handleNext}
                  className="kid-btn shrink-0 px-7 py-4 bg-sky-500 hover:bg-sky-600 text-white text-lg shadow-[0_5px_0_#0369a1]"
                >
                  {index + 1 >= totalCount ? 'Sonuçları Gör 🎉' : 'Sonraki →'}
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
}
