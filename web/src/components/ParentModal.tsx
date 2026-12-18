import { useState } from 'react';
import { useAppStore } from '../store/useAppStore.ts';

interface Props {
  onClose: () => void;
  onUnlocked: () => void;
}

export function ParentModal({ onClose, onUnlocked }: Props) {
  const unlockParent = useAppStore((s) => s.unlockParent);
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      await unlockParent(pw);
      onUnlocked();
    } catch (e: any) {
      setErr(e.message || 'Şifre hatalı');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
      <form onSubmit={submit} className="kid-card w-full max-w-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-slate-800">🔒 Ebeveyn Girişi</h2>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700 text-xl font-bold">✕</button>
        </div>
        <p className="text-sm text-slate-600">Düzenleme ve ayarlar için ebeveyn şifresini girin.</p>
        <input
          type="password"
          autoFocus
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          placeholder="Şifre"
          className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-indigo-400 outline-none text-lg"
        />
        {err && <div className="text-sm font-bold text-rose-600">{err}</div>}
        <div className="flex gap-2 justify-end">
          <button type="button" onClick={onClose} className="kid-btn px-4 py-2.5 bg-slate-100 text-slate-600">İptal</button>
          <button type="submit" disabled={busy} className="kid-btn px-5 py-2.5 bg-indigo-600 text-white shadow-[0_4px_0_#3730a3]">
            {busy ? 'Kontrol...' : 'Aç'}
          </button>
        </div>
      </form>
    </div>
  );
}
