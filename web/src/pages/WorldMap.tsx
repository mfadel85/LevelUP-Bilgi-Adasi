import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getActivePet, getPetMood, getSpeciesDef, isPetHungryToday, petProgress } from '../../../shared/pets.ts';
import { karmaId, subjectsForGrade } from '../../../shared/skills.ts';
import { getStickerTheme, STICKERS } from '../../../shared/stickers.ts';
import { Mascot } from '../components/Mascot.tsx';
import { PetSVG } from '../components/PetSVG.tsx';
import { TopBar } from '../components/TopBar.tsx';
import { api, mediaUrl } from '../lib/api.ts';
import { playCheer, playClick } from '../lib/audio.ts';
import { t } from '../lib/i18n.ts';
import { useAppStore } from '../store/useAppStore.ts';

export function WorldMap() {
  const nav = useNavigate();
  const { bootstrap, profileState, lang, setProfileState, init } = useAppStore();
  const [habitToast, setHabitToast] = useState<string | null>(null);
  const [busyHabit, setBusyHabit] = useState<string | null>(null);
  const [petBounce, setPetBounce] = useState(0);
  const [petBubble, setPetBubble] = useState<string | null>(null);
  const profile = profileState?.profile;

  if (!profile || !bootstrap) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <button onClick={() => nav('/')} className="kid-btn px-6 py-3 bg-sky-500 text-white">Girişe Dön</button>
      </div>
    );
  }

  const activeSubjects = subjectsForGrade(profile.grade);
  const allSubjects = bootstrap.subjects;
  const mistakeCount = profileState.mistakeCount;
  const today = new Date().toISOString().slice(0, 10);
  const dailyDone = profile.dailyCompletedDate === today;
  const fg = bootstrap.familyGoal ?? { title: 'Aile Hedefi', emoji: '🎯', target: 500, current: 0 };
  const fgPct = fg ? Math.min(100, Math.round((fg.current / fg.target) * 100)) : 0;
  const placeTheme = getStickerTheme(profile.settings.placeThemeSticker);
  const placedStickerDefs = (profile.settings.placedStickers ?? [])
    .map((id) => STICKERS.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const petCollection = profile.settings.pet;
  const activePet = getActivePet(petCollection);
  const petProg = activePet ? petProgress(activePet.xp) : null;
  const petDef = activePet ? getSpeciesDef(activePet.species) : null;
  const freeTreatReady = Boolean(activePet && petCollection?.lastFreeTreatDate !== today);
  const feedQuestReady = Boolean(activePet && petCollection?.lastDailyFeedQuestDate !== today);
  const petHungry = isPetHungryToday(petCollection, today);

  async function quickPetCuddle() {
    if (!profile || !activePet) return;
    try {
      const res = await api.carePet(profile.id, 'cuddle');
      setProfileState(res.state);
      setPetBounce((b) => b + 1);
      playCheer();
      setPetBubble(res.message);
      setTimeout(() => setPetBubble(null), 3000);
    } catch {
      // ignore
    }
  }

  function startDaily() {
    playClick();
    nav('/exam', {
      state: { topicId: karmaId('math', profile!.grade), subject: 'math', count: 5, timed: false, isDaily: true },
    });
  }

  async function completeHabit(habitId: string, title: string, target = 1) {
    if (!profile || busyHabit) return;
    setBusyHabit(habitId);
    try {
      const res = await api.completeHabit(profile.id, habitId);
      setProfileState(res.state);
      await init();
      playCheer();
      confetti({ particleCount: 45, spread: 60, origin: { y: 0.7 } });
      const newCount = res.state.habitProgressToday?.[habitId] ?? 1;
      const progressLabel = target > 1 ? ` (${newCount}/${target})` : '';
      const petPart = res.awardedPetXp ? ` • +${res.awardedPetXp} 🐾` : '';
      setHabitToast(`${title}${progressLabel} +${res.awardedStars ?? res.awardedPuan} ⭐${petPart}`);
      setTimeout(() => setHabitToast(null), 2800);
    } finally {
      setBusyHabit(null);
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col bg-cover bg-center relative overflow-hidden"
      style={{
        backgroundImage: `${
          placeTheme
            ? placeTheme.bgGradient
            : 'linear-gradient(180deg, rgba(255,255,255,0.35) 0%, rgba(240,249,255,0.65) 100%)'
        }, url(${mediaUrl('seed/map/bg.jpg')})`,
      }}
    >
      <TopBar />

      {placeTheme && (
        <div className="pointer-events-none select-none absolute inset-x-0 top-16 flex justify-between px-6 opacity-35 text-4xl">
          <span>{placeTheme.decorEmojis[0]} {placeTheme.decorEmojis[1]}</span>
          <span>{placeTheme.decorEmojis[2]} {placeTheme.decorEmojis[0]}</span>
        </div>
      )}

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 flex flex-col gap-6 relative z-10">
        {(placeTheme || placedStickerDefs.length > 0) && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            {placeTheme && (
              <button
                onClick={() => { playClick(); nav('/album'); }}
                className={`px-3.5 py-1.5 rounded-full border text-xs font-black flex items-center gap-1.5 shadow-sm ${placeTheme.bannerBg}`}
              >
                <span>{placeTheme.decorEmojis.join(' ')}</span>
                <span>{placeTheme.title}</span>
              </button>
            )}
            {placedStickerDefs.length > 0 && (
              <div className="flex items-center gap-1.5 bg-white/85 backdrop-blur-sm px-3 py-1 rounded-full border border-white shadow-sm">
                {placedStickerDefs.map((st) => (
                  <span key={st.id} title={st.name} className="text-xl leading-none">
                    {st.emoji}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Mascot
            pose="happy"
            message={`Merhaba ${profile.name}! Bugün hangi adaya gidiyoruz?`}
            size={84}
          />
          {mistakeCount > 0 && (
            <button
              onClick={() => { playClick(); nav('/mistakes'); }}
              className="kid-btn px-4 py-3 bg-rose-500 hover:bg-rose-600 text-white shadow-[0_5px_0_#be123c] flex items-center gap-2"
            >
              <span>🎯</span>
              <span>Hata Avı ({mistakeCount})</span>
            </button>
          )}
        </div>

        {/* Pet Companion Showcase */}
        {activePet && petProg && petDef ? (
          <div className="kid-card p-4 bg-gradient-to-r from-violet-100/95 via-pink-50/95 to-amber-100/95 border-violet-300 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={quickPetCuddle}
                className="cursor-pointer shrink-0 rounded-2xl bg-white/80 p-1 border-2 border-white shadow-sm"
                title="Sevmek için tıkla!"
              >
                <PetSVG
                  species={activePet.species}
                  stage={petProg.stage}
                  accessory={activePet.accessory}
                  mood={getPetMood(activePet, petCollection, today)}
                  size={84}
                  bounceKey={petBounce}
                />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-black text-slate-800 text-base">{activePet.name}</span>
                  <span className="px-2 py-0.5 rounded-full bg-white text-violet-800 text-[11px] font-black">
                    Sv.{petProg.stage} • {petDef.stageNames[petProg.stage - 1]}
                  </span>
                  {feedQuestReady && (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black animate-pulse">
                      🍓 Karnım Acıktı! Beni Besle!
                    </span>
                  )}
                  {!feedQuestReady && freeTreatReady && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-black animate-pulse">
                      🍎 Bedava Mama Hazır!
                    </span>
                  )}
                </div>
                <div className="text-xs font-bold text-slate-600 mt-0.5">
                  {petBubble ??
                    (petHungry
                      ? mistakeCount > 0
                        ? 'Karnım gurulduyor! 🍓 Eski hatalarımız + Matematik/Türkçe ile beni büyütür müsün?'
                        : 'Karnım acıktııı! 🍓 4 mini Matematik & Türkçe sorusuyla beni besler misin?'
                      : petProg.isMax
                        ? '🏆 Efsane aşamaya ulaştı!'
                        : `Sonraki evrime ${petProg.remaining} XP kaldı`)}
                </div>
                <div className="w-full max-w-xs h-2.5 bg-white/80 rounded-full overflow-hidden mt-1.5 border border-violet-200">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 via-pink-500 to-amber-400 rounded-full transition-all"
                    style={{ width: `${Math.round(petProg.ratio * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
              <button
                onClick={() => { playClick(); nav('/pet-quest'); }}
                className={`kid-btn px-4 py-2.5 text-xs font-black ${
                  feedQuestReady
                    ? 'bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white shadow-[0_3px_0_#be123c]'
                    : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-[0_3px_0_#047857]'
                }`}
              >
                {feedQuestReady ? '🍓 Büyüt Beni!' : '🍓 Ekstra Besle'}
              </button>
              <button
                onClick={() => { playClick(); nav('/pet'); }}
                className="kid-btn px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-xs shadow-[0_3px_0_#5b21b6]"
              >
                🐾 Dostum Odası →
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => { playClick(); nav('/pet'); }}
            className="kid-card p-4 bg-gradient-to-r from-amber-100 via-pink-100 to-violet-100 border-amber-300 hover:scale-[1.01] transition cursor-pointer flex items-center justify-between gap-4 text-left"
          >
            <div className="flex items-center gap-3">
              <span className="text-4xl animate-bounce">🥚</span>
              <div>
                <div className="font-black text-slate-800 text-base md:text-lg">
                  Sihirli Yumurtanı Seç! (Bilgi Dostum)
                </div>
                <div className="text-xs font-bold text-slate-600">
                  Baykuş, Tilki, Ejderha, Tavşan veya Kapibara yumurtanı seç — seninle birlikte büyüyüp evrimleşsin!
                </div>
              </div>
            </div>
            <span className="kid-btn px-4 py-2 bg-violet-600 text-white text-xs shadow-[0_3px_0_#5b21b6] shrink-0">
              Seç! ✨
            </span>
          </button>
        )}

        {/* Daily Challenge & Family Goal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            disabled={dailyDone}
            onClick={startDaily}
            className={`kid-card p-4 flex items-center justify-between gap-4 text-left transition ${
              dailyDone
                ? 'bg-emerald-50/90 border-emerald-200 cursor-default'
                : 'bg-gradient-to-r from-amber-100 to-orange-100 border-amber-300 hover:scale-[1.01] cursor-pointer'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-4xl">{dailyDone ? '✅' : '🌟'}</span>
              <div>
                <div className="font-black text-slate-800">{t(lang, 'dailyTitle')}</div>
                <div className="text-xs font-bold text-slate-600">
                  {dailyDone ? t(lang, 'dailyDone') : t(lang, 'dailyDesc')}
                </div>
              </div>
            </div>
            {!dailyDone && <span className="kid-btn px-3.5 py-2 bg-amber-400 text-amber-950 text-xs">Başla!</span>}
          </button>

          {fg && (
            <div className="kid-card p-4 space-y-2">
              <div className="flex items-center justify-between text-sm font-black text-slate-800">
                <span>{fg.emoji} {t(lang, 'familyGoal')}: {fg.title}</span>
                <span className="text-sky-700">{fg.current} / {fg.target} 🪙</span>
              </div>
              <div className="h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-sky-500 rounded-full transition-all"
                  style={{ width: `${fgPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Islands Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 my-2">
          {allSubjects.map((subj, idx) => {
            const enabled = activeSubjects.some((s) => s.id === subj.id);
            const isBilsem = subj.id === 'bilsem';
            return (
              <motion.button
                key={subj.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
                whileHover={enabled ? { y: -6, scale: 1.02 } : undefined}
                whileTap={enabled ? { scale: 0.98 } : undefined}
                disabled={!enabled}
                onClick={() => { playClick(); nav(`/island/${subj.id}`); }}
                className={`kid-card p-4 flex flex-col items-center text-center gap-3 relative overflow-hidden ${
                  enabled ? 'cursor-pointer hover:border-sky-300' : 'opacity-70 cursor-not-allowed grayscale-[30%]'
                }`}
              >
                <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-gradient-to-br from-rose-100 via-amber-50 to-sky-100 border-2 border-white shadow-inner flex items-center justify-center">
                  {subj.image ? (
                    <img src={mediaUrl(subj.image)} alt={subj.place} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-1 select-none">
                      <span className="text-6xl">{subj.emoji}</span>
                      <span className="text-2xl">🧲 🥗</span>
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-xl font-black text-slate-800">{subj.place}</div>
                  <div className="text-sm font-bold text-slate-500">{subj.name}</div>
                </div>
                {isBilsem && (
                  <span className="px-3 py-1 rounded-full bg-violet-100 text-violet-800 text-xs font-black">
                    🧩 Zeka Oyunları!
                  </span>
                )}
                {!isBilsem && !enabled && (
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-xs font-black">
                    {profile.grade}. sınıf için kapalı
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Daily Habits */}
        {bootstrap.habits?.length > 0 && (
          <div className="kid-card p-4 space-y-3 bg-gradient-to-r from-teal-50/95 via-white to-amber-50/95">
            <div className="flex items-center justify-between">
              <div className="font-black text-slate-800 text-sm md:text-base flex items-center gap-2">
                <span>✨</span>
                <span>{lang === 'en' ? 'My Daily Habits' : 'Günlük Alışkanlıklarım'}</span>
              </div>
              {habitToast ? (
                <span className="text-xs font-black px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 animate-bounce">
                  {habitToast}
                </span>
              ) : (
                <span className="text-xs font-bold text-slate-500">
                  {profileState.completedHabitsToday?.length ?? 0} / {bootstrap.habits.length}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {bootstrap.habits.map((h) => {
                const target = h.dailyTarget ?? 1;
                const count = profileState.habitProgressToday?.[h.id] ?? (profileState.completedHabitsToday?.includes(h.id) ? target : 0);
                const done = count >= target;
                return (
                  <motion.button
                    key={h.id}
                    whileTap={!done ? { scale: 0.96 } : undefined}
                    disabled={done || busyHabit === h.id}
                    onClick={() => completeHabit(h.id, h.title, target)}
                    className={`rounded-2xl px-4 py-3 border-2 flex items-center justify-between gap-2 transition text-left ${
                      done
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800 cursor-default'
                        : 'bg-white hover:bg-amber-50 border-amber-200 shadow-[0_4px_0_#fde68a] cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-2xl shrink-0">{h.emoji}</span>
                      <div className="min-w-0">
                        <div className="font-black text-sm truncate">{h.title}</div>
                        {target > 1 && (
                          <div className="text-xs font-bold text-slate-500">
                            {count} / {target}
                          </div>
                        )}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 text-xs font-black px-2.5 py-1 rounded-full ${
                        done ? 'bg-emerald-200 text-emerald-900' : 'bg-violet-100 text-violet-900'
                      }`}
                    >
                      {done ? '✓' : `+${h.puan} ⭐`}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom Dock */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            onClick={() => { playClick(); nav('/riddles'); }}
            className="kid-card p-4 bg-gradient-to-r from-fuchsia-100 via-pink-50 to-amber-100 border-fuchsia-300 hover:scale-[1.01] transition cursor-pointer flex items-center justify-between gap-4 text-left sm:col-span-2"
          >
            <div className="flex items-center gap-3">
              <span className="text-4xl">🤔</span>
              <div>
                <div className="font-black text-slate-800 text-base md:text-lg">
                  Bilmeceler Köşesi (7 Yaş &amp; 10 Yaş)
                </div>
                <div className="text-xs font-bold text-slate-600">
                  Zorlayıcı ve eğlenceli bilmeceleri çöz, altın kazan!
                </div>
              </div>
            </div>
            <span className="kid-btn px-4 py-2 bg-fuchsia-500 text-white text-xs shadow-[0_3px_0_#a21caf] shrink-0">
              Çöz! 🧩
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-auto pt-2">
          <button
            onClick={() => { playClick(); nav('/books'); }}
            className="kid-btn p-4 bg-orange-500 hover:bg-orange-600 text-white shadow-[0_5px_0_#c2410c] flex flex-col items-center gap-1"
          >
            <span className="text-2xl">📚</span>
            <span className="text-sm font-black">Kitaplığım ({profileState.books?.length ?? 0})</span>
          </button>
          <button
            onClick={() => { playClick(); nav('/avatar'); }}
            className="kid-btn p-4 bg-pink-500 hover:bg-pink-600 text-white shadow-[0_5px_0_#be185d] flex flex-col items-center gap-1"
          >
            <span className="text-2xl">🛍️</span>
            <span className="text-sm font-black">{t(lang, 'shop')}</span>
          </button>
          <button
            onClick={() => { playClick(); nav('/album'); }}
            className="kid-btn p-4 bg-violet-500 hover:bg-violet-600 text-white shadow-[0_5px_0_#5b21b6] flex flex-col items-center gap-1"
          >
            <span className="text-2xl">📒</span>
            <span className="text-sm font-black">{t(lang, 'album')} ({profileState.ownedStickers.length})</span>
          </button>
          <button
            onClick={() => { playClick(); nav('/badges'); }}
            className="kid-btn p-4 bg-amber-400 hover:bg-amber-500 text-amber-950 shadow-[0_5px_0_#d97706] flex flex-col items-center gap-1"
          >
            <span className="text-2xl">🏅</span>
            <span className="text-sm font-black">{t(lang, 'badges')} ({profileState.earnedBadges.length})</span>
          </button>
          <button
            onClick={() => { playClick(); nav('/prizes'); }}
            className="kid-btn p-4 bg-emerald-500 hover:bg-emerald-600 text-white shadow-[0_5px_0_#047857] flex flex-col items-center gap-1"
          >
            <span className="text-2xl">🎁</span>
            <span className="text-sm font-black">{t(lang, 'prizes')}</span>
          </button>
          <button
            onClick={() => { playClick(); nav('/history'); }}
            className="kid-btn p-4 bg-sky-500 hover:bg-sky-600 text-white shadow-[0_5px_0_#0369a1] flex flex-col items-center gap-1"
          >
            <span className="text-2xl">📊</span>
            <span className="text-sm font-black">{t(lang, 'history')}</span>
          </button>
        </div>

        <footer className="pt-2 pb-4 text-center text-xs font-bold text-slate-600/90 flex flex-wrap items-center justify-center gap-2">
          <span>🐾 PatiBilge.com</span>
          <span>•</span>
          <button
            type="button"
            onClick={() => { playClick(); nav('/kvkk'); }}
            className="underline hover:text-slate-900 cursor-pointer"
          >
            🔒 KVKK &amp; Çocuk Gizliliği
          </button>
        </footer>
      </main>
    </div>
  );
}
