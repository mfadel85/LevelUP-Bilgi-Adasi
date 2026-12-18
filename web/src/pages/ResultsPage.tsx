import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { STICKERS } from '../../../shared/stickers.ts';
import type { ExamReward, SubjectId } from '../../../shared/types.ts';
import { Mascot } from '../components/Mascot.tsx';
import { TopBar } from '../components/TopBar.tsx';
import { playCheer, playClick, playLevelUp } from '../lib/audio.ts';

interface ResultsState {
  reward: ExamReward;
  topicId: string;
  subject: SubjectId;
}

export function ResultsPage() {
  const nav = useNavigate();
  const loc = useLocation();
  const state = loc.state as ResultsState | null;

  useEffect(() => {
    if (!state) return;
    const { reward } = state;
    if (reward.levelAfter > reward.levelBefore) playLevelUp();
    else playCheer();
    confetti({ particleCount: reward.stars >= 3 ? 110 : 60, spread: 80, origin: { y: 0.6 } });
  }, [state]);

  if (!state) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <button onClick={() => nav('/map')} className="kid-btn px-6 py-3 bg-sky-500 text-white">Haritaya Dön</button>
      </div>
    );
  }

  const { reward } = state;
  const leveledUp = reward.levelAfter > reward.levelBefore;

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-pink-50 to-sky-100 flex flex-col">
      <TopBar backTo="/map" title="Sınav Sonucu" />

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6 space-y-5">
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="kid-card p-6 md:p-8 text-center space-y-5"
        >
          <div className="text-5xl md:text-6xl tracking-widest">
            {'⭐'.repeat(reward.stars)}{'☆'.repeat(3 - reward.stars)}
          </div>

          <div className="flex justify-center">
            <Mascot
              pose={reward.stars >= 2 ? 'cheer' : 'encourage'}
              message={
                reward.stars === 3
                  ? 'Muhteşem bir performans! Gurur duydum!'
                  : reward.stars === 2
                    ? 'Çok güzel! Biraz daha pratikle 3 yıldız senin!'
                    : 'Harika çaba! Her soru seni güçlendiriyor!'
              }
              size={92}
            />
          </div>

          {leveledUp && (
            <div className="rounded-2xl bg-gradient-to-r from-amber-300 to-pink-300 p-4 font-black text-xl text-slate-900 shadow-sm">
              🎉 SEVİYE ATLADIN! Seviye {reward.levelBefore} → Seviye {reward.levelAfter}!
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-emerald-50 p-3 border border-emerald-200">
              <div className="text-2xl font-black text-emerald-700">{reward.correct}</div>
              <div className="text-xs font-bold text-emerald-600">Doğru</div>
            </div>
            <div className="rounded-2xl bg-amber-50 p-3 border border-amber-200">
              <div className="text-2xl font-black text-amber-700">{reward.almost}</div>
              <div className="text-xs font-bold text-amber-600">Neredeyse</div>
            </div>
            <div className="rounded-2xl bg-rose-50 p-3 border border-rose-200">
              <div className="text-2xl font-black text-rose-700">{reward.wrong}</div>
              <div className="text-xs font-bold text-rose-600">Yanlış</div>
            </div>
          </div>

          {/* Puan Breakdown */}
          <div className="rounded-2xl bg-amber-50/80 border-2 border-amber-200 p-4 text-left space-y-1.5">
            {reward.breakdown.map((b, i) => (
              <div key={i} className="flex justify-between text-sm font-bold text-slate-700">
                <span>{b.label}</span>
                <span className="text-amber-800 font-black">+{b.puan} 🪙</span>
              </div>
            ))}
            <div className="border-t border-amber-200 pt-2 flex justify-between text-lg font-black text-amber-900">
              <span>Toplam Kazanılan</span>
              <span>+{reward.puanEarned} 🪙</span>
            </div>
          </div>

          {/* New Badges */}
          {reward.newBadges.length > 0 && (
            <div className="space-y-2">
              <div className="font-black text-slate-700">🏅 Yeni Rozetler Kazandın!</div>
              <div className="flex flex-wrap justify-center gap-2">
                {reward.newBadges.map((b) => (
                  <div key={b.id} className="px-4 py-2 rounded-2xl bg-violet-100 border-2 border-violet-300 font-bold text-sm flex items-center gap-2">
                    <span className="text-2xl">{b.emoji}</span>
                    <span>{b.name} (+{b.bonus} 🪙)</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New Stickers */}
          {reward.newStickers && reward.newStickers.length > 0 && (
            <div className="space-y-2">
              <div className="font-black text-slate-700">✨ Çıkartma Paketi Açıldı!</div>
              <div className="flex flex-wrap justify-center gap-3">
                {reward.newStickers.map((ns) => {
                  const st = STICKERS.find((s) => s.id === ns.id);
                  if (!st) return null;
                  return (
                    <div key={ns.id} className="px-4 py-2 rounded-2xl bg-pink-50 border-2 border-pink-200 font-bold text-sm flex items-center gap-2">
                      <span className="text-3xl">{st.emoji}</span>
                      <span>{st.name}{ns.count > 1 ? ` ×${ns.count}` : ''}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <button
              onClick={() => { playClick(); nav(`/island/${state.subject}`); }}
              className="kid-btn py-3.5 bg-sky-500 text-white shadow-[0_4px_0_#0369a1]"
            >
              Tekrar Oyna 🔁
            </button>
            <button
              onClick={() => { playClick(); nav('/avatar'); }}
              className="kid-btn py-3.5 bg-pink-500 text-white shadow-[0_4px_0_#be185d]"
            >
              Mağaza 🛍️
            </button>
            <button
              onClick={() => { playClick(); nav('/map'); }}
              className="kid-btn py-3.5 bg-emerald-500 text-white shadow-[0_4px_0_#047857]"
            >
              Harita 🗺️
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
