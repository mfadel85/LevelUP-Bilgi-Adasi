import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getActivePet, getPetMood, getSpeciesDef, petProgress } from '../../../shared/pets.ts';
import {
  buildProgressiveLetterHint,
  checkFillRiddleAnswer,
  riddleReward,
  RIDDLES,
  type Riddle,
} from '../../../shared/riddles.ts';
import { PetSVG } from '../components/PetSVG.tsx';
import { TopBar } from '../components/TopBar.tsx';
import { api } from '../lib/api.ts';
import { playAlmost, playCheer, playClick, playLevelUp, playWrong } from '../lib/audio.ts';
import { useAppStore } from '../store/useAppStore.ts';

type RiddleTrack = '7' | '10_choice' | '10_fill';

const ENCOURAGEMENTS = [
  'Harika bir denemeydi! Biraz daha düşünüp tekrar yazabilirsin 💡',
  'Pes etmek yok, çok yaklaşıyorsun! İstersen sıradaki ipucunu aç 🤔',
  'Zekân çalışıyor! Kelimeyi farklı bir açıdan düşünmeyi dene 🌟',
];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function filterByTrack(track: RiddleTrack): Riddle[] {
  if (track === '7') return RIDDLES.filter((r) => r.age === 7);
  if (track === '10_fill') return RIDDLES.filter((r) => r.age === 10 && r.mode === 'fill');
  return RIDDLES.filter((r) => r.age === 10 && r.mode !== 'fill');
}

function buildDeck(track: RiddleTrack, solvedSet: Set<string>, onlyUnsolved: boolean): Riddle[] {
  const all = filterByTrack(track);
  const unsolved = shuffleArray(all.filter((r) => !solvedSet.has(r.id)));
  if (onlyUnsolved) return unsolved;
  const solved = shuffleArray(all.filter((r) => solvedSet.has(r.id)));
  return [...unsolved, ...solved];
}

export function RiddlesPage() {
  const nav = useNavigate();
  const { profileState, loading, setProfileState } = useAppStore();
  const profile = profileState?.profile;

  const defaultTrack: RiddleTrack = profile && profile.grade >= 3 ? '10_fill' : '7';
  const [track, setTrack] = useState<RiddleTrack>(defaultTrack);
  const [onlyUnsolved, setOnlyUnsolved] = useState<boolean>(true);
  const [deck, setDeck] = useState<Riddle[]>(() =>
    buildDeck(defaultTrack, new Set(profile?.settings.solvedRiddles ?? []), true),
  );
  const [index, setIndex] = useState(0);
  const [viewNonce, setViewNonce] = useState(0);
  const [hintStep, setHintStep] = useState<0 | 1 | 2 | 3>(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [textVal, setTextVal] = useState('');
  const [fillSolvedNow, setFillSolvedNow] = useState(false);
  const [streak, setStreak] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [shakeNonce, setShakeNonce] = useState(0);
  const [petBounce, setPetBounce] = useState(0);
  const [evolvedBanner, setEvolvedBanner] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [msgTone, setMsgTone] = useState<'ok' | 'close' | 'err'>('err');
  const [busy, setBusy] = useState(false);

  const hydratedProfileRef = useRef<string | null>(profile?.id ?? null);

  // Re-build deck cleanly once profile finishes hydrating after a hard page refresh
  useEffect(() => {
    if (!profile || hydratedProfileRef.current === profile.id) return;
    hydratedProfileRef.current = profile.id;
    const hydratedTrack: RiddleTrack = profile.grade >= 3 ? '10_fill' : '7';
    setTrack(hydratedTrack);
    setDeck(buildDeck(hydratedTrack, new Set(profile.settings.solvedRiddles ?? []), true));
    setIndex(0);
  }, [profile]);

  if (loading && !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-amber-50">
        <div className="font-black text-violet-700 text-lg animate-pulse">🧩 Bilmeceler hazırlanıyor...</div>
      </div>
    );
  }

  if (!profile || !profileState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <button onClick={() => nav('/')} className="kid-btn px-6 py-3 bg-sky-500 text-white">Girişe Dön</button>
      </div>
    );
  }

  const solvedSet = new Set(profile.settings.solvedRiddles ?? []);
  const allForTrack = filterByTrack(track);
  const solvedCount = allForTrack.filter((r) => solvedSet.has(r.id)).length;
  const reward =
    track === '10_fill'
      ? riddleReward(10, 'fill')
      : track === '10_choice'
        ? riddleReward(10, 'choice')
        : riddleReward(7, 'choice');

  const safeIdx = deck.length > 0 ? Math.min(index, deck.length - 1) : 0;
  const current = deck[safeIdx] ?? null;
  const isAlreadySolved = current ? solvedSet.has(current.id) : false;
  const isFill = current?.mode === 'fill';

  const activePet = getActivePet(profile.settings.pet);
  const petProg = activePet ? petProgress(activePet.xp) : null;
  const petDef = activePet ? getSpeciesDef(activePet.species) : null;

  // Dynamically shuffle A/B/C/D choices per riddle view so letters cannot be memorized
  const displayedChoices = useMemo(() => {
    if (!current || !current.choices) return [];
    const order = shuffleArray(current.choices.map((_, i) => i));
    return order.map((origIdx) => ({
      text: current.choices![origIdx],
      isRight: origIdx === current.answer,
    }));
  }, [current?.id, viewNonce]);

  const isSolvedThisTurn = isFill
    ? fillSolvedNow
    : picked !== null && Boolean(displayedChoices[picked]?.isRight);

  function resetCardState() {
    setHintStep(0);
    setPicked(null);
    setTextVal('');
    setFillSolvedNow(false);
    setWrongAttempts(0);
    setMsg(null);
    setMsgTone('err');
    setViewNonce((n) => n + 1);
  }

  function switchTrack(nextTrack: RiddleTrack) {
    playClick();
    setTrack(nextTrack);
    setDeck(buildDeck(nextTrack, solvedSet, onlyUnsolved));
    setIndex(0);
    resetCardState();
  }

  function toggleFilter(nextOnlyUnsolved: boolean) {
    playClick();
    setOnlyUnsolved(nextOnlyUnsolved);
    setDeck(buildDeck(track, solvedSet, nextOnlyUnsolved));
    setIndex(0);
    resetCardState();
  }

  function reshuffleDeck() {
    playClick();
    setDeck(buildDeck(track, solvedSet, onlyUnsolved));
    setIndex(0);
    resetCardState();
  }

  function goTo(i: number) {
    playClick();
    setIndex(i);
    resetCardState();
  }

  async function markSolvedOnServer(riddle: Riddle, typoAccepted = false) {
    const nextStreak = streak + 1;
    setStreak(nextStreak);
    setPetBounce((b) => b + 1);
    playCheer();
    confetti({ particleCount: nextStreak >= 3 ? 80 : 55, spread: 72, origin: { y: 0.65 } });

    if (!solvedSet.has(riddle.id)) {
      setBusy(true);
      try {
        const res = await api.solveRiddle(profile!.id, riddle.id, nextStreak);
        setProfileState(res.state);
        setMsgTone('ok');

        if (res.petEvolved && res.petStageName) {
          playLevelUp();
          confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 } });
          setEvolvedBanner(`🌟 Yaşasın! Bilgi Dostun evrim geçirdi ve "${res.petStageName}" oldu! 🎉`);
        }

        if (res.awardedPuan > 0) {
          const petPart = res.awardedPetXp ? ` & +${res.awardedPetXp} 🐾 Dost XP` : '';
          const streakPart = res.streakBonusPuan ? ` (🔥 ${nextStreak}x Seri Bonusu!)` : '';
          const spellNote = typoAccepted && riddle.displayAnswer ? ` (Doğru yazım: ${riddle.displayAnswer})` : '';
          setMsg(`Harika bildin!${spellNote} +${res.awardedPuan} 🪙${petPart} kazandın!${streakPart} 🎉`);
        } else {
          setMsg('Doğru bildin! (Bu bilmeceyi daha önce çözmüştün.)');
        }
      } finally {
        setBusy(false);
      }
    } else {
      setMsgTone('ok');
      setMsg('Harika! Yine doğru bildin! ✨');
    }
  }

  async function choose(choiceIdx: number) {
    if (!current || busy || isSolvedThisTurn || isFill) return;
    setPicked(choiceIdx);
    setMsg(null);

    if (!displayedChoices[choiceIdx]?.isRight) {
      playWrong();
      setStreak(0);
      setWrongAttempts((w) => w + 1);
      setShakeNonce((s) => s + 1);
      setMsgTone('err');
      setMsg(ENCOURAGEMENTS[wrongAttempts % ENCOURAGEMENTS.length]);
      return;
    }

    await markSolvedOnServer(current, false);
  }

  async function submitFill(e: React.FormEvent) {
    e.preventDefault();
    if (!current || !isFill || busy || isSolvedThisTurn || !textVal.trim()) return;
    const res = checkFillRiddleAnswer(current, textVal);
    if (res.correct) {
      setFillSolvedNow(true);
      await markSolvedOnServer(current, Boolean(res.typoAccepted));
      return;
    }
    if (res.close) {
      playAlmost();
      setShakeNonce((s) => s + 1);
      setMsgTone('close');
      setMsg('Çok yaklaştın! Tek bir harfi kontrol edip tekrar dene ✍️');
      return;
    }
    playWrong();
    setStreak(0);
    const nextWrong = wrongAttempts + 1;
    setWrongAttempts(nextWrong);
    setShakeNonce((s) => s + 1);
    setMsgTone('err');
    setMsg(ENCOURAGEMENTS[(nextWrong - 1) % ENCOURAGEMENTS.length]);
  }

  const trackLabel =
    track === '7' ? '7 Yaş Bilmeceleri' : track === '10_fill' ? '4. Sınıf Yazmalı' : '4. Sınıf Şıklı';
  const trackSolvedHeader =
    track === '7' ? '7 Yaş İlerlemesi' : track === '10_fill' ? '4. Sınıf Yazmalı İlerlemesi' : '4. Sınıf Şıklı İlerlemesi';

  const maxHintStep: 1 | 2 | 3 = !isFill || !current?.displayAnswer
    ? 1
    : current.displayAnswer.replace(/\s+/g, '').length >= 4
      ? 3
      : 2;

  function advanceHint() {
    playClick();
    setHintStep((prev) => Math.min(maxHintStep, prev + 1) as 0 | 1 | 2 | 3);
  }

  const hintButtonText =
    hintStep === 0
      ? `💡 İpucu Aç (1/${maxHintStep})`
      : hintStep === 1 && maxHintStep >= 2
        ? `🔤 İlk Harf & Harf Kutusu Aç (2/${maxHintStep})`
        : hintStep === 2 && maxHintStep === 3
          ? '✨ Son Harfi de Göster (3/3)'
          : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-fuchsia-50 via-amber-50 to-sky-100 flex flex-col">
      <TopBar backTo="/map" title="Bilmeceler" />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-5 space-y-4">
        {/* Live Pet Companion Growth Bar (Core Loop Connection) */}
        {activePet && petProg && petDef ? (
          <div className="kid-card p-3.5 bg-gradient-to-r from-violet-100/95 via-pink-50/95 to-amber-100/95 border-violet-300 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <button
                onClick={() => { playClick(); nav('/pet'); }}
                className="shrink-0 rounded-2xl bg-white/85 p-0.5 border border-white shadow-sm cursor-pointer"
                title="Bilgi Dostum Odası"
              >
                <PetSVG
                  species={activePet.species}
                  stage={petProg.stage}
                  accessory={activePet.accessory}
                  mood={getPetMood(activePet)}
                  size={60}
                  bounceKey={petBounce}
                />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-black text-slate-800 text-sm truncate">{activePet.name}</span>
                  <span className="px-2 py-0.5 rounded-full bg-white text-violet-800 text-[10px] font-black">
                    {petDef.stageNames[petProg.stage - 1]}
                  </span>
                  {streak >= 2 && (
                    <span className="px-2 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-black animate-bounce">
                      🔥 {streak}x Bilmece Serisi!
                    </span>
                  )}
                </div>
                <div className="text-[11px] font-bold text-slate-600 mt-0.5">
                  {petProg.isMax
                    ? '🏆 Efsane evrimde! Her bilmece onu mutlu eder.'
                    : `Her doğru bilmece dostunu besler! Evrime ${petProg.remaining} XP kaldı`}
                </div>
                <div className="w-full max-w-xs h-2 bg-white/85 rounded-full overflow-hidden mt-1 border border-violet-200">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 via-pink-500 to-amber-400 rounded-full transition-all duration-500"
                    style={{ width: `${Math.round(petProg.ratio * 100)}%` }}
                  />
                </div>
              </div>
            </div>
            <button
              onClick={() => { playClick(); nav('/pet'); }}
              className="kid-btn px-3 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs shrink-0 shadow-[0_3px_0_#5b21b6]"
            >
              🐾 Oda
            </button>
          </div>
        ) : (
          <div className="kid-card p-3.5 bg-gradient-to-r from-amber-100 to-pink-100 border-amber-300 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs font-black text-slate-800">
              <span className="text-2xl">🥚</span>
              <span>Çözdüğün her bilmece yumurtanı ısıtmak için XP biriktiriyor!</span>
            </div>
            <button
              onClick={() => { playClick(); nav('/pet'); }}
              className="kid-btn px-3 py-1.5 bg-violet-600 text-white text-xs shrink-0"
            >
              Yumurta Seç ✨
            </button>
          </div>
        )}

        {evolvedBanner && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl bg-gradient-to-r from-amber-200 via-yellow-100 to-pink-200 border-2 border-amber-400 p-3.5 flex items-center justify-between gap-3"
          >
            <span className="text-sm font-black text-violet-950">{evolvedBanner}</span>
            <button
              onClick={() => { setEvolvedBanner(null); nav('/pet'); }}
              className="kid-btn px-3 py-1.5 bg-violet-600 text-white text-xs shrink-0"
            >
              Gör! 🦋
            </button>
          </motion.div>
        )}

        {/* Three Age / Mode Tracks */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={() => switchTrack('7')}
            className={`kid-card p-3.5 text-left flex items-center justify-between gap-2 cursor-pointer transition ${
              track === '7' ? 'ring-4 ring-sky-400 bg-sky-50' : 'hover:border-sky-200'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-2xl shrink-0">🧩</span>
              <div className="min-w-0">
                <div className="font-black text-slate-800 text-sm truncate">7 Yaş (Şıklı)</div>
                <div className="text-[11px] font-bold text-slate-500">Eğlenceli</div>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-black text-[11px] shrink-0">
              +15 🪙
            </span>
          </button>

          <button
            onClick={() => switchTrack('10_choice')}
            className={`kid-card p-3.5 text-left flex items-center justify-between gap-2 cursor-pointer transition ${
              track === '10_choice' ? 'ring-4 ring-violet-400 bg-violet-50' : 'hover:border-violet-200'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-2xl shrink-0">🧠</span>
              <div className="min-w-0">
                <div className="font-black text-slate-800 text-sm truncate">4. Sınıf (Şıklı)</div>
                <div className="text-[11px] font-bold text-slate-500">130 bilmece</div>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-violet-100 text-violet-900 font-black text-[11px] shrink-0">
              +25 🪙
            </span>
          </button>

          <button
            onClick={() => switchTrack('10_fill')}
            className={`kid-card p-3.5 text-left flex items-center justify-between gap-2 cursor-pointer transition ${
              track === '10_fill' ? 'ring-4 ring-fuchsia-400 bg-fuchsia-50' : 'hover:border-fuchsia-200'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-2xl shrink-0">✍️</span>
              <div className="min-w-0">
                <div className="font-black text-slate-800 text-sm truncate">4. Sınıf (Yazmalı)</div>
                <div className="text-[11px] font-bold text-slate-500">100 açık uçlu</div>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-fuchsia-100 text-fuchsia-900 font-black text-[11px] shrink-0">
              +35 🪙
            </span>
          </button>
        </div>

        {/* Progress + Random Controls + Riddle Switcher */}
        <div className="kid-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black text-slate-600">
            <span>{trackSolvedHeader}: {solvedCount} / {allForTrack.length} çözüldü</span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => toggleFilter(!onlyUnsolved)}
                className={`px-2.5 py-1 rounded-full text-xs font-black transition cursor-pointer ${
                  onlyUnsolved
                    ? 'bg-violet-100 text-violet-800 hover:bg-violet-200'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {onlyUnsolved ? '🎯 Sadece Çözülmemişler' : '📚 Tüm Bilmeceler'}
              </button>
              <button
                onClick={reshuffleDeck}
                className="px-2.5 py-1 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-black transition cursor-pointer"
                title="Bilmeceleri yeniden karıştır"
              >
                🎲 Karıştır
              </button>
            </div>
          </div>

          {deck.length > 0 && (
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
              {deck.map((r, i) => {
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
          )}
        </div>

        {/* Riddle Card or All Solved Celebration */}
        {!current ? (
          <div className="kid-card p-8 text-center bg-white space-y-4">
            <div className="text-6xl">🏆</div>
            <div className="text-2xl font-black text-slate-800">
              Harikasın! {trackLabel} bölümündeki hepsini çözdün!
            </div>
            <p className="text-sm font-bold text-slate-500">
              İstersen tüm bilmeceleri tekrar karıştırıp yeniden oynayabilirsin.
            </p>
            <button
              onClick={() => toggleFilter(false)}
              className="kid-btn px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white text-base shadow-[0_4px_0_#5b21b6]"
            >
              🎲 Tümünü Karıştır ve Tekrar Oyna
            </button>
          </div>
        ) : (
          <motion.div
            key={`${current.id}-${viewNonce}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{
              opacity: 1,
              y: 0,
              x: shakeNonce > 0 && !isSolvedThisTurn ? [0, -7, 7, -4, 4, 0] : 0,
            }}
            transition={{ duration: 0.32 }}
            className="kid-card p-6 md:p-8 space-y-5 bg-white"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-black ${
                  track === '10_fill'
                    ? 'bg-fuchsia-100 text-fuchsia-800'
                    : track === '10_choice'
                      ? 'bg-violet-100 text-violet-800'
                      : 'bg-sky-100 text-sky-800'
                }`}
              >
                {trackLabel} • Sıra {safeIdx + 1} / {deck.length}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800">
                {isAlreadySolved ? '✓ Çözüldü' : `+${reward} 🪙 • +${isFill ? 16 : 10} 🐾`}
              </span>
            </div>

            <div className="text-center space-y-3 py-2">
              <div className="text-6xl select-none">
                {current.age === 10 && !isSolvedThisTurn && !isAlreadySolved ? (isFill ? '✍️' : '🤔') : current.emoji}
              </div>
              <p className="text-xl md:text-2xl font-black text-slate-800 leading-snug">
                {current.prompt}
              </p>
            </div>

            {/* Progressive Hint System */}
            <div className="space-y-2 text-center">
              {hintStep >= 1 && (
                <div className="inline-block rounded-2xl bg-amber-50 border-2 border-amber-200 px-4 py-2 text-sm font-bold text-amber-900">
                  💡 İpucu: {current.hint}
                </div>
              )}

              {isFill && current.displayAnswer && hintStep >= 2 && (
                <div>
                  <div className="inline-block rounded-2xl bg-sky-50 border-2 border-sky-200 px-4 py-2 text-sm font-black tracking-wide text-sky-900 font-mono">
                    🔤 {buildProgressiveLetterHint(current.displayAnswer, hintStep >= 3 ? 2 : 1)}
                  </div>
                </div>
              )}

              {!isSolvedThisTurn && hintButtonText && (
                <div>
                  <button
                    type="button"
                    onClick={advanceHint}
                    className="kid-btn px-4 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs"
                  >
                    {hintButtonText}
                  </button>
                </div>
              )}
            </div>

            {/* Input Mode: Fill-in vs Multiple Choice */}
            {isFill ? (
              <form onSubmit={submitFill} className="max-w-md mx-auto flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  autoFocus
                  disabled={busy || isSolvedThisTurn}
                  autoComplete="off"
                  spellCheck={false}
                  value={textVal}
                  onChange={(e) => setTextVal(e.target.value)}
                  placeholder="Cevabını buraya yaz..."
                  className="flex-1 px-5 py-3.5 rounded-2xl border-3 border-fuchsia-300 focus:border-fuchsia-500 outline-none text-lg font-black text-center bg-white disabled:bg-emerald-50"
                />
                <button
                  type="submit"
                  disabled={busy || isSolvedThisTurn || !textVal.trim()}
                  className="kid-btn px-6 py-3.5 bg-fuchsia-600 hover:bg-fuchsia-700 disabled:opacity-45 text-white text-base shadow-[0_4px_0_#a21caf]"
                >
                  Kontrol Et ✓
                </button>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {displayedChoices.map((c, ci) => {
                  const isPicked = picked === ci;
                  const showRight = isSolvedThisTurn && c.isRight;
                  const showWrong = isPicked && !c.isRight;
                  return (
                    <button
                      key={c.text}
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
                      {String.fromCharCode(65 + ci)}) {c.text}
                    </button>
                  );
                })}
              </div>
            )}

            {msg && (
              <div
                className={`rounded-2xl p-4 text-sm font-black text-center ${
                  msgTone === 'ok'
                    ? 'bg-emerald-50 border-2 border-emerald-200 text-emerald-800'
                    : msgTone === 'close'
                      ? 'bg-amber-50 border-2 border-amber-300 text-amber-900'
                      : 'bg-rose-50 border-2 border-rose-200 text-rose-700'
                }`}
              >
                <div>{msg}</div>
                {isSolvedThisTurn && (
                  <div className="font-bold text-slate-600 mt-1">
                    {isFill && current.displayAnswer ? `Cevap: ${current.displayAnswer} — ` : ''}
                    {current.explanation}
                  </div>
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
                disabled={safeIdx >= deck.length - 1}
                onClick={() => goTo(safeIdx + 1)}
                className={`kid-btn px-5 py-2 text-white text-sm ${
                  isSolvedThisTurn
                    ? 'bg-emerald-500 hover:bg-emerald-600 shadow-[0_4px_0_#047857]'
                    : 'bg-sky-500 hover:bg-sky-600 shadow-[0_4px_0_#0369a1]'
                } disabled:opacity-40`}
              >
                {isSolvedThisTurn ? 'Sıradaki Bilmece →' : 'Atla / Sonraki →'}
              </button>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
