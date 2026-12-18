import { useMemo, useRef, useState } from 'react';

interface Props {
  onConfirm: (ok: boolean) => void;
}

/** Quick parent verification for read-aloud questions: hold for 1.5s or solve a quick multiplication. */
export function ParentGate({ onConfirm }: Props) {
  const [open, setOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [ans, setAns] = useState('');
  const [holdPct, setHoldPct] = useState(0);
  const timerRef = useRef<number | null>(null);

  const challenge = useMemo(() => {
    const a = Math.floor(Math.random() * 4) + 6;
    const b = Math.floor(Math.random() * 4) + 6;
    return { a, b, res: a * b };
  }, [open]);

  function startHold() {
    const start = Date.now();
    timerRef.current = window.setInterval(() => {
      const pct = Math.min(100, ((Date.now() - start) / 1500) * 100);
      setHoldPct(pct);
      if (pct >= 100) {
        if (timerRef.current) clearInterval(timerRef.current);
        setUnlocked(true);
      }
    }, 40);
  }

  function stopHold() {
    if (timerRef.current) clearInterval(timerRef.current);
    setHoldPct(0);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="kid-btn px-6 py-4 bg-amber-400 hover:bg-amber-500 text-amber-950 text-lg shadow-[0_5px_0_#d97706]"
      >
        👨‍👩‍👧 Ebeveyn Onayı
      </button>
    );
  }

  if (!unlocked) {
    return (
      <div className="kid-card p-4 max-w-sm mx-auto space-y-3 border-amber-300 bg-amber-50">
        <div className="text-sm font-extrabold text-amber-900">Ebeveyn doğrulaması:</div>
        <button
          type="button"
          onPointerDown={startHold}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          className="relative w-full py-3 rounded-2xl bg-amber-200 font-extrabold text-amber-950 overflow-hidden select-none"
        >
          <div className="absolute inset-y-0 left-0 bg-amber-400/70 transition-none" style={{ width: `${holdPct}%` }} />
          <span className="relative">1.5 sn basılı tut</span>
        </button>
        <div className="text-xs text-slate-500 text-center">veya çarp: {challenge.a} × {challenge.b} = ?</div>
        <div className="flex gap-2">
          <input
            type="number"
            inputMode="numeric"
            value={ans}
            onChange={(e) => {
              setAns(e.target.value);
              if (Number(e.target.value) === challenge.res) setUnlocked(true);
            }}
            placeholder="Cevap"
            className="flex-1 px-3 py-2 rounded-xl border-2 border-amber-300 bg-white text-center font-bold"
          />
          <button type="button" onClick={() => setOpen(false)} className="px-3 py-2 rounded-xl bg-slate-200 text-slate-600 font-bold text-sm">
            İptal
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={() => onConfirm(true)}
        className="kid-btn px-7 py-4 bg-emerald-500 hover:bg-emerald-600 text-white text-xl shadow-[0_5px_0_#047857]"
      >
        ✓ Doğru Okudu
      </button>
      <button
        type="button"
        onClick={() => onConfirm(false)}
        className="kid-btn px-6 py-4 bg-rose-400 hover:bg-rose-500 text-white text-xl shadow-[0_5px_0_#be123c]"
      >
        ✗ Tekrar Gerekli
      </button>
    </div>
  );
}
