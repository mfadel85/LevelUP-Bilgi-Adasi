import { useNavigate } from 'react-router-dom';
import { TopBar } from '../components/TopBar.tsx';
import { useAppStore } from '../store/useAppStore.ts';

export function BadgesPage() {
  const nav = useNavigate();
  const { bootstrap, profileState } = useAppStore();

  if (!bootstrap || !profileState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <button onClick={() => nav('/')} className="kid-btn px-6 py-3 bg-sky-500 text-white">Girişe Dön</button>
      </div>
    );
  }

  const earned = new Set(profileState.earnedBadges.map((b) => b.badge_id));

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-yellow-50 to-sky-100 flex flex-col">
      <TopBar backTo="/map" title="Rozetler" />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 space-y-4">
        <div className="text-sm font-black text-slate-600">
          Kazanılan: {earned.size} / {bootstrap.badges.length}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {bootstrap.badges.map((b) => {
            const ok = earned.has(b.id);
            return (
              <div
                key={b.id}
                className={`kid-card p-4 flex flex-col items-center text-center gap-2 ${
                  ok ? 'bg-white border-amber-300' : 'opacity-50 grayscale'
                }`}
              >
                <div className="text-5xl">{b.emoji}</div>
                <div className="font-black text-slate-800 text-sm">{b.name}</div>
                <div className="text-xs font-bold text-slate-500">{b.description}</div>
                <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  +{b.bonus} 🪙
                </span>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
