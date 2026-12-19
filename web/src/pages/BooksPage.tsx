import confetti from 'canvas-confetti';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TopBar } from '../components/TopBar.tsx';
import { api } from '../lib/api.ts';
import { playCheer, playClick } from '../lib/audio.ts';
import { useAppStore } from '../store/useAppStore.ts';

const BOOK_EMOJIS = ['📚', '📖', '🦊', '🚀', '🏰', '🌟', '🐉', '🌻'];

export function BooksPage() {
  const nav = useNavigate();
  const { profileState, setProfileState, init } = useAppStore();
  const [title, setTitle] = useState('');
  const [totalPages, setTotalPages] = useState(50);
  const [emoji, setEmoji] = useState('📚');
  const [customPages, setCustomPages] = useState<Record<string, number>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  if (!profileState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <button onClick={() => nav('/')} className="kid-btn px-6 py-3 bg-sky-500 text-white">Girişe Dön</button>
      </div>
    );
  }

  const profile = profileState.profile;
  const books = profileState.books ?? [];

  async function handleAddBook(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setMsg('Lütfen kitap adını yaz!');
      return;
    }
    setBusyId('add');
    setMsg(null);
    try {
      const res = await api.addBook(profile.id, title.trim(), totalPages, emoji);
      setProfileState(res.state);
      setTitle('');
      setTotalPages(50);
      playClick();
      setMsg('Yeni kitap eklendi! Her sayfa +5 🪙, kitabı bitirince +200 🪙!');
    } catch (err: any) {
      setMsg(err.message || 'Kitap eklenemedi.');
    } finally {
      setBusyId(null);
    }
  }

  async function logPages(bookId: string, pages: number) {
    setBusyId(bookId);
    setMsg(null);
    try {
      const res = await api.readBookPages(bookId, profile.id, pages);
      setProfileState(res.state);
      await init();
      playCheer();
      if (res.finishedBook) {
        confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
        setMsg(`Tebrikler! Kitabı bitirdin! +${res.awardedPuan} 🪙 (+200 🪙 bitirme bonusu!) 🎉`);
      } else {
        confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
        setMsg(`${res.pagesRead} sayfa okudun! +${res.awardedPuan} 🪙 kazandın!`);
      }
    } catch (err: any) {
      setMsg(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function restartBook(bookId: string) {
    setBusyId(bookId);
    try {
      const res = await api.restartBook(bookId, profile.id);
      setProfileState(res.state);
      playClick();
      setMsg('Kitap baştan başlatıldı! Tekrar okuyup +200 🪙 daha kazanabilirsin.');
    } finally {
      setBusyId(null);
    }
  }

  async function removeBook(bookId: string) {
    setBusyId(bookId);
    try {
      const res = await api.deleteBook(bookId, profile.id);
      setProfileState(res.state);
      playClick();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-orange-50 to-sky-100 flex flex-col">
      <TopBar backTo="/map" title="Kitaplığım" />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 space-y-5">
        <div className="kid-card p-5 bg-gradient-to-r from-amber-100/90 to-orange-100/90 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-slate-800">📚 Okuma Ödülleri</h2>
            <p className="text-sm font-bold text-slate-600">
              Okuduğun her sayfa <span className="text-amber-700">+5 🪙</span>, bir kitabı bitirdiğinde <span className="text-emerald-700">+200 🪙</span> bonus!
            </p>
          </div>
          <div className="text-sm font-black px-3.5 py-2 rounded-2xl bg-white/80 text-slate-700">
            🏆 Bitirilen Kitap: {books.reduce((sum, b) => sum + b.completedCount, 0)}
          </div>
        </div>

        {msg && (
          <div className="kid-card p-3 bg-emerald-50 border-emerald-300 text-emerald-800 font-black text-center text-sm">
            {msg}
          </div>
        )}

        {/* Add Book Form */}
        <form onSubmit={handleAddBook} className="kid-card p-5 space-y-3">
          <h3 className="font-black text-slate-800 text-sm">➕ Yeni Kitap Ekle</h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1">
              {BOOK_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setEmoji(em)}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center border-2 ${
                    emoji === em ? 'border-amber-400 bg-amber-50' : 'border-slate-200 bg-white'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Kitap adı (ör: Küçük Prens)"
              className="flex-1 min-w-44 px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
            />
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                max={5000}
                value={totalPages}
                onChange={(e) => setTotalPages(Math.max(1, Number(e.target.value)))}
                className="w-20 px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
              />
              <span className="text-xs font-bold text-slate-500">sayfa</span>
            </div>
            <button
              type="submit"
              disabled={busyId === 'add'}
              className="kid-btn px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm"
            >
              Ekle
            </button>
          </div>
        </form>

        {/* Books List */}
        {books.length === 0 ? (
          <div className="kid-card p-8 text-center text-slate-500 font-bold">
            Henüz kitap eklemedin. Yukarıdan ilk kitabını ekle ve okumaya başla! 📖
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {books.map((b) => {
              const pct = Math.min(100, Math.round((b.currentPage / b.totalPages) * 100));
              const finished = b.currentPage >= b.totalPages;
              const customVal = customPages[b.id] ?? 1;
              return (
                <div key={b.id} className="kid-card p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-3xl shrink-0">{b.emoji}</span>
                        <div className="min-w-0">
                          <div className="font-black text-slate-800 truncate">{b.title}</div>
                          <div className="text-xs font-bold text-slate-500">
                            {b.currentPage} / {b.totalPages} sayfa (%{pct})
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {b.completedCount > 0 && (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                            ✓ {b.completedCount}x
                          </span>
                        )}
                        <button
                          onClick={() => removeBook(b.id)}
                          disabled={busyId === b.id}
                          className="px-2 py-1 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs"
                          title="Kitabı Sil"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>

                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                      <div
                        className={`h-full rounded-full transition-all ${
                          finished ? 'bg-emerald-500' : 'bg-gradient-to-r from-amber-400 to-orange-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {finished ? (
                    <button
                      onClick={() => restartBook(b.id)}
                      disabled={busyId === b.id}
                      className="kid-btn w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm"
                    >
                      🔄 Tekrar Oku (+200 🪙 bonus için!)
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2">
                        {[1, 5, 10].map((n) => (
                          <button
                            key={n}
                            disabled={busyId === b.id}
                            onClick={() => logPages(b.id, n)}
                            className="kid-btn flex-1 py-2 px-2 bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs"
                          >
                            +{n} Sayfa (+{n * 5} 🪙)
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          max={b.totalPages - b.currentPage}
                          value={customVal}
                          onChange={(e) => setCustomPages({ ...customPages, [b.id]: Math.max(1, Number(e.target.value)) })}
                          className="w-20 px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold"
                        />
                        <button
                          disabled={busyId === b.id}
                          onClick={() => logPages(b.id, customVal)}
                          className="kid-btn flex-1 py-1.5 px-3 bg-sky-500 hover:bg-sky-600 text-white text-xs"
                        >
                          Sayfa İşaretle (+{Math.min(customVal, b.totalPages - b.currentPage) * 5} 🪙)
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
