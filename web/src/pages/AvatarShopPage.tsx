import confetti from 'canvas-confetti';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { levelForXp } from '../../../shared/engine.ts';
import { type AvatarCategory, CATEGORY_LABELS, CHARACTER_PRESETS, SHOP_ITEMS, type ShopItem } from '../../../shared/shop.ts';
import { AvatarSVG } from '../components/AvatarSVG.tsx';
import { TopBar } from '../components/TopBar.tsx';
import { api } from '../lib/api.ts';
import { playCheer, playClick } from '../lib/audio.ts';
import { useAppStore } from '../store/useAppStore.ts';

const CATEGORIES = Object.keys(CATEGORY_LABELS) as AvatarCategory[];

export function AvatarShopPage() {
  const nav = useNavigate();
  const { profileState, setAvatarLocal, setProfileState } = useAppStore();
  const [cat, setCat] = useState<AvatarCategory>('hair');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  if (!profileState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <button onClick={() => nav('/')} className="kid-btn px-6 py-3 bg-sky-500 text-white">Girişe Dön</button>
      </div>
    );
  }

  const { profile, ownedItems } = profileState;
  const owned = new Set(ownedItems);
  const lvl = levelForXp(profile.xp);
  const items = SHOP_ITEMS.filter((i) => i.category === cat);

  async function equip(item: ShopItem) {
    playClick();
    const next = { ...profile.avatar, [item.category]: item.id };
    setAvatarLocal(next);
    await api.saveAvatar(profile.id, next);
  }

  async function buy(item: ShopItem) {
    setBusyId(item.id);
    setMsg(null);
    try {
      const updated = await api.buyItem(profile.id, item.id);
      const nextAvatar = { ...updated.profile.avatar, [item.category]: item.id };
      await api.saveAvatar(profile.id, nextAvatar);
      updated.profile.avatar = nextAvatar;
      setProfileState(updated);
      playCheer();
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      setMsg(`${item.name} alındı ve giyildi! 🎉`);
    } catch (e: any) {
      setMsg(e.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleShirtUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusyId('top_custom');
    setMsg(null);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
          const max = 256;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(url);
          resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error('Resim yüklenemedi.'));
        };
        img.src = url;
      });
      const res = await api.uploadShirtImage(profile.id, dataUrl);
      const next = { ...profile.avatar, top: 'top_custom', topImage: res.imageUrl, topColor: profile.avatar.topColor || '#ffffff' };
      setAvatarLocal(next);
      await api.saveAvatar(profile.id, next);
      playCheer();
      setMsg('Özel tişörtün hazır! 🎨');
    } catch (err: any) {
      setMsg(err.message);
    } finally {
      setBusyId(null);
      e.target.value = '';
    }
  }

  async function pickShirtColor(color: string) {
    playClick();
    const next = { ...profile.avatar, top: 'top_custom', topColor: color };
    setAvatarLocal(next);
    await api.saveAvatar(profile.id, next);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 via-purple-50 to-sky-100 flex flex-col">
      <TopBar backTo="/map" title="Gardırop & Mağaza" />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6 items-start">
        {/* Live Preview */}
        <div className="kid-card p-6 flex flex-col items-center gap-4 md:sticky md:top-20">
          <AvatarSVG avatar={profile.avatar} size={210} />
          <div className="text-center">
            <div className="text-xl font-black text-slate-800">{profile.name}</div>
            <div className="text-sm font-bold text-amber-700 mt-1">🪙 {profile.puan} puan</div>
          </div>
          <div className="w-full space-y-1.5">
            <div className="text-xs font-black text-slate-500 text-center">Hazır Karakterler</div>
            <div className="grid grid-cols-2 gap-1.5">
              {CHARACTER_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={async () => {
                    playClick();
                    setAvatarLocal(preset.avatar);
                    await api.saveAvatar(profile.id, preset.avatar);
                    setMsg(`${preset.name} seçildi!`);
                  }}
                  className="kid-btn px-2 py-1.5 text-xs bg-slate-100 hover:bg-sky-100 text-slate-700 flex items-center justify-center gap-1"
                >
                  <span>{preset.emoji}</span>
                  <span className="truncate">{preset.name}</span>
                </button>
              ))}
            </div>
          </div>
          {msg && <div className="text-xs font-extrabold text-center bg-emerald-50 text-emerald-700 px-3 py-2 rounded-xl">{msg}</div>}
        </div>

        {/* Categories & Items */}
        <div className="kid-card p-5 space-y-5">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => { playClick(); setCat(c); }}
                className={`kid-btn px-3.5 py-2 text-sm ${
                  cat === c ? 'bg-pink-500 text-white shadow-[0_3px_0_#be185d]' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {CATEGORY_LABELS[c]}
              </button>
            ))}
          </div>

          {cat === 'top' && (
            <div className="rounded-2xl p-4 bg-gradient-to-r from-sky-50 to-pink-50 border-2 border-sky-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-black text-sm text-slate-800">🖼️ Kendi Tişörtünü Tasarla</div>
                <div className="text-xs font-bold text-slate-500">Galeriden bir resim seç ve tişörtünün üzerine bas!</div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {['#ffffff', '#fbcfe8', '#bae6fd', '#bbf7d0', '#fef08a', '#1e293b'].map((c) => (
                  <button
                    key={c}
                    onClick={() => pickShirtColor(c)}
                    className={`w-6 h-6 rounded-full border-2 ${profile.avatar.topColor === c ? 'border-pink-500 scale-110' : 'border-slate-300'}`}
                    style={{ background: c }}
                    title="Tişört rengi"
                  />
                ))}
                <label className="kid-btn px-3.5 py-2 bg-sky-500 hover:bg-sky-600 text-white text-xs cursor-pointer">
                  {busyId === 'top_custom' ? 'Yükleniyor...' : '📷 Galeriden Resim Seç'}
                  <input type="file" accept="image/*" onChange={handleShirtUpload} className="hidden" />
                </label>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {items.map((item) => {
              const isOwned = owned.has(item.id);
              const isEquipped = profile.avatar[item.category] === item.id;
              const lockedLvl = item.minLevel && lvl < item.minLevel;
              const canAfford = profile.puan >= item.price;

              async function handleShirtUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusyId('top_custom');
    setMsg(null);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
          const max = 256;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(url);
          resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error('Resim yüklenemedi.'));
        };
        img.src = url;
      });
      const res = await api.uploadShirtImage(profile.id, dataUrl);
      const next = { ...profile.avatar, top: 'top_custom', topImage: res.imageUrl, topColor: profile.avatar.topColor || '#ffffff' };
      setAvatarLocal(next);
      await api.saveAvatar(profile.id, next);
      playCheer();
      setMsg('Özel tişörtün hazır! 🎨');
    } catch (err: any) {
      setMsg(err.message);
    } finally {
      setBusyId(null);
      e.target.value = '';
    }
  }

  async function pickShirtColor(color: string) {
    playClick();
    const next = { ...profile.avatar, top: 'top_custom', topColor: color };
    setAvatarLocal(next);
    await api.saveAvatar(profile.id, next);
  }

  return (
                <div
                  key={item.id}
                  className={`rounded-2xl p-3 border-2 flex flex-col items-center justify-between gap-2 text-center transition ${
                    isEquipped ? 'border-pink-400 bg-pink-50' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex flex-col items-center gap-1.5">
                    {(item.category === 'skin' || item.category === 'hairColor') ? (
                      <div className="w-10 h-10 rounded-full border-2 border-slate-300" style={{ background: item.value }} />
                    ) : item.category === 'bg' ? (
                      <div className="w-12 h-10 rounded-xl border-2 border-slate-300" style={{ background: item.value }} />
                    ) : (
                      <div className="text-3xl h-10 flex items-center justify-center">
                        {item.emoji || (item.accent ? <span className="w-8 h-8 rounded-xl inline-block border-2 border-slate-300" style={{ background: item.accent }} /> : '✨')}
                      </div>
                    )}
                    <div className="font-extrabold text-sm text-slate-800">{item.name}</div>
                  </div>

                  {isOwned ? (
                    <button
                      onClick={() => equip(item)}
                      disabled={isEquipped}
                      className={`kid-btn w-full py-2 text-xs ${
                        isEquipped ? 'bg-pink-500 text-white' : 'bg-sky-100 hover:bg-sky-200 text-sky-800'
                      }`}
                    >
                      {isEquipped ? 'Giyili ✓' : 'Giy'}
                    </button>
                  ) : lockedLvl ? (
                    <div className="w-full py-2 rounded-xl bg-slate-100 text-slate-500 text-xs font-black">
                      🔒 Seviye {item.minLevel}
                    </div>
                  ) : (
                    <button
                      disabled={!canAfford || busyId === item.id}
                      onClick={() => buy(item)}
                      className={`kid-btn w-full py-2 text-xs ${
                        canAfford
                          ? 'bg-amber-400 hover:bg-amber-500 text-amber-950 shadow-[0_3px_0_#d97706]'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {busyId === item.id ? '...' : `Al (${item.price} 🪙)`}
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
