import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStickerTheme, STICKER_PAGES, STICKERS, type StickerPage } from '../../../shared/stickers.ts';
import { TopBar } from '../components/TopBar.tsx';
import { api } from '../lib/api.ts';
import { playCheer, playClick } from '../lib/audio.ts';
import { useAppStore } from '../store/useAppStore.ts';

const PAGE_KEYS = Object.keys(STICKER_PAGES) as StickerPage[];

export function AlbumPage() {
  const nav = useNavigate();
  const { profileState, setProfileState } = useAppStore();
  const [page, setPage] = useState<StickerPage>('animals');
  const [msg, setMsg] = useState<string | null>(null);

  if (!profileState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <button onClick={() => nav('/')} className="kid-btn px-6 py-3 bg-sky-500 text-white">Girişe Dön</button>
      </div>
    );
  }

  const ownedMap = new Map(profileState.ownedStickers.map((s) => [s.id, s.count]));
  const pageInfo = STICKER_PAGES[page];
  const list = STICKERS.filter((s) => s.page === page);
  const activeThemeId = profileState.profile.settings.placeThemeSticker ?? null;
  const activeTheme = getStickerTheme(activeThemeId);
  const placedStickers = profileState.profile.settings.placedStickers ?? [];

  async function trade(stickerId: string) {
    playClick();
    const next = await api.tradeSticker(profileState!.profile.id, stickerId);
    setProfileState(next);
    playCheer();
    setMsg('Fazla çıkartma +15 🪙 puana dönüştü!');
  }

  async function setPlaceTheme(stickerId: string | null) {
    playClick();
    const next = await api.savePlaceDecoration(profileState!.profile.id, { placeThemeSticker: stickerId });
    setProfileState(next);
    playCheer();
    setMsg(stickerId ? 'Mekan teması güncellendi! 🎨' : 'Varsayılan temaya dönüldü.');
  }

  async function togglePinSticker(stickerId: string) {
    playClick();
    const exists = placedStickers.includes(stickerId);
    const updated = exists ? placedStickers.filter((x) => x !== stickerId) : [...placedStickers, stickerId].slice(-8);
    const next = await api.savePlaceDecoration(profileState!.profile.id, { placedStickers: updated });
    setProfileState(next);
    setMsg(exists ? 'Çıkartma mekandan kaldırıldı.' : 'Çıkartma mekanına yapıştırıldı! 📌');
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50 via-pink-50 to-sky-100 flex flex-col">
      <TopBar backTo="/map" title="Çıkartma Albümü" />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 space-y-5">
        {msg && <div className="kid-card p-3 bg-emerald-50 border-emerald-300 text-emerald-800 font-black text-center text-sm">{msg}</div>}

        {(activeTheme || placedStickers.length > 0) && (
          <div className="kid-card p-4 bg-white/90 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-black text-slate-700 flex items-center gap-2 flex-wrap">
              <span>🏡 Mekan Süslemesi:</span>
              {activeTheme && (
                <span className="px-3 py-1 rounded-full bg-pink-100 text-pink-800 text-xs">
                  {activeTheme.emoji} {activeTheme.title}
                </span>
              )}
              {placedStickers.length > 0 && (
                <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs">
                  📌 {placedStickers.length} yapıştırılmış çıkartma
                </span>
              )}
            </div>
            {activeTheme && (
              <button onClick={() => setPlaceTheme(null)} className="kid-btn px-3 py-1.5 bg-slate-200 text-slate-700 text-xs">
                Temayı Sıfırla
              </button>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {PAGE_KEYS.map((k) => (
            <button
              key={k}
              onClick={() => { playClick(); setPage(k); }}
              className={`kid-btn px-4 py-2 text-sm ${
                page === k ? 'bg-violet-600 text-white shadow-[0_3px_0_#5b21b6]' : 'bg-white text-slate-700'
              }`}
            >
              {STICKER_PAGES[k].title}
            </button>
          ))}
        </div>

        <div className={`kid-card p-6 bg-gradient-to-br ${pageInfo.bg}`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-black text-slate-800">{pageInfo.title}</h2>
            <span className="text-xs font-black text-slate-600">
              {list.filter((s) => (ownedMap.get(s.id) ?? 0) > 0).length} / {list.length}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {list.map((st) => {
              const count = ownedMap.get(st.id) ?? 0;
              const unlocked = count > 0;
              return (
                <div
                  key={st.id}
                  className={`rounded-3xl p-4 border-2 flex flex-col items-center text-center gap-2 ${
                    unlocked ? 'bg-white border-white shadow-sm' : 'bg-white/40 border-dashed border-slate-300 opacity-60'
                  }`}
                >
                  <div className={`text-6xl ${unlocked ? '' : 'grayscale blur-[1px]'}`}>{st.emoji}</div>
                  <div className="font-black text-sm text-slate-800">{st.name}</div>
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                      st.rarity === 'epic'
                        ? 'bg-amber-100 text-amber-800'
                        : st.rarity === 'rare'
                          ? 'bg-violet-100 text-violet-700'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {st.rarity === 'epic' ? 'Efsane' : st.rarity === 'rare' ? 'Nadir' : 'Normal'}
                  </span>
                  {unlocked && (
                    <div className="flex flex-col gap-1.5 w-full mt-1">
                      <button
                        onClick={() => setPlaceTheme(activeThemeId === st.id ? null : st.id)}
                        className={`kid-btn px-3 py-1 text-xs ${
                          activeThemeId === st.id
                            ? 'bg-pink-500 text-white'
                            : 'bg-pink-100 hover:bg-pink-200 text-pink-800'
                        }`}
                      >
                        {activeThemeId === st.id ? '✓ Temada Aktif' : '🎨 Temayı Kullan'}
                      </button>
                      <button
                        onClick={() => togglePinSticker(st.id)}
                        className={`kid-btn px-3 py-1 text-xs ${
                          placedStickers.includes(st.id)
                            ? 'bg-sky-500 text-white'
                            : 'bg-sky-100 hover:bg-sky-200 text-sky-800'
                        }`}
                      >
                        {placedStickers.includes(st.id) ? '📌 Mekanda' : '📌 Mekana Yapıştır'}
                      </button>
                    </div>
                  )}
                  {count > 1 && (
                    <button
                      onClick={() => trade(st.id)}
                      className="kid-btn px-3 py-1 bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs mt-1"
                    >
                      x{count} • Takas (+15 🪙)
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
