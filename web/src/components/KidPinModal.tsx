import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { Profile } from '../../../shared/types.ts';
import { api } from '../lib/api.ts';
import { playCheer, playClick, playWrong } from '../lib/audio.ts';
import { AvatarSVG } from './AvatarSVG.tsx';

export const KID_PIN_EMOJIS = [
  '🐶', '🐱', '🐰', '🐸',
  '🍕', '🍦', '🍓', '🍩',
  '🚀', '🦄', '🌈', '⭐',
];

interface Props {
  profile: Profile;
  mode: 'unlock' | 'set';
  onClose: () => void;
  onSuccess: () => void;
}

export function KidPinModal({ profile, mode, onClose, onSuccess }: Props) {
  const [pin, setPin] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [shake, setShake] = useState(0);

  function addEmoji(em: string) {
    if (pin.length >= 4 || busy) return;
    playClick();
    setErr(null);
    setPin((prev) => [...prev, em]);
  }

  function removeLast() {
    if (pin.length === 0 || busy) return;
    playClick();
    setErr(null);
    setPin((prev) => prev.slice(0, -1));
  }

  async function submit() {
    if (pin.length < 3 || busy) {
      setErr('En az 3 eğlenceli resim seç! 😄');
      setShake((s) => s + 1);
      return;
    }
    setBusy(true);
    setErr(null);
    try {
      if (mode === 'unlock') {
        await api.verifyKidPin(profile.id, pin);
        playCheer();
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
        onSuccess();
      } else {
        await api.setKidPin(profile.id, pin);
        playCheer();
        onSuccess();
      }
    } catch (e: any) {
      playWrong();
      setErr(e.message || 'Hımm, yanlış kapı! Tekrar dene 🙈');
      setShake((s) => s + 1);
      setPin([]);
    } finally {
      setBusy(false);
    }
  }

  async function clearPin() {
    if (busy) return;
    setBusy(true);
    try {
      await api.setKidPin(profile.id, null);
      playClick();
      onSuccess();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        key={shake}
        initial={{ scale: 0.92, opacity: 0 }}
        animate={shake > 0 ? { x: [0, -12, 12, -8, 8, 0], scale: 1, opacity: 1 } : { scale: 1, opacity: 1 }}
        transition={{ duration: shake > 0 ? 0.35 : 0.2 }}
        className="kid-card bg-white w-full max-w-sm p-6 space-y-4 relative"
        style={{ boxShadow: `0 12px 0 ${profile.color}55` }}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-black cursor-pointer"
          aria-label="Kapat"
        >
          ✕
        </button>

        <div className="flex flex-col items-center gap-2 text-center">
          <AvatarSVG avatar={profile.avatar} size={84} className="!rounded-3xl" />
          <div className="text-xl font-black text-slate-800">
            {mode === 'unlock'
              ? `Selam ${profile.name}! Gizli Şifren?`
              : `${profile.name} İçin Resimli Şifre`}
          </div>
          <div className="text-xs font-bold text-slate-500">
            {mode === 'unlock'
              ? 'Sırayla 3 veya 4 resim seç ve kapıyı aç! 🚪'
              : 'Çocuğun hatırlayabileceği 3 veya 4 eğlenceli resim seç.'}
          </div>
        </div>

        {/* Selected emoji slots */}
        <div className="flex items-center justify-center gap-2.5">
          {[0, 1, 2, 3].map((i) => {
            const em = pin[i];
            return (
              <div
                key={i}
                className={`w-14 h-14 rounded-2xl border-3 flex items-center justify-center text-3xl transition ${
                  em
                    ? 'border-sky-400 bg-sky-50 scale-105 shadow-sm'
                    : i < 3
                      ? 'border-dashed border-slate-300 bg-slate-50'
                      : 'border-dashed border-slate-200 bg-slate-50/60 opacity-60'
                }`}
              >
                {em || (i < 3 ? '❓' : '➕')}
              </div>
            );
          })}
        </div>

        {err && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-black text-center px-3 py-2">
            {err}
          </div>
        )}

        {/* Funny emoji keypad */}
        <div className="grid grid-cols-4 gap-2">
          {KID_PIN_EMOJIS.map((em) => (
            <motion.button
              key={em}
              type="button"
              whileTap={{ scale: 0.85, rotate: -6 }}
              onClick={() => addEmoji(em)}
              disabled={pin.length >= 4 || busy}
              className="h-14 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 shadow-[0_3px_0_#fde68a] text-3xl flex items-center justify-center cursor-pointer disabled:opacity-40"
            >
              {em}
            </motion.button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={removeLast}
            disabled={pin.length === 0 || busy}
            className="kid-btn px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm disabled:opacity-40"
          >
            ⬅️ Sil
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={pin.length < 3 || busy}
            className="kid-btn flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm shadow-[0_4px_0_#047857] disabled:opacity-40"
          >
            {busy ? '...' : mode === 'unlock' ? 'Kapıyı Aç! 🔓' : 'Şifreyi Kaydet ✓'}
          </button>
        </div>

        {mode === 'set' && profile.hasKidPin && (
          <button
            type="button"
            onClick={clearPin}
            disabled={busy}
            className="w-full py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-black cursor-pointer"
          >
            🔓 Şifreyi Kaldır (Kilitsiz Yap)
          </button>
        )}
      </motion.div>
    </div>
  );
}
