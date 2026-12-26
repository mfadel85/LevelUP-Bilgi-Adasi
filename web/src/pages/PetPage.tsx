import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  adoptCostFor,
  getActivePet,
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

export function PetPage() {
  const nav = useNavigate();
  const { profileState, setProfileState, init } = useAppStore();
  const profile = profileState?.profile;

  const [busy, setBusy] = useState(false);
  const [bounceKey, setBounceKey] = useState(0);
  const [speech, setSpeech] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');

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
  const pendingXp = profile.settings.pendingPetXp ?? 0;

  async function adopt(species: PetSpecies) {
    if (!profile || busy) return;
    playClick();
    setBusy(true);
    setError(null);
    try {
      const res = await api.adoptPet(profile.id, species);
      setProfileState(res.state);
      await init();
      playCheer();
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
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

  async function care(action: 'free_treat' | 'feed' | 'cuddle' | 'play') {
    if (!profile || busy || !activePet) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api.carePet(profile.id, action);
      setProfileState(res.state);
      await init();
      setBounceKey((k) => k + 1);
      setSpeech(res.message);
      if (res.evolved) {
        playLevelUp();
        confetti({ particleCount: 110, spread: 95, origin: { y: 0.55 } });
        setSpeech(`🌟 EVRİM GEÇİRDİ! ${activePet.name} artık ${res.newStage}. aşamada! 🎉`);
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
              Yumurtan seninle birlikte büyüyecek! Sınav çözerek, alışkanlıklarını tamamlayarak, kitap okuyarak ve bilmeceler çözerek ona XP kazandır ve nasıl evrimleştiğini izle!
            </p>
            {pendingXp > 0 && (
              <div className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                🎁 Şimdiye kadar biriktirdiğin +{pendingXp} XP ilk yumurtana hemen eklenecek!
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
                <PetSVG species={sp.id} stage={1} size={150} />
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
  const hab = PET_HABITATS.find((h) => h.id === activePet.habitat) ?? PET_HABITATS[0];
  const stageName = def.stageNames[prog.stage - 1];
  const isSpace = hab.id === 'space';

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
          <div className="pointer-events-none select-none flex justify-between text-2xl opacity-70">
            <span>{isSpace ? '⭐ ✨' : '☁️ 🦋'}</span>
            <span>{isSpace ? '🪐 🌟' : '✨ 🌸'}</span>
          </div>

          {/* Header name + stage */}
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
                    className="px-2 py-0.5 rounded-lg bg-white/80 hover:bg-white text-xs font-black text-slate-700 cursor-pointer"
                    title="Adını değiştir"
                  >
                    ✏️
                  </button>
                </>
              )}
            </div>

            <span className="px-3.5 py-1 rounded-full bg-white/90 text-violet-800 font-black text-xs shadow-sm">
              Aşama {prog.stage}/5 • {stageName}
            </span>
          </div>

          {/* Speech Bubble + Interactive Pet */}
          <div className="flex flex-col items-center py-3">
            <div className="min-h-10 flex items-center justify-center mb-1">
              <div className="px-4 py-1.5 rounded-2xl bg-white/95 border-2 border-amber-200 shadow-sm text-xs md:text-sm font-black text-slate-700 text-center max-w-md">
                {speech ?? def.quotes[prog.stage % def.quotes.length]}
              </div>
            </div>

            <button
              type="button"
              onClick={() => care('cuddle')}
              disabled={busy}
              className="cursor-pointer focus:outline-none group"
              title="Dostunu sevmek için tıkla!"
            >
              <PetSVG
                species={activePet.species}
                stage={prog.stage}
                accessory={activePet.accessory}
                size={210}
                bounceKey={bounceKey}
              />
            </button>
            <div className={`text-[11px] font-black opacity-80 -mt-2 ${isSpace ? 'text-amber-200' : 'text-slate-700'}`}>
              Dokunarak sev! 💕
            </div>
          </div>

          {/* Bars: XP to Evolution + Hunger + Happiness */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 space-y-3 shadow-sm">
            <div>
              <div className="flex justify-between text-xs font-black text-slate-700 mb-1">
                <span>✨ Evrim İlerlemesi ({activePet.xp} XP)</span>
                <span>{prog.isMax ? '🏆 Maksimum Efsane Aşama!' : `Sonraki aşamaya ${prog.remaining} XP`}</span>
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
            <span className="text-[11px] font-bold">{playedToday ? 'Eğlence!' : 'Günde 1x • +15 XP'}</span>
          </button>
        </div>

        {/* How Pet Grows Info */}
        <div className="kid-card p-4 bg-gradient-to-r from-violet-50 via-white to-amber-50 text-xs font-bold text-slate-600 flex flex-wrap items-center justify-center gap-3">
          <span className="font-black text-violet-800">🚀 Dostun Nasıl Büyür?</span>
          <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200">📝 Sınav Çöz (+15..60 XP)</span>
          <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200">⭐ Alışkanlık Tamamla (+25 XP)</span>
          <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200">🧩 Bilmece Çöz (+10..14 XP)</span>
          <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200">📚 Kitap Oku (+5..30 XP)</span>
        </div>

        {/* 5-Stage Evolution Ladder */}
        <div className="kid-card p-5 space-y-3 bg-white">
          <div className="font-black text-slate-800 text-base">🦋 Evrim Yolculuğu</div>
          <div className="grid grid-cols-5 gap-2">
            {([1, 2, 3, 4, 5] as const).map((st) => {
              const reached = prog.stage >= st;
              const current = prog.stage === st;
              return (
                <div
                  key={st}
                  className={`rounded-2xl p-2 flex flex-col items-center text-center border-2 transition ${
                    current
                      ? 'bg-violet-50 border-violet-400 ring-2 ring-violet-300'
                      : reached
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'bg-slate-50 border-slate-200 opacity-55 grayscale'
                  }`}
                >
                  <PetSVG species={activePet.species} stage={st} size={64} animateIdle={current} />
                  <div className="text-[10px] font-black text-slate-800 leading-tight mt-1">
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
                    {!unlocked && <div className="text-[9px] font-bold">Sv.{acc.minStage}</div>}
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

        {/* All 4 Eggs Collection */}
        <div className="kid-card p-5 bg-white space-y-3">
          <div className="flex items-center justify-between">
            <div className="font-black text-slate-800 text-base">🥚 Yumurta Koleksiyonum</div>
            <span className="text-xs font-bold text-slate-500">
              {Object.keys(petCollection?.pets ?? {}).length} / {PET_SPECIES.length} dost
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
                  <PetSVG species={sp.id} stage={spStage} size={84} animateIdle={isCurrent} />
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
                    <button
                      disabled={busy || profile.puan < cost}
                      onClick={() => adopt(sp.id)}
                      className="kid-btn w-full py-1.5 bg-violet-600 disabled:opacity-45 text-white text-xs"
                    >
                      Sahiplen ({cost} 🪙)
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
