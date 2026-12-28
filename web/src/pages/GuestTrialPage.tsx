import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { checkAnswer, correctAnswerText } from '../../../shared/engine.ts';
import { getSpeciesDef, PET_SPECIES, petProgress } from '../../../shared/pets.ts';
import type { PetQuestItem, PetSpecies } from '../../../shared/types.ts';
import { MathVisual } from '../components/MathVisual.tsx';
import { PetSVG } from '../components/PetSVG.tsx';
import { api, mediaUrl, setFamilyToken } from '../lib/api.ts';
import { playAlmost, playCheer, playClick, playCorrect, playLevelUp, playWrong, speakTr, stopSpeaking } from '../lib/audio.ts';
import { useAppStore } from '../store/useAppStore.ts';

export const GUEST_TRIAL_STORAGE_KEY = 'patibilge_guest_trial_v1';

export interface GuestTrialState {
  nickname: string;
  grade: 1 | 4;
  species: PetSpecies;
  xp: number;
  puan: number;
  correctCount: number;
  totalCount: number;
  completedAt: string;
}

type Step = 'intro' | 'egg' | 'practice' | 'save';

function loadSavedGuest(): GuestTrialState | null {
  try {
    const raw = localStorage.getItem(GUEST_TRIAL_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GuestTrialState;
  } catch {
    return null;
  }
}

export function GuestTrialPage() {
  const nav = useNavigate();
  const { init, selectProfile } = useAppStore();
  const saved = loadSavedGuest();

  const [step, setStep] = useState<Step>(saved ? 'save' : 'intro');
  const [nickname, setNickname] = useState(saved?.nickname ?? '');
  const [grade, setGrade] = useState<1 | 4>(saved?.grade ?? 1);
  const [species, setSpecies] = useState<PetSpecies>(saved?.species ?? 'capybara');

  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regKvkk, setRegKvkk] = useState(false);
  const [regBusy, setRegBusy] = useState(false);
  const [regErr, setRegErr] = useState<string | null>(null);

  const [items, setItems] = useState<PetQuestItem[]>([]);
  const [loadingPack, setLoadingPack] = useState(false);
  const [packError, setPackError] = useState<string | null>(null);

  const [index, setIndex] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [petBounce, setPetBounce] = useState(0);
  const [correctCount, setCorrectCount] = useState(saved?.correctCount ?? 0);
  const [xp, setXp] = useState(saved?.xp ?? 0);
  const [puan, setPuan] = useState(saved?.puan ?? 0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Ücretsiz Dene (Kayıtsız) — Yumurtanı Seç & Büyüt | PatiBilge';
    return () => {
      document.title = prevTitle;
      stopSpeaking();
    };
  }, []);

  const def = getSpeciesDef(species);
  const prog = petProgress(xp);
  const current = items[index];

  async function startPractice(targetGrade: 1 | 4 = grade) {
    setLoadingPack(true);
    setPackError(null);
    setIndex(0);
    setInputVal('');
    setSelectedChoice(null);
    setFeedback(null);
    setCorrectCount(0);
    setXp(0);
    setPuan(0);
    try {
      const pack = await api.getTrialPack(targetGrade);
      setItems(pack.items);
      setStep('practice');
    } catch (e) {
      setPackError((e as Error).message || 'Deneme soruları yüklenemedi.');
    } finally {
      setLoadingPack(false);
    }
  }

  function submitAnswer(given: string | number) {
    if (!current || feedback) return;
    const res = checkAnswer(current.question, given);
    if (typeof given === 'number') setSelectedChoice(given);

    if (res === 'correct') {
      playCorrect();
      confetti({ particleCount: 36, spread: 60, origin: { y: 0.65 } });
      setPetBounce((b) => b + 1);
      setCorrectCount((c) => c + 1);
      setXp((x) => x + 15);
      setPuan((p) => p + 10);
      setFeedback({ ok: true, msg: 'Harikasın! 🍓 +15 XP & +10 🪙 yumurtana eklendi!' });
    } else if (res === 'almost') {
      playAlmost();
      setPetBounce((b) => b + 1);
      setCorrectCount((c) => c + 1);
      setXp((x) => x + 10);
      setPuan((p) => p + 5);
      setFeedback({
        ok: true,
        msg: `Çok yaklaştın! Doğru yazılışı: ${correctAnswerText(current.question)} (+10 XP)`,
      });
    } else {
      playWrong();
      setShakeKey((k) => k + 1);
      setXp((x) => x + 5);
      setFeedback({
        ok: false,
        msg: `Hiç sorun değil! Doğrusu: ${correctAnswerText(current.question)} — Yine de çaban için +5 XP 💪`,
      });
    }
  }

  function nextOrFinish() {
    playClick();
    stopSpeaking();
    if (index + 1 < items.length) {
      setIndex((i) => i + 1);
      setInputVal('');
      setSelectedChoice(null);
      setFeedback(null);
      return;
    }

    const finalXp = xp + 20;
    const finalPuan = puan + 20;
    setXp(finalXp);
    setPuan(finalPuan);

    const payload: GuestTrialState = {
      nickname: nickname.trim() || 'Kaşif',
      grade,
      species,
      xp: finalXp,
      puan: finalPuan,
      correctCount,
      totalCount: items.length,
      completedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(GUEST_TRIAL_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }

    if (finalXp >= 60) playLevelUp();
    else playCheer();
    confetti({ particleCount: 120, spread: 95, origin: { y: 0.55 } });
    setStep('save');
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setRegErr(null);
    if (!regKvkk) {
      setRegErr('Lütfen KVKK Aydınlatma Metni’ni onaylayın.');
      return;
    }
    setRegBusy(true);
    try {
      const res = await api.registerFamily({
        email: regEmail,
        password: regPassword,
        kvkkAccepted: regKvkk,
        guestTrial: {
          nickname: nickname.trim() || 'Kaşif',
          grade,
          species,
          xp,
          puan,
        },
      });
      setFamilyToken(res.token);
      try {
        localStorage.removeItem(GUEST_TRIAL_STORAGE_KEY);
      } catch {
        // ignore
      }
      await init();
      await selectProfile(res.profile.id);
      playLevelUp();
      confetti({ particleCount: 110, spread: 90, origin: { y: 0.55 } });
      nav('/pet');
    } catch (err) {
      playWrong();
      setRegErr((err as Error).message);
    } finally {
      setRegBusy(false);
    }
  }

  function resetTrial() {
    playClick();
    try {
      localStorage.removeItem(GUEST_TRIAL_STORAGE_KEY);
    } catch {
      // ignore
    }
    setStep('intro');
    setCorrectCount(0);
    setXp(0);
    setPuan(0);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-amber-50 to-pink-100 flex flex-col">
      {/* Lightweight Public Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b-2 border-sky-100 px-4 py-2.5 safe-top">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
          <button
            onClick={() => { playClick(); nav('/'); }}
            className="flex items-center gap-2 font-black text-sky-900 text-base md:text-lg cursor-pointer"
          >
            <span className="text-2xl">🐾</span>
            <span>PatiBilge</span>
            <span className="hidden sm:inline px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
              Ücretsiz Deneme
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => { playClick(); nav('/kvkk'); }}
              className="text-xs font-bold text-slate-600 hover:text-sky-700 px-2 py-1 cursor-pointer"
            >
              🔒 KVKK
            </button>
            <button
              onClick={() => { playClick(); nav('/'); }}
              className="kid-btn px-3.5 py-1.5 bg-sky-500 hover:bg-sky-600 text-white text-xs shadow-[0_3px_0_#0369a1]"
            >
              Giriş Yap
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 md:py-10 flex flex-col gap-6">
        {/* Progress Dots */}
        <div className="flex items-center justify-center gap-2 text-xs font-black">
          {(
            [
              ['intro', '1. Takma Ad'],
              ['egg', '2. Yumurta Seç'],
              ['practice', '3. Mini Alıştırma'],
              ['save', '4. Kaydet'],
            ] as const
          ).map(([id, label]) => {
            const active = step === id;
            return (
              <span
                key={id}
                className={`px-3 py-1 rounded-full transition ${
                  active ? 'bg-violet-600 text-white shadow-sm' : 'bg-white/75 text-slate-500'
                }`}
              >
                {label}
              </span>
            );
          })}
        </div>

        {/* STEP 1: Temp Nickname + Grade */}
        {step === 'intro' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="kid-card p-6 md:p-8 bg-white/95 text-center space-y-6"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
                ✨ Kayıt Gerekmez • Sıfır Reklam • 90 Saniye
              </div>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900">
                PatiBilge’yi Hemen Dene!
              </h1>
              <p className="text-sm md:text-base font-semibold text-slate-600 max-w-lg mx-auto">
                Geçici bir takma ad yaz, sınıfını seç ve sihirli yumurtanı hemen uyandır!
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                playClick();
                setStep('egg');
              }}
              className="space-y-5 max-w-md mx-auto text-left"
            >
              <label className="block space-y-1.5">
                <span className="text-sm font-black text-slate-700">Takma Adın (gerçek isim gerekmez)</span>
                <input
                  type="text"
                  maxLength={20}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Örn: Efe, Zeynep, SüperKaşif..."
                  className="w-full px-4 py-3 rounded-2xl border-2 border-sky-300 focus:border-violet-500 focus:outline-none text-base font-black text-slate-800 bg-sky-50/40"
                  required
                />
              </label>

              <div className="space-y-2">
                <div className="text-sm font-black text-slate-700">Sınıfını Seç</div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => { playClick(); setGrade(1); }}
                    className={`kid-btn p-4 flex flex-col items-center gap-1 border-2 ${
                      grade === 1
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="text-3xl">🌱</span>
                    <span className="font-black text-base">1. Sınıf</span>
                    <span className="text-[11px] font-bold opacity-80">6–7 Yaş</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { playClick(); setGrade(4); }}
                    className={`kid-btn p-4 flex flex-col items-center gap-1 border-2 ${
                      grade === 4
                        ? 'bg-sky-100 border-sky-500 text-sky-900'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="text-3xl">🚀</span>
                    <span className="font-black text-base">4. Sınıf</span>
                    <span className="text-[11px] font-bold opacity-80">9–10 Yaş</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="kid-btn w-full py-3.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white text-lg font-black shadow-[0_5px_0_#5b21b6]"
              >
                🥚 Yumurtamı Seçmeye Git →
              </button>
            </form>
          </motion.div>
        )}

        {/* STEP 2: Pick Magic Egg */}
        {step === 'egg' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
          >
            <div className="kid-card p-5 bg-white/95 text-center space-y-1">
              <h2 className="text-2xl font-black text-slate-900">
                Merhaba {nickname.trim() || 'Kaşif'}! Hangi Yumurta Senin Olsun?
              </h2>
              <p className="text-sm font-semibold text-slate-600">
                Birini seç, hemen 4 mini soru çözerek çatlamaya başlat!
              </p>
            </div>

            {packError && (
              <div className="rounded-2xl bg-rose-100 border-2 border-rose-300 px-4 py-3 text-center font-black text-rose-800 text-sm">
                {packError}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {PET_SPECIES.map((sp) => {
                const selected = species === sp.id;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => { playClick(); setSpecies(sp.id); }}
                    className={`kid-card p-3 flex flex-col items-center text-center gap-1.5 transition cursor-pointer border-2 ${
                      selected
                        ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-300 scale-[1.03]'
                        : 'bg-white border-slate-200 hover:border-sky-300'
                    }`}
                  >
                    <PetSVG species={sp.id} stage={1} size={92} animateIdle={selected} />
                    <div className="text-xs font-black text-slate-800">{sp.emoji} {sp.name}</div>
                    <div className="text-[10px] font-bold text-slate-500 leading-tight">{sp.stageNames[0]}</div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap justify-between gap-3">
              <button
                onClick={() => { playClick(); setStep('intro'); }}
                className="kid-btn px-5 py-3 bg-slate-200 text-slate-800 text-sm"
              >
                ← Geri
              </button>
              <button
                disabled={loadingPack}
                onClick={() => { playClick(); startPractice(grade); }}
                className="kid-btn px-7 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-base font-black shadow-[0_5px_0_#047857]"
              >
                {loadingPack ? 'Sorular Hazırlanıyor...' : `🍓 ${def.name} ile Başla! →`}
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 3: 1 Mini Practice (4 Questions) */}
        {step === 'practice' && current && (
          <div className="space-y-4">
            <div className="kid-card p-4 bg-gradient-to-r from-rose-100 via-amber-50 to-pink-100 border-rose-300 flex items-center gap-4">
              <div className="shrink-0 bg-white/85 rounded-2xl p-1 border-2 border-white shadow-sm">
                <PetSVG
                  species={species}
                  stage={prog.stage}
                  mood={feedback?.ok ? 'excited' : 'hungry'}
                  size={84}
                  bounceKey={petBounce}
                />
              </div>
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-slate-800 text-sm">
                    {nickname.trim() || 'Kaşif'} • {def.stageNames[prog.stage - 1]}
                  </span>
                  <span className="text-xs font-black text-rose-700 bg-white px-2.5 py-0.5 rounded-full">
                    {index + 1} / {items.length}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-white/80 rounded-full overflow-hidden border border-violet-200">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 via-pink-500 to-amber-400 transition-all"
                    style={{ width: `${Math.round(prog.ratio * 100)}%` }}
                  />
                </div>
                <div className="text-xs font-bold text-slate-600">
                  ✨ {xp} XP • 🪙 {puan} Altın {prog.stage >= 2 ? '• Yumurtan çatlıyor!' : ''}
                </div>
              </div>
            </div>

            <motion.div
              key={`${current.question.id}-${index}-${shakeKey}`}
              initial={shakeKey > 0 ? { x: -8 } : { opacity: 0, y: 12 }}
              animate={shakeKey > 0 ? { x: [0, -8, 8, -5, 5, 0] } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="kid-card p-6 bg-white space-y-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-black ${
                    current.subject === 'math' ? 'bg-sky-100 text-sky-800' : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {current.subject === 'math' ? '🔢 Matematik' : '📖 Türkçe'}
                </span>
                <button
                  type="button"
                  onClick={() => speakTr(current.question.prompt)}
                  className="px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black cursor-pointer"
                >
                  🔊 Dinle
                </button>
              </div>

              <h2 className="text-lg md:text-xl font-black text-slate-800 text-center">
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
                  className="w-40 h-40 object-contain mx-auto rounded-2xl border-2 border-sky-100"
                />
              )}
              {current.question.emoji && !current.question.image && !current.question.visual && (
                <div className="text-5xl text-center">{current.question.emoji}</div>
              )}
              {current.question.display && (
                <div className="text-3xl font-black text-center text-indigo-700 bg-indigo-50/70 rounded-2xl py-3 px-4">
                  {current.question.display}
                </div>
              )}

              {current.question.type === 'multiple_choice' && current.question.choices ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {current.question.choices.map((c, idx) => {
                    const label = typeof c === 'string' ? c : c.text;
                    const isSelected = selectedChoice === idx;
                    const isRight = current.question.answer === idx;
                    let cls = 'bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 text-slate-800';
                    if (feedback) {
                      if (isRight) cls = 'bg-emerald-100 border-2 border-emerald-500 text-emerald-900';
                      else if (isSelected && !feedback.ok) cls = 'bg-rose-100 border-2 border-rose-400 text-rose-900';
                      else cls = 'bg-slate-50 border-2 border-slate-200 text-slate-400';
                    }
                    return (
                      <button
                        key={idx}
                        disabled={Boolean(feedback)}
                        onClick={() => submitAnswer(idx)}
                        className={`kid-btn py-3.5 px-4 text-base font-black text-left flex items-center gap-3 ${cls}`}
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
                    className="flex-1 px-4 py-3 rounded-2xl border-2 border-amber-300 focus:border-violet-500 focus:outline-none text-center text-xl font-black bg-amber-50/40"
                  />
                  <button
                    type="submit"
                    disabled={Boolean(feedback) || !inputVal.trim()}
                    className="kid-btn px-5 py-3 bg-emerald-500 text-white"
                  >
                    Kontrol Et ✓
                  </button>
                </form>
              )}

              {feedback && (
                <div
                  className={`rounded-2xl p-4 border-2 flex flex-col sm:flex-row items-center justify-between gap-3 ${
                    feedback.ok ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-amber-50 border-amber-300 text-amber-900'
                  }`}
                >
                  <div className="font-black text-sm">{feedback.msg}</div>
                  <button
                    onClick={nextOrFinish}
                    className="kid-btn px-5 py-2.5 bg-violet-600 text-white text-sm shrink-0"
                  >
                    {index + 1 < items.length ? 'Sonraki Soru →' : '🎉 Sonucu Gör!'}
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}

        {/* STEP 4: Save Your Egg Registration Gate */}
        {step === 'save' && (
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="kid-card p-6 md:p-8 bg-white text-center space-y-5 border-4 border-amber-300 shadow-xl"
          >
            <div className="inline-block px-4 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
              🎉 Deneme Tamamlandı!
            </div>

            <div className="flex flex-col items-center gap-2">
              <PetSVG species={species} stage={prog.stage} mood="excited" size={172} bounceKey={1} />
              <h2 className="text-2xl md:text-3xl font-black text-slate-900">
                Harikasın {nickname.trim() || 'Kaşif'}!
              </h2>
              <p className="text-sm md:text-base font-bold text-slate-600 max-w-lg">
                <strong>{def.name}</strong> yumurtan{' '}
                <strong className="text-violet-700">+{xp} XP</strong> ve{' '}
                <strong className="text-amber-700">+{puan} 🪙</strong> kazandı
                {prog.stage >= 2 ? ' ve çatlamaya başladı! 🐣' : '!'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
              <div className="rounded-2xl bg-violet-50 border border-violet-200 p-3">
                <div className="text-xl font-black text-violet-700">+{xp} XP</div>
                <div className="text-[11px] font-bold text-violet-600">Yumurta XP</div>
              </div>
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3">
                <div className="text-xl font-black text-amber-700">+{puan} 🪙</div>
                <div className="text-[11px] font-bold text-amber-600">Altın</div>
              </div>
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3">
                <div className="text-xl font-black text-emerald-700">{correctCount}/{items.length || 4}</div>
                <div className="text-[11px] font-bold text-emerald-600">Doğru</div>
              </div>
            </div>

            <form
              onSubmit={handleRegister}
              className="rounded-2xl bg-gradient-to-r from-sky-50 via-violet-50 to-pink-50 border-2 border-violet-200 p-5 text-left space-y-3 max-w-lg mx-auto"
            >
              <div className="font-black text-violet-900 text-base">
                💾 Ücretsiz Ebeveyn Hesabı Oluştur &amp; Yumurtanı Kaydet!
              </div>
              <p className="text-xs font-semibold text-slate-700">
                <strong>{def.name}</strong> yumurtan ve kazandığın <strong>+{xp} XP</strong> otomatik olarak yeni hesabına aktarılır!
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="Ebeveyn e-posta"
                  className="px-3.5 py-2.5 rounded-xl border-2 border-violet-200 bg-white text-sm font-bold focus:border-violet-500 focus:outline-none"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Şifre (en az 6 karakter)"
                  className="px-3.5 py-2.5 rounded-xl border-2 border-violet-200 bg-white text-sm font-bold focus:border-violet-500 focus:outline-none"
                />
              </div>

              <label className="flex items-start gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={regKvkk}
                  onChange={(e) => setRegKvkk(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-violet-600"
                />
                <span>
                  <button
                    type="button"
                    onClick={() => nav('/kvkk')}
                    className="underline text-sky-700 font-black cursor-pointer"
                  >
                    KVKK Aydınlatma Metni ve Çocuk Gizliliği Politikası
                  </button>
                  ’nı okudum ve ebeveyn olarak onaylıyorum.
                </span>
              </label>

              {regErr && (
                <div className="rounded-xl bg-rose-100 border border-rose-300 px-3 py-2 text-xs font-black text-rose-800">
                  {regErr}
                </div>
              )}

              <button
                type="submit"
                disabled={regBusy}
                className="kid-btn w-full py-3.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 disabled:opacity-50 text-white text-base font-black shadow-[0_4px_0_#5b21b6]"
              >
                {regBusy ? 'Hesabın Hazırlanıyor...' : '🚀 Yumurtamı Kaydet & Başla!'}
              </button>
            </form>

            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <button
                onClick={resetTrial}
                className="kid-btn px-5 py-2.5 bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-black border border-amber-300"
              >
                🔄 Farklı Yumurta Dene
              </button>
              <button
                onClick={() => { playClick(); nav('/'); }}
                className="kid-btn px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black"
              >
                Zaten hesabım var (Giriş)
              </button>
            </div>

            <div className="text-[11px] font-bold text-slate-500">
              İlerleme tarayıcınızda güvenle saklanır •{' '}
              <button type="button" onClick={() => nav('/kvkk')} className="underline text-sky-700 cursor-pointer">
                KVKK &amp; Çocuk Gizliliği
              </button>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
