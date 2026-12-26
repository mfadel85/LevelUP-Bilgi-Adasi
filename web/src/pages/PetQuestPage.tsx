import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { checkAnswer, correctAnswerText } from '../../../shared/engine.ts';
import { getActivePet, getSpeciesDef, petProgress } from '../../../shared/pets.ts';
import type { PetDailyQuest, PetSpecies } from '../../../shared/types.ts';
import { MathVisual } from '../components/MathVisual.tsx';
import { PetSVG } from '../components/PetSVG.tsx';
import { TopBar } from '../components/TopBar.tsx';
import { api, mediaUrl } from '../lib/api.ts';
import { playAlmost, playCheer, playClick, playCorrect, playLevelUp, playWrong, speakTr, stopSpeaking } from '../lib/audio.ts';
import { useAppStore } from '../store/useAppStore.ts';

interface QuestResult {
  awardedPuan: number;
  awardedPetXp: number;
  resolvedMistakes: number;
  evolved: boolean;
  prevStage: number;
  newStage: number;
  stageName: string;
  careStreak: number;
  alreadyDoneToday: boolean;
  correctCount: number;
  totalCount: number;
}

const HAPPY_BITES = [
  'Nefiiis! 🍓 Çok güçlendim, harikasın!',
  'Mmmm! 🍎 Karnım doyuyor, kocaman oluyorum!',
  'Bayıldımm! ✨ Bir lokma daha lütfen!',
  'Süper güç yüklendi! 🚀 Harika çözdün!',
];

export function PetQuestPage() {
  const nav = useNavigate();
  const { profileState, loading: storeLoading, setProfileState } = useAppStore();
  const profile = profileState?.profile;

  const [quest, setQuest] = useState<PetDailyQuest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [index, setIndex] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; almost?: boolean; msg: string } | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [petBounce, setPetBounce] = useState(0);

  const [correctCount, setCorrectCount] = useState(0);
  const [resolvedMistakeIds, setResolvedMistakeIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuestResult | null>(null);

  const petCollection = profile?.settings.pet;
  const activePet = getActivePet(petCollection);
  const petProg = activePet ? petProgress(activePet.xp) : null;
  const petDef = activePet ? getSpeciesDef(activePet.species) : null;

  async function loadQuest(profileId: string) {
    setLoading(true);
    setError(null);
    setResult(null);
    setIndex(0);
    setInputVal('');
    setSelectedChoice(null);
    setFeedback(null);
    setCorrectCount(0);
    setResolvedMistakeIds([]);
    try {
      const data = await api.getPetDailyQuest(profileId);
      setQuest(data);
    } catch (e) {
      setError((e as Error).message || 'Görev yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!profile) return;
    loadQuest(profile.id);
    return () => stopSpeaking();
  }, [profile?.id]);

  if (storeLoading && !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-amber-50">
        <div className="font-black text-amber-800 text-lg animate-pulse">🍓 Mama kabı hazırlanıyor...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <button onClick={() => nav('/')} className="kid-btn px-6 py-3 bg-sky-500 text-white">Girişe Dön</button>
      </div>
    );
  }

  const current = quest?.items[index];
  const totalCount = quest?.items.length ?? 4;

  function submitAnswer(given: string | number) {
    if (!current || feedback) return;
    const res = checkAnswer(current.question, given);
    if (typeof given === 'number') setSelectedChoice(given);

    if (res === 'correct') {
      playCorrect();
      confetti({ particleCount: 38, spread: 60, origin: { y: 0.65 } });
      setPetBounce((b) => b + 1);
      setCorrectCount((c) => c + 1);
      if (current.fromMistake && current.mistakeId) {
        setResolvedMistakeIds((prev) => (prev.includes(current.mistakeId!) ? prev : [...prev, current.mistakeId!]));
      }
      const bite = HAPPY_BITES[index % HAPPY_BITES.length];
      setFeedback({
        ok: true,
        msg: current.fromMistake ? `${bite} (Eski hata kurtarıldı! 🌟)` : bite,
      });
    } else if (res === 'almost') {
      playAlmost();
      setPetBounce((b) => b + 1);
      setCorrectCount((c) => c + 1);
      setFeedback({
        ok: true,
        almost: true,
        msg: `Çok yaklaştın! Doğru yazılışı: ${correctAnswerText(current.question)} 🍓`,
      });
    } else {
      playWrong();
      setShakeKey((k) => k + 1);
      setFeedback({
        ok: false,
        msg: `Hiç sorun değil! Doğrusu: ${correctAnswerText(current.question)} — Hadi devam edelim 💪`,
      });
    }
  }

  async function nextOrFinish() {
    if (!quest || !profile) return;
    playClick();
    stopSpeaking();

    if (index + 1 < totalCount) {
      setIndex((i) => i + 1);
      setInputVal('');
      setSelectedChoice(null);
      setFeedback(null);
      return;
    }

    setSubmitting(true);
    try {
      const done = await api.completePetDailyQuest(profile.id, {
        correctCount,
        totalCount,
        resolvedMistakeIds,
      });
      setProfileState(done.state);
      setResult({ ...done, correctCount, totalCount });
      if (done.evolved) {
        playLevelUp();
        confetti({ particleCount: 140, spread: 100, origin: { y: 0.5 } });
      } else {
        playCheer();
        confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
      }
    } catch (e) {
      setError((e as Error).message || 'Görev tamamlanamadı.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-amber-50 to-sky-100 flex flex-col">
      <TopBar backTo="/pet" title="🍓 Büyüt Beni! Mama Görevi" />

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-5 space-y-5">
        {error && (
          <div className="kid-card p-4 bg-rose-50 border-rose-300 text-rose-800 font-black text-center text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="kid-card p-10 text-center space-y-3 bg-white">
            <div className="text-5xl animate-bounce">🍓</div>
            <div className="font-black text-slate-700 text-lg">Matematik ve Türkçe mamaları hazırlanıyor...</div>
          </div>
        ) : result ? (
          /* ---- Grand Finale Celebration ---- */
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="kid-card p-6 md:p-8 bg-white text-center space-y-5 border-4 border-amber-300 shadow-xl"
          >
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
              🎉 Mama Görevi Tamamlandı! ({result.correctCount}/{result.totalCount})
            </div>

            {result.evolved && activePet ? (
              <div className="rounded-3xl bg-gradient-to-br from-violet-100 via-pink-100 to-amber-100 p-5 border-2 border-amber-300 space-y-3">
                <div className="text-xl md:text-2xl font-black text-violet-900">
                  🌟 YAŞASIN! {activePet.name} EVRİMLEŞTİ!
                </div>
                <div className="flex items-center justify-center gap-4">
                  <div className="bg-white/80 rounded-2xl p-2 opacity-80">
                    <PetSVG species={activePet.species as PetSpecies} stage={result.prevStage as 1 | 2 | 3 | 4 | 5} size={96} />
                  </div>
                  <div className="text-3xl font-black text-amber-500">➜</div>
                  <div className="bg-white rounded-2xl p-2 border-2 border-amber-300 shadow-md">
                    <PetSVG species={activePet.species as PetSpecies} stage={result.newStage as 1 | 2 | 3 | 4 | 5} mood="excited" size={128} />
                  </div>
                </div>
                <div className="text-sm font-black text-violet-800">
                  Yeni Aşama: {result.stageName} ✨
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                {activePet && petProg ? (
                  <PetSVG
                    species={activePet.species}
                    stage={petProg.stage}
                    accessory={activePet.accessory}
                    mood="excited"
                    size={164}
                    bounceKey={petBounce + 1}
                  />
                ) : (
                  <div className="text-7xl">🥚✨</div>
                )}
                <h2 className="text-2xl font-black text-slate-800">
                  {activePet ? `${activePet.name} Karnını Doyurdu! 😋` : 'Sihirli Yumurtan Güçlendi! ✨'}
                </h2>
                <p className="text-sm font-bold text-slate-600">
                  {activePet
                    ? `Teşekkürler ${profile.name}! Sayende hem tokluğum hem mutluluğum %100 oldu!`
                    : 'İlk yumurtanı seçtiğinde kazandığın tüm XP hemen eklenecek!'}
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-violet-50 border-2 border-violet-200 p-3">
                <div className="text-2xl font-black text-violet-700">+{result.awardedPetXp} XP</div>
                <div className="text-xs font-bold text-violet-600">🐾 Dost Büyümesi</div>
              </div>
              <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-3">
                <div className="text-2xl font-black text-amber-700">+{result.awardedPuan} 🪙</div>
                <div className="text-xs font-bold text-amber-600">Altın Ödülü</div>
              </div>
              <div className="rounded-2xl bg-rose-50 border-2 border-rose-200 p-3 col-span-2 sm:col-span-1">
                <div className="text-2xl font-black text-rose-700">
                  {result.careStreak > 0 ? `🔥 ${result.careStreak} Gün` : '%100 🍓'}
                </div>
                <div className="text-xs font-bold text-rose-600">
                  {result.careStreak > 0 ? 'Bakım Serisi' : 'Tokluk & Mutluluk'}
                </div>
              </div>
            </div>

            {result.resolvedMistakes > 0 && (
              <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 px-4 py-2.5 text-sm font-black text-emerald-800">
                🌟 Harika! {result.resolvedMistakes} eski hatanı da başarıyla kurtardın!
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                onClick={() => { playClick(); nav('/pet'); }}
                className="kid-btn px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white shadow-[0_4px_0_#5b21b6]"
              >
                🐾 Dostum Odasına Git
              </button>
              <button
                onClick={() => { playClick(); nav('/map'); }}
                className="kid-btn px-6 py-3 bg-sky-500 hover:bg-sky-600 text-white shadow-[0_4px_0_#0369a1]"
              >
                🗺️ Haritaya Dön
              </button>
              <button
                onClick={() => { playClick(); loadQuest(profile.id); }}
                className="kid-btn px-5 py-3 bg-amber-400 hover:bg-amber-500 text-amber-950 shadow-[0_4px_0_#d97706]"
              >
                🍓 Bir Kase Daha Hazırla
              </button>
            </div>
          </motion.div>
        ) : current ? (
          <>
            {/* Top Hungry Pet + Food Bowl Banner */}
            <div className="kid-card p-4 bg-gradient-to-r from-rose-100/95 via-amber-50/95 to-pink-100/95 border-rose-300 flex items-center gap-4">
              <div className="shrink-0 rounded-2xl bg-white/85 p-1 border-2 border-white shadow-sm">
                {activePet && petProg ? (
                  <PetSVG
                    species={activePet.species}
                    stage={petProg.stage}
                    accessory={activePet.accessory}
                    mood={feedback?.ok ? 'excited' : correctCount === 0 ? 'hungry' : 'happy'}
                    size={90}
                    bounceKey={petBounce}
                  />
                ) : (
                  <div className="w-20 h-20 flex items-center justify-center text-5xl">🥚</div>
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-black text-slate-800 text-sm md:text-base">
                    {activePet ? `${activePet.name} — Büyüt Beni!` : 'Sihirli Yumurtanı Büyüt!'}
                  </span>
                  <span className="text-xs font-black text-rose-700 bg-white/90 px-2.5 py-0.5 rounded-full">
                    Soru {index + 1} / {totalCount}
                  </span>
                </div>

                <div className="text-xs md:text-sm font-bold text-slate-700 bg-white/90 rounded-2xl px-3 py-2 border border-amber-200">
                  {feedback
                    ? feedback.msg
                    : current.fromMistake
                      ? `✨ Eski bir hatamızı kurtarıp sihirli mama yapalım mı?`
                      : `Karnım gurulduyor! 🍓 Bu ${current.subject === 'math' ? 'Matematik' : 'Türkçe'} sorusunu çözüp beni besler misin?`}
                </div>

                {/* 4-Berry Food Bowl */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-black text-slate-600">Mama Kabı:</span>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: totalCount }).map((_, idx) => {
                      const filled = idx < correctCount;
                      const isCurrent = idx === index;
                      return (
                        <span
                          key={idx}
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-sm border-2 transition-all ${
                            filled
                              ? 'bg-rose-500 border-rose-600 scale-110 shadow-sm'
                              : isCurrent
                                ? 'bg-amber-100 border-amber-400 animate-pulse'
                                : 'bg-white/80 border-slate-200 opacity-60'
                          }`}
                        >
                          {filled ? '🍓' : '🥣'}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Active Question Card */}
            <motion.div
              key={`${current.question.id}-${index}-${shakeKey}`}
              initial={shakeKey > 0 ? { x: -8 } : { opacity: 0, y: 12 }}
              animate={shakeKey > 0 ? { x: [0, -8, 8, -5, 5, 0] } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="kid-card p-6 md:p-7 bg-white space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-black ${
                      current.subject === 'math'
                        ? 'bg-sky-100 text-sky-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {current.subject === 'math' ? '🔢 Matematik Maması' : '📖 Türkçe Maması'}
                  </span>
                  {current.fromMistake && (
                    <span className="px-3 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-700">
                      🌟 Eski Hata Kurtarma
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => speakTr(current.question.prompt)}
                  className="px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black cursor-pointer"
                  title="Soruyu sesli oku"
                >
                  🔊 Dinle
                </button>
              </div>

              <h2 className="text-lg md:text-xl font-black text-slate-800 text-center leading-snug">
                {current.question.prompt}
              </h2>

              {current.question.visual && (
                <div className="flex justify-center">
                  <MathVisual visual={current.question.visual} />
                </div>
              )}

              {current.question.image && (
                <img
                  src={mediaUrl(current.question.image)}
                  alt=""
                  className="w-44 h-44 object-contain mx-auto rounded-2xl border-2 border-sky-100"
                />
              )}

              {current.question.emoji && !current.question.image && !current.question.visual && (
                <div className="text-5xl text-center">{current.question.emoji}</div>
              )}

              {current.question.display && (
                <div className="text-3xl md:text-4xl font-black text-center text-indigo-700 bg-indigo-50/70 rounded-2xl py-3 px-4">
                  {current.question.display}
                </div>
              )}

              {/* Answer Input Area */}
              {current.question.type === 'multiple_choice' && current.question.choices ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {current.question.choices.map((c, idx) => {
                    const label = typeof c === 'string' ? c : c.text;
                    const isSelected = selectedChoice === idx;
                    const isRightAnswer = current.question.answer === idx;
                    let btnCls = 'bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 text-slate-800';
                    if (feedback) {
                      if (isRightAnswer) btnCls = 'bg-emerald-100 border-2 border-emerald-500 text-emerald-900';
                      else if (isSelected && !feedback.ok) btnCls = 'bg-rose-100 border-2 border-rose-400 text-rose-900';
                      else btnCls = 'bg-slate-50 border-2 border-slate-200 text-slate-400';
                    }
                    return (
                      <button
                        key={idx}
                        disabled={Boolean(feedback)}
                        onClick={() => submitAnswer(idx)}
                        className={`kid-btn py-3.5 px-4 text-base md:text-lg font-black text-left flex items-center gap-3 ${btnCls}`}
                      >
                        <span className="w-7 h-7 rounded-full bg-white/90 text-xs font-black flex items-center justify-center shrink-0">
                          {['A', 'B', 'C', 'D'][idx] ?? idx + 1}
                        </span>
                        <span className="flex-1">{label}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (inputVal.trim() && !feedback) submitAnswer(inputVal);
                  }}
                  className="flex gap-2 max-w-md mx-auto"
                >
                  <input
                    type={current.question.type === 'number_input' ? 'number' : 'text'}
                    inputMode={current.question.type === 'number_input' ? 'numeric' : 'text'}
                    disabled={Boolean(feedback)}
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    placeholder="Cevabını yaz..."
                    autoFocus
                    className="flex-1 px-4 py-3 rounded-2xl border-2 border-amber-300 focus:border-violet-500 focus:outline-none text-center text-xl font-black text-slate-800 bg-amber-50/40"
                  />
                  <button
                    type="submit"
                    disabled={Boolean(feedback) || !inputVal.trim()}
                    className="kid-btn px-5 py-3 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white shadow-[0_4px_0_#047857]"
                  >
                    Besle 🍓
                  </button>
                </form>
              )}

              {/* Feedback & Next Button */}
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-2xl p-4 border-2 flex flex-col sm:flex-row items-center justify-between gap-3 ${
                    feedback.ok
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-amber-50 border-amber-300 text-amber-900'
                  }`}
                >
                  <div className="font-black text-sm text-center sm:text-left">
                    {feedback.msg}
                    {current.question.explanation && (
                      <div className="text-xs font-bold opacity-85 mt-1">{current.question.explanation}</div>
                    )}
                  </div>
                  <button
                    disabled={submitting}
                    onClick={nextOrFinish}
                    className="kid-btn px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm shadow-[0_3px_0_#5b21b6] shrink-0"
                  >
                    {submitting
                      ? 'Hazırlanıyor...'
                      : index + 1 < totalCount
                        ? 'Sonraki Mama →'
                        : '🍓 Mamayı Ver & Büyüt!'}
                  </button>
                </motion.div>
              )}
            </motion.div>

            {quest && quest.mistakeCountIncluded > 0 && (
              <div className="text-center text-xs font-bold text-slate-500">
                💡 Bu kasede {quest.mistakeCountIncluded} eski hatan var — doğru çözdükçe hem {petDef?.name ?? 'dostun'} büyür hem hataların temizlenir!
              </div>
            )}
          </>
        ) : null}
      </main>
    </div>
  );
}
