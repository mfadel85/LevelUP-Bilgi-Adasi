import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { riddleReward, RIDDLES } from '../../../shared/riddles.ts';
import { TopBar } from '../components/TopBar.tsx';
import { api } from '../lib/api.ts';
import { playCheer, playClick, playWrong } from '../lib/audio.ts';
import { useAppStore } from '../store/useAppStore.ts';

export function RiddlesPage() {
  const nav = useNavigate();
  const { profileState, setProfileState, init } = useAppStore();
  const profile = profileState?.profile;

  const [age, setAge] = useState<7 | 10>(profile && profile.grade >= 3 ? 10 : 7);
  const [index, setIndex] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!profile || !profileState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <button onClick={() => nav('/')} className="kid-btn px-6 py-3 bg-sky-500 text-white">Girişe Dön</button>
      </div>
    );
  }

  const solvedSet = new Set(profile.settings.solvedRiddles ?? []);
  const list = RIDDLES.filter((r) => r.age === age);
  const safeIdx = Math.min(index, list.length - 1);
  const current = list[safeIdx];
  const isAlreadySolved = solvedSet.has(current.id);
  const solvedCount = list.filter((r) => solvedSet.has(r.id)).length;
  const reward = riddleReward(age);

  function switchAge(nextAge: 7 | 10) {
    playClick();
    setAge(nextAge);
    setIndex(0);
    setShowHint(false);
    setPicked(null);
    setMsg(null);
  }

  function goTo(i: number) {
    playClick();
    setIndex(i);
    setShowHint(false);
    setPicked(null);
    setMsg(null);
  }

  async function choose(choiceIdx: number) {
    if (busy || picked === current.answer) return;
    setPicked(choiceIdx);
    setMsg(null);

    if (choiceIdx !== current.answer) {
      playWrong();
      setMsg('Hımm, tam olmadı! İpucuna bakıp tekrar deneyebilirsin. 🤔');
      return;
    }

    playCheer();
    confetti({ particleCount: 55, spread: 70, origin: { y: 0.65 } });
    if (!isAlreadySolved) {
      setBusy(true);
      try {
        const res = await api.solveRiddle(profile!.id, current.id);
        setProfileState(res.state);
        await init();
        if (res.awardedPuan > 0) {
          setMsg(`Harika bildin! +${res.awardedPuan} 🪙 kazandın! 🎉`);
        } else {
          setMsg('Doğru bildin! (Bu bilmeceyi daha önce çözmüştün.)');
        }
      } finally {
        setBusy(false);
      }
    } else {
      setMsg('Harika! Yine doğru bildin! ✨');
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-fuchsia-50 via-amber-50 to-sky-100 flex flex-col">
      <TopBar backTo="/map" title="Bilmeceler" />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 space-y-5">
        {/* Two Separate Age Levels */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => switchAge(7)}
            className={`kid-card p-4 text-left flex items-center justify-between gap-3 cursor-pointer transition ${
              age === 7 ? 'ring-4 ring-sky-400 bg-sky-50' : 'hover:border-sky-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">🧩</span>
              <div>
                <div className="font-black text-slate-800 text-lg">7 Yaş Bilmeceleri</div>
                <div className="text-xs font-bold text-slate-500">Eğlenceli ve düşündürücü</div>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 font-black text-xs shrink-0">
              +15 🪙
            </span>
          </button>

          <button
            onClick={() => switchAge(10)}
            className={`kid-card p-4 text-left flex items-center justify-between gap-3 cursor-pointer transition ${
              age === 10 ? 'ring-4 ring-violet-400 bg-violet-50' : 'hover:border-violet-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">🧠</span>
              <div>
                <div className="font-black text-slate-800 text-lg">10 Yaş Bilmeceleri</div>
                <div className="text-xs font-bold text-slate-500">Mantık & kelime oyunları</div>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-violet-100 text-violet-900 font-black text-xs shrink-0">
              +25 🪙
            </span>
          </button>
        </div>

        {/* Progress + Riddle Switcher */}
        <div className="kid-card p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-black text-slate-600">
            <span>{age} Yaş İlerlemesi</span>
            <span>{solvedCount} / {list.length} çözüldü</span>
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
            {list.map((r, i) => {
              const solved = solvedSet.has(r.id);
              const active = i === safeIdx;
              return (
                <button
                  key={r.id}
                  onClick={() => goTo(i)}
                  className={`w-8 h-8 rounded-xl text-xs font-black transition cursor-pointer ${
                    active
                      ? 'bg-sky-600 text-white scale-110 shadow-sm'
                      : solved
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                  title={solved ? 'Çözüldü ✓' : `Bilmece ${i + 1}`}
                >
                  {solved ? '✓' : i + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Riddle Card */}
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="kid-card p-6 md:p-8 space-y-5 bg-white"
        >
          <div className="flex items-center justify-between">
            <span className={`px-3 py-1 rounded-full text-xs font-black ${age === 10 ? 'bg-violet-100 text-violet-800' : 'bg-sky-100 text-sky-800'}`}>
              {age} Yaş • Bilmece {safeIdx + 1} / {list.length}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800">
              {isAlreadySolved ? '✓ Çözüldü' : `+${reward} 🪙`}
            </span>
          </div>

          <div className="text-center space-y-3 py-2">
            <div className="text-6xl select-none">
              {age === 10 && picked !== current.answer && !isAlreadySolved ? '🤔' : current.emoji}
            </div>
            <p className="text-xl md:text-2xl font-black text-slate-800 leading-snug">
              {current.prompt}
            </p>
          </div>

          {/* Hint */}
          <div className="text-center">
            {showHint ? (
              <div className="inline-block rounded-2xl bg-amber-50 border-2 border-amber-200 px-4 py-2 text-sm font-bold text-amber-900">
                💡 İpucu: {current.hint}
              </div>
            ) : (
              <button
                onClick={() => { playClick(); setShowHint(true); }}
                className="kid-btn px-4 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs"
              >
                💡 İpucu Göster
              </button>
            )}
          </div>

          {/* Choices */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {current.choices.map((c, ci) => {
              const isPicked = picked === ci;
              const isRight = ci === current.answer;
              const showRight = picked === current.answer && isRight;
              const showWrong = isPicked && !isRight;
              return (
                <button
                  key={c}
                  disabled={busy}
                  onClick={() => choose(ci)}
                  className={`kid-btn py-4 px-5 text-base font-black text-left transition cursor-pointer ${
                    showRight
                      ? 'bg-emerald-500 text-white shadow-[0_4px_0_#047857]'
                      : showWrong
                        ? 'bg-rose-100 text-rose-800 border-2 border-rose-300'
                        : 'bg-slate-50 hover:bg-sky-50 text-slate-800 border-2 border-slate-200 shadow-[0_3px_0_#e2e8f0]'
                  }`}
                >
                  {String.fromCharCode(65 + ci)}) {c}
                </button>
              );
            })}
          </div>

          {msg && (
            <div
              className={`rounded-2xl p-4 text-sm font-black text-center ${
                picked === current.answer
                  ? 'bg-emerald-50 border-2 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-2 border-rose-200 text-rose-700'
              }`}
            >
              <div>{msg}</div>
              {picked === current.answer && (
                <div className="font-bold text-slate-600 mt-1">{current.explanation}</div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              disabled={safeIdx === 0}
              onClick={() => goTo(safeIdx - 1)}
              className="kid-btn px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm disabled:opacity-40"
            >
              ← Önceki
            </button>
            <button
              disabled={safeIdx >= list.length - 1}
              onClick={() => goTo(safeIdx + 1)}
              className="kid-btn px-5 py-2 bg-sky-500 hover:bg-sky-600 text-white text-sm shadow-[0_4px_0_#0369a1] disabled:opacity-40"
            >
              Sonraki →
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
