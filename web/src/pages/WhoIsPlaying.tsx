import { motion } from 'motion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { levelForXp } from '../../../shared/engine.ts';
import type { Profile } from '../../../shared/types.ts';
import { AvatarSVG } from '../components/AvatarSVG.tsx';
import { KidPinModal } from '../components/KidPinModal.tsx';
import { Mascot } from '../components/Mascot.tsx';
import { TopBar } from '../components/TopBar.tsx';
import { api, getFamilyToken, setFamilyToken, setParentToken } from '../lib/api.ts';
import { playClick } from '../lib/audio.ts';
import { useAppStore } from '../store/useAppStore.ts';
import { LandingPage } from './LandingPage.tsx';

export function WhoIsPlaying() {
  const nav = useNavigate();
  const { bootstrap, selectProfile, init, loading, error } = useAppStore();

  // First-run setup state
  const [setupPw, setSetupPw] = useState('');
  const [kids, setKids] = useState([{ name: '', grade: 1, color: '#ff7eb6' }]);
  const [setupErr, setSetupErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [lockedProfile, setLockedProfile] = useState<Profile | null>(null);
  const [showFamilyLogin, setShowFamilyLogin] = useState(false);
  const [famEmail, setFamEmail] = useState('');
  const [famPw, setFamPw] = useState('');
  const [famErr, setFamErr] = useState('');
  const [famBusy, setFamBusy] = useState(false);
  const hasFamilySession = Boolean(getFamilyToken());

  async function handleFamilyLogin(e: React.FormEvent) {
    e.preventDefault();
    setFamErr('');
    setFamBusy(true);
    try {
      const res = await api.loginFamily(famEmail, famPw);
      setFamilyToken(res.token);
      setShowFamilyLogin(false);
      setFamEmail('');
      setFamPw('');
      await init();
    } catch (err) {
      setFamErr((err as Error).message);
    } finally {
      setFamBusy(false);
    }
  }

  async function pick(profile: Profile) {
    playClick();
    if (profile.hasKidPin) {
      setLockedProfile(profile);
      return;
    }
    await selectProfile(profile.id);
    nav('/map');
  }

  async function handleSetup(e: React.FormEvent) {
    e.preventDefault();
    setSetupErr('');
    if (setupPw.length < 4) {
      setSetupErr('Ebeveyn şifresi en az 4 karakter olmalı.');
      return;
    }
    const validKids = kids.filter((k) => k.name.trim());
    if (validKids.length === 0) {
      setSetupErr('En az bir çocuk profili ekleyin.');
      return;
    }
    setBusy(true);
    try {
      const res = await api.setupApp(setupPw, validKids);
      setParentToken(res.token);
      await init();
    } catch (e: any) {
      setSetupErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRestore(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setSetupErr('');
    try {
      await api.restoreBackup(file);
      await init();
    } catch (e: any) {
      setSetupErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (!loading && bootstrap && !bootstrap.needsSetup && !bootstrap.authenticated) {
    return <LandingPage />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-teal-50 to-amber-50 flex flex-col">
      <TopBar />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 flex flex-col items-center justify-center gap-8">
        <Mascot
          pose="happy"
          message={bootstrap?.needsSetup ? 'Bilgi Ormanı\'na hoş geldin! Hadi ilk kurulumu yapalım.' : 'Hoş geldin! Bugün kim oynuyor?'}
          size={96}
        />

        {error && (
          <div className="kid-card p-6 w-full max-w-md text-center space-y-3 border-amber-200 bg-amber-50/90">
            <div className="text-4xl">🌐</div>
            <div className="font-black text-lg text-slate-800">Bağlantı Kurulamadı</div>
            <div className="text-sm font-bold text-slate-600">
              İnternet bağlantını kontrol edip tekrar dene!
            </div>
            <div className="text-xs text-rose-600 font-bold break-words">{error}</div>
            <button
              onClick={() => { playClick(); init(); }}
              className="kid-btn px-6 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-sm shadow-[0_4px_0_#0369a1]"
            >
              🔄 Tekrar Dene
            </button>
          </div>
        )}
        {loading && !bootstrap && <div className="text-lg font-bold text-sky-700">Yükleniyor...</div>}

        {bootstrap?.needsSetup ? (
          <div className="kid-card p-6 w-full max-w-lg space-y-5">
            <form onSubmit={handleSetup} className="space-y-4">
              <div className="font-black text-lg text-slate-800">🆕 Yeni Kurulum</div>
              <label className="block text-sm font-bold text-slate-700">
                Ebeveyn Şifresi
                <input
                  type="password"
                  value={setupPw}
                  onChange={(e) => setSetupPw(e.target.value)}
                  placeholder="En az 4 karakter"
                  className="mt-1 w-full px-4 py-2.5 rounded-2xl border-2 border-slate-200"
                />
              </label>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm font-bold text-slate-700">
                  <span>Çocuk Profilleri</span>
                  <button
                    type="button"
                    onClick={() => setKids((prev) => [...prev, { name: '', grade: 1, color: '#60a5fa' }])}
                    className="text-xs font-black px-3 py-1 rounded-full bg-sky-100 text-sky-800"
                  >
                    + Çocuk Ekle
                  </button>
                </div>
                {kids.map((k, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      value={k.name}
                      onChange={(e) => setKids((prev) => prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))}
                      placeholder="İsim"
                      className="flex-1 px-3 py-2 rounded-xl border-2 border-slate-200 text-sm font-bold"
                    />
                    <select
                      value={k.grade}
                      onChange={(e) => setKids((prev) => prev.map((x, i) => (i === idx ? { ...x, grade: Number(e.target.value) } : x)))}
                      className="px-3 py-2 rounded-xl border-2 border-slate-200 text-sm font-bold"
                    >
                      {[1, 2, 3, 4].map((g) => <option key={g} value={g}>{g}. Sınıf</option>)}
                    </select>
                  </div>
                ))}
              </div>

              {setupErr && <div className="text-sm font-bold text-rose-600">{setupErr}</div>}

              <button
                type="submit"
                disabled={busy}
                className="kid-btn w-full py-3.5 bg-emerald-500 text-white text-lg shadow-[0_4px_0_#047857]"
              >
                {busy ? 'Kaydediliyor...' : 'Başla 🚀'}
              </button>
            </form>

            <div className="border-t border-slate-200 pt-4 text-center space-y-2">
              <div className="text-xs font-bold text-slate-500">Başka bir bilgisayardan yedeğin var mı?</div>
              <label className="kid-btn inline-block px-5 py-2.5 bg-indigo-100 hover:bg-indigo-200 text-indigo-800 text-sm cursor-pointer">
                ♻️ Yedek Dosyası Yükle (.zip)
                <input type="file" accept=".zip" onChange={handleRestore} className="hidden" />
              </label>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
            {bootstrap?.profiles.map((p, idx) => {
              const lvl = levelForXp(p.xp);
              return (
                <motion.button
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => pick(p)}
                  className="kid-card p-6 flex flex-col items-center gap-4 hover:border-sky-300 transition cursor-pointer relative"
                  style={{ boxShadow: `0 12px 0 ${p.color}55` }}
                >
                  {p.hasKidPin && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-violet-100 text-violet-700 font-black text-xs" title="Resimli şifre korumalı">
                      🔒 Şifreli
                    </span>
                  )}
                  <AvatarSVG avatar={p.avatar} size={156} />
                  <div className="text-center">
                    <div className="text-2xl font-black text-slate-800">{p.name}</div>
                    <div className="text-sm font-extrabold text-slate-500 mt-0.5">{p.grade}. Sınıf</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 font-black text-sm">
                      🪙 {p.puan}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-800 font-black text-sm">
                      ⭐ Seviye {lvl}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </main>

      <footer className="py-4 px-4 text-center text-xs font-bold text-slate-500 flex flex-wrap items-center justify-center gap-3">
        <span>🐾 PatiBilge.com</span>
        <span>•</span>
        <button
          type="button"
          onClick={() => { playClick(); nav('/deneme'); }}
          className="text-violet-700 hover:text-violet-900 font-black underline cursor-pointer"
        >
          🥚 Kayıtsız Dene (Ücretsiz)
        </button>
        <span>•</span>
        <button
          type="button"
          onClick={() => { playClick(); setShowFamilyLogin(true); }}
          className="text-emerald-700 hover:text-emerald-900 font-black underline cursor-pointer"
        >
          👨‍👩‍👧‍👦 {hasFamilySession ? 'Aile Değiştir' : 'Aile Girişi'}
        </button>
        {hasFamilySession && (
          <>
            <span>•</span>
            <button
              type="button"
              onClick={async () => { playClick(); setFamilyToken(null); await init(); }}
              className="text-slate-600 hover:text-rose-700 underline cursor-pointer"
            >
              Çıkış
            </button>
          </>
        )}
        <span>•</span>
        <button
          type="button"
          onClick={() => { playClick(); nav('/kvkk'); }}
          className="text-sky-700 hover:text-sky-900 underline cursor-pointer"
        >
          🔒 KVKK Aydınlatma Metni ve Çocuk Gizliliği
        </button>
      </footer>

      {showFamilyLogin && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleFamilyLogin}
            className="kid-card bg-white max-w-sm w-full p-6 space-y-4 border-4 border-sky-200"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-900">👨‍👩‍👧‍👦 Aile Girişi</h2>
              <button
                type="button"
                onClick={() => setShowFamilyLogin(false)}
                className="text-slate-400 hover:text-slate-700 font-black text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs font-semibold text-slate-600">
              Kayıtlı aile hesabınızla giriş yaparak sadece kendi çocuk profillerinize ulaşın.
            </p>
            <input
              type="email"
              required
              value={famEmail}
              onChange={(e) => setFamEmail(e.target.value)}
              placeholder="E-posta adresiniz"
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold focus:border-sky-500 focus:outline-none"
            />
            <input
              type="password"
              required
              value={famPw}
              onChange={(e) => setFamPw(e.target.value)}
              placeholder="Şifreniz"
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold focus:border-sky-500 focus:outline-none"
            />
            {famErr && <div className="text-xs font-black text-rose-600">{famErr}</div>}
            <button
              type="submit"
              disabled={famBusy}
              className="kid-btn w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-black shadow-[0_4px_0_#047857]"
            >
              {famBusy ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
            </button>
            <div className="text-center text-xs font-bold text-slate-500">
              Hesabınız yok mu?{' '}
              <button
                type="button"
                onClick={() => { setShowFamilyLogin(false); nav('/deneme'); }}
                className="text-violet-700 underline cursor-pointer"
              >
                Ücretsiz dene ve kayıt ol!
              </button>
            </div>
          </form>
        </div>
      )}

      {lockedProfile && (
        <KidPinModal
          profile={lockedProfile}
          mode="unlock"
          onClose={() => setLockedProfile(null)}
          onSuccess={async () => {
            const id = lockedProfile.id;
            setLockedProfile(null);
            await selectProfile(id);
            nav('/map');
          }}
        />
      )}
    </div>
  );
}
