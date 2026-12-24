import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TopBar } from '../components/TopBar.tsx';
import { api } from '../lib/api.ts';
import { playCheer } from '../lib/audio.ts';
import { useAppStore } from '../store/useAppStore.ts';

export function PrizesPage() {
  const nav = useNavigate();
  const { bootstrap, profileState, setProfileState } = useAppStore();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  if (!bootstrap || !profileState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <button onClick={() => nav('/')} className="kid-btn px-6 py-3 bg-sky-500 text-white">Girişe Dön</button>
      </div>
    );
  }

  const { profile, redemptions } = profileState;

  async function requestPrize(prizeId: string) {
    setBusy(prizeId);
    setMsg(null);
    try {
      const next = await api.requestPrize(profile.id, prizeId);
      setProfileState(next);
      playCheer();
      setMsg('Ödül isteğin ebeveynine gönderildi! 🎁');
    } catch (e: any) {
      setMsg(e.message);
    } finally {
      setBusy(null);
    }
  }

  async function cancelRedemption(redemptionId: string) {
    setBusy(redemptionId);
    setMsg(null);
    try {
      const next = await api.cancelRedemption(redemptionId, profile.id);
      setProfileState(next);
      setMsg('İstek iptal edildi, puanların iade edildi! ↩️');
    } catch (e: any) {
      setMsg(e.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-teal-50 to-sky-100 flex flex-col">
      <TopBar backTo="/map" title="Ödüllerim" />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 space-y-6">
        {msg && <div className="kid-card p-4 bg-emerald-50 border-emerald-300 font-black text-emerald-800">{msg}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {bootstrap.prizes.map((p) => {
            const goldCost = p.cost ?? 0;
            const starCost = p.starCost ?? 0;
            const can = profile.puan >= goldCost && (profile.habitStars ?? 0) >= starCost;
            return (
              <div key={p.id} className="kid-card p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{p.emoji}</span>
                  <div>
                    <div className="font-black text-lg text-slate-800">{p.title}</div>
                    <div className="flex flex-wrap items-center gap-2 text-sm font-extrabold mt-0.5">
                      {goldCost > 0 && <span className="text-amber-700">🪙 {goldCost} Altın</span>}
                      {starCost > 0 && <span className="text-violet-700">⭐ {starCost} Yıldız</span>}
                    </div>
                  </div>
                </div>
                <button
                  disabled={!can || busy === p.id}
                  onClick={() => requestPrize(p.id)}
                  className={`kid-btn px-4 py-2.5 text-sm ${
                    can
                      ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-[0_4px_0_#047857]'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {busy === p.id ? '...' : 'İste 🎁'}
                </button>
              </div>
            );
          })}
        </div>

        {redemptions.length > 0 && (
          <div className="kid-card p-5 space-y-3">
            <h3 className="font-black text-slate-800">Ödül İsteklerim</h3>
            <div className="space-y-2">
              {redemptions.map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-2.5 text-sm font-bold">
                  <span>
                    {r.emoji} {r.title} (
                    {[r.cost > 0 ? `${r.cost} 🪙` : '', (r.starCost ?? 0) > 0 ? `${r.starCost} ⭐` : ''].filter(Boolean).join(' + ')}
                    )
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black ${
                        r.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-700'
                          : r.status === 'rejected'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {r.status === 'approved' ? 'Onaylandı ✓' : r.status === 'rejected' ? 'İptal (Puan iade)' : 'Bekliyor ⏳'}
                    </span>
                    {r.status === 'requested' && (
                      <button
                        disabled={busy === r.id}
                        onClick={() => cancelRedemption(r.id)}
                        className="px-2.5 py-1 rounded-full text-xs font-black bg-rose-100 hover:bg-rose-200 text-rose-700 cursor-pointer"
                        title="İsteği iptal et ve puanları geri al"
                      >
                        {busy === r.id ? '...' : 'İptal Et ✗'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
