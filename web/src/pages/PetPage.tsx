import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  adoptCostFor,
  getActivePet,
  getPetMood,
  getSpeciesDef,
  PET_ACCESSORIES,
  PET_EXTRA_EGG_COST,
  PET_FEED_COST,
  PET_HABITATS,
  PET_SPECIES,
  PET_STAGE_THRESHOLDS,
  petProgress,
} from '../../../shared/pets.ts';
import type { PetAccessory, PetHabitat, PetSpecies } from '../../../shared/types.ts';
import { PetSVG } from '../components/PetSVG.tsx';
import { TopBar } from '../components/TopBar.tsx';
import { api } from '../lib/api.ts';
import { playCheer, playClick, playLevelUp, playWrong } from '../lib/audio.ts';
import { useAppStore } from '../store/useAppStore.ts';

interface FloatingBurst {
  id: number;
  label: string;
  xOffset: number;
}

interface EvolutionCelebration {
  species: PetSpecies;
  petName: string;
  prevStage: 1 | 2 | 3 | 4 | 5;
  newStage: 1 | 2 | 3 | 4 | 5;
  stageName: string;
}

export function PetPage() {
  const nav = useNavigate();
  const { profileState, loading, setProfileState } = useAppStore();
  const profile = profileState?.profile;

  const [busy, setBusy] = useState(false);
  const [bounceKey, setBounceKey] = useState(0);
  const [speech, setSpeech] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [bursts, setBursts] = useState<FloatingBurst[]>([]);
  const [evolutionModal, setEvolutionModal] = useState<EvolutionCelebration | null>(null);

  if (loading && !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-50">
        <div className="font-black text-sky-700 text-lg animate-pulse">🐾 Bilgi Dostun yükleniyor...</div>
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

  const petCollection = profile.settings.pet;
  const activePet = getActivePet(petCollection);
  const today = new Date().toISOString().slice(0, 10);
  const freeTreatUsed = petCollection?.lastFreeTreatDate === today;
  const playedToday = petCollection?.dailyPlayDate === today;
  const feedQuestDoneToday = petCollection?.lastDailyFeedQuestDate === today;
  const careStreak = petCollection?.careStreak ?? 0;
  const pendingXp = profile.settings.pendingPetXp ?? 0;

  function spawnBurst(label: string) {
    const id = Date.now() + Math.random();
    const xOffset = Math.round((Math.random() - 0.5) * 80);
    setBursts((prev) => [...prev.slice(-4), { id, label, xOffset }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 1100);
  }

  async function adopt(species: PetSpecies) {
    if (!profile || busy) return;
    playClick();
    setBusy(true);
    setError(null);
    try {
      const res = await api.adoptPet(profile.id, species);
      setProfileState(res.state);
      playCheer();
      confetti({ particleCount: 75, spread: 80, origin: { y: 0.6 } });
      setBounceKey((k) => k + 1);
      setSpeech(`Yaşasın! ${getSpeciesDef(species).name} yumurtanı sahiplendin! 🎉`);
    } catch (e) {
      playWrong();
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function selectSpecies(species: PetSpecies) {
    if (!profile || busy) return;
    playClick();
    setBusy(true);
    setError(null);
    try {
      const res = await api.selectPet(profile.id, species);
      setProfileState(res.state);
      setBounceKey((k) => k + 1);
      setSpeech(`${getSpeciesDef(species).name} seni selamlıyor! ✨`);
    } finally {
      setBusy(false);
    }
  }

  async function swapEgg(species: PetSpecies) {
    if (!profile || busy) return;
    playClick();
    setBusy(true);
    setError(null);
    try {
      const res = await api.swapPetSpecies(profile.id, species);
      setProfileState(res.state);
      playCheer();
      confetti({ particleCount: 70, spread: 75, origin: { y: 0.6 } });
      setBounceKey((k) => k + 1);
      setSpeech(`Yumurtan tüm XP'siyle ${getSpeciesDef(species).name} olarak güncellendi! 🎉`);
    } catch (e) {
      playWrong();
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function care(action: 'free_treat' | 'feed' | 'cuddle' | 'play') {
    if (!profile || busy || !activePet) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api.carePet(profile.id, action);
      setProfileState(res.state);
      setBounceKey((k) => k + 1);
      setSpeech(res.message);

      const emoji = action === 'feed' ? '🍓' : action === 'free_treat' ? '🍎' : action === 'play' ? '🎾' : '💖';
      spawnBurst(res.deltaXp > 0 ? `${emoji} +${res.deltaXp} XP` : `${emoji} Mutlu!`);

      if (res.evolved) {
        playLevelUp();
        confetti({ particleCount: 130, spread: 100, origin: { y: 0.5 } });
        setEvolutionModal({
          species: activePet.species,
          petName: activePet.name,
          prevStage: (res.prevStage || 1) as 1 | 2 | 3 | 4 | 5,
          newStage: res.newStage as 1 | 2 | 3 | 4 | 5,
          stageName: res.stageName,
        });
      } else {
        playCheer();
        if (action === 'feed' || action === 'free_treat' || action === 'play') {
          confetti({ particleCount: 35, spread: 55, origin: { y: 0.65 } });
        }
      }
    } catch (e) {
      playWrong();
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function saveCustomization(data: { name?: string; accessory?: PetAccessory; habitat?: PetHabitat }) {
    if (!profile || busy) return;
    playClick();
    setBusy(true);
    setError(null);
    try {
      const res = await api.customizePet(profile.id, data);
      setProfileState(res.state);
      setEditingName(false);
    } catch (e) {
      playWrong();
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  // ---- First-time Egg Nursery Picker ----
  if (!activePet) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 via-pink-50 to-sky-100 flex flex-col">
        <TopBar backTo="/map" title="🐾 Bilgi Dostum" />

        <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 space-y-6">
          <div className="kid-card p-6 md:p-8 text-center bg-white/95 space-y-3">
            <div className="text-5xl">🥚✨</div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-800">
              Sihirli Yumurtanı Seç!
            </h1>
            <p className="text-sm md:text-base font-bold text-slate-600 max-w-xl mx-auto">
              Yumurtan seninle birlikte çatlayıp büyüyecek! Sınav çözerek, alışkanlıklarını tamamlayarak, kitap okuyarak ve bilmeceler çözerek ona XP kazandır!
            </p>
            {pendingXp > 0 && (
              <div className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                🎁 Biriktirdiğin +{pendingXp} XP ilk yumurtana hemen eklenecek!
              </div>
            )}
          </div>

          {error && (
            <div className="rounded-2xl bg-rose-100 border-2 border-rose-300 px-4 py-3 text-center font-black text-rose-800 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {PET_SPECIES.map((sp) => (
              <motion.div
                key={sp.id}
                whileHover={{ y: -4 }}
                className="kid-card p-5 bg-white flex flex-col items-center text-center gap-3"
              >
                <PetSVG species={sp.id} stage={1} size={156} />
                <div>
                  <div className="text-xl font-black text-slate-800">
                    {sp.emoji} {sp.stageNames[0]}
                  </div>
                  <div className="text-xs font-black text-violet-700 mt-0.5">({sp.name})</div>
                  <p className="text-xs font-bold text-slate-500 mt-1">{sp.tagline}</p>
                </div>
                <button
                  disabled={busy}
                  onClick={() => adopt(sp.id)}
                  className="kid-btn w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-black shadow-[0_4px_0_#047857]"
                >
                  ✨ Bu Yumurtayı Seç (Ücretsiz!)
                </button>
              </motion.div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  // ---- Main Pet Sanctuary View ----
  const def = getSpeciesDef(activePet.species);
  const prog = petProgress(activePet.xp);
  const mood = getPetMood(activePet, petCollection, today);
  const hab = PET_HABITATS.find((h) => h.id === activePet.habitat) ?? PET_HABITATS[0];
  const stageName = def.stageNames[prog.stage - 1];
  const isSpace = hab.id === 'space';

  const moodBadge =
    mood === 'hungry'
      ? { text: '🍓 Karnı Acıktı', cls: 'bg-rose-100 text-rose-800' }
      : mood === 'excited'
        ? { text: '🤩 Çok Mutlu!', cls: 'bg-amber-100 text-amber-900' }
        : { text: '😊 Neşeli', cls: 'bg-emerald-100 text-emerald-800' };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-amber-50 to-pink-50 flex flex-col">
      <TopBar backTo="/map" title="🐾 Bilgi Dostum Odası" />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5 space-y-5">
        {error && (
          <div className="rounded-2xl bg-rose-100 border-2 border-rose-300 px-4 py-2.5 text-center font-black text-rose-800 text-sm">
            {error}
          </div>
        )}

        {/* Habitat Sanctuary Hero Card */}
        <div
          className="kid-card overflow-hidden relative p-5 md:p-7 border-4 border-white shadow-xl"
          style={{ background: hab.bg }}
        >
          {/* Ambient decor */}
          <div className="pointer-events-none select-none flex justify-between text-2xl opacity-75">
            <span>{isSpace ? '⭐ ✨' : '☁️ 🦋'}</span>
            <span>{isSpace ? '🪐 🌟' : '✨ 🌸'}</span>
          </div>

          {/* Header name + mood + streak + stage */}
          <div className="flex flex-wrap items-center justify-between gap-2 mt-1">
            <div className="flex items-center gap-2">
              {editingName ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (nameInput.trim()) saveCustomization({ name: nameInput });
                  }}
                  className="flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    maxLength={24}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="px-3 py-1 rounded-xl border-2 border-sky-400 bg-white font-black text-slate-800 text-sm w-40"
                    placeholder="İsim yaz..."
                    autoFocus
                  />
                  <button type="submit" className="kid-btn px-3 py-1 bg-emerald-500 text-white text-xs">Kaydet</button>
                  <button type="button" onClick={() => setEditingName(false)} className="kid-btn px-2 py-1 bg-slate-200 text-slate-700 text-xs">İptal</button>
                </form>
              ) : (
                <>
                  <span className={`text-2xl font-black drop-shadow-sm ${isSpace ? 'text-white' : 'text-slate-800'}`}>
                    {activePet.name}
                  </span>
                  <button
                    onClick={() => { setNameInput(activePet.name); setEditingName(true); }}
                    className="px-2 py-0.5 rounded-lg bg-white/85 hover:bg-white text-xs font-black text-slate-700 cursor-pointer"
                    title="Adını değiştir"
                  >
                    ✏️
                  </button>
                </>
              )}
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black shadow-sm ${moodBadge.cls}`}>
                {moodBadge.text}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {careStreak > 0 && (
                <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-800 font-black text-xs shadow-sm">
                  🔥 {careStreak} Gün Seri
                </span>
              )}
              <span className="px-3.5 py-1 rounded-full bg-white/95 text-violet-800 font-black text-xs shadow-sm">
                Aşama {prog.stage}/5 • {stageName}
              </span>
            </div>
          </div>

          {/* Speech Bubble + Interactive Pet + Floating Particles */}
          <div className="flex flex-col items-center py-3 relative">
            <div className="min-h-10 flex items-center justify-center mb-1">
              <motion.div
                key={speech ?? 'default'}
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="px-4 py-1.5 rounded-2xl bg-white/95 border-2 border-amber-200 shadow-sm text-xs md:text-sm font-black text-slate-700 text-center max-w-md"
              >
                {speech ?? (mood === 'hungry' ? 'Karnım biraz acıktı, bana mama verir misin? 🍓' : def.quotes[prog.stage % def.quotes.length])}
              </motion.div>
            </div>

            <div className="relative flex items-center justify-center">
              <AnimatePresence>
                {bursts.map((b) => (
                  <motion.div
                    key={b.id}
                    initial={{ opacity: 1, y: 0, x: b.xOffset, scale: 0.8 }}
                    animate={{ opacity: 0, y: -74, x: b.xOffset, scale: 1.15 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className="pointer-events-none absolute top-6 z-20 px-3 py-1 rounded-full bg-white/95 border-2 border-pink-300 text-pink-700 font-black text-xs shadow-md"
                  >
                    {b.label}
                  </motion.div>
                ))}
              </AnimatePresence>

              <button
                type="button"
                onClick={() => care('cuddle')}
                disabled={busy}
                className="cursor-pointer focus:outline-none active:scale-95 transition-transform"
                title="Dostunu sevmek için dokun!"
              >
                <PetSVG
                  species={activePet.species}
                  stage={prog.stage}
                  accessory={activePet.accessory}
                  mood={mood}
                  size={220}
                  bounceKey={bounceKey}
                />
              </button>
            </div>

            <div className={`text-xs font-black opacity-90 -mt-1 ${isSpace ? 'text-amber-200' : 'text-slate-700'}`}>
              Dokunarak sev ve mutlu et! 💕
            </div>
          </div>

          {/* Bars: XP to Evolution + Hunger + Happiness */}
          <div className="bg-white/92 backdrop-blur-sm rounded-2xl p-4 space-y-3 shadow-sm">
            <div>
              <div className="flex justify-between text-xs font-black text-slate-700 mb-1">
                <span>✨ Evrim İlerlemesi ({activePet.xp} XP)</span>
                <span>{prog.isMax ? '🏆 Maksimum Efsane Evrim!' : `Sonraki evrime ${prog.remaining} XP`}</span>
              </div>
              <div className="h-3.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 via-pink-500 to-amber-400 rounded-full transition-all duration-500"
                  style={{ width: `${Math.round(prog.ratio * 100)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-black text-slate-700">
              <div>
                <div className="flex justify-between mb-1">
                  <span>🍓 Tokluk</span>
                  <span>%{activePet.hunger}</span>
                </div>
                <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full transition-all" style={{ width: `${activePet.hunger}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>💕 Mutluluk</span>
                  <span>%{activePet.happiness}</span>
                </div>
                <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-pink-400 rounded-full transition-all" style={{ width: `${activePet.happiness}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Daily "Büyüt Beni!" Feeding Quest Card */}
        <button
          type="button"
          onClick={() => { playClick(); nav('/pet-quest'); }}
          className={`kid-card w-full p-4 md:p-5 text-left transition hover:scale-[1.01] cursor-pointer flex flex-col sm:flex-row items-center justify-between gap-4 border-2 ${
            feedQuestDoneToday
              ? 'bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 border-emerald-300'
              : 'bg-gradient-to-r from-rose-100 via-amber-100 to-pink-100 border-rose-300 shadow-md'
          }`}
        >
          <div className="flex items-center gap-3.5 w-full sm:w-auto">
            <div className={`text-4xl shrink-0 ${feedQuestDoneToday ? '' : 'animate-bounce'}`}>
              {feedQuestDoneToday ? '😋' : '🍓'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-black text-slate-800 text-base md:text-lg">
                  {feedQuestDoneToday
                    ? 'Bugünkü Mama Görevi Tamam! ✓'
                    : `Büyüt Beni! Karnım Acıktııı!`}
                </span>
                {!feedQuestDoneToday && (
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-[11px] font-black">
                    +55 XP • %100 Tokluk
                  </span>
                )}
              </div>
              <div className="text-xs md:text-sm font-bold text-slate-600 mt-0.5">
                {feedQuestDoneToday
                  ? 'İstersen 4 soruluk ekstra Matematik & Türkçe mamasıyla biraz daha büyütebilirsin!'
                  : (profileState.mistakeCount ?? 0) > 0
                    ? `Eski hatalarından ve Matematik + Türkçe sorularından oluşan 4 mini soruyla ${activePet.name} doysun ve büyüsün!`
                    : `4 eğlenceli Matematik ve Türkçe sorusuyla ${activePet.name} için sihirli mama hazırla!`}
              </div>
            </div>
          </div>
          <span
            className={`kid-btn px-5 py-2.5 text-sm font-black shrink-0 ${
              feedQuestDoneToday
                ? 'bg-emerald-500 text-white shadow-[0_3px_0_#047857]'
                : 'bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow-[0_4px_0_#be123c]'
            }`}
          >
            {feedQuestDoneToday ? '🍓 Ekstra Besle →' : '🍽️ Besle & Büyüt! →'}
          </span>
        </button>

        {/* Care Actions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            disabled={busy || freeTreatUsed}
            onClick={() => care('free_treat')}
            className={`kid-btn p-3.5 flex flex-col items-center gap-1 text-center ${
              freeTreatUsed
                ? 'bg-slate-100 text-slate-400 cursor-default'
                : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-[0_4px_0_#047857]'
            }`}
          >
            <span className="text-2xl">🍎</span>
            <span className="text-xs font-black">Günlük Mama</span>
            <span className="text-[11px] font-bold">{freeTreatUsed ? 'Bugün Verildi ✓' : 'Ücretsiz • +20 XP'}</span>
          </button>

          <button
            disabled={busy || profile.puan < PET_FEED_COST}
            onClick={() => care('feed')}
            className="kid-btn p-3.5 bg-amber-400 hover:bg-amber-500 disabled:opacity-45 text-amber-950 shadow-[0_4px_0_#d97706] flex flex-col items-center gap-1 text-center"
          >
            <span className="text-2xl">🍓</span>
            <span className="text-xs font-black">Yıldız Çileği</span>
            <span className="text-[11px] font-bold">{PET_FEED_COST} 🪙 • +30 XP</span>
          </button>

          <button
            disabled={busy}
            onClick={() => care('cuddle')}
            className="kid-btn p-3.5 bg-pink-500 hover:bg-pink-600 text-white shadow-[0_4px_0_#be185d] flex flex-col items-center gap-1 text-center"
          >
            <span className="text-2xl">🤗</span>
            <span className="text-xs font-black">Sev &amp; Konuş</span>
            <span className="text-[11px] font-bold">+6 XP (Günde 3x)</span>
          </button>

          <button
            disabled={busy}
            onClick={() => care('play')}
            className="kid-btn p-3.5 bg-sky-500 hover:bg-sky-600 text-white shadow-[0_4px_0_#0369a1] flex flex-col items-center gap-1 text-center"
          >
            <span className="text-2xl">🎾</span>
            <span className="text-xs font-black">Oyun Oyna</span>
            <span className="text-[11px] font-bold">{playedToday ? 'Zıp Zıp Eğlence!' : 'Günde 1x • +15 XP'}</span>
          </button>
        </div>

        {/* How Pet Grows Info + Direct Action Links */}
        <div className="kid-card p-4 bg-gradient-to-r from-violet-50 via-white to-amber-50 text-xs font-bold text-slate-700 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-black text-violet-800">🚀 Dostunu Büyüt:</span>
            <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200">📝 Sınav (+15..60 XP)</span>
            <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200">⭐ Alışkanlık (+25 XP)</span>
            <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200">✍️ Bilmece (+10..28 XP)</span>
          </div>
          <button
            onClick={() => { playClick(); nav('/riddles'); }}
            className="kid-btn px-3.5 py-1.5 bg-fuchsia-600 hover:bg-fuchsia-700 text-white text-xs shadow-[0_3px_0_#a21caf]"
          >
            🧩 Bilmece Çöz &amp; Besle →
          </button>
        </div>

        {/* 5-Stage Evolution Ladder */}
        <div className="kid-card p-5 space-y-3 bg-white">
          <div className="font-black text-slate-800 text-base">🦋 Evrim Yolculuğu (Yumurtadan Efsaneye)</div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {([1, 2, 3, 4, 5] as const).map((st) => {
              const reached = prog.stage >= st;
              const current = prog.stage === st;
              return (
                <div
                  key={st}
                  className={`rounded-2xl p-2.5 flex flex-col items-center text-center border-2 transition ${
                    current
                      ? 'bg-violet-50 border-violet-400 ring-2 ring-violet-300'
                      : reached
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'bg-slate-50 border-slate-200 opacity-55 grayscale'
                  }`}
                >
                  <PetSVG species={activePet.species} stage={st} size={68} animateIdle={current} />
                  <div className="text-[11px] font-black text-slate-800 leading-tight mt-1">
                    {def.stageNames[st - 1]}
                  </div>
                  <div className="text-[10px] font-bold text-slate-500">{PET_STAGE_THRESHOLDS[st - 1]} XP</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Accessories & Habitat */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="kid-card p-4 bg-white space-y-3">
            <div className="font-black text-slate-800 text-sm">👑 Aksesuarlar (Evrimle Açılır)</div>
            <div className="grid grid-cols-3 gap-2">
              {PET_ACCESSORIES.map((acc) => {
                const unlocked = prog.stage >= acc.minStage;
                const equipped = activePet.accessory === acc.id;
                return (
                  <button
                    key={acc.id}
                    disabled={busy || !unlocked}
                    onClick={() => saveCustomization({ accessory: acc.id })}
                    className={`rounded-2xl p-2.5 border-2 text-center transition cursor-pointer ${
                      equipped
                        ? 'bg-pink-100 border-pink-400 text-pink-900'
                        : unlocked
                          ? 'bg-slate-50 hover:bg-sky-50 border-slate-200 text-slate-700'
                          : 'bg-slate-100 border-slate-200 text-slate-400 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="text-xl">{acc.emoji}</div>
                    <div className="text-[11px] font-black leading-tight mt-0.5">{acc.name}</div>
                    {!unlocked && <div className="text-[9px] font-bold">Aşama {acc.minStage}</div>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="kid-card p-4 bg-white space-y-3">
            <div className="font-black text-slate-800 text-sm">🏞️ Yaşam Alanı</div>
            <div className="grid grid-cols-2 gap-2">
              {PET_HABITATS.map((h) => {
                const active = activePet.habitat === h.id;
                return (
                  <button
                    key={h.id}
                    disabled={busy}
                    onClick={() => saveCustomization({ habitat: h.id })}
                    className={`rounded-2xl p-3 border-2 flex items-center gap-2 transition cursor-pointer ${
                      active ? 'border-sky-500 ring-2 ring-sky-200 bg-sky-50' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-2xl">{h.emoji}</span>
                    <span className="text-xs font-black text-slate-800">{h.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Featured Capybara Egg Swap Banner */}
        {activePet.species !== 'capybara' && !petCollection?.pets?.capybara && (
          <div className="kid-card p-4 bg-gradient-to-r from-amber-100 via-orange-50 to-lime-100 border-2 border-orange-300 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="shrink-0 bg-white/85 rounded-2xl p-1 border border-orange-200 shadow-sm">
                <PetSVG species="capybara" stage={prog.stage} size={64} animateIdle />
              </div>
              <div>
                <div className="font-black text-slate-800 text-sm md:text-base flex items-center gap-1.5">
                  <span>🍊 Yeni Yumurta: Kapibara!</span>
                  <span className="px-2 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-black">YENİ</span>
                </div>
                <div className="text-xs font-bold text-slate-600">
                  Mevcut XP ve aşaman korunarak yumurtanı ücretsiz <strong>Kapibara</strong> yapabilirsin!
                </div>
              </div>
            </div>
            <button
              disabled={busy}
              onClick={() => swapEgg('capybara')}
              className="kid-btn px-4 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-black shadow-[0_3px_0_#c2410c] shrink-0"
            >
              🍊 Yumurtamı Kapibara Yap!
            </button>
          </div>
        )}

        {/* All Eggs Collection */}
        <div className="kid-card p-5 bg-white space-y-3">
          <div className="flex items-center justify-between">
            <div className="font-black text-slate-800 text-base">🥚 Yumurta Koleksiyonum</div>
            <span className="text-xs font-bold text-slate-500">
              {Object.keys(petCollection?.pets ?? {}).length} / {PET_SPECIES.length} dost
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {PET_SPECIES.map((sp) => {
              const owned = petCollection?.pets?.[sp.id];
              const isCurrent = activePet.species === sp.id;
              const cost = adoptCostFor(petCollection) || PET_EXTRA_EGG_COST;
              const spStage = owned ? petProgress(owned.xp).stage : 1;
              return (
                <div
                  key={sp.id}
                  className={`rounded-2xl p-3 border-2 flex flex-col items-center text-center gap-2 ${
                    isCurrent
                      ? 'bg-amber-50 border-amber-400'
                      : owned
                        ? 'bg-emerald-50/70 border-emerald-200'
                        : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <PetSVG species={sp.id} stage={spStage} size={78} animateIdle={isCurrent} />
                  <div className="text-xs font-black text-slate-800">{owned ? owned.name : sp.name}</div>
                  {owned ? (
                    <button
                      disabled={busy || isCurrent}
                      onClick={() => selectSpecies(sp.id)}
                      className={`kid-btn w-full py-1.5 text-xs ${
                        isCurrent ? 'bg-amber-400 text-amber-950' : 'bg-sky-500 text-white'
                      }`}
                    >
                      {isCurrent ? '✓ Yanında' : `Seç (Sv.${spStage})`}
                    </button>
                  ) : (
                    <div className="w-full space-y-1.5">
                      <button
                        disabled={busy || profile.puan < cost}
                        onClick={() => adopt(sp.id)}
                        className="kid-btn w-full py-1.5 bg-violet-600 disabled:opacity-45 text-white text-[11px]"
                      >
                        Sahiplen ({cost} 🪙)
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => swapEgg(sp.id)}
                        className="kid-btn w-full py-1 bg-orange-100 hover:bg-orange-200 text-orange-900 border border-orange-300 text-[10px]"
                        title="Mevcut yumurtanı XP korunarak bu türle değiştir"
                      >
                        🔄 Bununla Değiştir
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Celebratory Evolution Modal */}
      {evolutionModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            className="kid-card bg-gradient-to-b from-amber-50 via-white to-pink-50 max-w-md w-full p-6 text-center space-y-4 border-4 border-amber-300 shadow-2xl"
          >
            <div className="text-4xl">🌟🎉🌟</div>
            <h2 className="text-2xl font-black text-violet-900">
              {evolutionModal.newStage === 2 ? 'Yumurtan Çatlamaya Başladı!' : evolutionModal.newStage === 3 ? 'Yumurtadan Çıktı!' : 'Muhteşem Evrim!'}
            </h2>
            <p className="text-sm font-bold text-slate-600">
              <strong>{evolutionModal.petName}</strong> artık <strong>{evolutionModal.stageName}</strong> (Aşama {evolutionModal.newStage}/5) oldu!
            </p>
            <div className="flex items-center justify-center gap-3 py-2">
              <div className="opacity-65 scale-90">
                <PetSVG species={evolutionModal.species} stage={evolutionModal.prevStage} size={88} animateIdle={false} />
              </div>
              <span className="text-2xl font-black text-amber-500">➜</span>
              <div>
                <PetSVG species={evolutionModal.species} stage={evolutionModal.newStage} size={136} bounceKey={1} />
              </div>
            </div>
            <button
              onClick={() => setEvolutionModal(null)}
              className="kid-btn w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-lg shadow-[0_4px_0_#047857]"
            >
              Harika! Devam Et 🚀
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
